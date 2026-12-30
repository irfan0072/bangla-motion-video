# bangla-motion-video

A Claude Code skill that makes motion graphics marketing videos in mixed Bangla and English, from a topic.

1. Confirms the features to show.
2. Writes a voice script (for Cartesia) and a matching caption script. Videos without a voice also work.
3. Builds the scenes and shows review frames.
4. Renders the final MP4 after your yes.

## Install

```bash
git clone https://github.com/irfan0072/bangla-motion-video.git ~/.claude/skills/bangla-motion-video
```

Then type `/bangla-motion-video` in Claude Code with your topic.

## Needs

macOS, Google Chrome, Node.js, ffmpeg, and Python 3 with Pillow and NumPy. Add the fonts `Geist.ttf` and `NotoSansBengali.ttf` to the video's `assets/` folder.

Put your brand's name, colours and wording in `brands/<brand>.md`.
