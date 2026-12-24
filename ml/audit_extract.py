"""Audit labels and duplicates, then cache one-second features from supplied ZIPs."""
import os
os.environ['OPENBLAS_NUM_THREADS'] = '1'
os.environ['OMP_NUM_THREADS'] = '1'
import argparse
import collections
import concurrent.futures
import csv
import json
from pathlib import Path
import zipfile
import numpy as np
import openpyxl
from hami_features import load_wav, recording_features

ZIPS = {}

def read_record(task):
    archive, path, label, group, split = task
    r = dict(archive=Path(archive).name, path=path, label=label, group=group, split=split)
    try:
        if archive not in ZIPS:
            ZIPS[archive] = zipfile.ZipFile(archive)
        raw = ZIPS[archive].read(path)
        x, sr, digest = load_wav(raw)
        r.update(audio_sha256=digest, sample_rate=sr, duration_seconds=len(x) / sr)
        return r, None
    except Exception as e:
        return r, str(e)

def extract(task):
    archive, path = task
    if archive not in ZIPS:
        ZIPS[archive] = zipfile.ZipFile(archive)
    x, sr, _ = load_wav(ZIPS[archive].read(path))
    return recording_features(x, sr)

def main():
    p = argparse.ArgumentParser()
    p.add_argument('--data-dir', type=Path, required=True)
    p.add_argument('--out', type=Path, default=Path('results'))
    args = p.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    # Frozen development holdout from the prior baseline; never used for fitting.
    internal = {'folder_12', 'folder_15', 'folder_25', 'folder_35', 'folder_4', 'folder_5'}
    s = openpyxl.load_workbook(args.data_dir / 'TreeVibes.xlsx', read_only=True, data_only=True).active
    label_map = {r[0]: int(r[5]) for r in s.iter_rows(min_row=2, values_only=True)
                 if r[0] and r[5] in (0, 1)}
    (args.out / 'label_map.json').write_text(json.dumps(label_map, indent=2))
    tasks = []
    for name in ['clean', 'infested', 'test']:
        archive = str((args.data_dir / (name + '.zip')).resolve())
        with zipfile.ZipFile(archive) as z:
            for path in sorted(z.namelist()):
                parts = Path(path).parts
                if '__MACOSX' in parts or not path.lower().endswith('.wav'):
                    continue
                group = parts[1]
                label = label_map.get(group, -1) if name == 'test' else int(name == 'infested')
                if name != 'test' and group in label_map:
                    assert label == label_map[group], (name, group)
                split = 'external_test' if name == 'test' else 'development_holdout' if group in internal else 'train'
                tasks.append((archive, path, label, group, split))
    records, errors = [], []
    with concurrent.futures.ProcessPoolExecutor(max_workers=4) as pool:
        for r, error in pool.map(read_record, tasks, chunksize=16):
            if error:
                errors.append({**r, 'error': error})
            else:
                records.append(r)
    by_hash, by_name = collections.defaultdict(set), collections.defaultdict(set)
    for r in records:
        if r['label'] >= 0:
            by_hash[r['audio_sha256']].add(r['label'])
            by_name[Path(r['path']).stem].add(r['label'])
    bad_hash = {h for h, labels in by_hash.items() if len(labels) > 1}
    bad_name = {h for h, labels in by_name.items() if len(labels) > 1}
    rank = {'external_test': 0, 'development_holdout': 1, 'train': 2}
    records.sort(key=lambda r: (rank[r['split']], r['path']))
    kept, excluded, seen_h, seen_n = [], [], {}, {}
    for r in records:
        h, n = r['audio_sha256'], Path(r['path']).stem
        if r['label'] < 0:
            reason = 'unlabelled source folder; excluded from metrics and training'
        elif h in bad_hash or n in bad_name:
            reason = 'conflicting labels by decoded audio hash or recording name'
        elif h in seen_h or n in seen_n:
            original = seen_h.get(h, seen_n.get(n))
            reason = 'duplicate hash or recording name; retained ' + original['split'] + ':' + original['path']
        elif r['duration_seconds'] < 1:
            reason = 'less than one full second'
        else:
            kept.append(r)
            seen_h[h] = r
            seen_n[n] = r
            continue
        excluded.append({**r, 'reason': reason})
    for a in rank:
        for b in rank:
            if a != b:
                assert not {r['group'] for r in kept if r['split'] == a} & {r['group'] for r in kept if r['split'] == b}
    summary = {'input_wav_count': len(tasks), 'retained_recordings': len(kept), 'excluded': len(excluded),
               'errors': len(errors), 'split_class_counts': dict(collections.Counter(r['split'] + ':' + str(r['label']) for r in kept)),
               'exclusion_reasons': dict(collections.Counter(r['reason'].split(';')[0] for r in excluded)),
               'unlabelled_folders': sorted({r['group'] for r in records if r['label'] < 0}),
               'sample_rates': dict(collections.Counter(r['sample_rate'] for r in kept))}
    (args.out / 'audit.json').write_text(json.dumps(summary, indent=2))
    (args.out / 'excluded.json').write_text(json.dumps({'excluded': excluded, 'errors': errors}, indent=2))
    print(json.dumps(summary, indent=2), flush=True)
    with (args.out / 'manifest.csv').open('w', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=list(kept[0]));writer.writeheader();writer.writerows(kept)
    feature_tasks = [(str((args.data_dir / r['archive']).resolve()), r['path']) for r in kept]
    arrays, record_index = [], []
    with concurrent.futures.ProcessPoolExecutor(max_workers=4) as pool:
        for i, a in enumerate(pool.map(extract, feature_tasks, chunksize=4)):
            arrays.append(a)
            record_index.extend([i] * len(a))
            if (i + 1) % 250 == 0:
                print(f'Features extracted: {i + 1}/{len(kept)}', flush=True)
    np.savez_compressed(args.out / 'features.npz', X=np.vstack(arrays), record_index=np.array(record_index))
    print('Feature extraction complete', flush=True)

if __name__ == '__main__':
    main()
