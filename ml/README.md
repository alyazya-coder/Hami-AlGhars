# Hami Al-Ghars — experimental browser-compatible model

Prepared 22 December 2026 using the uploaded clean.zip, infested.zip, test.zip
and TreeVibes.xlsx. No GitHub commits, pull requests or live-site changes were made.
This package is for development and evaluation, not a validated field detector.

## What is included

- model/hami_model.json: fitted logistic-regression model, scaler parameters and evaluation metadata.
- assets/model.js: matching 15-feature inference and deterministic resampling; native PCM WAV decoder.
- assets/app.js: repository application with a small upload-path change to use the native WAV decoder.
- ml/: reproducible audit, extraction, training, prediction and functional checks.
- results/: metrics, recording-level predictions, manifest, exclusions, features and verification reports.
- requirements.txt: exact Python library versions. Tested with Python 3.12.16 and Node.js.

The original WAV recordings and spreadsheet are not included. The trained JSON
contains no audio. Inference uses the mean of one-second window scores for each
recording. Scores are uncalibrated; they are not the probability that a palm is infested.

## Results and limits

| Evaluation | Recordings | Result |
| --- | ---: | --- |
| Two-class development holdout | 505: 359 negative, 146 positive | 68.5% ordinary accuracy; 71.8% balanced accuracy at score 0.5 |
| Supplied external test | 1,644 positive only | 83.5% positive recall at score 0.5; overall accuracy, specificity, balanced accuracy and ROC AUC cannot be established |

At score 0.5 the development confusion matrix is:

| Actual / predicted | Negative | Positive |
| --- | ---: | ---: |
| Negative | 230 | 129 |
| Positive | 30 | 116 |

This means 35.9% of negative development recordings were incorrectly predicted
positive. The external test contains no negatives and cannot measure false alarms.
An always-positive model would have 100% positive recall, so the 83.5% figure must
not be advertised as overall accuracy. The always-negative development baseline
has 71.1% ordinary accuracy and 50% balanced accuracy; class imbalance makes
ordinary accuracy alone misleading.

The website uses two thresholds, fixed before evaluation: flag at >=0.7,
no indicators at <=0.3, inconclusive in between. These differ from the 0.5
binary benchmark above. Actual website-style results are:

| Set and true label | Flagged | Inconclusive | No indicators |
| --- | ---: | ---: | ---: |
| Development negative (359) | 87 | 146 | 126 |
| Development positive (146) | 83 | 55 | 8 |
| External positive (1,644) | 769 | 820 | 55 |

Only 46.8% of external positives are flagged at the website's 0.7 threshold;
49.9% are inconclusive and 3.3% receive no-indicators results. Inconclusive is
not counted as a successful detection. Group-specific performance varies
substantially: see results/metrics.json. Two large test folders contribute 1,506
of the 1,644 recordings, so recordings are not independent observations.

The development groups were already examined in the earlier baseline. They are
therefore a development benchmark, not an untouched final test. The earlier
baseline used 490 holdout recordings; this run has 505 because deduplication now
prioritizes held-out recordings over training copies. These results are not a
strict same-recording comparison to the earlier model.

## Label interpretation

Archive training classes match the spreadsheet AUDIO column. External folder
labels come from that column, not from CONFIRMATION or VISUAL. All numbered test
folders (26 through 34) have AUDIO=1. Fifteen WAVs in difficult_cases have no
corresponding folder label and were excluded; the sixteenth file in that folder
is a PKF file. CONFIRMATION was not interpreted as a separate audio class.

The labels describe infestation-related audio, not tree health. In particular,
folder_35 is described as negative recordings from infested trees. The workbook
also describes healthy orange, fig and apricot sources. This evaluation does not
validate palm-specific or Red Palm Weevil-specific diagnosis.

folder_15 remains a holdout as its text note requests; that note says not every
recording shows infestation. One-second windows inherit folder-level labels,
so some positive-labeled windows may contain no audible infestation.

## Data handling and training

