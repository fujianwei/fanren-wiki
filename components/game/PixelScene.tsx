"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import type { SceneArt } from "@/lib/game/scene-art";
import { soundForScene } from "@/lib/game/audio-config";
import InkIcon from "./InkIcon";
import { useSceneAudio } from "./GameAudio";

interface Props {
  scene: SceneArt;
  children?: ReactNode;
  className?: string;
  priority?: boolean;
  compact?: boolean;
}

export default function PixelScene({ scene, children, className = "", priority = false, compact = false }: Props) {
  useSceneAudio(scene.src, soundForScene(scene.src));
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const useFallback = failedSrc === scene.src && Boolean(scene.fallbackSrc);
  const src = useFallback ? scene.fallbackSrc! : scene.src;
  const viewer = useRef<HTMLDialogElement>(null);
  const alt = `${scene.label}场景`;

  return (
    <div
      className={`scene-frame relative overflow-hidden ${className}`}
      style={{ backgroundColor: "#07100c", isolation: "isolate" }}
    >
      <div className={`scene-media relative ${compact ? "scene-media-compact" : ""}`}>
      <Image
        key={src}
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes="(max-width: 640px) calc(100vw - 24px), (max-width: 1280px) 90vw, 920px"
        className="object-cover"
        onError={() => {
          if (failedSrc !== scene.src && scene.fallbackSrc) setFailedSrc(scene.src);
        }}
        style={{
          imageRendering: scene.pixelated === false ? "auto" : "pixelated",
          filter: "brightness(1.12) saturate(1.06) contrast(1.02)",
        }}
      />
      <div
        className="scene-shade absolute inset-0 pointer-events-none"
        style={{
          background: [
            "linear-gradient(180deg, rgba(4,8,6,.05) 0%, rgba(4,8,6,.02) 48%, rgba(4,8,6,.88) 100%)",
            "linear-gradient(90deg, rgba(4,8,6,.34), transparent 24%, transparent 76%, rgba(4,8,6,.34))",
            "radial-gradient(ellipse at center, transparent 42%, rgba(3,7,5,.28) 100%)",
          ].join(", "),
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none opacity-[.08]"
        style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent 0 3px, rgba(255,255,255,.20) 3px 4px)" }}
      />
      <div
        className="absolute inset-0 pointer-events-none opacity-[.16]"
        style={{ backgroundImage: `linear-gradient(90deg, ${scene.accent}14, transparent 32%, transparent 70%, ${scene.accent}12)` }}
      />
      </div>
      {children}
      <button className="inspect-art" aria-label={"查看原画 · " + scene.label} title="查看原画" onClick={()=>viewer.current?.showModal()}><InkIcon name="eye" size={20}/></button>
      <dialog ref={viewer} className="art-viewer" aria-label={alt} onClick={()=>viewer.current?.close()}>
        <Image src={src} alt={alt} fill sizes="100vw" unoptimized style={{objectFit:"contain"}}/>
        <button aria-label="关闭原画"><InkIcon name="close"/></button>
        <span>{scene.label}</span>
      </dialog>
    </div>
  );
}
