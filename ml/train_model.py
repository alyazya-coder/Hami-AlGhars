"""Fit on train groups, export browser JSON, evaluate frozen holdouts once."""
import os
os.environ['OPENBLAS_NUM_THREADS'] = '1'
os.environ['OMP_NUM_THREADS'] = '1'
import argparse
import csv
import json
from pathlib import Path
import numpy as np
import scipy
import sklearn
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import confusion_matrix, roc_auc_score

def record_probs(scores, indexes, n):
    count = np.bincount(indexes, minlength=n)
    return np.divide(np.bincount(indexes, weights=scores, minlength=n), count,
                     out=np.zeros(n), where=count > 0)

def weights(rows, record_index, selected):
    w = np.zeros(len(record_index))
    y = np.array([r['label'] for r in rows])
    groups = np.array([r['group'] for r in rows])
    for c in [0, 1]:
        gs = np.unique(groups[selected & (y == c)])
        for g in gs:
            rs = np.flatnonzero(selected & (groups == g))
            for i in rs:
                m = record_index == i
                w[m] = 1 / (2 * len(gs) * len(rs) * np.sum(m))
    m = w > 0
    w[m] *= m.sum() / w.sum()
    return w

def fit(X, record_index, rows, selected, C):
    w = weights(rows, record_index, selected)
    mask = w > 0
    y = np.array([r['label'] for r in rows])[record_index]
    scaler = StandardScaler().fit(X[mask], sample_weight=w[mask])
    clf = LogisticRegression(C=C, max_iter=4000, random_state=42)
    clf.fit(scaler.transform(X[mask]), y[mask], sample_weight=w[mask])
    if np.any(clf.n_iter_ >= clf.max_iter):
        raise RuntimeError('Logistic regression did not converge')
    return scaler, clf

def score_groups(y, p, groups):
    class_scores = []
    for c in [0, 1]:
        gs = sorted(set(groups[y == c]))
        if gs:
            class_scores.append(np.mean([np.mean((p[groups == g] >= .5) == c) for g in gs]))
    return float(np.mean(class_scores))

