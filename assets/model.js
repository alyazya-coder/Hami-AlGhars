/* Hami Al-Ghars — trained-model inference in the browser.
   Mirrors ml/hami_features.py exactly (checked by ml/test_parity.py).
   The model file model/hami_model.json is produced by ml/train_model.py only after a real,
   group-separated evaluation. If the file is absent, the app stays in prototype/simulation mode. */
(() => {
"use strict";
const SR = 16000, WIN = 16000, NFFT = 512, HOP = 256;
const EDGES = [0, 250, 500, 1000, 2000, 3000, 4000, 5000, 6000, 8000];
const HANN = new Float64Array(NFFT); for (let i = 0; i < NFFT; i++) HANN[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / NFFT);
const COS = new Float64Array(NFFT / 2), SIN = new Float64Array(NFFT / 2);
for (let i = 0; i < NFFT / 2; i++) { COS[i] = Math.cos(-2 * Math.PI * i / NFFT); SIN[i] = Math.sin(-2 * Math.PI * i / NFFT); }
const REV = new Uint16Array(NFFT); for (let i = 0, b = Math.log2(NFFT); i < NFFT; i++) { let r = 0; for (let k = 0; k < b; k++) r |= ((i >> k) & 1) << (b - 1 - k); REV[i] = r; }
function fftPower(seg, out){ // seg: Float64Array(NFFT) windowed; out: Float64Array(NFFT/2+1) = |X|^2/NFFT
  const re = new Float64Array(NFFT), im = new Float64Array(NFFT);
  for (let i = 0; i < NFFT; i++) re[REV[i]] = seg[i];
  for (let size = 2; size <= NFFT; size <<= 1) { const half = size >> 1, step = NFFT / size;
    for (let s = 0; s < NFFT; s += size) for (let j = 0; j < half; j++) { const k = j * step, a = s + j, b = a + half;
      const tr = re[b] * COS[k] - im[b] * SIN[k], ti = re[b] * SIN[k] + im[b] * COS[k];
      re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; } }
  for (let k = 0; k <= NFFT / 2; k++) out[k] = (re[k] * re[k] + im[k] * im[k]) / NFFT;
}
function windowFeatures(w){
  const n = w.length, nfr = 1 + Math.floor((n - NFFT) / HOP), nb = NFFT / 2 + 1;
  const seg = new Float64Array(NFFT), P = new Float64Array(nb), sumB = new Float64Array(9), cntB = new Float64Array(9);
  let sumAll = 0;
  const bandOf = new Int8Array(nb); for (let k = 0; k < nb; k++) { const f = k * SR / NFFT; bandOf[k] = -1; for (let b = 0; b < 9; b++) if (f >= EDGES[b] && (b < 8 ? f < EDGES[b + 1] : f <= EDGES[b + 1])) { bandOf[k] = b; break; } }
  for (let i = 0; i < nfr; i++) { for (let j = 0; j < NFFT; j++) seg[j] = w[i * HOP + j] * HANN[j]; fftPower(seg, P);
    for (let k = 0; k < nb; k++) { sumAll += P[k]; const b = bandOf[k]; if (b >= 0) { sumB[b] += P[k]; cntB[b]++; } } }
  const total = Math.log(sumAll / (nfr * nb) + 1e-12);
  const bands = Array.from(sumB, (s, b) => Math.log(s / cntB[b] + 1e-12) - total);
  const h = new Float64Array(n); for (let i = 2; i < n; i++) h[i] = w[i] - 2 * w[i - 1] + w[i - 2];
  const fl = 32, F = Math.floor(n / fl), e = new Float64Array(F);
  for (let f = 0; f < F; f++) { let s = 0; for (let j = 0; j < fl; j++) { const v = h[f * fl + j]; s += v * v; } e[f] = s / fl; }
  const sorted = Array.from(e).sort((a, b) => a - b); const med = F % 2 ? sorted[(F - 1) / 2] : (sorted[F / 2 - 1] + sorted[F / 2]) / 2;
  const thr = med * 25 + 1e-12; let onsets = 0, last = -99, above = 0, mx = 0;
  for (let f = 0; f < F; f++) { const ab = e[f] > thr; if (ab) above++; if (e[f] > mx) mx = e[f]; if (f > 0 && ab && !(e[f - 1] > thr) && f - last > 5) { onsets++; last = f; } }
  const crest = Math.log(mx / (med + 1e-12) + 1e-12);
  let hm = 0; for (let i = 0; i < n; i++) hm += h[i]; hm /= n; let v2 = 0, v4 = 0; for (let i = 0; i < n; i++) { const d = h[i] - hm, d2 = d * d; v2 += d2; v4 += d2 * d2; } v2 /= n; v4 /= n;
  const kurt = Math.log(v4 / (v2 * v2 + 1e-12) + 1e-6);
  let ss = 0; for (let i = 0; i < n; i++) ss += w[i] * w[i]; const lrms = Math.log(Math.sqrt(ss / n) + 1e-9);
  return [total, ...bands, onsets, above / F, crest, kurt, lrms];
}
async function to16k(x, sr){
  if (sr === SR) return Float64Array.from(x);
  const len = Math.max(1, Math.round(x.length * SR / sr));
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext; const oc = new Off(1, len, SR);
  const b = oc.createBuffer(1, x.length, sr); b.copyToChannel(Float32Array.from(x), 0); const s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start();
  const r = await oc.startRendering(); return Float64Array.from(r.getChannelData(0));
}
function validModel(m){ return m && m.format === "hami-logreg-v1" && Array.isArray(m.coef) && m.coef.length === 15 && m.mean.length === 15 && m.std.length === 15 && m.evaluation; }
let model = null, state = "absent";
async function load(url = "model/hami_model.json"){
  try { const r = await fetch(url, { cache: "no-store" }); if (!r.ok) { state = "absent"; return null; } const m = await r.json(); if (!validModel(m)) { state = "invalid"; return null; } model = m; state = "loaded"; return m; }
  catch (e) { state = "absent"; return null; }
}
async function predict(x, sr){
  if (!model) throw new Error("no model");
  const y = await to16k(x, sr); const probs = [];
  for (let i = 0; i + WIN <= y.length; i += WIN) { const f = windowFeatures(y.subarray(i, i + WIN)); let z = model.intercept; for (let k = 0; k < 15; k++) z += model.coef[k] * (f[k] - model.mean[k]) / model.std[k]; probs.push(1 / (1 + Math.exp(-z))); }
  if (!probs.length) return { res: "inc", why: ["short"], prob: null, windows: 0 };
  const prob = probs.reduce((a, b) => a + b, 0) / probs.length, th = model.thresholds || { flag: 0.7, clear: 0.3 };
  const res = prob >= th.flag ? "sus" : prob <= th.clear ? "none" : "inc";
  return { res, why: res === "inc" ? ["mlMid"] : [], prob: +prob.toFixed(3), windows: probs.length };
}
window.HamiModel = { load, predict, windowFeatures, get model(){ return model; }, get state(){ return state; } };
})();
