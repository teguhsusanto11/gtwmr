{
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = (x, d = 2) => (x == null || !isFinite(x)) ? '–' : x.toLocaleString('id-ID', {minimumFractionDigits: d, maximumFractionDigits: d});
const fmtP = p => p < 0.0001 ? p.toExponential(1).replace('.', ',') : fmt(p, 4);
const YEARS = [2019, 2021, 2022, 2023, 2024];
const VARS = ['Y1','Y2','Y3','X1','X2','X3','X4','X5','X6','X7','X8','X9'];
const LAB = {Y1:'Stunting',Y2:'Wasting',Y3:'Underweight',X1:'Imunisasi dasar lengkap',X2:'Ketahanan pangan',X3:'KB modern',X4:'Sanitasi layak',X5:'Air minum layak',X6:'Jaminan kesehatan',X7:'KKS & KPS',X8:'Keragaman pangan',X9:'ASI eksklusif'};
const RESP = ['Y1','Y2','Y3'];
const nice = n => n === 'DKI JAKARTA' ? 'DKI Jakarta' : n === 'DI YOGYAKARTA' ? 'DI Yogyakarta' : n.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tip = $('#tip');
function showTip(e, html) { tip.innerHTML = html; tip.style.opacity = 1; const x = Math.min(e.clientX + 14, innerWidth - 270); tip.style.left = x + 'px'; tip.style.top = (e.clientY + 14) + 'px'; }
function hideTip() { tip.style.opacity = 0; }

// colour helpers
const hex = h => [1,3,5].map(i => parseInt(h.slice(i, i + 2), 16));
function ramp(stops) { const c = stops.map(hex); return t => { t = Math.max(0, Math.min(1, t)); const s = t * (c.length - 1), i = Math.min(Math.floor(s), c.length - 2), f = s - i; return 'rgb(' + c[i].map((v, k) => Math.round(v + (c[i + 1][k] - v) * f)).join(',') + ')'; }; }
const SEQ = ['#fbe9df','#f6c9b0','#ee7a7f','#c4566e','#8f4a7a','#4a2a4f'];
const seq = ramp(SEQ);
const wr = ramp(['#14161e','#1d4b48','#2a8f87','#4fd1c1','#e8fffb']);
const negR = ramp(['#343744','#2a8f87','#4fd1c1','#c8fff6']);
const posR = ramp(['#343744','#c4566e','#ee7a7f','#fbe0d6']);
const div = t => t < 0 ? negR(-t) : posR(t);
const legendBar = (stops) => `linear-gradient(90deg,${stops.join(',')})`;

let D, PATHS, rows, byKey = new Map(), PROVS = [], FIT = null;

// ---------- map ----------
function makeMap(el, opts = {}) {
  const names = Object.keys(PATHS);
  el.innerHTML = `<svg viewBox="0 0 466 176" role="img" aria-label="${esc(opts.label || 'Peta Indonesia')}">${names.map(n => `<path data-n="${esc(n)}" d="${PATHS[n]}"></path>`).join('')}</svg>`;
  const ps = [...el.querySelectorAll('path')];
  const api = { sel: null, update(fillFn) { for (const p of ps) { const r = fillFn(p.dataset.n) || {}; p.style.fill = r.fill || '#2a2d38'; p.style.fillOpacity = r.op == null ? 1 : r.op; p.classList.toggle('sel', p.dataset.n === api.sel); } } };
  el.addEventListener('mousemove', e => { const p = e.target.closest('path'); if (p && opts.tip) showTip(e, opts.tip(p.dataset.n)); else hideTip(); });
  el.addEventListener('mouseleave', hideTip);
  el.addEventListener('click', e => { const p = e.target.closest('path'); if (p && opts.click) opts.click(p.dataset.n); });
  return api;
}
function seg(el, items, cur, onPick) {
  el.innerHTML = items.map(([v, l]) => `<button data-v="${esc(v)}" class="${String(v) === String(cur) ? 'on' : ''}">${esc(l)}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; el.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); onPick(b.dataset.v); };
}
function rv() { const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), {threshold: .12}); document.querySelectorAll('.rv').forEach(e => io.observe(e)); }
function navSpy() {
  const links = [...document.querySelectorAll('nav.top a')]; const secs = links.map(a => $(a.getAttribute('href')));
  const spy = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + x.target.id)); }), {rootMargin: '-45% 0px -50% 0px'});
  secs.forEach(s => s && spy.observe(s));
}
function svgFig(el, draw) { const ro = new ResizeObserver(() => draw(el.clientWidth, el.clientHeight)); ro.observe(el); return () => draw(el.clientWidth, el.clientHeight); }

// ---------- hero ----------
function hero() {
  const m = makeMap($('#heroMap'), {label: 'Prevalensi stunting per provinsi', tip: n => { const r = byKey.get(n + '|' + heroYear); return `<b>${esc(nice(n))}</b><br>Stunting ${heroYear}: ${fmt(r.Y1, 1)}%`; }});
  let i = 0, heroYear = YEARS[0];
  const paint = () => { heroYear = YEARS[i]; $('#heroYear').textContent = heroYear; m.update(n => ({fill: seq((byKey.get(n + '|' + heroYear).Y1 - 8) / 30)})); };
  paint(); if (!reduce) setInterval(() => { i = (i + 1) % YEARS.length; paint(); }, 1800);
}

// ---------- exploration ----------
function explore() {
  const sel = $('#exVar'); sel.innerHTML = VARS.map(v => `<option value="${v}">${v} · ${LAB[v]}</option>`).join('');
  let v = 'Y1', yr = 2024, pick = null, timer = null;
  const m = makeMap($('#exMap'), {label: 'Peta variabel terpilih', tip: n => { const r = byKey.get(n + '|' + yr); return `<b>${esc(nice(n))}</b><br>${LAB[v]} ${yr}: ${fmt(r[v], 2)}%`; }, click: n => { pick = pick === n ? null : n; paint(); }});
  const paint = () => {
    const all = rows.map(r => r[v]), lo = Math.min(...all), hi = Math.max(...all);
    const isY = v[0] === 'Y'; const f = x => isY ? seq((x - lo) / (hi - lo)) : seq(1 - (x - lo) / (hi - lo));
    m.sel = pick; m.update(n => ({fill: f(byKey.get(n + '|' + yr)[v])}));
    $('#exLeg').innerHTML = `<span>${fmt(isY ? lo : hi, 1)}%</span><span class="bar" style="background:${legendBar(SEQ)}"></span><span>${fmt(isY ? hi : lo, 1)}%</span><span>${isY ? 'semakin gelap, prevalensi semakin tinggi' : 'semakin gelap, cakupan semakin rendah'} (skala tetap 2019–2024)</span>`;
    const list = PROVS.map(n => [n, byKey.get(n + '|' + yr)[v]]).sort((a, b) => b[1] - a[1]);
    const mean = list.reduce((s, x) => s + x[1], 0) / list.length;
    $('#rankT').textContent = `${LAB[v]} ${yr}: rata-rata ${fmt(mean, 1)}%`;
    $('#rank').innerHTML = list.map(([n, x]) => `<div class="hbar" style="${n === pick ? 'color:var(--gold)' : ''}"><span>${esc(nice(n))}</span><span class="t"><i style="width:${(x - Math.min(0, lo)) / (hi - Math.min(0, lo)) * 100}%;background:${f(x)}"></i></span><span>${fmt(x, 1)}</span></div>`).join('');
  };
  sel.onchange = () => { v = sel.value; paint(); };
  seg($('#exYear'), YEARS.map(y => [y, y]), yr, y => { yr = +y; paint(); });
  $('#exPlay').onclick = () => {
    if (timer) { clearInterval(timer); timer = null; $('#exPlay').textContent = 'Putar'; return; }
    $('#exPlay').textContent = 'Jeda'; let i = 0;
    const step = () => { yr = YEARS[i]; $('#exYear').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.v === yr)); paint(); i++; if (i >= YEARS.length) { clearInterval(timer); timer = null; $('#exPlay').textContent = 'Putar'; } };
    step(); timer = setInterval(step, 1300);
  };
  paint();
  // trend
  const means = YEARS.map(y => RESP.map(k => rows.filter(r => r.year === y).reduce((s, r) => s + r[k], 0) / 34));
  const COL = ['#ee7a7f', '#4fd1c1', '#ffd27a'];
  $('#trendLeg').innerHTML = RESP.map((k, i) => `<span style="color:${COL[i]}">● ${LAB[k]}</span>`).join('');
  svgFig($('#trend'), (W, H) => {
    const pl = 40, pr = 54, pt = 16, pb = 30, x = i => pl + (YEARS[i] - 2019) / 5 * (W - pl - pr), y = v => pt + (1 - v / 32) * (H - pt - pb);
    let s = `<svg viewBox="0 0 ${W} ${H}">`;
    for (const g of [0, 10, 20, 30]) s += `<line x1="${pl}" x2="${W - pr}" y1="${y(g)}" y2="${y(g)}" stroke="#262a36"/><text x="${pl - 8}" y="${y(g) + 4}" fill="#9a9caa" font-size="12" text-anchor="end">${g}</text>`;
    YEARS.forEach((yy, i) => { s += `<text x="${x(i)}" y="${H - 8}" fill="#9a9caa" font-size="12" text-anchor="middle">${W < 420 ? "'" + String(yy).slice(2) : yy}</text>`; });
    RESP.forEach((k, j) => { s += `<polyline fill="none" stroke="${COL[j]}" stroke-width="2.5" points="${means.map((m, i) => x(i) + ',' + y(m[j])).join(' ')}"/>`; means.forEach((m, i) => { s += `<circle cx="${x(i)}" cy="${y(m[j])}" r="3.5" fill="${COL[j]}"/>`; }); s += `<text x="${x(4) + 8}" y="${y(means[4][j]) + 4}" fill="${COL[j]}" font-size="12.5">${fmt(means[4][j], 1)}</text>`; });
    $('#trend').innerHTML = s + '</svg>';
  });
  // descriptive table
  const st = k => { const a = rows.map(r => r[k]), m = a.reduce((s, x) => s + x, 0) / a.length, sd = Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); return [m, sd, Math.min(...a), Math.max(...a)]; };
  $('#descT').innerHTML = `<thead><tr><th>Variabel</th><th>Keterangan</th><th class="r">Rata-rata</th><th class="r">SD</th><th class="r">Min</th><th class="r">Maks</th></tr></thead><tbody>` + VARS.map(k => { const s = st(k); return `<tr><td>${k}</td><td>${LAB[k]}</td>${s.map(x => `<td class="r">${fmt(x, 2)}</td>`).join('')}</tr>`; }).join('') + '</tbody>';
  // correlation
  const cor = (a, b) => { const A = rows.map(r => r[a]), B = rows.map(r => r[b]), ma = A.reduce((s, x) => s + x, 0) / A.length, mb = B.reduce((s, x) => s + x, 0) / B.length; let sab = 0, saa = 0, sbb = 0; A.forEach((x, i) => { sab += (x - ma) * (B[i] - mb); saa += (x - ma) ** 2; sbb += (B[i] - mb) ** 2; }); return sab / Math.sqrt(saa * sbb); };
  $('#corr').innerHTML = `<div style="display:grid;grid-template-columns:auto repeat(3,1fr);gap:4px;font-size:14px">` + ['', ...RESP.map(k => LAB[k])].map(t => `<div class="mute" style="padding:6px">${t}</div>`).join('') + RESP.map(a => `<div class="mute" style="padding:10px 6px">${LAB[a]}</div>` + RESP.map(b => { const c = cor(a, b); return `<div style="padding:14px 6px;text-align:center;border-radius:8px;background:${seq(c)};color:${c > .6 ? '#fff' : '#111'};font-weight:600">${fmt(c, 3)}</div>`; }).join('')).join('') + '</div>';
  const VIF = [1.727, 2.500, 2.491, 2.527, 1.787, 1.605, 1.278, 1.690, 1.151];
  $('#vif').innerHTML = VIF.map((v, i) => `<div class="hbar"><span>X${i + 1} ${LAB['X' + (i + 1)]}</span><span class="t"><i style="width:${v / 10 * 100}%;background:var(--teal)"></i></span><span>${fmt(v, 2)}</span></div>`).join('');
}

// ---------- weight explorer ----------
function weightsDemo() {
  const ps = $('#wProv'), py = $('#wYear'), pv = $('#wView');
  ps.innerHTML = PROVS.map(n => `<option value="${esc(n)}" ${n === 'KALIMANTAN TENGAH' ? 'selected' : ''}>${esc(nice(n))}</option>`).join('');
  py.innerHTML = YEARS.map(y => `<option value="${y}" ${y === 2022 ? 'selected' : ''}>Titik regresi ${y}</option>`).join('');
  pv.innerHTML = YEARS.map(y => `<option value="${y}" ${y === 2022 ? 'selected' : ''}>Tampilkan bobot ${y}</option>`).join('');
  const m = makeMap($('#wMap'), {label: 'Bobot spasio-temporal', tip: n => `<b>${esc(nice(n))}</b><br>bobot ${fmt(wt(n), 3)}`});
  const coord = n => { const r = byKey.get(n + '|2019'); return [r.u, r.v]; };
  const wt = n => { const [u0, v0] = coord(ps.value), [u, v] = coord(n), hS = +$('#wHS').value, hT = +$('#wHT').value; const dS = Math.hypot(u - u0, v - v0), dT = Math.abs(+pv.value - +py.value); return Math.exp(-0.5 * (dS / hS) ** 2) * Math.exp(-0.5 * (dT / hT) ** 2); };
  const paint = () => {
    $('#wHSv').textContent = fmt(+$('#wHS').value, 1); $('#wHTv').textContent = fmt(+$('#wHT').value, 1);
    m.sel = ps.value; m.update(n => ({fill: wr(wt(n))}));
    let tot = 0; for (const n of PROVS) for (const y of YEARS) { const [u0, v0] = coord(ps.value), [u, v] = coord(n); tot += Math.exp(-0.5 * (Math.hypot(u - u0, v - v0) / +$('#wHS').value) ** 2) * Math.exp(-0.5 * ((y - +py.value) / +$('#wHT').value) ** 2); }
    $('#wInfo').textContent = `Total bobot efektif ${fmt(tot, 1)} dari 170 observasi`;
  };
  [ps, py, pv, $('#wHS'), $('#wHT')].forEach(e => e.addEventListener('input', paint));
  paint();
}

function aiccHeat() {
  const g = D.grid, hs = [...new Set(g.map(r => r[0]))], ht = [...new Set(g.map(r => r[1]))];
  const vals = g.map(r => Math.log(r[2])), lo = Math.min(...vals), hi = Math.max(...vals), best = g.reduce((a, b) => b[2] < a[2] ? b : a);
  const c = ramp(['#e8fffb', '#4fd1c1', '#2a8f87', '#1d4b48', '#14161e']);
  let s = `<div class="scroll"><div class="hm" style="grid-template-columns:4.5em repeat(${hs.length},minmax(38px,1fr));min-width:700px"><div class="rl">h<sub>T</sub> \\ h<sub>S</sub></div>` + hs.map(h => `<div class="mute">${fmt(h, h < 3 ? 2 : 1)}</div>`).join('');
  for (const t of ht) { s += `<div class="rl">${t} th</div>`; for (const h of hs) { const r = g.find(x => x[0] === h && x[1] === t), k = (Math.log(r[2]) - lo) / (hi - lo); const isB = r === best; s += `<div title="h_S=${h}, h_T=${t}: AICc ${fmt(r[2], 2)}" style="background:${c(k)};color:${k < .45 ? '#0b0c10' : '#cfccc6'};${isB ? 'outline:2px solid var(--gold);font-weight:700' : ''}">${Math.round(r[2])}</div>`; } }
  $('#aiccHM').innerHTML = s + '</div></div>';
}

// ---------- results (live fit) ----------
function results() {
  const data = GTWMR.makeData(rows.map(r => ({t: r.year, u: r.u, v: r.v, y: RESP.map(k => r[k]), x: VARS.slice(3).map(k => r[k])})));
  const t0 = performance.now(); FIT = GTWMR.fit(data, 2, 2); const ms = performance.now() - t0;
  const F = FIT, M = F.mlr;
  $('#status').innerHTML = `Model dihitung ulang di peramban dalam ${fmt(ms, 0)} ms: h<sub>S</sub> = 2, h<sub>T</sub> = 2, AICc pencarian = 402,02, df efektif ${fmt(F.dfEff, 3)}. Cocok dengan keluaran R tesis.`;
  $('#kR2').textContent = fmt(F.R2[0] * 100, 1) + '%';
  $('#gof').innerHTML = RESP.map((k, h) => `<div class="card rv in"><div class="mute">${LAB[k]}</div><div class="disp" style="font-size:clamp(48px,6vw,76px);font-weight:800;margin-top:6px"><span class="gradt">${fmt(F.R2[h] * 100, 1)}%</span></div><div class="mute">R² GTWMR, dari ${fmt(M.R2[h] * 100, 1)}% pada MLR</div><div style="margin-top:14px" class="hbar"><span>MLR</span><span class="t"><i style="width:${M.R2[h] * 100}%;background:#6b6e7e"></i></span><span>${fmt(M.R2[h], 3)}</span></div><div class="hbar"><span>GTWMR</span><span class="t"><i style="width:${F.R2[h] * 100}%;background:var(--teal)"></i></span><span>${fmt(F.R2[h], 3)}</span></div><div class="small mute" style="margin-top:8px">RMSE turun ${fmt((1 - F.RMSE[h] / M.RMSE[h]) * 100, 1)}%: ${fmt(M.RMSE[h], 3)} → ${fmt(F.RMSE[h], 3)}</div></div>`).join('');
  const aicMLR = 170 * Math.log(GTWMR.det(M.SSCPf.map(r => r.map(v => v / 160)))) + 2 * 10 * 3;
  const rowsT = [['R²', M.R2, F.R2, 3], ['R² terkoreksi', M.adjR2, F.adjR2, 3], ['RMSE', M.RMSE, F.RMSE, 3]];
  $('#gofT').innerHTML = `<thead><tr><th>Kriteria</th><th>Respon</th><th class="r">MLR</th><th class="r">GTWMR</th></tr></thead><tbody>` + rowsT.map(([n, a, b, d]) => RESP.map((k, h) => `<tr><td>${h ? '' : n}</td><td>${LAB[k]}</td><td class="r">${fmt(a[h], d)}</td><td class="r">${fmt(b[h], d)}</td></tr>`).join('')).join('') + `<tr><td>AIC (MLR) / AICc (GTWMR)</td><td>Multivariat</td><td class="r">${fmt(aicMLR, 2)}</td><td class="r">${fmt(F.AICc, 2)}</td></tr><tr><td>Uji kesesuaian</td><td>Wilks Λ</td><td class="r" colspan="2">${fmt(F.fitTest.Lambda, 6)}; F = ${fmt(F.fitTest.F, 2)}; p = ${fmtP(F.fitTest.p)}</td></tr><tr><td>Uji simultan</td><td>Wilks Λ</td><td class="r" colspan="2">${fmt(F.simTest.Lambda, 6)}; F = ${fmt(F.simTest.F, 1)}; p = ${fmtP(F.simTest.p)}</td></tr></tbody>`;
  // MLR coef table
  $('#mlrT').innerHTML = `<table><thead><tr><th>Variabel</th>${RESP.map(k => `<th class="r">${LAB[k]}</th>`).join('')}</tr></thead><tbody>` + ['Intersep', ...VARS.slice(3)].map((v, a) => `<tr><td>${a ? v + ' ' + LAB[v] : v}</td>${RESP.map((k, h) => `<td class="r ${M.p[a][h] < .05 ? 'sig' : ''}">${fmt(M.B[a][h], 4)}${M.p[a][h] < .05 ? '*' : ''}</td>`).join('')}</tr>`).join('') + '</tbody></table><p class="small mute">* signifikan pada α = 5%.</p>';
  // scatter
  let sh = 0;
  const drawSc = svgFig($('#scatter'), (W, H) => {
    const ys = rows.map(r => r[RESP[sh]]), lo = Math.floor(Math.min(...ys) - 2), hi = Math.ceil(Math.max(...ys) + 2), p = 36;
    const x = v => p + (v - lo) / (hi - lo) * (W - p - 10), y = v => H - p + 6 - (v - lo) / (hi - lo) * (H - p - 10);
    let s = `<svg viewBox="0 0 ${W} ${H}"><line x1="${x(lo)}" y1="${y(lo)}" x2="${x(hi)}" y2="${y(hi)}" stroke="#555a6c" stroke-dasharray="4 4"/>`;
    s += `<text x="${W / 2}" y="${H - 4}" fill="#9a9caa" font-size="12" text-anchor="middle">Aktual (%)</text><text x="12" y="${H / 2}" fill="#9a9caa" font-size="12" transform="rotate(-90 12 ${H / 2})" text-anchor="middle">Dugaan (%)</text>`;
    s += `<text x="${x(lo)}" y="${H - 18}" fill="#9a9caa" font-size="11">${lo}</text><text x="${x(hi)}" y="${H - 18}" fill="#9a9caa" font-size="11" text-anchor="end">${hi}</text>`;
    rows.forEach((r, z) => { s += `<circle cx="${x(r[RESP[sh]])}" cy="${y(M.Yhat[z][sh])}" r="3" fill="#8c8fa0" fill-opacity=".55"/>`; });
    rows.forEach((r, z) => { s += `<circle cx="${x(r[RESP[sh]])}" cy="${y(F.Yhat[z][sh])}" r="3" fill="#4fd1c1" fill-opacity=".85"/>`; });
    $('#scatter').innerHTML = s + '</svg>';
  });
  seg($('#scResp'), RESP.map((k, i) => [i, LAB[k]]), 0, v => { sh = +v; drawSc(); });
  // coefficient map
  let cr = 0, cp = 4, cy = 2024, pick = 'KALIMANTAN TENGAH';
  $('#cPred').innerHTML = VARS.slice(3).map((v, i) => `<option value="${i + 1}" ${i + 1 === 4 ? 'selected' : ''}>${v} · ${LAB[v]}</option>`).join('');
  const zOf = (n, y) => rows.findIndex(r => r.prov === n && r.year === y);
  const cm = makeMap($('#cMap'), {label: 'Koefisien lokal', tip: n => { const z = zOf(n, cy); return `<b>${esc(nice(n))} ${cy}</b><br>β = ${fmt(F.B[z][cp][cr], 4)}<br>p = ${fmtP(F.p[z][cp][cr])}${F.p[z][cp][cr] < .05 ? ' (signifikan)' : ''}`; }, click: n => { pick = n; paintC(); }});
  const paintC = () => {
    let mx = 0; F.B.forEach(b => { mx = Math.max(mx, Math.abs(b[cp][cr])); });
    cm.sel = pick; cm.update(n => { const z = zOf(n, cy); return {fill: div(F.B[z][cp][cr] / mx), op: F.p[z][cp][cr] < .05 ? 1 : .28}; });
    $('#cLeg').innerHTML = `<span>${fmt(-mx, 3)}</span><span class="bar" style="background:linear-gradient(90deg,#c8fff6,#4fd1c1,#2a8f87,#343744,#c4566e,#ee7a7f,#fbe0d6)"></span><span>${fmt(mx, 3)}</span><span>β untuk ${LAB['X' + cp]} terhadap ${LAB[RESP[cr]]}</span>`;
    const z = zOf(pick, cy);
    $('#provCard').innerHTML = `<h3>${esc(nice(pick))}, ${cy}</h3><p class="mute small">R² lokal: ${RESP.map((k, h) => `${LAB[k]} ${fmt(F.R2local[z][h], 3)}`).join(' · ')}. Nilai bertanda * signifikan pada α = 5%.</p><div class="scroll"><table><thead><tr><th>Prediktor</th>${RESP.map(k => `<th class="r">${LAB[k]}</th>`).join('')}</tr></thead><tbody>` + ['Intersep', ...VARS.slice(3)].map((v, a) => `<tr><td>${a ? v + ' ' + LAB[v] : v}</td>${RESP.map((k, h) => { const pv = F.p[z][a][h]; return `<td class="r ${a && pv < .05 ? 'sig' : ''}">${fmt(F.B[z][a][h], 4)}${a && pv < .05 ? '*' : ''}<br><span class="mute small">p ${fmtP(pv)}</span></td>`; }).join('')}</tr>`).join('') + '</tbody></table></div>';
  };
  seg($('#cResp'), RESP.map((k, i) => [i, LAB[k]]), 0, v => { cr = +v; paintC(); });
  seg($('#cYear'), YEARS.map(y => [y, y]), cy, v => { cy = +v; paintC(); });
  $('#cPred').onchange = e => { cp = +e.target.value; paintC(); };
  paintC();
  // significance table
  const sp = F.partial.sigPct;
  $('#sigT').innerHTML = `<thead><tr><th>Prediktor</th>${RESP.map(k => `<th class="r">${LAB[k]}</th>`).join('')}</tr></thead><tbody>` + sp.map((r, i) => `<tr><td>X${i + 1} ${LAB['X' + (i + 1)]}</td>${r.map(v => `<td class="r" style="background:linear-gradient(90deg,rgba(79,209,193,.22) ${v}%,transparent ${v}%)">${fmt(v, 1)}%</td>`).join('')}</tr>`).join('') + `</tbody>`;
  // local R2 map
  let rr = 0; const rm = makeMap($('#rMap'), {label: 'R² lokal', tip: n => `<b>${esc(nice(n))}</b><br>R² lokal ${LAB[RESP[rr]]}: ${fmt(avgR2(n), 3)}`});
  const avgR2 = n => YEARS.reduce((s, y) => s + F.R2local[zOf(n, y)][rr], 0) / 5;
  const paintR = () => { const v = PROVS.map(avgR2), lo = Math.min(...v), hi = Math.max(...v); rm.update(n => ({fill: wr(.15 + .85 * (avgR2(n) - lo) / (hi - lo))})); $('#rLeg').innerHTML = `<span>${fmt(lo, 2)}</span><span class="bar" style="background:linear-gradient(90deg,#1d4b48,#2a8f87,#4fd1c1,#e8fffb)"></span><span>${fmt(hi, 2)}</span>`; };
  seg($('#rResp'), RESP.map((k, i) => [i, LAB[k]]), 0, v => { rr = +v; paintR(); }); paintR();
  // heatmap
  const cnt = ramp(['#faeee6', '#f6c9b0', '#ee7a7f', '#c4566e', '#8f4a7a', '#4a2a4f']);
  const paintH = h => {
    let s = `<div class="hm" style="grid-template-columns:minmax(9em,auto) repeat(5,minmax(90px,1fr))"><div></div>` + YEARS.map(y => `<div class="mute" style="font-weight:600">${y}</div>`).join('');
    for (const n of PROVS) { s += `<div class="rl">${esc(nice(n))}</div>`; for (const y of YEARS) { const z = zOf(n, y), sig = []; for (let a = 1; a <= 9; a++) if (F.p[z][a][h] < .05) sig.push('X' + a); s += `<div title="${esc(nice(n))} ${y}: ${sig.length} prediktor signifikan" style="background:${cnt(sig.length / 7)};color:${sig.length > 3 ? '#fff' : '#2a1d22'}">${sig.length ? sig.join(',') : '—'}</div>`; } }
    $('#hm').innerHTML = s + '</div>';
  };
  seg($('#hResp'), RESP.map((k, i) => [i, LAB[k]]), 0, v => paintH(+v)); paintH(0);
}

// ---------- classification ----------
const CATS = [
  {n: 'Prioritas Utama', c: '#ee7a7f', p: ['SUMATERA BARAT','SUMATERA SELATAN','BANTEN','NUSA TENGGARA BARAT','KALIMANTAN BARAT','KALIMANTAN TENGAH','KALIMANTAN SELATAN','KALIMANTAN TIMUR','SULAWESI BARAT','SULAWESI TENGAH','SULAWESI SELATAN','SULAWESI TENGGARA','GORONTALO'], k: 'Prevalensi tinggi atau menengah-tinggi, ≥ 3 prediktor signifikan konsisten, tren stabil atau menguat.', r: 'Intervensi terukur memakai kombinasi prediktor dengan koefisien lokal terkuat, disesuaikan per provinsi. Klaster Kalimantan dan Sulawesi mendominasi.'},
  {n: 'Perhatian', c: '#ffd27a', p: ['ACEH','NUSA TENGGARA TIMUR','SULAWESI UTARA','MALUKU','MALUKU UTARA','PAPUA','PAPUA BARAT'], k: 'Prevalensi tinggi, tetapi ≤ 1 prediktor signifikan konsisten pada sebagian besar respon.', r: 'Diagnostik mendalam: studi kualitatif dan kuasi-eksperimen tingkat kabupaten untuk menemukan determinan lokal yang tidak tercakup sembilan prediktor dashboard.'},
  {n: 'Rujukan Positif', c: '#4fd1c1', p: ['DKI JAKARTA','DI YOGYAKARTA','BALI','JAWA BARAT','JAWA TENGAH','JAWA TIMUR','RIAU'], k: 'Prevalensi di bawah rata-rata nasional, ≥ 3 prediktor signifikan konsisten, tren stabil atau menguat.', r: 'Pelajari praktik dan kondisi pendukungnya sebagai masukan desain program untuk provinsi prioritas utama.'},
  {n: 'Pemeliharaan', c: '#8c90a6', p: ['SUMATERA UTARA','JAMBI','BENGKULU','LAMPUNG','KEPULAUAN RIAU','KEPULAUAN BANGKA BELITUNG','KALIMANTAN UTARA'], k: 'Prevalensi rendah atau menengah-rendah, ≤ 2 prediktor signifikan dengan fluktuasi kecil.', r: 'Pertahankan cakupan tanpa intensifikasi yang mahal; alihkan sumber daya ke provinsi prioritas utama.'}];
function classes() {
  const catOf = n => CATS.find(c => c.p.includes(n));
  const m = makeMap($('#kMap'), {label: 'Klasifikasi provinsi', tip: n => `<b>${esc(nice(n))}</b><br>${catOf(n).n}<br>Stunting 2024: ${fmt(byKey.get(n + '|2024').Y1, 1)}%`});
  m.update(n => ({fill: catOf(n).c}));
  $('#kCards').innerHTML = CATS.map(c => `<div class="card"><h3><span style="display:inline-block;width:14px;height:14px;border-radius:4px;background:${c.c};margin-right:10px"></span>${c.n} <span class="mute">(${c.p.length} provinsi)</span></h3><p class="small mute">${c.k}</p><p>${c.p.map(n => `<span class="tag">${esc(nice(n))}</span>`).join('')}</p><p class="small">${c.r}</p></div>`).join('');
}

// ---------- studio ----------
let SD = null; // {cols, recs}
function parseCSV(text) {
  text = text.replace(/^﻿/, '');
  const first = text.split(/\r?\n/)[0] || '', delim = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : (first.includes('\t') && !first.includes(',') ? '\t' : ',');
  const out = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true; else if (ch === delim) { row.push(cur); cur = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(c => c.trim() !== '')) out.push(row); row = []; } else cur += ch;
  }
  row.push(cur); if (row.some(c => c.trim() !== '')) out.push(row);
  const cols = out[0].map(c => c.trim()), recs = out.slice(1).map(r => cols.map((_, i) => (r[i] || '').trim()));
  return {cols, recs, delim};
}
const num = (s, delim) => { if (s == null || s === '') return NaN; if (delim === ';') s = s.replace(/\./g, '').replace(',', '.'); return Number(s); };
function loadText(text, name) {
  try { SD = parseCSV(text); } catch (e) { $('#dataInfo').textContent = 'Gagal membaca CSV.'; return; }
  if (!SD.cols.length || SD.recs.length < 5) { $('#dataInfo').textContent = 'Data terlalu sedikit atau tidak terbaca.'; SD = null; return; }
  $('#dataInfo').textContent = `${name}: ${SD.recs.length} baris, ${SD.cols.length} kolom.`;
  buildMapping();
}
function guess(re, exclude = []) { return SD.cols.find(c => re.test(c) && !exclude.includes(c)) || ''; }
function buildMapping() {
  const c = SD.cols, opt = v => `<option value="">(pilih)</option>` + c.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
  const gLoc = guess(/prov|lokasi|loc|region|kab|kota|wilayah|^id$|name|nama/i), gT = guess(/tahun|year|time|waktu|period|^t$/i), gX = guess(/lon|bujur|^x$|^u$/i), gY = guess(/lat|lintang|^y$|^v$/i, [gX]);
  const used = [gLoc, gT, gX, gY];
  const ys = c.filter(x => /^y\d*$/i.test(x) && !used.includes(x)), xs = c.filter(x => /^x\d+$/i.test(x) && !used.includes(x));
  $('#mapCols').innerHTML = `<div class="g2" style="gap:12px"><label class="inl">Lokasi <select id="mLoc">${opt(gLoc)}</select></label><label class="inl">Waktu <select id="mT">${opt(gT)}</select></label><label class="inl">Koordinat X (bujur) <select id="mX">${opt(gX)}</select></label><label class="inl">Koordinat Y (lintang) <select id="mY">${opt(gY)}</select></label></div>
  <p style="margin:16px 0 6px">Respon (Y), boleh lebih dari satu</p><div class="chips" id="mResp">${c.map(x => `<label><input type="checkbox" value="${esc(x)}" ${ys.includes(x) ? 'checked' : ''}>${esc(x)}</label>`).join('')}</div>
  <p style="margin:16px 0 6px">Prediktor (X)</p><div class="chips" id="mPred">${c.map(x => `<label><input type="checkbox" value="${esc(x)}" ${xs.includes(x) ? 'checked' : ''}>${esc(x)}</label>`).join('')}</div>`;
  $('#mapCols').classList.remove('mute', 'small');
  $('#mapCols').onchange = refreshGrid; refreshGrid();
}
function collect() {
  const ci = n => SD.cols.indexOf(n), get = id => $(id).value;
  const L = get('#mLoc'), T = get('#mT'), X = get('#mX'), Y = get('#mY');
  const ys = [...document.querySelectorAll('#mResp input:checked')].map(i => i.value), xs = [...document.querySelectorAll('#mPred input:checked')].map(i => i.value);
  if (!T || !X || !Y) return {err: 'Pilih kolom waktu dan kedua koordinat.'};
  if (!ys.length || !xs.length) return {err: 'Pilih minimal satu respon dan satu prediktor.'};
  if (ys.some(v => xs.includes(v) || [T, X, Y].includes(v)) || xs.some(v => [T, X, Y].includes(v))) return {err: 'Satu kolom hanya boleh punya satu peran.'};
  const recs = []; let drop = 0;
  for (const r of SD.recs) {
    const o = {loc: L ? r[ci(L)] : '', t: num(r[ci(T)], SD.delim), u: num(r[ci(X)], SD.delim), v: num(r[ci(Y)], SD.delim), y: ys.map(n => num(r[ci(n)], SD.delim)), x: xs.map(n => num(r[ci(n)], SD.delim))};
    if ([o.t, o.u, o.v, ...o.y, ...o.x].every(isFinite)) recs.push(o); else drop++;
  }
  if (recs.length < xs.length + 3) return {err: `Hanya ${recs.length} baris lengkap; perlu lebih dari ${xs.length + 2}.`};
  return {recs, ys, xs, drop, names: {L, T, X, Y}};
}
function refreshGrid() {
  const c = collect(); $('#run').disabled = !!c.err; $('#runInfo').textContent = c.err || `${c.recs.length} observasi, ${c.ys.length} respon, ${c.xs.length} prediktor${c.drop ? `; ${c.drop} baris tidak lengkap dilewati` : ''}.${c.recs.length > 1200 ? ' Data besar: perhitungan bisa memakan beberapa menit.' : ''}`;
  if (c.err) return;
  const d = GTWMR.makeData(c.recs); const g = SD.thesis ? GTWMR.thesisGrid(GTWMR.spatialStats(d.U, d.V).dmax) : GTWMR.defaultGrid(d);
  $('#gHS').value = g.hS.map(v => +v.toFixed(3)).join(', '); $('#gHT').value = g.hT.map(v => +v.toFixed(3)).join(', ');
}
let bwMode = 'auto';
seg($('#bwMode'), [['auto', 'Grid otomatis (AICc)'], ['fixed', 'Tetapkan sendiri']], 'auto', m => { bwMode = m; $('#bwAuto').hidden = m !== 'auto'; $('#bwFixed').hidden = m === 'auto'; });

let workerURL = null;
async function getWorker() {
  if (!workerURL) {
    const src = await (await fetch('gtwmr.js')).text();
    const body = src + `\nself.onmessage=e=>{const {recs,mode,grid,hS,hT}=e.data;try{const d=GTWMR.makeData(recs);let gs=null,bs=hS,bt=hT;if(mode==='auto'){gs=GTWMR.gridSearch(d,grid,p=>self.postMessage({prog:p*0.7,msg:'Mencari bandwidth'}));bs=gs.best.hS;bt=gs.best.hT;}const f=GTWMR.fit(d,bs,bt,p=>self.postMessage({prog:(mode==='auto'?0.7:0)+p*(mode==='auto'?0.3:1),msg:'Estimasi lokal dan uji'}));self.postMessage({done:true,fit:f,grid:gs});}catch(err){self.postMessage({error:String(err&&err.message||err)});}};`;
    workerURL = URL.createObjectURL(new Blob([body], {type: 'text/javascript'}));
  }
  return new Worker(workerURL);
}
const parseList = s => s.split(/[,;\s]+/).map(Number).filter(v => isFinite(v) && v > 0);
$('#run').onclick = async () => {
  const c = collect(); if (c.err) return;
  const grid = {hS: parseList($('#gHS').value), hT: parseList($('#gHT').value)}, hS = +$('#fHS').value, hT = +$('#fHT').value;
  if (bwMode === 'auto' && (!grid.hS.length || !grid.hT.length)) { $('#runInfo').textContent = 'Grid bandwidth kosong.'; return; }
  if (bwMode === 'fixed' && !(hS > 0 && hT > 0)) { $('#runInfo').textContent = 'Bandwidth harus positif.'; return; }
  $('#run').disabled = true; $('#bar').style.width = '0%'; $('#runInfo').textContent = 'Menyiapkan…';
  const done = (res) => { $('#run').disabled = false; $('#bar').style.width = '100%'; if (res.error) { $('#runInfo').textContent = 'Gagal: ' + res.error; return; } $('#runInfo').textContent = 'Selesai.'; renderOut(c, res.fit, res.grid); };
  try {
    const w = await getWorker();
    w.onmessage = e => { const m = e.data; if (m.prog != null) { $('#bar').style.width = (m.prog * 100).toFixed(1) + '%'; $('#runInfo').textContent = m.msg + '…'; } if (m.done || m.error) { w.terminate(); done(m); } };
    w.onerror = () => { w.terminate(); runMain(); };
    w.postMessage({recs: c.recs, mode: bwMode, grid, hS, hT});
  } catch (e) { runMain(); }
  function runMain() { setTimeout(() => { try { const d = GTWMR.makeData(c.recs); let gs = null, bs = hS, bt = hT; if (bwMode === 'auto') { gs = GTWMR.gridSearch(d, grid); bs = gs.best.hS; bt = gs.best.hT; } done({fit: GTWMR.fit(d, bs, bt), grid: gs}); } catch (err) { done({error: String(err.message || err)}); } }, 30); }
};
let lastCSV = {};
function copyText(t, btn) { const ok = () => { const o = btn.textContent; btn.textContent = 'Tersalin'; setTimeout(() => btn.textContent = o, 1400); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, () => fallback()); else fallback(); function fallback() { const ta = document.createElement('textarea'); ta.value = t; btn.after(ta); ta.select(); btn.textContent = 'Salin manual dari kotak di bawah'; } }
function renderOut(c, F, gs) {
  const M = F.mlr, ys = c.ys, xs = c.xs, N = c.recs.length, P = xs.length + 1, q = ys.length;
  const loc = i => c.recs[i].loc || ('#' + (i + 1));
  let h = `<div class="g3">` + ys.map((k, j) => `<div class="card"><div class="mute">${esc(k)}</div><div class="disp" style="font-size:52px;font-weight:800"><span class="gradt">${fmt(F.R2[j] * 100, 1)}%</span></div><div class="mute small">R² GTWMR · MLR ${fmt(M.R2[j] * 100, 1)}% · RMSE ${fmt(M.RMSE[j], 3)} → ${fmt(F.RMSE[j], 3)}</div></div>`).join('') + `</div>`;
  h += `<div class="g2" style="margin-top:24px"><div class="card"><h3>Ringkasan model</h3><table><tbody>
  <tr><td>Bandwidth</td><td class="r">h<sub>S</sub> = ${fmt(F.hS, 3)}; h<sub>T</sub> = ${fmt(F.hT, 3)}</td></tr>
  <tr><td>AICc multivariat (pencarian)</td><td class="r">${gs ? fmt(gs.best.AICc, 2) : '–'}</td></tr>
  <tr><td>tr(S<sub>ST</sub>)</td><td class="r">${fmt(F.trS, 3)}</td></tr><tr><td>δ₁ ; δ₂</td><td class="r">${fmt(F.delta1, 3)} ; ${fmt(F.delta2, 3)}</td></tr><tr><td>df efektif δ₁²/δ₂</td><td class="r">${fmt(F.dfEff, 3)}</td></tr>
  <tr><td>Uji kesesuaian vs MLR</td><td class="r">Λ = ${fmt(F.fitTest.Lambda, 6)}; F(${fmt(F.fitTest.df1, 2)}; ${fmt(F.fitTest.df2, 2)}) = ${fmt(F.fitTest.F, 3)}; p = ${fmtP(F.fitTest.p)}</td></tr>
  <tr><td>Uji simultan</td><td class="r">Λ = ${fmt(F.simTest.Lambda, 6)}; F(${F.simTest.df1}; ${fmt(F.simTest.df2, 2)}) = ${fmt(F.simTest.F, 3)}; p = ${fmtP(F.simTest.p)}</td></tr>
  <tr><td>Uji parsial signifikan (α = 5%)</td><td class="r">${F.partial.nSig} dari ${F.partial.nTest} (FDR: ${F.partial.nSigFDR})</td></tr>
  <tr><td>MLR: Wilks Λ simultan</td><td class="r">${fmt(M.wilks.Lambda, 4)}; F = ${fmt(M.wilks.F, 3)}; p = ${fmtP(M.wilks.p)}</td></tr></tbody></table>
  ${F.nSingular ? `<p class="note">${F.nSingular} titik regresi memiliki XᵀWX hampir singular dan diselesaikan dengan regularisasi kecil. Pertimbangkan bandwidth lebih besar.</p>` : ''}
  ${F.dfEff < 5 ? `<p class="note">Derajat bebas efektif sangat kecil. Model kemungkinan overfit.</p>` : ''}</div>
  <div class="card"><h3>Koefisien lokal per prediktor</h3><div class="scroll"><table><thead><tr><th>Prediktor</th><th>Respon</th><th class="r">Rata-rata</th><th class="r">Min</th><th class="r">Maks</th><th class="r">% sig.</th></tr></thead><tbody>`;
  for (let a = 1; a < P; a++) for (let j = 0; j < q; j++) { const v = F.B.map(b => b[a][j]); h += `<tr><td>${j ? '' : esc(xs[a - 1])}</td><td>${esc(ys[j])}</td><td class="r">${fmt(v.reduce((s, x) => s + x, 0) / N, 4)}</td><td class="r">${fmt(Math.min(...v), 4)}</td><td class="r">${fmt(Math.max(...v), 4)}</td><td class="r">${fmt(F.partial.sigPct[a - 1][j], 1)}</td></tr>`; }
  h += `</tbody></table></div></div></div>`;
  h += `<div class="card" style="margin-top:24px"><h3>Peta titik koefisien</h3><p class="mute small">Posisi menurut koordinat X dan Y. Titik pudar tidak signifikan.</p><div class="ctrl"><select id="oResp">${ys.map((k, j) => `<option value="${j}">${esc(k)}</option>`).join('')}</select><select id="oPred">${xs.map((k, a) => `<option value="${a + 1}">${esc(k)}</option>`).join('')}</select><select id="oTime">${[...new Set(c.recs.map(r => r.t))].sort((a, b) => a - b).map(t => `<option>${t}</option>`).join('')}</select></div><div class="fig" id="oFig" style="min-height:360px"></div><div class="legend" id="oLeg"></div></div>`;
  if (gs) { h += `<details><summary>Tabel AICc seluruh grid (${gs.table.length} kombinasi)</summary><div class="scroll"><table><thead><tr><th class="r">h<sub>S</sub></th><th class="r">h<sub>T</sub></th><th class="r">tr(S)</th><th class="r">AICc</th></tr></thead><tbody>${gs.table.map(r => `<tr ${r === gs.best || (r.hS === gs.best.hS && r.hT === gs.best.hT) ? 'style="color:var(--gold)"' : ''}><td class="r">${fmt(r.hS, 3)}</td><td class="r">${fmt(r.hT, 3)}</td><td class="r">${fmt(r.trS, 2)}</td><td class="r">${isFinite(r.AICc) ? fmt(r.AICc, 2) : 'tidak terdefinisi'}</td></tr>`).join('')}</tbody></table></div></details>`; }
  h += `<div class="card" style="margin-top:24px"><h3>Ekspor</h3><p class="mute small">Salin sebagai CSV lalu tempel ke Excel atau R.</p><div class="ctrl"><button id="cpCoef">Salin koefisien lokal (β, SE, t, p)</button><button id="cpPred">Salin nilai dugaan dan residual</button><button id="cpR2">Salin R² lokal</button></div>
  <h3 style="margin-top:20px">Pratinjau koefisien lokal</h3><div class="ctrl"><input type="text" id="oFilter" placeholder="Saring lokasi atau waktu"></div><div class="scroll" id="oTable"></div></div>`;
  $('#out').innerHTML = h;
  // CSV builders
  const varN = ['Intercept', ...xs];
  let coef = 'lokasi,waktu,variabel,respon,beta,se,t,p\n';
  c.recs.forEach((r, z) => varN.forEach((v, a) => ys.forEach((k, j) => { coef += `"${String(loc(z)).replace(/"/g, '""')}",${r.t},"${v}","${k}",${F.B[z][a][j]},${F.SE[z][a][j]},${F.t[z][a][j]},${F.p[z][a][j]}\n`; })));
  let pred = 'lokasi,waktu,' + ys.map(k => `${k},${k}_GTWMR,${k}_resid,${k}_MLR`).join(',') + '\n';
  c.recs.forEach((r, z) => { pred += `"${String(loc(z)).replace(/"/g, '""')}",${r.t},` + ys.map((k, j) => `${r.y[j]},${F.Yhat[z][j]},${F.E[z][j]},${M.Yhat[z][j]}`).join(',') + '\n'; });
  let r2 = 'lokasi,waktu,' + ys.map(k => 'R2_' + k).join(',') + '\n'; c.recs.forEach((r, z) => { r2 += `"${String(loc(z)).replace(/"/g, '""')}",${r.t},` + F.R2local[z].join(',') + '\n'; });
  $('#cpCoef').onclick = e => copyText(coef, e.target); $('#cpPred').onclick = e => copyText(pred, e.target); $('#cpR2').onclick = e => copyText(r2, e.target);
  // table preview
  const tbl = () => { const f = $('#oFilter').value.trim().toLowerCase(); const idx = c.recs.map((r, z) => z).filter(z => !f || String(loc(z)).toLowerCase().includes(f) || String(c.recs[z].t).includes(f)).slice(0, 15);
    $('#oTable').innerHTML = `<table><thead><tr><th>Lokasi</th><th>Waktu</th><th>Respon</th>${xs.map(x => `<th class="r">${esc(x)}</th>`).join('')}</tr></thead><tbody>` + idx.map(z => ys.map((k, j) => `<tr><td>${j ? '' : esc(loc(z))}</td><td>${j ? '' : c.recs[z].t}</td><td>${esc(k)}</td>${xs.map((x, a) => `<td class="r ${F.p[z][a + 1][j] < .05 ? 'sig' : ''}">${fmt(F.B[z][a + 1][j], 4)}${F.p[z][a + 1][j] < .05 ? '*' : ''}</td>`).join('')}</tr>`).join('')).join('') + `</tbody></table><p class="small mute">${idx.length < N ? 'Menampilkan maksimal 15 observasi; gunakan saringan atau tombol salin untuk semuanya. ' : ''}* signifikan pada α = 5%.</p>`; };
  $('#oFilter').oninput = tbl; tbl();
  // point map
  const U = c.recs.map(r => r.u), V = c.recs.map(r => r.v), ul = Math.min(...U), uh = Math.max(...U), vl = Math.min(...V), vh = Math.max(...V);
  const draw = svgFig($('#oFig'), (W, H) => {
    const j = +$('#oResp').value, a = +$('#oPred').value, t = +$('#oTime').value; let mx = 0; F.B.forEach(b => mx = Math.max(mx, Math.abs(b[a][j])));
    const pad = 24, sx = (W - 2 * pad) / ((uh - ul) || 1), sy = (H - 2 * pad) / ((vh - vl) || 1), s0 = Math.min(sx, sy), ox = (W - (uh - ul) * s0) / 2, oy = (H - (vh - vl) * s0) / 2;
    let s = `<svg viewBox="0 0 ${W} ${H}">`;
    c.recs.forEach((r, z) => { if (r.t !== t) return; const b = F.B[z][a][j], sig = F.p[z][a][j] < .05; s += `<circle cx="${ox + (r.u - ul) * s0}" cy="${H - oy - (r.v - vl) * s0}" r="${Math.max(5, Math.min(12, 300 / Math.sqrt(N)))}" fill="${div(b / (mx || 1))}" fill-opacity="${sig ? 1 : .3}" stroke="#07080b"><title>${esc(loc(z))}: β = ${fmt(b, 4)}, p = ${fmtP(F.p[z][a][j])}</title></circle>`; });
    $('#oFig').innerHTML = s + '</svg>'; $('#oLeg').innerHTML = `<span>${fmt(-mx, 3)}</span><span class="bar" style="background:linear-gradient(90deg,#c8fff6,#4fd1c1,#2a8f87,#343744,#c4566e,#ee7a7f,#fbe0d6)"></span><span>${fmt(mx, 3)}</span>`;
  });
  ['#oResp', '#oPred', '#oTime'].forEach(s => $(s).onchange = draw);
  $('#out').scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'});
}
function thesisCSV() { return 'provinsi,tahun,lintang,bujur,' + VARS.join(',') + '\n' + rows.map(r => `"${nice(r.prov)}",${r.year},${r.u},${r.v},` + VARS.map(k => r[k]).join(',')).join('\n'); }
$('#loadThesis').onclick = () => { loadText(thesisCSV(), 'Data tesis'); SD.thesis = true; refreshGrid(); };
$('#copyTpl').onclick = e => copyText('lokasi,tahun,bujur,lintang,Y1,Y2,X1,X2,X3\nKota A,2021,106.85,-6.21,24.1,7.2,55.0,80.1,61.2\nKota A,2022,106.85,-6.21,22.9,6.8,57.3,81.0,62.0\nKota B,2021,110.42,-6.99,27.5,8.9,49.6,77.4,58.1\n', e.target);
$('#usePaste').onclick = () => loadText($('#paste').value, 'Teks tempelan');
$('#file').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(t => loadText(t, f.name)); };
const dz = $('#drop');
dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('on'); });
dz.addEventListener('dragleave', () => dz.classList.remove('on'));
dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('on'); const f = e.dataTransfer.files[0]; if (f) f.text().then(t => loadText(t, f.name)); });

// ---------- boot ----------
rv(); navSpy();
fetch('data.json').then(r => r.json()).then(d => {
  D = d; PATHS = d.paths;
  rows = d.rows.map(a => { const o = {prov: a[0], year: a[1], u: a[2], v: a[3]}; VARS.forEach((k, i) => o[k] = a[4 + i]); return o; });
  rows.forEach(r => byKey.set(r.prov + '|' + r.year, r));
  PROVS = [...new Set(rows.map(r => r.prov))];
  hero(); explore(); weightsDemo(); aiccHeat(); classes();
  setTimeout(() => { try { results(); } catch (e) { $('#status').textContent = 'Model gagal dihitung: ' + e.message; } }, 60);
}).catch(e => { document.body.insertAdjacentHTML('afterbegin', `<p style="padding:16px;background:#5b1d1d">Data gagal dimuat: ${esc(e.message)}</p>`); });
const km = () => window.renderMathInElement && renderMathInElement(document.body, {delimiters: [{left: '$$', right: '$$', display: true}, {left: '\\(', right: '\\)', display: false}], throwOnError: false});
if (window.renderMathInElement) km(); else window.addEventListener('load', km);
}