def metrics(rows, scores, indexes):
    y = np.array([r['label'] for r in rows])[indexes]
    p = scores[indexes]
    pred = p >= .5
    both = len(set(y)) == 2
    recalls = {str(c): float(np.mean(pred[y == c] == c)) if np.any(y == c) else None for c in [0, 1]}
    groups = np.array([r['group'] for r in rows])[indexes]
    return {
        'n': int(len(y)), 'class_counts': {str(c): int(np.sum(y == c)) for c in [0, 1]},
        'accuracy': float(np.mean(pred == y)) if both else None,
        'balanced_accuracy': float(np.mean(list(recalls.values()))) if both else None,
        'roc_auc': float(roc_auc_score(y, p)) if both else None,
        'recall_by_class_at_0_5': recalls,
        'group_balanced_accuracy': score_groups(y, p, groups) if both else None,
        'mean_positive_group_recall_at_0_5': float(np.mean([np.mean(pred[groups == g]) for g in set(groups[y == 1])])) if np.any(y == 1) else None,
        'confusion_matrix_rows_actual_columns_predicted_0_1': confusion_matrix(y, pred, labels=[0, 1]).tolist(),
        'website_thresholds': {'clear': .3, 'flag': .7},
        'website_results': {str(c): {'n': int(np.sum(y == c)), 'flagged': int(np.sum((y == c) & (p >= .7))),
                            'no_indicators': int(np.sum((y == c) & (p <= .3))),
                            'inconclusive': int(np.sum((y == c) & (p > .3) & (p < .7)))} for c in [0, 1]},
        'per_group': {g: {'n': int(np.sum(groups == g)), 'label': int(y[groups == g][0]),
                         'recall_at_0_5': float(np.mean(pred[groups == g] == y[groups == g])),
                         'mean_score': float(np.mean(p[groups == g]))} for g in sorted(set(groups))},
        'interpretation': 'Two-class development holdout, previously examined for the baseline.' if both else
                          'Positive-only external test. Neither overall detection accuracy nor false-positive rate can be established.'
    }

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--results', type=Path, default=Path('results'))
    parser.add_argument('--output', type=Path, default=Path('model/hami_model.json'))
    args = parser.parse_args()
    rows = list(csv.DictReader((args.results / 'manifest.csv').open()))
    for r in rows:
        r['label'] = int(r['label'])
    data = np.load(args.results / 'features.npz')
    X, ri = data['X'], data['record_index']
    assert np.isfinite(X).all() and X.shape[1] == 15
    y = np.array([r['label'] for r in rows]);groups = np.array([r['group'] for r in rows])
    train = np.array([r['split'] == 'train' for r in rows])
    group_folds = {}
    rng = np.random.default_rng(42)
    for c in [0, 1]:
        gs = sorted(set(groups[train & (y == c)]));rng.shuffle(gs)
        for j, g in enumerate(gs):
            group_folds[g] = j % 4
    cv = []
    for C in [.01, .1, 1., 10.]:
        fold_scores = []
        for fold in range(4):
            val = train & np.array([group_folds.get(g, -1) == fold for g in groups])
            fit_rows = train & ~val
            scaler, clf = fit(X, ri, rows, fit_rows, C)
            window_mask = val[ri]
            p = record_probs(clf.predict_proba(scaler.transform(X[window_mask]))[:, 1], ri[window_mask], len(rows))
            fold_scores.append(score_groups(y[val], p[val], groups[val]))
        cv.append({'C': C, 'fold_group_balanced_accuracies': fold_scores, 'mean': float(np.mean(fold_scores))})
        print('Training-only CV', cv[-1], flush=True)
    selected = max(cv, key=lambda r: r['mean'])['C']
    scaler, clf = fit(X, ri, rows, train, selected)
    scores = record_probs(clf.predict_proba(scaler.transform(X))[:, 1], ri, len(rows))
    evaluation = {s: metrics(rows, scores, np.array([r['split'] == s for r in rows]))
                  for s in ['development_holdout', 'external_test']}
    external = evaluation['external_test']
    model = {
        'format': 'hami-logreg-v1', 'preprocessing': 'hami-polyphase-hamming-v1',
        'status': 'experimental_not_validated_for_field_use', 'sample_rate': 16000,
        'window_seconds': 1, 'aggregation': 'mean_window_probability',
        'labels': {'0': 'no infestation sounds indicated by dataset label', '1': 'infestation sounds indicated by dataset label'},
        'coef': clf.coef_[0].tolist(), 'intercept': float(clf.intercept_[0]),
        'mean': scaler.mean_.tolist(), 'std': scaler.scale_.tolist(),
        'thresholds': {'clear': .3, 'flag': .7},
        'evaluation': {'created': '2026-12-22', 'dataset_name': 'TreeVibes supplied field archives; external test is positive-only',
                       'groups_test': {str(c): len(set(groups[(y == c) & np.array([r['split'] == 'external_test' for r in rows])])) for c in [0, 1]},
                       'test_recording_metrics': external, 'development_holdout': evaluation['development_holdout'],
                       'cross_validation': cv, 'selected_C': selected,
                       'training_recordings': int(train.sum()), 'training_windows': int(train[ri].sum()),
                       'training_groups': sorted(set(groups[train])),
                       'warnings': ['External test contains no negative class; accuracy, balanced accuracy and ROC AUC are unavailable.',
                                    'Positive-only recall does not establish a low false-alarm rate.',
                                    'Dataset audio labels do not establish tree health or Red Palm Weevil species.',
                                    'All supplied WAV files are 8 kHz; upsampling adds no information above 4 kHz.',
                                    'The model is uncalibrated and unvalidated for phone microphones and real palm deployment.',
                                    'Source folders are proxies for independence; near-duplicates and tree identity are not verified.',
                                    'One-second windows inherit folder labels; infestation may be inaudible in some windows.']}}
    args.output.parent.mkdir(exist_ok=True, parents=True)
    args.output.write_text(json.dumps(model, indent=2))
    report = {'selected_C': selected, 'training_recordings': int(train.sum()), 'training_windows': int(train[ri].sum()),
              'validation': cv, 'evaluation': evaluation,
              'versions': {'numpy': np.__version__, 'scipy': scipy.__version__, 'scikit-learn': sklearn.__version__}}
    (args.results / 'metrics.json').write_text(json.dumps(report, indent=2))
    with (args.results / 'predictions.csv').open('w', newline='') as f:
        w = csv.writer(f);w.writerow(['archive', 'path', 'group', 'split', 'label', 'score_uncalibrated', 'binary_prediction_0_5', 'website_result'])
        for r, p in zip(rows, scores):
            w.writerow([r['archive'], r['path'], r['group'], r['split'], r['label'], float(p), int(p >= .5),
                        'sus' if p >= .7 else 'none' if p <= .3 else 'inc'])
    print(json.dumps(report, indent=2), flush=True)

if __name__ == '__main__':
    main()
