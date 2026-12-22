
"use client";

import { createContext,useContext,useEffect, useId, useRef, useState } from "react";
import { Button as SdkButton } from "@ui-sdk/react/button";
import type { ReactNode } from "react";
import styles from "./chat-thread.module.css";

export interface ChatMessage {
  id: string;
  /** Name of the sender. A message whose author equals `me` is drawn as your own. */
  author: string;
  text: string;
  /** Ready to read, such as "Today, 09:12". Groups that share a time share one timestamp. */
  time: string;
}

export interface ChatThreadProps {
  /** The thread, oldest first. Append to it to show new messages. When omitted the block keeps its own sample thread and answers by itself. */
  messages?: ChatMessage[];
  /** Called with the text when a message is sent. Return a promise to show the bubble as sending until it settles. A rejection marks it as not sent, with Retry. */
  onSend?: (text: string) => Promise<unknown> | void;
  /** Shows the other person's typing indicator. A message that arrives while it is on grows out of it. */
  typing?: boolean;
  /** The author name that marks a message as your own. */
  me?: string;
  /** Name in the header. Defaults to the first other author in the thread. */
  title?: string;
  /** A square portrait of the other person. Their initials are shown without one. */
  avatar?: string;
  /** One line under the name. */
  subtitle?: string;
  /** Placeholder of the composer. */
  placeholder?: string;
  className?: string;
}

const svg = (shape: ReactNode, size = 18) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shape}</svg>
);
const downIcon = svg(<path d="M12 5v13.5M6 13l6 6 6-6" />, 16);

const initials = (name: string) => name==="AGV 01"?"01":name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0).toUpperCase()).join("");
const dots = <><i /><i /><i /></>;

// Controlled transcript adapted from the supplied ChatThread. AiComposer handles outgoing commands.
export const Captures=createContext<Map<string,string>>(new Map())
export function ChatThread({messages:list=[],typing:isTyping=false,me="You",title,avatar,subtitle,className}:ChatThreadProps){
  const captures=useContext(Captures)
  const [known] = useState(() => new Set(list.map(message => message.id)));
  const [atBottom, setAtBottom] = useState(true);
  const lastId = list[list.length - 1]?.id ?? "";
  const [seenId, setSeenId] = useState(lastId);
  // Remembers the last render, to spot a reply that arrives while the typing indicator is showing.
  const [previous, setPrevious] = useState({ lastId, isTyping });
  const [morphId, setMorphId] = useState("");
  if (previous.lastId !== lastId || previous.isTyping !== isTyping) {
    setPrevious({ lastId, isTyping });
    const last = list[list.length - 1];
    if (previous.isTyping && previous.lastId !== lastId && last && last.author !== me) setMorphId(last.id);
  }

  const log = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const auto = useRef(false);
  const logId = useId();

  const other = title ?? list.find(message => message.author !== me)?.author ?? "Conversation";

  const entries=list.map(m=>({...m,key:m.id,fresh:!known.has(m.id),morph:m.id===morphId}))
  const count=entries.length
  // New content scrolls into view when the reader is at the latest message. Someone reading further up is left where they are.
  useEffect(() => {
    const box = log.current;
    if (!box || !stick.current) return;
    auto.current = true;
    box.scrollTo({ top: box.scrollHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [count, isTyping]);

  const onScroll = () => {
    const box = log.current;
    if (!box) return;
    const near = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
    // Frames of a scroll this block started are not the reader scrolling away.
    if (auto.current && !near) return;
    auto.current = false;
    stick.current = near;
    setAtBottom(near);
    if (near) setSeenId(lastId);
  };
  const takeOver = () => { auto.current = false; };
  const jump = () => {
    const box = log.current;
    if (!box) return;
    stick.current = true;
    auto.current = true;
    box.scrollTo({ top: box.scrollHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    setAtBottom(true);
    setSeenId(lastId);
  };

  const unseen = !atBottom && seenId !== lastId;

  return (
    <div className={[styles.card, className].filter(Boolean).join(" ")} aria-label={`Conversation with ${other}`}>
      <div className={styles.header}>
        <span className={styles.avatar} aria-hidden="true">{avatar ? <img className={styles.photo} src={avatar} alt="" loading="lazy" decoding="async" /> : initials(other)}</span>
        <div className={styles.who}>
          <h2 className={styles.title}>{other}</h2>
          <p key={isTyping ? "typing" : "idle"} className={styles.sub}>{isTyping ? "Typing" : subtitle}</p>
        </div>
      </div>

      <div className={styles.thread}>
        <div ref={log} id={logId} className={styles.log} role="log" aria-live="polite" aria-label="Messages" tabIndex={0} onScroll={onScroll} onWheel={takeOver} onTouchStart={takeOver} onPointerDown={takeOver} onKeyDown={takeOver}>
          <ul className={styles.list}>
            {entries.map((entry, index) => {
              const before = entries[index - 1], after = entries[index + 1];
              const mine = entry.author === me;
              const stamp = !before || before.time !== entry.time;
              const first = stamp || before?.author !== entry.author;
              const last = !after || after.author !== entry.author || after.time !== entry.time;
              return (
                <li key={entry.key} className={styles.item} data-side={mine ? "me" : "them"} data-first={first || undefined} data-last={last || undefined} data-fresh={entry.fresh || undefined} data-morph={entry.morph || undefined}>
                  {stamp && <p className={styles.stamp}>{entry.time}</p>}
                  <div className={styles.line}>
                    {!mine && last && <span className={styles.face} aria-hidden="true">{avatar ? <img className={styles.photo} src={avatar} alt="" loading="lazy" decoding="async" /> : initials(entry.author)}</span>}
                    <p className={styles.bubble}>
                      <span className={styles.srOnly}>{mine ? "You" : entry.author}: </span>
                      <span className={styles.text}>{entry.text}</span>
                      {captures.has(entry.id)&&<img className={styles.capture} src={captures.get(entry.id)} alt="Simulated tray camera" width="640" height="499"/>}
                      {entry.morph && <span className={styles.ghost} aria-hidden="true">{dots}</span>}
                    </p>
                  </div>
                </li>
              );
            })}
            {isTyping && (
              <li key="typing" className={styles.item} data-side="them" data-first="" data-last="" data-typing="">
                <div className={styles.line}>
                  <span className={styles.face} aria-hidden="true">{avatar ? <img className={styles.photo} src={avatar} alt="" loading="lazy" decoding="async" /> : initials(other)}</span>
                  <p className={`${styles.bubble} ${styles.dots}`} aria-hidden="true">{dots}</p>
                </div>
              </li>
            )}
          </ul>
        </div>
        <SdkButton type="button" className={styles.jump} data-on={unseen || undefined} inert={!unseen} aria-controls={logId} onClick={() => { jump(); }}>{downIcon}Jump to latest</SdkButton>
      </div>

      <span className={styles.srOnly} role="status" aria-live="polite">{isTyping ? `${other} is typing` : ""}</span>
    </div>
  );
}
