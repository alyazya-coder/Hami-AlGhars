# Final MVP Upgrade Report — Hami Al-Ghars

Date: 18 December 2026. Scope: upgrade of the existing app for the 19 December final submission.

## 1. Audit of the previous version

The previous app was a single file (`index.html`, ~450 lines; `hami-alghars.html` is an older copy). Findings:

| Area | Finding | Risk |
|---|---|---|
| Scan percentages | "Score 95%" etc. was `1/(1+e^(-1.6×(pulseRate−2)))` — a heuristic transform of a pulse count, not accuracy or probability | Misleading |
| Result labels | "Healthy" / "Suspected infestation" — definitive wording | Misleading |
| Alerts | Every suspected scan automatically added a regional "case" | Simulation looked real |
| Reset | The region "Reset" button also **deleted all scan history and palm statuses** | Data loss |
| History | Capped at 50 records; source and method not always saved | Data loss / ambiguity |
| Model | A saved model URL was **loaded automatically** on start | Unverified model |
| Model on uploads | Teachable Machine was used only for the microphone, not uploaded files | Inconsistent |
| Impact | Counted "healthy" palms as "pesticide saved"; mixed pesticide and mixture | Inaccurate |
| Smart ring | "Spray infected side" button; unexplained random meter values | Unsafe / unclear |
| Photo | Preview only, lost on refresh, not linked to a scan | Limited |
| Text | Several mixed Arabic + English blocks on one screen | Inconsistent |
| Recording | Text said "10–20 seconds" but recording was fixed at 10 s | Inconsistent |

## 2. Files

| File | Status |
|---|---|
| `index.html` | **Modified** (rewritten structure; same features and data) |
| `assets/styles.css` | **New** |
| `assets/i18n.js` | **New** — all Arabic/English text |
| `assets/app.js` | **New** — application logic (existing generator, analyser, farm, region and ring logic carried over) |
| `README.md` | **Modified** |
| `docs/UPGRADE_REPORT.md` | **New** (this file) |
| `docs/screenshots/*.png` | **New** — 10 screenshots of the updated version |
| `hami-alghars.html`, `hami-alghars-v2.zip`, `train_hami.py`, `LICENSE` | Unchanged |

A backup of the previous `index.html` is included as `backup/index.previous.html` in the delivery package (it is also preserved in the Git history).

## 3. Data preservation

- Existing keys are read and kept: `hg2_palms`, `hg_hist`, `hg_cases`, `hg_alerts`, `hg_model`, `hg_lang`, `hg_assume` (copied into `hg_assume2`, original left untouched).
- Old scan records keep all original fields. Missing metadata is shown as **"Not recorded"**; nothing is invented. The old percentage is visible only in the details view as a legacy score.
- History cap raised from 50 to 2,000 records. No feature deletes scan history.

## 4. Testing report

Automated browser tests (Google Chrome, headless, via Playwright) were run against the updated files served locally, with seeded data in the old format. Microphone tests used Chrome's built-in **fake microphone device**; permission denial was simulated.

