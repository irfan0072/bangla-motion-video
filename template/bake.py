"""Copies captured app screens into assets/, drawing the emoji the capture leaves blank.
Usage: python3 bake.py <raw folder> [<raw folder> ...]"""
import json, pathlib, subprocess, sys, tempfile
from PIL import Image
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
FONT = '/Applications/Android Studio.app/Contents/plugins/design-tools/resources/layoutlib/data/fonts/NotoColorEmoji.ttf'
out = pathlib.Path(__file__).parent / 'assets'
NAMES = ['bn-chats', 'bn-chats-dark', 'bn-chat', 'bn-group', 'bn-feed', 'bn-call', 'bn-privacy', 'en-chats', 'video-scam1', 'video-scam2', 'video-record-ask', 'video-record-on', 'video-block', 'video-translate-0', 'video-translate-1',
         'video-send-0', 'video-theme', 'video-once', 'video-backup', 'video-story', 'video-shop-0',
         *[f'video-pin-{i}' for i in (0, 1, 2, 3, 4, 5, 'empty')], *[f'video-type-{i:02}' for i in range(15)]]
raws = [pathlib.Path(p) for p in sys.argv[1:]]
files = [next(r / f'{n}.png' for r in raws if (r / f'{n}.png').exists()) for n in NAMES]
def bake(png):
    marks = json.loads(png.with_suffix('.json').read_text())
    if png.stem in ('video-block', 'video-send-0'):  # drop the emoji of the chat under the sheet
        marks = [m for m in marks if png.stem == 'video-send-0' and 1380 < m['y'] < 1640 and m['emoji'] != '\u2764\ufe0f' or m['emoji'] == '\u2764\ufe0f' and m['x'] > 350]
        if png.stem == 'video-block': marks = []
        else: marks.append({'emoji': '\u2b50', 'x': 104, 'y': 1629, 'width': 54})
    image = Image.open(png).convert('RGB')
    if marks and 'video-pin' not in png.name:  # there, the emoji belong to the page underneath
        with tempfile.TemporaryDirectory() as tmp:
            page = pathlib.Path(tmp, 'p.html')
            page.write_text(f'<meta charset=utf-8><style>@font-face{{font-family:E;src:url("file://{FONT}")}}*{{margin:0}}span{{position:absolute;font-family:E;line-height:1;transform:translate(-50%,-50%);white-space:nowrap}}</style><body style="background:url({png.resolve().as_uri()})">'
                + ''.join(f'<span style="left:{m["x"]}px;top:{m["y"]}px;font-size:{m["width"]/1.245}px">{m["emoji"]}</span>' for m in marks))
            subprocess.run([CHROME, '--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', f'--user-data-dir={tmp}/c',
                f'--window-size={image.width},{image.height}', '--virtual-time-budget=3000', f'--screenshot={tmp}/s.png', page.as_uri()], check=True, capture_output=True, timeout=60)
            image = Image.open(f'{tmp}/s.png').convert('RGB')
    return image
top = None
for name, png in zip(NAMES, files):
    if name.startswith('video-type'):  # only the message box is used
        Image.open(png).convert('RGB').crop((0, 2380, 1200, 2580)).save(out / f'{name}.png'); continue
    image = bake(png)
    if name.startswith('video-pin') and name != 'video-pin-empty':
        top = top or image.crop((0, 0, 1200, 740)); image.paste(top, (0, 0))  # same header in every step
    image.save(out / f'{name}.png')
    image.resize((540, 1161), Image.LANCZOS).save(out / f'{name}-s.png')
print(len(NAMES), 'screens')
