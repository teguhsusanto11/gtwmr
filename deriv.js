// Penurunan rumus langkah demi langkah untuk popup di bagian Pembentukan Model.
{
'use strict';
const R = String.raw;
const B = s => R`\mathbf{${s}}`;
const D = {
'mlr-model': {
  t: 'Model regresi linier multivariat',
  lin: ['Regresi linier univariat (Gauss, Legendre)', 'q persamaan terpisah', 'Regresi multivariat (Johnson & Wichern, 2007)'],
  refs: ['Johnson, R.A. & Wichern, D.W. (2007). Applied Multivariate Statistical Analysis, 6th ed., Bab 7.7.', 'Rencher, A.C. (2002). Methods of Multivariate Analysis, 2nd ed., Bab 10.'],
  steps: [
    {h: 'Mulai dari regresi univariat', p: 'Untuk satu respon, setiap observasi dimodelkan sebagai kombinasi linier prediktor ditambah galat acak.', m: R`y_i=\beta_0+\sum_{k=1}^{p}\beta_k x_{ik}+\varepsilon_i,\qquad \varepsilon_i\sim N(0,\sigma^2)`},
    {h: 'Tulis satu persamaan untuk setiap respon', p: 'Stunting, wasting, dan underweight memakai prediktor yang sama. Untuk respon ke-\\(h\\) dalam bentuk vektor:', m: R`\mathbf y_{(h)}=\mathbf X\boldsymbol\beta_{(h)}+\boldsymbol\varepsilon_{(h)},\qquad h=1,\dots,q`},
    {h: 'Susun kolom-kolomnya menjadi matriks', p: 'Gabungkan \\(q\\) vektor respon, koefisien, dan galat ke samping.', m: R`\mathbf Y=[\mathbf y_{(1)}\ \cdots\ \mathbf y_{(q)}],\quad \mathbf B=[\boldsymbol\beta_{(1)}\ \cdots\ \boldsymbol\beta_{(q)}],\quad \boldsymbol\varepsilon=[\boldsymbol\varepsilon_{(1)}\ \cdots\ \boldsymbol\varepsilon_{(q)}]`},
    {h: 'Tambahkan struktur korelasi antar respon', p: 'Inilah pembeda utama dari q regresi terpisah: galat ketiga respon pada observasi yang sama boleh berkorelasi, sedangkan antar observasi saling bebas.', m: R`\boldsymbol\varepsilon_i\sim N_q(\mathbf 0,\boldsymbol\Sigma),\qquad \operatorname{Cov}(\boldsymbol\varepsilon_{(h)},\boldsymbol\varepsilon_{(g)})=\sigma_{hg}\mathbf I_n,\qquad \operatorname{vec}(\boldsymbol\varepsilon)\sim N(\mathbf 0,\boldsymbol\Sigma\otimes\mathbf I_n)`}
  ],
  fin: R`\mathbf{Y}_{n\times q}=\mathbf{X}_{n\times(p+1)}\,\mathbf{B}_{(p+1)\times q}+\boldsymbol{\varepsilon}_{n\times q}`
},
'mlr-ols': {
  t: 'Estimator kuadrat terkecil MLR',
  lin: ['Kuadrat terkecil (Legendre, 1805; Gauss, 1809)', 'Kriteria trace multivariat', 'B̂ = (XᵀX)⁻¹XᵀY'],
  refs: ['Johnson & Wichern (2007), Result 7.10.', 'Rencher (2002), Subbab 10.3.'],
  steps: [
    {h: 'Kriteria yang diminimumkan', p: 'Jumlah kuadrat galat semua respon adalah trace matriks SSCP galat. Trace ini terpisah per kolom, jadi sama dengan menjumlahkan q kriteria univariat.', m: R`S(\mathbf B)=\operatorname{tr}\big[(\mathbf Y-\mathbf{XB})^{\top}(\mathbf Y-\mathbf{XB})\big]=\sum_{h=1}^{q}(\mathbf y_{(h)}-\mathbf X\boldsymbol\beta_{(h)})^{\top}(\mathbf y_{(h)}-\mathbf X\boldsymbol\beta_{(h)})`},
    {h: 'Ekspansi', p: 'Gunakan \\(\\operatorname{tr}(\\mathbf A^{\\top})=\\operatorname{tr}(\\mathbf A)\\) untuk menggabungkan dua suku silang.', m: R`S(\mathbf B)=\operatorname{tr}(\mathbf Y^{\top}\mathbf Y)-2\operatorname{tr}(\mathbf B^{\top}\mathbf X^{\top}\mathbf Y)+\operatorname{tr}(\mathbf B^{\top}\mathbf X^{\top}\mathbf X\mathbf B)`},
    {h: 'Turunkan terhadap B', p: 'Aturan turunan matriks: \\(\\partial\\operatorname{tr}(\\mathbf B^{\\top}\\mathbf A)/\\partial\\mathbf B=\\mathbf A\\) dan \\(\\partial\\operatorname{tr}(\\mathbf B^{\\top}\\mathbf C\\mathbf B)/\\partial\\mathbf B=2\\mathbf C\\mathbf B\\) untuk C simetris.', m: R`\frac{\partial S}{\partial\mathbf B}=-2\mathbf X^{\top}\mathbf Y+2\mathbf X^{\top}\mathbf X\mathbf B=\mathbf 0`},
    {h: 'Persamaan normal dan solusinya', p: 'Jika X berpangkat penuh (p + 1), maka XᵀX dapat dibalik. Turunan kedua \\(2\\mathbf X^{\\top}\\mathbf X\\) definit positif, jadi solusinya minimum.', m: R`\mathbf X^{\top}\mathbf X\hat{\mathbf B}=\mathbf X^{\top}\mathbf Y\;\Rightarrow\;\hat{\mathbf B}=(\mathbf X^{\top}\mathbf X)^{-1}\mathbf X^{\top}\mathbf Y`},
    {h: 'Estimator tak bias untuk Σ', p: 'Residual \\(\\hat{\\mathbf E}=(\\mathbf I-\\mathbf H)\\mathbf Y\\) dengan \\(\\mathbf H=\\mathbf X(\\mathbf X^{\\top}\\mathbf X)^{-1}\\mathbf X^{\\top}\\) simetris dan idempoten berpangkat p + 1. Karena \\(E[\\boldsymbol\\varepsilon^{\\top}\\mathbf A\\boldsymbol\\varepsilon]=\\operatorname{tr}(\\mathbf A)\\boldsymbol\\Sigma\\):', m: R`E[\hat{\mathbf E}^{\top}\hat{\mathbf E}]=\operatorname{tr}(\mathbf I-\mathbf H)\,\boldsymbol\Sigma=(n-p-1)\boldsymbol\Sigma\;\Rightarrow\;\hat{\boldsymbol\Sigma}=\frac{\hat{\mathbf E}^{\top}\hat{\mathbf E}}{n-p-1}`},
    {h: 'Catatan', p: 'B̂ sama dengan OLS per persamaan. Manfaat pendekatan multivariat muncul pada Σ̂, yang dipakai bersama dalam uji Wilks, uji parsial, dan nanti pada GTWMR.'}
  ],
  fin: R`\hat{\mathbf{B}}=(\mathbf{X}^{\top}\mathbf{X})^{-1}\mathbf{X}^{\top}\mathbf{Y},\qquad \hat{\boldsymbol{\Sigma}}=\frac{(\mathbf{Y}-\mathbf{X}\hat{\mathbf{B}})^{\top}(\mathbf{Y}-\mathbf{X}\hat{\mathbf{B}})}{n-p-1}`
},
'mlr-wilks': {
  t: "Uji simultan Wilks' Lambda dan pendekatan F Rao",
  lin: ['Rasio likelihood (Neyman–Pearson)', "Wilks' Λ (Wilks, 1932)", 'Pendekatan F (Rao, 1951)'],
  refs: ['Wilks, S.S. (1932). Certain generalizations in the analysis of variance. Biometrika, 24, 471–494.', 'Rao, C.R. (1951). An asymptotic expansion of the distribution of Wilks\' criterion. Bull. ISI, 33, 177–180.', 'Rencher (2002), Subbab 10.5.'],
  steps: [
    {h: 'Hipotesis', p: 'Semua koefisien kemiringan nol, sehingga model tereduksi menjadi intersep saja.', m: R`H_0:\ \mathbf B_1=\mathbf 0\quad(\text{baris }2,\dots,p+1\text{ dari }\mathbf B)`},
    {h: 'Matriks SSCP di bawah kedua model', p: 'Model penuh memberi E; model intersep memberi E₀, yaitu SSCP terkoreksi rerata.', m: R`\mathbf E=\hat{\mathbf E}^{\top}\hat{\mathbf E},\qquad \mathbf E_0=\mathbf Y^{\top}\!\left(\mathbf I-\tfrac1n\mathbf J\right)\mathbf Y`},
    {h: 'Rasio likelihood', p: 'Pada MLE normal multivariat, \\(\\max L\\propto|\\hat{\\boldsymbol\\Sigma}|^{-n/2}\\). Rasio kedua maksimum hanya bergantung pada determinan:', m: R`\lambda=\left(\frac{|\mathbf E|}{|\mathbf E_0|}\right)^{n/2}\;\Rightarrow\;\Lambda=\lambda^{2/n}=\frac{|\mathbf E|}{|\mathbf E_0|}\in(0,1]`},
    {h: 'Pendekatan F dari Rao', p: 'Distribusi eksak Λ rumit. Rao memberi transformasi yang mendekati F:', m: R`s=\sqrt{\frac{p^2q^2-4}{p^2+q^2-5}},\quad m=n-1-\frac{p+q+1}{2},\quad F=\frac{1-\Lambda^{1/s}}{\Lambda^{1/s}}\cdot\frac{ms-\frac{pq}{2}+1}{pq}\sim F_{pq,\;ms-pq/2+1}`},
    {h: 'Hasil pada data tesis', p: 'Dengan p = 9, q = 3, n = 170: Λ = 0,318, F(27; 462,08) = 8,22, p ≈ 1,1 × 10⁻²⁵. Tolak H₀.'}
  ],
  fin: R`\Lambda=\frac{|\mathbf{E}^{\top}\mathbf{E}|}{|\mathbf{E}_0^{\top}\mathbf{E}_0|},\qquad F=\frac{1-\Lambda^{1/s}}{\Lambda^{1/s}}\cdot\frac{ms-\tfrac{pq}{2}+1}{pq}`
},
'gwr': {
  t: 'Geographically Weighted Regression',
  lin: ['Regresi global', 'Regresi lokal berbobot (Cleveland, 1979)', 'GWR (Brunsdon dkk., 1996)'],
  refs: ['Cleveland, W.S. (1979). Robust locally weighted regression and smoothing scatterplots. JASA, 74, 829–836.', 'Brunsdon, C., Fotheringham, A.S. & Charlton, M. (1996). Geographically weighted regression. Geographical Analysis, 28, 281–298.', 'Fotheringham, A.S., Brunsdon, C. & Charlton, M. (2002). Geographically Weighted Regression. Wiley.'],
  steps: [
    {h: 'Model global', p: 'Satu koefisien berlaku untuk seluruh wilayah. Ini asumsi stasioneritas spasial.', m: R`y_i=\beta_0+\sum_{k=1}^{p}\beta_k x_{ik}+\varepsilon_i`},
    {h: 'Biarkan koefisien bergantung pada lokasi', p: 'Uji Breusch-Pagan dan Moran\'s I menolak stasioneritas, jadi setiap koefisien dijadikan fungsi koordinat.', m: R`\beta_k\;\longrightarrow\;\beta_k(u_i,v_i)`},
    {h: 'Estimasi lokal', p: 'Di titik i, observasi lain tetap dipakai, tetapi diberi bobot menurut jaraknya. Kriterianya kuadrat terkecil berbobot:', m: R`\min_{\boldsymbol\beta}\ \sum_{j=1}^{n}w_{ij}\big(y_j-\mathbf x_j^{\top}\boldsymbol\beta\big)^2=(\mathbf y-\mathbf X\boldsymbol\beta)^{\top}\mathbf W(u_i,v_i)(\mathbf y-\mathbf X\boldsymbol\beta)`},
    {h: 'Turunkan dan samakan dengan nol', m: R`-2\mathbf X^{\top}\mathbf W(u_i,v_i)\mathbf y+2\mathbf X^{\top}\mathbf W(u_i,v_i)\mathbf X\boldsymbol\beta=\mathbf 0`},
    {h: 'Ulangi di setiap lokasi', p: 'Hasilnya n himpunan koefisien, satu per lokasi, yang bisa dipetakan.'}
  ],
  fin: R`y_i=\beta_0(u_i,v_i)+\sum_{k=1}^{p}\beta_k(u_i,v_i)\,x_{ik}+\varepsilon_i,\qquad \hat{\boldsymbol\beta}(u_i,v_i)=\big(\mathbf{X}^{\top}\mathbf{W}(u_i,v_i)\mathbf{X}\big)^{-1}\mathbf{X}^{\top}\mathbf{W}(u_i,v_i)\mathbf{y}`
},
'gwr-kernel': {
  t: 'Kernel Gaussian untuk bobot spasial',
  lin: ['Hukum geografi pertama (Tobler, 1970)', 'Fungsi kernel', 'Kernel Gaussian tetap'],
  refs: ['Tobler, W.R. (1970). A computer movie simulating urban growth in the Detroit region. Economic Geography, 46, 234–240.', 'Fotheringham dkk. (2002), Bab 2.', 'Leung, Y., Mei, C.L. & Zhang, W.X. (2000). Statistical tests for spatial nonstationarity based on the GWR model. Environment and Planning A, 32, 9–32.'],
  steps: [
    {h: 'Prinsip', p: 'Segala sesuatu saling berhubungan, tetapi yang dekat lebih berhubungan daripada yang jauh. Bobot harus bernilai 1 di titik sendiri dan menurun seiring jarak.'},
    {h: 'Ukur jarak', m: R`d^S_{ij}=\sqrt{(u_i-u_j)^2+(v_i-v_j)^2}`},
    {h: 'Pilih fungsi yang halus', p: 'Kernel Gaussian kontinu dan tidak pernah tepat nol, sehingga permukaan koefisien halus. Bandwidth h mengatur seberapa cepat bobot turun.', m: R`w_{ij}=\exp\!\left[-\left(\frac{d^S_{ij}}{h_S}\right)^2\right]\qquad\text{atau}\qquad w_{ij}=\exp\!\left[-\tfrac12\left(\frac{d^S_{ij}}{h_S}\right)^2\right]`},
    {h: 'Perilaku di ujung-ujungnya', p: 'Jika h sangat besar, semua bobot mendekati 1 dan GWR kembali menjadi regresi global. Jika h sangat kecil, hanya titik sendiri yang berbobot dan model overfit. Karena itu h dipilih dengan AICc.', m: R`h_S\to\infty:\ w_{ij}\to1\ (\text{OLS}),\qquad h_S\to0:\ w_{ij}\to\mathbb 1[i=j]`}
  ],
  fin: R`w_{ij}=\exp\!\left(-\frac{(d^S_{ij})^2}{h_S^2}\right),\qquad d^S_{ij}=\sqrt{(u_i-u_j)^2+(v_i-v_j)^2}`
},
'gtwr': {
  t: 'Geographically and Temporally Weighted Regression',
  lin: ['GWR', 'Jarak spasio-temporal (Huang dkk., 2010)', 'Kernel separable (Wu dkk., 2014)'],
  refs: ['Huang, B., Wu, B. & Barry, M. (2010). Geographically and temporally weighted regression for modeling spatio-temporal variation in house prices. IJGIS, 24, 383–401.', 'Wu, B., Li, R. & Huang, B. (2014). A geographically and temporally weighted autoregressive model with application to housing prices. IJGIS, 28, 1186–1204.', 'Fotheringham, A.S., Crespo, R. & Yao, J. (2015). Geographical and temporal weighted regression (GTWR). Geographical Analysis, 47, 431–452.'],
  steps: [
    {h: 'Data panel', p: 'Lokasi i diamati pada beberapa waktu l. Koefisien dibiarkan bergantung pada ruang sekaligus waktu.', m: R`\beta_k(u_i,v_i)\;\longrightarrow\;\beta_k(u_i,v_i,t_l)`},
    {h: 'Jarak spasio-temporal Huang dkk.', p: 'Jarak ruang dan waktu digabung dengan faktor skala λ dan μ karena satuannya berbeda (derajat dan tahun).', m: R`\big(d^{ST}_{ij,lm}\big)^2=\lambda\,(d^S_{ij})^2+\mu\,(d^T_{lm})^2`},
    {h: 'Masukkan ke kernel Gaussian', p: 'Eksponen dari jumlah sama dengan hasil kali eksponen:', m: R`\exp\!\left[-\frac{(d^{ST})^2}{h^2}\right]=\exp\!\left[-\frac{\lambda (d^S)^2}{h^2}\right]\exp\!\left[-\frac{\mu (d^T)^2}{h^2}\right]`},
    {h: 'Parameterisasi ulang menjadi dua bandwidth', p: 'Dengan \\(h_S=h/\\sqrt\\lambda\\) dan \\(h_T=h/\\sqrt\\mu\\), kernelnya menjadi hasil kali kernel ruang dan kernel waktu. Inilah bentuk separable.', m: R`\alpha_{ij,lm}=\alpha^S_{ij}\times\alpha^T_{lm}`},
    {h: 'Estimator', p: 'Bentuknya tetap WLS, hanya W kini berukuran nT × nT.', m: R`\hat{\boldsymbol\beta}(u_i,v_i,t_l)=\big(\mathbf X^{\top}\mathbf W(u_i,v_i,t_l)\mathbf X\big)^{-1}\mathbf X^{\top}\mathbf W(u_i,v_i,t_l)\,\mathbf y`}
  ],
  fin: R`y_{il}=\beta_0(u_i,v_i,t_l)+\sum_{k=1}^{p}\beta_k(u_i,v_i,t_l)\,x_{ikl}+\varepsilon_{il},\qquad \alpha_{ij,lm}=\alpha^S_{ij}\times\alpha^T_{lm}`
},
'gtwmr-model': {
  t: 'Formulasi model GTWMR',
  lin: ['MLR + GWR → GWMR (Harini dkk., 2012)', 'GWR + waktu → GTWR (Huang dkk., 2010)', 'GWMR ∩ GTWR → GTWMR'],
  refs: ['Harini, S., Purhadi, Mashuri, M. & Sunaryo, S. (2012). Statistical test for multivariate geographical weighted regression model using the method of maximum likelihood ratio test. IJAMS, 2(4).', 'Huang dkk. (2010); Wu dkk. (2014).', 'Tesis ini, Subbab 4.1.1–4.1.2.'],
  steps: [
    {h: 'Kerangka pertama: GWMR', p: 'Multivariat dan lokal, tetapi hanya spasial.', m: R`y_{ih}=\beta_{0h}(u_i,v_i)+\sum_{k=1}^{p}\beta_{kh}(u_i,v_i)x_{ik}+\varepsilon_{ih},\qquad \boldsymbol\varepsilon_i\sim N_q(\mathbf 0,\boldsymbol\Sigma)`},
    {h: 'Kerangka kedua: GTWR', p: 'Spasio-temporal, tetapi hanya satu respon.', m: R`y_{il}=\beta_0(u_i,v_i,t_l)+\sum_{k=1}^{p}\beta_k(u_i,v_i,t_l)x_{ikl}+\varepsilon_{il}`},
    {h: 'Titik temu', p: 'Keduanya diestimasi dengan bentuk yang sama, \\((\\mathbf X^{\\top}\\mathbf W\\mathbf X)^{-1}\\mathbf X^{\\top}\\mathbf W\\mathbf Y\\). Jadi struktur multivariat GWMR dipertahankan, dan indeks koefisiennya diperluas dari (u, v) menjadi (u, v, t).'},
    {h: 'Gabungkan', p: 'Respon ke-h, lokasi i, waktu l:', m: R`y_{ilh}=\beta_{0h}(u_i,v_i,t_l)+\sum_{k=1}^{p}\beta_{kh}(u_i,v_i,t_l)\,x_{ikl}+\varepsilon_{ilh}`},
    {h: 'Asumsi galat', p: 'Vektor galat ketiga respon pada lokasi-waktu yang sama berkorelasi melalui Σ, dan saling bebas antar (i, l).', m: R`\boldsymbol\varepsilon_{il}=(\varepsilon_{il1},\dots,\varepsilon_{ilq})^{\top}\sim N_q(\mathbf 0,\boldsymbol\Sigma)`},
    {h: 'Kasus khusus', p: 'GTWMR memuat model-model sebelumnya sebagai kasus khusus:', m: R`q=1\Rightarrow\text{GTWR},\qquad h_T\to\infty\Rightarrow\text{GWMR},\qquad h_S,h_T\to\infty\Rightarrow\text{MLR}`}
  ],
  fin: R`y_{ilh}=\beta_{0h}(u_i,v_i,t_l)+\sum_{k=1}^{p}\beta_{kh}(u_i,v_i,t_l)\,x_{ikl}+\varepsilon_{ilh},\qquad \boldsymbol\varepsilon_{il}\sim N_q(\mathbf 0,\boldsymbol\Sigma)`
},
'gtwmr-matrix': {
  t: 'Bentuk matriks GTWMR',
  lin: ['Persamaan skalar (4.1)', 'Indeks linier z', 'Bentuk matriks lokal (4.5)'],
  refs: ['Tesis ini, persamaan 4.2–4.5.'],
  steps: [
    {h: 'Ratakan indeks panel', p: 'Setiap pasangan lokasi-waktu dipetakan satu-satu ke indeks tunggal. Untuk 34 provinsi dan 5 tahun, z berjalan dari 1 sampai 170.', m: R`z=(i-1)T+l,\qquad z=1,\dots,N,\quad N=nT`},
    {h: 'Susun baris-barisnya', m: R`\mathbf Y=\begin{bmatrix}y_{11}&\cdots&y_{1q}\\ \vdots&&\vdots\\ y_{N1}&\cdots&y_{Nq}\end{bmatrix},\qquad \mathbf X=\begin{bmatrix}1&x_{11}&\cdots&x_{1p}\\ \vdots&\vdots&&\vdots\\ 1&x_{N1}&\cdots&x_{Np}\end{bmatrix}`},
    {h: 'Koefisien lokal sebagai matriks', p: 'Elemen baris ke-(k + 1) kolom ke-h adalah \\(\\beta_{kh}(u_i,v_i,t_l)\\).', m: R`\mathbf B(u_i,v_i,t_l)=\begin{bmatrix}\beta_{01}&\cdots&\beta_{0q}\\ \vdots&&\vdots\\ \beta_{p1}&\cdots&\beta_{pq}\end{bmatrix}_{(p+1)\times q}`},
    {h: 'Hitung banyaknya koefisien', p: 'Satu matriks per titik regresi: 170 × 10 × 3 = 5.100 koefisien lokal, termasuk intersep.'}
  ],
  fin: R`\mathbf{Y}_{N\times q}=\mathbf{X}_{N\times(p+1)}\,\mathbf{B}(u_i,v_i,t_l)+\boldsymbol\varepsilon`
},
'weights': {
  t: 'Matriks pembobot spasio-temporal',
  lin: ['Kernel Gaussian GWR', 'Kernel separable GTWR', 'W(uᵢ, vᵢ, tₗ) untuk GTWMR'],
  refs: ['Huang dkk. (2010); Wu dkk. (2014); Fotheringham dkk. (2015).', 'Tesis ini, persamaan 4.6–4.12 dan skrip gtwmr_analysis_v4.R.'],
  steps: [
    {h: 'Jarak spasial', p: 'Jarak Euclidean antar ibu kota provinsi dalam derajat.', m: R`d^S_{ij}=\sqrt{(u_i-u_j)^2+(v_i-v_j)^2}`},
    {h: 'Jarak temporal', p: 'Selisih tahun absolut. Karena 2020 tidak ada, jarak 2019 ke 2021 adalah 2.', m: R`d^T_{lm}=|t_l-t_m|`},
    {h: 'Kernel tiap dimensi', p: 'Implementasi R memakai faktor ½ (Gaussian baku). Ini setara dengan bentuk tanpa ½ di naskah, dengan bandwidth dikali √2.', m: R`\alpha^S_{ij}=\exp\!\left[-\tfrac12\left(\frac{d^S_{ij}}{h_S}\right)^2\right],\qquad \alpha^T_{lm}=\exp\!\left[-\tfrac12\left(\frac{d^T_{lm}}{h_T}\right)^2\right]`},
    {h: 'Kalikan', m: R`\alpha_{ij,lm}=\alpha^S_{ij}\,\alpha^T_{lm}=\exp\!\left\{-\tfrac12\left[\left(\frac{d^S_{ij}}{h_S}\right)^2+\left(\frac{d^T_{lm}}{h_T}\right)^2\right]\right\}`},
    {h: 'Susun diagonal', p: 'Satu matriks W berukuran N × N untuk setiap titik regresi. Bobot observasi itu sendiri selalu 1.', m: R`\mathbf W(u_i,v_i,t_l)=\operatorname{diag}(\alpha_{i1,l1},\alpha_{i1,l2},\dots,\alpha_{in,lT})`},
    {h: 'Contoh pada bandwidth optimum', p: 'Dengan h_S = 2° dan h_T = 2 tahun: provinsi berjarak 2° pada tahun yang sama berbobot e^(−½) ≈ 0,61; provinsi sendiri dua tahun sebelumnya juga 0,61; keduanya sekaligus e^(−1) ≈ 0,37.'}
  ],
  fin: R`\alpha_{ij,lm}=\exp\!\left[-\tfrac12\left(\frac{d^S_{ij}}{h_S}\right)^{2}\right]\exp\!\left[-\tfrac12\left(\frac{d^T_{lm}}{h_T}\right)^{2}\right],\qquad \mathbf{W}(u_i,v_i,t_l)=\operatorname{diag}(\alpha_{i1,l1},\dots,\alpha_{in,lT})`
},
'wls': {
  t: 'Penurunan estimator WLS multivariat',
  lin: ['Kuadrat terkecil berbobot (Aitken, 1935)', 'GWMR (Harini dkk., 2012)', 'Estimator GTWMR (4.17)'],
  refs: ['Aitken, A.C. (1935). On least squares and linear combination of observations. Proc. Royal Society of Edinburgh, 55, 42–48.', 'Zellner, A. (1962). An efficient method of estimating seemingly unrelated regressions. JASA, 57, 348–368.', 'Harini dkk. (2012); tesis ini, persamaan 4.13–4.17.'],
  steps: [
    {h: 'Fungsi tujuan untuk respon ke-h', p: 'Di titik regresi (uᵢ, vᵢ, tₗ), setiap kuadrat galat dikalikan bobot spasio-temporalnya.', m: R`Q_h(\boldsymbol\beta_h)=\sum_{z=1}^{N}\alpha_z(u_i,v_i,t_l)\,\big(y_{zh}-\mathbf x_z^{\top}\boldsymbol\beta_h\big)^2`},
    {h: 'Bentuk matriks', m: R`Q_h(\boldsymbol\beta_h)=(\mathbf Y_h-\mathbf X\boldsymbol\beta_h)^{\top}\mathbf W(\mathbf Y_h-\mathbf X\boldsymbol\beta_h)`},
    {h: 'Ekspansi', p: 'Suku silang \\(\\boldsymbol\\beta_h^{\\top}\\mathbf X^{\\top}\\mathbf W\\mathbf Y_h\\) adalah skalar, sehingga sama dengan transposnya dan dua suku itu bisa digabung.', m: R`Q_h=\mathbf Y_h^{\top}\mathbf W\mathbf Y_h-2\boldsymbol\beta_h^{\top}\mathbf X^{\top}\mathbf W\mathbf Y_h+\boldsymbol\beta_h^{\top}\mathbf X^{\top}\mathbf W\mathbf X\boldsymbol\beta_h`},
    {h: 'Turunan pertama', p: 'Pakai \\(\\partial(\\mathbf a^{\\top}\\boldsymbol\\beta)/\\partial\\boldsymbol\\beta=\\mathbf a\\) dan \\(\\partial(\\boldsymbol\\beta^{\\top}\\mathbf A\\boldsymbol\\beta)/\\partial\\boldsymbol\\beta=2\\mathbf A\\boldsymbol\\beta\\) untuk A simetris.', m: R`\frac{\partial Q_h}{\partial\boldsymbol\beta_h}=-2\mathbf X^{\top}\mathbf W\mathbf Y_h+2\mathbf X^{\top}\mathbf W\mathbf X\boldsymbol\beta_h`},
    {h: 'Persamaan normal', m: R`\mathbf X^{\top}\mathbf W\mathbf X\,\hat{\boldsymbol\beta}_h=\mathbf X^{\top}\mathbf W\mathbf Y_h\;\Rightarrow\;\hat{\boldsymbol\beta}_h=(\mathbf X^{\top}\mathbf W\mathbf X)^{-1}\mathbf X^{\top}\mathbf W\mathbf Y_h`},
    {h: 'Cek minimum', p: 'Turunan kedua \\(2\\mathbf X^{\\top}\\mathbf W\\mathbf X\\) definit positif karena untuk setiap vektor c ≠ 0:', m: R`\mathbf c^{\top}\mathbf X^{\top}\mathbf W\mathbf X\mathbf c=\sum_{z}\alpha_z\,(\mathbf x_z^{\top}\mathbf c)^2>0`},
    {h: 'Gabungkan q respon', p: 'W yang sama dipakai untuk semua respon, jadi kolom-kolom β̂ₕ dapat disusun berdampingan. Kriterianya setara dengan meminimumkan \\(\\operatorname{tr}[(\\mathbf Y-\\mathbf{XB})^{\\top}\\mathbf W(\\mathbf Y-\\mathbf{XB})]\\). Karena semua respon memakai X yang sama, menambahkan Σ ke kriteria (GLS dengan \\(\\boldsymbol\\Sigma\\otimes\\mathbf W\\)) tidak mengubah solusi (hasil Zellner, 1962).', m: R`\hat{\mathbf B}=\big[\hat{\boldsymbol\beta}_1\ \cdots\ \hat{\boldsymbol\beta}_q\big]=(\mathbf X^{\top}\mathbf W\mathbf X)^{-1}\mathbf X^{\top}\mathbf W\,[\mathbf Y_1\ \cdots\ \mathbf Y_q]`}
  ],
  fin: R`\hat{\mathbf{B}}(u_i,v_i,t_l)=\big(\mathbf{X}^{\top}\mathbf{W}(u_i,v_i,t_l)\mathbf{X}\big)^{-1}\mathbf{X}^{\top}\mathbf{W}(u_i,v_i,t_l)\,\mathbf{Y}`
},
'hat': {
  t: 'Matriks hat spasio-temporal',
  lin: ['Matriks hat OLS H', 'Smoother linier (Hastie & Tibshirani, 1990)', 'S_ST untuk GTWMR'],
  refs: ['Hastie, T. & Tibshirani, R. (1990). Generalized Additive Models. Chapman & Hall.', 'Fotheringham dkk. (2002), Subbab 2.8.', 'Tesis ini, persamaan 4.18–4.21.'],
  steps: [
    {h: 'Nilai dugaan di titik sendiri', p: 'Observasi z dihitung dengan koefisien dari titik regresinya sendiri.', m: R`\hat{\mathbf y}_z^{\top}=\mathbf x_z^{\top}\hat{\mathbf B}_z`},
    {h: 'Substitusi estimator', m: R`\hat{\mathbf y}_z^{\top}=\mathbf x_z^{\top}(\mathbf X^{\top}\mathbf W_z\mathbf X)^{-1}\mathbf X^{\top}\mathbf W_z\,\mathbf Y`},
    {h: 'Kenali baris matriks hat', p: 'Semua yang berada di depan Y adalah vektor baris berukuran 1 × N.', m: R`\mathbf s_z^{\top}=\mathbf x_z^{\top}(\mathbf X^{\top}\mathbf W_z\mathbf X)^{-1}\mathbf X^{\top}\mathbf W_z\;\Rightarrow\;\hat{\mathbf y}_z^{\top}=\mathbf s_z^{\top}\mathbf Y`},
    {h: 'Tumpuk semua baris', m: R`\mathbf S_{ST}=\begin{bmatrix}\mathbf s_1^{\top}\\ \vdots\\ \mathbf s_N^{\top}\end{bmatrix},\qquad \hat{\mathbf Y}=\mathbf S_{ST}\mathbf Y,\qquad \hat{\mathbf E}=(\mathbf I-\mathbf S_{ST})\mathbf Y`},
    {h: 'Sifat-sifatnya', p: 'Setiap baris memakai W yang berbeda, sehingga S_ST tidak simetris dan tidak idempoten. Trace-nya adalah banyaknya parameter efektif: 112,57 pada tesis, jauh di atas 10 parameter MLR.', m: R`\mathbf S_{ST}^{\top}\neq\mathbf S_{ST},\qquad \mathbf S_{ST}^2\neq\mathbf S_{ST},\qquad \operatorname{tr}(\mathbf S_{ST})=112{,}571`}
  ],
  fin: R`\hat{\mathbf y}_z^{\top}=\mathbf x_z^{\top}(\mathbf X^{\top}\mathbf W_z\mathbf X)^{-1}\mathbf X^{\top}\mathbf W_z\mathbf Y=\mathbf s_z^{\top}\mathbf Y,\qquad \hat{\mathbf Y}=\mathbf S_{ST}\mathbf Y`
},
'sspe': {
  t: 'Estimator matriks varians-kovarians residual',
  lin: ['Σ̂ MLR = SSCP/(n − p − 1)', 'Derajat bebas efektif (Satterthwaite, 1946)', 'Σ̂_Ω GTWMR'],
  refs: ['Satterthwaite, F.E. (1946). An approximate distribution of estimates of variance components. Biometrics Bulletin, 2, 110–114.', 'Leung dkk. (2000); Harini dkk. (2012).', 'Tesis ini, persamaan 4.22–4.25.'],
  steps: [
    {h: 'Matriks SSPE', p: 'Jumlah kuadrat dan hasil kali silang residual, berukuran q × q.', m: R`\text{SSPE}=\hat{\mathbf E}^{\top}\hat{\mathbf E}=\mathbf Y^{\top}(\mathbf I-\mathbf S_{ST})^{\top}(\mathbf I-\mathbf S_{ST})\mathbf Y=\mathbf Y^{\top}\mathbf R\,\mathbf Y`},
    {h: 'Nilai harapannya', p: 'Jika S_ST hampir tak bias sehingga \\((\\mathbf I-\\mathbf S_{ST})\\mathbf{XB}\\approx\\mathbf 0\\), dan baris galat iid \\(N_q(\\mathbf 0,\\boldsymbol\\Sigma)\\), maka \\(E[\\boldsymbol\\varepsilon^{\\top}\\mathbf R\\boldsymbol\\varepsilon]=\\operatorname{tr}(\\mathbf R)\\boldsymbol\\Sigma\\).', m: R`E[\text{SSPE}]\approx\delta_1\boldsymbol\Sigma,\qquad \delta_1=\operatorname{tr}(\mathbf R)`},
    {h: 'Variansnya', p: 'Untuk diagonal ke-h, bentuk kuadrat \\(\\boldsymbol\\varepsilon_{(h)}^{\\top}\\mathbf R\\boldsymbol\\varepsilon_{(h)}\\) memiliki varians:', m: R`\operatorname{Var}\big(\boldsymbol\varepsilon_{(h)}^{\top}\mathbf R\boldsymbol\varepsilon_{(h)}\big)=2\sigma_h^4\operatorname{tr}(\mathbf R^2)=2\sigma_h^4\,\delta_2`},
    {h: 'Pencocokan momen Satterthwaite', p: 'Karena R tidak idempoten, bentuk kuadrat ini bukan χ² eksak. Dekati dengan \\(c\\,\\chi^2_\\nu\\) yang punya mean dan varians sama: \\(c\\nu=\\delta_1\\sigma^2\\) dan \\(2c^2\\nu=2\\delta_2\\sigma^4\\).', m: R`c=\frac{\delta_2}{\delta_1}\sigma^2,\qquad \nu=\frac{\delta_1^2}{\delta_2}`},
    {h: 'Estimator yang dipakai', p: 'Skrip R tesis (persamaan 4.25) membagi SSPE dengan ν. Pembagi δ₁ (persamaan 4.27) memberi versi tak bias berdasarkan momen pertama; keduanya mendekati sama jika R hampir idempoten.', m: R`\hat{\boldsymbol\Sigma}_\Omega=\frac{\text{SSPE}}{\nu}=\frac{\text{SSPE}}{\delta_1^2/\delta_2}`},
    {h: 'Angka tesis', p: 'δ₁ = 39,853 dan δ₂ = 25,549, sehingga ν = 62,166 dan banyaknya parameter efektif N − ν = 107,8.'}
  ],
  fin: R`\hat{\boldsymbol{\Sigma}}_\Omega=\frac{\mathbf Y^{\top}(\mathbf I-\mathbf S_{ST})^{\top}(\mathbf I-\mathbf S_{ST})\mathbf Y}{\delta_1^2/\delta_2}`
},
'sigma': {
  t: 'Σ̂_Ω pada data tesis',
  lin: ['Residual 170 × 3', 'SSPE 3 × 3', 'Σ̂_Ω'],
  refs: ['Keluaran gtwmr_analysis_v4.R bagian [5.4]; dihitung ulang di halaman ini.'],
  steps: [
    {h: 'Residual', p: 'Hitung Ê = Y − Ŷ pada bandwidth optimum h_S = 2, h_T = 2.'},
    {h: 'SSPE', m: R`\text{SSPE}=\hat{\mathbf E}^{\top}\hat{\mathbf E}=\sum_{z=1}^{170}\hat{\boldsymbol\varepsilon}_z\hat{\boldsymbol\varepsilon}_z^{\top}`},
    {h: 'Bagi dengan ν = 62,166', m: R`\hat{\boldsymbol\Sigma}_\Omega=\frac{\text{SSPE}}{62{,}166}`},
    {h: 'Baca sebagai korelasi', p: 'Residual ketiga respon masih berkorelasi setelah efek lokal dikeluarkan. Ini membenarkan pemodelan multivariat.', m: R`r_{12}=\frac{0{,}721}{\sqrt{2{,}424\times0{,}642}}=0{,}58,\qquad r_{13}=0{,}44,\qquad r_{23}=0{,}33`}
  ],
  fin: R`\hat{\boldsymbol\Sigma}_\Omega=\begin{bmatrix}2{,}424&0{,}721&0{,}784\\0{,}721&0{,}642&0{,}303\\0{,}784&0{,}303&1{,}325\end{bmatrix}`
},
'aicc': {
  t: 'Kriteria AICc multivariat untuk bandwidth',
  lin: ['AIC (Akaike, 1973)', 'AICc (Hurvich & Tsai, 1989)', 'AICc untuk smoother (Hurvich dkk., 1998)'],
  refs: ['Akaike, H. (1973). Information theory and an extension of the maximum likelihood principle.', 'Hurvich, C.M. & Tsai, C.L. (1989). Regression and time series model selection in small samples. Biometrika, 76, 297–307.', 'Hurvich, C.M., Simonoff, J.S. & Tsai, C.L. (1998). Smoothing parameter selection in nonparametric regression using an improved AIC. JRSS-B, 60, 271–293.'],
  steps: [
    {h: 'AIC', p: 'Keseimbangan antara kecocokan (log-likelihood) dan kompleksitas (k parameter).', m: R`\text{AIC}=-2\ln L(\hat\theta)+2k`},
    {h: 'Log-likelihood normal multivariat', p: 'Pada MLE \\(\\hat{\\boldsymbol\\Sigma}=\\hat{\\mathbf E}^{\\top}\\hat{\\mathbf E}/N\\):', m: R`-2\ln L=N\ln|\hat{\boldsymbol\Sigma}|+Nq\,(1+\ln2\pi)`},
    {h: 'Koreksi sampel kecil', p: 'Hurvich & Tsai mengganti penalti 2k agar tidak bias ketika k besar relatif terhadap N.', m: R`2k\;\longrightarrow\;\frac{N(N+k)}{N-k-2}`},
    {h: 'Parameter efektif untuk smoother', p: 'Untuk regresi lokal, k diganti tr(S). Versi multivariat di skrip tesis mengurangkan q + 1 di penyebut, dan konstanta yang sama untuk semua bandwidth dibuang.', m: R`k\;\longrightarrow\;\operatorname{tr}(\mathbf S_{ST}),\qquad N-k-2\;\longrightarrow\;N-\operatorname{tr}(\mathbf S_{ST})-q-1`},
    {h: 'Cari minimum di grid', p: '16 nilai h_S × 4 nilai h_T = 64 kombinasi. Minimum AICc = 402,02 di h_S = 2°, h_T = 2 tahun (tr S = 112,57). Bandwidth yang lebih kecil membuat penyebut mendekati nol dan AICc melonjak.'}
  ],
  fin: R`\text{AICc}(h_S,h_T)=N\ln\left|\tfrac{1}{N}\hat{\mathbf E}^{\top}\hat{\mathbf E}\right|+N\,\frac{N+\operatorname{tr}(\mathbf S_{ST})}{N-\operatorname{tr}(\mathbf S_{ST})-q-1}`
},
'fit': {
  t: 'Uji kesesuaian GTWMR terhadap MLR',
  lin: ['Uji F₁ GWR (Leung dkk., 2000)', "Wilks' Λ (rasio determinan)", 'Uji kesesuaian GTWMR'],
  refs: ['Leung, Mei & Zhang (2000), Environment and Planning A, 32, 9–32.', 'Wilks (1932).', 'Tesis ini, persamaan 4.26–4.31; skrip R bagian [6.1].'],
  steps: [
    {h: 'Hipotesis', m: R`H_0:\ \beta_{kh}(u_i,v_i,t_l)=\beta_{kh}\ \ \forall\,(i,l),\qquad H_1:\ \text{minimal satu koefisien bervariasi}`},
    {h: 'Residual di bawah kedua model', p: 'H₀ memakai MLR dengan matriks proyeksi M; H₁ memakai GTWMR dengan S_ST.', m: R`\mathbf E_\omega=\mathbf Y^{\top}(\mathbf I-\mathbf M)\mathbf Y,\qquad \mathbf E_\Omega=\mathbf Y^{\top}(\mathbf I-\mathbf S_{ST})^{\top}(\mathbf I-\mathbf S_{ST})\mathbf Y`},
    {h: 'Ide Leung dkk. untuk satu respon', p: 'Bandingkan jumlah kuadrat residual setelah dinormalkan dengan derajat bebasnya masing-masing.', m: R`F_1=\frac{\text{RSS}_\Omega/\delta_1}{\text{RSS}_\omega/(N-p-1)}`},
    {h: 'Perluasan multivariat', p: 'Ganti RSS skalar dengan determinan matriks varians-kovarians. Akar ke-q memberi rata-rata geometrik rasio per respon.', m: R`\Lambda_L=\frac{|\hat{\boldsymbol\Sigma}_\Omega|}{|\hat{\boldsymbol\Sigma}_\omega|},\qquad F_L=\Lambda_L^{1/q}`},
    {h: 'Implementasi di skrip R', p: 'Kedua Σ̂ dihitung sebagai SSPE/N, lalu Λ dikonversi ke F dengan df₁ = tr(S) − (p + 1) parameter tambahan dan df₂ = ν.', m: R`F=\frac{1-\Lambda}{\Lambda}\cdot\frac{df_2}{df_1},\qquad df_1=\operatorname{tr}(\mathbf S_{ST})-(p+1),\quad df_2=\delta_1^2/\delta_2`},
    {h: 'Hasil', p: 'Λ = 0,000416, F(102,57; 62,17) = 1.456,47, p = 2,3 × 10⁻⁸³. Tolak H₀: variasi ruang-waktu nyata memperbaiki model.'}
  ],
  fin: R`\Lambda_L=\frac{|\hat{\boldsymbol\Sigma}_\Omega|}{|\hat{\boldsymbol\Sigma}_\omega|},\qquad F=\frac{1-\Lambda}{\Lambda}\cdot\frac{df_2}{df_1}`
},
'sim': {
  t: 'Uji pengaruh simultan GTWMR',
  lin: ["Wilks' Λ MLR", 'Model intersep J/N', 'Λ_sim GTWMR'],
  refs: ['Tesis ini, persamaan 4.32–4.33; skrip R bagian [6.2].'],
  steps: [
    {h: 'Hipotesis', m: R`H_0:\ \beta_{kh}(u_i,v_i,t_l)=0,\ \ k=1,\dots,p,\ h=1,\dots,q`},
    {h: 'Model di bawah H₀', p: 'Hanya intersep. Matriks hat-nya J/N, sehingga nilai dugaan setiap respon adalah reratanya.', m: R`\mathbf S^{(0)}=\tfrac1N\mathbf J,\qquad \hat{\boldsymbol\Sigma}^{*}_\omega=\tfrac1N\mathbf Y^{\top}\!\left(\mathbf I-\tfrac1N\mathbf J\right)\mathbf Y`},
    {h: 'Rasio determinan', m: R`\Lambda_{sim}=\frac{|\hat{\boldsymbol\Sigma}_\Omega|}{|\hat{\boldsymbol\Sigma}^{*}_\omega|}`},
    {h: 'Konversi ke F', p: 'df₁ = pq = 27 restriksi, df₂ = ν = 62,17.', m: R`F=\frac{1-\Lambda_{sim}}{\Lambda_{sim}}\cdot\frac{\nu}{pq}`},
    {h: 'Hasil', p: 'Λ = 0,000132, F(27; 62,17) = 17.397,7, p = 8,2 × 10⁻¹¹¹. Minimal satu prediktor berpengaruh.'}
  ],
  fin: R`\Lambda_{sim}=\frac{|\hat{\boldsymbol\Sigma}_\Omega|}{|\hat{\boldsymbol\Sigma}^{*}_\omega|},\qquad \hat{\boldsymbol\Sigma}^{*}_\omega=\tfrac1N\mathbf Y^{\top}\!\left(\mathbf I-\tfrac1N\mathbf J\right)\mathbf Y`
},
'partial': {
  t: 'Uji parsial koefisien lokal',
  lin: ['Uji t OLS', 'Varians estimator linier', 'Uji t lokal GTWMR'],
  refs: ['Fotheringham dkk. (2002), Subbab 2.9.', 'Tesis ini, persamaan 4.34–4.38; skrip R bagian [5.5].'],
  steps: [
    {h: 'Tulis estimator sebagai transformasi linier', m: R`\hat{\mathbf B}(u_i,v_i,t_l)=\mathbf C\,\mathbf Y,\qquad \mathbf C=(\mathbf X^{\top}\mathbf W_z\mathbf X)^{-1}\mathbf X^{\top}\mathbf W_z`},
    {h: 'Kolom respon ke-h', p: 'Galat respon h antar observasi saling bebas dengan varians σₕ².', m: R`\hat{\boldsymbol\beta}_h=\mathbf C\,\mathbf y_{(h)},\qquad \operatorname{Var}(\mathbf y_{(h)})=\sigma_h^2\mathbf I_N`},
    {h: 'Varians transformasi linier', m: R`\operatorname{Var}(\hat{\boldsymbol\beta}_h)=\mathbf C\,\sigma_h^2\mathbf I\,\mathbf C^{\top}=\sigma_h^2\,\mathbf C\mathbf C^{\top}`},
    {h: 'Bentuk eksplisit (sandwich)', p: 'W simetris, jadi \\(\\mathbf W_z\\mathbf W_z^{\\top}=\\mathbf W_z^2\\).', m: R`\mathbf C\mathbf C^{\top}=(\mathbf X^{\top}\mathbf W_z\mathbf X)^{-1}\mathbf X^{\top}\mathbf W_z^{2}\mathbf X(\mathbf X^{\top}\mathbf W_z\mathbf X)^{-1}=\mathbf G`},
    {h: 'Standard error dan statistik t', p: 'σ̂ₕ² diambil dari diagonal Σ̂_Ω; g_kk elemen diagonal ke-(k + 1) dari G. Skrip R memakai derajat bebas ν = 62,17.', m: R`\text{SE}(\hat\beta_{kh})=\sqrt{g_{kk}\,\hat\sigma_h^2},\qquad t=\frac{\hat\beta_{kh}}{\text{SE}(\hat\beta_{kh})}\sim t_\nu`},
    {h: 'Hasil', p: '34 × 5 × 9 × 3 = 4.590 uji. Pada α = 5%, 1.460 (31,8%) signifikan; setelah koreksi FDR Benjamini-Hochberg 926 (20,2%).'}
  ],
  fin: R`\operatorname{Var}\big(\hat{\boldsymbol\beta}_h\big)=\sigma_h^2\,(\mathbf X^{\top}\mathbf W_z\mathbf X)^{-1}\mathbf X^{\top}\mathbf W_z^{2}\mathbf X(\mathbf X^{\top}\mathbf W_z\mathbf X)^{-1},\qquad t=\frac{\hat\beta_{kh}}{\sqrt{g_{kk}\hat\sigma^2_h}}`
}
};

// ---------- popup ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dlg = document.getElementById('dv');
const tex = (m, disp = true) => window.katex ? katex.renderToString(m, {displayMode: disp, throwOnError: false}) : esc(m);
let cur = null, shown = 0;
function inline(el) { if (window.renderMathInElement) renderMathInElement(el, {delimiters: [{left: '\\(', right: '\\)', display: false}], throwOnError: false}); }
function render() {
  const d = D[cur], n = d.steps.length;
  document.getElementById('dvT').textContent = d.t;
  document.getElementById('dvLin').innerHTML = d.lin.map((x, i) => `<span class="lchip${i === d.lin.length - 1 ? ' last' : ''}">${esc(x)}</span>`).join('<span class="larr" aria-hidden="true">→</span>');
  document.getElementById('dvRef').innerHTML = d.refs.map(r => `<li>${esc(r)}</li>`).join('');
  document.getElementById('dvDots').innerHTML = d.steps.map((_, i) => `<button class="dot${i < shown ? ' on' : ''}" data-i="${i}" aria-label="Langkah ${i + 1}"></button>`).join('') + `<button class="dot fin${shown > n ? ' on' : ''}" data-i="${n}" aria-label="Model jadi"></button>`;
  const body = document.getElementById('dvBody');
  body.innerHTML = d.steps.slice(0, shown).map((s, i) => `<div class="dstep${i === shown - 1 && shown <= n ? ' new' : ''}"><div class="dn">${i + 1}</div><div><h4>${esc(s.h)}</h4>${s.p ? `<p>${s.p}</p>` : ''}${s.m ? `<div class="dm">${tex(s.m)}</div>` : ''}</div></div>`).join('') +
    (shown > n ? `<div class="dfin new"><div class="mute small">Model jadi</div>${tex(d.fin)}</div>` : '');
  inline(body);
  document.getElementById('dvCount').textContent = shown > n ? 'Selesai' : `Langkah ${shown} dari ${n}`;
  document.getElementById('dvPrev').disabled = shown <= 1;
  document.getElementById('dvNext').textContent = shown > n ? 'Ulangi' : shown === n ? 'Lihat model jadi' : 'Langkah berikutnya';
  const last = body.lastElementChild; if (last) last.scrollIntoView({block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
}
function open(key, start) {
  if (!D[key]) return; cur = key; shown = Math.min(Math.max(1, start + 1), D[key].steps.length);
  if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  document.getElementById('dvBody').scrollTop = 0; render();
}
document.getElementById('dvNext').onclick = () => { const n = D[cur].steps.length; shown = shown > n ? 1 : shown + 1; if (shown === 1) document.getElementById('dvBody').scrollTop = 0; render(); };
document.getElementById('dvPrev').onclick = () => { shown = Math.max(1, shown - 1); render(); };
document.getElementById('dvAll').onclick = () => { shown = D[cur].steps.length + 1; render(); };
document.getElementById('dvX').onclick = () => dlg.close ? dlg.close() : dlg.removeAttribute('open');
document.getElementById('dvDots').onclick = e => { const b = e.target.closest('.dot'); if (b) { shown = +b.dataset.i + 1; render(); } };
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); document.getElementById('dvNext').click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); document.getElementById('dvPrev').click(); } });
document.addEventListener('click', e => { const q = e.target.closest('.eq[data-d]'); if (q) open(q.dataset.d, +q.dataset.s || 0); });
document.addEventListener('keydown', e => { const q = e.target.closest && e.target.closest('.eq[data-d]'); if (q && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(q.dataset.d, +q.dataset.s || 0); } });
window.__DERIV = D;
}
