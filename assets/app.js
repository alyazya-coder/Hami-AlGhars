/* Hami Al-Ghars | حامي الغرس — application logic
   Plain JavaScript, no build step, GitHub Pages compatible.
   Data is kept in this browser only: localStorage (records) and IndexedDB (photos).
   Existing keys from earlier versions are read and preserved: hg2_palms, hg_hist,
   hg_cases, hg_alerts, hg_assume, hg_lang.
   (hg_model, the old Teachable Machine URL, is no longer used and is removed on load.) */
(() => {
"use strict";

/* ---------------- basics ---------------- */
const $ = id => document.getElementById(id);
const T = window.HG_T;
const store = {
  get(k, d){ try{ const v = JSON.parse(localStorage.getItem(k)); return v ?? d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ toast("⚠ " + e.message); return false; } }
};
let L = store.get("hg_lang", "ar") === "en" ? "en" : "ar";
const t = (k, vars) => { let s = T[L][k] ?? T.en[k] ?? k; if (vars && typeof s === "string") for (const [a, b] of Object.entries(vars)) s = s.split("{" + a + "}").join(b); return s; };
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const nf = (v, d = 1) => v == null || !isFinite(v) ? "—" : Number(v).toLocaleString(L === "ar" ? "ar-AE" : "en-GB", { maximumFractionDigits: d });
const fmtT = ts => ts ? new Date(ts).toLocaleString(L === "ar" ? "ar-AE" : "en-GB", { dateStyle: "medium", timeStyle: "short" }) : t("notRec");
let toastTimer = null;
function toast(msg){ const el = $("toast"); el.textContent = msg; el.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("on"), 3200); }

/* ---------------- state (existing data preserved) ---------------- */
const N = 48;
let palms = store.get("hg2_palms", null);
if (!Array.isArray(palms) || palms.length !== N) {
  const old = Array.isArray(palms) ? palms : [];
  palms = Array.from({ length: N }, (_, i) => old.find(p => p && p.id === i + 1) || { id: i + 1, s: "u" });
}
palms.forEach(p => { if (!["u", "ok", "sus", "inc"].includes(p.s)) p.s = "u"; });
let hist = store.get("hg_hist", []);
if (!Array.isArray(hist)) hist = [];
// give older records a stable id without changing their original fields
hist.forEach((h, i) => { if (!h.id) h.id = "legacy-" + (h.t || 0) + "-" + i; });
let sel = 1;
const HIST_MAX = 2000;
function save(){ store.set("hg2_palms", palms); store.set("hg_hist", hist); }

/* Status: internal value "ok" (kept for compatibility) = "no indicators detected". */
const ST = { ok: "none", sus: "sus", inc: "inc", u: "u" };
const stLabel = s => t({ none: "sNone", sus: "sSus", inc: "sInc", u: "sU" }[ST[s] || s]);
const resLabel = r => t({ none: "rNone", sus: "rSus", inc: "rInc" }[r]);
const badgeCls = s => ({ none: "b-ok", sus: "b-sus", inc: "b-inc", u: "b-u" }[ST[s] || s]);
const ICON = {
  none: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  sus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>',
  inc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18v.5"/></svg>',
  u: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="6" stroke-dasharray="3 3"/></svg>'
};

/* Normalise a history record for display WITHOUT inventing missing metadata. */
function norm(h){
  const res = h.res || (h.inf ? "sus" : "none");
  let src = h.srcType || null, method = h.method || null;
  if (!h.srcType && h.src) { if (h.src === "syn") src = "demo"; else if (h.src === "tm") src = "mic"; }
  if (!h.method && h.src) { method = h.src === "tm" ? "tm" : "sig"; }
  return { ...h, res, src, method, legacy: !h.res };
}
const srcLabel = s => s ? t({ mic: "srcMic", file: "srcFile", demo: "srcDemo" }[s]) : t("notRec");
const methodLabel = m => m ? t(m === "tm" ? "mTm" : m === "ml" ? "mMl" : "mSig") : t("notRec");
const palmRecs = id => hist.filter(h => h.palm === id).map(norm);
const isDemo = r => r.src === "demo";
/* Farm status uses REAL scans only (microphone or uploaded file, or older scans whose source was not recorded).
   Generated demo samples never change farm statistics. */
function S(p){
  const recs = palmRecs(p.id), real = recs.filter(r => !isDemo(r));
  if (real.length) return real[0].res === "none" ? "ok" : real[0].res;
  if (!recs.length) return p.s; // status kept from an earlier version without a saved record
  return "u";
}

/* ---------------- photos (IndexedDB) ---------------- */
let dbp = null;
function db(){
  if (dbp) return dbp;
  dbp = new Promise((ok, no) => {
    if (!("indexedDB" in window)) return no(new Error("IndexedDB unavailable"));
    const r = indexedDB.open("hami-al-ghars", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("photos");
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  return dbp;
}
async function putPhoto(key, blob){ const d = await db(); return new Promise((ok, no) => { const tx = d.transaction("photos", "readwrite"); tx.objectStore("photos").put(blob, key); tx.oncomplete = ok; tx.onerror = () => no(tx.error); }); }
async function getPhoto(key){ try{ const d = await db(); return await new Promise((ok, no) => { const r = d.transaction("photos").objectStore("photos").get(key); r.onsuccess = () => ok(r.result || null); r.onerror = () => no(r.error); }); }catch(e){ return null; } }
async function shrink(file){
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(ok => c.toBlob(ok, "image/jpeg", 0.78));
}
const urlCache = new Map();
async function photoURL(key){ if (urlCache.has(key)) return urlCache.get(key); const b = await getPhoto(key); if (!b) return null; const u = URL.createObjectURL(b); urlCache.set(key, u); return u; }

/* ---------------- i18n / theme / routing ---------------- */
function list(id, arr, ordered){ const el = $(id); if (el) el.innerHTML = arr.map(x => `<li>${esc(x)}</li>`).join(""); }
function applyLang(){
  document.documentElement.lang = L; document.documentElement.dir = L === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i]").forEach(e => { const v = T[L][e.dataset.i]; if (typeof v === "string") e.textContent = v; });
  $("langBtn").textContent = L === "ar" ? "English" : "العربية"; $("langBtn").lang = L === "ar" ? "en" : "ar";
  list("howList", t("how")); list("futureList", t("future")); list("benList", t("ben")); list("flowList", t("flow"));
  const fk = { all: "fAll", sus: "fSus", none: "fNone", inc: "fInc", u: "fU" };
  document.querySelectorAll("#filters .chip").forEach(c => c.textContent = t(fk[c.dataset.f]));
  $("hFilter").innerHTML = [["all", "fAll"], ["sus", "sSus"], ["none", "sNone"], ["inc", "sInc"], ["real", "hReal"], ["demo", "demoTag"]].map(([v, k]) => `<option value="${v}">${esc(t(k))}</option>`).join("");
  $("hFilter").value = hFilter;
  setThemeBtn(); applyGates(); renderAll(); askRenderChrome();
  if (lastResult) renderResult(lastResult);
}
$("langBtn").onclick = () => { L = L === "ar" ? "en" : "ar"; store.set("hg_lang", L); applyLang(); };
function setThemeBtn(){ const dark = document.documentElement.dataset.theme === "dark"; $("themeBtn").setAttribute("aria-pressed", dark); $("themeBtn").querySelector(".lbl").textContent = t(dark ? "themeLight" : "themeDark"); }
$("themeBtn").onclick = () => { const d = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = d; store.set("hg_theme", d); setThemeBtn(); drawWave(); renderRegion(); drawRing(); drawSide(); };

const VIEWS = ["home", "scan", "farm", "region", "ring", "impact", "history"];
function route(){
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
  document.querySelectorAll(".view").forEach(s => s.classList.toggle("on", s.id === "v-" + v));
  document.querySelectorAll("nav.main a").forEach(a => { const on = a.dataset.v === v; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  if (v === "scan") { drawWave(); renderPalmSel(); }
  if (v === "ring") { drawRing(); drawSide(); }
}
addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });

/* ---------------- audio: synthetic demo samples (unchanged generator) ---------------- */
const SR = 16000;
const rnd = () => Math.random() * 2 - 1;
function synth(kind){
  const n = SR * 8, x = new Float32Array(n); let lp = 0, g = 0;
  const windAmp = kind === "wind" ? 0.9 : 0.35;
  for (let i = 0; i < n; i++) { g = 0.6 + 0.4 * Math.sin(i / SR * 0.9) + 0.25 * Math.sin(i / SR * 2.7); lp += 0.02 * (rnd() - lp); x[i] = lp * windAmp * g * 3; }
  if (kind === "inf") { let tt = 0.2; while (tt < 7.8) { const burst = Math.random() < 0.3; const k = burst ? 3 + Math.floor(Math.random() * 4) : 1;
    for (let b = 0; b < k; b++) { const s = Math.floor((tt + b * 0.03) * SR); const len = Math.floor(SR * 0.004); const amp = 0.25 + Math.random() * 0.35;
      for (let j = 0; j < len && s + j < n; j++) x[s + j] += amp * rnd() * Math.exp(-j / (len / 4)); }
    tt += 0.12 + Math.random() * 0.35; } }
  if (kind === "bird") { for (let c = 0; c < 6; c++) { const s = Math.floor((0.5 + c * 1.2) * SR), len = Math.floor(SR * 0.35), f0 = 2500 + Math.random() * 1500; let ph = 0;
    for (let j = 0; j < len && s + j < n; j++) { const f = f0 + 800 * Math.sin(j / len * Math.PI * 3); ph += 2 * Math.PI * f / SR; x[s + j] += 0.18 * Math.sin(ph) * Math.sin(Math.PI * j / len); } } }
  return x;
}

/* ---------------- experimental signal analysis ----------------
   Same pulse-counting method as the earlier version. It no longer turns the pulse
   rate into a percentage; it reports the measured features and applies two fixed
   thresholds (hand-set on synthetic samples, NOT calibrated on real palms). */
const TH_NONE = 1.0, TH_SUS = 2.5;
function analyse(x, sr){
  const n = x.length, dur = n / sr;
  const hp = new Float32Array(n); for (let i = 2; i < n; i++) hp[i] = x[i] - 2 * x[i - 1] + x[i - 2];
  const fl = Math.max(1, Math.floor(sr * 0.002)), F = Math.floor(n / fl), e = new Float32Array(F);
  for (let f = 0; f < F; f++) { let s = 0; for (let j = 0; j < fl; j++) { const v = hp[f * fl + j]; s += v * v; } e[f] = s / fl; }
  const sorted = Array.from(e).sort((a, b) => a - b); const med = sorted[Math.floor(F / 2)] || 1e-9; const thr = med * 25 + 1e-9;
  let count = 0, last = -99; for (let f = 1; f < F; f++) { if (e[f] > thr && e[f - 1] <= thr && f - last > 5) { count++; last = f; } }
  let run = 0, longRuns = 0; for (let f = 0; f < F; f++) { if (e[f] > thr) run++; else { if (run > 40) longRuns++; run = 0; } }
  const pulses = Math.max(0, count - longRuns * 8);
  const rate = dur > 0 ? pulses / dur : 0;
  let ss = 0, peak = 0, clipped = 0; for (let i = 0; i < n; i++) { const a = Math.abs(x[i]); ss += x[i] * x[i]; if (a > peak) peak = a; if (a >= 0.999) clipped++; }
  const rms = Math.sqrt(ss / Math.max(1, n));
  const why = [];
  if (dur < 3) why.push("short");
  if (rms < 0.0005) why.push("quiet");
  if (clipped / Math.max(1, n) > 0.001) why.push("clip");
  let res;
  if (why.length) res = "inc";
  else if (rate >= TH_SUS) res = "sus";
  else if (rate < TH_NONE) res = "none";
  else { res = "inc"; why.push("mid"); }
  return { res, why, feats: { dur: +dur.toFixed(2), pulses, rate: +rate.toFixed(2), longRuns, rms: +rms.toFixed(4), peak: +peak.toFixed(3) } };
}

/* ---------------- waveform ---------------- */
let lastWave = null;
function drawWave(x){
  if (x) lastWave = x;
  const c = $("wave"), W = c.clientWidth, H = c.clientHeight; $("wavePh").hidden = !!lastWave;
  if (!W) return; c.width = W * devicePixelRatio; c.height = H * devicePixelRatio;
  const g = c.getContext("2d"); g.scale(devicePixelRatio, devicePixelRatio); g.clearRect(0, 0, W, H); if (!lastWave) return;
  const d = lastWave, step = Math.max(1, Math.floor(d.length / W)); let mx = 1e-6; for (let i = 0; i < d.length; i += 7) mx = Math.max(mx, Math.abs(d[i]));
  g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--palm").trim() || "#246342"; g.lineWidth = 1; g.beginPath();
  for (let px = 0; px < W; px++) { let a = 0; for (let j = 0; j < step; j++) a = Math.max(a, Math.abs(d[px * step + j] || 0)); const h = a / mx * (H / 2 - 6); g.moveTo(px + .5, H / 2 - h); g.lineTo(px + .5, H / 2 + h); }
  g.stroke();
}
new ResizeObserver(() => drawWave()).observe($("wave"));

/* ---------------- scan workflow ---------------- */
let busy = false, lastResult = null, actx = null, pendingPhoto = null, pendingPhotoURL = null;
const ctx = () => { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); return actx; };
function setBusy(b){ busy = b; document.querySelectorAll("[data-s],#file,#recBtn").forEach(el => el.disabled = b); applyGates(); }
/* Real-scan restrictions (dataset-demonstration version):
   - the only analysis for real scans is the experimental TreeVibes model;
   - uploads: model must be loaded; only uncompressed WAV recorded at 8,000 Hz (checked before resampling);
   - microphone: analysed ONLY by the rule-based prototype sound analysis, clearly labelled as experimental
     and NOT the trained model (the trained model is unreliable on phone audio, even after conversion to 8 kHz);
   - no alternative model (the Teachable Machine option was removed);
   - if the model fails to load, WAV analysis is blocked (no fallback); prototype microphone analysis stays available. */
const MODEL_SR = 8000;
const fileProto = () => location.protocol === "file:";
function gateMsg(){ return mlStatus === "loaded" ? "" : mlStatus === "loading" ? t("gLoading") : t("gFailed") + (fileProto() ? " " + t("mlFileProto") : ""); }
function applyGates(){
  const lab = document.querySelector('label[for=file]'), f = $("file"); if (!lab || !f) return;
  const upOff = busy || !!gateMsg();
  const rb = $("recBtn"); if (rb) { rb.disabled = busy; rb.setAttribute("aria-disabled", busy ? "true" : "false"); }
  f.disabled = upOff; lab.style.pointerEvents = upOff ? "none" : ""; lab.style.opacity = upOff ? .5 : ""; lab.setAttribute("aria-disabled", upOff ? "true" : "false");
  const g = $("scanGate"); if (g) { const m = [gateMsg(), t("gWav"), t("gMicNote")].filter(Boolean); g.innerHTML = m.map(v => `<span style="display:block">${esc(v)}</span>`).join(""); g.className = "note " + (gateMsg() ? "risk" : "info"); g.hidden = !m.length; }
}
function status(msg){ $("status").textContent = msg || ""; }

function renderPalmSel(){
  $("palmSel").innerHTML = palms.map(p => `<option value="${p.id}" ${p.id === sel ? "selected" : ""}>${esc(t("palm"))} #${p.id} — ${esc(stLabel(S(p)))}</option>`).join("");
  const r = palmRecs(sel).filter(x => !isDemo(x))[0];
  $("palmInfo").textContent = r ? t("palmInfo", { d: fmtT(r.t), r: resLabel(r.res) }) : t("palmInfoU");
}
$("palmSel").onchange = e => { sel = +e.target.value; renderPalmSel(); renderFarm(); };

async function finishScan(palmId, out, srcType, method, extra = {}){
  const rec = { id: "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: Date.now(), palm: palmId, res: out.res, srcType, method, feats: out.feats || null, why: out.why || [], ...extra };
  if (pendingPhoto) {
    try { const b = await shrink(pendingPhoto); await putPhoto(rec.id, b); rec.photo = true; }
    catch (e) { rec.photo = false; toast("⚠ " + e.message); }
    clearPhoto();
  }
  hist.unshift(rec); if (hist.length > HIST_MAX) hist.length = HIST_MAX;
  if (srcType !== "demo") { const p = palms.find(q => q.id === palmId); p.s = out.res === "none" ? "ok" : out.res; }
  save(); lastResult = norm(rec); renderResult(lastResult); renderAll(); renderPalmSel(); toast(t("saved"));
}

/* Trained-model results: pulse/level measurements are shown separately as descriptive only;
   they are not inputs to, or the reason for, the model's decision. */
function measHTML(meas){
  return `<div class="meas" style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--line,#ccc)"><p style="margin:0;font-weight:700;font-size:14px">${esc(t("measT"))}</p><p class="hint" style="margin:2px 0 6px">${esc(t("measNote"))}</p><dl class="kv" style="font-size:13px">${meas.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl></div>`;
}
async function renderResult(r){
  const isML = r.method === "ml";
  const head = { sus: [t("rSus"), t(isML ? "rSusML" : "rSusL")], none: [t("rNone"), t("rNoneL")], inc: [t("rInc"), t("rIncL")] }[r.res];
  const f = r.feats;
  const kv = [[t("kPalm"), "#" + r.palm], [t("kSrc"), srcLabel(r.src)], [t("kWhen"), fmtT(r.t)], [t("kMethod"), methodLabel(r.method)]];
  const meas = f ? [[t("kDur"), nf(f.dur, 2) + " " + t("secU")], [t("kPulses"), nf(f.pulses, 0)], [t("kRate"), nf(f.rate, 2) + " " + t("pps")], [t("kLong"), nf(f.longRuns, 0)], [t("kRms"), nf(f.rms, 4)], [t("kPeak"), nf(f.peak, 3)]] : [];
  if (!isML) kv.push(...meas);
  if (r.why && r.why.length) kv.push([t("kWhy"), r.why.map(w => T[L].incWhy[w] || w).join(" ")]);
  if (r.tmScores) kv.push([t("kTm"), Object.entries(r.tmScores).map(([k, v]) => `${k}: ${v}`).join(" · ")]);
  if (r.method === "ml" && r.prob != null) kv.push([t("kProb"), nf(r.prob, 2) + " " + t("kProbW", { n: r.windows })], [t("kScoreNote"), t("scoreNote")]);
  if (r.src === "mic" && r.method === "sig") kv.push([t("kMicNote"), t("micProtoV")]);
  if (r.legacy && r.conf != null) kv.push([t("kLegacy"), r.conf]);
  let photo = "";
  if (r.photo) { const u = await photoURL(r.id); if (u) photo = `<img src="${u}" alt="${esc(t("kPhoto"))} #${r.palm}" style="max-width:100%;max-height:200px;border-radius:8px;margin-top:10px">`; }
  $("resultBox").innerHTML = `<div class="result ${r.res}"><div class="rh">${ICON[r.res]}<div><b>${esc(head[0])}</b><span>${esc(head[1])}</span></div></div>
   <div class="rb"><dl class="kv">${kv.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>${isML && meas.length ? measHTML(meas) : ""}${photo}
   ${isDemo(r) ? `<p class="note" style="margin:12px 0 0">${esc(t("demoNotCounted"))}</p>` : ""}
   <p class="note risk" style="margin:12px 0 0">${esc(t("limShort"))}</p>
   <p class="hint" style="margin-top:8px">${esc(t("nextShort"))}</p>
   <details style="margin-top:8px"><summary style="cursor:pointer;font-weight:600;min-height:36px">${esc(t("howAn"))}</summary><p class="hint">${esc(t(isML ? "mlHow" : "methodL"))}</p><p class="hint">${esc(t("noAlertAuto"))}</p></details></div></div>`;
}

/* demo samples */
document.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
  if (busy) return toast(t("busy"));
  setBusy(true); const palmId = sel; const x = synth(b.dataset.s); drawWave(x); status(t("playing"));
  try { const a = ctx(); a.resume(); const buf = a.createBuffer(1, x.length, SR); buf.copyToChannel(x, 0); const s = a.createBufferSource(); s.buffer = buf; s.connect(a.destination); s.start(); } catch (e) {}
  setTimeout(async () => { try { await finishScan(palmId, analyse(x, SR), "demo", "sig"); } finally { status(""); setBusy(false); } }, 1200);
});

/* file upload */
$("file").onchange = async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  if (busy) return toast(t("busy"));
  if (gateMsg()) { status("⚠ " + gateMsg()); return; }
  if (f.type && !f.type.startsWith("audio/") && !f.type.startsWith("video/")) { status("⚠ " + t("errNotAudio")); return; }
  setBusy(true); const palmId = sel; status(t("analyzing"));
  try {
    let buf; try {
      const bytes = await f.arrayBuffer();
      // Native WAV decoder only; check the ORIGINAL sample rate before any resampling.
      let native = null;
      try { native = window.HamiModel.decodeWav(bytes); } catch (err) { native = null; }
      if (!native) { status("⚠ " + t("errWavOnly")); return; }
      if (native.sampleRate !== MODEL_SR) { status("⚠ " + t("errRate", { r: nf(native.sampleRate, 0) })); return; }
      buf = {
        sampleRate: native.sampleRate,
        duration: native.samples.length / native.sampleRate,
        getChannelData: () => native.samples
      };
    } catch (err) { status("⚠ " + t("errFile")); return; }
    if (buf.duration < 1) { status("⚠ " + t("errShort")); return; }
    const x = buf.getChannelData(0); drawWave(x);
    if (mlReady() && buf.sampleRate === MODEL_SR) { const o = await window.HamiModel.predict(x, buf.sampleRate); await finishScan(palmId, o, "file", "ml", { feats: analyse(x, buf.sampleRate).feats, prob: o.prob, windows: o.windows, modelId: mlId() }); }
    else { status("⚠ " + (gateMsg() || t("errWavOnly"))); return; }
    status("");
  } finally { setBusy(false); }
};

