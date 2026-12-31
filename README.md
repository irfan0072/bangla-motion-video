<div align="center">

# bangla-motion-video

**Topic দাও, video নাও।**

A [Claude Code](https://claude.com/claude-code) skill that turns a topic into a motion graphics marketing video in mixed Bangla and English.

[![Watch the demo](https://img.shields.io/badge/Watch_the_demo-E5432B?style=for-the-badge)](https://cdn.jsdelivr.net/gh/irfan0072/bangla-motion-video@main/docs/demo.mp4)
![Claude Code skill](https://img.shields.io/badge/Claude_Code-skill-1D1A16?style=for-the-badge)
![macOS](https://img.shields.io/badge/macOS-0F7672?style=for-the-badge)

<a href="https://cdn.jsdelivr.net/gh/irfan0072/bangla-motion-video@main/docs/demo.mp4"><img src="docs/preview.gif" width="300" alt="Preview of the demo video: script, voice, design and editing cards pile up, then one typed line starts the work"></a>

*The demo was made with this skill. [Watch it with sound](https://cdn.jsdelivr.net/gh/irfan0072/bangla-motion-video@main/docs/demo.mp4) (54 seconds).*

</div>

## What you can make

| Video | Voice |
|---|---|
| App or software features | Yes or no |
| Product or service ad | Yes or no |
| "How to use it" guide | Yes or no |
| On-screen text with music and sound effects only | No |

The default is a vertical Reel, 1080x1920, 45 to 60 seconds. Music and effects are made in code, so they need no licence.

## How it works

![Four steps: type a topic, confirm the features, get two scripts, change one numbered frame](docs/steps.jpg)

1. **Type your topic and pick a style.** Claude shows four styles, then lists what the video could show.
2. **Confirm the list.** Nothing is written or designed before your yes.
3. **Get two matching scripts.** One is for the voice and one is for the screen.
4. **Make the voice.** Paste the voice script in [Cartesia](https://cartesia.ai) and give the audio file to Claude. Skip this for a video without a voice.
5. **Check numbered frames.** Say "change number 4" and only that one changes.
6. **Get the final MP4.** With a voice, captions follow it word by word, and you also get an SRT file.

### Four styles

![Four video styles: quick launch, story explainer, feature tour and bold cards](docs/styles.jpg)

Or describe your own, or send a link to a video you like.

### Why two scripts?

Bangla voice tools read English words better when they are spelled in Bangla letters. Viewers read them better in English letters. The skill writes both and checks that they match word for word.

| Voice script | On-screen caption |
|---|---|
| ভিডিও কল | video call |
| অ্যাপে | app-এ |
| দুই জিবি | 2 GB |

## Install

```bash
git clone https://github.com/irfan0072/bangla-motion-video.git ~/.claude/skills/bangla-motion-video
```

Start a new Claude Code session, then type:

```text
/bangla-motion-video আমার চায়ের দোকানের ad
```

### Requirements

- macOS and Google Chrome
- Node.js 22 or newer
- ffmpeg
- Python 3 with Pillow and NumPy
- A Cartesia account, only for videos with a voice

```bash
brew install node ffmpeg && python3 -m pip install pillow numpy
```

## Your brand

Add `brands/<your-brand>.md` with the name, its Bangla spelling, colours, wording and things not to say. The skill follows it in every video.

## What is inside

| Path | Purpose |
|---|---|
| `SKILL.md` | The instructions Claude follows |
| `scripts/build_script.py` | Checks the two scripts and writes `voice.txt` and `caption.txt` |
| `scripts/timing.py` | Finds when each word is spoken, for the captions and the SRT file |
| `scripts/mix.py` | Lowers the music under the voice and writes one sound file |
| `scripts/frames.py` | Makes the numbered review sheets |
| `scripts/render.mjs` | Renders the page to MP4 through headless Chrome and ffmpeg |
| `references/styles.md` | The four video styles and when to use each move |
| `template/index.html` | The page to edit for each video |
| `template/kit.js`, `kit.css` | Drawing kit for scenes, titles, phones and chapters, and the brand colours |
| `template/moves.js` | Motion moves: tilted screens, counters, orbits, flows, cursor and more |
| `template/styles.html` | Working examples of the styles |
| `template/assets/` | The fonts, under the [SIL Open Font License](template/assets/OFL.txt) |
| `template/soundtrack.py` | Makes the music and sound effects |
| `template/bake.py` | Prepares app screenshots. Written for BiChat, so edit its list for your app |

## Good to know

- Claude Code and Cartesia have their own prices and limits.
- Claude cannot hear the result. Listen once before you publish.
- In the demo, the terminal, Cartesia and tea stall screens are drawings. The BiChat app screens use made-up people.

## Contributing

Ideas, bug reports and pull requests are welcome, in Bangla or English. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). You may use, change and share the code. The two fonts have their own [open licence](template/assets/OFL.txt). The BiChat name, logo and app screens in the demo are not part of the licence.
