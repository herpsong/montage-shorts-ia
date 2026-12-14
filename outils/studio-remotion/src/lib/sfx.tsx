import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { F } from "./theme";

/** Bruitages disponibles dans public/sfx (synthétisés FFmpeg). */
export type Sfx =
  | "whoosh" | "pop" | "click" | "key" | "ding" | "thump"
  | "coin" | "jump" | "bump" | "powerup" // 8-bit (rétro)
  | "riser" | "reverse-piano" | "vibreur" | "shutter"; // design sonore (outils/sfx_generer.py)
export type Cue = { at: number; f: Sfx; v: number };

/** Frappe clavier : une touche toutes les 0,09 s sur chaque intervalle [s, e]. */
export const typingCues = (ranges: { s: number; e: number }[], v = 0.22): Cue[] => {
  const out: Cue[] = [];
  for (const r of ranges) for (let t = r.s; t < r.e - 0.05; t += 0.09) out.push({ at: t, f: "key", v });
  return out;
};

/** Durée des fichiers longs (s). Les autres tiennent dans 1 s. */
const LONG: Partial<Record<Sfx, number>> = { riser: 2.0, "reverse-piano": 1.6, vibreur: 1.1 };

/** Riser / reverse piano : le son finit pile sur le moment fort `hit` (il démarre avant). */
export const buildUp = (hit: number, f: "riser" | "reverse-piano" = "riser", v = 0.35): Cue => ({
  at: Math.max(0, hit - (LONG[f] ?? 0)),
  f,
  v,
});

export const Sounds: React.FC<{ cues: Cue[] }> = ({ cues }) => (
  <>
    {cues.map((s, i) => (
      <Sequence key={i} from={F(s.at)} durationInFrames={s.f === "key" ? 5 : F(LONG[s.f] ?? 1)} layout="none">
        <Audio src={staticFile(`sfx/${s.f}.wav`)} volume={s.v} />
      </Sequence>
    ))}
  </>
);
