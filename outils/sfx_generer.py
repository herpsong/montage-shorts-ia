"""Génère les bruitages « design sonore » dans studio-remotion/public/sfx.

Usage : outils/video-use/.venv/bin/python -I outils/sfx_generer.py
Sons : riser, reverse-piano, vibreur, shutter (48 kHz mono, crête -3 dBFS).
"""
import wave
from pathlib import Path

import numpy as np

SR = 48000
OUT = Path(__file__).resolve().parent / "studio-remotion" / "public" / "sfx"
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(SR * d)) / SR


def norm(x, db=-3.0):
    return x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20)


def fade(x, a=0.005, b=0.01):
    na, nb = int(SR * a), int(SR * b)
    x[:na] *= np.linspace(0, 1, na)
    x[-nb:] *= np.linspace(1, 0, nb)
    return x


def lowpass(x, fc):
    # filtre passe-bas simple (1er ordre), fc peut varier dans le temps
    fc = np.broadcast_to(fc, x.shape)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x)
    p = 0.0
    for i, v in enumerate(x):
        p = (1 - a[i]) * v + a[i] * p
        y[i] = p
    return y


def riser(d=2.0):
    # montée de tension : souffle qui s'ouvre + sinus qui glisse vers l'aigu, crescendo jusqu'à la fin
    tt = t(d)
    k = tt / d
    noise = lowpass(rng.standard_normal(len(tt)), 300 + 7000 * k**2)
    f = 180 * (2 ** (3 * k**1.5))  # +3 octaves
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    x = (0.7 * noise / (np.abs(noise).max() + 1e-9) + 0.5 * tone) * k**2.2
    return fade(x, 0.01, 0.004)  # coupe nette à la fin = le moment fort tombe juste après


def reverse_piano(d=1.6):
    # note de piano (accord La mineur) inversée : monte doucement puis s'arrête net
    tt = t(d)
    x = np.zeros_like(tt)
    for f0 in (220.0, 261.63, 329.63, 440.0):
        for h, g in ((1, 1.0), (2, 0.45), (3, 0.22), (4, 0.1), (5, 0.05)):
            x += g * np.sin(2 * np.pi * f0 * h * tt * (1 + 0.0004 * h * h)) * np.exp(-tt * (2.2 + 0.9 * h))
    x = x[::-1].copy()
    return fade(x, 0.02, 0.006)


def vibreur(d=1.1):
    # téléphone qui vibre : deux salves de bourdonnement ~170 Hz
    tt = t(d)
    buzz = np.sign(np.sin(2 * np.pi * 172 * tt)) * 0.6 + np.sin(2 * np.pi * 344 * tt) * 0.3
    buzz = lowpass(buzz, 1200)
    env = np.zeros_like(tt)
    for s, e in ((0.0, 0.42), (0.62, 1.04)):
        m = (tt >= s) & (tt < e)
        local = (tt[m] - s) / (e - s)
        env[m] = np.minimum(1, np.minimum(local * 25, (1 - local) * 25))
    return fade(buzz * env * (1 + 0.15 * np.sin(2 * np.pi * 11 * tt)))


def shutter(d=0.22):
    # déclencheur photo : clac d'ouverture + clac de fermeture 70 ms plus tard
    tt = t(d)
    x = np.zeros_like(tt)
    for s, g, fc in ((0.0, 1.0, 5000), (0.07, 0.8, 3500)):
        n = int(SR * 0.045)
        i = int(SR * s)
        burst = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 90)
        burst = burst - lowpass(burst, 600)  # retire le grave
        burst = lowpass(burst, fc)
        thunk = np.sin(2 * np.pi * 140 * np.arange(n) / SR) * np.exp(-np.arange(n) / SR * 120) * 0.5
        x[i : i + n] += g * (burst / (np.abs(burst).max() + 1e-9) + thunk)
    return fade(x, 0.001, 0.02)


def write(name, x):
    y = (norm(x) * 32767).astype(np.int16)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(y.tobytes())
    print(f"{name}.wav  {len(y) / SR:.2f} s")


if __name__ == "__main__":
    write("riser", riser())
    write("reverse-piano", reverse_piano())
    write("vibreur", vibreur())
    write("shutter", shutter())
