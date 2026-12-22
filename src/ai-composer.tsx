"use client";
import {useId,useLayoutEffect,useRef,useState} from "react"
import type {KeyboardEvent,FormEvent} from "react"
import { Button as SdkButton } from "@ui-sdk/react/button"
import styles from "./ai-composer.module.css"

// Adapted from the supplied AiComposer for controlled, text-only robot commands.
export interface AiComposerProps {
 value:string
 onValueChange:(value:string)=>void
 onSubmit:(text:string, files:File[])=>void
 busy:boolean
 onStop:()=>void
 suggestions:string[]
 placeholder:string
 accept:false
 disabled?:boolean
}
export function AiComposer({value:text,onValueChange:setText,onSubmit,busy:working,onStop,suggestions,placeholder,disabled=false}:AiComposerProps){
 const field=useRef<HTMLTextAreaElement>(null)
 const hintId=useId()
 const [said,setSaid]=useState("")
 const canSend=!disabled&&!working&&text.trim().length>0
 useLayoutEffect(()=>{
  const node=field.current
  if(!node)return
  node.style.height="auto"
  node.style.height=node.scrollHeight+"px"
 },[text])
 const send=()=>{
  if(!canSend)return
  const sent=text.trim()
  setText("")
  setSaid("Sent.")
  onSubmit(sent,[])
 }
 const stop=()=>{
  setSaid("Paused.")
  onStop()
  field.current?.focus()
 }
 const onSubmitForm=(e:FormEvent)=>{e.preventDefault(); if(working)stop();else send()}
 const onKeyDown=(e:KeyboardEvent<HTMLTextAreaElement>)=>{
  if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send()}
 }
 const showSuggestions=suggestions.length>0&&!text&&!working
 return <form className={styles.root} onSubmit={onSubmitForm} data-working={working||undefined}>
 {showSuggestions&&<ul className={styles.suggestions} aria-label="Suggestions">
 {suggestions.map(s=><li key={s}><SdkButton type="button" className={styles.suggestion} onClick={()=>{setText(s);field.current?.focus()}}>{s}</SdkButton></li>)}
 </ul>}
 <div className={styles.panel} onClick={e=>{if(e.target===e.currentTarget)field.current?.focus()}}>
 <textarea ref={field} className={styles.field} rows={1} value={text} placeholder={placeholder} aria-label={placeholder}
 aria-describedby={hintId} disabled={disabled} onChange={e=>setText(e.target.value)} onKeyDown={onKeyDown}/>
 <div className={styles.bar}>
 <span id={hintId} className={styles.hint}>{working?"In progress · Stop to pause":"Enter to send · Shift + Enter for a new line"}</span>
 <SdkButton type="submit" className={styles.send} aria-label={working?"Stop":"Send"} disabled={!working&&!canSend}>
 <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">{working?<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>:<path d="M12 19V5.5M6 11l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>}</svg>
 </SdkButton></div></div>
 <p className={styles.live} role="status" aria-live="polite">{said}</p></form>
}
