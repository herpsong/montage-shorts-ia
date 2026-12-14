#!/usr/bin/env python3
"""Kit de montage de shorts — 3 commandes, sorties compactes.

  python3 outils/monter.py prep   <fichier dans a-monter/> <slug>
      → range la vidéo dans videos/<date>-<slug>/, transcrit (Whisper local),
        détecte la parole, écrit un edl.json brouillon et affiche le tout en compact.
  python3 outils/monter.py cut    <slug>
      → voix débruitée + normalisée, LUT, coupes avec fondus 30 ms, base.mp4,
        timeline.json (mots corrigés), copie dans le studio Remotion.
  python3 outils/monter.py render <slug>
      → rendu Remotion, loudnorm -14 LUFS, export versionné, mesure du son,
        planche de contrôle (une seule image) dans travail/controle.jpg.

edl.json (à éditer entre prep et cut) :
  segments : [{"id": "HOOK", "start": 1.84, "end": 4.78}, ...]  (secondes du rush ; "hold": 2.0 = image figée en fin)
  fixes    : {"Clode": "Claude"}                                  (mot exact → correction)
  merges   : [[["chat", "GPT"], "ChatGPT"]]                       (suite de mots → un mot)
  drop     : ["euh", "?"]                                          (mots à retirer des sous-titres)
  lut      : null ou "mon-look.cube"                                (facultatif, fichier dans luts/)
"""
from __future__ import annotations

import datetime as dt
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VIDEOS = ROOT / "videos"
INBOX = ROOT / "a-monter"
STUDIO = ROOT / "outils" / "studio-remotion"
VU = ROOT / "outils" / "video-use"
PY = VU / ".venv" / "bin" / "python"

VOICE_CHAIN = (
    "highpass=f=80,afftdn=nr=12:nf=-40:tn=1,"
    "agate=threshold=0.015:ratio=2:attack=5:release=150,deesser,"
    "acompressor=threshold=-20dB:ratio=3:attack=10:release=120:makeup=2,"
    "loudnorm=I=-16:TP=-2:LRA=7"
)
PAD_IN, PAD_OUT = 0.08, 0.12


def run(cmd: list[str], **kw) -> str:
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode != 0:
        sys.exit(f"ÉCHEC : {' '.join(map(str, cmd[:4]))}…\n{r.stderr[-1500:]}")
    return r.stdout + r.stderr


def find_dir(slug: str) -> Path:
    hits = sorted(VIDEOS.glob(f"*-{slug}"))
    if not hits:
        sys.exit(f"Aucun dossier videos/*-{slug}")
    return hits[-1]


def duration(p: Path) -> float:
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]).strip())


def speech_ranges(src: Path) -> list[tuple[float, float]]:
    out = run(["ffmpeg", "-i", str(src), "-map", "0:a:0", "-af", "highpass=f=80,silencedetect=n=-35dB:d=0.3", "-f", "null", "-"])
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    total = duration(src)
    talk, cur = [], 0.0
    for s, e in zip(starts, ends + [total]):
        if s - cur > 0.25:
            talk.append((round(cur, 2), round(s, 2)))
        cur = e
    if total - cur > 0.25:
        talk.append((round(cur, 2), round(total, 2)))
    return talk


