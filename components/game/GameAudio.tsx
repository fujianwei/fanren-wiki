"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AUDIO_STORAGE_KEY, CUES, DEFAULT_AUDIO, MUSIC, parseAudioPreferences, type AudioCue, type AudioPreferences, type Soundscape } from "@/lib/game/audio-config";
import Link from "next/link";
import { usePathname } from "next/navigation";
import InkIcon from "./InkIcon";
import { GameAudioEngine } from "@/lib/game/audio-engine";

type Scene = Soundscape & { id: string; priority: number };
type Controls = { prefs: AudioPreferences; active: boolean; busy: boolean; notice: string; scene: Scene; toggle: () => void; update: (patch: Partial<AudioPreferences>) => void; register: (scene: Scene) => () => void; play: (cue: AudioCue) => void };
const AudioContext = createContext<Controls | null>(null);
const BASE_SCENE: Scene = { id:"idle", priority:0, mood:"peace", cue:"transition" };
export function useGameAudio() {
  const value=useContext(AudioContext);
  if (!value) throw new Error("Game audio provider is missing");
  return value;
}
export function useSceneAudio(id: string, sound: Soundscape, priority=10) {
  const { register }=useGameAudio();
  const { mood,cue,label }=sound;
  useEffect(()=>register({id,mood,cue,label,priority}),[id,mood,cue,label,priority,register]);
}

export function GameAudioProvider({children}:{children:ReactNode}) {
  const [prefs,setPrefs]=useState<AudioPreferences>(()=>{
    try { return parseAudioPreferences(JSON.parse(localStorage.getItem(AUDIO_STORAGE_KEY) ?? "null")); } catch { return DEFAULT_AUDIO; }
  });
  const [active,setActive]=useState(false), [busy,setBusy]=useState(false), [notice,setNotice]=useState("");
  const [scene,setScene]=useState<Scene>(BASE_SCENE);
  const current=useRef(BASE_SCENE), scenes=useRef(new Map<symbol,Scene>());
  const engine=useRef<GameAudioEngine|null>(null), preferences=useRef(prefs), pending=useRef(false);
  useEffect(()=>{
    const instance=new GameAudioEngine(()=>{setNotice("音乐暂未载入，请点击声音按钮重试");setActive(false);});
    engine.current=instance;
    instance.configure(preferences.current);
    instance.setMood(current.current.mood);
    const visibility=()=>{void instance.visibility(document.hidden);};
    const click=(event:MouseEvent)=>{
      const target=event.target instanceof Element ? event.target.closest<HTMLElement>('button, a, summary') : null;
      if (!target || target.closest('[data-audio-control]') || target.hasAttribute('disabled') || target.getAttribute('aria-disabled')==='true') return;
      const explicit=target.dataset.audioCue;
      if(explicit==='none') return;
      const cue=CUES.includes(explicit as AudioCue)?explicit as AudioCue:target.tagName==='A'||target.tagName==='SUMMARY'||target.classList.contains('guided-back')||target.classList.contains('guided-primary')?'page':'select';
      void instance.play(cue);
    };
    document.addEventListener('visibilitychange',visibility);
    document.addEventListener('click',click,true);
    return()=>{document.removeEventListener('visibilitychange',visibility);document.removeEventListener('click',click,true);instance.dispose();engine.current=null;};
  },[]);
  const update=useCallback((patch:Partial<AudioPreferences>)=>{
    const next=parseAudioPreferences({...preferences.current,...patch});
    preferences.current=next;setPrefs(next);engine.current?.configure(next);
    try{localStorage.setItem(AUDIO_STORAGE_KEY,JSON.stringify(next));}catch{}
  },[]);
  const register=useCallback((next:Scene)=>{
    const token=Symbol(next.id); scenes.current.set(token,next);
    const refresh=()=>{
      const top=[...scenes.current.values()].sort((a,b)=>a.priority-b.priority).at(-1)??BASE_SCENE;
      if(current.current.id!==top.id||current.current.mood!==top.mood){
        current.current=top;setScene(top);engine.current?.setMood(top.mood);
        // Defer so an unmounted scene in the same React commit never sounds.
        queueMicrotask(()=>{if(current.current===top)void engine.current?.play(top.cue);});
      }
    };
    refresh();return()=>{scenes.current.delete(token);refresh();};
  },[]);
  const play=useCallback((cue:AudioCue)=>{void engine.current?.play(cue);},[]);
  async function toggle(){
    if(pending.current)return;
    if(active&&preferences.current.enabled){update({enabled:false});setActive(false);return;}
    pending.current=true;setBusy(true);setNotice("");update({enabled:true});
    try{await engine.current?.unlock();setActive(true);}catch{setNotice("暂时无法播放，请再次点击声音按钮");setActive(false);}
    finally{pending.current=false;setBusy(false);}
  }
  return <AudioContext.Provider value={{prefs,active,busy,notice,scene,toggle,update,register,play}}>{children}</AudioContext.Provider>;
}

