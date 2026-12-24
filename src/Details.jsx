import React,{useState,useEffect} from 'react'
import {ArrowUpRight,DownloadSimple} from '@phosphor-icons/react'
import {latest} from './cuts'
export const areas={
 face:['Face',494,.493,.633,4.9],
 hands:['Hands',462,.502,.489,5.2],
 lamp:['Lamp',494,.535,.254,2.52],
 crowd:['Crowd',549,.184,.727,2.72],
 performer:['Lamp line',354,.337,.512,2.0],
}
export const available=(area,i)=>area==='face'||area==='hands'||area==='lamp'?i>=405&&i<517:area==='crowd'?i>=517&&i<638:area==='performer'&&i>=276&&i<405
export const detailLink=(area,v=latest)=>'?compare=1&v='+v+'&from='+(v>10?10:7)+'&detail='+area+'&frame='+areas[area][1]
export function useDetailScores(){
 const [details,store]=useState(null)
 useEffect(()=>{
  const controller=new AbortController()
  fetch('details.json?v='+latest,{signal:controller.signal}).then(r=>r.json()).then(store).catch(()=>store(false))
  return ()=>controller.abort()
 },[])
 return details
}
export function People(){
 const [region,set]=useState([9,12].includes(latest)?'crowd':latest===13?'lamp':'face')
 const data=useDetailScores()?.[region]
 const versions=Object.keys(data?.gap||{})
 return <section className="people">
   <h3>People and lamps</h3>
   <div className="lenses">{Object.entries(areas).map(([k,[title]])=><button key={k} aria-pressed={region===k} onClick={()=>set(k)}>{title}</button>)}</div>
   {data&&<>
     <p>Average gap to the recording in a fixed area of each picture, frames {data.frames[0]}–{data.frames[1]}. Lower is closer. Light and movement can match even when anatomy looks wrong.</p>
     <table><thead><tr><th>Local measure</th>{versions.map(v=><th key={v}>{v.toUpperCase()}</th>)}</tr></thead>
       <tbody>{[['Brightness','brightness'],['Contrast','contrast'],['Edge strength','edge'],['Frame change','change']].map(([label,k])=>{
        const best=Math.min(...versions.map(v=>data.gap[v][k]))
        return <tr key={k}><th>{label}</th>{versions.map(v=><td key={v} className={data.gap[v][k]===best?'best':''}>{data.gap[v][k].toFixed(2)}</td>)}</tr>
       })}</tbody>
     </table>
   </>}
   <div className="flex flex-wrap gap-x-6">
     <a href={detailLink(region)}>Inspect frame {areas[region][1]} <ArrowUpRight size={14}/></a>
     <a href="details.csv" download><DownloadSimple size={15}/>Detail data</a>
     <a href="https://github.com/nipunbatra/ganga-aarti/blob/main/DETAILS.md">Method <ArrowUpRight size={14}/></a>
   </div>
 </section>
}
