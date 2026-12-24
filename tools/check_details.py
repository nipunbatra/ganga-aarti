"""Check output rows, compare each gap and verify the unrounded mean within tolerance."""
import json
import sys
from csv import DictReader
from pathlib import Path
from statistics import fmean

from measure import WINDOWS, FIELDS


def check(root):
    with (root / 'details.csv').open(newline='') as file:
        rows = list(DictReader(file))
    summary = json.loads((root / 'details.json').read_text())
    assert len(rows) == sum(b - a + 1 for a,b,*_ in WINDOWS.values()) and len({x['film_frame'] for x in rows}) == 362
    assert len({x['hikewith_frame'] for x in rows}) == 362
    assert summary.keys() == WINDOWS.keys()
    for region, item in summary.items():
        targets = [x for x in rows if x['region'] == region]
        lo, hi, *box = WINDOWS[region]
        assert box == item['box']
        assert [int(t['film_frame']) for t in targets] == list(range(lo, hi + 1))
        for version in item['gap']:
            for metric in FIELDS:
                diffs = []
                for row in targets:
                    val = [row[name + '_' + metric] for name in ('hikewith', version, version + '_gap')]
                    if int(row['film_frame']) == lo and metric == 'change':
                        assert val == [''] * 3
                    else:
                        a, b, c = map(float, val)
                        assert abs(abs(a - b) - c) < .0011 and c >= 0
                        diffs.append(c)
                assert abs(fmean(diffs) - item['gap'][version][metric]) < .0011
    print('PASS:', root, len(rows), 'observations in', len(summary), 'regions')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit('Usage: python3 check.py OUTPUT_DIR [...]')
    for folder in sys.argv[1:]:
        check(Path(folder))
