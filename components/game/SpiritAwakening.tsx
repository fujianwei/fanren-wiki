"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import SpiritFlame from "./SpiritFlame";
import { AudioToggle, useGameAudio, useSceneAudio } from "./GameAudio";

type Stage = "waiting" | "expand" | "collapse" | "flash" | "reveal";
export default function SpiritAwakening({ ready, label, onComplete }: { ready: boolean; label: string; onComplete: () => void }) {
 const dialog=useRef<HTMLDialogElement>(null);
 const [stage,setStage]=useState<Stage>("waiting");
 const { play }=useGameAudio();
 useSceneAudio("awakening",{mood:stage==="reveal"?"wander":"mystery",cue:"transition"},50);
 const completed=useRef(false);
 const finishRef=useRef(onComplete);
 const started=useRef(0);
 useEffect(()=>{finishRef.current=onComplete;},[onComplete]);
 useEffect(()=>{started.current=performance.now();const element=dialog.current;element?.showModal();element?.focus();const previous=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{element?.close();document.body.style.overflow=previous;};},[]);
 const finish=useCallback(()=>{if(completed.current)return;completed.current=true;finishRef.current();},[]);
 useEffect(()=>{
  if(!ready)return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait=Math.max(0,(reduced?400:2200)-(performance.now()-started.current));
  const timers:ReturnType<typeof setTimeout>[]=[];
  const later=(ms:number,fn:()=>void)=>timers.push(setTimeout(()=>{if(!completed.current)fn();},wait+ms));
  if(reduced){later(0,()=>setStage("reveal"));later(450,finish);}else{
   later(0,()=>{setStage("expand");play("magic");});later(900,()=>{setStage("collapse");play("transition");});later(1650,()=>{setStage("flash");play("good");});later(2170,()=>setStage("reveal"));later(3500,finish);
  }
  return()=>timers.forEach(clearTimeout);
 },[ready,finish,play]);
 return createPortal(<dialog ref={dialog} tabIndex={-1} className="awakening" data-stage={stage} aria-label="灵根觉醒过场" onCancel={event=>{event.preventDefault();if(ready)finish();}}>
  <div className="awakening-world" aria-hidden="true"/>
  <div className="awakening-atmosphere" aria-hidden="true"/>
  <div className="awakening-center" aria-hidden="true">
   <div className="awakening-orbit orbit-one"/><div className="awakening-orbit orbit-two"/>
   <div className="awakening-flame"><SpiritFlame/></div>
   <div className="awakening-embers">{Array.from({length:22},(_,i)=><i key={i} style={{left:(12+(i*37)%76)+"%",animationDelay:(-i*.29)+"s",animationDuration:(2.6+(i%5)*.4)+"s"}}/>)}</div>
   <div className="awakening-seed"/><div className="awakening-shockwave"/>
  </div>
  <div className="awakening-copy" role="status"><span className="awakening-eyebrow">一念入轮回</span><p>{stage==="waiting"?"经历轮回转世中…":stage==="expand"?"灵息汇聚":stage==="collapse"?"万象归一":stage==="reveal"?"这一世，仙途已开":""}</p>{stage==="reveal"&&<strong>{label}</strong>}</div>
  <div className="awakening-flash" aria-hidden="true"/>
  <div className="awakening-controls"><AudioToggle/><button onClick={finish} disabled={!ready} data-audio-cue="transition">跳过演出</button></div>
 </dialog>,document.body);
}
