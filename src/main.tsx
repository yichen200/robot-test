import {useState,useLayoutEffect} from "react"
import {createRoot} from "react-dom/client"
import {AiComposer} from "./ai-composer"
declare global {
 interface Window{lab:{send:(text:string)=>void,state:()=>{revision:number,initialCommand:string,busy:boolean,suggestions:string[]}}}
}
const {send,state}=window.lab
function Command(){
 const [mission,setMission]=useState(state)
 const [draft,setDraft]=useState("")
 useLayoutEffect(()=>{
  const update=()=>{
   const next=state()
   if(next.revision!==mission.revision)setDraft("")
   else if(next.busy&&!mission.busy)setDraft("")
   setMission(next)
  }
  window.addEventListener("robot-update",update)
  return ()=>window.removeEventListener("robot-update",update)
 },[mission])
 return <AiComposer value={draft} onValueChange={setDraft} accept={false} busy={false} onStop={()=>send("Pause")}
 onSubmit={text=>send(text)} placeholder="Type a command…" suggestions={[]}/>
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
