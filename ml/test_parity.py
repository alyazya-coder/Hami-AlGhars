"""Numerical agreement with the JavaScript module, using Node.js without a browser."""
import json
from pathlib import Path
import subprocess
import tempfile
import numpy as np
from hami_features import to16k, window_features

def main():
    root = Path(__file__).resolve().parents[1]
    rng = np.random.default_rng(8191)
    cases = []
    for sr in [8000, 16000, 44100, 48000]:
        t = np.arange(sr * 2) / sr
        x = .04 * np.sin(2 * np.pi * 733 * t) + rng.normal(0, .003, len(t))
        x[::max(1, sr // 7)] += .2
        cases.append({'sr': sr, 'x': x.tolist()})
    cases.append({'sr': 16000, 'x': np.zeros(16000).tolist()})
    js = '''const fs=require('fs'),vm=require('vm');global.window={};
vm.runInThisContext(fs.readFileSync(process.argv[1],'utf8'));
const cases=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
console.log(JSON.stringify(cases.map(c=>{const y=Hami().to16k(c.x,c.sr);return {y:Array.from(y),f:Hami().windowFeatures(y.subarray(0,16000))};})));
function Hami(){return window.HamiModel;}
'''
    checks = []
    with tempfile.TemporaryDirectory() as td:
        f = Path(td) / 'cases.json';f.write_text(json.dumps(cases))
        output = json.loads(subprocess.check_output(['node', '-e', js, str(root / 'assets/model.js'), str(f)], text=True))
    for c, actual in zip(cases, output):
        y = to16k(np.array(c['x']), c['sr'])
        feat = window_features(y[:16000])
        np.testing.assert_allclose(actual['y'], y, atol=1e-12, rtol=1e-10)
        np.testing.assert_allclose(actual['f'], feat, atol=1e-8, rtol=1e-8)
        checks.append({'sample_rate': c['sr'], 'resampled_max_abs_error': float(np.max(np.abs(y - actual['y']))),
                       'feature_max_abs_error': float(np.max(np.abs(feat - actual['f'])))})
    (root / 'results').mkdir(exist_ok=True)
    (root / 'results/parity.json').write_text(json.dumps({'passed': True, 'checks': checks,
        'scope': 'Node.js tests at the PCM input of HamiModel; browser audio decoding and microphone capture not tested.'}, indent=2))
    print(json.dumps(checks, indent=2))

if __name__ == '__main__':
    main()
