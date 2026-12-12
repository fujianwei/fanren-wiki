"use client";

import { useRef, useState, type CSSProperties } from "react";
import { FOCUSES, getStageYears, PACES, stageOutlook } from "@/lib/game/lifecycle";
import { getFocusScene } from "@/lib/game/scene-art";
import type { FocusId, GameState, StagePace } from "@/types/game";
import PixelScene from "./PixelScene";
import { useGuidedStep } from "./useGuidedStep";

interface Props {
  state: GameState;
  onSelect: (focusId: FocusId) => void;
  onAdvance: (pace: StagePace) => void;
}

export default function StageFocusPanel({ state, onSelect, onAdvance }: Props) {
  const { step, goTo, leaving, panel } = useGuidedStep<"choose" | "confirm">("choose");
  const [advancing, setAdvancing] = useState(false);
  const [pace, setPace] = useState<StagePace>("steady");
  const submitted = useRef(false);
  const selected = FOCUSES.find(focus => focus.id === state.stageFocus);
  const years = getStageYears(state.realmSlug);

  const outlook = selected && stageOutlook(state, selected.id, pace);
  const lastYears = state.lifespan <= years;
  function range(value: (roll: number) => number) {
    const lo = value(0), hi = value(1 - Number.EPSILON);
    return lo === hi ? "+" + lo : "+" + lo + "–" + hi;
  }

  function advance() {
    if (!selected || submitted.current) return;
    submitted.current = true;
    setAdvancing(true);
    onAdvance(pace);
  }

  return (
    <section className="guided-card chapters" aria-label="安排下一段人生">
      <div className="guided-progress">
        <span className="text-mist-200">第 {state.stage + 1} 段人生 · {years} 年</span>
        <span className="age-stick" aria-hidden="true"><i style={{width: Math.min(100, state.age / state.lifespanMax * 100) + "%"}} /></span>
        <span>{state.age} → {Math.min(state.age + years, state.lifespanMax)} 岁</span>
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
                    onClick={() => { setPace("steady"); onSelect(focus.id); goTo("confirm"); }}>
                    <strong><span>{focus.icon}</span>{focus.name}</strong>
                    <span>{focus.short}</span>
                    <small>{focus.benefit}</small>
                  </button>
                ))}
              </div>
              <p className="focus-hint">六种重心会改变事件、关系和修为，但不会锁死你的一生。</p>
            </> : selected && outlook && <>
              <div className="pace-panel">
                <div className="pace-options" role="group" aria-label="行事节奏">
                  {(["careful","steady","bold"] as const).map(id => (
                    <button type="button" aria-pressed={pace === id} key={id} onClick={() => setPace(id)}>{PACES[id].label}</button>
                  ))}
                </div>
                <div aria-live="polite" aria-atomic="true">
                  <p className="pace-note">{PACES[pace].note}</p>
                  <dl className="outlook" key={pace}>
                    <div><dt>修为预计</dt><dd>{range(outlook.xpAt)}%</dd></div>
                    <div><dt>灵石预计</dt><dd>{range(outlook.stonesAt)}</dd></div>
                    <div><dt>天命</dt><dd>+{outlook.nextFate - state.fate}</dd></div>
                    <div><dt>受伤风险</dt><dd data-warn={outlook.riskChance >= .15}>{Number((outlook.riskChance * 100).toFixed(1))}%</dd></div>
                  </dl>
                </div>
                <div className="tradeoff">
                  <p><span>所得</span>{selected.benefit}</p>
                  <p><span>代价</span>{selected.cost}</p>
                </div>
                {lastYears && <p className="pace-warning" role="alert">寿元仅余 {state.lifespan} 年，继续推演将寿尽。可先查看行囊或尝试冲关。</p>}
                {!lastYears && state.injury === "heavy" && <p className="pace-warning">身负重伤，再遇波折可能濒临陨落。</p>}
              </div>
              <button className="guided-primary" data-audio-cue="transition" disabled={leaving || advancing} onClick={advance}>{advancing ? "岁月正在展开…" : "推演这 " + years + " 年"}</button>
              <button className="guided-back" disabled={leaving || advancing} onClick={() => goTo("choose")}>← 换一种过法</button>
            </>}
          </div>
        </div>
      </div>
    </section>
  );
}
