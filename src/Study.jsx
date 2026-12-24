import {cuts,valid} from './cuts'
import poses from './poses.json'
import React,{useEffect,useRef,useState} from 'react'
import {CaretLeft,CaretRight,X,ArrowUpRight,DownloadSimple,LinkSimple,Check} from '@phosphor-icons/react'

const titles={A:'From the river · Kasyap',B:'On the ghat · Davide Mauro',D:'Floating diya · WildFilmsIndia',E:'Lamp sequence · WildFilmsIndia'}
const measures=[
 ['luma','Brightness',''],['contrast','Contrast',''],['shadows_pct','Shadows','%'],['highlights_pct','Highlights','%'],
 ['span','Tonal range',''],['red_minus_blue','Red minus blue',''],['edge','Edge strength',''],['motion','Frame change','']
]
const stamp=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')
const bounded=n=>Math.max(0,Math.min(899,n))
function Still({version,i,marks}){
 const p=poses.points['v'+version]?.[i+1]
 const el=useRef()
 const seek=()=>{if(el.current.readyState>=1)el.current.currentTime=(i+.35)/30}
 useEffect(seek,[i])
 return <figure>
   <video ref={el} muted playsInline preload="auto" src={'v'+version+'.mp4'} onLoadedMetadata={seek} aria-label={'Animation version '+version}/>
   {marks&&p&&<svg viewBox="0 0 512 288" className="points" aria-label="Marked points for the eye and lamp grip">
     <line x1={p[0]} x2={p[2]} y1={p[1]} y2={p[3]} stroke="white" strokeDasharray="4 3" strokeWidth="1.4"/>
     {[0,2].map(t=><circle key={t} cx={p[t]} cy={p[t+1]} r="4" fill={t===0?'#96edff':'#ffbd5b'} stroke="#1e1511" strokeWidth="1.4"/>)}
   </svg>}
   <figcaption>V{version} · {cuts[version-1].title}</figcaption>
 </figure>
}
export default function Study({start,close,version}){
 const [left,setLeft]=useState(()=>valid(new URL(location.href).searchParams.get('from'),version>1?version-1:2))
 const [marks,show]=useState(()=>new URL(location.href).searchParams.has('marks'))
 const [right,setRight]=useState(version)
 const [match,choose]=useState(()=>new URL(location.href).searchParams.get('ref')==='old'?'real':'hikewith')
 const opts=cuts.map(c=><option key={c.id} value={c.id}>V{c.id} · {c.title}</option>)
 const ref=useRef(),timer=useRef()
 const [frame,move]=useState(start),[data,setData]=useState(null),[copied,copy]=useState(false)
 const seek=n=>{move(bounded(n));copy(false)}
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
 const link=standing?'https://www.youtube.com/watch?v=bobXwrCV0Y0&t='+Math.floor(row.hikewith_seconds)+'s':row&&(row.source_link+(row.source_link.includes('youtube.com')?'&t='+Math.floor(row.source_seconds)+'s':'#t='+row.source_seconds))
 async function share(){
    const url=new URL(location.href)
    url.search='?compare=1&v='+right+'&from='+left+(marks?'&marks=1':'')+(match==='real'?'&ref=old':'')+'&frame='+(frame+1)
    try{
      await navigator.clipboard.writeText(url.href)
      copy(true);clearTimeout(timer.current);timer.current=setTimeout(()=>copy(false),1900)
    }catch{window.prompt('Copy comparison link',url.href)}
 }
 return <dialog className="study" ref={ref} aria-labelledby="comparison" onClose={()=>close(frame)}
  onClick={e=>{if(e.target===ref.current)close(frame)}} onKeyDown={e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();seek(frame+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?30:1))}
  }}>
   <article>
     <div className="flex items-center justify-between">
        <h2 id="comparison">Frame comparison</h2>
        <button aria-label="Close comparison" className="p-2" onClick={()=>close(frame)}><X size={24}/></button>
     </div>
     <div className="choosers">
        <select aria-label="Left version" value={left} onChange={e=>{const n=+e.target.value;if(n===right)setRight(left);setLeft(n);copy(false)}}>{opts}</select>
        <select aria-label="Right version" value={right} onChange={e=>{const n=+e.target.value;if(n===left)setLeft(right);setRight(n);copy(false)}}>{opts}</select>
     </div>
     <div className="pair"><Still key={'left'+left} version={left} i={frame} marks={marks}/><Still key={'right'+right} version={right} i={frame} marks={marks}/></div>
     <div className="shuttle">
       <button aria-label="Previous frame" disabled={!frame} onClick={()=>seek(frame-1)}><CaretLeft size={20}/></button>
       <output>{String(frame+1).padStart(3,'0')} / 900</output>
       <button aria-label="Next frame" disabled={frame===899} onClick={()=>seek(frame+1)}><CaretRight size={20}/></button>
       <input type="range" min="1" max="900" value={frame+1} onChange={e=>seek(Number(e.target.value)-1)} aria-label="Film frame"/>
       <span>{stamp(frame/30)}</span>
       <button onClick={share} title="Copy comparison link" aria-label={copied?'Link copied':'Copy comparison link'}>{copied?<Check size={20}/>:<LinkSimple size={20}/>}</button>
     </div>
     {frame>=405&&frame<517&&<div className="marks inspect">
       <button aria-pressed={marks} onClick={()=>{show(!marks);copy(false);if(!marks&&!poses.points.hikewith[frame+1])seek(Object.keys(poses.points.hikewith).map(Number).sort((x,y)=>Math.abs(x-frame-1)-Math.abs(y-frame-1))[0]-1)}}>{marks?'Hide marks':'Show marks'}</button>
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
        <p>Both cuts use the same clock. The Real column follows the linked recording by shot and elapsed time. The camera angles and poses vary. {row.veo_clip&&('Veo frame '+row.veo_frame+' is a synthetic '+(row.veo_clip==='row'?'group':'portrait')+' reference.')}</p>
        <a href="frames.csv" download><DownloadSimple size={16}/> All 900 frames · CSV</a>
       </section>
       <table>
         <thead><tr><th>Measure</th><th>V{left}</th><th>V{right}</th><th>Real</th>{row.veo_clip&&<th>Veo</th>}</tr></thead>
         <tbody>{measures.map(([k,name,u])=><tr key={k}><th>{name}</th>{['v'+left,'v'+right,standing?'hikewith':'real',...(row.veo_clip?['veo']:[])].map(v=><td key={v}>{Number(row[v+'_'+k]).toFixed(1)}{u}</td>)}</tr>)}</tbody>
       </table>
     </div>:<p>{data===false?'The measurement table could not load. You can still step through both films.':'Loading measurements…'}</p>}
   </article>
 </dialog>
}