/* Microphone recording (experimental): up to 10 s, analysed by the rule-based PROTOTYPE sound analysis
   only. The trained TreeVibes model is never applied to microphone audio. */
let recStop = null;
function micError(e){
  if (!window.isSecureContext) return t("errInsecure");
  const n = e && e.name;
  if (n === "NotAllowedError" || n === "SecurityError" || n === "PermissionDeniedError") return t("errPerm");
  if (n === "NotFoundError" || n === "DevicesNotFoundError" || n === "OverconstrainedError") return t("errNoMic");
  return t("errMic", { m: (e && (e.message || e.name)) || "?" });
}
$("recBtn").onclick = async () => {
  if (busy) return toast(t("busy"));
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { status("⚠ " + (window.isSecureContext ? t("errNoMic") : t("errInsecure"))); return; }
  setBusy(true); const palmId = sel; let st;
  try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
  catch (e) { status("⚠ " + micError(e)); setBusy(false); return; }
  const chunks = []; let rec;
  try { rec = new MediaRecorder(st); } catch (e) { st.getTracks().forEach(k => k.stop()); status("⚠ " + micError(e)); setBusy(false); return; }
  rec.ondataavailable = ev => { if (ev.data && ev.data.size) chunks.push(ev.data); };
  const t0 = performance.now(); $("recState").hidden = false; $("stopBtn").hidden = false; status(t("recording"));
  const iv = setInterval(() => { $("recTimer").textContent = Math.min(10, (performance.now() - t0) / 1000).toFixed(1); }, 100);
  const auto = setTimeout(() => recStop && recStop(), 10000);
  recStop = () => { recStop = null; clearTimeout(auto); clearInterval(iv); if (rec.state !== "inactive") rec.stop(); };
  rec.onstop = async () => {
    st.getTracks().forEach(k => k.stop()); $("recState").hidden = true; $("stopBtn").hidden = true; status(t("analyzing"));
    try {
      let buf = null; try { buf = await ctx().decodeAudioData(await new Blob(chunks, { type: rec.mimeType }).arrayBuffer()); } catch (e) {}
      if (!buf) { status("⚠ " + t("errFile")); return; }
      if (buf.duration < 1) { status("⚠ " + t("errShort")); return; }
      const raw = buf.getChannelData(0); drawWave(raw);
      await finishScan(palmId, analyse(raw, buf.sampleRate), "mic", "sig", { micProto: true });
      status("");
    } finally { setBusy(false); }
  };
  rec.start(250);
};
$("stopBtn").onclick = () => recStop && recStop();

