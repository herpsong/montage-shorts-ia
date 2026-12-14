import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ACCENT_RGB, BG, F, FPS, clamp, ease } from "./theme";

/** Zoom par segment : nombre fixe, ou [début, fin] pour un zoom lent. */
export type Punch = { from: number; scale: number | [number, number] };
/** Fenêtre d'écran partagé : la vidéo devient une carte x0,6 en bas. */
export type SplitWin = { in: number; out: number };

const splitProgress = (frame: number, splits: SplitWin[]) => {
  let p = 0;
  for (const w of splits) {
    const a = interpolate(frame, [F(w.in), F(w.in) + 14], [0, 1], { ...clamp, easing: ease });
    const b = interpolate(frame, [F(w.out), F(w.out) + 12], [0, 1], { ...clamp, easing: ease });
    p = Math.max(p, a * (1 - b));
  }
  return p;
};

export const VideoLayer: React.FC<{ src: string; punches: Punch[]; splits?: SplitWin[]; end: number; volume?: number }> = ({ src, punches, splits = [], end, volume = 1 }) => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;
  let i = 0;
  punches.forEach((p, k) => {
    if (sec >= p.from) i = k;
  });
  const cur = punches[i];
  const next = punches[i + 1]?.from ?? end;
  const punch = Array.isArray(cur.scale) ? interpolate(sec, [cur.from, next], cur.scale) : cur.scale;
  const p = splitProgress(frame, splits);
  const s = interpolate(p, [0, 1], [1, 0.6]);
  const x = interpolate(p, [0, 1], [0, 216]);
  const y = interpolate(p, [0, 1], [0, 790]);
  return (
    <div
      style={{
        position: "absolute",
        width: 1080,
        height: 1920,
        left: 0,
        top: 0,
        transform: `translate(${x}px, ${y}px) scale(${s})`,
        transformOrigin: "top left",
        borderRadius: p * 60,
        overflow: "hidden",
        boxShadow: p > 0 ? `0 30px 80px rgba(10,10,11,${0.25 * p})` : "none",
      }}
    >
      <OffthreadVideo src={staticFile(src)} volume={volume} style={{ width: 1080, height: 1920, transform: `scale(${punch})`, transformOrigin: "50% 36%" }} />
    </div>
  );
};

/** Fond dégradé blanc → bleu doux visible pendant l'écran partagé. */
export const SplitBackdrop: React.FC<{ splits: SplitWin[] }> = ({ splits }) => {
  const frame = useCurrentFrame();
  let o = 0;
  for (const w of splits) o = Math.max(o, interpolate(frame, [F(w.in), F(w.in) + 10, F(w.out), F(w.out) + 12], [0, 1, 1, 0], clamp));
  if (o <= 0) return null;
  const drift = Math.sin(frame / 40) * 30;
  return (
    <AbsoluteFill style={{ opacity: o, background: `linear-gradient(180deg, #FFFFFF 0%, ${BG} 35%, #D6E6FF 100%)` }}>
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: 450,
          left: 90 + drift,
          top: 1050,
          background: `radial-gradient(circle, rgba(${ACCENT_RGB},0.22), rgba(${ACCENT_RGB},0) 65%)`,
        }}
      />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(10,10,11,0.07) 2px, transparent 2px)", backgroundSize: "36px 36px" }} />
    </AbsoluteFill>
  );
};

export const isInSplit = (sec: number, splits: SplitWin[]) => splits.some((w) => sec >= w.in && sec < w.out);
