import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ACCENT_LIGHT, ACCENT_RGB, ACCENT_TEXT, ON_ACCENT, BLUE, BORDER, F, FPS, GEIST, GRAY, INK, INTER, MONO, clamp, ease, useSpring } from "./theme";
import { Card, Icon, Pill, StepHeader, Word } from "./ui";

/* ------------------------------------------------------------ progression / résultat */

/** Anneau de progression centré (le personnage peut se placer dedans). */
export const ProgressRing: React.FC<{ from: number; fill: [number, number]; out: number; top?: number }> = ({ from, fill, out, top = 160 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < F(from) || frame > F(out)) return null;
  const sp = spring({ frame: frame - F(from), fps, config: { damping: 13 } });
  const p = interpolate(frame, [F(fill[0]), F(fill[1])], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const o = interpolate(frame, [F(out) - 7, F(out)], [1, 0], clamp);
  const r = 130;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: "absolute", left: 370, top, width: 340, height: 340, transform: `scale(${sp * (0.7 + 0.3 * o)})`, opacity: o }}>
      <svg width="340" height="340" viewBox="0 0 340 340">
        <circle cx="170" cy="170" r="160" fill="#fff" opacity="0.95" />
        <circle cx="170" cy="170" r={r} stroke="#E5E7EB" strokeWidth="18" fill="none" />
        <circle cx="170" cy="170" r={r} stroke={BLUE} strokeWidth="18" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} transform="rotate(-90 170 170)" />
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------ automatisation */

