/* Hami Al-Ghars | حامي الغرس — application logic
   Plain JavaScript, no build step, GitHub Pages compatible.
   Data is kept in this browser only: localStorage (records) and IndexedDB (photos).
   Existing keys from earlier versions are read and preserved: hg2_palms, hg_hist,
   hg_cases, hg_alerts, hg_assume, hg_model, hg_lang. */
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
const methodLabel = m => m ? t(m === "tm" ? "mTm" : "mSig") : t("notRec");
const palmRecs = id => hist.filter(h => h.palm === id).map(norm);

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
  $("hFilter").innerHTML = [["all", "fAll"], ["sus", "sSus"], ["none", "sNone"], ["inc", "sInc"]].map(([v, k]) => `<option value="${v}">${esc(t(k))}</option>`).join("");
  $("hFilter").value = hFilter;
  setThemeBtn(); setModelUI(); renderAll();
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
function setBusy(b){ busy = b; document.querySelectorAll("#recBtn,[data-s],#file,#mLoad").forEach(el => el.disabled = b); document.querySelector('label[for=file]').style.pointerEvents = b ? "none" : ""; document.querySelector('label[for=file]').style.opacity = b ? .5 : ""; }
function status(msg){ $("status").textContent = msg || ""; }

function renderPalmSel(){
  $("palmSel").innerHTML = palms.map(p => `<option value="${p.id}" ${p.id === sel ? "selected" : ""}>${esc(t("palm"))} #${p.id} — ${esc(stLabel(p.s))}</option>`).join("");
  const r = palmRecs(sel)[0];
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
  const p = palms.find(q => q.id === palmId); p.s = out.res === "none" ? "ok" : out.res;
  save(); lastResult = norm(rec); renderResult(lastResult); renderAll(); renderPalmSel(); toast(t("saved"));
}

async function renderResult(r){
  const head = { sus: [t("rSus"), t("rSusL")], none: [t("rNone"), t("rNoneL")], inc: [t("rInc"), t("rIncL")] }[r.res];
  const f = r.feats;
  const kv = [[t("kPalm"), "#" + r.palm], [t("kSrc"), srcLabel(r.src)], [t("kWhen"), fmtT(r.t)], [t("kMethod"), methodLabel(r.method)]];
  if (f) kv.push([t("kDur"), nf(f.dur, 2) + " " + t("secU")], [t("kPulses"), nf(f.pulses, 0)], [t("kRate"), nf(f.rate, 2) + " " + t("pps")], [t("kLong"), nf(f.longRuns, 0)], [t("kRms"), nf(f.rms, 4)], [t("kPeak"), nf(f.peak, 3)]);
  if (r.why && r.why.length) kv.push([t("kWhy"), r.why.map(w => T[L].incWhy[w] || w).join(" ")]);
  if (r.tmScores) kv.push([t("kTm"), Object.entries(r.tmScores).map(([k, v]) => `${k}: ${v}`).join(" · ")]);
  if (r.legacy && r.conf != null) kv.push([t("kLegacy"), r.conf]);
  let photo = "";
  if (r.photo) { const u = await photoURL(r.id); if (u) photo = `<img src="${u}" alt="${esc(t("kPhoto"))} #${r.palm}" style="max-width:100%;max-height:200px;border-radius:8px;margin-top:10px">`; }
  $("resultBox").innerHTML = `<div class="result ${r.res}"><div class="rh">${ICON[r.res]}<div><b>${esc(head[0])}</b><span>${esc(head[1])}</span></div></div>
   <div class="rb"><dl class="kv">${kv.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>${photo}
   <h3 style="margin-top:14px;font-size:15px">${esc(t("limT"))}</h3><ul class="list">${t("lim").map(x => `<li>${esc(x)}</li>`).join("")}</ul>
   <h3 style="margin-top:12px;font-size:15px">${esc(t("nextT"))}</h3><ul class="list">${t("next").map(x => `<li>${esc(x)}</li>`).join("")}</ul>
   <p class="note" style="margin:12px 0 0">${esc(t("noAlertAuto"))}</p></div></div>`;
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
  if (f.type && !f.type.startsWith("audio/") && !f.type.startsWith("video/")) { status("⚠ " + t("errNotAudio")); return; }
  setBusy(true); const palmId = sel; status(t("analyzing"));
  try {
    let buf; try { buf = await ctx().decodeAudioData(await f.arrayBuffer()); } catch (err) { status("⚠ " + t("errFile")); return; }
    if (buf.duration < 1) { status("⚠ " + t("errShort")); return; }
    const x = buf.getChannelData(0); drawWave(x);
    if (tm) { const o = await tmFromBuffer(buf); await finishScan(palmId, o, "file", "tm", { feats: analyse(x, buf.sampleRate).feats, tmScores: o.scores }); }
    else await finishScan(palmId, analyse(x, buf.sampleRate), "file", "sig");
    status("");
  } finally { setBusy(false); }
};