export function AudioToggle({compact=false}:{compact?:boolean}){
  const {prefs,active,busy,toggle}=useGameAudio();
  const label=busy?"正在开启…":active&&prefs.enabled?"声音：开":prefs.enabled?"恢复声音":"开启声音";
  return <button type="button" title={label} aria-label={label} data-audio-control aria-pressed={active&&prefs.enabled} onClick={toggle} disabled={busy}><InkIcon name={active&&prefs.enabled?"sound":"mute"} size={19}/>{!compact&&label}</button>;
}

export function GameAudioPanel(){
  const {prefs,active,notice,scene,update}=useGameAudio();
  const [expanded,setExpanded]=useState(false);
  const path=usePathname();
  const panel=useRef<HTMLElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(!expanded) return;
    function dismiss(e:PointerEvent) {
      if(!panel.current?.contains(e.target as Node)) setExpanded(false);
    }
    function escape(e:KeyboardEvent) {
      if(e.key==="Escape"){setExpanded(false);trigger.current?.focus();}
    }
    document.addEventListener("pointerdown",dismiss);
    document.addEventListener("keydown",escape);
    return ()=>{document.removeEventListener("pointerdown",dismiss);document.removeEventListener("keydown",escape);};
  },[expanded]);
  return <section className="game-audio-panel" ref={panel} data-audio-control data-mood={scene.mood} aria-label="游戏声音设置">
    <div className="game-audio-row">
      {path!=="/game"&&<Link href="/game" aria-label="返回主菜单"><InkIcon name="home" size={18}/><span>主菜单</span></Link>}
      <div className="game-audio-buttons">
        <AudioToggle compact/>
        <button ref={trigger} aria-expanded={expanded} aria-label="声音设置" title="声音设置" onClick={()=>setExpanded(!expanded)}><InkIcon name="settings" size={20}/></button>
      </div>
    </div>
    {notice&&<p role="status">{notice}</p>}
    {expanded&&<div className="game-audio-settings">
      <div className="audio-heading">{active&&prefs.music?MUSIC[scene.mood].label:"声音设置"}<button aria-label="收起声音设置" onClick={()=>setExpanded(false)}><InkIcon name="close" size={16}/></button></div>
      <label><input type="checkbox" checked={prefs.music} onChange={event=>update({music:event.target.checked})}/>背景音乐</label>
      <label><input type="checkbox" checked={prefs.effects} onChange={event=>update({effects:event.target.checked})}/>场景音效</label>
      <label className="game-audio-volume">音量<input aria-label="游戏音量" type="range" min="0" max="100" value={Math.round(prefs.volume*100)} onChange={event=>update({volume:Number(event.target.value)/100})}/><span>{Math.round(prefs.volume*100)}%</span></label>
      <p>音乐随场景变化，离开页面自动暂停。<a href="/audio/CREDITS.md" target="_blank" rel="noreferrer">音乐与音效鸣谢</a></p>
    </div>}
  </section>;
}