- 4,154 WAV entries inspected across three archives; no WAV read errors.
- 4,092 retained: 1,943 training, 505 development holdout, 1,644 external test.
- 62 excluded: 15 unlabeled, 45 duplicate hashes/recording names, and 2 conflicting-label entries.
- 800 OGG files were not used; possible alternate-format copies were not mixed into training.
- Duplicate checks use decoded mono audio hashes and exact recording stems.
  Name matches are treated conservatively as possible duplicates, even if bytes differ.
  Conflicting labels are excluded. External test takes priority over development
  holdout, which takes priority over training, for same-label duplicates.
- Retained source folders and exact audio hashes are disjoint across all splits.
  Folder IDs are proxies for source independence, not verified tree IDs;
  near-duplicate audio and recordings from the same physical tree are not ruled out.
- The frozen development folders are 12, 15, 25, 35, 4 and 5. Other supplied
  training folders remain training-only. External test is never used for fitting.
- Training uses 38,770 complete one-second windows; final partial seconds are dropped.
- Four-fold source-group cross-validation on training folders selects C from
  0.01, 0.1, 1, 10. C=0.1 won with 75.4% mean group-balanced validation accuracy.
  Selection uses recording-level average scores and equal weighting of source
  groups within each class. No test scores were used to tune C or thresholds.
- Training weights balance classes, source groups, recordings and window counts.
  StandardScaler is also fitted using those training weights.
- Fifteen features match the JavaScript module: total spectral power, nine
  relative spectral bands, pulse onset count, pulse occupancy, crest, kurtosis,
  and log RMS. The export includes logistic coefficients, intercept, means and scales.
- All supplied retained WAVs are 8 kHz. Resampling to 16 kHz adds no information
  above 4 kHz. Performance on phone microphones and other sensors is untested.

## Use locally

First keep the existing website unchanged. This model remains experimental.
For a development copy of the repository, replace these three files together:

1. assets/model.js
2. assets/app.js
3. model/hami_model.json

The app snapshot is based on the repository version reviewed for this run; review
its small upload change against newer app.js edits before replacing a newer file.
Do not install the JSON alone with the old inference script: the resampling
contract has changed. The existing HTML already loads model.js. When installed
in a development copy, the model loads automatically, so use a disposable browser
profile to avoid mixing experimental scans into existing records.

In the repository copy, serve with `python3 -m http.server 8000` and open localhost:8000.
This package contains replacement files, not a complete standalone website.
For supported uncompressed WAV uploads, the native decoder preserves original
sample rate and mono conversion. Other file formats fall back to browser decoding;
those paths and microphone capture have not been evaluated with real recordings.

Predict a WAV offline from this package directory:

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python ml/predict.py /path/to/recording.wav
```

## Reproduce and check

Put clean.zip, infested.zip, test.zip and TreeVibes.xlsx in one input directory:

```bash
python ml/test_parity.py
python ml/audit_extract.py --data-dir /path/to/inputs --out results
python ml/train_model.py
python ml/test_integration.py --data-dir /path/to/inputs
```

`test_parity.py` requires Node.js. It tests Python/JavaScript resampling and
feature agreement at 8, 16, 44.1 and 48 kHz, plus silence. Synthetic signals are
used only for functional tests, never for training. `test_integration.py` tests
six real WAV recordings plus common stereo WAV encodings, matches saved scores,
executes the actual upload handler with UI mocks, and verifies invalid models
clear any previously loaded model. Both checks passed. JavaScript syntax checks
also passed. Full browser rendering and real microphone capture were not tested;
a runnable browser was unavailable in this environment.

## Next validation step

Obtain genuinely separate negative audio recordings, with source/tree identity
and reliable audio labels, to measure false alarms on an external test set. For
claims about palms or Red Palm Weevil, collect confirmed target-domain cases
using the intended sensor. Freeze a candidate model before evaluating new data.
Do not change thresholds to improve this already-observed test score and call
it a new independent test.

## Source attribution

Adapted from https://github.com/alyazya-coder/Hami-AlGhars under its MIT license.
Original model.js blob: 6081541699eb1d447f7550503b78ce92c610e858.
Original app.js blob: d89f30938b72fda198f63e112db0e49dbac33105.
The supplied LICENSE preserves the repository copyright and permission notice.
