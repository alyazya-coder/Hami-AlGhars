# Hami Al-Ghars | حامي الغرس

**Hear the threat. Save the palm. Protect our water and air.**
**اسمع الخطر.. احمِ النخلة ومياهنا وهواءنا**

TATWEER Hackathon 2026 — **Environment Track** · United Arab Emirates University

- **Live MVP:** https://alyazya-coder.github.io/Hami-AlGhars/
- **Repository:** https://github.com/alyazya-coder/Hami-AlGhars
- **Supporting evidence:** https://drive.google.com/drive/folders/1SFgGkeaUUS5R61hX0VWr-Iz7lVT8Sv8d?usp=sharing

> **Development stage:** Hami Al-Ghars is an experimental software prototype. Its acoustic analysis has **not** been validated on real infested or non-infested palms, and its results are **not a diagnosis**. The smart ring and the regional alert network are **simulations** of future concepts.

---

## 1. The local problem

The Red Palm Weevil is a serious pest of date palms. Its larvae feed hidden inside the trunk, so damage is often noticed late. Growers in Liwa and Al Dhafra may therefore rely on repeated preventive spraying, which uses water and exposes soil and groundwater to chemicals.

## 2. Target users

- Date palm growers and farm workers in Liwa and Al Dhafra.
- Agricultural specialists who could use screening records to organise field inspections.

## 3. Proposed solution

A bilingual (Arabic/English) web app that helps growers **organise inspections**:

1. Record the sound of a palm trunk (or upload a recording).
2. Run an **experimental acoustic screening** that looks for short, repeated sound pulses.
3. Keep a per-palm record with optional photographs.
4. Explore **hypothetical** scenarios for targeted spraying versus blanket spraying.

In the future, a non-invasive **smart ring** with four microphones and a **connected regional alert network** could build on this — both are presented only as simulations.

## 4. Screenshots (current version)

| Dashboard | Palm scan result |
|---|---|
| ![Dashboard](docs/screenshots/dashboard-en.png) | ![Scan result](docs/screenshots/scan-result-en.png) |
| **Virtual farm (Arabic)** | **Regional alert simulation (Arabic)** |
| ![Farm](docs/screenshots/farm-ar.png) | ![Regional alerts](docs/screenshots/regional-alerts-ar.png) |
| **Smart ring concept** | **History** |
| ![Smart ring](docs/screenshots/smart-ring-illustrations-en.png) | ![History](docs/screenshots/history-en.png) |

Mobile: ![Mobile scan](docs/screenshots/mobile-scan-ar.png)

*Screenshots were taken in a test browser using the app's synthetic demo samples. Fonts may differ slightly from the live site.*

## 5. Implemented features

| Page | What works | Status |
|---|---|---|
| **Dashboard** | Totals, unique palms scanned / not scanned, suspected / no indicators, progress bar, recent scans, simulated alerts, impact summary, current analysis mode, Start Palm Scan button. All values computed from saved data. | Working |
| **Palm scan** | Palm selection; microphone recording (10 s) analysed by the **prototype sound analysis only** (experimental, not the trained model) and upload of original 8,000 Hz WAV recordings scored by the trained model; waveform; three **synthetic** demo samples; optional photo with preview / replace / remove; result card; permission and file errors handled; duplicate scans prevented. | Working (analysis is experimental) |
| **Advanced settings** | Removed in this dataset-demonstration version (the optional Teachable Machine model loader, its microphone path and its alternative upload path no longer exist). Older scan records made with it are still shown in history. |
| **Farm** | Virtual 48-palm demonstration farm with visible IDs, status colours + icons, legend, filters, details panel (latest result, last scan, previous scans, photos), scan/rescan button. | Working |
| **Regional alerts** | Schematic map, legend, simulated suspected cases, grouped simulated alerts with timestamps, simulation-only reset, future workflow. | **Simulation** |
| **Smart ring** | Side-view and top-down SVG illustrations, N/E/S/W microphones, simulated relative signal levels, wind and directional-source controls, "Simulate suspected sound-source localisation". | **Simulation of a future concept** |
| **Environmental impact** | Hypothetical baseline vs targeted scenario from user inputs and unique scanned palms, validation, comparison bars, formulas. | Working (hypothetical) |
| **History** | Search by palm ID, filter by result, source and method per scan, details dialog with photo, summary stats, CSV export, print layout. | Working |
| **General** | Arabic RTL / English LTR, language and theme (light default / dark) remembered, responsive layout, keyboard focus styles. | Working |

## 6. Technical architecture

- Static site, **no build step, no backend, no paid services** — runs on GitHub Pages.
- `index.html` — page structure.
- `assets/styles.css` — design system (palm green `#246342`, gold `#C5A059`, sand `#F5F2E9`, dark green `#253B30`, risk `#B75A35`).
- `assets/i18n.js` — all Arabic and English interface text.
- `assets/app.js` — application logic.
- **Storage (this browser only):** `localStorage` for palms, scan history, simulation and calculator values; `IndexedDB` for reduced-size copies of attached photos. Nothing is uploaded.
- No external model libraries are loaded (the Teachable Machine option and its TensorFlow.js / `speech-commands` scripts were removed).
- `train_hami.py` — offline script to train/test a classifier on labelled WAV recordings, splitting by recording.

