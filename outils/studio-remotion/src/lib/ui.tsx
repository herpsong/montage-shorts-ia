import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ON_ACCENT, BLUE, BLUE_SOFT, BORDER, F, GEIST, INK, MONO, clamp, useSpring } from "./theme";

/* ------------------------------------------------------------ icônes */
export const Icon = {
  house: (c = INK, s = 34) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M10 21v-6h4v6" />
    </svg>
  ),
  bed: (c = INK, s = 34) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 18V7" />
      <path d="M3 13h18v5" />
      <path d="M21 13a3 3 0 0 0-3-3h-7v3" />
      <circle cx="7" cy="11" r="1.6" />
    </svg>
  ),
  area: (c = INK, s = 34) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M4 9h3M4 14h3M9 4v3M14 4v3" />
    </svg>
  ),
  pin: (c = INK, s = 34) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  ),
  check: (c = "#fff", s = 28) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5 10 17.5 19 7" />
    </svg>
  ),
  dice: (c = INK, s = 44) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinejoin="round">
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <circle cx="8.5" cy="8.5" r="1.3" fill={c} />
      <circle cx="15.5" cy="15.5" r="1.3" fill={c} />
      <circle cx="12" cy="12" r="1.3" fill={c} />
      <circle cx="15.5" cy="8.5" r="1.3" fill={c} />
      <circle cx="8.5" cy="15.5" r="1.3" fill={c} />
    </svg>
  ),
  chart: (c = BLUE, s = 44) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18" />
      <path d="m7 15 4-4 3 3 6-7" />
    </svg>
  ),
  calendar: (c = BLUE, s = 44) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  ),
  compare: (c = "#fff", s = 44) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 7h12l-3-3M17 17H5l3 3" />
    </svg>
  ),
  heart: (c = INK, filled = false, s = 34) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill={filled ? c : "none"} stroke={c} strokeWidth="2" strokeLinejoin="round">
      <path d="M12 20s-7.5-4.6-9.2-9.3C1.6 7.4 3.9 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.1 0 5.4 2.9 4.2 6.2C19.5 15.4 12 20 12 20Z" />
    </svg>
  ),
  cursor: (s = 56) => (
    <svg width={s} height={s} viewBox="0 0 24 24">
      <path d="M5 3l14 8-6 1.6L10 19z" fill={INK} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  ),
};
export type IconName = keyof typeof Icon;

/* ------------------------------------------------------------ éléments de base */
export const Pill: React.FC<{ children: React.ReactNode; bg?: string; color?: string; style?: React.CSSProperties }> = ({
  children,
  bg = BLUE,
  color = ON_ACCENT,
  style,
}) => <span style={{ background: bg, color, borderRadius: 14, padding: "0 16px 4px", display: "inline-block", ...style }}>{children}</span>;

export const Kicker: React.FC<{ children: React.ReactNode; color?: string; bg?: string }> = ({ children, color = ON_ACCENT, bg = BLUE }) => (
  <div
    style={{
      fontFamily: MONO,
      fontWeight: 600,
      fontSize: 26,
      letterSpacing: "0.14em",
      textTransform: "uppercase",
      color,
      background: bg,
      borderRadius: 10,
      padding: "8px 16px",
      display: "inline-block",
    }}
  >
    {children}
  </div>
);

