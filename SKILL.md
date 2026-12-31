---
name: bangla-motion-video
description: Makes a motion graphics marketing video in mixed Bangla and English from a topic, in two stages. First it writes two matching scripts, a voice script for Cartesia (English words spelled in Bangla letters) and a caption script (English words in English letters). After the user returns the generated voice, it builds the finished video. Also makes videos with no voice, carried by on-screen text, music and sound effects. Asks which video style the user wants, confirms the features first and shows review frames before the final render. Use when the user gives a video topic, asks for a video, reel, ad or voice-over script in Bangla, or sends the voice audio for one.
---

# Bangla motion graphics video

## Rules that always hold

1. **Style and features first.** No script or design before the user picks a video style and confirms the feature list (stage 0).
2. **Frames before the final video.** Never render the full video until the user has seen the review frames and said yes (stage 3). This holds for a new video and for every later change to one.
3. **Fix frames, not videos.** Change only what the user names, show only those frames again, and render the full video once, at the end.
4. **Real and true.** Real product screens with made-up people, and only claims checked in the product. Say which parts are drawings, and which features members cannot use yet.
5. **Unusual abilities lead.** Ordinary features go in quick chapters.
6. **Follow the brand file.** It holds the name, colours, wording and things not to say.
7. **Keep old versions.** Move the previous video and page to `old/` before replacing them.

Order: ask the style, confirm features, then script and voice (or no voice), then build the page, then review frames, then final render.

The user gives a topic. You write the scripts, they make the voice in Cartesia, you make the video. Stop after stage 1 and wait for the audio: picture timing comes from the real voice. If the user wants no voice, skip stage 1 and use "No-voice video" together with stages 2 and 3.

## Stage 0: style, then features (always, voice or no voice)

### Ask what type of video

Do this first, every time, even when the topic is clear. Skip only a question the user has already answered.

1. Send `docs/styles.jpg` with SendUserFile, so the user can see the styles.
2. Ask with AskUserQuestion, in the user's language, in one call:
   - **Style:** Quick launch, Story explainer, Feature tour, or Bold cards. One line each on what it feels like and its length. Put the one that suits the topic first and mark it recommended. The user can also describe another style or send a reference video.
   - **Voice:** with voice (Cartesia), or music and on-screen text only.
3. Read `references/styles.md` and follow the chosen style: its order, pace, backgrounds and moves. Write the choice at the top of `features.md`.

For a reference video link, open it in the browser, mute it, and look at frames through its whole length, closely around the joins. Note structure, pace, type, colour logic and joins, and tell the user in a few lines what you will borrow. Do not download it.

### Confirm the features

Before any script, storyboard or render, get the user's yes on what the video will show.

1. List the product's features, checked in the code or product. Mark which are unusual, which are ordinary, and which are switched off or not live.
2. Propose the ones for this video, in order, with one line on how each will be shown.
3. Stop and wait for the user to confirm or change the list. Do not build on a guess.
   When a confirmed feature turns out not to work for members yet, tell the user plainly before they publish.
4. Save the confirmed list as `features.md` in the video's folder. Show nothing outside it; a later change to the list needs a new yes.

## Stage 1: scripts

1. Read `brands/<brand>.md` if it exists. Otherwise collect the facts from the product itself. Claim only what is live and true.
2. Settle platform, length and goal. Defaults: Facebook Reel, 1080x1920, 45 to 60 seconds, one call to action. Ask only if the topic itself is unclear.
3. Create a folder for the video and write `script.json` (format below).
4. Run `python3 <skill>/scripts/build_script.py <folder>/script.json`. Fix everything it reports. It writes `voice.txt` and `caption.txt`.
5. Show the user both scripts, the length estimate, the scene list and the Cartesia settings. Ask for changes or the audio.

### The two scripts

Both say the same words in the same order. Only the spelling differs.

| | Voice (Cartesia) | Caption (screen) |
|---|---|---|
| English word | Bangla letters, as spoken: ভিডিও কল | English letters: video call |
| Bangla word | Bangla | Bangla |
| English word + Bangla ending | one word: অ্যাপে, লিংকে | hyphen: app-এ, link-এ |
| Brand name | Bangla spelling from the brand file | official spelling |
| Numbers | Bangla words: দুই জিবি | digits: 2 GB |
| Emoji, hashtags, links | never | sparingly |

Keep the word count of each line equal in both, so captions can follow the voice word by word.

### Writing