# ---------------------------------------------------------------- prep
def prep(fichier: str, slug: str) -> None:
    src = Path(fichier)
    if not src.exists():
        src = INBOX / fichier
    if not src.exists():
        sys.exit(f"Introuvable : {fichier}")
    d = VIDEOS / f"{dt.date.today():%Y-%m-%d}-{slug}"
    for sub in ("rush", "travail", "export"):
        (d / sub).mkdir(parents=True, exist_ok=True)
    rush = d / "rush" / src.name
    if src.resolve() != rush.resolve():
        shutil.move(str(src), rush)
    tr = d / "travail"
    run([str(PY), str(VU / "helpers" / "transcribe.py"), str(rush), "--edit-dir", str(tr), "--language", "fr"])
    run([str(PY), str(VU / "helpers" / "pack_transcripts.py"), "--edit-dir", str(tr)])
    talk = speech_ranges(rush)
    segs = [{"id": f"S{i+1:02d}", "start": round(max(0, a - PAD_IN), 2), "end": round(b + PAD_OUT, 2)} for i, (a, b) in enumerate(talk)]
    edl = {"source": str(rush.relative_to(ROOT)), "segments": segs, "fixes": {}, "merges": [], "drop": ["?"], "lut": None}
    (tr / "edl.json").write_text(json.dumps(edl, ensure_ascii=False, indent=1))
    print(f"Dossier : {d.relative_to(ROOT)}   durée rush : {duration(rush):.1f}s")
    print((tr / "takes_packed.md").read_text().split("\n", 4)[-1])
    print("Parole détectée (énergie) :", " ".join(f"[{a}-{b}]" for a, b in talk))
    print(f"edl.json brouillon écrit ({len(segs)} segments) — retirer apartés/faux départs, nommer les segments, ajouter fixes.")


# ---------------------------------------------------------------- cut
def build_words(tr: Path, edl: dict) -> dict:
    raw = json.loads(next((tr / "transcripts").glob("*.json")).read_text())
    ws = [w for w in raw["words"] if w.get("type", "word") == "word"]
    out, segs, off = [], [], 0.0
    for s in edl["segments"]:
        d = s["end"] - s["start"] + float(s.get("hold", 0))
        segs.append({"id": s["id"], "from": round(off, 3), "to": round(off + d, 3)})
        for w in ws:
            if w["end"] > s["start"] + 0.05 and w["start"] < s["end"]:
                out.append({"t": w["text"].strip(), "s": round(max(0, w["start"] - s["start"]) + off, 3), "e": round(min(w["end"], s["end"]) - s["start"] + off, 3), "seg": s["id"]})
        off += d
    # fusions
    for seq, new in edl.get("merges", []):
        i = 0
        while i <= len(out) - len(seq):
            if [x["t"] for x in out[i : i + len(seq)]] == seq:
                out[i] = {**out[i], "t": new, "e": out[i + len(seq) - 1]["e"]}
                del out[i + 1 : i + len(seq)]
            i += 1
    fixes, drop = edl.get("fixes", {}), set(edl.get("drop", []))
    words = [{**w, "t": fixes.get(w["t"], w["t"])} for w in out if w["t"] not in drop]
    return {"segments": segs, "words": words, "duration": round(off, 3)}


def cut(slug: str) -> None:
    d = find_dir(slug)
    tr = d / "travail"
    edl = json.loads((tr / "edl.json").read_text())
    rush = ROOT / edl["source"]
    lut_name = edl.get("lut")
    lut = ROOT / "luts" / lut_name if lut_name else None
    if lut is not None and not lut.exists():
        sys.exit(f"LUT introuvable : {lut} (mettre \"lut\": null dans edl.json pour s'en passer)")
    voix = tr / "voix.wav"
    run(["ffmpeg", "-v", "error", "-y", "-i", str(rush), "-map", "0:a:0", "-af", VOICE_CHAIN, "-ar", "48000", "-ac", "2", str(voix)])
    clips = tr / "clips"
    clips.mkdir(exist_ok=True)
    lst = []
    vf = f"scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920," + (f"lut3d=file='{lut}'," if lut else "") + "fps=30"
    for i, s in enumerate(edl["segments"]):
        du = s["end"] - s["start"]
        hold = float(s.get("hold", 0))  # image figée ajoutée en fin de segment (s)
        c = clips / f"c{i:02d}.mp4"
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(s["start"]), "-i", str(rush), "-ss", str(s["start"]), "-i", str(voix), "-t", f"{du + hold:.3f}",
             "-map", "0:v:0", "-map", "1:a:0", "-vf", (f"trim=duration={du:.3f},setpts=PTS-STARTPTS," if hold else "") + vf + (f",tpad=stop_mode=clone:stop_duration={hold}" if hold else ""), "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p",
             "-af", (f"atrim=duration={du:.3f}," if hold else "") + f"afade=t=in:st=0:d=0.03,afade=t=out:st={du-0.03:.3f}:d=0.03" + (f",apad=pad_dur={hold}" if hold else ""), "-c:a", "aac", "-b:a", "192k", "-ar", "48000", str(c)])
        lst.append(f"file '{c.name}'")
    (clips / "list.txt").write_text("\n".join(lst) + "\n")
    base = tr / "base.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(clips / "list.txt"), "-c", "copy", str(base)])
    tl = build_words(tr, edl)
    (tr / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False))
    pub = STUDIO / "public" / slug
    pub.mkdir(parents=True, exist_ok=True)
    shutil.copy(base, pub / "base.mp4")
    vdir = STUDIO / "src" / "videos" / slug
    vdir.mkdir(parents=True, exist_ok=True)
    shutil.copy(tr / "timeline.json", vdir / "timeline.json")
    print(f"base.mp4 : {tl['duration']:.2f}s ({len(edl['segments'])} segments) → public/{slug}/base.mp4")
    print("Segments (timeline montée) :", " ".join(f"{s['id']}@{s['from']}" for s in tl["segments"]))
    print("Mots :", " ".join(f"{w['t']}@{w['s']}" for w in tl["words"]))


