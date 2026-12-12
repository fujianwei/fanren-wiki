"use client";

import { useRef, useState, type CSSProperties } from "react";
import { FOCUSES, getStageYears } from "@/lib/game/lifecycle";
import { getFocusScene } from "@/lib/game/scene-art";
import type { FocusId, GameState } from "@/types/game";
import PixelScene from "./PixelScene";
import { useGuidedStep } from "./useGuidedStep";

interface Props {
  state: GameState;
  onSelect: (focusId: FocusId) => void;
  onAdvance: () => void;
}

export default function StageFocusPanel({ state, onSelect, onAdvance }: Props) {
  const { step, goTo, leaving, panel } = useGuidedStep<"choose" | "confirm">("choose");
  const [advancing, setAdvancing] = useState(false);
  const submitted = useRef(false);
  const selected = FOCUSES.find(focus => focus.id === state.stageFocus);
  const years = getStageYears(state.realmSlug);

  function advance() {
    if (!selected || submitted.current) return;
    submitted.current = true;
    setAdvancing(true);
    onAdvance();
  }

  return (
    <section className="guided-card chapters" aria-label="安排下一段人生">
      <div className="guided-progress">
        <span className="text-mist-200">第 {state.stage + 1} 段人生 · {years} 年</span>
        <span className="text-gold-bright">{step === "choose" ? "1 · 选择重心" : "2 · 启程"}</span>
      </div>
      <div ref={panel} tabIndex={-1} aria-label={step === "choose" ? "选择生活重心" : "确认人生安排"} className={"guided-panel " + (leaving ? "is-leaving" : "")}>
        <div key={step} className="guided-enter">
          <PixelScene scene={getFocusScene(step === "confirm" && selected ? selected.id : "cultivate")} priority compact>
            <div className="scene-caption">
              <h2>{step === "choose" ? "这一段人生，你想怎么过？" : selected?.name}</h2>
              <p>{step === "choose" ? "先选生活重心，再让 " + years + " 年岁月发生。" : selected?.description}</p>
            </div>
          </PixelScene>
          <div className="guided-body">
            {step === "choose" ? <>
              <div className="focus-grid">
                {FOCUSES.map(focus => (
                  <button key={focus.id} disabled={leaving} aria-pressed={focus.id === state.stageFocus}
                    style={{"--tint": focus.color, "--art": "url(/game/previews/focus/" + focus.id + ".webp)"} as CSSProperties}
                    onClick={() => { onSelect(focus.id); goTo("confirm"); }}>
                    <strong><span>{focus.icon}</span>{focus.name}</strong>
                    <span>{focus.short}</span>
                    <small>{focus.benefit}</small>
                  </button>
                ))}
              </div>
              <div className="focus-hint">
                <span>{selected ? selected.name : "尚未选择生活重心"}</span>
                <p>六种重心会改变事件、关系和修为，但不会锁死你的一生。</p>
              </div>
            </> : selected && <>
              <div className="guided-plan">
                <div><span className="text-sm text-mist-200">有所收获</span><p className="mt-1 text-base" style={{ color: selected.color }}>{selected.benefit}</p></div>
                <div><span className="text-sm" style={{ color: selected.color }}>{selected.name} · 代价</span><p className="mt-1 text-sm leading-6 text-mist-100">{selected.cost}</p></div>
              </div>
              <button className="guided-primary" data-audio-cue="transition" disabled={leaving || advancing} onClick={advance}>{advancing ? "岁月正在展开…" : "推演这 " + years + " 年"}</button>
              <p className="text-center text-sm text-mist-200">点击后岁月才会前行，你会遇见这段人生的经历。</p>
              <button className="guided-back" disabled={leaving || advancing} onClick={() => goTo("choose")}>← 换一种过法</button>
            </>}
          </div>
        </div>
      </div>
    </section>
  );
}
