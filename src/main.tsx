import {useState,useLayoutEffect} from "react"
import {createRoot} from "react-dom/client"
import {AiComposer} from "./ai-composer"
declare global {
 interface Window{lab:{send:(text:string)=>void,state:()=>{revision:number,initialCommand:string,busy:boolean,suggestions:string[]}}}
}
const {send,state}=window.lab
function Command(){
 useLayoutEffect(()=>{
  const select=(e:Event)=>{
   const {old,command}=(e as CustomEvent).detail
   setDraft(text=>!text||text===old?command:text)
  }
  window.addEventListener("selection-changed",select)
  return ()=>window.removeEventListener("selection-changed",select)
 },[])
 const [mission,setMission]=useState(state)
 const [draft,setDraft]=useState(mission.initialCommand)
 useLayoutEffect(()=>{
  const update=()=>{
   const next=state()
   if(next.revision!==mission.revision)setDraft(next.initialCommand)
   else if(next.busy&&!mission.busy)setDraft("")
   setMission(next)
  }
  window.addEventListener("robot-update",update)
  return ()=>window.removeEventListener("robot-update",update)
 },[mission])
 return <AiComposer value={draft} onValueChange={setDraft} accept={false} busy={mission.busy} onStop={()=>send("Pause")}
 onSubmit={text=>send(text)} placeholder="Send a robot command" suggestions={mission.suggestions}/>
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
