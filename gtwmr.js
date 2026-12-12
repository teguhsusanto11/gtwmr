// GTWMR engine — port of gtwmr_analysis_v4.R (Teguh Susanto) to JavaScript.
// Works in browser (window.GTWMR / Web Worker) and Node (module.exports).
(function (root) {
  'use strict';

  // ---------- small linear algebra ----------
  function zeros(r, c) { const a = new Array(r); for (let i = 0; i < r; i++) a[i] = new Float64Array(c); return a; }
  function inv(A) { // Gauss-Jordan with partial pivoting; returns null if singular
    const n = A.length, M = zeros(n, 2 * n);
    for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) M[i][j] = A[i][j]; M[i][n + i] = 1; }
    for (let c = 0; c < n; c++) {
      let piv = c, best = Math.abs(M[c][c]);
      for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > best) { best = Math.abs(M[r][c]); piv = r; }
      if (best < 1e-12) return null;
      if (piv !== c) { const t = M[c]; M[c] = M[piv]; M[piv] = t; }
      const d = M[c][c];
      for (let j = 0; j < 2 * n; j++) M[c][j] /= d;
      for (let r = 0; r < n; r++) if (r !== c) {
        const f = M[r][c]; if (f === 0) continue;
        for (let j = 0; j < 2 * n; j++) M[r][j] -= f * M[c][j];
      }
    }
    const R = zeros(n, n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) R[i][j] = M[i][n + j];
    return R;
  }
  function pinvSym(A) { // ridge fallback for near-singular symmetric matrices
    const n = A.length; let tr = 0; for (let i = 0; i < n; i++) tr += A[i][i];
    const B = A.map(r => Float64Array.from(r)); const eps = 1e-9 * (tr / n || 1);
    for (let i = 0; i < n; i++) B[i][i] += eps; return inv(B);
  }
  function det(A) {
    const n = A.length, M = A.map(r => Float64Array.from(r)); let d = 1;
    for (let c = 0; c < n; c++) {
      let piv = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      if (Math.abs(M[piv][c]) < 1e-300) return 0;
      if (piv !== c) { const t = M[c]; M[c] = M[piv]; M[piv] = t; d = -d; }
      d *= M[c][c];
      for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let j = c; j < n; j++) M[r][j] -= f * M[c][j]; }
    }
    return d;
  }
  function crossprod(E) { // E' E
    const N = E.length, q = E[0].length, S = zeros(q, q);
    for (let z = 0; z < N; z++) for (let a = 0; a < q; a++) for (let b = 0; b < q; b++) S[a][b] += E[z][a] * E[z][b];
    return S;
  }

  // ---------- distributions ----------
  function lgamma(x) {
    const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015;
    for (let j = 0; j < 6; j++) s += c[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function betacf(a, b, x) {
    const MAXIT = 300, EPS = 3e-16, FPMIN = 1e-300;
    let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < FPMIN) d = FPMIN; d = 1 / d; let h = d;
    for (let m = 1; m <= MAXIT; m++) {
      const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d;
      const del = d * c; h *= del; if (Math.abs(del - 1) < EPS) break;
    }
    return h;
  }
  function ibeta(x, a, b) { // regularized incomplete beta I_x(a,b)
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    if (x < (a + 1) / (a + b + 2)) return bt * betacf(a, b, x) / a;
    return 1 - bt * betacf(b, a, 1 - x) / b;
  }
  function pt2(t, df) { const x = df / (df + t * t); return ibeta(x, df / 2, 0.5); } // two-sided p
  function pfUpper(F, d1, d2) { if (!(F > 0)) return 1; const x = d2 / (d2 + d1 * F); return ibeta(x, d2 / 2, d1 / 2); }

  // ---------- weights ----------
  function weights(z, U, V, T, hS, hT, out) {
    const N = U.length, uz = U[z], vz = V[z], tz = T[z];
    for (let j = 0; j < N; j++) {
      const du = U[j] - uz, dv = V[j] - vz, dS = Math.sqrt(du * du + dv * dv), dT = Math.abs(T[j] - tz);
      out[j] = Math.exp(-0.5 * (dS / hS) * (dS / hS)) * Math.exp(-0.5 * (dT / hT) * (dT / hT));
    }
    return out;
  }

  // local fit at point z: returns {B (P x q), Ainv (P x P), srow (N)}
  function localFit(z, X, Y, w, wantS) {
    const N = X.length, P = X[0].length, q = Y[0].length;
    const A = zeros(P, P), XtWY = zeros(P, q);
    for (let j = 0; j < N; j++) {
      const wj = w[j]; if (wj < 1e-300) continue; const xj = X[j], yj = Y[j];
      for (let a = 0; a < P; a++) {
        const wx = wj * xj[a];
        for (let b = a; b < P; b++) A[a][b] += wx * xj[b];
        for (let h = 0; h < q; h++) XtWY[a][h] += wx * yj[h];
      }
    }
    for (let a = 0; a < P; a++) for (let b = 0; b < a; b++) A[a][b] = A[b][a];
    let Ainv = inv(A); let singular = false;
    if (!Ainv) { Ainv = pinvSym(A); singular = true; }
    const B = zeros(P, q);
    for (let a = 0; a < P; a++) for (let h = 0; h < q; h++) { let s = 0; for (let b = 0; b < P; b++) s += Ainv[a][b] * XtWY[b][h]; B[a][h] = s; }
    let srow = null;
    if (wantS) {
      const xz = X[z], c = new Float64Array(P); // c = x_z' Ainv
      for (let b = 0; b < P; b++) { let s = 0; for (let a = 0; a < P; a++) s += xz[a] * Ainv[a][b]; c[b] = s; }
      srow = new Float64Array(N);
      for (let j = 0; j < N; j++) { let s = 0; const xj = X[j]; for (let b = 0; b < P; b++) s += c[b] * xj[b]; srow[j] = s * w[j]; }
    }
    return { B, Ainv, srow, singular };
  }

  // AICc for one bandwidth pair (exactly as compute_AICc_MV in R)
  function aicc(data, hS, hT) {
    const { X, Y, U, V, T } = data, N = X.length, q = Y[0].length, P = X[0].length;
    const w = new Float64Array(N), E = zeros(N, q); let trS = 0;
    for (let z = 0; z < N; z++) {
      weights(z, U, V, T, hS, hT, w);
      const f = localFit(z, X, Y, w, true);
      trS += f.srow[z];
      for (let h = 0; h < q; h++) { let yh = 0; for (let a = 0; a < P; a++) yh += X[z][a] * f.B[a][h]; E[z][h] = Y[z][h] - yh; }
    }
    const Sig = crossprod(E).map(r => r.map(v => v / N));
    const denom = N - trS - q - 1;
    const val = denom > 0 ? N * Math.log(det(Sig)) + N * (N + trS) / denom : Infinity;
    return { AICc: val, trS };
  }

  function seq(a, b, n) { const out = []; for (let i = 0; i < n; i++) out.push(a + (b - a) * i / (n - 1)); return out; }

  function spatialStats(U, V) {
    const key = new Map(); for (let i = 0; i < U.length; i++) key.set(U[i] + ',' + V[i], [U[i], V[i]]);
    const pts = [...key.values()]; let dmax = 0, dmin = Infinity; const nn = [];
    for (let i = 0; i < pts.length; i++) {
      let best = Infinity;
      for (let j = 0; j < pts.length; j++) if (i !== j) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (d > dmax) dmax = d; if (d < dmin) dmin = d; if (d < best) best = d;
      }
      nn.push(best);
    }
    nn.sort((a, b) => a - b);
    return { dmax, dmin, nnMedian: nn[Math.floor(nn.length / 2)] || 1, nLoc: pts.length };
  }

  function defaultGrid(data) {
    const st = spatialStats(data.U, data.V);
    const times = [...new Set(data.T)].sort((a, b) => a - b);
    let gap = Infinity; for (let i = 1; i < times.length; i++) gap = Math.min(gap, times[i] - times[i - 1]);
    if (!isFinite(gap)) gap = 1;
    const lower = Math.max(st.nnMedian, st.dmax / 40), upper = st.dmax / 2;
    const hS = seq(lower, upper, 15);
    const hT = [1, 2, 3, 4].map(k => k * gap);
    return { hS, hT, dmax: st.dmax, nLoc: st.nLoc };
  }
  function thesisGrid(dmax) {
    const g = seq(1.37, dmax / 2, 15); g.push(2);
    const u = [...new Set(g.map(v => +v.toFixed(12)))].sort((a, b) => a - b);
    return { hS: u, hT: [1, 2, 3, 4] };
  }

  // ---------- MLR baseline ----------
  function mlr(data) {
    const { X, Y } = data, N = X.length, P = X[0].length, q = Y[0].length;
    const w = new Float64Array(N).fill(1); const f = localFit(0, X, Y, w, false);
    const E = zeros(N, q), Yhat = zeros(N, q);
    for (let z = 0; z < N; z++) for (let h = 0; h < q; h++) { let s = 0; for (let a = 0; a < P; a++) s += X[z][a] * f.B[a][h]; Yhat[z][h] = s; E[z][h] = Y[z][h] - s; }
    const mean = new Float64Array(q); for (let z = 0; z < N; z++) for (let h = 0; h < q; h++) mean[h] += Y[z][h] / N;
    const E0 = Y.map(r => r.map((v, h) => v - mean[h]));
    const SSCPf = crossprod(E), SSCPi = crossprod(E0);
    const SST = [...Array(q)].map((_, h) => SSCPi[h][h]);
    const SSE = [...Array(q)].map((_, h) => SSCPf[h][h]);
    const R2 = SSE.map((s, h) => 1 - s / SST[h]);
    const adjR2 = R2.map(r => 1 - (1 - r) * (N - 1) / (N - P));
    const RMSE = SSE.map(s => Math.sqrt(s / N));
    // coefficient SE (per equation OLS)
    const sig2 = SSE.map(s => s / (N - P));
    const SE = f.B.map((row, a) => row.map((_, h) => Math.sqrt(f.Ainv[a][a] * sig2[h])));
    const tval = f.B.map((row, a) => row.map((b, h) => b / SE[a][h]));
    const pval = tval.map(r => r.map(t => pt2(t, N - P)));
    // Wilks lambda simultaneous + Rao F
    const L = det(SSCPf) / det(SSCPi), k = P - 1;
    const s = (k * k + q * q - 5 > 0) ? Math.sqrt((k * k * q * q - 4) / (k * k + q * q - 5)) : 1;
    const m = N - 1 - (k + q + 1) / 2, df1 = k * q, df2 = m * s - (k * q - 2) / 2, Ls = Math.pow(L, 1 / s);
    const F = ((1 - Ls) / Ls) * (df2 / df1);
    return { B: f.B, SE, t: tval, p: pval, Yhat, E, SSCPf, SSCPi, SST, SSE, R2, adjR2, RMSE,
      wilks: { Lambda: L, F, df1, df2, p: pfUpper(F, df1, df2) } };
  }

  // ---------- full GTWMR fit ----------
  function fit(data, hS, hT, progress) {
    const { X, Y, U, V, T } = data, N = X.length, P = X[0].length, q = Y[0].length;
    const w = new Float64Array(N);
    const B = new Array(N), Bread = new Array(N), S = new Array(N), Yhat = zeros(N, q), E = zeros(N, q);
    let nSing = 0;
    for (let z = 0; z < N; z++) {
      weights(z, U, V, T, hS, hT, w);
      const f = localFit(z, X, Y, w, true); if (f.singular) nSing++;
      B[z] = f.B; S[z] = f.srow;
      for (let h = 0; h < q; h++) { let s = 0; for (let a = 0; a < P; a++) s += X[z][a] * f.B[a][h]; Yhat[z][h] = s; E[z][h] = Y[z][h] - s; }
      // diag of Ainv X'W^2X Ainv
      const G = zeros(P, P);
      for (let j = 0; j < N; j++) { const w2 = w[j] * w[j]; if (w2 < 1e-300) continue; const xj = X[j]; for (let a = 0; a < P; a++) { const t = w2 * xj[a]; for (let b = 0; b < P; b++) G[a][b] += t * xj[b]; } }
      const dg = new Float64Array(P);
      for (let a = 0; a < P; a++) { // (Ainv G Ainv)[a][a]
        let s = 0; for (let b = 0; b < P; b++) { let t = 0; for (let c = 0; c < P; c++) t += G[b][c] * f.Ainv[c][a]; s += f.Ainv[a][b] * t; }
        dg[a] = Math.max(s, 0);
      }
      Bread[z] = dg;
      if (progress && z % 20 === 0) progress(z / N * 0.6);
    }
    // M = I - S ; MtM = M'M ; delta1 = tr(MtM) ; delta2 = tr(MtM^2) = ||MtM||_F^2
    let trS = 0; for (let z = 0; z < N; z++) trS += S[z][z];
    const M = zeros(N, N);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) M[i][j] = (i === j ? 1 : 0) - S[i][j];
    const MtM = zeros(N, N);
    for (let k = 0; k < N; k++) { const Mk = M[k]; for (let i = 0; i < N; i++) { const a = Mk[i]; if (a === 0) continue; const row = MtM[i]; for (let j = i; j < N; j++) row[j] += a * Mk[j]; } if (progress && k % 40 === 0) progress(0.6 + 0.35 * k / N); }
    let delta1 = 0, delta2 = 0;
    for (let i = 0; i < N; i++) { delta1 += MtM[i][i]; for (let j = i; j < N; j++) { const v = MtM[i][j]; delta2 += (i === j ? 1 : 2) * v * v; } }
    const dfEff = delta1 * delta1 / delta2;
    const SSPE = crossprod(E);
    const SigmaOmega = SSPE.map(r => r.map(v => v / dfEff));
    const sd = [...Array(q)].map((_, h) => Math.sqrt(SigmaOmega[h][h]));
    const SE = B.map((_, z) => [...Array(P)].map((_, a) => [...Array(q)].map((_, h) => Math.sqrt(Bread[z][a]) * sd[h])));
    const tval = B.map((Bz, z) => Bz.map((row, a) => row.map((b, h) => b / SE[z][a][h])));
    const pval = tval.map(tz => tz.map(r => r.map(t => pt2(t, dfEff))));
    // local R2 (weighted, Fotheringham 2002)
    const R2local = zeros(N, q);
    for (let z = 0; z < N; z++) {
      weights(z, U, V, T, hS, hT, w); let Wsum = 0; for (let j = 0; j < N; j++) Wsum += w[j];
      for (let h = 0; h < q; h++) {
        let ybar = 0; for (let j = 0; j < N; j++) ybar += w[j] * Y[j][h]; ybar /= Wsum;
        let sse = 0, sst = 0;
        for (let j = 0; j < N; j++) { let yp = 0; for (let a = 0; a < P; a++) yp += X[j][a] * B[z][a][h]; sse += w[j] * (Y[j][h] - yp) ** 2; sst += w[j] * (Y[j][h] - ybar) ** 2; }
        R2local[z][h] = sst > 0 ? 1 - sse / sst : NaN;
      }
    }
    const base = mlr(data);
    const SSE = [...Array(q)].map((_, h) => SSPE[h][h]);
    const R2 = SSE.map((s, h) => 1 - s / base.SST[h]);
    const adjR2 = R2.map(r => 1 - (1 - r) * (N - 1) / (N - trS - 1));
    const RMSE = SSE.map(s => Math.sqrt(s / N));
    const AICc = N * Math.log(det(SigmaOmega)) + N * (N + trS) / (N - trS - q - 1);
    // fit test vs MLR
    const SigG = SSPE.map(r => r.map(v => v / N));
    const Lk = det(SigG) / det(base.SSCPf.map(r => r.map(v => v / N)));
    const df1k = Math.max(trS - P, 1), df2k = dfEff, Fk = ((1 - Lk) / Lk) * (df2k / df1k);
    const Ls = det(SigG) / det(base.SSCPi.map(r => r.map(v => v / N)));
    const df1s = (P - 1) * q, Fs = ((1 - Ls) / Ls) * (dfEff / df1s);
    // partial test counts (predictors only)
    let nTest = 0, nSig = 0; const allP = [];
    const sigPct = [...Array(P - 1)].map(() => new Array(q).fill(0));
    for (let z = 0; z < N; z++) for (let a = 1; a < P; a++) for (let h = 0; h < q; h++) {
      nTest++; const p = pval[z][a][h]; allP.push(p); if (p < 0.05) { nSig++; sigPct[a - 1][h]++; }
    }
    // BH FDR
    const sorted = allP.slice().sort((a, b) => a - b); let kmax = 0;
    for (let i = 0; i < sorted.length; i++) if (sorted[i] <= 0.05 * (i + 1) / sorted.length) kmax = i + 1;
    if (progress) progress(1);
    return {
      hS, hT, N, P, q, B, SE, t: tval, p: pval, Yhat, E, R2local, trS, delta1, delta2, dfEff, SigmaOmega,
      R2, adjR2, RMSE, AICc, nSingular: nSing, mlr: base,
      fitTest: { Lambda: Lk, F: Fk, df1: df1k, df2: df2k, p: pfUpper(Fk, df1k, df2k) },
      simTest: { Lambda: Ls, F: Fs, df1: df1s, df2: dfEff, p: pfUpper(Fs, df1s, dfEff) },
      partial: { nTest, nSig, nSigFDR: kmax, sigPct: sigPct.map(r => r.map(c => 100 * c / N)) }
    };
  }

  function gridSearch(data, grid, progress) {
    const res = []; const tot = grid.hS.length * grid.hT.length; let k = 0;
    for (const hT of grid.hT) for (const hS of grid.hS) {
      const r = aicc(data, hS, hT); res.push({ hS, hT, AICc: r.AICc, trS: r.trS });
      k++; if (progress) progress(k / tot);
    }
    let best = res[0]; for (const r of res) if (r.AICc < best.AICc) best = r;
    return { table: res, best };
  }

  // Build data object from rows: [{loc, t, u, v, y:[..], x:[..]}]
  function makeData(rows) {
    return {
      X: rows.map(r => [1, ...r.x]), Y: rows.map(r => r.y.slice()),
      U: Float64Array.from(rows.map(r => r.u)), V: Float64Array.from(rows.map(r => r.v)), T: Float64Array.from(rows.map(r => r.t))
    };
  }

  const API = { makeData, aicc, fit, mlr, gridSearch, defaultGrid, thesisGrid, spatialStats, pt2, pfUpper, det };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.GTWMR = API;
})(typeof self !== 'undefined' ? self : this);