| Result | Test |
|---|---|
| ✅ Passed | existing history preserved on load (3 legacy records) |
| ✅ Passed | dashboard KPIs from data: scanned=3, sus=1, none=2 |
| ✅ Passed | page #home visible |
| ✅ Passed | page #scan visible |
| ✅ Passed | page #farm visible |
| ✅ Passed | page #region visible |
| ✅ Passed | page #ring visible |
| ✅ Passed | page #impact visible |
| ✅ Passed | page #history visible |
| ✅ Passed | legacy record without metadata shows 'Not recorded' |
| ✅ Passed | no percentages in history table |
| ✅ Passed | switch to English sets lang=en dir=ltr |
| ✅ Passed | language persists after refresh |
| ✅ Passed | English mode shows no Arabic text (except the language-switch button) |
| ✅ Passed | demo larva-like sample → suspected indicators wording |
| ✅ Passed | result shows palm ID, source, method, features |
| ✅ Passed | result has no percentage |
| ✅ Passed | result has limitations + next steps + no auto alert |
| ✅ Passed | palm 10 status updated to suspected |
| ✅ Passed | suspected scan does NOT create a regional alert |
| ✅ Passed | demo wind sample → no indicators wording |
| ✅ Passed | demo bird sample → no indicators wording |
| ✅ Passed | double click during a scan creates only one record |
| ✅ Passed | repeated scans of palm 10 counted once (scanned=6) |
| ✅ Passed | upload WAV with clicks → analysed, source 'Uploaded file' |
| ✅ Passed | upload WAV wind → no indicators |
| ✅ Passed | too-short file handled with message |
| ✅ Passed | non-audio file handled with message |
| ✅ Passed | photo preview shown with remove control |
| ✅ Passed | photo removed |
| ✅ Passed | photo attached to scan record (IndexedDB) |
| ✅ Passed | photo shown in result card |
| ✅ Passed | non-image photo rejected |
| ✅ Passed | recording state + timer visible |
| ✅ Passed | 10 s microphone recording auto-stops and is analysed |
| ✅ Passed | early stop → inconclusive (audio shorter than 3 s) |
| ✅ Passed | farm shows 48 palms with visible IDs 1..48 in order |
| ✅ Passed | filter keeps palm positions/IDs and highlights only suspected |
| ✅ Passed | palm detail panel shows latest result, date, previous scans |
| ✅ Passed | palm detail shows attached photo |
| ✅ Passed | rescan button opens scan page with palm 22 selected |
| ✅ Passed | simulation creates simulated cases |
| ✅ Passed | alerts list labelled as simulation with timestamps |
| ✅ Passed | reset clears only the simulation (history untouched) |
| ✅ Passed | ring: directional source East → simulated localisation East |
| ✅ Passed | ring: wind only → no directional difference |
| ✅ Passed | ring: no spray button present |
| ✅ Passed | impact shows prompt before values entered |
| ✅ Passed | calc: baseline=440, targeted=200, diff=240 (scanned=11, sus=3, inc=2) |
| ✅ Passed | excluding inconclusive changes targeted volume |
| ✅ Passed | water > mixture rejected |
| ✅ Passed | fractional rounds rejected |
| ✅ Passed | negative rejected |
| ✅ Passed | history search by palm 10 → 2 scans |
| ✅ Passed | history filter inconclusive |
| ✅ Passed | CSV export has header + one row per scan |
| ✅ Passed | CSV marks legacy metadata as not_recorded |
| ✅ Passed | history details dialog opens |
| ✅ Passed | dark mode toggles |
| ✅ Passed | dark mode persists after refresh |
| ✅ Passed | scan history persists after refresh |
| ✅ Passed | no console/page errors (main session) |
| ✅ Passed | mobile #home: no horizontal overflow |
| ✅ Passed | mobile #scan: no horizontal overflow |
| ✅ Passed | mobile #farm: no horizontal overflow |
| ✅ Passed | mobile #region: no horizontal overflow |
| ✅ Passed | mobile #ring: no horizontal overflow |
| ✅ Passed | mobile #impact: no horizontal overflow |
| ✅ Passed | mobile #history: no horizontal overflow |
| ✅ Passed | no page errors (mobile) |
| ✅ Passed | microphone permission denied handled |
| ✅ Passed | buttons re-enabled after denial |
| ✅ Passed | saved model URL is not auto-loaded |

**Not tested — needs manual verification by the team:**
- Loading a real Teachable Machine model (none exists) and model inference on mic/uploads.
- A real phone microphone held against a real palm (iPhone Safari and Android Chrome).
- The live GitHub Pages deployment after upload, and Google Fonts loading (blocked in the test environment; fallback fonts were used in screenshots).
- The printed history report on paper.
- Screen reader use (only keyboard focus styles and ARIA labels were added; no screen reader test).

## 5. Deploying

1. A registered team member (e.g. the repository owner) opens the repository on GitHub → **Add file → Upload files**.
2. Upload, keeping the folders: `index.html`, `README.md`, the `assets/` folder (3 files) and the `docs/` folder (report + screenshots).
3. Commit message: `Final MVP upgrade: responsible results, redesigned pages, README`.
4. GitHub Pages is already enabled from `main` / root; wait 1–2 minutes, then open https://alyazya-coder.github.io/Hami-AlGhars/ and hard-refresh (Ctrl/Cmd + Shift + R).
5. Run the manual checks in section 4.

## 6. Remaining issues before submission

- Replace the README placeholders (demo video, presentation, evidence links, any other AI tools used).
- Do the manual checks in section 4, especially recording on a real phone.
- Optional clean-up: `hami-alghars.html` and `hami-alghars-v2.zip` are older copies; remove them only if the team agrees.
- No field validation on real palms (documented as future work).
