"""Build the gallery's descriptive scores using the Python standard library."""
from pathlib import Path
from csv import DictReader
from statistics import fmean
import json
docs=Path(__file__).resolve().parents[1]/'docs'
rows=list(DictReader((docs/'frames.csv').open()))
assert [int(r['film_frame']) for r in rows]==list(range(1,901))
versions=[k[:-5] for k in rows[0] if k.startswith('v') and k.endswith('_luma') and k[1:-5].isdigit()]
keys=[k[5:] for k in rows[0] if k.startswith('real_')]
assert len(keys)==8 and len(versions)>=2
def scores(ref,lo,hi):
    def gap(col,v):
        return round(fmean(abs(float(r[ref+'_'+col])-float(r[v+'_'+col])) for r in rows[lo-1:hi]),2)
    return {k:[gap(k,v) for v in versions] for k in keys}
assert sum(bool(r['veo_luma']) for r in rows)==362
assert sum(bool(r['hikewith_luma']) for r in rows)==362
assert [int(rows[i]['hikewith_frame']) for i in (276,405,517)]==[1707,1836,2089]
data={'youtube':scores('hikewith',277,638),'overhead':scores('hikewith',406,517),'recordings':scores('real',1,900),'synthetic':scores('veo',277,638),'portrait':scores('veo',406,517),'ritual':scores('real',406,517)}
(docs/'scores.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
for ref,val in data.items():
    print(ref)
    for k,values in val.items():print(k,values)
