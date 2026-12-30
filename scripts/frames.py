"""Makes numbered review sheets, so the user can check a video before it is rendered.

Usage: python3 frames.py <video folder> [numbers, such as 4,9]

Reads <folder>/frames.json: [{"t": 5.0, "name": "Logo"}, ...] with names in English letters.
Writes <folder>/review/sheet-1.jpg and so on, eight frames a sheet. With numbers, it draws only
those frames, larger, in review/fixed-<numbers>.jpg, with the same numbers as before.
"""
import json, pathlib, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

folder = pathlib.Path(sys.argv[1]).resolve()
frames = list(enumerate(json.loads((folder / 'frames.json').read_text()), 1))
picked = [int(n) for n in sys.argv[2].split(',')] if len(sys.argv) > 2 else []
if picked:
    frames = [f for f in frames if f[0] in picked]
    if len(frames) != len(set(picked)):
        sys.exit('Some of those numbers are not in frames.json.')
columns, per_sheet, width = (min(3, len(frames)), 6, 540) if picked else (4, 8, 400)
font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 24)
review = folder / 'review'
review.mkdir(exist_ok=True)
if not picked:
    for old in review.glob('*.jpg'):  # only this tool's own output lives here
        old.unlink()
with tempfile.TemporaryDirectory() as tmp:
    times = ','.join(f'{f["t"]:g}' for _, f in frames)
    subprocess.run(['node', '--experimental-websocket', '--no-warnings', str(pathlib.Path(__file__).with_name('render.mjs')),
                    str(folder / 'index.html'), f'{tmp}/f.jpg', '--at', times], check=True)
    for start in range(0, len(frames), per_sheet):
        group = frames[start:start + per_sheet]
        pictures = [Image.open(f'{tmp}/f-{f"{x["t"]:g}".rjust(5, "0")}.jpg') for _, x in group]
        height = round(width * pictures[0].height / pictures[0].width)
        cell = (width + 16, height + 56)
        sheet = Image.new('RGB', (cell[0] * columns + 16, cell[1] * -(-len(group) // columns) + 16), '#ffffff')
        draw = ImageDraw.Draw(sheet)
        for i, ((number, f), picture) in enumerate(zip(group, pictures)):
            x, y = 16 + i % columns * cell[0], 8 + i // columns * cell[1]
            draw.text((x, y + 6), f'{number}. {f["name"]}  ({f["t"]:g}s)', fill='#111111', font=font)
            sheet.paste(picture.resize((width, height), Image.LANCZOS), (x, y + 40))
        name = f'fixed-{"-".join(map(str, picked))}' if picked else 'sheet'
        path = review / (f'{name}-{start // per_sheet + 1}.jpg')
        sheet.save(path, quality=88)
        print(path)