/* ---------------- photo (optional evidence) ---------------- */
function clearPhoto(){
  pendingPhoto = null; if (pendingPhotoURL) URL.revokeObjectURL(pendingPhotoURL); pendingPhotoURL = null;
  $("photoPreview").hidden = true; $("photoPreview").removeAttribute("src"); $("photoClear").hidden = true; $("photoEmpty").hidden = false;
  $("photoPick").querySelector("span").textContent = t("photoPick"); $("palmPhoto").value = "";
}
$("palmPhoto").onchange = () => {
  const f = $("palmPhoto").files && $("palmPhoto").files[0]; if (!f) return;
  if (!f.type.startsWith("image/")) { $("palmPhoto").value = ""; toast(t("photoBad")); return; }
  if (pendingPhotoURL) URL.revokeObjectURL(pendingPhotoURL);
  pendingPhoto = f; pendingPhotoURL = URL.createObjectURL(f);
  const img = $("photoPreview"); img.src = pendingPhotoURL; img.alt = t("kPhoto"); img.hidden = false;
  $("photoClear").hidden = false; $("photoEmpty").hidden = true; $("photoPick").querySelector("span").textContent = t("photoReplace");
  toast(t("photoAttached"));
};
$("photoClear").onclick = clearPhoto;

/* The optional Teachable Machine model was removed in this dataset-demonstration version:
   no external model loading, no microphone path and no alternative upload path. Legacy scan
   records made with it are still displayed (method "tm") but no new ones can be created. */
try { localStorage.removeItem("hg_model"); } catch (e) {}

/* ---------------- trained model (model/hami_model.json) ---------------- */
const mlReady = () => !!(window.HamiModel && window.HamiModel.model);
const mlId = () => { const m = window.HamiModel && window.HamiModel.model; return m ? (m.evaluation.created || "") + " " + (m.evaluation.dataset_name || "") : null; };
let mlStatus = window.HamiModel ? "loading" : "failed"; // loading | loaded | failed
const pct = v => v == null || !isFinite(v) ? "—" : nf(v * 100, 1) + "%";
function mlEvalText(){
  const m = window.HamiModel && window.HamiModel.model; if (!m) return "";
  const d = m.evaluation.development_holdout || {};
  return t("mlEvalShort", { ba: pct(d.balanced_accuracy), n: nf(d.n, 0) });
}
/* "Model training" section — every number is read from the loaded model file (model/hami_model.json). */
function trainHTML(){
  if (mlStatus === "loading") return `<h3>${esc(t("trT"))}</h3><p class="hint">${esc(t("mlLoading"))}</p>`;
  if (mlStatus !== "loaded") return `<h3>${esc(t("trT"))}</h3><p class="note risk" style="margin:0">${esc(t("mlFailed"))}</p>`;
  const e = window.HamiModel.model.evaluation, d = e.development_holdout || {}, x = e.test_recording_metrics || {}, w = (x.website_results || {})["1"] || {};
  const th = window.HamiModel.model.thresholds || {};
  const li = a => `<ul class="list">${a.map(v => `<li>${esc(v)}</li>`).join("")}</ul>`;
  return `<h3>${esc(t("trT"))} <span class="badge b-sim">${esc(t("expB"))}</span></h3>
  <p style="margin:0 0 6px;font-weight:600">${esc(t("trDone"))}</p>
  <div class="kpis tr2">
   <div class="kpi"><b>${nf(e.training_recordings, 0)}</b><span>${esc(t("trRec"))}</span></div>
   <div class="kpi"><b>${nf(e.training_windows, 0)}</b><span>${esc(t("trWin"))}</span></div>
   <div class="kpi"><b>${nf(d.n, 0)}</b><span>${esc(t("trDev"))}</span></div>
   <div class="kpi"><b>${pct(d.balanced_accuracy)}</b><span>${esc(t("trBA"))}</span></div>
  </div>
  <p class="note info" style="margin:0 0 10px">${esc(t("trBANote"))}</p>
  <h3 style="font-size:15px">${esc(t("trThT"))}</h3>${li([t("trTh1", { v: th.flag }), t("trTh2", { v: th.clear }), t("trTh3")])}
  <h3 style="font-size:15px;margin-top:10px">${esc(t("trExtT"))}</h3>
  <div class="kpis tr4">
   <div class="kpi"><b>${nf(w.n, 0)}</b><span>${esc(t("trExtN"))}</span></div>
   <div class="kpi sus"><b>${nf(w.flagged, 0)}</b><span>${esc(t("trExtF"))}</span></div>
   <div class="kpi inc"><b>${nf(w.inconclusive, 0)}</b><span>${esc(t("trExtI"))}</span></div>
   <div class="kpi none"><b>${nf(w.no_indicators, 0)}</b><span>${esc(t("trExtNo"))}</span></div>
  </div>
  <p class="note" style="margin:0 0 10px">${esc(t("trExtNote"))}</p>
  <details><summary style="cursor:pointer;font-weight:700;min-height:40px">${esc(t("trLimT"))}</summary>${li(t("trLim"))}</details>`;
}

/* ---------------- dashboard ---------------- */
function counts(){ const c = { ok: 0, sus: 0, inc: 0, u: 0 }; palms.forEach(p => c[S(p)]++); return c; }
function renderHome(){
  if (!$("kTotal")) return;
  const c = counts(), scanned = N - c.u;
  $("kTotal").textContent = nf(N, 0); $("kScanned").textContent = nf(scanned, 0); $("kU").textContent = nf(c.u, 0); $("kSus").textContent = nf(c.sus, 0); $("kNone").textContent = nf(c.ok, 0);
  const segs = [["ok", "var(--palm)", "sNone"], ["sus", "var(--risk)", "sSus"], ["inc", "var(--inc)", "sInc"], ["u", "transparent", "sU"]];
  $("pbar").innerHTML = segs.map(([k, col]) => c[k] ? `<i style="width:${c[k] / N * 100}%;background:${col}"></i>` : "").join("");
  $("pbar").setAttribute("aria-label", segs.map(([k, , l]) => `${t(l)}: ${c[k]}`).join(", "));
  $("pleg").innerHTML = segs.map(([k, col, l]) => `<span><i class="sw" style="background:${col};${k === "u" ? "border:1px dashed var(--mut)" : ""}"></i>${esc(t(l))}: <b>${nf(c[k], 0)}</b></span>`).join("");
  $("pnote").textContent = t("pNote", { n: nf(c.inc, 0), p: nf(scanned / N * 100, 0) });
  const recent = hist.slice(0, 5).map(norm);
  $("dRecent").innerHTML = recent.length ? recent.map(h => `<li><span>${esc(t("palm"))} #${h.palm}${isDemo(h) ? ` <span class="badge b-sim">${esc(t("demoTag"))}</span>` : ""} · <span class="hint" style="margin:0">${esc(fmtT(h.t))}</span></span><span class="badge ${badgeCls(h.res === "none" ? "ok" : h.res)}">${esc(stLabel(h.res === "none" ? "ok" : h.res))}</span></li>`).join("") : `<li class="empty">${esc(t("histNone"))}</li>`;
  const ml = mlReady();
  const head = ml ? `<p style="margin:0;font-weight:700">${esc(t("mlLoadedT"))}</p><p class="hint" style="margin:2px 0 0">${esc(mlEvalText())}</p>`
    : mlStatus === "loading" ? `<p style="margin:0;font-weight:700">${esc(t("mlT"))}</p><p class="hint" style="margin:2px 0 0">${esc(t("mlLoading"))}</p>`
    : `<p style="margin:0;font-weight:700">${esc(t("mlFailT"))}</p><p class="note risk" style="margin:6px 0 0">${esc(t("mlFailed") + (fileProto() ? " " + t("mlFileProto") : ""))}</p>`;
  const modeHTML = head + `<details style="margin-top:6px"><summary style="cursor:pointer;font-weight:600;min-height:36px">${esc(t("howAn"))}</summary><p class="hint">${esc(t(ml ? "mlHow" : "methodL"))}</p><dl class="kv" style="font-size:13px">${[[t("modeMethod"), ml ? t("mMl") : t("modeBlocked")], [t("modeModel"), ml ? t("mlLoaded") : t("mlAbsent")], [t("modeValid"), t("modeValidV")]].map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl></details>`;
  $("dMode").innerHTML = modeHTML; if ($("sMode")) $("sMode").innerHTML = modeHTML;
  const tr = trainHTML(); if ($("dTrain")) $("dTrain").innerHTML = tr; if ($("sTrain")) $("sTrain").innerHTML = tr;
  const g = groupedAlerts().slice(0, 3);
  $("dAlerts").innerHTML = g.length ? g.map(a => `<li><span>${esc(fn(farms[a.to]))}</span><span class="hint" style="margin:0">${esc(fmtT(a.last))}</span></li>`).join("") : `<li class="empty">${esc(t("noAlerts"))}</li>`;
  const im = calcImpact();
  $("dImpact").textContent = im.missing.length ? t("off_missing", { m: im.missing.map(FSHORT).join("، ".replace("، ", L === "ar" ? "، " : ", ")) }) : im.v.base === 0 ? t("resZeroBase") : t("resSum", { s: nf(im.v.scen, 0), b: nf(im.v.base, 0), bm: nf(im.bm), sm: nf(im.sm), dm: nf(im.dm), wt: im.waterMissing ? t("wUnknown") : t("wKnown", { dw: nf(im.dw) }) });
}

