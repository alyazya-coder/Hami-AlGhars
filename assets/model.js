/* Hami Al-Ghars — experimental trained-model inference in the browser.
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
const RESAMPLER = "hami-polyphase-hamming-v1";
const filterCache = new Map();
function to16k(x, sr){
  if (!Number.isInteger(sr) || sr <= 0) throw new Error("Invalid sample rate");
  if (sr === SR) return Float64Array.from(x);
  let f = filterCache.get(sr);
  if (!f) {
    let a = sr, b = SR; while (b) { const r = a % b; a = b; b = r; }
    const up = SR / a, down = sr / a, m = Math.max(up, down), half = 10 * m;
    const h = new Float64Array(2 * half + 1); let sum = 0;
    for (let i = 0; i < h.length; i++) { const k = i - half, u = k / m;
      h[i] = (u === 0 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u)) / m * (0.54 + 0.46 * Math.cos(Math.PI * k / half)); sum += h[i]; }
    for (let i = 0; i < h.length; i++) h[i] *= up / sum;
    f = { up, down, half, h }; filterCache.set(sr, f);
  }
  const { up, down, half, h } = f, n = Math.round(x.length * SR / sr), y = new Float64Array(n);
  for (let j = 0; j < n; j++) { const center = j * down + half;
    const lo = Math.max(0, Math.ceil((center - 2 * half) / up)), hi = Math.min(x.length - 1, Math.floor(center / up));
    let sum = 0; for (let i = lo; i <= hi; i++) sum += x[i] * h[center - i * up]; y[j] = sum;
  }
  return y;
}
// Decode uncompressed WAV uploads at their native rate, avoiding a hidden
// browser resampling step before the deterministic training-time conversion.
function decodeWav(buffer){
  const d = new DataView(buffer), tag = off => String.fromCharCode(...new Uint8Array(buffer, off, 4));
  if (d.byteLength < 12 || tag(0) !== "RIFF" || tag(8) !== "WAVE") return null;
  let format, channels, sr, bits, block, dataStart, dataSize;
  for (let off = 12; off + 8 <= d.byteLength;) {
    const size = d.getUint32(off + 4, true), start = off + 8;
    if (start + size > d.byteLength) throw new Error("Truncated WAV");
    const kind = tag(off);
    if (kind === "fmt " && size >= 16) {
      format = d.getUint16(start, true); channels = d.getUint16(start + 2, true); sr = d.getUint32(start + 4, true);
      block = d.getUint16(start + 12, true); bits = d.getUint16(start + 14, true);
      if (format === 65534 && size >= 40) format = d.getUint16(start + 24, true);
    } else if (kind === "data") { dataStart = start; dataSize = size; }
    off = start + size + (size % 2);
  }
  if (!channels || !sr || dataStart == null || ![1, 3].includes(format)) return null;
  if (format === 1 && ![8,16,24,32].includes(bits)) return null;
  if (format === 3 && ![32,64].includes(bits)) return null;
  const bytes = bits / 8;
  if (block !== channels * bytes || dataSize % block) throw new Error("Invalid WAV frame size");
  const x = new Float32Array(dataSize / block);
  for (let i = 0; i < x.length; i++) { let sum = 0;
    for (let c = 0; c < channels; c++) { const off = dataStart + i * block + c * bytes; let v;
      if (format === 3) v = bits === 32 ? d.getFloat32(off, true) : d.getFloat64(off, true);
      else if (bits === 8) v = (d.getUint8(off) - 128) / 128;
      else if (bits === 16) v = d.getInt16(off, true) / 32768;
      else if (bits === 24) { let n = d.getUint8(off) | (d.getUint8(off + 1) << 8) | (d.getUint8(off + 2) << 16); if (n & 8388608) n -= 16777216; v = Math.fround(n * 256) / 2147483648; }
      else v = Math.fround(d.getInt32(off, true)) / 2147483648;
      if (!Number.isFinite(v)) throw new Error("Non-finite WAV sample");
      sum = Math.fround(sum + Math.fround(v));
    }
    x[i] = sum / channels;
  }
  return { samples: x, sampleRate: sr };
}
function validModel(m){
  const vector = v => Array.isArray(v) && v.length === 15 && v.every(Number.isFinite);
  return !!(m && m.format === "hami-logreg-v1" && m.preprocessing === RESAMPLER &&
    vector(m.coef) && vector(m.mean) && vector(m.std) && m.std.every(v => v > 0) &&
    Number.isFinite(m.intercept) && m.evaluation && m.evaluation.groups_test &&
    m.thresholds && Number.isFinite(m.thresholds.clear) && Number.isFinite(m.thresholds.flag) &&
    0 <= m.thresholds.clear && m.thresholds.clear < m.thresholds.flag && m.thresholds.flag <= 1);
}
let model = null, state = "absent";
async function load(url = "model/hami_model.json"){
  model = null;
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
window.HamiModel = { load, predict, windowFeatures, to16k, decodeWav, get model(){ return model; }, get state(){ return state; } };
})();

