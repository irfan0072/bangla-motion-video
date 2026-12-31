# Video styles

Four looks to choose from. `docs/styles.jpg` shows them side by side. `template/styles.html` is a working example of styles 1 to 3; `docs/demo.mp4` is style 4.

Styles 1 to 3 come from studying professional product videos. Take the technique, never their artwork, words, logos, faces or music. Always use the colours of the brand in the video, not the example colours.

| | 1. Quick launch | 2. Story explainer | 3. Feature tour | 4. Bold cards |
|---|---|---|---|---|
| Good for | launch, one clear promise | a problem people must feel first, services, numbers | an app with several abilities | shops, how-to guides, offers |
| Length | 25 to 35 s | 60 to 80 s | 45 to 60 s | 30 to 60 s |
| Voice | works without | better with | both | better with |
| Background | one near-white tone all through | dark and light brand gradient in turn | soft light colour, with dark scenes between | flat colour, a new one per scene |
| Pace | a new idea every 1 to 1.5 s | every 2 to 3 s | every 1.5 to 2.5 s | every 3 s |

## 1. Quick launch

Few words, big objects, no explanation. The screen is nearly empty, so each move is noticed.

Order: promise in 3 to 5 separate words, one object appears *between* two words, someone uses it (`cursor`), screens on all sides (`tunnel`), progress to 100 (`counter`), done (`confetti`), one real screen, three verbs in a row, `wordmark`.

- One thing changes into the next: button to spark, spark to logo. Prefer that to a cut.
- One accent colour, plus a lighter tint of it.

## 2. Story explainer

The viewer sees the wrong way fail, then the product changes the same picture.

Order: someone presses a button (`cursor`), a flood of results that looks good, the catch in one short line ("many leads ≠ many clients"), one number on a `glass` card, the mess, product name at the turn, inputs joining into one result (`flow`), the product at work on a tilted list (`tilt`), three benefits (`coin`), the opening picture again but solved, name and link.

- The problem has a warning colour. At the turn, the *same* objects change to the brand colour.
- Dark scenes for machine and data, light scenes for people and results.
- A number must be real and have a source the user can show. No source: use a line of text instead.
- The product name comes about one third in, not before.

## 3. Feature tour

A statement, then the feature that proves it, again and again, alternating dark and light.

Order: the struggle on a dark screen, `spark` join into the light, `wordmark`, words for what it does drifting around one large word, sources float then line up then circle the product (`pills`), two or three features as statement then screen (`sweep`, then `tilt` or `phone`), people around the product, last line, name and link.

- One small shape (a spark, a dot, a piece of the logo) returns as punctuation, pointer and join.
- Use `chapter` for the ordinary features.

## 4. Bold cards

Flat colour, thick dark outline, hard shadow with no blur, drawn icons. Friendly and local; it needs no app screens. Use the `.card` class. The highlighted word sits on a coloured block.

## Rules for every style

- **Words are the star.** 1 to 5 words at a time, 90 to 150 px. New words land in the brand colour and settle to ink (`sweep`).
- **Nothing stands still.** After landing, a slow drift or push of 1 to 2 percent. No bounce loops.
- **Join, do not cut.** Carry a shape, a colour or an object into the next scene. Plain cuts only inside one idea on one background.
- **Space has depth.** Screens lean back, rise from below, or surround the words. Never a flat screenshot in the middle.
- **Contrast between scenes:** full then empty, dark then light, small then huge.
- **Interface pieces, not whole interfaces.** Lift out the one row or button that matters.
- **One celebration** per video, at the real "done" moment.
- Never split a Bangla word into letters to animate it; conjuncts break. Animate whole words or reveal with a mask, as `wordmark` does.

## Moves in `template/moves.js`

Each takes a scene element and returns a function of the scene's own time.

| Move | What it does |
|---|---|
| `sweep(el, line, y, {size, from, to})` | words land in brand colour, settle to ink; `*word*` keeps the colour |
| `wordmark(el, mark, name, y)` | logo pops in, shrinks, the name slides out |
| `tilt(el, html, {rx, ry, rz})` | a screen rises, leaning back in space |
| `tunnel(el, [4 screens])` | screens on four sides, words in the middle (900 px wide at most) |
| `pills(el, items, {stackAt, orbitAt, hub})` | labels float, line up, then circle a hub |
| `flow(el, sources, target)` | three to five inputs run along lines into one result |
| `counter(el, {end, of, bn})` | number counts up with a bar; `bn` for Bangla digits |
| `cursor(el, points)`, `press(t, points)` | pointer moves and clicks; the button gives way |
| `coin(el, icon, y)` | thick round badge spins in |
| `confetti(el, {from, y})` | paper bits |

Joins: the last argument of `scene` is `'circle'`, `'rise'`, `'spark'` or `'cut'`. The old scene must stay on for the length of the join: 0.5 s, and 0.8 s for `spark`.
