import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ACCENT_RGB, BLUE, F, ON_ACCENT, GEIST, INK, Timeline } from "./theme";

type W = Timeline["words"][number];
const norm = (t: string) => t.toLowerCase().replace(/[.,?!:]/g, "").trim();

/** Découpe par tailles imposées (sizes) — découpage par le sens, écrit à la main. */
export const buildChunks = (words: W[], sizes: number[]) => {
  const chunks: { words: W[]; s: number; e: number }[] = [];
  let i = 0;
  for (const n of sizes) {
    const ws = words.slice(i, i + n);
    i += n;
    if (ws.length) chunks.push({ words: ws, s: ws[0].s, e: ws[ws.length - 1].e });
  }
  return chunks.map((c, k) => ({ ...c, end: Math.min(chunks[k + 1]?.s ?? c.e + 0.35, c.e + 0.35) }));
};

/**
 * Sous-titres 2-3 mots, mot actif qui pop, mot-clé sur pastille bleue.
 * y = position normale ; ySplit + inSplit = position pendant l'écran partagé.
 */
export const Captions: React.FC<{
  words: W[];
  sizes: number[];
  keywords: string[];
  hideFrom?: number;
  y?: number;
  ySplit?: number;
  inSplit?: (sec: number) => boolean;
}> = ({ words, sizes, keywords, hideFrom = Infinity, y = 1190, ySplit = 1430, inSplit = () => false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chunks = React.useMemo(() => buildChunks(words, sizes), [words, sizes]);
  const kw = React.useMemo(() => new Set(keywords.map((k) => k.toLowerCase())), [keywords]);
  const sec = frame / fps;
  if (sec >= hideFrom) return null;
  const c = chunks.find((k) => sec >= k.s && sec < k.end);
  if (!c) return null;
  const inSp = spring({ frame: frame - F(c.s), fps, config: { damping: 14, stiffness: 260 } });
  return (
    <div
      style={{
        position: "absolute",
        top: inSplit(sec) ? ySplit : y,
        left: 40,
        width: 1000,
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: "0 18px",
        transform: `scale(${0.85 + 0.15 * inSp})`,
      }}
    >
      {c.words.map((w, i) => {
        const isKw = kw.has(norm(w.t));
        const active = sec >= w.s;
        const wsp = spring({ frame: frame - F(w.s), fps, config: { damping: 10, stiffness: 300 } });
        const base: React.CSSProperties = {
          fontFamily: GEIST,
          fontWeight: 700,
          fontSize: isKw ? 84 : 70,
          letterSpacing: "-0.02em",
          lineHeight: 1.15,
          opacity: active ? 1 : 0.55,
          transform: `scale(${active ? 0.9 + 0.1 * wsp : 0.92})`,
          display: "inline-block",
        };
        if (isKw)
          return (
            <span key={i} style={{ ...base, background: BLUE, color: ON_ACCENT, borderRadius: 18, padding: "0 18px 8px", boxShadow: `0 10px 26px rgba(${ACCENT_RGB},0.4)` }}>
              {w.t.replace(/[\s,.:]+$/, "")}
            </span>
          );
        return (
          <span key={i} style={{ ...base, color: "#fff", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill", textShadow: "0 6px 18px rgba(10,10,11,0.45)" }}>
            {w.t}
          </span>
        );
      })}
    </div>
  );
};