/* ---------------- farm ---------------- */
const palmSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22V10" stroke="currentColor" stroke-width="2"/><path d="M12 10C8 6 4 7 2 9c4-1 7-1 10 1zm0 0c4-4 8-3 10-1-4-1-7-1-10 1zm0 0c-2-5-5-7-8-6 3 1 6 3 8 6zm0 0c2-5 5-7 8-6-3 1-6 3-8 6z" fill="currentColor"/></svg>';
let farmFilter = "all";
function renderFarm(){
  $("palms").innerHTML = palms.map(p => {
    const k = ST[S(p)], match = farmFilter === "all" || farmFilter === k;
    return `<button type="button" class="palm ${k} ${p.id === sel ? "sel" : ""} ${match ? "" : "dim"}" data-p="${p.id}" aria-pressed="${p.id === sel}" aria-label="${esc(t("palm"))} ${p.id}: ${esc(stLabel(S(p)))}" title="${esc(t("palm"))} #${p.id}: ${esc(stLabel(S(p)))}"><span class="pid">${p.id}</span>${k === "u" ? palmSvg : ICON[k]}</button>`;
  }).join("");
  const c = counts();
  $("fleg").innerHTML = [["ok", "none"], ["sus", "sus"], ["inc", "inc"], ["u", "u"]].map(([s, k]) => `<span><span class="badge ${badgeCls(s)}" style="padding:2px 6px"><span style="width:14px;height:14px;display:inline-grid">${k === "u" ? ICON.u : ICON[k]}</span></span>${esc(stLabel(s))}: <b>${c[s]}</b></span>`).join("");
  renderDetail();
}
$("palms").onclick = e => { const b = e.target.closest("[data-p]"); if (!b) return; sel = +b.dataset.p; renderFarm(); renderPalmSel(); if (matchMedia("(max-width:900px)").matches) $("pDetail").scrollIntoView({ behavior: "smooth", block: "start" }); };
document.querySelectorAll("#filters .chip").forEach(c => c.onclick = () => { farmFilter = c.dataset.f; document.querySelectorAll("#filters .chip").forEach(x => x.setAttribute("aria-pressed", x === c)); renderFarm(); });
async function renderDetail(){
  const p = palms.find(q => q.id === sel), ps = S(p), recs = palmRecs(sel), real = recs.filter(r => !isDemo(r)), last = real[0];
  let h = `<h3>${esc(t("palm"))} #${sel} <span class="badge ${badgeCls(ps)}">${esc(stLabel(ps))}</span></h3>`;
  if (last) h += `<dl class="kv"><dt>${esc(t("lastRes"))}</dt><dd>${esc(resLabel(last.res))}</dd><dt>${esc(t("lastScan"))}</dt><dd>${esc(fmtT(last.t))}</dd><dt>${esc(t("kSrc"))}</dt><dd>${esc(srcLabel(last.src))}</dd><dt>${esc(t("kMethod"))}</dt><dd>${esc(methodLabel(last.method))}</dd><dt>${esc(t("nScans"))}</dt><dd>${real.length}</dd></dl>`;
  else h += `<p class="empty">${esc(t(recs.length ? "demoOnly" : "noScansPalm"))}</p>`;
  if (recs.length) h += `<h3 style="margin-top:14px;font-size:15px">${esc(t("prevT"))}</h3><ul class="clean mini">${recs.slice(0, 10).map(r => `<li><span>${esc(fmtT(r.t))}${isDemo(r) ? ` <span class="badge b-sim">${esc(t("demoTag"))}</span>` : ""}</span><button type="button" class="sec" style="min-height:36px" data-det="${esc(r.id)}"><span class="badge ${badgeCls(r.res === "none" ? "ok" : r.res)}">${esc(stLabel(r.res === "none" ? "ok" : r.res))}</span></button></li>`).join("")}</ul><div id="dPhotos"></div>`;
  if (ps !== "u" && !last) h += `<p class="hint">${esc(t("histNote"))}</p>`;
  h += `<a class="btn pri" href="#scan" id="scanSel" style="margin-top:12px">${esc(t(last || ps !== "u" ? "rescanThis" : "scanThis"))}</a>`;
  $("pDetail").innerHTML = h;
  const ph = recs.filter(r => r.photo);
  if (ph.length) { const urls = (await Promise.all(ph.slice(0, 6).map(r => photoURL(r.id)))).filter(Boolean); if (urls.length && $("dPhotos")) $("dPhotos").innerHTML = `<h3 style="margin-top:14px;font-size:15px">${esc(t("photosT"))}</h3><div class="photos">${urls.map(u => `<img src="${u}" alt="${esc(t("kPhoto"))}">`).join("")}</div>`; }
}
$("pDetail").addEventListener("click", e => { const d = e.target.closest("[data-det]"); if (d) showDetails(d.dataset.det); });

/* ---------------- dialog helpers ---------------- */
function dialog(title, bodyHTML, buttons){
  $("dlgT").textContent = title; $("dlgBody").innerHTML = bodyHTML; $("dlgBtns").innerHTML = "";
  buttons.forEach(([label, cls, fn]) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = label; b.onclick = () => { $("dlg").close(); fn && fn(); }; $("dlgBtns").appendChild(b); });
  $("dlg").showModal();
}
async function showDetails(id){
  const h = hist.find(x => x.id === id); if (!h) return; const r = norm(h);
  const f = r.feats; const kv = [[t("kPalm"), "#" + r.palm], [t("hRes"), resLabel(r.res)], [t("kWhen"), fmtT(r.t)], [t("kSrc"), srcLabel(r.src)], [t("kMethod"), methodLabel(r.method)]];
  const isML = r.method === "ml";
  const meas = f ? [[t("kDur"), nf(f.dur, 2) + " " + t("secU")], [t("kPulses"), nf(f.pulses, 0)], [t("kRate"), nf(f.rate, 2) + " " + t("pps")], [t("kLong"), nf(f.longRuns, 0)], [t("kRms"), nf(f.rms, 4)]] : [];
  if (isML && r.res === "sus") kv.push([t("kWhy"), t("rSusML")]);
  if (!f) kv.push([t("kFeat"), t("notRec")]); else if (!isML) kv.push(...meas);
  if (r.why && r.why.length) kv.push([t("kWhy"), r.why.map(w => T[L].incWhy[w] || w).join(" ")]);
  if (r.tmScores) kv.push([t("kTm"), Object.entries(r.tmScores).map(([k, v]) => `${k}: ${v}`).join(" · ")]);
  if (r.method === "ml" && r.prob != null) kv.push([t("kProb"), nf(r.prob, 2) + " " + t("kProbW", { n: r.windows })]);
  if (r.src === "mic" && r.method === "sig") kv.push([t("kMicNote"), t("micProtoV")]);
  if (r.legacy && r.conf != null) kv.push([t("kLegacy"), r.conf]);
  let img = ""; if (r.photo) { const u = await photoURL(r.id); if (u) img = `<img src="${u}" alt="${esc(t("kPhoto"))}" style="max-width:100%;max-height:260px;border-radius:8px;margin-top:10px">`; }
  dialog(t("scanDet"), `<dl class="kv">${kv.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>${isML && meas.length ? measHTML(meas) : ""}${img}`, [[t("close"), "sec"]]);
}

