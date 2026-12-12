"use client";

import { usePathname } from "next/navigation";
import { GameProvider } from "@/components/game/GameProvider";
import { GameAudioPanel, GameAudioProvider } from "@/components/game/GameAudio";

export default function GameLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return <GameProvider><GameAudioProvider><div className="game-ui" data-view={path.split("/").at(-1)}><GameAudioPanel/>{children}</div></GameAudioProvider></GameProvider>;
}
