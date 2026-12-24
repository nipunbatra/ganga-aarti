"""Inspect the built-in animation using Blender. All distances in millimetres."""
import bpy,csv,numpy as np,sys
from mathutils import Vector
from pathlib import Path
s=bpy.context.scene
samples=[]
for k in range(7):
    for left in (False,True):
        arm=s.objects[f"Arm {k:02d} • {'L' if left else 'R'}"]
        lamp=s.objects[f"{k+1:02d}   Deepam"]
        # Last ring of the continuous forearm loft, just inside the hand.
        keys=arm.data.shape_keys
        pos=[]
        for sk in keys.key_blocks:
            data=np.empty(len(sk.data)*3,dtype='f')
            sk.data.foreach_get('co',data)
            pos.append(np.mean(data.reshape(-1,3)[-24:],axis=0))
        assert all(b.interpolation=='KEY_LINEAR' for b in list(keys.key_blocks)[1:])
        times=np.array([b.frame for b in keys.key_blocks])
        anchor=Vector((.076,.025,.019) if left else (-.077,.025,.005))
        samples.append((arm,lamp,anchor,times,np.array(pos)))
d=[]
for i in range(s.frame_start,s.frame_end+1):
    s.frame_set(i)
    row=[]
    for arm,lamp,anchor,t,coords in samples:
        value=arm.data.shape_keys.eval_time
        tip=arm.matrix_world@Vector([np.interp(value,t,y)for y in coords.T])
        row.append(1000*(tip-(lamp.matrix_world@anchor)).length)
    d.append(row)
data=np.array(d)
for a,b in [(136,276),(277,405),(406,517),(518,638),(639,749),(750,900)]:
    if a<s.frame_start or b>s.frame_end:continue
    values=data[a-s.frame_start:b-s.frame_start+1]
    print('Range',a,b,'n',values.size,'p50,p95,max',np.percentile(values,[50,95,100]).round(2),'worst',a+values.max(1).argmax())
if '--' in sys.argv:
    destination=Path(sys.argv[sys.argv.index('--')+1])
    with destination.open('w') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(['film_frame']+[f'priest_{k}_{side}_mm' for k in range(1,8) for side in ('right','left')])
        for i,row in enumerate(data,s.frame_start):
            if i>=136:w.writerow([i,*row.round(3)])
