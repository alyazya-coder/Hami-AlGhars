# Hami Al-Ghars | حامي الغرس

**Hear the threat. Save the palm. Protect our water and air.**

AI-powered early detection of the Red Palm Weevil to protect Al Dhafra's date palms, water, soil, and air. Developed for TATWEER Hackathon 2026 (Track 1: Environment).

Date palm farmers in Liwa usually discover Red Palm Weevil infestations only when a palm is badly damaged, so whole farms are sprayed again and again. Hami Al-Ghars lets a farmer record a palm trunk for 10 seconds and get a result, so only suspected palms are treated, reducing pesticide reaching groundwater, soil and air, and saving spraying water.

## Run it

No build step. The app is one file: `app/index.html`.

- **Locally:** open `hami-alghars.html` in Chrome or Safari. For microphone access, serve it over http(s), e.g. `python3 -m http.server` in the `app` folder, then open `http://localhost:8000`.
- **Public URL (GitHub Pages):** Settings → Pages → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → Save. The app is then at `https://<user>.github.io/Hami-AlGhars/app/`.
- **Connect the AI model:** on the Scan page, paste the Teachable Machine audio model URL (`https://teachablemachine.withgoogle.com/models/XXXX/`) and press Load. Name the infested class so it contains "Infested" (or "larva"/"weevil").

## Features

| Feature | Status |
|---|---|
| Dashboard: palm status, recent scans, alerts, impact | Working |
| Palm scan: 10 s recording with the trained Teachable Machine model | Working once a model URL is loaded (needs https + mic permission) |
| Palm scan without a model: recording/upload + waveform, analysed by a signal pulse detector | Working, **prototype**: not a trained model |
| Demo sounds (larvae + wind, wind, birds) | **Generated** sounds for demonstration, not real recordings |
| Farm map: 48 palms, healthy / suspected / not scanned, tap to scan | Working (palm layout is illustrative) |
| Scan history (saved in the browser) | Working |
| Environmental impact: sprays avoided, pesticide and water saved, from farmer-entered values with the formula shown | Working; values are estimates from user inputs |
| Al Dhafra regional alert map (farms within 2 km) | **Simulation**; farm positions illustrative |
| Smart ring digital twin (4 microphones, wind cancellation, side localisation, approved targeted spray) | **Simulation** of the future hardware |
| Arabic / English with RTL | Working |

## AI model training

`model/train_hami.py` trains and tests a classifier on real WAV recordings (`data/infested/`, `data/healthy/`). It splits by recording, so test clips never come from a recording used for training, and writes `results.json` with accuracy and the number of held-out clips. Only numbers from this test (or from Teachable Machine's held-out testing) are reported.

## Limitations

- No accuracy is reported yet: it will be added after training on real recordings.
- A phone microphone is less sensitive than dedicated contact sensors; results are a screening aid, not a diagnosis.
- Data is stored only in the user's browser (localStorage).
- The smart ring and regional network are simulations; no hardware is built during the hackathon.
- Planned: migrate the UI to React + TypeScript + Tailwind with a build pipeline (this version uses plain HTML/CSS/JS so it runs with no build step).

## AI tools used

- **Claude (Anthropic):** app prototype code, training script, research support and text drafting, reviewed by the team.
- **Google Teachable Machine:** training the audio classification model.

## Team

Latifah Al Mazrouei (lead) · Alyazya Mohammed Almazrouei · Afra Ahmed Matar Almemari · Shamma Yaqooub Alblooshi · Laila Almazrouei

## License

MIT
