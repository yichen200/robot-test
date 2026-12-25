import {useState,useLayoutEffect} from "react"
import {createRoot} from "react-dom/client"
import {AiComposer} from "./ai-composer"
declare global {
 interface Window{lab:{submit98:(text:string)=>void,send:(text:string)=>void,state:()=>{revision:number,initialCommand:string,busy:boolean,job:boolean,delivery:string}}}
}
const {send,state}=window.lab
function Command(){
 const [mission,setMission]=useState(state)
 const [draft,setDraft]=useState(mission.initialCommand)
 useLayoutEffect(()=>{
  const update=()=>{
   const next=state()
   if(next.revision!==mission.revision)setDraft(next.initialCommand)
   else if(next.job!==mission.job)setDraft(next.delivery)
   setMission(next)
  }
  const fill=(e:Event)=>setDraft((e as CustomEvent).detail.command)
  window.addEventListener("robot-update",update)
  window.addEventListener("selection-changed",fill)
  return ()=>{window.removeEventListener("robot-update",update);window.removeEventListener("selection-changed",fill)}
 },[mission])
 useLayoutEffect(()=>{window.dispatchEvent(new CustomEvent("draft98",{detail:draft}))},[draft,mission])
 return <AiComposer value={draft} onValueChange={setDraft} accept={false} busy={false} onStop={()=>send("Pause")}
 onSubmit={text=>window.lab.submit98(text)} placeholder={mission.job?"Reply or ask for status…":"Type a command…"} suggestions={[]}/>
}
createRoot(document.getElementById("composer")!).render(<Command/>)

import {Captures,ChatThread,type ChatMessage} from './chat-thread'
const thread=createRoot(document.getElementById("thread")!)
const feed=document.getElementById("feed")!
const records=new WeakMap<Element,ChatMessage>()
let serial=0
function refresh(){
 const photos=new Map<string,string>()
 const messages=Array.from(feed.children,node=>{
  if(!records.has(node)) records.set(node,{id:String(++serial),author:node.classList.contains("me")?"You":"AGV 01",text:node.textContent||"",time:new Date().toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})})
  const m=records.get(node)!
  const image=node.querySelector("img")
  if(image)photos.set(m.id,image.src)
  return m
 })
 thread.render(<Captures.Provider value={photos}><ChatThread key={state().revision} title="AGV 01" me="You" messages={messages}
 subtitle={document.getElementById('state')!.textContent||'Ready'}/></Captures.Provider>)
}
new MutationObserver(refresh).observe(feed,{childList:true})
window.addEventListener("robot-update",refresh)
refresh()