## 7. The acoustic analysis currently implemented

The default method is a **rule-based signal analysis** (no machine learning):

1. Apply a second-difference (high-pass) filter to emphasise short clicks.
2. Split the audio into 2 ms frames and compute each frame's energy.
3. Count pulses where frame energy rises above **25× the median** frame energy (at least 10 ms apart).
4. Discount long continuous sounds (e.g. bird song): every run above the threshold longer than 80 ms removes 8 counted pulses.
5. Report the **pulse rate** (pulses per second), plus duration, RMS level and peak.

Result rules (thresholds **set by hand on synthetic samples**, not calibrated on real palms):

| Condition | Result shown |
|---|---|
| Duration < 3 s, very low level, or clipping | Inconclusive result |
| Pulse rate ≥ 2.5 pulses/s | Suspected acoustic indicators — field inspection recommended |
| Pulse rate < 1.0 pulses/s | No suspected indicators detected in this experimental scan |
| In between | Inconclusive result |

**About earlier percentages:** previous versions showed values such as 95%, 96% or 100%. These came from a logistic function of the pulse rate, `1 / (1 + e^(−1.6 × (rate − 2)))`. They were **not** an accuracy, a disease probability or a validated confidence, so they have been **removed** from the interface. For older saved scans, the value is kept only in the details view, labelled "Legacy score (earlier version's calculation, not a probability)".

**Limitations:** not validated on real palms; wind, other insects and nearby sounds can cause wrong results; phone microphones are less sensitive than contact sensors; the synthetic demo samples are computer-generated.

### 7b. Experimental trained model (TreeVibes audio)

When `model/hami_model.json` loads successfully, uploaded original 8,000 Hz WAV files are scored by an **experimental logistic-regression model**; microphone recordings always use the rule-based prototype analysis above. The page shows **“Trained model loaded · experimental”** only after a successful load; if loading fails it shows an error and **WAV analysis is blocked**, while prototype microphone analysis stays available.

- Training completed using real labeled TreeVibes audio: **1,943** training recordings, **38,770** one-second training windows.
- **505** separate development evaluation recordings: **71.8% balanced accuracy** at a 0.5 cutoff. Balanced accuracy is an evaluation metric over a set of recordings, **not** confidence that a particular tree is infested.
- **Flagged-result wording:** when the trained model flags a recording, the result says: “The experimental model flagged this recording as having patterns associated with infestation-related audio. This does not confirm infestation.” (Arabic equivalent provided). Pulse count, pulse rate and sound level appear underneath as **descriptive measurements** from the separate prototype analysis; they are not the model's inputs or the reason for its decision.
- Website thresholds (unchanged): score ≥ 0.7 → suspected indicators; score ≤ 0.3 → no indicators; otherwise inconclusive. Scores are uncalibrated.
- Separate positive-only test: **1,644** recordings → **769** flagged, **820** inconclusive, **55** no indicators. This set has no negative recordings, so it cannot measure false alarms.
- The labels describe infestation-related audio; they do **not** establish tree health or identify Red Palm Weevil specifically. All source audio is 8 kHz; phone microphones are untested.
- Uncompressed WAV uploads are read by a native decoder at their original sample rate, then resampled with the model's own deterministic resampler (`hami-polyphase-hamming-v1`).
- **Scan restrictions while the trained model is active:**
  - Only uncompressed WAV files whose **original sample rate is 8,000 Hz** are accepted. The rate is checked on the decoded file *before* any resampling. Other rates, compressed formats (MP3/OGG/M4A…) and non-WAV files are rejected with a message, and nothing is converted automatically.
  - **Microphone (experimental, prototype analysis):** recordings (up to 10 s) are analysed only by the rule-based prototype sound analysis and labelled "prototype sound analysis — not the trained AI model". The trained model is **not** applied to microphone audio: in checks, a real clean 8 kHz recording converted to phone rate and back scored 0.45–0.99 instead of 0.08, so the model is unreliable on phone audio without retraining. Uploaded files must be original 8,000 Hz WAV and are scored by the trained model.
  - If the model **fails to load**, WAV uploads are **blocked** (error shown); uploads never fall back to the rule-based analysis. Microphone recording (prototype analysis) is independent of the trained model and stays available. While the model is still loading, scanning is unavailable.
  - The synthetic demo samples (labelled demo, excluded from farm statistics) are unchanged. The optional Teachable Machine option was **removed** (no model loading, no microphone path, no alternative upload path), so no path bypasses these restrictions.
- Full training details, data handling and reproduction steps: [`ml/README.md`](ml/README.md); metrics in `results/metrics.json`.

## 8. Simulation limitations