/* microphone recording: 10 s, timer, early stop, permission handling */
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
  const tmRun = tm ? tmListen() : null;
  const t0 = performance.now(); $("recState").hidden = false; $("stopBtn").hidden = false; status(t("recording"));
  const iv = setInterval(() => { $("recTimer").textContent = Math.min(10, (performance.now() - t0) / 1000).toFixed(1); }, 100);
  const auto = setTimeout(() => recStop && recStop(), 10000);
  recStop = () => { recStop = null; clearTimeout(auto); clearInterval(iv); if (rec.state !== "inactive") rec.stop(); };
  rec.onstop = async () => {
    st.getTracks().forEach(k => k.stop()); $("recState").hidden = true; $("stopBtn").hidden = true; status(t("analyzing"));
    try {
      const tmOut = tmRun ? await tmRun.stop() : null;
      let buf = null; try { buf = await ctx().decodeAudioData(await new Blob(chunks, { type: rec.mimeType }).arrayBuffer()); } catch (e) {}
      const sig = buf ? analyse(buf.getChannelData(0), buf.sampleRate) : null;
      if (buf) drawWave(buf.getChannelData(0));
      if (tmOut) await finishScan(palmId, tmOut, "mic", "tm", { feats: sig ? sig.feats : null, tmScores: tmOut.scores });
      else if (sig) await finishScan(palmId, sig, "mic", "sig");
      else status("⚠ " + t("errFile"));
      if (sig || tmOut) status("");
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

/* ---------------- optional Teachable Machine model ---------------- */
let tm = null, tmLabels = [];
const INF_RE = /infest|larva|weevil|مصاب|يرق/i;
function loadScript(src){ return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.appendChild(s); }); }
function setModelUI(){
  if (tm) { $("mStatus").textContent = t("mOk", { l: tmLabels.join(", ") }) + (tmLabels.some(l => INF_RE.test(l)) ? "" : " " + t("mNoInf")); $("mUnload").hidden = false; }
  else { $("mStatus").textContent = t("mNone") + (store.get("hg_model", "") ? " " + t("mSaved") : ""); $("mUnload").hidden = true; }
  renderHome();
}
$("mUrl").value = store.get("hg_model", "");
$("mLoad").onclick = async () => {
  let url = $("mUrl").value.trim(); if (!url) return; if (!url.endsWith("/")) url += "/";
  $("mStatus").textContent = t("mLoading"); $("mLoad").disabled = true;
  try {
    if (!window.speechCommands) { await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@1.3.1/dist/tf.min.js"); await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow-models/speech-commands@0.4.0/dist/speech-commands.min.js"); }
    const r = speechCommands.create("BROWSER_FFT", undefined, url + "model.json", url + "metadata.json"); await r.ensureModelLoaded();
    tm = r; tmLabels = r.wordLabels(); store.set("hg_model", url);
  } catch (e) { tm = null; tmLabels = []; setModelUI(); $("mStatus").textContent = t("mErr"); $("mLoad").disabled = false; return; }
  $("mLoad").disabled = false; setModelUI();
};
$("mUnload").onclick = () => { tm = null; tmLabels = []; setModelUI(); };
function tmDecide(sums, n){
  if (!n) return { res: "inc", why: ["tmLow"], scores: {} };
  const avg = sums.map(v => v / n), ii = tmLabels.findIndex(l => INF_RE.test(l)), best = avg.indexOf(Math.max(...avg));
  const scores = Object.fromEntries(tmLabels.map((l, i) => [l, +avg[i].toFixed(2)]));
  if (ii < 0) return { res: "inc", why: ["tmNoInf"], scores };
  if (avg[best] < 0.6) return { res: "inc", why: ["tmLow"], scores };
  return { res: best === ii ? "sus" : "none", why: [], scores };
}
function tmListen(){
  const sums = new Array(tmLabels.length).fill(0); let n = 0;
  const started = tm.listen(r => { r.scores.forEach((v, i) => sums[i] += v); n++; }, { probabilityThreshold: 0, overlapFactor: 0.5, invokeCallbackOnNoiseAndUnknown: true }).catch(() => null);
  return { async stop(){ await started; try { await tm.stopListening(); } catch (e) {} return tmDecide(sums, n); } };
}
/* Uploaded file through the same model: the file is played into a MediaStream that the
   model's feature extractor reads exactly like a microphone (real-time, up to 10 s). */