/** Badge d'étape + carte interrupteur cliquée par un curseur. */
export const ToggleCard: React.FC<{ at: number; clickAt: number; end: number; label: string; step?: string; title?: Word[] }> = ({ at, clickAt, end, label, step, title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = F(at);
  if (frame < a || frame > F(end)) return null;
  const sp = spring({ frame: frame - a, fps, config: { damping: 13 } });
  const out = interpolate(frame, [F(end) - 5, F(end)], [1, 0], clamp);
  const clickF = F(clickAt);
  const on = spring({ frame: frame - clickF, fps, config: { damping: 12, stiffness: 220 } });
  const curX = interpolate(frame, [a + 6, clickF - 2], [1000, 820], { ...clamp, easing: ease });
  const curY = interpolate(frame, [a + 6, clickF - 2], [560, 410], { ...clamp, easing: ease });
  const press = interpolate(frame, [clickF - 2, clickF, clickF + 4], [1, 0.8, 1], clamp);
  return (
    <>
      {step && title && (
        <div style={{ opacity: out }}>
          <StepHeader start={at} end={end} step={step} title={title} top={120} />
        </div>
      )}
      <Card style={{ left: 300, top: 330, width: 680, height: 160, opacity: out * sp, transform: `translateX(${(1 - sp) * 200}px)`, display: "flex", alignItems: "center", padding: "0 36px", justifyContent: "space-between" }}>
        <div style={{ fontFamily: GEIST, fontWeight: 600, fontSize: 44, letterSpacing: "-0.02em", color: INK }}>{label}</div>
        <div style={{ width: 170, height: 96, borderRadius: 48, background: on > 0.5 ? BLUE : "#D1D5DB", position: "relative", boxShadow: on > 0.5 ? `0 0 0 ${on * 10}px rgba(${ACCENT_RGB},0.15)` : "none" }}>
          <div style={{ position: "absolute", top: 8, left: 8 + on * 74, width: 80, height: 80, borderRadius: 40, background: "#fff", boxShadow: "0 4px 10px rgba(0,0,0,0.2)" }} />
        </div>
      </Card>
      <div style={{ position: "absolute", left: curX, top: curY, transform: `scale(${press})`, opacity: out * interpolate(frame, [a + 4, a + 8], [0, 1], clamp) }}>{Icon.cursor(70)}</div>
    </>
  );
};

/** Calendrier 4 semaines : la colonne du lundi se coche aux instants ticks. */
export const WeekCalendar: React.FC<{ at: number; end: number; ticks: number[]; title: Word[] }> = ({ at, end, ticks, title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = F(at);
  if (frame < a || frame > F(end)) return null;
  const sp = spring({ frame: frame - a, fps, config: { damping: 14 } });
  const out = interpolate(frame, [F(end) - 6, F(end)], [1, 0], clamp);
  const days = ["L", "M", "M", "J", "V", "S", "D"];
  return (
    <Card style={{ left: 90, top: 140, width: 900, height: 400, padding: "30px 40px", opacity: out * Math.min(1, sp * 1.4), transform: `translateY(${(1 - sp) * -100}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: GEIST, fontWeight: 700, fontSize: 50, letterSpacing: "-0.02em", color: INK }}>
        {Icon.calendar(BLUE, 50)}
        {title.map((w, j) => (
          <React.Fragment key={j}>{w.hl ? <Pill>{w.t}</Pill> : <span>{w.t}</span>}</React.Fragment>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10, marginTop: 22 }}>
        {days.map((d, i) => (
          <div key={i} style={{ textAlign: "center", fontFamily: MONO, fontWeight: 600, fontSize: 22, color: GRAY }}>
            {d}
          </div>
        ))}
        {Array.from({ length: 28 }).map((_, i) => {
          const row = Math.floor(i / 7);
          const isMon = i % 7 === 0;
          const tk = isMon && ticks[row] !== undefined ? spring({ frame: frame - F(ticks[row]), fps, config: { damping: 10, stiffness: 220 } }) : 0;
          return (
            <div
              key={i}
              style={{
                height: 50,
                borderRadius: 12,
                background: isMon && tk > 0.05 ? BLUE : "#F3F4F6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: isMon ? `scale(${1 + 0.25 * Math.sin(Math.min(1, tk) * Math.PI)})` : undefined,
              }}
            >
              {isMon && tk > 0.05 && <div style={{ transform: `scale(${tk})` }}>{Icon.house("#fff", 28)}</div>}
            </div>
          );
        })}
      </div>
    </Card>
  );
};

/* ------------------------------------------------------------ appel à l'action */

/** Mot géant qui défile (plein / contour en alternance). */
export const WordMarquee: React.FC<{ word: string; at: number; end: number; top?: number }> = ({ word, at, end, top = 170 }) => {
  const frame = useCurrentFrame();
  const a = F(at);
  if (frame < a) return null;
  const x = interpolate(frame, [a, F(end)], [500, -2000]);
  const o = interpolate(frame, [a, a + 4], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top, left: 0, whiteSpace: "nowrap", transform: `translateX(${x}px)`, opacity: o, lineHeight: 1 }}>
      {[false, true, false, true].map((hollow, k) => (
        <span
          key={k}
          style={{
            fontFamily: GEIST,
            fontWeight: 800,
            fontSize: 250,
            letterSpacing: "-0.04em",
            color: hollow ? "transparent" : INK,
            WebkitTextStroke: hollow ? `5px ${INK}` : undefined,
            marginRight: 50,
          }}
        >
          {word}
        </span>
      ))}
    </div>
  );
};

/** Faux commentaire Instagram : le mot s'écrit, « Publier » est cliqué, cœur. */
export const CommentCTA: React.FC<{ word: string; at: number; publishAt: number; ribbon?: string; top?: number }> = ({ word, at, publishAt, ribbon, top = 1010 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = F(at);
  if (frame < a) return null;
  const sp = spring({ frame: frame - a, fps, config: { damping: 13 } });
  const n = Math.max(0, Math.min(word.length, Math.floor((frame - a - 6) / 3)));
  const pub = F(publishAt);
  const press = interpolate(frame, [pub - 2, pub, pub + 4], [1, 0.85, 1], clamp);
  const liked = spring({ frame: frame - (pub + 6), fps, config: { damping: 8, stiffness: 220 } });
  const rib = spring({ frame: frame - a - 4, fps, config: { damping: 12 } });
  return (
    <div style={{ position: "absolute", left: 90, top, width: 900, transform: `translateY(${(1 - sp) * 200}px)`, opacity: Math.min(1, sp * 1.5) }}>
      {ribbon && (
        <div style={{ display: "flex", justifyContent: "center", marginBottom: -18, position: "relative", zIndex: 2, transform: `scale(${rib})` }}>
          <div style={{ background: BLUE, color: ON_ACCENT, fontFamily: GEIST, fontWeight: 700, fontSize: 40, letterSpacing: "-0.02em", padding: "8px 26px 12px", borderRadius: 16 }}>{ribbon}</div>
        </div>
      )}
      <div style={{ background: "#fff", borderRadius: 34, border: `2px solid ${BORDER}`, boxShadow: "0 24px 60px rgba(10,10,11,0.25)", padding: "34px 36px 26px" }}>
        <div style={{ textAlign: "center", fontFamily: GEIST, fontWeight: 600, fontSize: 32, color: INK, letterSpacing: "-0.01em" }}>Commentaires</div>
        <div style={{ height: 2, background: BORDER, margin: "18px -36px 22px" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 36, background: `conic-gradient(${BLUE}, ${ACCENT_LIGHT}, ${BLUE})`, padding: 4 }}>
            <div style={{ width: "100%", height: "100%", borderRadius: 32, background: "#E5E7EB", border: "3px solid #fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{Icon.house(GRAY, 30)}</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 26, color: GRAY }}>toi · à l'instant</div>
            <div style={{ fontFamily: GEIST, fontWeight: 800, fontSize: 56, letterSpacing: "-0.02em", color: INK, minHeight: 64 }}>
              {word.slice(0, n)}
              {frame < pub && Math.floor(frame / 8) % 2 === 0 && <span style={{ color: ACCENT_TEXT, fontWeight: 400 }}>|</span>}
            </div>
          </div>
          <div style={{ transform: `scale(${1 + 0.4 * Math.sin(Math.min(1, liked) * Math.PI)})` }}>{Icon.heart(liked > 0.1 ? "#E11D48" : INK, liked > 0.1, 46)}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
          <div style={{ fontFamily: GEIST, fontWeight: 700, fontSize: 34, color: ACCENT_TEXT, transform: `scale(${press})` }}>Publier</div>
        </div>
      </div>
    </div>
  );
};
