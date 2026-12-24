import {cuts,valid,previewFrame} from './cuts'
import {areas,available,useDetailScores} from './Details'
import poses from './poses.json'
import React,{useEffect,useRef,useState} from 'react'
import {CaretLeft,CaretRight,X,ArrowUpRight,DownloadSimple,LinkSimple,Check,Play,Pause} from '@phosphor-icons/react'

const titles={A:'From the river · Kasyap',B:'On the ghat · Davide Mauro',D:'Floating diya · WildFilmsIndia',E:'Lamp sequence · WildFilmsIndia'}
const measures=[
 ['luma','Brightness',''],['contrast','Contrast',''],['shadows_pct','Shadows','%'],['highlights_pct','Highlights','%'],
 ['span','Tonal range',''],['red_minus_blue','Red minus blue',''],['edge','Edge strength',''],['motion','Frame change','']
]
const stamp=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')
const bounded=n=>Math.max(0,Math.min(899,n))
const localMeasures=[['brightness','Brightness'],['contrast','Contrast'],['edge','Edge strength'],['change','Frame change']]
function useRegionFrames(){
 const [index,setIndex]=useState(null)
 useEffect(()=>{
   const ctrl=new AbortController()
   fetch('details.csv?v='+cuts.length,{signal:ctrl.signal}).then(r=>{
      if(!r.ok)throw Error()
      return r.text()
   }).then(t=>{
      const [keys,...rows]=t.trim().split(/\r?\n/).map(r=>r.split(','))
      const byArea={}
      for(const row of rows){
        const [frame,,area]=row
        if(!areas[area])continue
        byArea[area]??={}
        byArea[area][frame]=Object.fromEntries(keys.map((k,i)=>[k,row[i]]))
      }
      setIndex(byArea)
   }).catch(e=>{if(e.name!=='AbortError')setIndex(false)})
   return ()=>ctrl.abort()
 },[])
 return index
}
function Still({version,i,marks,playing,focus,box}){
 const [, ,x,y,z]=areas[focus]||[]
 const transform=focus?'translate('+(50-100*x*z)+'%, '+(50-100*y*z)+'%) scale('+z+')':'none'
 const p=poses.points['v'+version]?.[i+1]
 const el=useRef()
 const [ready,exact]=useState(null)
 const poster=previewFrame(version,i)
 const seek=()=>{if(el.current.readyState>=1)el.current.currentTime=(i+.35)/30}
 useEffect(()=>{if(!playing)seek()},[i,playing])
 return <figure>
   <div className="lens" style={{transform}}>
   <video ref={el} muted playsInline preload="metadata" onSeeked={e=>exact(Math.floor(e.target.currentTime*30))} src={'v'+version+'.mp4'} onLoadedMetadata={seek} aria-label={'Animation version '+version}/>
   {poster&&!playing&&ready!==i&&<img className="frameStub" src={poster} alt=""/>}
   {box&&<svg viewBox="0 0 1280 720" className="points" aria-label="Measured area">
     <rect x={box[0]} y={box[1]} width={box[2]-box[0]} height={box[3]-box[1]} fill="none" stroke="#fff1bd" strokeWidth={2.6/z} strokeDasharray="6 3"/>
   </svg>}
   {marks&&p&&<svg viewBox="0 0 512 288" className="points" aria-label="Marked points for the eye and lamp grip">
     <line x1={p[0]} x2={p[2]} y1={p[1]} y2={p[3]} stroke="white" strokeDasharray="4 3" strokeWidth="1.4"/>
     {[0,2].map(t=><circle key={t} cx={p[t]} cy={p[t+1]} r="4" fill={t===0?'#96edff':'#ffbd5b'} stroke="#1e1511" strokeWidth="1.4"/>)}
   </svg>}
   </div>
   <figcaption>V{version} · {cuts[version-1].title}</figcaption>
 </figure>
}
export default function Study({start,close,version}){
 const [left,setLeft]=useState(()=>valid(new URL(location.href).searchParams.get('from'),version>=11&&start>=276&&start<638?10:version>=8?(start>=276&&start<638?7:6):version===7&&start>=276&&start<638?5:version>1?version-1:2))
 const [detail,lens]=useState(()=>new URL(location.href).searchParams.get('detail'))
 const [marks,show]=useState(()=>new URL(location.href).searchParams.has('marks'))
 const [right,setRight]=useState(version)
 const [match,choose]=useState(()=>new URL(location.href).searchParams.get('ref')==='old'?'real':'hikewith')
 const opts=cuts.map(c=><option key={c.id} value={c.id}>V{c.id} · {c.title}</option>)
 const ref=useRef(),timer=useRef(),pair=useRef()
 const [playing,run]=useState(false),[issue,problem]=useState(false)
 const [frame,move]=useState(start),[data,setData]=useState(null),[copied,copy]=useState(false)
 const zoomable=left>=6&&right>=6
 const focus=zoomable&&available(detail,frame)?detail:null
 const seek=n=>{run(false);move(bounded(n));copy(false)}
 function toggle(){
    problem(false);copy(false)
    if(!playing&&frame===899)move(0)
    run(!playing)
 }
 useEffect(()=>{
    if(!playing)return
    const [a,b]=pair.current.querySelectorAll('video')
    let cancel=false,raf
    function sync(){
      if(cancel)return
      if(a.ended||b.ended){seek(899);return}
      if(!b.seeking&&!a.seeking&&a.readyState>=2&&b.readyState>=2){
        const diff=b.currentTime-a.currentTime
        if(Math.abs(diff)>.056)a.currentTime=b.currentTime
        a.playbackRate=.5+Math.max(-.027,Math.min(.027,diff*.55))
        move(bounded(Math.floor(b.currentTime*30)))
      }
      raf=requestAnimationFrame(sync)
    }
    const start=frame===899?0:frame
    for(const el of [a,b]){
      el.muted=true;el.playbackRate=.5
      if(el.readyState>=1)el.currentTime=(start+.35)/30
    }
    Promise.all([a.play(),b.play()]).then(()=>{if(!cancel)sync()}).catch(()=>{
      if(!cancel){problem(true);run(false)}
    })
    return ()=>{cancel=true;cancelAnimationFrame(raf);a.pause();b.pause()}
 },[playing,left,right])
 useEffect(()=>{
   const d=ref.current
   d.showModal()
   const ctrl=new AbortController()
   fetch('frames.csv?v='+cuts.length,{signal:ctrl.signal}).then(r=>{if(!r.ok)throw Error();return r.text()}).then(t=>{
     // The generated table contains only comma-free numeric values, shot names and URLs.
     const [h,...rows]=t.trim().split(/\r?\n/).map(row=>row.split(','))
     if(rows.length!==900)throw Error()
     setData(rows.map(row=>Object.fromEntries(h.map((k,i)=>[k,row[i]]))))
   }).catch(e=>{if(e.name!=='AbortError')setData(false)})
   return ()=>{ctrl.abort();clearTimeout(timer.current);d.close()}
 },[])
 const row=data?.[frame]
 const standing=!!row?.hikewith_frame&&match==='hikewith'
 const regions=useRegionFrames()
 const bounds=useDetailScores()
 const [outline,setOutline]=useState(false)
 const sample=standing&&focus&&left>=7&&right>=7&&regions?.[focus]?.[frame+1]
 const local=sample&&sample.hikewith_frame===row.hikewith_frame&&sample['v'+left+'_brightness']&&sample['v'+right+'_brightness']?sample:null
 const box=local&&outline&&bounds?.[focus]?.box
 const link=standing?'https://www.youtube.com/watch?v=bobXwrCV0Y0&t='+Math.floor(row.hikewith_seconds)+'s':row&&(row.source_link+(row.source_link.includes('youtube.com')?'&t='+Math.floor(row.source_seconds)+'s':'#t='+row.source_seconds))
 async function share(){
    run(false)
    const url=new URL(location.href)
    url.search='?compare=1&v='+right+'&from='+left+(focus?'&detail='+focus:'')+(marks?'&marks=1':'')+(match==='real'?'&ref=old':'')+'&frame='+(frame+1)
    try{
      await navigator.clipboard.writeText(url.href)
      copy(true);clearTimeout(timer.current);timer.current=setTimeout(()=>copy(false),1900)
    }catch{window.prompt('Copy comparison link',url.href)}
 }
 return <dialog className="study" ref={ref} aria-labelledby="comparison" onClose={()=>close(frame)}
  onClick={e=>{if(e.target===ref.current)close(frame)}} onKeyDown={e=>{
    if(e.key===' '&&!e.target.closest('select,button,input')){e.preventDefault();toggle()}
    if(['ArrowRight','ArrowLeft'].includes(e.key)&&!e.target.closest('select')){e.preventDefault();seek(frame+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?30:1))}
  }}>
   <article>
     <div className="flex items-center justify-between">
        <h2 id="comparison">Frame comparison</h2>
        <button aria-label="Close comparison" className="p-2" onClick={()=>close(frame)}><X size={24}/></button>
     </div>
     <div className="choosers">
        <select aria-label="Left version" value={left} onChange={e=>{const n=+e.target.value;if(n===right)setRight(left);run(false);setLeft(n);copy(false)}}>{opts}</select>
        <select aria-label="Right version" value={right} onChange={e=>{const n=+e.target.value;if(n===left)setLeft(right);run(false);setRight(n);copy(false)}}>{opts}</select>
     </div>
     {zoomable&&<div className="lenses" aria-label="Magnify an area">
       <button aria-pressed={!focus} onClick={()=>{lens(null);copy(false)}}>Full frame</button>
       {Object.entries(areas).map(([k,[label,anchor]])=><button key={k} aria-pressed={focus===k} onClick={()=>{
         if(!available(k,frame))seek(anchor-1)
         lens(k);copy(false);show(false)
       }}>{label}</button>)}
     </div>}
     <div className="pair" ref={pair}><Still key={'left'+left} version={left} i={frame} marks={marks} focus={focus} playing={playing} box={box}/><Still key={'right'+right} version={right} i={frame} marks={marks} focus={focus} playing={playing} box={box}/></div>
     <div className="shuttle">
       <button className="playBoth" onClick={toggle} aria-label={playing?'Pause both films':'Play both at half speed'}>{playing?<Pause size={15} weight="fill"/>:<Play size={15} weight="fill"/>}<small>½×</small></button>
       <button aria-label="Previous frame" disabled={!frame} onClick={()=>seek(frame-1)}><CaretLeft size={20}/></button>
       <output>{String(frame+1).padStart(3,'0')} / 900</output>
       <button aria-label="Next frame" disabled={frame===899} onClick={()=>seek(frame+1)}><CaretRight size={20}/></button>
       <input type="range" min="1" max="900" value={frame+1} onChange={e=>seek(Number(e.target.value)-1)} aria-label="Film frame"/>
       <span>{stamp(frame/30)}</span>
       <button onClick={share} title="Copy comparison link" aria-label={copied?'Link copied':'Copy comparison link'}>{copied?<Check size={20}/>:<LinkSimple size={20}/>}</button>
     </div>
     {issue&&<p>Playback paused. You can still compare one frame at a time.</p>}
     {frame>=405&&frame<517&&<div className="marks inspect">
       <button aria-pressed={marks} onClick={()=>{lens(null);show(!marks);copy(false);if(!marks&&!poses.points.hikewith[frame+1])seek(Object.keys(poses.points.hikewith).map(Number).sort((x,y)=>Math.abs(x-frame-1)-Math.abs(y-frame-1))[0]-1)}}>{marks?'Hide marks':'Show marks'}</button>
       {marks&&<><span><b>Eye</b> · <em>Grip</em></span>{Object.keys(poses.points.hikewith).map(i=><button aria-current={+i===frame+1} onClick={()=>{seek(+i-1)}} key={i}>{i}</button>)}</>}
     </div>}
     {row?<div className="results">
       <section>
        <div className="tiny">Reference recording</div>
        {row.hikewith_frame&&<select aria-label="Reference recording" value={match} onChange={e=>{choose(e.target.value);copy(false)}}>
         <option value="hikewith">Standing lift · Hikewith</option><option value="real">Lamp sequence · WildFilmsIndia</option>
        </select>}
        <a href={link} target="_blank" rel="noreferrer">{standing?'Hikewith traveller · Varanasi':titles[row.source]} <ArrowUpRight size={16}/></a>
        <div className="sourceTime">{stamp(standing?+row.hikewith_seconds:+row.source_seconds)} · Frame {standing?row.hikewith_frame:row.source_native_frame}</div>
        {local?<><div className="areaNote">
          <p>These values cover the same rectangle in all three images. Choose Full frame to compare the entire shot.</p>
          {bounds?.[focus]?.box&&<button aria-pressed={outline} onClick={()=>setOutline(!outline)}>{outline?'Hide measured area':'Show measured area'}</button>}
        </div>
        <a href="details.csv" download><DownloadSimple size={16}/> All five areas · CSV</a></>:<>
        <p>{focus?'This is a magnified view. Measurements below cover the whole frame. ':''}Both cuts use the same clock. The Real column follows the linked recording by shot and elapsed time. The camera angles and poses vary. {row.veo_clip&&('Veo frame '+row.veo_frame+' is a synthetic '+(row.veo_clip==='row'?'group':'portrait')+' reference.')}</p>
        <a href="frames.csv" download><DownloadSimple size={16}/> All 900 frames · CSV</a></>}
       </section>
       {local?<table className="areaScores">
         <thead><tr><th>{areas[focus][0]} · {frame+1}</th><th>V{left}</th><th>V{right}</th><th>Real</th></tr></thead>
         <tbody>{localMeasures.map(([k,name])=><tr key={k}><th>{name}</th>{['v'+left,'v'+right,'hikewith'].map(v=>{
            const value=local[v+'_'+k]
            return <td key={v}>{value===''?'—':Number(value).toFixed(2)}</td>
         })}</tr>)}</tbody>
       </table>:<table>
         <thead><tr><th>Measure</th><th>V{left}</th><th>V{right}</th><th>Real</th>{row.veo_clip&&<th>Veo</th>}</tr></thead>
         <tbody>{measures.map(([k,name,u])=><tr key={k}><th>{name}</th>{['v'+left,'v'+right,standing?'hikewith':'real',...(row.veo_clip?['veo']:[])].map(v=><td key={v}>{Number(row[v+'_'+k]).toFixed(1)}{u}</td>)}</tr>)}</tbody>
       </table>}
     </div>:<p>{data===false?'The measurement table could not load. You can still step through both films.':'Loading measurements…'}</p>}
   </article>
 </dialog>
}
