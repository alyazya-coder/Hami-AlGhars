"""Predict an uncompressed WAV with the exported browser-compatible JSON model."""
import argparse
import json
from pathlib import Path
import numpy as np
from scipy.special import expit
from hami_features import load_wav, recording_features

def main():
    p = argparse.ArgumentParser()
    p.add_argument('wav', type=Path)
    p.add_argument('--model', type=Path, default=Path(__file__).resolve().parents[1] / 'model/hami_model.json')
    args = p.parse_args()
    m = json.loads(args.model.read_text())
    if m.get('preprocessing') != 'hami-polyphase-hamming-v1':
        raise ValueError('Incompatible model preprocessing')
    x, sr, _ = load_wav(args.wav.read_bytes())
    f = recording_features(x, sr)
    p1 = float(expit(((f - m['mean']) / m['std']) @ np.array(m['coef']) + m['intercept']).mean())
    result = 'sus' if p1 >= m['thresholds']['flag'] else 'none' if p1 <= m['thresholds']['clear'] else 'inc'
    print(json.dumps({'result': result, 'score_uncalibrated': p1, 'windows': len(f),
                      'status': 'experimental; not a diagnosis'}))

if __name__ == '__main__':
    main()