- Spoken Bangladeshi Bangla with the English words people really use. Read it aloud; rewrite anything bookish.
- Lead with what this audience has not seen. If a sentence would fit any competitor (chat, call, share), cut it. Pick one big idea people feel, from a real local situation, then two or three proofs at most. A list of ordinary features is the most common failure.
- Before writing, list the product's unusual abilities, check in the code or product exactly what each does, and describe that exactly.
- Show, don't announce: open inside the problem, bring the product in as the turn. End with something worth sharing, not only "download".
- Do not name or attack competitors.
- First line is a hook the viewer recognises within 3 seconds. No greeting, no logo first.
- One idea per scene, short sentences, one call to action at the end.
- When the brand presents its own product, say "we". Never pose as an independent customer, and never invent reviews, numbers or awards.

### An English voice

When the user wants an English voice, put `"language": "en"` in `script.json`. Voice and caption are then both English; the voice writes numbers as words, and a name or address as it is spoken, joined with `_`: `I_T_Floor` for ITFLOR, `U_I` for UI, `example_dot_com` for example.com. `_` keeps the word counts equal and becomes a space in `voice.txt`. Cartesia's emotion tags work in English but are experimental. Use at most one, at the start of a scene (`<emotion value="excited"/>`), matching what the words say, with an Emotive voice from its library. Take the allowed values from its docs page on volume, speed and emotion. Give the user the whole text ready to paste.

### Expression in Cartesia

- Cartesia's emotion tags are documented for English only. In Bangla, expression comes from the writing: `?` for a rising question, `!` for energy, commas for breath, `...` for a hesitation, short exclamations such as ব্যাস, আরে, দারুণ.
- Use `!` where the energy should peak, not on every line. Always end a line with `।`, `?` or `!`.
- At most one or two `<break time="400ms"/>` tags, never close together.
- `<speed ratio="0.9"/>` is allowed, but prefer the speed setting in the playground.
- Settings: Sonic 3.6, language Bengali, a voice whose main language is Bengali. Listen for a Bangladeshi accent; an Indian Bengali voice sounds wrong to this audience.
- Cartesia changes. If output surprises you, read https://docs.cartesia.ai/llms.txt.

### script.json

```json
{
  "title": "…", "brand": "bichat", "size": [1080, 1920],
  "scenes": [
    {"id": "hook", "visual": "what is on screen and how it moves",
     "lines": [{"voice": "…", "caption": "…"}]}
  ]
}
```

## Stage 2: video

Start when the user sends the audio (or at once for a no-voice video; then skip steps 1, 2 and 5). Copy `template/` into the video's folder and build from it.

1. Check it with `ffprobe`, and compare the words with `voice.txt`. Ask about a mismatch instead of guessing.
2. Save it as `voice.wav` (or `.mp3`, `.m4a`) in the video's folder and run `python3 <skill>/scripts/timing.py <folder>`. It matches the pauses to the punctuation and writes `timing.js` (scenes, lines, words, captions) and `captions.srt`. If word times from a speech tool are available, add `--words heard.json`; they are better.
   - Sentence starts are usually exact. Words inside a sentence are estimates, so do not hang a precise effect on one without checking it.
   - Check every place it lists under "Check these against the audio": cut out that piece, look at its pauses, and compare. On a WARNING about the pace, ask the user whether it is the right file.
   - Run it again whenever the audio or the script changes. Never use the length estimate from stage 1 for the final cut.
3. Design each scene from its `visual` note, with the brand's colours, fonts, icon and real screens. Move things for a reason: reveal, point, connect. Vary the scenes.
4. Build the frames as an HTML page whose state depends only on the time (`render(t)`), step it in headless Chrome at 30 fps, and pipe the frames to ffmpeg. No CSS animations or timers, so every render is identical. Shape Bangla text in the browser; ffmpeg `drawtext` breaks conjuncts.
5. Captions: call `captions()` before `start(timing.duration)`. It shows 1 or 2 lines from `timing.js` and highlights the word being spoken. `tone(t)` changes its colours by scene. Take scene times from `cue('hook')` and word times from `said('hook', 'video')`, never typed by hand; let a scene run on past its end for the join. On 9:16 keep text out of the top 14% and bottom 35%, where Facebook puts its own buttons, and 6% from the sides.
6. Look at your own stills, in the middle of every scene and at every join, and fix what you see. Then go to stage 3. Do not render the full video yet.

### What is in `template/`

