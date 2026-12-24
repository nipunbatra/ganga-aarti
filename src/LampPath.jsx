import React,{useEffect,useState} from 'react'
import {ArrowUpRight,DownloadSimple} from '@phosphor-icons/react'
const colours=['#fff5e2','#93bcd1','#ffae54']
const names=['Recording','V10','V12']
const columns=[2,5,8]
const points=(r,c)=>r[c]===''?null:[Number(r[c]),Number(r[c+1])]
const pos=(i,y)=>[16+3.5*i,12+(y-150)*.39]
const avg=(rows,k)=>rows.filter(row=>row[k]!=='').reduce((s,r)=>s+Number(r[k]),0)/rows.filter(r=>r[k]!=='').length
export default function LampPath(){
 const [rows,load]=useState(null), [at,seek]=useState(16)
 useEffect(()=>{
   const c=new AbortController()
   fetch('lamp-path.csv?v=12',{signal:c.signal}).then(r=>r.text()).then(text=>{
    const data=text.trim().split(/\r?\n/).slice(1).map(r=>r.split(','))
    if(data.length===129)load(data)
   }).catch(()=>{})
   return ()=>c.abort()
 },[])
 function scrub(e){const r=e.currentTarget.getBoundingClientRect();seek(Math.min(128,Math.max(0,Math.round(((e.clientX-r.left)*480/r.width-16)/3.5))))}
 if(!rows)return null
 const row=rows[at], f=Number(row[0])
 return <section className="poseBlock trace" id="lamp-path">
   <h3>When does the lamp rise?</h3>
   <p>Each line follows the height of the first lamp’s flames in the wide shot. A spectator blocks the recording for nine frames. Drag across the chart to inspect the movement.</p>
   <div className="key">{names.map((name,j)=><span key={name} style={{color:colours[j]}}>{name}</span>)}</div>
   <svg viewBox="0 0 480 176" role="img" aria-label="Flame height in the recording, V10 and V12, from frame 277 to 405"
     onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);scrub(e)}}
     onPointerMove={e=>{if(e.buttons!==1)return;scrub(e)}}>
     <rect x="133.25" width="31.5" height="166" fill="#ffffff09"/>
     {[20,88,156].map(y=><path key={y} stroke="#373640" d={'M16 '+y+'H464'}/>)}
     {columns.map((c,j)=><path key={c} fill="none" stroke={colours[j]} strokeWidth={j===0?3:2.2} strokeDasharray={j===1?'5 3':undefined}
       d={rows.map((r,i)=>{const pt=points(r,c);return pt?(i&&points(rows[i-1],c)?'L':'M')+pos(i,pt[1]).join(' '):''}).join(' ')}/>)}
     <path d={'M'+(16+3.5*at)+' 4v162'} stroke="#fff" opacity=".6"/>
     {columns.map((c,j)=>{const q=points(row,c);if(!q)return null;const [x,y]=pos(at,q[1]);return <circle key={j} cx={x} cy={y} r="4.6" stroke="#19171a" strokeWidth="1.6" fill={colours[j]}/>})}
   </svg>
   <input type="range" aria-label="Lamp path frame" value={f} min="277" max="405" onChange={e=>seek(Number(e.target.value)-277)}/>
   <div className="tick"><span>277</span><output>Frame {f}</output><span>405</span></div>
   <p>{row[2]===''?'The flame is hidden in the recording.':'Distance to the recording in this frame is '+Math.round(+row[11])+' px for V10 and '+Math.round(+row[12])+' px for V12.'} The mean distance across {rows.filter(r=>r[11]!==''&&r[12]!=='').length} visible frames fell from {avg(rows,11).toFixed(1)} to {avg(rows,12).toFixed(1)} px. This measures position in both directions at 1280 × 720.</p>
   <div className="flex flex-wrap gap-x-6">
     <a href={'?compare=1&v=12&from=10&detail=performer&frame='+f}>Compare frame {f} <ArrowUpRight size={14}/></a>
     <a href="lamp-path.csv" download><DownloadSimple size={15}/>Flame positions</a>
     <a href={'https://www.youtube.com/watch?v=bobXwrCV0Y0&t='+Math.floor((+row[1]-1)/30)+'s'} target="_blank" rel="noreferrer">Recording <ArrowUpRight size={14}/></a>
   </div>
 </section>
}
