# Contributing

Thank you for helping. Bangla or English, both are fine in issues and pull requests.

## Ideas and bugs

Open an [issue](https://github.com/irfan0072/bangla-motion-video/issues). For a bug, say what you typed, what happened, and your macOS and Node.js versions.

## Send a change

1. Fork the repository and clone your fork.
2. Make a branch: `git checkout -b my-change`.
3. Make one change per pull request, and keep it small.
4. Test it with a real video, or at least the part you changed:
   - `scripts/build_script.py`: run it on a `script.json`.
   - `scripts/timing.py`: run it on a real voice file and compare the captions with the sound.
   - `scripts/render.mjs`, `scripts/frames.py` or `template/`: render a few still frames and look at them.
   - `SKILL.md`: run the skill once with a short topic.
5. Push your branch and open a pull request to `main`. Add a picture or a short clip when the result looks different.

The maintainer reviews every pull request before it is merged.

## Good first ideas

- Support for Linux or Windows
- New scene types for `template/index.html`
- Better matching of captions to the voice
- Clearer Bangla wording

## Please do not add

- Fonts, music, pictures or voices you do not have the right to share
- Passwords, API keys, or anyone's private information
- Real people's chats or photos

By contributing, you agree that your work is shared under the [MIT License](LICENSE).
