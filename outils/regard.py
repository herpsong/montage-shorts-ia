"""Mesure le mouvement de la tête autour de chaque phrase (aide à couper avant que le regard/le corps parte).
usage: outils/video-use/.venv/bin/python -I outils/regard.py <rush> a-b a-b ...   (plages de parole de prep)""" 
import subprocess, sys
import numpy as np

video = sys.argv[1]
W, H = 108, 192
for s in sys.argv[2:]:
    a, b = map(float, s.split("-"))
    t0, t1 = max(0, a - 1.5), b + 1.5
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t0:.3f}", "-i", video, "-t", f"{t1-t0:.3f}",
                          "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
    head = fr[:, int(H * .05):int(H * .42), int(W * .2):int(W * .8)]   # tête + épaules, sans les mains
    d = np.abs(np.diff(head, axis=0)).mean(axis=(1, 2))
    ts = t0 + (np.arange(len(d)) + 1) / 30
    # seuil : médiane pendant la parole x2.5 (au moins 2.0)
    speak = d[(ts > a) & (ts < b)]
    thr = max(2.0, float(np.median(speak)) * 2.5)
    # fin : premier instant après b-0.3 où le mouvement dépasse le seuil sur 3 images
    hi = d > thr
    out = None
    for i in range(len(d) - 3):
        if ts[i] > b - 0.3 and hi[i:i + 3].all():
            out = ts[i]; break
    inn = None
    for i in range(len(d) - 1, 2, -1):
        if ts[i] < a + 0.3 and hi[i - 3:i].all():
            inn = ts[i]; break
    pk = " ".join(f"{x:.0f}" for x in d[(ts > b - 0.4) & (ts < b + 1.0)][::3])
    print(f"{a:7.2f}-{b:7.2f} seuil {thr:4.1f}  stable depuis {inn if inn is None else round(inn,2)}  bouge à {out if out is None else round(out,2)}   | fin: {pk}")
