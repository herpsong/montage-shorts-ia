import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/GeistMono";

export const { fontFamily: GEIST } = loadGeist("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin", "latin-ext"] });
export const { fontFamily: INTER } = loadInter("normal", { weights: ["400", "500", "600"], subsets: ["latin", "latin-ext"] });
export const { fontFamily: MONO } = loadMono("normal", { weights: ["500", "600"], subsets: ["latin"] });

// Charte de la marque — À PERSONNALISER à l'installation (voir style-montage.md, section « Ma marque »).
// Polices : n'importe quelle police Google Fonts via @remotion/google-fonts (remplacer les imports ci-dessus).
export const INK = "#0F172A"; // encre : textes, contours
export const BLUE = "#2563EB"; // couleur d'accent : mots-clés, pastilles (nom gardé pour compatibilité)
export const BG = "#F8FAFC";
export const GRAY = "#6B7280";
export const BORDER = "#E5E7EB";
export const BLUE_SOFT = "#DBEAFE";
export const ON_ACCENT = "#FFFFFF"; // couleur du texte posé sur l'accent (blanc sur un accent foncé, noir sur un accent clair)
export const ACCENT_RGB = "37,99,235"; // accent en r,g,b pour les ombres et halos
export const ACCENT_LIGHT = "#60A5FA"; // accent éclairci (dégradés)
export const ACCENT_TEXT = "#2563EB"; // accent foncé, pour un texte coloré sur fond clair

export const FPS = 30;
export const F = (s: number) => Math.round(s * FPS);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);

export const useSpring = (startSec: number, cfg = { damping: 13, stiffness: 170, mass: 0.8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - F(startSec), fps, config: cfg });
};

/** 0 → 1 → 0 entre a et b (secondes), fondus de d images. */
export const fadeWindow = (frame: number, a: number, b: number, d = 6) =>
  interpolate(frame, [F(a), F(a) + d, F(b) - d, F(b)], [0, 1, 1, 0], clamp);

export type Timeline = {
  segments: { id: string; from: number; to: number }[];
  words: { t: string; s: number; e: number; seg: string }[];
  duration: number;
};