- `index.html`: the page to edit. It loads the files below.
- `timing.js`: empty until `timing.py` replaces it.
- `assets/`: the fonts Geist and Noto Sans Bengali, with their open licence.
- `kit.css`: fonts and brand colours. Set `--accent`, `--accent2`, `--ink`, `--paper` and `--night` from the brand file.
- `moves.js`: the moves of the video styles, listed in `references/styles.md`.
- `styles.html`: working examples of styles 1 to 3. Read it for usage; do not deliver it.
- `kit.js`: the drawing kit. `scene`, `title` (words arrive out of a blur, `*word*` is highlighted), `phone`, `lift` (a piece of a screen, enlarged), `chapter` (one feature every 2.2 seconds), `blobs`, `icon`, `spring`. Screens go in `assets/`, 1200 pixels wide. It also holds `captions`, `cue` and `said` for videos with a voice.
- `soundtrack.py`: original music and effects made in code. Set `LEN`, and make its times match the scenes. With a voice, read the times from `timing.js`, then run `python3 <skill>/scripts/mix.py voice.wav music.wav sound.wav` to lower the music under the voice, and render with `sound.wav`.
- `bake.py`: prepares captured BiChat screens and draws the emoji that the capture leaves blank. Edit its list of names. New BiChat screens come from `mobile/tool/store_screenshots/`: add a `shot(...)` to `capture_test.dart` and run `capture.sh`. Never run two Flutter tests at the same time.

### Mistakes already made once

- A headline or sub-line wraps to an extra line: shorten it or use a smaller `size`.
- Text sits on top of the phone: move the phone down.
- Emoji of the page underneath show on top of a sheet or PIN pad: remove them in `bake.py`.
- A screen shows an awkward state ("last backup: never", empty boxes, a greyed button): crop to the useful part.
- The page background flashes during a join: the old scene ended too early. Keep it on for the whole join.
- A tap marker misses its button. Check the exact moment of the tap.
- A screen needs a feature switched on by hand to appear: members do not have it. Tell the user.

### Renderer

`scripts/render.mjs` is tested. The page sets `window.ready` (a promise: fonts and images decoded) and `window.render(seconds)`.

```bash
node --experimental-websocket --no-warnings <skill>/scripts/render.mjs index.html still.jpg --at 0,1.5,4
node --experimental-websocket --no-warnings <skill>/scripts/render.mjs index.html out.mp4 43 30 sound.wav
```

For another shape put `SIZE=1920x1080` before the command. The page fills the window; `W` and `H` in `kit.js` hold its size, so one page can serve both shapes. `chapter` is made for 1080x1920 only.

It runs three Chrome windows, takes about a minute for 43 seconds of video, and sets loudness to about -14 LUFS.

## Stage 3: review frames, then the final render

1. Write `frames.json` in the video's folder: at least one finished moment for every scene and every feature, plus before and after where something changes. Include the first frame (the thumbnail) and the last one. Format: `[{"t": 5.0, "name": "Logo"}]`.
2. Run `python3 <skill>/scripts/frames.py <folder>`. It makes numbered sheets in `review/`. For a second shape, such as 16:9, add `--size 1920x1080`. Look at them yourself and fix mistakes before the user sees them.
3. Send the sheets with SendUserFile. Under them list each number with its on-screen text, and point out anything drawn, doubtful or not yet live. State the length. Ask which numbers to change, or a yes to render.
4. Stop and wait. Silence, or praise for one frame, is not a yes to the whole set.
5. For changes, edit only those scenes, run `frames.py <folder> 4,9`, and send that picture. Numbers stay the same. If timing or order changed, send the full sheets again. Repeat until the user says yes.
6. After the yes, render the full video once. Export is H.264, yuv420p, AAC, about -14 LUFS, `+faststart`. Add music only if the user supplies it, its licence is clear, or it is made in code; keep it well under a voice.
7. Check duration, frame count, loudness and black frames, and with a voice the sync at the start, middle and end. Deliver the MP4, plus `captions.srt` when there is a voice. Say that you cannot hear the sound, so the user should listen once.

Still frames cannot show movement or sound. Say so when you ask for the yes.

## No-voice video

- 30 to 45 seconds, or up to about 70 when the user confirms many features. On-screen text does the telling: at most 6 words per card, readable for at least 1 second after it lands.
- Shape: familiar problem, brand reveal, two or three unusual abilities shown on real screens, a quick montage of the ordinary features, call to action.
- Style that worked: soft colour blobs, words arriving one by one out of a blur, real app screens in a phone, the important piece lifted off the screen and enlarged, one dark scene for contrast, scenes that open over each other.
- When the user gives a reference video, study its pacing and structure. Never copy its artwork, text or music.
- Make the soundtrack in code (chords, soft beat, pops, whooshes on the joins), so there is no licence question.
- Many confirmed features: give the unusual ones a full scene, and group the rest in chapters of 2.2 seconds per feature (chapter name, headline, short sub-line, progress dots). See `chapter()` in the worked example.
- Worked example: `marketing/videos/02-bichat-features/` in the BiChat repository (`index.html`, `soundtrack.py`, `bake.py`).

Keep each video's sources in its own folder so a changed line needs only a re-render.