/* ---------------- regional alert simulation ---------------- */
const farms = [{n:"مزرعة العرض",en:"Demonstration farm",x:300,y:200,me:1},{n:"الحمرة",en:"Hamim",x:250,y:150},{n:"محاضر الغربية",en:"West Mahadir",x:120,y:230},{n:"مزيرعة",en:"Mezaira'a",x:360,y:250},{n:"عرادة",en:"Arada",x:470,y:180},{n:"الخنور",en:"Al Khannour",x:200,y:290},{n:"قطوف",en:"Qatuf",x:420,y:110},{n:"المارية",en:"Al Mariya",x:540,y:280},{n:"طراق",en:"Tarraq",x:90,y:120},{n:"بدع الزقيبة",en:"Bida' Zuqaiba",x:330,y:90}];
let cases = store.get("hg_cases", []); if (!Array.isArray(cases)) cases = [];
let alerts = store.get("hg_alerts", []); if (!Array.isArray(alerts)) alerts = [];
let caseT = store.get("hg_case_t", {});
const KM = 0.02, K = 1.25, OX = 25, OY = 2; // schematic units → km; drawing scale/offset
const fn = f => f ? (L === "ar" ? f.n : f.en) : "?";
function addRegionCase(i){
  if (!cases.includes(i)) cases.push(i); caseT[i] = Date.now(); const f = farms[i];
  farms.forEach((o, j) => { if (j === i) return; const d = Math.hypot(o.x - f.x, o.y - f.y) * KM; if (d <= 2) alerts.unshift({ t: Date.now(), to: j, from: i, d: +d.toFixed(1) }); });
  alerts = alerts.slice(0, 60); store.set("hg_cases", cases); store.set("hg_alerts", alerts); store.set("hg_case_t", caseT); renderRegion(); renderHome();
}
function groupedAlerts(){
  const m = new Map();
  alerts.forEach(a => { if (!farms[a.to]) return; const g = m.get(a.to) || { to: a.to, n: 0, last: 0, items: [] }; g.n++; g.last = Math.max(g.last, a.t || 0); g.items.push(a); m.set(a.to, g); });
  return [...m.values()].sort((a, b) => b.last - a.last);
}
function renderRegion(){
  const dark = document.documentElement.dataset.theme === "dark";
  const ink = dark ? "#ecefe9" : "#253B30", sand = dark ? "#3a3426" : "#e4d6b6", dune = dark ? "#463e2c" : "#d9c79f";
  const X = x => x * K + OX, Y = y => y * K + OY, R = 2 / KM * K;
  let s = `<rect width="800" height="480" fill="${sand}" opacity=".35"/>`;
  s += `<path d="M0 420 C150 380 250 455 380 415 S 620 365 800 400 L800 480 L0 480Z" fill="${dune}" opacity=".6"/><path d="M0 70 C190 30 320 100 480 60 S 680 85 800 50" fill="none" stroke="${dune}" stroke-width="34" opacity=".55"/>`;
  s += `<g font-size="12" fill="${ink}" opacity=".55"><text x="780" y="40" text-anchor="${L === "ar" ? "start" : "end"}">N ↑</text><text x="20" y="465" text-anchor="${L === "ar" ? "end" : "start"}">${esc(L === "ar" ? "خريطة تخطيطية — مواقع توضيحية" : "Schematic map — illustrative positions")}</text></g>`;
  cases.forEach(i => { const f = farms[i]; if (!f) return; s += `<circle cx="${X(f.x)}" cy="${Y(f.y)}" r="${R}" fill="#B75A35" fill-opacity=".08" stroke="#B75A35" stroke-opacity=".6" stroke-dasharray="6 5"/><circle cx="${X(f.x)}" cy="${Y(f.y)}" r="8" fill="none" stroke="#B75A35" stroke-width="2" class="pulse"/>`; });
  farms.forEach((f, i) => { const bad = cases.includes(i);
    s += f.me ? `<rect x="${X(f.x) - 11}" y="${Y(f.y) - 11}" width="22" height="22" rx="4" fill="${bad ? "#B75A35" : "#246342"}" stroke="#C5A059" stroke-width="3"/>` : `<circle cx="${X(f.x)}" cy="${Y(f.y)}" r="${bad ? 11 : 9}" fill="${bad ? "#B75A35" : "#5d8c6f"}" stroke="#fff" stroke-width="2.5"/>`;
    if (bad) s += `<text x="${X(f.x)}" y="${Y(f.y) + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">!</text>`;
    s += `<text x="${X(f.x)}" y="${Y(f.y) + 30}" text-anchor="middle" font-size="14" font-weight="600" fill="${ink}" paint-order="stroke" stroke="${dark ? "#1c2620" : "#fff"}" stroke-width="4">${esc(fn(f))}</text>`; });
  $("map").innerHTML = s; $("map").setAttribute("aria-label", t("regWarn"));
  $("mleg").innerHTML = `<span><i class="sw" style="background:#5d8c6f;border-radius:50%"></i>${esc(t("legFarm"))}</span><span><i class="sw" style="background:#246342;outline:2px solid #C5A059"></i>${esc(t("legMe"))}</span><span><i class="sw" style="background:#B75A35;border-radius:50%"></i>${esc(t("legCase"))}</span><span><i class="sw" style="border:2px dashed #B75A35;border-radius:50%"></i>${esc(t("legRad"))}</span>`;
  const g = groupedAlerts();
  $("alerts").innerHTML = g.length ? g.map(a => `<li><b>${esc(fn(farms[a.to]))}</b> <span class="badge b-sim">${esc(t("simB"))}</span>${a.n > 1 ? ` <span class="badge b-inc">${esc(t("alertCount", { n: a.n }))}</span>` : ""}<br><span class="hint" style="margin:0">${esc(fmtT(a.last))}</span>${a.items.slice(0, 3).map(x => `<div style="margin-top:4px">${esc(t("alertTxt", { f: fn(farms[x.from]), d: nf(x.d, 1) }))}</div>`).join("")}</li>`).join("") : `<li class="empty" style="border:0">${esc(t("noAlerts"))}</li>`;
  $("simOut").disabled = cases.length >= farms.length;
}
$("simOut").onclick = () => { const free = farms.map((_, i) => i).filter(i => !cases.includes(i)); if (free.length) addRegionCase(free[Math.floor(Math.random() * free.length)]); };
$("resetMap").onclick = () => dialog(t("resetQ"), `<p>${esc(t("resetL", { n: cases.length + alerts.length }))}</p>`, [[t("confirm"), "warn", () => { cases = []; alerts = []; caseT = {}; store.set("hg_cases", cases); store.set("hg_alerts", alerts); store.set("hg_case_t", caseT); renderRegion(); renderHome(); }], [t("cancel"), "sec"]]);

/* ---------------- smart ring concept ---------------- */
const sides = ["N", "E", "S", "W"]; let lev = [0, 0, 0, 0], hot = -1;
function ringStep(){
  const wind = $("windT").checked, side = +$("sideSel").value, base = wind ? 0.62 : 0.08;
  lev = lev.map((v, i) => { const target = base + Math.random() * 0.08 + (side === i ? 0.28 + Math.random() * 0.12 : 0) + (side >= 0 && (i === (side + 1) % 4 || i === (side + 3) % 4) ? 0.06 : 0); return v * 0.5 + target * 0.5; });
  $("mics").innerHTML = lev.map((v, i) => `<div class="mic"><span>${esc(t(sides[i]))}</span><div class="meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(Math.min(1, v) * 100)}" aria-label="${esc(t(sides[i]))}"><i style="width:${Math.min(100, v * 100)}%;background:${hot === i ? "var(--risk)" : "var(--palm)"}"></i></div><span class="num">${Math.min(100, Math.round(v * 100))}</span></div>`).join("");
}
$("locBtn").onclick = () => {
  const mn = Math.min(...lev), diff = lev.map(v => v - mn), i = diff.indexOf(Math.max(...diff));
  if (diff[i] > 0.15) { hot = i; $("ringRes").textContent = t("locRes", { s: t(sides[i]) }); }
  else { hot = -1; $("ringRes").textContent = $("windT").checked ? t("locWind") : t("locNone"); }
  drawRing(); ringStep();
};
["windT", "sideSel"].forEach(id => $(id).addEventListener("change", () => { hot = -1; $("ringRes").textContent = ""; drawRing(); }));
setInterval(() => { if ($("v-ring").classList.contains("on") && !document.hidden) ringStep(); }, 500);
function drawRing(){
  const dark = document.documentElement.dataset.theme === "dark", ink = dark ? "#ecefe9" : "#253B30";
  const c = 160, pos = [[c, 52], [268, c], [c, 268], [52, c]];
  let s = `<circle cx="${c}" cy="${c}" r="96" fill="#8a6a43"/><circle cx="${c}" cy="${c}" r="84" fill="#a8845a"/>`;
  for (let k = 0; k < 6; k++) s += `<circle cx="${c}" cy="${c}" r="${76 - k * 12}" fill="none" stroke="#7a5b38" stroke-opacity=".45"/>`;
  s += `<circle cx="${c}" cy="${c}" r="106" fill="none" stroke="#C5A059" stroke-width="12"/>`;
  if (hot >= 0) { const [hx, hy] = pos[hot]; const x = c + (hx - c) * 0.45, y = c + (hy - c) * 0.45; s += `<circle cx="${x}" cy="${y}" r="20" fill="#B75A35" fill-opacity=".45"/>`; }
  pos.forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y}" r="13" fill="${hot === i ? "#B75A35" : "#246342"}" stroke="#fff" stroke-width="3"/><path d="M${x - 3} ${y - 6}h6v7a3 3 0 0 1-6 0z" fill="#fff"/>`; });
  const lp = [[c, 22], [300, c + 5], [c, 308], [20, c + 5]];
  lp.forEach(([x, y], i) => { s += `<text x="${x}" y="${y}" text-anchor="middle" font-size="15" font-weight="700" fill="${ink}">${esc(t(sides[i]))}</text>`; });
  s += `<text x="${c}" y="${c + 5}" text-anchor="middle" font-size="13" fill="#fff" opacity=".9">${esc(L === "ar" ? "الجذع" : "Trunk")}</text>`;
  $("ringTop").innerHTML = s; $("ringTop").setAttribute("aria-label", t("topT") + ". " + t("topL"));
}
function drawSide(){
  const dark = document.documentElement.dataset.theme === "dark", ink = dark ? "#ecefe9" : "#253B30", sub = dark ? "#a9b3ab" : "#5d675f";
  const lab = L === "ar" ? { ring: "حلقة قابلة للتعديل", mic: ["ميكروفونات ملاصقة", "للسطح الخارجي للجذع"], nodrill: "بدون حفر في الجذع", h: ["ارتفاع التركيب:", "يحتاج اختباراً"], ground: "سطح الأرض" }
                         : { ring: "Adjustable ring", mic: ["Microphones resting on", "the outer trunk surface"], nodrill: "No drilling into the trunk", h: ["Mounting height:", "to be tested"], ground: "Ground level" };
  const RX = L === "ar" ? 412 : 238, RA = "start", FA = L === "ar" ? "start" : "end", GA = L === "ar" ? "end" : "start"; // SVG anchors follow text direction
  let s = `<line x1="10" y1="292" x2="410" y2="292" stroke="${sub}" stroke-width="2"/><text x="14" y="286" font-size="11" fill="${sub}" text-anchor="${GA}">${esc(lab.ground)}</text>`;
  s += `<path d="M130 292 L130 52 Q150 42 170 52 L170 292Z" fill="#8a6a43"/>`;
  for (let y = 62; y < 290; y += 16) s += `<path d="M130 ${y} q20 9 40 0" fill="none" stroke="#6e5232" stroke-width="2"/>`;
  s += `<path d="M150 52 C110 22 70 26 40 46 M150 52 C190 22 230 26 260 46 M150 52 C130 12 100 8 80 18 M150 52 C170 12 200 8 220 18" fill="none" stroke="#3f7d55" stroke-width="5" stroke-linecap="round"/>`;
  s += `<rect x="122" y="160" width="56" height="20" rx="5" fill="#C5A059" stroke="${ink}" stroke-width="1.5"/><rect x="172" y="164" width="12" height="12" rx="2" fill="#a88442" stroke="${ink}" stroke-width="1"/>`;
  [136, 150, 164].forEach(x => s += `<circle cx="${x}" cy="170" r="3.5" fill="#246342" stroke="#fff" stroke-width="1"/>`);
  s += `<path d="M104 145 L104 185" stroke="${sub}" stroke-width="1.5" stroke-dasharray="4 3"/><path d="M98 145 h12 M98 185 h12" stroke="${sub}"/>`;
  s += `<text x="92" y="162" font-size="11" fill="${sub}" text-anchor="${FA}">${esc(lab.h[0])}</text><text x="92" y="177" font-size="11" fill="${sub}" text-anchor="${FA}">${esc(lab.h[1])}</text>`;
  s += `<line x1="186" y1="166" x2="232" y2="128" stroke="${ink}"/><text x="${RX}" y="126" font-size="14" font-weight="700" fill="${ink}" text-anchor="${RA}">${esc(lab.ring)}</text>`;
  s += `<line x1="166" y1="174" x2="232" y2="206" stroke="${ink}"/><text x="${RX}" y="210" font-size="12" fill="${ink}" text-anchor="${RA}">${esc(lab.mic[0])}</text><text x="${RX}" y="225" font-size="12" fill="${ink}" text-anchor="${RA}">${esc(lab.mic[1])}</text>`;
  s += `<text x="${RX}" y="252" font-size="12" fill="#B75A35" font-weight="700" text-anchor="${RA}">${esc(lab.nodrill)}</text>`;
  $("sideIllu").innerHTML = s; $("sideIllu").setAttribute("aria-label", t("sideT") + ". " + t("sideL"));
}

