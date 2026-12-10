"""
Hami Al-Ghars - train and test the larvae sound classifier on REAL recordings.

Folder layout (WAV files, any sample rate, mono or stereo):
    data/
      infested/   recordings of Red Palm Weevil larvae feeding
      healthy/    healthy trunks, wind, birds, farm noise

Run:
    pip install numpy scipy scikit-learn
    python train_hami.py data

What it does:
  1. Cuts every recording into 1-second clips.
  2. Splits by RECORDING (not by clip): about 20% of recordings in each class
     are kept out for testing, so the test clips never come from a recording
     the model trained on.
  3. Trains a Random Forest on sound features (spectrum bands + click/pulse rate).
  4. Prints accuracy, the number of test clips, and a confusion matrix,
     and saves results.json. Use ONLY these numbers on the Proof slide.
"""
import sys, os, json, glob, wave
import numpy as np
from scipy.signal import resample_poly, stft
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

SR = 16000
CLASSES = ["healthy", "infested"]


def load_wav(path):
    with wave.open(path, "rb") as w:
        n, ch, sw, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
        raw = w.readframes(n)
    dt = {1: np.uint8, 2: np.int16, 4: np.int32}.get(sw)
    if dt is None:
        raise ValueError(f"unsupported sample width in {path}")
    x = np.frombuffer(raw, dtype=dt).astype(np.float32)
    if sw == 1:
        x = (x - 128) / 128
    else:
        x /= float(2 ** (8 * sw - 1))
    if ch > 1:
        x = x.reshape(-1, ch).mean(axis=1)
    if sr != SR:
        g = np.gcd(sr, SR)
        x = resample_poly(x, SR // g, sr // g).astype(np.float32)
    return x


def features(clip):
    clip = clip - clip.mean()
    f, _, Z = stft(clip, fs=SR, nperseg=512, noverlap=256)
    P = np.abs(Z) ** 2 + 1e-12
    edges = [0, 250, 500, 1000, 2000, 3000, 4000, 5000, 6000, 8000]
    bands = [np.log(P[(f >= a) & (f < b)].mean()) for a, b in zip(edges[:-1], edges[1:])]
    total = np.log(P.mean())
    bands = [b - total for b in bands]
    # click / pulse features on a high-passed signal
    hp = np.diff(clip, n=2)
    fl = int(SR * 0.002)
    e = (hp[: len(hp) // fl * fl].reshape(-1, fl) ** 2).mean(axis=1) + 1e-12
    med = np.median(e)
    above = e > med * 25
    onsets = np.sum(above[1:] & ~above[:-1])
    crest = np.log(e.max() / med)
    kurt = float(((hp - hp.mean()) ** 4).mean() / (hp.var() ** 2 + 1e-12))
    return np.array(bands + [total, onsets, crest, np.log(kurt + 1e-6), above.mean()])


def load_dataset(root):
    X, y, rec = [], [], []
    for ci, c in enumerate(CLASSES):
        files = sorted(glob.glob(os.path.join(root, c, "**", "*.wav"), recursive=True))
        if not files:
            sys.exit(f"No .wav files in {os.path.join(root, c)}")
        for path in files:
            x = load_wav(path)
            for k in range(len(x) // SR):
                X.append(features(x[k * SR:(k + 1) * SR]))
                y.append(ci)
                rec.append(path)
    return np.array(X), np.array(y), np.array(rec)


def main(root, seed=42):
    X, y, rec = load_dataset(root)
    rng = np.random.default_rng(seed)
    test_recs = set()
    for ci in range(len(CLASSES)):
        recs = sorted(set(rec[y == ci]))
        if len(recs) < 2:
            sys.exit(f"Need at least 2 recordings in '{CLASSES[ci]}' to keep one out for testing.")
        k = max(1, round(0.2 * len(recs)))
        test_recs.update(rng.choice(recs, size=k, replace=False))
    te = np.array([r in test_recs for r in rec])
    clf = RandomForestClassifier(n_estimators=300, random_state=seed, class_weight="balanced")
    clf.fit(X[~te], y[~te])
    pred = clf.predict(X[te])
    acc = accuracy_score(y[te], pred)
    cm = confusion_matrix(y[te], pred, labels=[0, 1])
    res = {
        "accuracy_percent": round(100 * acc, 1),
        "test_clips": int(te.sum()),
        "train_clips": int((~te).sum()),
        "test_recordings": len(test_recs),
        "clips_per_class_total": {c: int((y == i).sum()) for i, c in enumerate(CLASSES)},
        "confusion_matrix_rows_true_cols_pred": {"labels": CLASSES, "matrix": cm.tolist()},
    }
    print(classification_report(y[te], pred, labels=[0, 1], target_names=CLASSES, zero_division=0))
    print(json.dumps(res, indent=2))
    json.dump(res, open("results.json", "w"), indent=2)
    print(f"\nProof slide: {res['accuracy_percent']}% accuracy on {res['test_clips']} held-out clips "
          f"from {res['test_recordings']} separate recordings")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data")
