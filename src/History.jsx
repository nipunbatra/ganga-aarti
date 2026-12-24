import React,{useEffect,useState} from 'react'
import {ArrowUpRight,DownloadSimple} from '@phosphor-icons/react'
import {cuts} from './cuts'
const labels={luma:'Brightness',contrast:'Contrast',motion:'Frame change',edge:'Edge strength',shadows_pct:'Shadows (pp)',highlights_pct:'Highlights (pp)',span:'Tonal range',red_minus_blue:'Red minus blue'}
const choices={youtube:'Hikewith · 362 frames',overhead:'Overhead vs Hikewith · 112 frames',recordings:'Recordings · 900 frames',synthetic:'Veo · 362 frames',portrait:'Portrait vs Veo · 112 frames',ritual:'Portrait vs recording · 112 frames'}
export default function History(){
 const [section,set]=useState('youtube'), [scores,load]=useState(null)
 useEffect(()=>{fetch('scores.json?v='+cuts.length).then(r=>r.json()).then(load).catch(()=>load(false))},[])
 const headers=cuts.map(c=><th key={c.id}>V{c.id}</th>)
 return <section className="journal" id="changes">
   <div>
    <h2>Change log</h2>
    {[...cuts].reverse().map(c=><section className="entry" key={c.id}>
     <a href={'?v='+c.id+'&frame=494'}><span>V{c.id}</span>{c.title} <ArrowUpRight size={15}/></a>
     <p>{c.change}</p>
    </section>)}
   </div>
   <div id="scores">
    <h2>Frame scores</h2>
    <select value={section} onChange={e=>set(e.target.value)} aria-label="Scoring reference">
     {Object.entries(choices).map(([k,v])=><option key={k} value={k}>{v}</option>)}
    </select>
    <p>Each score is the average absolute gap to the reference. Lower is closer. “pp” means percentage points. Gold marks the smallest gap for each measure. A close match here can still have unrealistic hands or faces.</p>
    {scores?.[section]?.luma.length===cuts.length?<table><thead><tr><th>Measure</th>{headers}</tr></thead><tbody>
     {Object.keys(labels).map(k=><tr key={k}><th>{labels[k]}</th>
       {scores[section][k].map((v,i,a)=><td className={v===Math.min(...a)?'best':''} key={i}>{v.toFixed(2)}</td>)}
     </tr>)}
    </tbody></table>:<p>{scores===false?'The CSV contains the measurements.':'Loading scores…'}</p>}
    <details>
     <summary>How do the people look?</summary>
     <p>A visual review of frames 406–517, checked at the beginning, middle and end of each shot. These are editorial judgments. A 0 means absent or implausible, 1 means visibly simplified, 2 means plausible with visible flaws, and 3 means convincing throughout the shot.</p>
     <table><thead><tr><th>Detail</th>{headers}</tr></thead><tbody>
     {['Face and hair','Hand contact','Posture','Cloth and folds'].map((label,i)=><tr key={i}><th>{label}</th>{cuts.map(c=><td key={c.id}>{c.grades[i]}</td>)}</tr>)}
     </tbody></table>
    </details>
    <p>Veo supplied two synthetic lighting and pose references. The films contain no Veo footage. The five recordings show different angles and gestures. The Hikewith comparison follows the standing lift. The Veo portrait follows a kneeling priest.</p>
    <div className="flex flex-wrap gap-6">
      <a href="frames.csv" download><DownloadSimple size={16}/>Frame data</a>
      <a href="https://github.com/nipunbatra/ganga-aarti#frame-study" rel="noreferrer" target="_blank">Method <ArrowUpRight size={15}/></a>
    </div>
   </div>
 </section>
}
