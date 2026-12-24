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
edges=[1,136,277,406,518,639,750,901]
for j,(start,stop) in enumerate(zip(edges,edges[1:]),1):
    data[f'shot{j}']=scores('hikewith' if 3<=j<=5 else 'real',start,stop-1)
(docs/'scores.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
for ref,val in data.items():
    print(ref)
    for k,values in val.items():print(k,values)
# Five manually marked positions per cut on a 512 by 288 review grid.
# Keep the signs so anyone can inspect whether the lamp is above the eyes.
from math import hypot
poses={}
for r in DictReader((docs/'pose.csv').open()):
    f=int(r['film_frame'])
    xy=[int(r[k]) for k in ('eye_x','eye_y','grip_x','grip_y')]
    assert all(0<=x<(288 if i%2 else 512) for i,x in enumerate(xy))
    poses.setdefault(r['source'],{})[f]=xy
assert set(poses)==set(versions+['hikewith','veo'])
assert all(sorted(row)==[406,434,462,490,517] for row in poses.values())
def height(p):
    return (p[1]-p[3])/2.88
def distance(p,q):
    return fmean(hypot(p[i]-q[i],p[i+1]-q[i+1]) for i in (0,2))/2.88
def avg(values):
    return round(fmean(values),1)
summary={}
for source in ['hikewith','veo']:
    ref=poses[source]
    summary[source]={
        'height':avg(map(height,ref.values())),
        'gap':[avg(abs(height(p)-height(ref[i])) for i,p in poses[v].items()) for v in versions],
        'distance':[avg(distance(p,ref[i]) for i,p in poses[v].items()) for v in versions]}
    print(source,summary[source])
(docs.parent/'src'/'poses.json').write_text(json.dumps({'points':poses,'summary':summary},indent=2)+'\n')
