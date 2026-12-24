"""Test real WAV decoding, saved scores and the actual upload handler in Node."""
import argparse
import csv
import io
import json
from pathlib import Path
import subprocess
import tempfile
import zipfile
import numpy as np
from scipy.io import wavfile
from scipy.special import expit
from hami_features import load_wav, recording_features

def main():
    ap = argparse.ArgumentParser();ap.add_argument('--data-dir', type=Path, required=True);args = ap.parse_args()
    root = Path(__file__).resolve().parents[1]
    rows = list(csv.DictReader((root / 'results/manifest.csv').open()))
    model = json.loads((root / 'model/hami_model.json').read_text())
    preds = {r['path']: r for r in csv.DictReader((root / 'results/predictions.csv').open())}
    examples = []
    for group in ['folder_7', 'folder_25', 'folder_35', 'folder_15', 'folder_26', 'folder_32']:
        r = next(r for r in rows if r['group'] == group)
        with zipfile.ZipFile(args.data_dir / r['archive']) as z:
            raw = z.read(r['path'])
        examples.append((r['path'], raw))
    # Exercise the native decoder on common WAV types, beyond the 8 kHz PCM dataset.
    t = np.arange(32000) / 16000
    signal = .1 * np.sin(2 * np.pi * 500 * t)
    for dtype in ['uint8', 'int16', 'int32', 'float32', 'float64']:
        if dtype == 'uint8':a = (128 + signal * 100).astype(dtype)
        elif dtype.startswith('int'):a = (signal * (2 ** (int(dtype[3:]) - 1))).astype(dtype)
        else:a = signal.astype(dtype)
        b = io.BytesIO();wavfile.write(b, 16000, np.column_stack([a, a]));examples.append((dtype + '_stereo.wav', b.getvalue()))
    js = r'''const fs=require('fs'),vm=require('vm');global.window={};
const root=process.argv[1],items=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
vm.runInThisContext(fs.readFileSync(root+'/assets/model.js','utf8'));
const model=JSON.parse(fs.readFileSync(root+'/model/hami_model.json','utf8'));
global.fetch=async()=>({ok:true,json:async()=>model});
(async()=>{
 if(!await window.HamiModel.load())throw Error('model rejected');
 const out=[];
 const controls={file:{}};global.$=id=>controls[id];global.busy=false;global.sel='test-palm';
 global.tm=null;global.mlReady=()=>true;global.mlId=()=> 'test';global.setBusy=()=>{};
 global.status=()=>{};global.t=x=>x;global.drawWave=()=>{};global.analyse=()=>({feats:{}});
 global.ctx=()=>{throw Error('Unexpected browser resampling of PCM WAV');};
 let finished;global.finishScan=async(_,o)=>{finished=o;};
 const app=fs.readFileSync(root+'/assets/app.js','utf8');
 vm.runInThisContext(app.slice(app.indexOf('/* file upload */'),app.indexOf('/* microphone recording:')));
 for(const item of items){
   const bytes=fs.readFileSync(item.file);const ab=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
   const decoded=window.HamiModel.decodeWav(ab);if(!decoded)throw Error('WAV decode failed');
   const result=await window.HamiModel.predict(decoded.samples,decoded.sampleRate);
   const f=window.HamiModel.windowFeatures(window.HamiModel.to16k(decoded.samples,decoded.sampleRate).subarray(0,16000));
   finished=null;await controls.file.onchange({target:{files:[{type:'audio/wav',arrayBuffer:async()=>ab}],value:'file'}});
   if(JSON.stringify(finished)!==JSON.stringify(result))throw Error('Upload handler mismatch');
   out.push({name:item.name,sr:decoded.sampleRate,x:Array.from(decoded.samples),result,f});
 }
 global.fetch=async()=>({ok:true,json:async()=>({...model,std:Array(15).fill(0)})});
 if(await window.HamiModel.load())throw Error('invalid model accepted');
 if(window.HamiModel.model!==null||window.HamiModel.state!=='invalid')throw Error('stale model remained');
 console.log(JSON.stringify(out));
})().catch(e=>{console.error(e);process.exit(1)});
'''
    checks=[]
    with tempfile.TemporaryDirectory() as td:
        items=[]
        for i,(name,raw) in enumerate(examples):
            p=Path(td)/f'{i}.wav';p.write_bytes(raw);items.append({'name':name,'file':str(p)})
        manifest=Path(td)/'input.json';manifest.write_text(json.dumps(items))
        actual=json.loads(subprocess.check_output(['node','-e',js,str(root),str(manifest)],text=True))
    for (name,raw), a in zip(examples,actual):
        x,sr,_=load_wav(raw)
        np.testing.assert_array_equal(a['x'],x)
        assert a['sr']==sr
        features=recording_features(x,sr)
        np.testing.assert_allclose(a['f'],features[0],atol=1e-8,rtol=1e-8)
        p=float(expit(((features-model['mean'])/model['std'])@np.array(model['coef'])+model['intercept']).mean())
        assert abs(a['result']['prob']-p)<=.00050001
        status='sus' if p>=.7 else 'none' if p<=.3 else 'inc'
        assert a['result']['res']==status and a['result']['windows']==len(features)
        if name in preds:
            assert abs(float(preds[name]['score_uncalibrated'])-p)<1e-10
        checks.append({'file':name,'passed':True,'windows':len(features),'score':p,'website_result':status})
    group_sets={s:{r['group'] for r in rows if r['split']==s} for s in ['train','development_holdout','external_test']}
    hash_sets={s:{r['audio_sha256'] for r in rows if r['split']==s} for s in group_sets}
    for a in group_sets:
        for b in group_sets:
            if a!=b:
                assert not group_sets[a]&group_sets[b]
                assert not hash_sets[a]&hash_sets[b]
    report={'passed':True,'checks':checks,'source_groups_disjoint':True,'decoded_hashes_disjoint':True,
            'native_wav_upload_handler_tested':True,'invalid_model_clears_previous_model':True,
            'scope':'Node.js execution of module and actual upload handler with UI mocks; full browser rendering and microphone capture not tested.'}
    (root/'results/integration_checks.json').write_text(json.dumps(report,indent=2))
    print(json.dumps(report,indent=2))

if __name__=='__main__':main()
