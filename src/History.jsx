import LampPath from './LampPath'
import React,{useEffect,useState} from 'react'
import {ArrowUpRight,DownloadSimple} from '@phosphor-icons/react'
import {cuts,latest} from './cuts'
import {People} from './Details'
import poses from './poses.json'
const labels={luma:'Brightness',contrast:'Contrast',motion:'Frame change',edge:'Edge strength',shadows_pct:'Shadows (pp)',highlights_pct:'Highlights (pp)',span:'Tonal range',red_minus_blue:'Red minus blue'}
const choices={youtube:'Hikewith · 362 frames',overhead:'Overhead vs Hikewith · 112 frames',recordings:'Recordings · 900 frames',synthetic:'Veo · 362 frames',portrait:'Portrait vs Veo · 112 frames',ritual:'Portrait vs recording · 112 frames'}
const shotNames=['Floating diya','Approach by boat','Along the line','Overhead','The return','Gathering','Night on the river']
const sampleFrames=[43,209,354,494,549,694,785]
export default function History(){
 const [section,set]=useState('youtube'), [scores,load]=useState(null)
 useEffect(()=>{fetch('scores.json?v='+cuts.length).then(r=>r.json()).then(load).catch(()=>load(false))},[])
 const [ref,select]=useState('hikewith')
 const result=poses.summary[ref]
 const poseLink=i=>'?compare=1&v='+latest+'&from=7&marks=1&frame='+i
 const index=section.startsWith('shot')?Number(section.slice(4))-1:-1
 const lamp=index>=2&&index<=4
 const headers=cuts.map(c=><th key={c.id}>V{c.id}</th>)
 return <section className="journal" id="changes">
   <div>
    <h2>Change log</h2>
    {[...cuts].reverse().map(c=><section className="entry" key={c.id}>
     <a href={'?v='+c.id+'&frame='+(c.id===7?694:[9,12].includes(c.id)?549:494)}><span>V{c.id}</span>{c.title} <ArrowUpRight size={15}/></a>
     <p>{c.change}</p>
    </section>)}
   </div>
   <div id="scores" style={{'--measure-width':(115+cuts.length*49)+'px'}}>
    <h2>Frame scores</h2>
    <select value={section} onChange={e=>set(e.target.value)} aria-label="Scoring reference">
     {Object.entries(choices).map(([k,v])=><option key={k} value={k}>{v}</option>)}
     <optgroup label="By scene">{shotNames.map((name,i)=><option value={'shot'+(i+1)} key={i}>{'0'+(i+1)+' · '+name}</option>)}</optgroup>
    </select>
    {index>=0&&<p>Reference by {lamp?'Hikewith traveller':index===0?'WildFilmsIndia':index===5?'Davide Mauro':'Kasyap'}. <a href={'?compare=1&v='+latest+'&from='+(lamp?7:6)+'&frame='+sampleFrames[index]}>Compare frame {sampleFrames[index]} <ArrowUpRight size={13}/></a></p>}
    <p>Each score is the average absolute gap to the reference. Lower is closer. “pp” means percentage points. Gold marks the smallest gap for each measure. Scroll across the tables for earlier versions. A close match here can still have unrealistic hands or faces.</p>
    {scores?.[section]?.luma.length===cuts.length?<table><thead><tr><th>Measure</th>{headers}</tr></thead><tbody>
     {Object.keys(labels).map(k=><tr key={k}><th>{labels[k]}</th>
       {scores[section][k].map((v,i,a)=><td className={v===Math.min(...a)?'best':''} key={i}>{v.toFixed(2)}</td>)}
     </tr>)}
    </tbody></table>:<p>{scores===false?'The CSV contains the measurements.':'Loading scores…'}</p>}
    <People/>
    <LampPath/>
    <section className="poseBlock" id="pose">
     <h3>How high is the lamp?</h3>
     <select value={ref} aria-label="Pose reference" onChange={e=>select(e.target.value)}>
        <option value="hikewith">Standing hold · Hikewith</option>
        <option value="veo">Kneeling sweep · Veo</option>
     </select>
     <p>Across five hand-marked frames the grip averages {Math.abs(result.height)}% of the picture height {result.height>0?'above':'below'} the eyes in this reference. The two gestures have different targets.</p>
     <table><thead><tr><th>Gap</th>{headers}</tr></thead>
       <tbody>{[['Height','gap'],['Position','distance']].map(([name,k])=><tr key={k}><th>{name}</th>{result[k].map((v,i,a)=><td key={i} className={v===Math.min(...a)?'best':''}>{v.toFixed(1)}</td>)}</tr>)}</tbody>
     </table>
     <p>Height measures how far the grip is above or below the eyes. Position measures where both points fall in the picture. Both gaps use a percentage of frame height. Lower is closer. Small differences can come from marking by hand.</p>
     <div className="marks"><span>See marks</span>{Object.keys(poses.points.hikewith).map(i=><a key={i} href={poseLink(i)}>{i}</a>)}</div>
    </section>
    <details>
     <summary>How do the people look?</summary>
     <p>A visual review of frames 406–517, checked at the beginning, middle and end of each shot. These are editorial judgments. A 0 means absent or implausible, 1 means visibly simplified, 2 means plausible with visible flaws, and 3 means convincing throughout the shot.</p>
     <table><thead><tr><th>Detail</th>{headers}</tr></thead><tbody>
     {['Face and hair','Hand contact','Posture','Cloth and folds'].map((label,i)=><tr key={i}><th>{label}</th>{cuts.map(c=><td key={c.id}>{c.grades[i]}</td>)}</tr>)}
     </tbody></table>
     <p>The forearm checks for V7 and V10 follow each rig before smoothing. In each set of 10,710 measurements, 95% were within 0.95 mm of the intended overlap. A steady wrist can still look rigid.</p>
     <p>From V8, the close shot uses fourteen newly modeled grips. On each hand, vertices lie within 0.75 mm of the brass in 20 or 21 of 24 sectors around the rail before smoothing. In V8 through V10 the hands move as a single grip and the wrist seam can show in close-up.</p>
     <p>V9 follows a corner of a raised phone for 121 frames. Its fitted path differs from the hand-marked reference by 0.47 pixels on average at 1280 × 720. This tests framing only.</p>
     <p>The V12 check found six wrist positions where the hand overlaps the arm by less than planned, all during frames 277–279. The smallest overlap was 4.86 mm.</p>
     <a href="phone.csv" download><DownloadSimple size={16}/>Phone path</a>
     <br/><a href="wrists.csv" download><DownloadSimple size={16}/>V7 wrists</a> <a href="wrists-v10.csv" download><DownloadSimple size={16}/>V10 wrists</a> <a href="wrists-v12.csv" download><DownloadSimple size={16}/>V12 wrists</a>
    </details>
    <p>Veo supplied two synthetic lighting and pose references. The films contain no Veo footage. The five recordings show different angles and gestures. The Hikewith comparison follows the standing lift. The Veo portrait follows a kneeling priest.</p>
    <div className="flex flex-wrap gap-6">
      <a href="pose.csv" download><DownloadSimple size={16}/>Pose data</a>
      <a href="frames.csv" download><DownloadSimple size={16}/>Frame data</a>
      <a href="https://github.com/nipunbatra/ganga-aarti#frame-study" rel="noreferrer" target="_blank">Method <ArrowUpRight size={15}/></a>
    </div>
   </div>
 </section>
}