export const Card: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div
    style={{
      position: "absolute",
      background: "#fff",
      borderRadius: 36,
      border: `2px solid ${BORDER}`,
      boxShadow: "0 24px 60px rgba(10,10,11,0.18), 0 4px 14px rgba(10,10,11,0.08)",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Mots d'un titre ; hl = sur pastille bleue. */
export type Word = { t: string; hl?: boolean };
const renderWords = (ws: Word[]) =>
  ws.map((w, j) => (
    <React.Fragment key={j}>
      {j > 0 && " "}
      {w.hl ? <Pill>{w.t}</Pill> : w.t}
    </React.Fragment>
  ));

/** Titre en encadrés blancs (1 encadré par ligne), kicker optionnel. */
export const TitleBox: React.FC<{ start: number; end: number; kicker?: string; lines: Word[][]; top?: number }> = ({ start, end, kicker, lines, top = 180 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < F(start) || frame > F(end)) return null;
  const out = interpolate(frame, [F(end) - 6, F(end)], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top, left: 0, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: out }}>
      {kicker && (
        <div style={{ transform: `scale(${spring({ frame: frame - F(start), fps, config: { damping: 12 } })})` }}>
          <Kicker>{kicker}</Kicker>
        </div>
      )}
      {lines.map((ln, i) => {
        const sp = spring({ frame: frame - F(start) - 3 - i * 4, fps, config: { damping: 14, stiffness: 160 } });
        return (
          <div
            key={i}
            style={{
              background: "#fff",
              borderRadius: 22,
              padding: "10px 28px 16px",
              fontFamily: GEIST,
              fontWeight: 700,
              fontSize: 64,
              letterSpacing: "-0.02em",
              color: INK,
              boxShadow: "0 14px 40px rgba(10,10,11,0.16)",
              transform: `translateY(${(1 - sp) * 40}px) scale(${0.9 + sp * 0.1})`,
              opacity: sp,
              whiteSpace: "nowrap",
            }}
          >
            {renderWords(ln)}
          </div>
        );
      })}
    </div>
  );
};

/** Badge « ÉTAPE N » + titre court. */
export const StepHeader: React.FC<{ start: number; end: number; step: string; title: Word[]; top?: number; left?: number; align?: "center" | "left" }> = ({
  start,
  end,
  step,
  title,
  top = 110,
  left = 0,
  align = "center",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < F(start) || frame > F(end)) return null;
  const sp = spring({ frame: frame - F(start), fps, config: { damping: 14 } });
  const out = interpolate(frame, [F(end) - 5, F(end)], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        width: align === "center" ? 1080 : undefined,
        display: "flex",
        flexDirection: "column",
        alignItems: align === "center" ? "center" : "flex-start",
        gap: 12,
        opacity: out * sp,
        transform: `translateY(${(1 - sp) * -30}px)`,
      }}
    >
      <Kicker>{step}</Kicker>
      <div
        style={{
          background: "#fff",
          borderRadius: 20,
          padding: "8px 24px 14px",
          fontFamily: GEIST,
          fontWeight: 700,
          fontSize: 54,
          letterSpacing: "-0.02em",
          color: INK,
          boxShadow: "0 12px 34px rgba(10,10,11,0.14)",
          whiteSpace: "nowrap",
        }}
      >
        {renderWords(title)}
      </div>
    </div>
  );
};

/** Pastille à icône qui pop (critères, avantages…). */
export const Chip: React.FC<{ icon: IconName; label: string; at: number }> = ({ icon, label, at }) => {
  const sp = useSpring(at, { damping: 11, stiffness: 200, mass: 0.7 });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        background: "#fff",
        border: `2px solid ${BORDER}`,
        borderRadius: 999,
        padding: "12px 24px 12px 16px",
        fontFamily: GEIST,
        fontWeight: 600,
        fontSize: 36,
        letterSpacing: "-0.02em",
        color: INK,
        boxShadow: "0 8px 20px rgba(10,10,11,0.1)",
        transform: `scale(${sp})`,
        opacity: Math.min(1, sp * 1.5),
      }}
    >
      <div style={{ width: 52, height: 52, borderRadius: 26, background: BLUE_SOFT, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {(Icon[icon] as any)(BLUE, 30)}
      </div>
      {label}
    </div>
  );
};

/** Flash plein écran (transition). */
export const Flash: React.FC<{ at: number; color?: string; max?: number }> = ({ at, color = "#fff", max = 0.9 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [F(at), F(at) + 1, F(at) + 6], [0, max, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: color, opacity: o }} />;
};
