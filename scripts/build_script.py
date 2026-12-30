#!/usr/bin/env python3
"""Checks script.json and writes voice.txt and caption.txt beside it."""
import json, pathlib, re, sys

WORDS_PER_SECOND = 2.3  # rough pace for lively Bangla; the real audio decides

path = pathlib.Path(sys.argv[1])
script = json.loads(path.read_text(encoding='utf-8'))
problems, loan, plain = [], {}, {}
total = 0

def words(text):
    text = re.sub(r'<[^>]*>|\[laughter\]', ' ', text)
    return [w for w in (re.sub(r'^[^\w]+|[^\w\u0980-\u09ff]+$', '', t) for t in text.split()) if w]

print(f"{script['title']}\n")
for scene in script['scenes']:
    count = 0
    for line in scene['lines']:
        voice, caption = line['voice'], line['caption']
        where = f"[{scene['id']}] {voice}"
        spoken = re.sub(r'<(break|speed)\b[^>]*/>|\[laughter\]', '', voice)
        if re.search(r'<emotion', voice):
            problems.append(f'{where}\n   emotion tags are for English only')
        elif re.search(r'[A-Za-z]', spoken):
            problems.append(f'{where}\n   English letters in the voice script')
        if re.search(r'[0-9০-৯]', spoken):
            problems.append(f'{where}\n   write numbers as words')
        if not re.search(r'[।?!]$', voice.strip()):
            problems.append(f'{where}\n   end with । ? or !')
        v, c = words(voice), words(caption)
        if len(v) != len(c):
            problems.append(f'{where}\n   {len(v)} spoken words but {len(c)} caption words')
        for a, b in zip(v, c):
            (loan if re.search('[A-Za-z]', b) else plain).setdefault(a, b)
        count += len(v)
    total += count
    print(f"{scene['id']:<10} ~{count / WORDS_PER_SECOND:4.1f}s  {scene['visual']}")
for word in sorted(loan.keys() & plain.keys()):
    problems.append(f'"{word}" is "{loan[word]}" in one caption and "{plain[word]}" in another')

print(f'\n{total} words, about {total / WORDS_PER_SECOND:.0f} seconds\n')
if problems:
    print('Fix:\n' + '\n'.join(f'- {p}' for p in problems))
    sys.exit(1)
for kind in ('voice', 'caption'):
    text = '\n\n'.join('\n'.join(l[kind] for l in s['lines']) for s in script['scenes'])
    (path.parent / f'{kind}.txt').write_text(text + '\n', encoding='utf-8')
print('Wrote voice.txt and caption.txt')
