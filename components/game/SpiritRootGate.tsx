"use client";

import { useState, useEffect, useRef } from "react";
import SpiritAwakening from "./SpiritAwakening";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useGame } from "@/components/game/GameProvider";
import { getSpiritRoot } from "@/lib/game/engine";
import { getAtlasSummary } from "@/lib/game/atlas";
import { getDailyContext, getDailyCelestial } from "@/lib/game/daily";
import { buildThreeLifeMirror } from "@/lib/game/mirror";
import { AXIS_LABELS } from "@/lib/game/narrative";
import type { RunMode, SpiritRoot } from "@/types/game";

interface CompleteOptions {
  runMode?: RunMode;
  dailyKey?: string;
  celestialId?: string;
  seed?: number;
}

export interface GateProps {
  onBack?: () => void;
  onComplete: (spiritRoot: SpiritRoot, fortune: number, options?: CompleteOptions) => void;
  dailyKey?: string;
}

function getRootStyle(fortune: number) {
  if (fortune >= 91) return {
    label: "天灵根", desc: "万中无一，天道垂青",
    borderColor: "#d4a843", textColor: "#e8c86a",
    glowColor: "rgba(212,168,67,0.45)",
  };
  if (fortune >= 81) return {
    label: "双灵根", desc: "资质上乘，前途无量",
    borderColor: "#4ade9a", textColor: "#6fedb5",
    glowColor: "rgba(74,222,154,0.35)",
  };
  if (fortune >= 51) return {
    label: "三灵根", desc: "资质中等，勤能补拙",
    borderColor: "rgba(74,222,154,0.4)", textColor: "#9fe6c6",
    glowColor: "rgba(74,222,154,0.12)",
  };
  return {
    label: "伪灵根", desc: "资质平平，唯有坚韧",
    borderColor: "rgba(74,222,154,0.2)", textColor: "#a8ceba",
    glowColor: "transparent",
  };
}

export default function SpiritRootGate({ onComplete, dailyKey, onBack }: GateProps) {
  const { state } = useGame();
  const router = useRouter();
  const [phase, setPhase] = useState<"spinning" | "awakening" | "revealed">("spinning");
  const [cycles, setCycles] = useState(0);
  const [fortune, setFortune] = useState(0);
  const cyclesRef = useRef(0);

  useEffect(() => {
    if (phase !== "spinning") return;
    const interval = setInterval(() => {
      cyclesRef.current += 1;
      const val = Math.floor(Math.random() * 101);
      if (val > 95) {
        clearInterval(interval);
        const f = Math.floor(Math.random() * 100) + 1;
        setCycles(cyclesRef.current);
        setFortune(f);
        setPhase("awakening");
      }
    }, 100);
    return () => clearInterval(interval);
  }, [phase]);

  const root = getRootStyle(fortune);
  const spiritRoot = fortune > 0 ? getSpiritRoot(fortune) : null;
  const daily = getDailyContext(dailyKey);
  const todayCelestial = getDailyCelestial(dailyKey);
  const atlas = getAtlasSummary(state.meta);

  function handleStart() {
    if (spiritRoot) onComplete(spiritRoot, fortune, { runMode: "free", celestialId: todayCelestial.id });
  }

  function handleDailyStart() {
    onComplete(daily.spiritRoot, daily.fortune, {
      runMode: "daily",
      dailyKey: daily.dateKey,
      celestialId: daily.celestial.id,
      seed: daily.seed,
    });
  }

  function handleReroll() {
    cyclesRef.current = 0;
    setCycles(0);
    setFortune(0);
    setPhase("spinning");
  }

  return (
    <div className="game-gate awakened-gate relative flex items-center justify-center">
      <div className="relative w-full text-center px-4 max-w-md mx-auto" style={{ zIndex: 1 }}>
        {phase !== "revealed" && <SpiritAwakening ready={phase === "awakening"} label={root.label} onComplete={() => setPhase("revealed")} />}

        {phase === "revealed" && (
          <div className="revelation">
            <div className="spirit-sigil" style={{color:root.textColor,boxShadow:"0 0 55px "+root.glowColor}}>{root.label[0]}</div>
            <p>经历了 {cycles} 世轮回后，这一世你终于有了灵根。</p>
            <div>
              <p className="text-xs tracking-[.28em]">你的灵根</p>
              <h1 style={{color:root.textColor}}>{root.label}</h1>
              <p className="text-gold-bright">{root.desc}</p>
            </div>
            <p>灵根决定起步快慢与擅长的路，不封死秘境、禁术、乱星海与飞升。此后能走多远，交给选择。</p>
            {(state.phase === "playing" || state.phase === "breakthrough") && (
              <button onClick={() => router.push("/game/play")} className="btn-secondary w-full">
                继续第 {state.lifeNumber} 世 · {state.age}岁
              </button>
            )}

            {(() => {
              const mirror = buildThreeLifeMirror(state.meta.lives);
              return mirror ? (
                <div className="w-full rounded-xl px-4 py-4 text-left" style={{ backgroundColor: "#101915", border: "1px solid #26352d" }}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-[13px]" style={{ color: "#d4a843" }}>三生镜 · 前 {Math.min(3, state.meta.lives.length)} 世</div>
                    <div className="text-[11px]" style={{ color: "#8da998" }}>{mirror.selectionBias}</div>
                  </div>
                  <p className="font-serif text-sm leading-6 mb-1" style={{ color: "#e8f0ec" }}>{mirror.headline}</p>
                  <p className="text-[13px] leading-relaxed" style={{ color: "#93ad9f" }}>{mirror.insight}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {Object.entries(mirror.axisCounts).sort((a,b)=>b[1]-a[1]).map(([axis,count]) => (
                      <span key={axis} className="text-[11px] px-2 py-0.5 rounded-full" style={{ color: "#d4a843", backgroundColor: "#16140a" }}>{AXIS_LABELS[axis as keyof typeof AXIS_LABELS]} ×{count}</span>
                    ))}
                  </div>
                </div>
              ) : null;
            })()}

            <div className="w-full rounded-xl px-4 py-3 text-left" style={{ backgroundColor: "#101915", border: `1px solid ${todayCelestial.color}35` }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] tracking-[.18em]" style={{ color: todayCelestial.color }}>今日天象 · {todayCelestial.name}</span>
                <span className="text-[11px]" style={{ color: "#8da998" }}>{daily.dateKey} · {daily.spiritRoot.name}</span>
              </div>
              <p className="mt-1 text-[13px] leading-5" style={{ color: "#adc4be" }}>{todayCelestial.epithet}。{todayCelestial.description}</p>
            </div>

            <button onClick={handleStart} className="btn-primary w-full">
              踏入修仙之路
            </button>

            <button onClick={handleDailyStart} className="btn-secondary w-full">
              今日同命 · 直接看看这一世
            </button>

            <Link href="/game/atlas" className="text-[13px]" style={{ color: "#acbfb7" }}>
              命途图鉴 · 已见 {atlas.seen}/{atlas.total} · 未见 {atlas.unseen}
            </Link>

            <button onClick={handleReroll} className="reroll-link">
              再入轮回，重塑天资
            </button>
            <button className="gate-back" onClick={onBack}>返回主菜单</button>
          </div>
        )}
      </div>


    </div>
  );
}