async function tmFromBuffer(buf){
  const a = ctx(); await a.resume(); const dest = a.createMediaStreamDestination(); const src = a.createBufferSource(); src.buffer = buf; src.connect(dest);
  const md = navigator.mediaDevices; const orig = md && md.getUserMedia ? md.getUserMedia.bind(md) : null;
  if (!md) return { res: "inc", why: ["tmLow"], scores: {} };
  md.getUserMedia = async () => dest.stream;
  try { const run = tmListen(); src.start(); await new Promise(ok => setTimeout(ok, Math.min(10, buf.duration) * 1000)); return await run.stop(); }
  finally { try { src.stop(); } catch (e) {} if (orig) md.getUserMedia = orig; }
}

/* ---------------- dashboard ---------------- */
function counts(){ const c = { ok: 0, sus: 0, inc: 0, u: 0 }; palms.forEach(p => c[p.s]++); return c; }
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
  $("dRecent").innerHTML = recent.length ? recent.map(h => `<li><span>${esc(t("palm"))} #${h.palm} · <span class="hint" style="margin:0">${esc(fmtT(h.t))}</span></span><span class="badge ${badgeCls(h.res === "none" ? "ok" : h.res)}">${esc(stLabel(h.res === "none" ? "ok" : h.res))}</span></li>`).join("") : `<li class="empty">${esc(t("histNone"))}</li>`;
  $("dMode").innerHTML = [[t("modeMethod"), tm ? t("modeTm") : t("modeSig")], [t("modeModel"), tm ? t("modeModelOn", { l: tmLabels.join(", ") }) : t("modeNoModel")], [t("modeValid"), t("modeValidV")]].map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("");
  const g = groupedAlerts().slice(0, 3);
  $("dAlerts").innerHTML = g.length ? g.map(a => `<li><span>${esc(fn(farms[a.to]))}</span><span class="hint" style="margin:0">${esc(fmtT(a.last))}</span></li>`).join("") : `<li class="empty">${esc(t("noAlerts"))}</li>`;
  const im = calcImpact();
  $("dImpact").textContent = !im.scanned ? t("impNoScans") : !im.valid ? t("impNoVals") : t("impSum", { s: nf(im.scanned, 0), b: nf(im.baseMix), g: nf(im.tgtMix), d: nf(im.diffMix) });
}

