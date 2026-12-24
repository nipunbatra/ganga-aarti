import {cuts,latest,valid,previewFrame} from './cuts'
import History from './History'
import Study from './Study'
import React,{useRef,useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Play,ArrowUpRight,Columns,LinkSimple,Check,DownloadSimple,BookOpenText,X,ArrowCounterClockwise} from '@phosphor-icons/react'
const original=[
  [0,'A floating diya'],[135,'The ghats'],[276,'Seven lamps'],[405,'Brass & flame'],
  [517,'The offering'],[638,'From above'],[749,'Blue hour']
]
const updated=[
  [0,'A floating diya'],[135,'The ghats'],[276,'Seven lamps'],[405,'Brass & flame'],
  [517,'The lift'],[638,'The gathering'],[749,'Night on the river']
]
const standing=[updated[0],updated[1],[276,'Along the line'],[405,'Overhead'],[517,'The return'],updated[5],updated[6]]
const rate=30
const pad=x=>String(x).padStart(2,'0')
const at=i=>Math.max(0,Math.min(899,Math.round(i)))
const start=at((Number(new URL(location.href).searchParams.get('frame'))||1)-1)
const query=new URL(location.href).searchParams
const initial=valid(query.get('v'),latest)
const comparing=query.get('compare')==='1'
const coverFrame=[9,12].includes(initial)?548:493
const url='https://github.com/nipunbatra/ganga-aarti'
function Notes({close}){
 const d=useRef()
 useEffect(()=>{const el=d.current;el.showModal();return ()=>el.close()},[])
 return <dialog ref={d} onClose={close} onClick={e=>{if(e.target===d.current)close()}} aria-labelledby="notes">
   <article>
    <div className="flex items-center justify-between"><div className="tiny">Film notes</div><button aria-label="Close film notes" className="p-2" onClick={close}><X size={23}/></button></div>
    <h2 id="notes">Ganga Aarti</h2>
    <p>At Dashashwamedh Ghat in Varanasi, priests offer light to the Ganga each evening. The ceremony brings together incense, flowers, bells and the sweeping movement of tiered brass lamps.</p>
    <p>This short imagines a view from the water. It condenses the ceremony into seven shots. The architecture and choreography are artistic interpretations.</p>
    <h3>Making the film</h3>
    <p>Python builds the ghats and animates the figures in Blender. V5 renders all seven shots in Blender Cycles, including the smoke, cloth and river reflections. The first diya tilts with the same waves that break up its reflection. The second cut uses the MediaPipe canonical face mesh. From V3, the figures use reshaped geometry from Infinite, a 3D head scan by Lee Perry-Smith, with modeled eyes, hair and facial details.</p>
    <p>The water, bells and crowd are generated sound effects from Sound. Each web copy is 1080p with optional captions. V5 through V7 use 720p renders. From V8 the overhead hold renders at 1080p. The other six shots use 720p frames scaled for the web.</p>
    <h3>From blue hour to firelight</h3>
    <p>In the first cut the priests stand against a violet sky. In the second they kneel, lower the brass lamps toward the flowers and lift them again. In V6, the middle three shots follow a standing priest who raises the lamp above his eyes with both hands. The camera moves from the edge of the platform to a place among the spectators. V7 carries that standing gesture into the wider views. V8 replaces the overhead close shot with new faces, fingers and sleeves. V9 brings the same features to the two adjacent views and fills in the audience beside the water. V10 changes how the priest balances the lamp and how the light falls across his face. V11 adds small finger and mouth movements. V12 follows the new swing from the line into the crowd. V13 returns to the face and the last ring of fire. V14 brings the smoke closer to the flame and breaks up the light along the rim.</p>
    <p>Each film frame is paired with a moment from one of four recordings. For frames 277–638 you can also select the standing lift in a fifth recording. The measurements describe light, color and movement. They cannot measure how well the animation captures the ceremony.</p>
    <a href="https://www.youtube.com/watch?v=bobXwrCV0Y0&t=61s" target="_blank" rel="noreferrer">Hikewith traveller · Standing lift <ArrowUpRight/></a>
    <a href="https://www.youtube.com/watch?v=6uj1Avbvleg" target="_blank" rel="noreferrer">WildFilmsIndia · Floating diya <ArrowUpRight/></a>
    <a href="https://www.youtube.com/watch?v=hIuCUh07hsY" target="_blank" rel="noreferrer">WildFilmsIndia · Lamp sequence <ArrowUpRight/></a>
    <a href="https://commons.wikimedia.org/wiki/File:Ganga_aarti_at_Varanasi.webm" target="_blank" rel="noreferrer">Kasyap · From the river <ArrowUpRight/></a>
    <a href="https://commons.wikimedia.org/wiki/File:Ganga_aarti.webm" target="_blank" rel="noreferrer">Davide Mauro · On the ghat <ArrowUpRight/></a>
    <a href="frames.csv" download><DownloadSimple/> Download frame measurements</a>
    <a href="https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/LeePerrySmith" target="_blank" rel="noreferrer">Infinite · Lee Perry-Smith, via Three.js <ArrowUpRight/></a>
    <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">Head scan license · CC BY 3.0 <ArrowUpRight/></a>
    <h3>Further reading</h3>
    <a href="https://kashi.gov.in/listing-details/dashashwamedh-ghat" target="_blank" rel="noreferrer">Kashi · Dashashwamedh Ghat <ArrowUpRight/></a>
    <a href="https://www.gangasevanidhi.in/about/religious_spiritual_programs" target="_blank" rel="noreferrer">Ganga Seva Nidhi · Evening worship <ArrowUpRight/></a>
   </article>
 </dialog>
}
function Film(){
 const v=useRef(),timer=useRef(),pending=useRef(start),resume=useRef(false)
 const [version,setVersion]=useState(initial)
 const [study,setStudy]=useState(comparing?(query.has('frame')?start:coverFrame):null)
 const src='v'+version+'.mp4', shots=version>=6?standing:version>=2?updated:original
 const [frame,setFrame]=useState(start),[opened,setOpened]=useState(query.has("frame")&&!comparing)
 const [notes,setNotes]=useState(false),[copied,setCopied]=useState(false)
 const [end,setEnd]=useState(false),[bad,setBad]=useState(false),[wait,setWait]=useState(false)
 const [running,setRunning]=useState(false)
 const current=shots.findLastIndex(([f])=>f<=frame)
 function observe(){
   const el=v.current
   if(el&&!el.seeking&&pending.current===null)setFrame(at(Math.floor(el.currentTime*rate+.00001)))
 }
 function ready(){
   const el=v.current
   if(el.readyState>=1&&pending.current!==null){
     el.currentTime=(pending.current+.3)/rate;pending.current=null
     if(resume.current){resume.current=false;el.play().catch(()=>setWait(false))}
   }
 }
 function jump(i,go=false){
   const el=v.current
   if(!go)el.pause()
   pending.current=at(i);setFrame(pending.current)
   setOpened(true);setEnd(false);ready()
   if(go)el.play().catch(e=>{if(e.name!=='AbortError')setWait(false)})
 }
 function writeAddress(ver,i,mode=false){
   const u=new URL(location.href)
   u.search=mode?'?compare=1&v='+ver:'?v='+ver
   if(i!==null)u.searchParams.set('frame',i+1)
   history.replaceState(null,'',u)
 }
 function swap(n){
   if(version===n)return
   const el=v.current
   const here=opened?(pending.current??at(Math.floor(el.currentTime*rate+.00001))):0
   const playing=!el.paused||resume.current
   el.pause();pending.current=here;resume.current=playing
   setFrame(here);setVersion(n);setWait(opened);setBad(false);setEnd(false);setCopied(false)
   writeAddress(n,opened?here:null)
 }
 function compare(){
   const el=v.current
   const f=opened?at(Math.floor(el.currentTime*rate+.00001)):[9,12].includes(version)?548:493
   el.pause();setStudy(f);writeAddress(version,f,true)
 }
 function closeCompare(i){
   setStudy(null);jump(i);writeAddress(version,i)
 }
 function play(){jump(end?0:frame,true)}
 function handleNotes(){v.current.pause();setNotes(true)}
 async function share(){
   const link=new URL(location.href)
   link.search='?v='+version;link.searchParams.set('frame',opened?frame+1:[9,12].includes(version)?549:494)
   try{
     await navigator.clipboard.writeText(link.href)
     setCopied(true);clearTimeout(timer.current);timer.current=setTimeout(()=>setCopied(false),1900)
   }catch{window.prompt('Copy this frame link',link.href)}
 }
 useEffect(()=>{
   const key=e=>{
     if(notes||study!==null||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('video,input,select'))return
     if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();v.current.paused?play():v.current.pause()}
     if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(frame+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?rate:1))}
   }
   window.addEventListener('keydown',key)
   return ()=>window.removeEventListener('keydown',key)
 })
 useEffect(()=>{
   let id
   if(running){const loop=()=>{observe();id=requestAnimationFrame(loop)};loop()}
   return ()=>cancelAnimationFrame(id)
 },[running])
 useEffect(()=>()=>clearTimeout(timer.current),[])
 return <main>
   <header className="flex items-center justify-between">
    <a href="./" className="identity flex items-center"><img width="36" height="36" alt="" src="flame.svg"/>India in Motion</a>
    <nav className="flex items-center">
     <a className="history-link" href="#changes">Scores &amp; changes</a>
     <button onClick={handleNotes}><BookOpenText size={18}/> Film notes</button>
     <a href={src} download={'Ganga-Aarti-v'+version+'.mp4'} aria-label="Download the 1080p film"><DownloadSimple size={19}/><span>Download</span></a>
    </nav>
   </header>
   <section className="feature grid items-center">
     <div className="intro">
      <div className="location tiny flex items-center">Varanasi, India</div>
      <h1>Ganga <em>Aarti</em></h1>
     </div>
     <div className="screen relative overflow-hidden">
       <video ref={v} playsInline controls={opened} src={src} poster={!running&&opened?previewFrame(version,frame):undefined} preload={study!==null?'none':opened?'auto':'metadata'}
       aria-label="Ganga Aarti, an animated film set in Varanasi" onLoadedMetadata={ready}
       onPlay={()=>{setEnd(false);setRunning(true)}} onPause={()=>{observe();setRunning(false);setWait(false)}}
       onSeeked={()=>{observe();setWait(false)}} onWaiting={()=>setWait(true)} onPlaying={()=>setWait(false)}
       onError={()=>setBad(true)} onEnded={()=>{setEnd(true);setFrame(899);setOpened(false);setRunning(false)}}>
       <track kind="captions" src="sound.vtt" srcLang="en" label="English"/>
       </video>
       {!opened&&<button onClick={play} className="cover absolute inset-0" aria-label={end?'Replay film':'Play film'}>
         <img src={version>=2?'v'+version+'-cover.jpg':'cover.jpg'} className="absolute inset-0 h-full w-full object-cover" alt="A priest holds out a tiered brass lamp on the bank of the Ganga"/>
         <span className="call flex items-center absolute">
           <i className="grid place-items-center">{end?<ArrowCounterClockwise weight="bold" size={21}/>:<Play weight="fill" size={21}/>}</i>
           {end?'Replay film':'Play film'} <span className="time">00:30</span>
         </span>
       </button>}
       {wait&&opened&&!bad&&<span className="loading">Loading film…</span>}
       {bad&&<div className="problem absolute inset-0 grid place-content-center gap-4"><p>The film could not load.</p><button onClick={()=>{setBad(false);pending.current=frame;v.current.load()}}>Try again</button><a href={src}>Open video</a></div>}
     </div>
     <div className="details">
      <p>A diya drifts on the Ganga. As bells ring across Dashashwamedh Ghat, seven priests lift their lamps.</p>
      <div className="name"><strong>{cuts[version-1].title}</strong><span>{cuts[version-1].method}</span></div>
      <div className="cuts"  role="group" aria-label="Film version">
       {cuts.map(c=><button aria-label={'V'+c.id+' · '+c.title} key={c.id} aria-pressed={version===c.id} onClick={()=>swap(c.id)}><span>V{c.id}</span></button>)}
      </div>
      <button onClick={compare} className="compare flex items-center"><Columns size={19}/>Compare frames</button>
      <button onClick={share} className="share flex items-center" aria-live="polite">{copied?<Check size={18}/>:<LinkSimple size={18}/>}{copied?'Link copied':'Copy frame link'}</button>
      <div className="extras">
        {version>=6&&<a href={version>=8?'v'+version+'-lift.mp4':'standing-lift.mp4'} onClick={()=>v.current.pause()}>Watch the lift · 12 s <ArrowUpRight size={13}/></a>}
        <a href="#scores">Frame scores ↓</a>
        {version>=12&&<a href="#lamp-path">Trace the first lamp ↓</a>}
        {version>=13&&<a href={'v10-v'+version+'.mp4'} onClick={()=>v.current.pause()}>V10 vs V{version} · 24 s <ArrowUpRight size={13}/></a>}
      </div>
     </div>
   </section>
   <section className="reel" aria-label="Jump to a scene">
    <div className="flex items-center justify-between">
     <h2>Scenes</h2>
     <span className="indicator tiny">{pad(current+1)} <span>/ 07</span></span>
    </div>
    <div className="strip grid">
     {shots.map(([i,label],n)=><button key={label} aria-current={n===current?'true':undefined} onClick={()=>{
         jump(i,true)
         if(v.current.getBoundingClientRect().top<0)v.current.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
       }}>
       <div className="thumb relative overflow-hidden"><img src={(version>=2?'v'+version+'-':'shot-')+(n+1)+'.jpg'} alt=""/><span className="absolute time">00:{(i/rate).toFixed(1).padStart(4,'0')}</span></div>
       <span className="chapter">{label}</span>
     </button>)}
    </div>
   </section>
   <History/>
   <footer className="flex items-center justify-between">
     <span>Animated short · 30 seconds · 30 fps</span>
     <a href={url} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16}/></a>
   </footer>
   {study!==null&&<Study version={version} start={study} close={closeCompare}/>}
   {notes&&<Notes close={()=>setNotes(false)}/>}
 </main>
}
createRoot(document.getElementById('film')).render(<Film/>)
