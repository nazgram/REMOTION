"""Build public/sfx.wav from the timings in src/timing.ts."""
import re
import wave
from pathlib import Path

import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parent.parent
SOURCE = (ROOT / 'src/timing.ts').read_text()
DURATION = float(re.search(r'DURATION = ([\d.]+)', SOURCE).group(1))
T = {k: float(v) for k, v in re.findall(r'^  (\w+): ([\d.]+),', SOURCE, re.M)}
rng = np.random.default_rng(7)
out = np.zeros(int(DURATION * SR))


def add(sound, at, gain):
    i = max(0, int(at * SR))
    sound = sound[: len(out) - i]
    out[i : i + len(sound)] += sound * gain


def time(seconds):
    return np.arange(int(seconds * SR)) / SR


def pop(freq=520):
    t = time(0.14)
    f = freq * (1 + 0.9 * np.exp(-t * 45))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 32) * np.minimum(1, t * 900)


def hit():
    t = time(0.5)
    f = 48 + 110 * np.exp(-t * 26)
    return np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)) * np.minimum(1, t * 600)


def whoosh(seconds=0.4):
    t = time(seconds)
    spectrum = np.fft.rfft(rng.standard_normal(len(t)))
    f = np.fft.rfftfreq(len(t), 1 / SR)
    noise = np.fft.irfft(spectrum * np.exp(-((np.log2(f + 1) - 10.4) ** 2) / 1.3), len(t))
    return noise / np.abs(noise).max() * np.sin(np.pi * t / seconds) ** 2


def ding(freq=1318.5):
    t = time(1.3)
    return sum(a * np.sin(2 * np.pi * freq * m * t) * np.exp(-t * d) for m, a, d in [(1, 0.6, 4), (2.01, 0.25, 7), (3.02, 0.12, 11)]) * np.minimum(1, t * 500)


for key in ('serendah', 'petalPop', 'collection', 'sekarang', 'logo'):
    add(whoosh(), T[key] - 0.3, 0.22)
for key in ('joyClub', 'bayu', 'wishlist', 'saleLagi'):
    add(whoosh(0.32), T[key] - 0.05, 0.18)
for key in ('hook', 'dahMula', 'sepuluh', 'ya', 'semuaAda', 'sekarang', 'empatHari', 'dahTakAda', 'dapatkan'):
    add(hit(), T[key], 0.34)
add(ding(), T['ya'], 0.13)
add(ding(1046.5), T['logo'] + 0.1, 0.18)
for i in range(8):
    add(pop(420 + 45 * i), T['collection'] + 0.07 * i, 0.16)
for i in range(3):
    add(pop(700), T['wishlist'] + i * (T['sekarang'] - T['wishlist']) / 3 + 0.24, 0.2)
for i in range(4):
    add(pop(480 + 70 * i), T['tarikh'] + 0.42 * i, 0.24)

print('peak', round(float(np.abs(out).max()), 3))
with wave.open(str(ROOT / 'public/sfx.wav'), 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