- **Regional alerts:** schematic map with illustrative positions; cases and alerts are generated by the simulation; **no notifications are sent**. The **2 km radius is a demonstration assumption**, not a validated pest-spread distance. Scans never create alerts automatically.
- **Smart ring:** no physical device exists. Microphone values are **simulated relative signal levels** (0–100, arbitrary units). Wind-noise reduction and larval localisation have **not** been demonstrated. Placement height, microphone specification, acoustic coupling, weather resistance, wind-noise reduction, detection performance and localisation reliability all require future testing. No pesticide instructions are given.

## 9. Environmental calculation methodology

Inputs (entered by the user, no default values):
- total spray **mixture** volume per palm per application (L) — water + diluted pesticide, **not** pure/concentrated pesticide;
- water volume within that mixture (L) — must not exceed the mixture volume;
- spray rounds per year (whole number).

Using **unique scanned palms** only (unscanned palms are excluded, never counted as healthy):

```
Baseline mixture  = unique scanned palms × mixture per palm × rounds
Targeted mixture  = flagged palms × mixture per palm × rounds
Potential difference = baseline − targeted
(The same formulas are applied to water.)
```

"Flagged" = palms whose latest result shows suspected indicators; inconclusive palms are included by default (user can switch this off). Mixture and water differences are **not added together** (water is part of the mixture). No percentage is shown when the baseline is zero.

> These are hypothetical scenario estimates, not measured savings or agricultural treatment recommendations.

## 10. Real user testing and improvements

Two users from UAE University tested the prototype:

- **Tester 1** — Horticulture student · 13 Dec 2026 · MacBook, Google Chrome.
  Feedback: bilingual interface was straightforward; farm colours helped distinguish statuses; scan history was useful; scan percentages needed clarification; environmental savings needed clearer explanations; smart ring microphone indicators needed clarification; a camera/photo feature would help document palm conditions; field testing on real palms is necessary before trusting detection results.
- **Tester 2** — Assistant Professor researching date palms · 14 Dec 2026 · laptop.
  Feedback: the application pages worked; smart ring placement needed clearer explanation; pesticide calculations needed clarification; real-palm field testing was recommended.

| Feedback | Change made in this version | Verified |
|---|---|---|
| Percentages unclear | Percentages removed; measured features and the method shown; responsible result wording | Yes (browser tests) |
| Savings / pesticide calculations unclear | Scenario calculator rebuilt: mixture vs water vs concentrate, unique scanned palms, validation, formulas, disclaimer | Yes (browser tests) |
| Ring microphone indicators unclear | Values labelled as simulated relative levels with explanation | Yes |
| Ring placement unclear | Side-view and top-down illustrations, N/E/S/W labels, future-testing list | Yes |
| Photo feature requested | Photo attach (earlier version) improved: preview, replace, remove, saved with the scan, shown in farm and history | Yes (browser tests) |

User testing: Our working MVP was tested by two users with agricultural backgrounds and improved based on their feedback. Scientific field validation is the next development stage.


## 11. Future development and Expansion

- Collect labelled recordings from real date palms (with growers' consent and specialist confirmation).
- Train and independently evaluate an acoustic classification model on held-out recordings.
- Validate against confirmed infested and non-infested cases.
- Build a physical smart ring prototype and test placement, coupling and wind noise.
- Run field trials with growers and agricultural specialists.
- Design a connected regional alert network with specialist verification.

## 12. Setup and usage

- **Online:** open the live MVP link.
- **Locally:** download the repository and run `python3 -m http.server 8000` in its folder, then open `http://localhost:8000`. Microphone recording needs `https` or `localhost`. Do not open `index.html` directly as a file: browsers block loading the model from `file://`, and the page will show an error and block scanning.
- **Use:** Palm scan → select a palm → record with the microphone (prototype analysis, phone against the trunk somewhere quiet) or upload an original WAV file recorded at 8,000 Hz (for example a TreeVibes dataset recording), or try a synthetic demo sample → optionally attach a photo → read the experimental result. Review palms on the Farm page and all scans on the History page.
- **Data:** stays in your browser. Clearing browser data removes it.

## 13. AI tools used

- **Claude:** Assisted with writing and improving the application code.
- **ChatGPT:** Assisted with project planning and improvement suggestions.
- **Framai (Seedance):** Assisted with generating visual content for the project video.

No trained AI model is currently part of the app.

## Changes since Milestone 3

- Improved acoustic screening and result interpretation.
- Separated demonstration scans from actual farm statistics.
- Enhanced environmental impact calculations and resource tracking.
- Developed a machine learning training pipeline and model integration framework.
- Added bilingual interactive assistance through Ask Hami, currently operating in offline mode.
- Secured preliminary research collaboration with a UAEU date palm research centre, with potential access to over 200 date palm offshoots for future trials.

**Preliminary audio testing:** Tested the acoustic screening functionality using TreeVibes research recordings to support future model development and evaluation.

## 14. Team

- Latifa Al Mazrouei
- Alyazya Mohammed Almazrouei
- Afra Ahmed Matar Almemari
- Shamma Yaqooub Alblooshi
- Laila Almazrouei

United Arab Emirates University · TATWEER Hackathon 2026 · Environment Track

## License

MIT — see [LICENSE](LICENSE).
