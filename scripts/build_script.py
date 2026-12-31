#!/usr/bin/env python3
"""Checks script.json and writes voice.txt and caption.txt beside it.

"language": "en" in script.json is for an English voice; the default is Bangla.
Words joined with _ in a voice line are one caption word: I_T_Floor is spoken "I T Floor" and shown as ITFLOR."""
import json, pathlib, re, sys
from script_words import words


path = pathlib.Path(sys.argv[1])
script = json.loads(path.read_text(encoding='utf-8'))
english = script.get('language') == 'en'
WORDS_PER_SECOND = 2.4 if english else 2.3  # a rough pace; the real audio decides
problems, loan, plain = [], {}, {}
total = 0

print(f"{script['title']}\n")
for scene in script['scenes']:
    count = 0
    for line in scene['lines']:
        voice, caption = line['voice'], line['caption']
        where = f"[{scene['id']}] {voice}"
        spoken = re.sub(r'<(break|speed|emotion)\b[^>]*/>|\[laughter\]', '', voice)
        if not english and re.search(r'<emotion', voice):
            problems.append(f'{where}\n   emotion tags are for English only')
        elif not english and re.search(r'[A-Za-z]', spoken):
            problems.append(f'{where}\n   English letters in the voice script')
        if re.search(r'[0-9০-৯]', spoken):
            problems.append(f'{where}\n   write numbers as words')
        if not re.search(r'[.?!]$' if english else r'[।?!]$', voice.strip()):
            problems.append(f'{where}\n   end with {"." if english else "।"} ? or !')
        v, c = words(voice), words(caption)
        if len(v) != len(c):
            problems.append(f'{where}\n   {len(v)} spoken words but {len(c)} caption words')
        for a, b in zip(v, c):
            (loan if re.search('[A-Za-z]', b) else plain).setdefault(a, b)
        count += len(v)
    total += count
    print(f"{scene['id']:<10} ~{count / WORDS_PER_SECOND:4.1f}s  {scene['visual']}")
for word in [] if english else sorted(loan.keys() & plain.keys()):
    problems.append(f'"{word}" is "{loan[word]}" in one caption and "{plain[word]}" in another')

print(f'\n{total} words, about {total / WORDS_PER_SECOND:.0f} seconds\n')
if problems:
    print('Fix:\n' + '\n'.join(f'- {p}' for p in problems))
    sys.exit(1)
for kind in ('voice', 'caption'):
    text = '\n\n'.join('\n'.join(l[kind] for l in s['lines']) for s in script['scenes'])
    if kind == 'voice':
        text = text.replace('_', ' ')
    (path.parent / f'{kind}.txt').write_text(text + '\n', encoding='utf-8')
print('Wrote voice.txt and caption.txt')
