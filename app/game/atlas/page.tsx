"use client";

import { useState } from "react";
import Link from "next/link";
import { useGame } from "@/components/game/GameProvider";
import { getAtlasSummary, getThreadWhisper } from "@/lib/game/atlas";
import { FATE_THREADS } from "@/lib/game/narrative";

export default function FateAtlasPage() {
  const { state } = useGame();
  const [filter,setFilter]=useState("全部");
  const summary = getAtlasSummary(state.meta);
  const atlas = state.meta.fateAtlas ?? {};
  const hintedUnseen = FATE_THREADS.filter((thread) => !atlas[thread.id]?.encountered).slice(0, 3).map((thread) => thread.id);

  return (
    <div className="game-page codex px-4 py-6 md:px-6 md:py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-[11px] tracking-[.35em]" style={{ color: "#a9bfba" }}>轮回 · 因果簿</div>
            <h1 className="mt-2 font-serif text-3xl font-bold md:text-4xl" style={{ color: "#edf5f1" }}>命途图鉴</h1>
            <p className="mt-2 text-sm leading-6" style={{ color: "#b0c4bc" }}>你见过、走完、错过和从未靠近的命运，都会留在这里。</p>
          </div>
          <Link href={state.phase === "playing" || state.phase === "breakthrough" ? "/game/play" : "/game"} className="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm" style={{ color: "#d4a843", border: "1px solid #d4a84344" }}>{state.phase === "playing" || state.phase === "breakthrough" ? "继续此生" : "回到轮回"}</Link>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-2 md:grid-cols-4">
          {[
            ["已见", summary.seen, "#8bc4ff"],
            ["得偿", summary.resolved, "#6fedb5"],
            ["断裂", summary.broken, "#ef6b62"],
            ["未见", summary.unseen, "#8fa79a"],
          ].map(([label, value, color]) => (
            <div key={label} className="rounded-2xl px-4 py-3" style={{ backgroundColor: "#0f1914", border: "1px solid #24382f" }}>
              <div className="text-[11px] tracking-[.18em]" style={{ color: "#a4baaf" }}>{label}</div>
              <div className="mt-1 font-serif text-2xl font-bold" style={{ color: String(color) }}>{value}<span className="ml-1 text-sm" style={{ color: "#8da998" }}>/{summary.total}</span></div>
            </div>
          ))}
        </div>

        <div className="mb-6 rounded-2xl px-4 py-3" style={{ backgroundColor: "#101915", border: "1px solid #263b31" }}>
          <div className="mb-2 flex items-center justify-between text-[11px]" style={{ color: "#a9bfba" }}>
            <span>命运显影</span><span>{Math.round(summary.seen / summary.total * 100)}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full" style={{ backgroundColor: "#192a22" }}>
            <div className="h-full rounded-full" style={{ width: `${summary.seen / summary.total * 100}%`, background: "linear-gradient(90deg, #4ade9a, #d4a843)" }} />
          </div>
        </div>

        <div className="atlas-filters" role="group" aria-label="筛选命运线">
          {["全部","已见","得偿","断裂","未见"].map(name=><button key={name} aria-pressed={filter===name} onClick={()=>setFilter(name)}>{name}</button>)}
        </div>
        <div className="atlas-gallery grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <p className="empty-atlas">这一页尚未落墨。</p>
          {FATE_THREADS.map((thread) => {
            const entry = atlas[thread.id];
            const seen = Boolean(entry?.encountered);
            if ((filter==="已见"&&!seen)||(filter==="未见"&&seen)||(filter==="得偿"&&!entry?.resolved)||(filter==="断裂"&&!entry?.broken)) return null;
            const status = entry?.resolved ? "已得偿" : entry?.broken ? "已断裂" : seen ? "因果未竟" : "未见";
            const color = entry?.resolved ? "#6fedb5" : entry?.broken ? "#ef6b62" : seen ? "#d4a843" : "#8fa99a";
            return (
              <article data-seen={seen} key={thread.id} className="min-h-[150px] rounded-2xl px-4 py-4" style={{ backgroundColor: seen ? "#101915" : "#0b130f", border: `1px solid ${seen ? `${color}33` : "#1d2e26"}` }}>
                <div className="atlas-art" style={{backgroundImage:"url(/game/previews/fate/"+thread.id+"-1.webp)"}}/>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] tracking-[.14em]" style={{ color }}>{status}</span>
                  {seen && <span className="text-[11px]" style={{ color: "#8da998" }}>第 {entry.lastLife} 世</span>}
                </div>
                <h2 className="font-serif text-sm font-bold" style={{ color: seen ? "#e3eee8" : "#a6bcb3" }}>{seen ? thread.title : "未显之线"}</h2>
                <p className="mt-1 text-[11px]" style={{ color: "#8da998" }}>{thread.theme}</p>
                <p className="mt-3 text-[13px] leading-5" style={{ color: seen ? "#acc2b7" : "#98ada5" }}>
                  {seen
                    ? entry.resolution ?? `${thread.stageTitles[0]}之后，这段因果仍在继续。`
                    : hintedUnseen.includes(thread.id)
                      ? getThreadWhisper(thread.id)
                      : "命途仍被墨色遮住。继续轮回，下一世也许会显出一角。"}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