/* ---------------- environmental impact: activity + guided scenario ---------------- */
const FIELDS = ["base", "mix", "water", "rounds", "scen"];
const EXAMPLE = { base: { v: "48" }, mix: { mode: "pp", v: "10" }, water: { mode: "pp", v: "9.5" }, rounds: { v: "4" }, scen: { v: "12" }, unk: {} };
let farm = store.get("hg_farm", null);
if (!farm) { // carry over earlier per-palm values if they exist; never invent the others
  const old = store.get("hg_assume2", null) || {}; const o2 = store.get("hg_assume", {}) || {};
  const mix = old.mix ?? o2.pest ?? "", water = old.water ?? o2.water ?? "", rounds = old.rounds ?? o2.rounds ?? "";
  farm = { base: { v: "" }, mix: { mode: "pp", v: String(mix) }, water: { mode: "pp", v: String(water) }, rounds: { v: String(rounds) }, scen: { v: "" }, unk: {} };
}
FIELDS.forEach(f => { farm[f] = farm[f] || { v: "" }; if ((f === "mix" || f === "water") && !farm[f].mode) farm[f].mode = "pp"; }); farm.unk = farm.unk || {};
let scMode = null, wizStep = 0; // null = auto
const hasFigures = () => FIELDS.some(f => (farm[f].v ?? "") !== "" || (farm[f].total ?? "") !== "" || farm.unk[f]);
function saveFarm(){ store.set("hg_farm", farm); }
function num(v, { int = false, min = 0 } = {}){ if (v === "" || v == null) return { v: null, e: "" }; const n = Number(v); if (!isFinite(n)) return { v: null, e: t("e_num") }; if (n < min) return { v: null, e: t("e_neg") }; if (int && !Number.isInteger(n)) return { v: null, e: t("e_int") }; return { v: n, e: "" }; }
function fieldVal(F, f){
  if (F.unk && F.unk[f]) return { v: null, e: "", unk: true };
  const x = F[f] || {};
  if ((f === "mix" || f === "water") && x.mode === "total") {
    const tt = num(x.total), n = num(x.n, { int: true });
    if (tt.e) return tt; if (n.e) return n; if (x.n !== "" && x.n != null && n.v === 0) return { v: null, e: t("e_n") };
    return tt.v != null && n.v ? { v: tt.v / n.v, e: "", derived: true } : { v: null, e: "" };
  }
  return num(x.v, { int: f === "base" || f === "scen" || f === "rounds" });
}
function calcScenario(F){
  const v = {}, err = {}; FIELDS.forEach(f => { const r = fieldVal(F, f); v[f] = r.v; if (r.e) err[f] = r.e; });
  if (v.water != null && v.mix != null && v.water > v.mix + 1e-9) { err.water = t("e_water"); v.water = null; }
  if (v.scen != null && v.base != null && v.scen > v.base) { err.scen = t("e_scen"); v.scen = null; }
  const missing = ["base", "mix", "rounds", "scen"].filter(f => v[f] == null);
  const o = { v, err, missing, waterMissing: v.water == null };
  if (!missing.length) { o.bm = v.base * v.mix * v.rounds; o.sm = v.scen * v.mix * v.rounds; o.dm = o.bm - o.sm; if (!o.waterMissing) { o.bw = v.base * v.water * v.rounds; o.sw = v.scen * v.water * v.rounds; o.dw = o.bw - o.sw; } }
  return o;
}
const FLABEL = f => ({ base: t("q_base"), mix: t("q_mix"), water: t("q_water"), rounds: t("q_rounds"), scen: t("q_scen") }[f]);
const FSHORT = f => L === "ar" ? { base: "نخيل خط الأساس", mix: "المحلول لكل نخلة", water: "الماء لكل نخلة", rounds: "جولات الرش", scen: "نخيل السيناريو" }[f] : { base: "baseline palms", mix: "mixture per palm", water: "water per palm", rounds: "spray rounds", scen: "scenario palms" }[f];
function qHTML(f, P){
  const x = farm[f], unk = !!farm.unk[f], id = P + "_" + f, both = f === "mix" || f === "water";
  const unit = f === "rounds" ? t("roundsU") : (f === "base" || f === "scen") ? t("palmsU") : t("litres");
  const inp = (k, val, lab, step) => `<label class="f" for="${id}_${k}" style="margin-top:6px">${esc(lab)}</label><input type="number" id="${id}_${k}" data-f="${f}" data-k="${k}" value="${esc(val ?? "")}" min="0" step="${step}" inputmode="decimal" ${unk ? "disabled" : ""}>`;
  let h = `<fieldset style="border:0;padding:0;margin:0 0 14px"><legend style="font-weight:700;padding:0">${esc(FLABEL(f))}</legend><p class="hint" style="margin:2px 0 4px">${esc(t("h_" + f))}</p>`;
  if (both) {
    h += `<div class="chips" role="radiogroup" style="margin:6px 0">${[["pp", "perPalm"], ["total", "totalFor"]].map(([m, k]) => `<button type="button" class="chip" role="radio" aria-checked="${x.mode === m}" aria-pressed="${x.mode === m}" data-f="${f}" data-mode="${m}" ${unk ? "disabled" : ""}>${esc(t(k))}</button>`).join("")}</div>`;
    h += x.mode === "total" ? `<div class="g2e" style="gap:8px"><div>${inp("total", x.total, t("litres"), "0.1")}</div><div>${inp("n", x.n, t("palmsN"), "1")}</div></div><p class="hint" id="${id}_calc"></p>` : inp("v", x.v, t("litres") + " / " + t("palm"), "0.1");
  } else h += inp("v", x.v, unit, f === "base" || f === "scen" || f === "rounds" ? "1" : "0.1");
  h += `<label class="toggle" style="min-height:36px;font-weight:500"><input type="checkbox" data-unk="${f}" ${unk ? "checked" : ""}><span>${esc(t("idk"))}</span></label><p class="err" id="${id}_err"></p></fieldset>`;
  return h;
}
function resultHTML(o, example){
  if (o.missing.length) return `<div class="note"><b>${esc(t("missingT"))}</b><ul class="list">${o.missing.map(f => `<li>${esc(FSHORT(f))}${farm.unk[f] && !example ? " — " + esc(t("unknown")) : ""}</li>`).join("")}</ul></div>`;
  if (o.v.base === 0) return `<p class="note">${esc(t("resZeroBase"))}</p>`;
  const L1 = (lab, b, s2, d) => `<div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:6px 0 4px">${[[t("res_base"), b], [t("res_scen"), s2], [t("res_diff"), d]].map(([a, v]) => `<div class="kpi"><b style="font-size:20px">${v == null ? "—" : nf(v)} <small style="font-size:12px;color:var(--mut)">${v == null ? "" : esc(t("perYear"))}</small></b><span>${esc(a)}</span></div>`).join("")}</div>`;
  const barsH = (b, s2) => { const mx = Math.max(b, s2, 1e-9); return `<div class="cmp">${[[t("res_base"), b, "var(--gold)"], [t("res_scen"), s2, "var(--palm)"]].map(([l, v, c]) => `<div class="bar"><span>${esc(l)}</span><div class="track"><i style="width:${v / mx * 100}%;background:${c}"></i></div><span class="num">${nf(v)} L</span></div>`).join("")}</div>`; };
  let h = `<p style="margin:0 0 8px;font-weight:600">${esc(t("resSum", { s: nf(o.v.scen, 0), b: nf(o.v.base, 0), bm: nf(o.bm), sm: nf(o.sm), dm: nf(o.dm), wt: o.waterMissing ? t("wUnknown") : t("wKnown", { dw: nf(o.dw) }) }))}</p>`;
  h += `<h3 style="font-size:15px;margin-top:8px">${esc(t("mixLbl"))}</h3>` + L1(t("mixLbl"), o.bm, o.sm, o.dm) + barsH(o.bm, o.sm);
  h += `<h3 style="font-size:15px;margin-top:12px">${esc(t("waterLbl"))}</h3>` + (o.waterMissing ? `<p class="note">${esc(t("missingT"))} ${esc(FSHORT("water"))}</p>` : L1(t("waterLbl"), o.bw, o.sw, o.dw) + barsH(o.bw, o.sw));
  const fx = `baseline mixture = ${o.v.base} × ${nf(o.v.mix, 3)} L × ${o.v.rounds} = ${nf(o.bm)} L/year\nscenario mixture = ${o.v.scen} × ${nf(o.v.mix, 3)} L × ${o.v.rounds} = ${nf(o.sm)} L/year\ndifference = ${nf(o.bm)} − ${nf(o.sm)} = ${nf(o.dm)} L/year` + (o.waterMissing ? "\nwater: unknown" : `\nbaseline water = ${o.v.base} × ${nf(o.v.water, 3)} L × ${o.v.rounds} = ${nf(o.bw)} L/year\nscenario water = ${o.v.scen} × ${nf(o.v.water, 3)} L × ${o.v.rounds} = ${nf(o.sw)} L/year\ndifference = ${nf(o.dw)} L/year`);
  h += `<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700;min-height:40px">${esc(t("calcT"))}</summary><div class="formula">${esc(fx).replace(/\n/g, "<br>")}</div><p class="hint">${esc(t("calcNote"))}</p><p class="hint">${esc(t("impDisc"))}</p></details>`;
  return h;
}
function renderActivity(){
  const real = hist.map(norm).filter(r => !isDemo(r)), demoN = hist.length - real.length, c = counts();
  $("actKpis").innerHTML = [[t("aUnique"), N - c.u, ""], [t("aFlag"), c.sus, "sus"], [t("aU"), c.u, ""], [t("aScans"), real.length, ""]].map(([l, v, cl]) => `<div class="kpi ${cl}"><b>${nf(v, 0)}</b><span>${esc(l)}</span></div>`).join("") + `<p class="hint" style="grid-column:1/-1;margin:0">${esc(t("aDemo"))}: ${nf(demoN, 0)}</p>`;
  const days = []; const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  for (let i = 13; i >= 0; i--) { const d = new Date(d0); d.setDate(d0.getDate() - i); days.push({ d, n: 0 }); }
  real.forEach(r => { if (!r.t) return; const d = new Date(r.t); d.setHours(0, 0, 0, 0); const k = days.find(x => x.d.getTime() === d.getTime()); if (k) k.n++; });
  const mx = Math.max(1, ...days.map(x => x.n));
  $("actChartBox").innerHTML = real.length ? `<div style="display:flex;align-items:flex-end;gap:3px;height:90px;margin-top:6px;direction:ltr" role="img" aria-label="${esc(t("actChart"))}">${days.map(x => `<div title="${esc(x.d.toLocaleDateString(L === "ar" ? "ar-AE" : "en-GB"))}: ${x.n}" style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%"><div style="height:${x.n / mx * 100}%;min-height:${x.n ? 4 : 1}px;background:${x.n ? "var(--palm)" : "var(--line)"};border-radius:3px 3px 0 0"></div></div>`).join("")}</div><div class="hint" style="display:flex;justify-content:space-between;direction:ltr"><span>${esc(days[0].d.toLocaleDateString(L === "ar" ? "ar-AE" : "en-GB", { day: "numeric", month: "short" }))}</span><span>${esc(days[13].d.toLocaleDateString(L === "ar" ? "ar-AE" : "en-GB", { day: "numeric", month: "short" }))}</span></div>` : `<p class="empty">${esc(t("actNone"))}</p>`;
}
function renderScenario(){
  const mode = scMode || (hasFigures() ? "saved" : "intro");
  let h = "";
  if (mode === "intro") {
    h = `<p style="font-weight:700;margin:0 0 10px">${esc(t("scIntro"))}</p><div class="row"><button type="button" class="pri" data-sc="form">${esc(t("scOwn"))}</button><button type="button" class="sec" data-sc="wizard">${esc(t("scHelp"))}</button><button type="button" class="sec" data-sc="example">${esc(t("scEx"))}</button></div>`;
  } else if (mode === "example") {
    h = `<p class="note risk" style="margin:0 0 10px;font-weight:600">${esc(t("exBanner"))}</p><div id="scRes">${resultHTML(calcScenario(EXAMPLE), true)}</div><dl class="kv" style="margin-top:10px;font-size:13px">${FIELDS.map(f => `<dt>${esc(FSHORT(f))}</dt><dd>${esc(EXAMPLE[f].v)}</dd>`).join("")}</dl><div class="row" style="margin-top:10px"><button type="button" class="sec" data-sc="leave">${esc(t("exLeave"))}</button></div>`;
  } else if (mode === "wizard") {
    const f = FIELDS[wizStep];
    h = `<p class="hint" style="margin:0 0 6px">${wizStep + 1} / ${FIELDS.length}</p><div id="scForm">${qHTML(f, "wz")}</div><div class="row"><button type="button" class="sec" data-sc="back" ${wizStep ? "" : "disabled"}>${esc(t("back"))}</button><button type="button" class="pri" data-sc="next">${esc(t(wizStep === FIELDS.length - 1 ? "done" : "next"))}</button></div><div id="scRes" style="margin-top:14px"></div>`;
  } else { // form or saved: result first, figures editable below
    const open = mode === "form";
    h = `<div id="scRes"></div><details id="scDet" style="margin-top:12px" ${open ? "open" : ""}><summary style="cursor:pointer;font-weight:700;min-height:44px">${esc(t(open ? "scOwn" : "scSaved"))}</summary><div id="scForm" style="margin-top:8px">${FIELDS.map(f => qHTML(f, "fm")).join("")}</div></details><div class="row" style="margin-top:10px"><button type="button" class="sec" data-sc="wizard">${esc(t("scGuide"))}</button><button type="button" class="sec" data-sc="example">${esc(t("scEx"))}</button><button type="button" class="sec" data-sc="clear">${esc(t("scClear"))}</button></div>`;
  }
  $("scBody").innerHTML = h; updateScenario();
}
function updateScenario(){
  const mode = scMode || (hasFigures() ? "saved" : "intro"); if (mode === "intro" || mode === "example") return;
  const o = calcScenario(farm);
  FIELDS.forEach(f => { ["fm", "wz"].forEach(P => { const e = $(P + "_" + f + "_err"); if (e) e.textContent = o.err[f] || ""; const c = $(P + "_" + f + "_calc"); if (c) { const r = fieldVal(farm, f); c.textContent = r.derived && r.v != null ? t("perPalmCalc", { v: nf(r.v, 3) }) : ""; } }); });
  if (mode === "wizard") { $("scRes").innerHTML = ""; return; }
  $("scRes").innerHTML = resultHTML(o, false);
}
$("scBody").addEventListener("input", e => {
  const el = e.target; if (el.dataset.f && el.dataset.k) { farm[el.dataset.f][el.dataset.k] = el.value; saveFarm(); updateScenario(); renderHome(); }
});
$("scBody").addEventListener("change", e => {
  const el = e.target; if (el.dataset.unk) { farm.unk[el.dataset.unk] = el.checked; saveFarm(); const keep = scMode; renderScenario(); scMode = keep; renderHome(); }
});
$("scBody").addEventListener("click", e => {
  const m = e.target.closest("[data-mode]"); if (m) { farm[m.dataset.f].mode = m.dataset.mode; saveFarm(); renderScenario(); return; }
  const b = e.target.closest("[data-sc]"); if (!b) return; const a = b.dataset.sc;
  if (a === "form") { scMode = "form"; } else if (a === "wizard") { scMode = "wizard"; wizStep = 0; } else if (a === "example") { scMode = "example"; }
  else if (a === "leave") { scMode = null; } else if (a === "back") { wizStep = Math.max(0, wizStep - 1); }
  else if (a === "next") { if (wizStep < FIELDS.length - 1) wizStep++; else scMode = null; }
  else if (a === "clear") { return dialog(t("scClearQ"), `<p>${esc(t("scClearL"))}</p>`, [[t("confirm"), "warn", () => { farm = { base: { v: "" }, mix: { mode: "pp", v: "" }, water: { mode: "pp", v: "" }, rounds: { v: "" }, scen: { v: "" }, unk: {} }; saveFarm(); scMode = null; renderScenario(); renderHome(); }], [t("cancel"), "sec"]]); }
  renderScenario(); const first = $("scBody").querySelector("input:not([disabled]),button.pri"); if (first && a !== "leave") first.focus({ preventScroll: false });
});
/* actual recorded use (kept separate from scenarios) */
let records = store.get("hg_records", []); if (!Array.isArray(records)) records = [];
function renderRecords(){
  $("recList").innerHTML = records.length ? records.map((r, i) => `<li><span>${esc(r.date)} · ${nf(r.mix)} L${r.water != null ? ` (${esc(L === "ar" ? "ماء" : "water")} ${nf(r.water)} L)` : ""}${r.palms != null ? ` · ${nf(r.palms, 0)} ${esc(t("palmsU"))}` : ""}</span><button type="button" class="sec" style="min-height:36px" data-rdel="${i}">${esc(t("recDel"))}</button></li>`).join("") : `<li class="empty">${esc(t("recNone"))}</li>`;
  const y = new Date().getFullYear(), ry = records.filter(r => String(r.date).startsWith(String(y)));
  $("recTotal").textContent = ry.length ? t("recTotal", { y, m: nf(ry.reduce((a, r) => a + r.mix, 0)), w: ry.some(r => r.water != null) ? nf(ry.reduce((a, r) => a + (r.water || 0), 0)) : t("unknown") }) : "";
}
$("recForm").onsubmit = e => {
  e.preventDefault(); const d = $("rDate").value, m = num($("rMix").value), w = num($("rWater").value), pl = num($("rPalms").value, { int: true });
  let err = !d ? (L === "ar" ? "اختر التاريخ." : "Choose a date.") : m.v == null ? (m.e || t("e_num")) : w.e || pl.e || (w.v != null && w.v > m.v ? t("e_water") : "");
  $("rErr").textContent = err; if (err) return;
  records.unshift({ date: d, mix: m.v, water: w.v, palms: pl.v }); records.sort((a, b) => String(b.date).localeCompare(String(a.date))); store.set("hg_records", records); $("recForm").reset(); renderRecords();
};
$("recList").addEventListener("click", e => { const b = e.target.closest("[data-rdel]"); if (!b) return; const i = +b.dataset.rdel; dialog(t("recDelQ"), "", [[t("confirm"), "warn", () => { records.splice(i, 1); store.set("hg_records", records); renderRecords(); }], [t("cancel"), "sec"]]); });
function renderImpact(){ renderActivity(); renderScenario(); renderRecords(); }
function calcImpact(){ return calcScenario(farm); }

