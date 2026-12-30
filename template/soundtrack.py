"""Original soundtrack, made from scratch: no samples, no licence needed.
Usage: python3 soundtrack.py out.wav   (times match index.html)"""
import sys, wave
import numpy as np
SR, LEN, BEAT = 48000, 67.0, 0.5
N = int(SR * LEN); rng = np.random.default_rng(7)
mix = np.zeros((N, 2)); music = np.zeros((N, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(SR * d)) / SR
def add(bus, at, x, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i < 0 or i >= N: return
    x = x[:N - i]; bus[i:i + len(x), 0] += x * gain * (1 - pan) ** .5; bus[i:i + len(x), 1] += x * gain * (1 + pan) ** .5
def noise(d, lo, hi):
    n = int(SR * d); f = np.fft.rfft(rng.normal(size=n)); q = np.fft.rfftfreq(n, 1 / SR)
    f *= np.exp(-((np.log2(np.maximum(q, 1)) - np.log2((lo * hi) ** .5)) / np.log2(hi / lo)) ** 2 * 4)
    x = np.fft.irfft(f, n); return x / np.abs(x).max()
def pluck(m, d=.9):
    t = T(d); f = hz(m); return (np.sin(2*np.pi*f*t) + .35*np.sin(4*np.pi*f*t)*np.exp(-9*t) + .12*np.sin(6*np.pi*f*t)*np.exp(-16*t)) * np.exp(-5*t) * np.minimum(1, t/.004)
def pad(m, d):
    t = T(d); f = hz(m); x = sum(np.sin(2*np.pi*f*k*t*(1+e)) / k**1.8 for k in (1, 2, 3) for e in (-.002, .002)); return x * np.minimum(1, t/.5) * np.minimum(1, (d-t)/.6)
def kick(): t = T(.32); return np.sin(2*np.pi*(48*t + 5.5*(1-np.exp(-26*t)))) * np.exp(-11*t)
def whoosh(): t = T(.8); return noise(.8, 300, 3500) * np.sin(np.pi*t/.8)**3
def pop(m): t = T(.2); return np.sin(2*np.pi*(hz(m)*t + 3*(1-np.exp(-30*t)))) * np.exp(-20*t)
def tick(): t = T(.05); return noise(.05, 1500, 6000) * np.exp(-110*t)
def alert(): t = T(.6); return sum(np.where(t >= s, np.sin(2*np.pi*f*(t-s))*np.exp(-12*np.maximum(t-s, 0)), 0) for s, f in ((0, 740), (.13, 988)))
CH = [(57, 60, 64, 69), (53, 57, 60, 65), (48, 55, 60, 64), (55, 59, 62, 67)]      # Am F C G
DARK, QUIET = (11.3, 19.5), (-9, -8)
for bar in range(int(LEN / 2)):
    at = bar * 2.0; ch = CH[bar % 4]; dark = DARK[0] - 1 < at < DARK[1] - 1; quiet = QUIET[0] - 1 < at < QUIET[1] - .5
    for i, m in enumerate(ch): add(music, at, pad(m, 2.5), .035 if not dark else .045, (i - 1.5) * .4)
    b = T(2.0); add(music, at, np.sin(2*np.pi*hz(ch[0]-24+(12 if ch[0] < 52 else 0))*b) * np.minimum(1, b/.02) * np.minimum(1, (2-b)/.1), .16)
    for s in range(8):
        if not quiet: add(music, at + s*.25, pluck(ch[[0, 2, 1, 3, 2, 3, 1, 2][s]] + (0 if dark else 12)), .085 if s % 2 == 0 else .055, .5 if s % 2 else -.5)
    if at >= 4 and not quiet and at < 65:
        for s in range(4):
            if not dark or s % 2 == 0: add(music, at + s*BEAT, kick(), .5)
            if not dark: add(music, at + s*BEAT + .25, tick(), .12, .3)
        if not dark:
            for s in (1, 3): add(music, at + s*BEAT, noise(.16, 900, 5000) * np.exp(-26*T(.16)), .13)
t = np.arange(N) / SR; music *= (np.minimum(1, t/.4) * np.clip((LEN - .1 - t)/1.8, 0, 1))[:, None]
CHAPTERS = ((24.6, 6), (38.25, 5), (49.7, 5))   # start, number of features
for s in (2.95, 6.2, 11.1, 19.3, 24.4, 38.05, 49.5, 60.95): add(mix, s, whoosh(), .2)
for s, m in ((3.6, 60), (4.4, 67), (12.25, 64), (16.45, 60), (20.25, 64), (61.3, 60), (62.15, 67), (63.5, 72)): add(mix, s, pop(m), .28)
add(mix, 13.95, tick(), .5); add(mix, 14.25, pop(79), .2); add(mix, 21.8, pop(76), .25); add(mix, 21.95, pop(81), .2)
for i, c in enumerate('ami bhalo achi '): add(mix, 6.4 + 1.0 + i*.165, tick(), .3, (i % 3 - 1) * .3); c == ' ' and add(mix, 6.4 + 1.0 + i*.165, pop(79), .16)
for start, count in CHAPTERS:
    for i in range(count):
        at = start + .35 + i*2.2; add(mix, at + .1, pop(64 + [0, 3, 5, 7, 10, 12][i]), .22)
        if i: add(mix, at - .35, whoosh(), .07)
for i in range(5): add(mix, 38.25 + .35 + 2.2 + .55 + i*.22, pop(76 + i), .11)
for i in range(8): add(mix, 61.15 + 2.25 + i*.09, pop(67 + i), .07)
out = np.tanh((mix + music) * 1.15); out *= .89 / np.abs(out).max()
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
