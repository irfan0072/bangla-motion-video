#!/usr/bin/env python3
"""Finds when every word of script.json is spoken. Writes timing.js (for the page) and captions.srt.

Usage: python3 timing.py <video folder> [voice file] [--words heard.json]

Without --words it matches the pauses in the audio to the punctuation in the script. Sentence starts are
close; words inside a sentence are shared out by syllables, so they are estimates.
--words takes word times from a speech tool, which are better: [{"word", "start", "end"}, ...]
or {"words": [...], "start": [...], "end": [...]}, in seconds.
"""
import argparse, difflib, json, math, pathlib, re, subprocess, sys
import numpy as np
from script_words import bare, tokens

LONGEST, INF = 34, 1e9  # letters in one caption
# Set by comparing the result with checked timings of four real voice files.
SHORT = .8  # seconds; the length of a short phrase says little, so it counts less
PACE, STOP, SKIP = 4, .27, 3  # cost of an odd pace, the pause a full stop needs, cost of a pause inside a phrase
ENDS = re.compile(r'[।?!.…]["”’)]*$')

def listen(path):
    """Loudness every 10 ms, and the pauses as (from, to)."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True)
    if raw.returncode:
        sys.exit(f'Cannot read {path}: {raw.stderr.decode().strip()}')
    x = np.frombuffer(raw.stdout, '<i2').astype(float) / 32768
    n = len(x) // 160
    if n < 50:
        sys.exit(f'{path} is empty or too short.')
    db = 20 * np.log10(np.sqrt((x[:n * 160].reshape(n, 160) ** 2).mean(1)) + 1e-6)
    quiet = db < max(np.percentile(db, 95) - 28, np.percentile(db, 3) + 6)  # the second part is for a noisy room
    gaps, i = [], 0
    while i < n:
        j = i
        while j < n and quiet[j] == quiet[i]: j += 1
        if quiet[i]:
            if gaps and i / 100 - gaps[-1][1] < .05: gaps[-1] = (gaps[-1][0], j / 100)  # a click between two pauses
            else: gaps.append((i / 100, j / 100))
        i = j
    return n / 100, [g for g in gaps if g[1] - g[0] >= .07]

def size(word):
    """How long a word takes to say, roughly in syllables."""
    w = re.sub(r'(.)\u09bc', r'\1', re.sub(r'[^\u0980-\u09ff]', '', word))
    signs = len(re.findall(r'[\u0985-\u0994\u09be-\u09cc]', w))
    consonants = len(re.findall(r'[\u0995-\u09b9\u09ce\u09dc-\u09df]', w)) - w.count('\u09cd')
    latin = len(re.findall(r'[aeiouy]+|(?<![a-z])[b-df-hj-np-tv-xz](?![a-z])', word.lower().replace('_', ' ')))  # a letter said alone counts too
    return max(1, signs + .45 * max(0, consonants - signs) + latin) + .15

def match_pauses(flat, length, gaps):
    """Finds the most likely pause after each clause. flat: words with 'voice' and 'last' (ends a line)."""
    start = gaps.pop(0)[1] if gaps and gaps[0][0] < .02 else 0
    end = gaps.pop()[0] if gaps and gaps[-1][1] > length - .03 else length
    clauses, a = [], 0
    for i, w in enumerate(flat):
        mark = 2 if w['last'] or ENDS.search(w['voice']) else 1 if re.search(r'[,;:—–-]$', w['voice']) else 0
        if mark or i == len(flat) - 1:
            clauses.append(dict(a=a, b=i + 1, mark=mark, size=sum(size(q['voice']) for q in flat[a:i + 1]))); a = i + 1
    points = [(start, start), *gaps, (end, end)]
    before = [0]  # silence in all pauses before point j
    for g in points: before.append(before[-1] + g[1] - g[0])
    spoken = lambda i, j: points[j][0] - points[i][1] - (before[j] - before[i + 1])
    C, P = len(clauses), len(points)
    rate = spoken(0, P - 1) / sum(c['size'] for c in clauses)
    best, back = np.full((C + 1, P), INF), {}
    best[0][0] = 0
    for i in range(C):
        for j in range(P - 1):
            if best[i][j] >= INF: continue
            for m in range(1, min(6, C - i) + 1):
                group = clauses[i:i + m]
                want = sum(c['size'] for c in group) * rate
                missed = sum(4 if c['mark'] == 2 else .5 for c in group[:-1])  # punctuation without a pause
                for k in range(j + 1, P):
                    if (k == P - 1) != (i + m == C): continue
                    got = spoken(j, k)
                    if got > want * 2 + .8 and k < P - 1: break
                    pause = points[k][1] - points[k][0] if k < P - 1 else .5
                    inside = before[k] - before[j + 1]
                    cost = (best[i][j] + PACE * math.log(max(got, .02) / want) ** 2 * want / (want + SHORT) + SKIP * inside + missed
                            + (6 * max(0, STOP - pause) if group[-1]['mark'] == 2 else 0) - min(pause, .7))
                    if cost < best[i + m][k]: best[i + m][k] = cost; back[i + m, k] = i, j
    if best[C][P - 1] >= INF:
        sys.exit('The audio does not fit this script at all. Is it the right file?')
    doubtful, path, key = [], [], (C, P - 1)
    while key[0]: path.append((back[key], key)); key = back[key]
    for (i, j), (i2, k) in reversed(path):
        a, b = clauses[i]['a'], clauses[i2 - 1]['b']
        inside, got = points[j + 1:k], spoken(j, k)
        total = sum(size(w['voice']) for w in flat[a:b])
        def at(share):
            t = points[j][1] + share * got
            for g in inside:
                if g[0] <= t + 1e-6: t += g[1] - g[0]
            return min(t, points[k][0])
        done = 0
        for w in flat[a:b]:
            w['start'] = at(done / total); done += size(w['voice']); w['end'] = at(done / total)
        pace, text = got / (total * rate), ' '.join(w['voice'] for w in flat[a:b])
        if (total > 4 and abs(math.log(max(pace, .01))) > .4) or any(clauses[q]['mark'] == 2 for q in range(i, i2 - 1)):
            doubtful.append(f"{points[j][1]:6.2f}-{points[k][0]:.2f}s  {pace:.1f}x the usual length: {text}")
    return doubtful

def match_words(flat, heard):
    """Uses the times a speech tool gives. Words it spelled differently share the time between their neighbours."""
    if isinstance(heard, dict):
        heard = heard.get('word_timestamps', heard)
    if isinstance(heard, dict):
        heard = [dict(word=w, start=s, end=e) for w, s, e in zip(heard['words'], heard['start'], heard['end'])]
    heard = [h for h in heard if bare(h['word'])]
    plain = lambda w: bare(w).lower()
    if len(heard) == len(flat):
        pairs = [('equal', 0, len(flat), 0, len(flat))]
    else:
        pairs = difflib.SequenceMatcher(None, [plain(w['voice']) for w in flat], [plain(h['word']) for h in heard], autojunk=False).get_opcodes()
    doubtful = []
    for tag, a, b, c, d in pairs:
        if tag == 'equal':
            for w, h in zip(flat[a:b], heard[c:d]): w['start'], w['end'] = h['start'], h['end']
        elif b > a:
            t0 = heard[c - 1]['end'] if c else heard[0]['start']
            t1 = heard[d]['start'] if d < len(heard) else heard[-1]['end']
            for k, w in enumerate(flat[a:b]):
                w['start'], w['end'] = t0 + (t1 - t0) * k / (b - a), t0 + (t1 - t0) * (k + 1) / (b - a)
            doubtful.append(f"{t0:6.2f}-{t1:.2f}s  script: {' '.join(w['voice'] for w in flat[a:b])} | heard: {' '.join(h['word'] for h in heard[c:d]) or 'nothing'}")
        else:
            doubtful.append(f"{heard[c]['start']:6.2f}s  heard, but not in the script: {' '.join(h['word'] for h in heard[c:d])}")
    return doubtful

def split_caption(line):
    """Cuts one line into captions: short enough to read, at a comma or stop where possible, no lonely word."""
    n, best = len(line), {0: (0, None)}
    for b in range(1, n + 1):
        options = []
        for a in range(b):
            letters = len(' '.join(w['text'] for w in line[a:b]))
            if letters > LONGEST and b - a > 1: continue
            mark = line[b - 1]['voice']
            cost = 1 + (0 if b == n or ENDS.search(mark) else .3 if mark.endswith(',') else 1)
            cost += 1.5 * (b - a == 1 and n > 1) + max(0, .8 - (line[b - 1]['end'] - line[a]['start'])) * 3 + .5 * (1 - letters / LONGEST) ** 2
            options.append((best[a][0] + cost, a))
        best[b] = min(options)
    cuts, b = [], n
    while b: a = best[b][1]; cuts.append(line[a:b]); b = a
    return cuts[::-1]

def stamp(t):
    ms = round(t * 1000)
    return f'{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}'

def main():
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('folder', type=pathlib.Path); args.add_argument('voice', nargs='?', type=pathlib.Path); args.add_argument('--words', type=pathlib.Path)
    args = args.parse_args()
    voice = args.voice or next((f for e in ('wav', 'mp3', 'm4a') if (f := args.folder / f'voice.{e}').exists()), None)
    if not voice: sys.exit('No voice.wav, voice.mp3 or voice.m4a in the folder. Give the file as the second argument.')
    script = json.loads((args.folder / 'script.json').read_text(encoding='utf-8'))
    lines, flat = [], []
    for s in script['scenes']:
        for l in s['lines']:
            v, c = tokens(l['voice']), tokens(l['caption'])
            if len(v) != len(c): sys.exit(f"Run build_script.py first. {len(v)} spoken words but {len(c)} caption words: {l['voice']}")
            line = [dict(voice=a, text=b, last=False) for a, b in zip(v, c)]
            line[-1]['last'] = True; lines.append((s['id'], line)); flat += line
    length, gaps = listen(voice)
    doubtful = match_words(flat, json.loads(args.words.read_text(encoding='utf-8'))) if args.words else match_pauses(flat, length, gaps)

    short = lambda w: [w['text'], round(w['start'], 2), round(w['end'], 2)]
    captions = [c for _, line in lines for c in split_caption(line)]
    shown = []
    for i, c in enumerate(captions):
        after = captions[i + 1][0]['start'] if i + 1 < len(captions) else length
        end = after if after - c[-1]['end'] < .6 else c[-1]['end'] + .35  # no flicker between captions
        shown.append(dict(start=round(c[0]['start'], 2), end=round(end, 2), words=[short(w) for w in c]))
    scenes = []
    for s in script['scenes']:
        mine = [line for name, line in lines if name == s['id']]
        first, last = mine[0][0]['start'], mine[-1][-1]['end']
        start = max(scenes[-1]['said'], first - .3) if scenes else 0  # the picture changes just before the words
        scenes.append(dict(id=s['id'], start=round(start, 2), end=round(length, 2), said=round(last, 2), lines=[[short(w) for w in line] for line in mine]))
        if len(scenes) > 1: scenes[-2]['end'] = scenes[-1]['start']
    timing = dict(duration=length, scenes=scenes, captions=shown)
    (args.folder / 'timing.js').write_text('window.timing = ' + json.dumps(timing, ensure_ascii=False) + ';\n', encoding='utf-8')
    (args.folder / 'captions.srt').write_text('\n'.join(f"{i}\n{stamp(c['start'])} --> {stamp(c['end'])}\n{' '.join(w[0] for w in c['words'])}\n" for i, c in enumerate(shown, 1)), encoding='utf-8')
    for s in scenes: print(f"{s['id']:<12}{s['start']:7.2f} - {s['end']:.2f}")
    print(f'\n{length:.1f} seconds, {len(flat)} words, {len(shown)} captions. Wrote timing.js and captions.srt')
    pace = len(flat) / length
    if not 1.5 < pace < 3.5: print(f'\nWARNING: {pace:.1f} words a second; 2 to 3 is usual. This may be the wrong audio, or lines are missing or added.')
    if doubtful: print('\nCheck these against the audio:\n' + '\n'.join(doubtful))

if __name__ == '__main__':
    main()