/* ---------------- history ---------------- */
let hFilter = "all";
function renderHist(){
  const all = hist.map(norm), q = $("hSearch").value.trim().replace(/[^\d]/g, "");
  const cnt = { sus: 0, none: 0, inc: 0 }; all.forEach(r => cnt[r.res]++);
  const uniq = new Set(all.filter(r => !isDemo(r)).map(r => r.palm)).size;
  $("hKpis").innerHTML = [[t("hTotal"), all.length, ""], [t("hUnique"), uniq, ""], [t("sSus"), cnt.sus, "sus"], [t("sNone"), cnt.none, "none"], [t("sInc"), cnt.inc, "inc"]].map(([l, v, c]) => `<div class="kpi ${c}"><b>${nf(v, 0)}</b><span>${esc(l)}</span></div>`).join("");
  const rows = all.filter(r => (hFilter === "all" || r.res === hFilter || (hFilter === "demo" && isDemo(r)) || (hFilter === "real" && !isDemo(r))) && (!q || String(r.palm) === q));
  $("hist").innerHTML = rows.map(r => `<tr><td data-l="${esc(t("hTime"))}">${esc(fmtT(r.t))}</td><td data-l="${esc(t("hPalm"))}"><b>#${r.palm}</b></td><td><span class="badge ${badgeCls(r.res === "none" ? "ok" : r.res)}">${esc(stLabel(r.res === "none" ? "ok" : r.res))}</span>${r.photo ? ' <span title="photo" aria-label="photo">📷</span>' : ""}</td><td data-l="${esc(t("hSrc"))}">${esc(srcLabel(r.src))}</td><td data-l="${esc(t("hMethod"))}">${esc(methodLabel(r.method))}</td><td class="noprint"><button type="button" class="sec" style="min-height:36px" data-det="${esc(r.id)}">${esc(t("details"))}</button></td></tr>`).join("");
  $("histEmpty").textContent = !all.length ? t("histNone") : !rows.length ? t("histNoMatch") : "";
  $("histEmpty").hidden = !!rows.length;
}
$("hSearch").oninput = renderHist;
$("hFilter").onchange = e => { hFilter = e.target.value; renderHist(); };
$("hist").addEventListener("click", e => { const d = e.target.closest("[data-det]"); if (d) showDetails(d.dataset.det); });
$("csvBtn").onclick = () => {
  const head = ["scan_id", "datetime_iso", "palm_id", "result", "audio_source", "analysis_method", "duration_s", "pulses", "pulse_rate_per_s", "long_sounds_discounted", "rms", "peak", "inconclusive_reasons", "model_outputs", "photo_attached", "legacy_score_not_probability"];
  const cell = v => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const lines = [head.join(",")].concat(hist.map(norm).map(r => [r.id, r.t ? new Date(r.t).toISOString() : "", r.palm, { sus: "suspected_indicators", none: "no_indicators_detected", inc: "inconclusive" }[r.res], r.src || "not_recorded", r.method || "not_recorded", r.feats?.dur, r.feats?.pulses, r.feats?.rate, r.feats?.longRuns, r.feats?.rms, r.feats?.peak, (r.why || []).join(" "), r.tmScores ? JSON.stringify(r.tmScores) : "", r.photo ? "yes" : "no", r.legacy ? r.conf : ""].map(cell).join(",")));
  try {
    const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "hami-al-ghars-scan-history.csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast(t("csvDone"));
  } catch (e) { toast(t("csvErr")); }
};
$("printBtn").onclick = () => { const s = $("v-history"); s.classList.add("printing"); try { window.print(); } catch (e) {} setTimeout(() => s.classList.remove("printing"), 500); };

