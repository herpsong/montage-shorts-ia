/**
 * MODÈLE de short — point de départ de chaque nouvelle vidéo.
 * Pour une nouvelle vidéo : copier ce fichier vers src/videos/<slug>/Video.tsx
 * (monter.py cut y dépose déjà timeline.json), remplacer SLUG, puis adapter
 * T (repères), PUNCHES (zooms), SIZES/KEYWORDS (sous-titres), CUES (bruitages), titres et appel à l'action.
 * Enfin, déclarer la vidéo dans src/Root.tsx.
 * Composants disponibles : src/lib (TitleBox, StepHeader, Chip, Card, ProgressRing, ToggleCard,
 * WeekCalendar, WordMarquee, CommentCTA, Captions, Sounds, Flash…).
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { INK, VideoLayer, Captions, Sounds, Cue, TitleBox, WordMarquee, CommentCTA, Flash } from "../../lib";
import timeline from "./timeline.json";

const SLUG = "modele";
const SRC = `${SLUG}/base.mp4`;
const END = timeline.duration;

// Repères (secondes de la vidéo montée, lus dans la sortie de `monter.py cut`)
const T = { HOOK: 0, CORPS: 3, CTA: Math.max(3.5, END - 2), END };

// Zooms (punch-in) toutes les 5 à 8 s pour relancer l'attention
const PUNCHES = [
  { from: T.HOOK, scale: [1.0, 1.06] as [number, number] },
  { from: T.CORPS, scale: 1.0 },
  { from: T.CORPS + 6, scale: 1.1 },
  { from: T.CTA, scale: [1.0, 1.07] as [number, number] },
];

// Sous-titres : taille de chaque groupe de mots (2-3, découpés par le sens). Par défaut : groupes de 3.
const SIZES = timeline.words.map((_, i) => i).filter((i) => i % 3 === 0).map((i) => Math.min(3, timeline.words.length - i));
// Mots mis en avant sur pastille (en minuscules, sans ponctuation)
const KEYWORDS: string[] = ["exemple"];

// Bruitages : un son = une action visible, environ 8 effets pour 30 s
const CUES: Cue[] = [
  { at: 0.0, f: "whoosh", v: 0.35 },
  { at: T.CORPS, f: "whoosh", v: 0.3 },
  { at: T.CTA, f: "whoosh", v: 0.35 },
  { at: T.CTA + 0.6, f: "pop", v: 0.45 },
];

const CTA_WORD = "INFO"; // mot à commenter (voir style-montage.md)

export const Modele: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <VideoLayer src={SRC} punches={PUNCHES} end={T.END} />

    <TitleBox start={T.HOOK} end={T.CORPS} kicker="Accroche" lines={[[{ t: "Le titre qui" }], [{ t: "arrête le" }, { t: "scroll", hl: true }]]} />

    <TitleBox start={T.CTA} end={T.END} lines={[[{ t: "Tu veux la" }, { t: "suite", hl: true }, { t: "?" }]]} />
    <WordMarquee word={CTA_WORD} at={T.CTA + 0.4} end={T.END} top={560} />
    <CommentCTA word={CTA_WORD} at={T.CTA + 0.6} publishAt={T.CTA + 1.4} ribbon={`Commente « ${CTA_WORD} »`} />

    <Captions words={timeline.words} sizes={SIZES} keywords={KEYWORDS} hideFrom={T.CTA} />

    <Flash at={T.CORPS} max={0.5} />
    <Sounds cues={CUES} />
  </AbsoluteFill>
);

export const meta = { id: SLUG, component: Modele, duration: timeline.duration };