# ---------------------------------------------------------------- render
def render(slug: str) -> None:
    d = find_dir(slug)
    tr = d / "travail"
    raw = STUDIO / "out" / f"{slug}.mp4"
    raw.parent.mkdir(exist_ok=True)
    run(["npx", "remotion", "render", "src/index.ts", slug, str(raw), "--codec=h264", "--crf=17", "--audio-bitrate=192k", "--concurrency=6", "--log=error"], cwd=STUDIO)
    n = 1
    while (d / "export" / f"{slug}-short-v{n}.mp4").exists():
        n += 1
    final = d / "export" / f"{slug}-short-v{n}.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=7", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(final)])
    m = run(["ffmpeg", "-hide_banner", "-i", str(final), "-af", "ebur128=peak=true", "-f", "null", "-"])
    summ = m[m.rfind("Summary") :]
    lufs = re.search(r"I:\s+(-?[\d.]+) LUFS", summ)
    peak = re.search(r"Peak:\s+(-?[\d.]+) dBFS", summ)
    # planche de contrôle : début, chaque changement de segment (+0,1 s), fin
    tl = json.loads((tr / "timeline.json").read_text())
    pts = [0.3] + [s["from"] + 0.1 for s in tl["segments"][1:]] + [tl["duration"] - 0.3]
    pts = pts[:12]
    tiles = []
    for k, t in enumerate(pts):
        p = tr / f"_ctrl{k:02d}.png"
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", str(final), "-frames:v", "1", "-vf", "scale=240:-1", str(p)])
        tiles.append(p)
    cols = min(6, len(tiles))
    inputs = sum((["-i", str(p)] for p in tiles), [])
    run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", f"{''.join(f'[{i}]' for i in range(len(tiles)))}xstack=inputs={len(tiles)}:layout=" + "|".join(f"{(i % cols)*240}_{(i // cols)*427}" for i in range(len(tiles))) + ":fill=black", str(tr / "controle.jpg")])
    for p in tiles:
        p.unlink()
    print(f"Export : {final.relative_to(ROOT)}  ({duration(final):.2f}s)")
    print(f"Son : {lufs.group(1) if lufs else '?'} LUFS, crête {peak.group(1) if peak else '?'} dBFS")
    print(f"Contrôle : {(tr / 'controle.jpg').relative_to(ROOT)}  (instants : {', '.join(f'{t:.1f}' for t in pts)})")


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in {"prep", "cut", "render"}:
        sys.exit(__doc__)
    {"prep": lambda: prep(sys.argv[2], sys.argv[3]), "cut": lambda: cut(sys.argv[2]), "render": lambda: render(sys.argv[2])}[sys.argv[1]]()
