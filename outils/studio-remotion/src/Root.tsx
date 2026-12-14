import React from "react";
import { Composition } from "remotion";
import { FPS } from "./lib";

// Ajouter ici chaque nouvelle vidéo (import + ligne dans VIDEOS).
// Exemple : import { meta as maVideo } from "./videos/ma-video/Video";
const VIDEOS: { id: string; component: React.FC; duration: number }[] = [];

export const RemotionRoot: React.FC = () => (
  <>
    {VIDEOS.map((v) => (
      <Composition key={v.id} id={v.id} component={v.component} durationInFrames={Math.round(v.duration * FPS)} fps={FPS} width={1080} height={1920} />
    ))}
  </>
);
