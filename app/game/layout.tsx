"use client";

import { GameProvider } from "@/components/game/GameProvider";
import { GameAudioPanel, GameAudioProvider } from "@/components/game/GameAudio";

export default function GameLayout({ children }: { children: React.ReactNode }) {
  return <GameProvider><GameAudioProvider><div className="game-ui"><GameAudioPanel/>{children}</div></GameAudioProvider></GameProvider>;
}
