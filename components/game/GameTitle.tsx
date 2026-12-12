"use client";

import { GAME_TITLE } from "@/lib/game/brand";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { getDailyContext } from "@/lib/game/daily";
import { REALM_NAMES } from "@/lib/game/labels";
import { getAtlasSummary } from "@/lib/game/atlas";
import { useGame } from "./GameProvider";
import { useSceneAudio } from "./GameAudio";
import SpiritRootGate, { type GateProps } from "./SpiritRootGate";
import InkIcon from "./InkIcon";
import GameDialog from "./GameDialog";

const vistas = [
  { name: "云海仙山", file: "opening/longevity", mood: "peace" },
  { name: "星河入梦", file: "events/yy_008", mood: "mystery" },
  { name: "天南远游", file: "opening/freedom", mood: "wander" },
] as const;

export default function GameTitle({onComplete,dailyKey}: GateProps) {
  const {state}=useGame();
  const drawNow=useSearchParams().get("draw")==="1" && state.phase==="ended";
  const [view,setView]=useState<"menu"|"draw">(drawNow?"draw":"menu");
  const [dialog,setDialog]=useState<"daily"|"replace"|null>(dailyKey?"daily":null);
  const [index,setIndex]=useState(0);
  const start=useRef<number|null>(null);
  const daily=getDailyContext(dailyKey);
  const atlas=getAtlasSummary(state.meta);
  const resume=state.phase==="breakthrough"||state.phase==="playing";
  const ended=state.phase==="ended";
  const vista=vistas[index];
  useSceneAudio("vista-"+index,{mood:vista.mood,cue:"transition"},1);
  function turn(direction:number) {
    setIndex(i=>(i+direction+vistas.length)%vistas.length);
  }
  function beginDaily() {
    onComplete(daily.spiritRoot,daily.fortune,{runMode:"daily",dailyKey:daily.dateKey,seed:daily.seed,celestialId:daily.celestial.id});
  }
  function draw(){
    setDialog(null);
    setView("draw");
    window.scrollTo(0,0);
  }
  if(view==="draw") return <SpiritRootGate onComplete={onComplete} dailyKey={dailyKey} onBack={()=>setView("menu")}/>;
  return <div className="title-screen" data-vista={index}>
    <div className="vista" onTouchStart={e=>{start.current=e.touches[0].clientX;}} onTouchEnd={e=>{
      if(start.current!==null){const delta=e.changedTouches[0].clientX-start.current;if(Math.abs(delta)>55)turn(delta<0?1:-1);}
      start.current=null;
    }}>
      <Image key={vista.file} src={"/game/scenes/"+vista.file+".webp"} alt={vista.name} fill unoptimized priority sizes="100vw"/>
      <div className="fireflies" aria-hidden="true">{Array.from({length:23},(_,i)=><i key={i} style={{left:(i*37%100)+"%",top:(38+i*13%61)+"%",animationDelay:-i*1.39+"s"}}/>)}</div>
    </div>
    <div className="title-mark">
      <h1>{GAME_TITLE}<span aria-hidden="true">问道</span></h1>
      <p><span>山河几度春秋</span></p>
      <svg className="incense-mark" viewBox="0 0 160 56" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
        <path d="M6 46h53m42 0h53M63 43h34l-8 7H71zM75 53h10M80 43V26"/>
        <path className="wisp" d="M80 22C93 12 64 14 83 2"/>
        <circle cx="80" cy="25" r="1.9" fill="#ffb367" stroke="none"/>
      </svg>
    </div>
    <div className="title-actions">
      {resume?<Link className="imperial" href="/game/play">继续此生</Link>:<button className="imperial" onClick={draw}>开启新生</button>}
      {resume&&<p className="save-line">{state.characterName} · {REALM_NAMES[state.realmSlug]} · {state.age} 岁</p>}
      {resume?<button className="sub-action" onClick={()=>setDialog("replace")}>另启一世</button>:ended?<Link className="sub-action" href="/game/ending">回看上一世</Link>:<button className="sub-action" onClick={()=>setDialog("daily")}><InkIcon name="sun" size={18}/>今日同命</button>}
    </div>
    <div className="title-foot">
      <div className="vistas">
        <button aria-label="上一幅山水" onClick={()=>turn(-1)}><InkIcon name="left" size={16}/></button>
        <div aria-live="polite">{vista.name}<div className="scene-dots" aria-hidden="true">{vistas.map((v,i)=><i key={v.file} data-current={i===index}/>)}</div></div>
        <button aria-label="下一幅山水" onClick={()=>turn(1)}><InkIcon name="right" size={16}/></button>
      </div>
      <div className="title-extras">
        {(resume||ended)&&<button onClick={()=>setDialog("daily")}><InkIcon name="sun"/>今日同命</button>}
        <Link href="/game/atlas"><InkIcon name="scroll"/>命途图鉴 <small>{atlas.seen}/{atlas.total}</small></Link>
      </div>
    </div>
    {dialog&&<GameDialog label={dialog==="daily"?"今日同命":"另启一世"} onClose={()=>setDialog(null)}>
      <section className="start-sheet">
        <InkIcon name={dialog==="daily"?"sun":"mountain"} size={36}/>
        <h2>{dialog==="daily"?daily.celestial.name:"另启一世"}</h2>
        {dialog==="daily"&&<>
          <p>{daily.dateKey} · {daily.spiritRoot.name}</p>
          <p>{daily.celestial.epithet}。{daily.celestial.description}</p>
          <p>同一天入世的修士，灵根与起点相同，往后的路由你来选。</p>
        </>}
        {resume&&<p className="replace-note">开启新人生会替换{state.characterName} {state.age} 岁的进度，往世记录和命途图鉴会保留。</p>}
        <button className="imperial" onClick={dialog==="daily"?beginDaily:draw}>{dialog==="daily"?"进入同命":"重新抽灵根"}</button>
        <button className="sub-action" onClick={()=>setDialog(null)}>返回主菜单</button>
      </section>
    </GameDialog>}
  </div>;
}