/* ---------------- AWN agricultural assistant ----------------
   Separate from the sound-analysis engine. With no backend configured, it shows
   predefined offline help (clearly labelled, not AI). With a backend, it sends only
   the typed messages, plus an app summary if the user opts in. Never audio or photos. */
const ASK = { endpoint: (window.HAMI_CONFIG && window.HAMI_CONFIG.assistantEndpoint) || "", msgs: [], last: 0, count: 0, busy: false, MAXLEN: 500, MAXQ: 30, GAP: 4000 };
const live = () => !!ASK.endpoint;
function askRenderChrome(){
  $("askState").textContent = live() ? t("askLive") : t("askOff");
  $("askShareRow").hidden = !live();
  $("askInput").placeholder = t("askPh");
  $("askStarters").innerHTML = t("starters").map((q, i) => `<button type="button" class="chip" data-q="${i}">${esc(q)}</button>`).join("");
}
function addMsg(role, text, tag, cls = ""){
  const d = document.createElement("div"); d.className = "msg " + (role === "user" ? "u" : "a") + (cls ? " " + cls : "");
  if (tag) { const tg = document.createElement("span"); tg.className = "tag"; tg.textContent = tag; d.appendChild(tg); }
  d.appendChild(document.createTextNode(text)); $("askLog").appendChild(d); $("askLog").scrollTop = $("askLog").scrollHeight; return d;
}
function appSummary(){
  const c = counts(), real = hist.map(norm).filter(r => !isDemo(r));
  const scanned = palms.filter(p => S(p) !== "u").map(p => `#${p.id}: ${stLabel(S(p))}`);
  const o = calcScenario(farm);
  return [
    `Analysis: fixed-rule prototype sound analysis, accuracy not validated; experimental TreeVibes model loaded: ${mlReady() ? "yes (experimental, not field-validated)" : "no"}.`,
    `Virtual demonstration farm: 48 palms. Unique palms scanned with real recordings: ${N - c.u}; flagged: ${c.sus}; no pattern detected: ${c.ok}; unclear: ${c.inc}; not scanned: ${c.u}. Real scans: ${real.length}. Demo scans (excluded): ${hist.length - real.length}.`,
    `Scanned palms: ${scanned.join(", ") || "none"}.`,
    `Recent real scans: ${real.slice(0, 5).map(r => `#${r.palm} ${new Date(r.t || 0).toISOString().slice(0, 10)} ${r.res}${r.feats ? " rate " + r.feats.rate + "/s" : ""}`).join("; ") || "none"}.`,
    `Hypothetical scenario inputs: baseline palms ${o.v.base ?? "missing"}, mixture L/palm/round ${o.v.mix ?? "missing"}, water L/palm/round ${o.v.water ?? "missing"}, rounds/year ${o.v.rounds ?? "missing"}, scenario palms ${o.v.scen ?? "missing"}.` + (o.missing.length ? ` Missing: ${o.missing.join(", ")}.` : ` Results: baseline mixture ${o.bm} L/yr, scenario ${o.sm} L/yr, difference ${o.dm} L/yr` + (o.waterMissing ? "; water unknown." : `; water baseline ${o.bw}, scenario ${o.sw}, difference ${o.dw} L/yr.`))
  ].join("\n");
}
function offlineAnswer(q, idx){
  const k = idx != null ? ["scan", "result", "impact", "water", "palms", "farm", "pest", "ring"][idx] :
    /smart ring|الحلقة|microphone|الميكروفون/i.test(q) ? "ring" :
    /symptom|signs|weevil|infestation|سوسة|السوسة|أعراض|علامات/i.test(q) ? "pest" :
    /farm summary|how many|ملخص|كم نخلة|عدد النخيل|إحصائيات/i.test(q) ? "farm" :
    /which palms|scanned|already|فحصتها|المفحوصة|النخيل التي/i.test(q) ? "palms" :
    /water|ماء|مياه|don.?t know|لا أعرف/i.test(q) ? "water" :
    /result|mean|نتيجة|تعني|معنى/i.test(q) ? "result" :
    /impact|estimate|set ?up|figures|الأثر|تقدير|إعداد|الأرقام/i.test(q) ? "impact" :
    /scan|record|فحص|أفحص|افحص|تسجيل/i.test(q) ? "scan" : "default";
  if (k === "farm") { const c = counts(); return t("awnFarm", {n:N-c.u,s:c.sus,o:c.ok,i:c.inc,u:c.u}); }
  if (k === "pest") return t("awnPest");
  if (k === "ring") return t("awnRing");
  if (k === "scan") return t("off_scan");
  if (k === "result") { const r = hist.map(norm).filter(x => !isDemo(x))[0]; return t("off_result") + (r ? "\n\n" + t("off_last", { p: r.palm, d: fmtT(r.t), r: resLabel(r.res) }) : ""); }
  if (k === "impact" || k === "water") { const o = calcScenario(farm); const base = k === "water" ? t("off_water") : t("off_impact"); return base + "\n\n" + (o.missing.length ? t("off_missing", { m: o.missing.map(FSHORT).join(L === "ar" ? "، " : ", ") }) : t("off_ready", { s: t("resSum", { s: nf(o.v.scen, 0), b: nf(o.v.base, 0), bm: nf(o.bm), sm: nf(o.sm), dm: nf(o.dm), wt: o.waterMissing ? t("wUnknown") : t("wKnown", { dw: nf(o.dw) }) }) })); }
  if (k === "palms") { const l = palms.filter(p => S(p) !== "u"); return l.length ? t("off_palms", { n: l.length, l: l.map(p => `#${p.id} (${stLabel(S(p))})`).join(L === "ar" ? "، " : ", ") }) : t("off_palmsNone"); }
  return t("off_default");
}
async function ask(q, idx){
  q = (q || "").trim(); if (!q || ASK.busy) return;
  if (q.length > ASK.MAXLEN) return addMsg("a", t("askLong"), "", "err");
  if (ASK.count >= ASK.MAXQ) return addMsg("a", t("askLimit"), "", "err");
  if (Date.now() - ASK.last < ASK.GAP) return addMsg("a", t("askWait"), "", "err");
  ASK.last = Date.now(); ASK.count++; addMsg("user", q);
  if (!live()) { addMsg("a", offlineAnswer(q, idx), t("offTag")); return; }
  ASK.busy = true; $("askSend").disabled = true; const pending = addMsg("a", t("askThinking"), t("aiTag"));
  ASK.msgs.push({ role: "user", content: q });
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 25000);
  try {
    const res = await fetch(ASK.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang: L, messages: ASK.msgs.slice(-10), context: $("askShare").checked ? appSummary() : null }), signal: ctl.signal });
    if (res.status === 429) throw Object.assign(new Error("rate"), { rate: true });
    if (!res.ok) throw new Error("http " + res.status);
    const data = await res.json(); const reply = typeof data.reply === "string" ? data.reply.slice(0, 4000) : "";
    if (!reply) throw new Error("empty");
    pending.remove(); addMsg("a", reply, t("aiTag")); ASK.msgs.push({ role: "assistant", content: reply });
  } catch (e) {
    ASK.msgs.pop(); pending.remove(); addMsg("a", e.rate ? t("askRate") : t("askErr"), "", "err");
  } finally { clearTimeout(to); ASK.busy = false; $("askSend").disabled = false; }
}
function askOpen(open){ $("askPanel").hidden = !open; $("askBtn").setAttribute("aria-expanded", open); if (open) { askRenderChrome(); $("askInput").focus(); } else $("askBtn").focus(); }
$("askBtn").onclick = () => askOpen($("askPanel").hidden);
$("askClose").onclick = () => askOpen(false);
$("askPanel").addEventListener("keydown", e => { if (e.key === "Escape") askOpen(false); });
$("askForm").onsubmit = e => { e.preventDefault(); const v = $("askInput").value; $("askInput").value = ""; ask(v); };
$("askStarters").onclick = e => { const b = e.target.closest("[data-q]"); if (b) ask(b.textContent, +b.dataset.q); };
$("askShare").onchange = e => { if (!e.target.checked) return; e.target.checked = false; dialog(t("askShareQ"), `<p>${esc(t("askShareL"))}</p>`, [[t("confirm"), "pri", () => { $("askShare").checked = true; }], [t("cancel"), "sec"]]); };

/* ---------------- render all / start ---------------- */
function renderAll(){ renderHome(); renderFarm(); renderRegion(); renderHist(); renderImpact(); renderPalmSel(); ringStep(); drawRing(); drawSide(); }
window.addEventListener("storage", e => { if (["hg2_palms", "hg_hist"].includes(e.key)) { palms = store.get("hg2_palms", palms); hist = store.get("hg_hist", hist); renderAll(); } });
document.addEventListener("click", e => { if (e.target.closest("#scanSel")) { renderPalmSel(); } });
applyLang(); route(); drawWave();
if (window.HamiModel) window.HamiModel.load().then(() => { mlStatus = window.HamiModel.state === "loaded" && window.HamiModel.model ? "loaded" : "failed"; renderHome(); applyGates(); }).catch(() => { mlStatus = "failed"; renderHome(); applyGates(); });
else renderHome();
window.HG_TEST = { analyse, synth, calcScenario, counts, norm };
})();

