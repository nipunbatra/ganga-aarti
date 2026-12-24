"""Measure the leading cluster of incandescent pixels in the wide shot. Film frames are one-based."""
import csv,sys,numpy as np,cv2
from pathlib import Path
def center(img,previous):
    y0,x0=72,308
    b,g,r=cv2.resize(img,(1280,720),interpolation=cv2.INTER_AREA)[y0:515,x0:627].transpose(2,0,1).astype(np.int16)
    hot=(r>=247)&(g>=208)&(b>=142)&(g-b<87)
    # Smooth over gaps between adjacent wicks, then take the median of the
    # candidate pixels within 60 px of the most densely luminous point.
    smooth=cv2.GaussianBlur(hot.astype('f'),(0,0),18)
    if previous is not None and np.isfinite(previous[0]):
        yy,xx=np.ogrid[:hot.shape[0],:hot.shape[1]]
        smooth[(xx+x0-previous[0])**2+(yy+y0-previous[1])**2>96**2]=0
    py,px=np.unravel_index(smooth.argmax(),hot.shape)
    y,x=np.where(hot)
    use=((x-px)**2+(y-py)**2<60**2)
    return (float(np.median(x[use]))+x0,float(np.median(y[use]))+y0,int(use.sum())) if use.sum()>=35 else (float('nan'),float('nan'),int(use.sum()))
def series(path,first):
    if path.is_dir():
        result=[]
        for j in range(277,406):result.append(center(cv2.imread(str(path/f'{j:04d}.png')),result[-1] if result else None))
        return np.array(result)
    cap=cv2.VideoCapture(str(path))
    assert cap.get(cv2.CAP_PROP_FPS)==30
    for _ in range(first-1):assert cap.grab()
    result=[]
    for _ in range(129):result.append(center(cap.read()[1],result[-1] if result else None))
    cap.release();return np.array(result)
if __name__=='__main__':
    cv2.setNumThreads(2)
    if len(sys.argv)!=5:raise SystemExit('Usage: lamp_path.py RECORDING.mp4 v10.mp4 v12.mp4 OUTPUT.csv')
    # Use each film's version in the columns when checking later encodes.
    versions=[Path(name).stem.lower() for name in sys.argv[2:4]]
    if not all(v.startswith('v') and v[1:].isdigit() for v in versions):
        versions=['v10','v12']
    ref,old,new=(series(Path(fn),n) for fn,n in zip(sys.argv[1:4],[1707,277,277]))
    gaps=[np.linalg.norm((r-ref)[:,:2],axis=1) for r in (old,new)]
    valid=np.isfinite(np.array(gaps)).all(0)
    for label,pos,gap in zip((v.upper() for v in versions),(old,new),gaps):
        print(label,'mean error in pixels',gap[valid].mean().round(2),'paired',valid.sum(),'omitted',np.where(~valid)[0]+277)
    with open(sys.argv[4],'w',newline='') as stream:
        out=csv.writer(stream,lineterminator='\n')
        out.writerow(['frame','reference_frame']+[source+'_'+k for source in ('recording',*versions) for k in ('x','y','pixels')]+[v+'_error' for v in versions])
        for j,v in enumerate(zip(ref,old,new)):
            marks=[round(float(x),2) if np.isfinite(x) else '' for x in [*np.concatenate(v),gaps[0][j],gaps[1][j]]]
            out.writerow([j+277,j+1707,*marks])
