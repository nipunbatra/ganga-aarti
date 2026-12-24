"""Local picture statistics, using the 1-based frame pairs in frames.csv."""
import argparse
import csv
import json
from pathlib import Path

import cv2 as cv
import numpy as np

# Inclusive film-frame range, then left, top, right and bottom (half open pixels).
WINDOWS = {
    'performer': (277, 405, 255, 236, 575, 486),
    'face':      (406, 517, 570, 401, 694, 513),
    'hands':     (406, 517, 566, 304, 726, 400),
    'lamp':      (406, 517, 578, 65, 794, 301),
    'crowd':     (518, 638,  48, 447, 342, 600),
}
FIELDS = ('brightness', 'contrast', 'edge', 'change')
REF = 'hikewith'


def load_pairs(path):
    with path.open(newline='') as stream:
        rows = [r for r in csv.DictReader(stream) if r['hikewith_frame']]
    pairs = [(int(r['film_frame']), int(r['hikewith_frame'])) for r in rows]
    # This comparison is valid only for the three matched 30 fps excerpts.
    expected = [(f, start + f - low) for low, high, start in
                [(277, 405, 1707), (406, 517, 1836), (518, 638, 2089)]
                for f in range(low, high + 1)]
    if pairs != expected:
        raise ValueError('Reference assignments differ from the documented 362 frames.')
    return pairs


def analyze(path, pairs, reference=False):
    cap = cv.VideoCapture(str(path))
    if not cap.isOpened() or abs(cap.get(cv.CAP_PROP_FPS) - 30) > .001:
        raise ValueError(f'Expected a readable 30 fps file at {path}')
    previous, result = {}, {}
    try:
        # Decode forward from the beginning. Avoid keyframe seek rounding at cuts.
        cursor = 0
        for film, original in pairs:
            target = original if reference else film
            while cursor < target:
                if not cap.grab():
                    raise ValueError(f'{path} ended before frame {target}')
                cursor += 1
            ok, frame = cap.retrieve()
            if not ok or 9 * frame.shape[1] != 16 * frame.shape[0]:
                raise ValueError(f'Invalid 16:9 frame {target} in {path}')
            picture = cv.resize(frame, (1280, 720), interpolation=cv.INTER_AREA)
            gray = cv.cvtColor(picture, cv.COLOR_BGR2GRAY)
            for name, (start, end, left, top, right, bottom) in WINDOWS.items():
                if not start <= film <= end:
                    continue
                patch = gray[top:bottom, left:right].astype(np.float32)
                dx = cv.Sobel(patch, cv.CV_32F, 1, 0)
                dy = cv.Sobel(patch, cv.CV_32F, 0, 1)
                edge = (np.abs(dx) + np.abs(dy))[1:-1, 1:-1].mean() / 8
                change = np.abs(patch - previous[name]).mean() if film > start else np.nan
                previous[name] = patch
                result[film, name] = np.array([patch.mean(), patch.std(), edge, change], float)
    finally:
        cap.release()
    return result


def named(values):
    return {key: round(float(v), 3) for key, v in zip(FIELDS, values)}


def write_results(pairs, streams, output):
    versions = list(streams)[1:]
    columns = list(streams) + [v + '_gap' for v in versions]
    output.mkdir(exist_ok=True, parents=True)
    with (output / 'details.csv').open('w', newline='') as stream:
        table = csv.writer(stream, lineterminator='\n')
        table.writerow(['film_frame', 'hikewith_frame', 'region'] +
                       [name + '_' + field for name in columns for field in FIELDS])
        for f, src in pairs:
            for name in WINDOWS:
                if (f, name) not in streams[REF]:
                    continue
                vals = [s[f, name] for s in streams.values()]
                vals += [np.abs(v - vals[0]) for v in vals[1:]]
                table.writerow([f, src, name] + [
                    '' if np.isnan(x) else f'{x:.3f}' for x in np.concatenate(vals)])
    summary = {}
    for region, (lo, hi, *box) in WINDOWS.items():
        data = {src: np.stack([frames[i, region] for i in range(lo, hi + 1)])
                for src, frames in streams.items()}
        summary[region] = {
            'frames': [lo, hi], 'box': box,
            'mean': {s: named(np.nanmean(a, axis=0)) for s, a in data.items()},
            'gap': {v: named(np.nanmean(np.abs(data[v] - data[REF]), axis=0))
                    for v in versions},
        }
        print(f'{region:10}', '   '.join(
            f'{v} ' + ' '.join(f'{x:6.2f}' for x in row.values())
            for v, row in summary[region]['gap'].items()))
    (output / 'details.json').write_text(json.dumps(summary, indent=2) + '\n')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('versions', type=int, nargs='+', help='Version numbers starting at 7')
    p.add_argument('--docs', type=Path, default=Path('docs'))
    p.add_argument('--reference', type=Path, required=True)
    p.add_argument('--out', type=Path, default=Path('.'))
    args = p.parse_args()
    if len(set(args.versions)) != len(args.versions) or min(args.versions) < 7:
        p.error('Specify unique version numbers from 7 onward with matching camera views.')
    cv.setNumThreads(2)
    pairs = load_pairs(args.docs / 'frames.csv')
    streams = {REF: analyze(args.reference, pairs, True)}
    for n in args.versions:
        streams[f'v{n}'] = analyze(args.docs / f'v{n}.mp4', pairs)
    print('Absolute gaps in', ', '.join(FIELDS))
    write_results(pairs, streams, args.out)


if __name__ == '__main__':
    main()
