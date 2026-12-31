"""Lowers the music while the voice speaks, and writes one sound file for render.mjs.

Usage: python3 mix.py <voice file> <music file> <out.wav> [under] [between]

under: how many dB the music sits below the voice while it speaks (default 17).
between: the same in the pauses (default 9). The music comes back slowly and goes down fast.
"""
import subprocess, sys, wave
import numpy as np

SR = 48000
if len(sys.argv) < 4:
    sys.exit(__doc__)
voice_file, music_file, out = sys.argv[1:4]
under, between = (float(x) for x in (sys.argv[4:6] + ['17', '9'][len(sys.argv[4:6]):]))

def read(path, channels, extra=()):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, *extra, '-ac', str(channels), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    if r.returncode or not r.stdout:
        sys.exit(f'Cannot read {path}: {r.stderr.decode().strip()}')
    return np.frombuffer(r.stdout, '<f4').reshape(-1, channels).astype(float)

db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
voice = read(voice_file, 1, ('-af', 'acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120'))
music = read(music_file, 2)
n = max(len(voice), len(music))
voice, music = (np.pad(x, ((0, n - len(x)), (0, 0))) for x in (voice, music))

step = SR // 100  # 10 ms
blocks = np.sqrt(np.mean(voice[:n // step * step, 0].reshape(-1, step) ** 2, axis=1))
talk = blocks > np.percentile(blocks, 95) * .08
spoken = np.repeat(talk, step)
spoken = np.pad(spoken, (0, n - len(spoken)))
voice *= 10 ** ((-19 - db(voice[spoken])) / 20)
music *= 10 ** ((-19 - db(music[np.abs(music).max(axis=1) > 1e-4])) / 20)

# Look 80 ms ahead, hold 350 ms after the last sound, then glide.
near = np.array([talk[max(0, i - 35):i + 8].any() for i in range(len(talk))])
gain, now = np.empty(len(talk)), -between
for i, on in enumerate(near):
    want = -under if on else -between
    now += (want - now) * (.16 if want < now else .025)
    gain[i] = now
curve = 10 ** (np.interp(np.arange(n), np.arange(len(gain)) * step, gain) / 20)
mix = voice + music * curve[:, None]
mix = np.tanh(mix / max(1, np.abs(mix).max()) * 1.1) / np.tanh(1.1) * .89
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
quiet = ~spoken
print(f'{out}: {n / SR:.2f} s. Music is {-19 - db((music * curve[:, None])[spoken]):.1f} dB below the voice while it speaks, {-19 - db((music * curve[:, None])[quiet]):.1f} dB in the pauses.')
