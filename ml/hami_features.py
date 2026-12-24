"""15 features matching assets/model.js, including deterministic resampling."""
import hashlib
import io
import math
import warnings
from functools import lru_cache
import numpy as np
from scipy.io import wavfile
from scipy.signal import upfirdn

SR = 16000
EDGES = [0, 250, 500, 1000, 2000, 3000, 4000, 5000, 6000, 8000]
HANN = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(512) / 512)
FREQ = np.arange(257) * SR / 512

def load_wav(raw):
    with warnings.catch_warnings():
        warnings.simplefilter('ignore', wavfile.WavFileWarning)
        sr, x = wavfile.read(io.BytesIO(raw))
    if x.dtype == np.uint8:
        x = (x.astype(np.float32) - 128) / 128
    elif np.issubdtype(x.dtype, np.integer):
        x = x.astype(np.float32) / float(2 ** (8 * x.dtype.itemsize - 1))
    else:
        x = x.astype(np.float32)
    if x.ndim == 2:
        x = x.mean(axis=1)
    if not len(x) or not np.isfinite(x).all():
        raise ValueError('Invalid audio')
    digest = hashlib.sha256(str(sr).encode() + x.astype('<f4').tobytes()).hexdigest()
    return x.astype(np.float64), int(sr), digest

@lru_cache(maxsize=16)
def resample_filter(sr):
    g = math.gcd(sr, SR)
    up, down = SR // g, sr // g
    m = max(up, down)
    half = 10 * m
    k = np.arange(-half, half + 1, dtype=np.float64)
    h = np.sinc(k / m) / m * (0.54 + 0.46 * np.cos(np.pi * k / half))
    h *= up / h.sum()
    pad = down - half % down
    return up, down, np.r_[np.zeros(pad), h], (half + pad) // down

def to16k(x, sr):
    if sr == SR:
        return np.asarray(x, dtype=np.float64)
    if sr <= 0 or sr != int(sr):
        raise ValueError('Sample rate must be a positive integer')
    up, down, h, start = resample_filter(sr)
    n = int(np.floor(len(x) * SR / sr + 0.5))
    y = upfirdn(h, x, up=up, down=down)
    return y[start:start + n]

def window_features(w):
    if len(w) != SR:
        raise ValueError('Expected a one-second 16 kHz window')
    frames = np.lib.stride_tricks.sliding_window_view(w, 512)[::256]
    p = np.abs(np.fft.rfft(frames * HANN, axis=1)) ** 2 / 512
    total = np.log(p.mean() + 1e-12)
    bands = [np.log(p[:, (FREQ >= a) & ((FREQ <= b) if b == 8000 else (FREQ < b))].mean() + 1e-12) - total
             for a, b in zip(EDGES, EDGES[1:])]
    h = np.zeros(len(w))
    h[2:] = w[2:] - 2 * w[1:-1] + w[:-2]
    e = np.mean(h.reshape(-1, 32) ** 2, axis=1)
    med = np.median(e)
    above = e > med * 25 + 1e-12
    onsets, last = 0, -99
    for f in np.flatnonzero(above[1:] & ~above[:-1]) + 1:
        if f - last > 5:
            onsets += 1
            last = f
    crest = np.log(e.max() / (med + 1e-12) + 1e-12)
    centered = h - h.mean()
    kurt = np.log(np.mean(centered ** 4) / (np.mean(centered ** 2) ** 2 + 1e-12) + 1e-6)
    lrms = np.log(np.sqrt(np.mean(w ** 2)) + 1e-9)
    return np.array([total, *bands, onsets, above.mean(), crest, kurt, lrms])

def recording_features(x, sr):
    y = to16k(x, sr)
    rows = [window_features(y[i:i + SR]) for i in range(0, len(y) - SR + 1, SR)]
    if not rows:
        raise ValueError('Recording is shorter than one second')
    a = np.array(rows)
    if not np.isfinite(a).all():
        raise ValueError('Non-finite features')
    return a