/* ---------------- farm ---------------- */
const palmSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22V10" stroke="currentColor" stroke-width="2"/><path d="M12 10C8 6 4 7 2 9c4-1 7-1 10 1zm0 0c4-4 8-3 10-1-4-1-7-1-10 1zm0 0c-2-5-5-7-8-6 3 1 6 3 8 6zm0 0c2-5 5-7 8-6-3 1-6 3-8 6z" fill="currentColor"/></svg>';
let farmFilter = "all";
function renderFarm(){
  $("palms").innerHTML = palms.map(p => {
    const k = ST[p.s], match = farmFilter === "all" || farmFilter === k;
    return `<button type="button" class="palm ${k} ${p.id === sel ? "sel" : ""} ${match ? "" : "dim"}" data-p="${p.id}" aria-pressed="${p.id === sel}" aria-label="${esc(t("palm"))} ${p.id}: ${esc(stLabel(p.s))}" title="${esc(t("palm"))} #${p.id}: ${esc(stLabel(p.s))}"><span class="pid">${p.id}</span>${k === "u" ? palmSvg : ICON[k]}</button>`;
  }).join("");
  const c = counts();
  $("fleg").innerHTML = [["ok", "none"], ["sus", "sus"], ["inc", "inc"], ["u", "u"]].map(([s, k]) => `<span><span class="badge ${badgeCls(s)}" style="padding:2px 6px"><span style="width:14px;height:14px;display:inline-grid">${k === "u" ? ICON.u : ICON[k]}</span></span>${esc(stLabel(s))}: <b>${c[s]}</b></span>`).join("");
  renderDetail();
}
$("palms").onclick = e => { const b = e.target.closest("[data-p]"); if (!b) return; sel = +b.dataset.p; renderFarm(); renderPalmSel(); if (matchMedia("(max-width:900px)").matches) $("pDetail").scrollIntoView({ behavior: "smooth", block: "start" }); };
document.querySelectorAll("#filters .chip").forEach(c => c.onclick = () => { farmFilter = c.dataset.f; document.querySelectorAll("#filters .chip").forEach(x => x.setAttribute("aria-pressed", x === c)); renderFarm(); });
async function renderDetail(){
  const p = palms.find(q => q.id === sel), recs = palmRecs(sel), last = recs[0];
  let h = `<h3>${esc(t("palm"))} #${sel} <span class="badge ${badgeCls(p.s)}">${esc(stLabel(p.s))}</span></h3>`;
  if (last) {
    h += `<dl class="kv"><dt>${esc(t("lastRes"))}</dt><dd>${esc(resLabel(last.res))}</dd><dt>${esc(t("lastScan"))}</dt><dd>${esc(fmtT(last.t))}</dd><dt>${esc(t("kSrc"))}</dt><dd>${esc(srcLabel(last.src))}</dd><dt>${esc(t("kMethod"))}</dt><dd>${esc(methodLabel(last.method))}</dd><dt>${esc(t("nScans"))}</dt><dd>${recs.length}</dd></dl>`;
    h += `<h3 style="margin-top:14px;font-size:15px">${esc(t("prevT"))}</h3><ul class="clean mini">${recs.slice(0, 10).map(r => `<li><span>${esc(fmtT(r.t))}</span><button type="button" class="sec" style="min-height:36px" data-det="${esc(r.id)}"><span class="badge ${badgeCls(r.res === "none" ? "ok" : r.res)}">${esc(stLabel(r.res === "none" ? "ok" : r.res))}</span></button></li>`).join("")}</ul>`;
    h += `<div id="dPhotos"></div>`;
  } else h += `<p class="empty">${esc(t("noScansPalm"))}</p>`;
  if (p.s !== "u" && !last) h += `<p class="hint">${esc(t("histNote"))}</p>`;
  h += `<a class="btn pri" href="#scan" id="scanSel" style="margin-top:12px">${esc(t(last || p.s !== "u" ? "rescanThis" : "scanThis"))}</a>`;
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
  if (f) kv.push([t("kDur"), nf(f.dur, 2) + " " + t("secU")], [t("kPulses"), nf(f.pulses, 0)], [t("kRate"), nf(f.rate, 2) + " " + t("pps")], [t("kLong"), nf(f.longRuns, 0)], [t("kRms"), nf(f.rms, 4)]);
  else kv.push([t("kFeat"), t("notRec")]);
  if (r.why && r.why.length) kv.push([t("kWhy"), r.why.map(w => T[L].incWhy[w] || w).join(" ")]);
  if (r.tmScores) kv.push([t("kTm"), Object.entries(r.tmScores).map(([k, v]) => `${k}: ${v}`).join(" · ")]);
  if (r.legacy && r.conf != null) kv.push([t("kLegacy"), r.conf]);
  let img = ""; if (r.photo) { const u = await photoURL(r.id); if (u) img = `<img src="${u}" alt="${esc(t("kPhoto"))}" style="max-width:100%;max-height:260px;border-radius:8px;margin-top:10px">`; }
  dialog(t("scanDet"), `<dl class="kv">${kv.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>${img}`, [[t("close"), "sec"]]);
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

/* ---------------- environmental scenario calculator ---------------- */
let A = store.get("hg_assume2", null);
if (!A) { const old = store.get("hg_assume", {}) || {}; A = { mix: old.pest ?? "", water: old.water ?? "", rounds: old.rounds ?? "", inc: true }; }
function readNum(v, int){ if (v === "" || v == null) return { v: null, e: "" }; const n = Number(v); if (!isFinite(n)) return { v: null, e: t("eNum") }; if (n < 0) return { v: null, e: t("eNeg") }; if (int && !Number.isInteger(n)) return { v: null, e: t("eInt") }; return { v: n, e: "" }; }
function calcImpact(){
  const c = counts(), scanned = N - c.u, flagged = c.sus + (A.inc ? c.inc : 0);
  const m = readNum(A.mix), w = readNum(A.water), r = readNum(A.rounds, true);
  let we = w.e; if (!we && w.v != null && m.v != null && w.v > m.v) we = t("eWater");
  const valid = m.v != null && w.v != null && r.v != null && !m.e && !we && !r.e;
  const o = { c, scanned, flagged, valid, err: { mix: m.e, water: we, rounds: r.e } };
  if (valid) { o.baseMix = scanned * m.v * r.v; o.tgtMix = flagged * m.v * r.v; o.diffMix = o.baseMix - o.tgtMix; o.baseW = scanned * w.v * r.v; o.tgtW = flagged * w.v * r.v; o.diffW = o.baseW - o.tgtW; o.m = m.v; o.w = w.v; o.r = r.v; }
  return o;
}
function latestSrcDemoCount(){ let n = 0; palms.forEach(p => { if (p.s === "u") return; const r = palmRecs(p.id)[0]; if (r && r.src === "demo") n++; }); return n; }
function bars(el, base, tgt){
  const mx = Math.max(base, tgt, 1e-9);
  $(el).innerHTML = [[t("barBase"), base, "var(--gold)"], [t("barTarget"), tgt, "var(--palm)"]].map(([l, v, col]) => `<div class="bar"><span>${esc(l)}</span><div class="track"><i style="width:${v / mx * 100}%;background:${col}"></i></div><span class="num">${nf(v)} L</span></div>`).join("");
}
function renderImpact(){
  const o = calcImpact();
  $("eMix").textContent = o.err.mix; $("eWater").textContent = o.err.water; $("eRounds").textContent = o.err.rounds;
  ["aMix", "aWater", "aRounds"].forEach((id, i) => $(id).setAttribute("aria-invalid", !!Object.values(o.err)[i]));
  $("impData").innerHTML = [[t("dScanned"), o.scanned], [t("dFlag"), o.c.sus], [t("dNone"), o.c.ok], [t("dInc"), o.c.inc], [t("dU"), o.c.u], [t("dDemo"), latestSrcDemoCount()]].map(([a, b]) => `<dt>${esc(a)}</dt><dd>${nf(b, 0)}</dd>`).join("");
  const k = (lab, v, u) => `<div class="kpi"><b style="font-size:21px">${v}${u ? ` <small style="font-size:12px;font-weight:600;color:var(--mut)">${esc(u)}</small>` : ""}</b><span>${esc(lab)}</span></div>`;
  if (!o.valid) {
    $("impKpis").innerHTML = k(t("kBase"), "—") + k(t("kTarget"), "—") + k(t("kDiff"), "—"); $("cmpMix").innerHTML = ""; $("cmpWater").innerHTML = "";
    $("impMsg").textContent = t("impNeed");
    $("formula").innerHTML = esc(fx("…", "…", "…", "…"));
    return;
  }
  $("impKpis").innerHTML = k(t("kBase"), nf(o.baseMix), t("lyr")) + k(t("kTarget"), nf(o.tgtMix), t("lyr")) + k(t("kDiff"), nf(o.diffMix), t("lyr"));
  bars("cmpMix", o.baseMix, o.tgtMix); bars("cmpWater", o.baseW, o.tgtW);
  $("impMsg").textContent = o.baseMix > 0 ? t("impPct", { p: nf(o.diffMix / o.baseMix * 100, 0) }) : t("impZero");
  $("formula").innerHTML = esc(fx(o.scanned, o.flagged, o.m, o.r, o.w, o)).replace(/\n/g, "<br>");
}
function fx(s, f, m, r, w, o){
  const e = o || {};
  return `Baseline mixture = unique scanned palms × mixture per palm × rounds = ${s} × ${m} × ${r}${o ? " = " + nf(e.baseMix) + " L" : ""}
Targeted mixture = flagged palms × mixture per palm × rounds = ${f} × ${m} × ${r}${o ? " = " + nf(e.tgtMix) + " L" : ""}
Potential difference = baseline − targeted${o ? " = " + nf(e.diffMix) + " L" : ""}
Water: same formulas with water per palm${o ? ` (${w} L) → ${nf(e.baseW)} L vs ${nf(e.tgtW)} L, difference ${nf(e.diffW)} L` : ""}`;
}
[["aMix", "mix"], ["aWater", "water"], ["aRounds", "rounds"]].forEach(([id, k]) => { $(id).value = A[k] ?? ""; $(id).addEventListener("input", e => { A[k] = e.target.value; store.set("hg_assume2", A); renderImpact(); renderHome(); }); });
$("incTarget").checked = A.inc !== false; $("incTarget").onchange = e => { A.inc = e.target.checked; store.set("hg_assume2", A); renderImpact(); renderHome(); };

/* ---------------- history ---------------- */
let hFilter = "all";
function renderHist(){
  const all = hist.map(norm), q = $("hSearch").value.trim().replace(/[^\d]/g, "");
  const cnt = { sus: 0, none: 0, inc: 0 }; all.forEach(r => cnt[r.res]++);
  const uniq = new Set(all.map(r => r.palm)).size;
  $("hKpis").innerHTML = [[t("hTotal"), all.length, ""], [t("hUnique"), uniq, ""], [t("sSus"), cnt.sus, "sus"], [t("sNone"), cnt.none, "none"], [t("sInc"), cnt.inc, "inc"]].map(([l, v, c]) => `<div class="kpi ${c}"><b>${nf(v, 0)}</b><span>${esc(l)}</span></div>`).join("");
  const rows = all.filter(r => (hFilter === "all" || r.res === hFilter) && (!q || String(r.palm) === q));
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

/* ---------------- render all / start ---------------- */
function renderAll(){ renderHome(); renderFarm(); renderRegion(); renderHist(); renderImpact(); renderPalmSel(); ringStep(); drawRing(); drawSide(); }
window.addEventListener("storage", e => { if (["hg2_palms", "hg_hist"].includes(e.key)) { palms = store.get("hg2_palms", palms); hist = store.get("hg_hist", hist); renderAll(); } });
document.addEventListener("click", e => { if (e.target.closest("#scanSel")) { renderPalmSel(); } });
applyLang(); route(); drawWave();
window.HG_TEST = { analyse, synth, calcImpact, counts, norm };
})();
