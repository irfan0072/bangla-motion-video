const $ = (html, parent) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const e = t.content.firstChild; parent.append(e); return e; };
const stage = document.getElementById('stage');
const W = document.body.offsetWidth, H = document.body.offsetHeight;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const out = (x) => 1 - Math.pow(1 - clamp(x), 4);
const io = (x) => { x = clamp(x); return x < .5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2; };
const inn = (x) => clamp(x) ** 3;
const spring = (x) => x <= 0 ? 0 : 1 - Math.exp(-7 * x) * Math.cos(9.5 * x);
const css2 = (e, o) => { css(e, o); return e; };
const p = (t, from, len) => clamp((t - from) / len);
const css = (e, o) => { for (const k in o) e.style[k] = o[k]; };
// Every scene sees time from its own start. Scenes overlap for the joins.
const scenes = [], layers = []; // layers are drawn over every scene, in the video's own time
const scene = (from, to, bg, build, join) => { // join: 'circle', 'rise', 'spark' or 'cut'
  const el = $(`<div class="scene" style="background:${bg}"></div>`, stage);
  scenes.push({ from, to, el, draw: build(el), join });
};
const blobs = (el, list) => {
  const b = list.map(([c, x, y, s]) => [$(`<div class="blob" style="width:${s}px;height:${s}px;background:${c}"></div>`, el), x, y, s]);
  return (t) => b.forEach(([e, x, y, s], i) => { e.style.transform = `translate(${x - s / 2 + Math.sin(t * .5 + i * 2) * 90}px,${y - s / 2 + Math.cos(t * .42 + i * 1.7) * 110}px)`; });
};
// Words arrive one after another out of a soft blur, and leave together.
const title = (el, lines, top, { size = 96, color = '', from = 0, to = 99, step = .09, align = 'center' } = {}) => {
  const h = $(`<div class="h" style="top:${top}px;font-size:${size}px;color:${color};text-align:${align}"></div>`, el);
  const words = lines.flatMap((line) => { const d = $('<div></div>', h); return line.split(' ').map((w, i, all) => $(`<span class="w">${w.replace(/\*(.+)\*/, '<span style="color:var(--accent)">$1</span>')}${i < all.length - 1 ? ' ' : ''}</span>`, d)); });
  return (t) => {
    const bye = inn(p(t, to, .35));
    h.style.visibility = t < from || bye >= 1 ? 'hidden' : 'visible';
    words.forEach((w, i) => { const k = out(p(t, from + i * step, .6));
      css(w, { opacity: k * (1 - bye), transform: `translateY(${(1 - k) * 46 - bye * 40}px)`, filter: k < 1 || bye > 0 ? `blur(${(1 - k) * 16 + bye * 14}px)` : 'none' }); });
  };
};
const phone = (el, w, ...shots) => {
  const inner = w - 36, h = inner * 2580 / 1200 + 36;
  const e = $(`<div class="phone" style="width:${w}px;height:${h}px"><div>${shots.map((s) => `<img src="assets/${s}.png">`).join('')}</div></div>`, el);
  return Object.assign(e, { h, shots: [...e.querySelectorAll('img')], w });
};
const place = (e, x, y, extra = '', opacity = 1) => css(e, { left: 0, top: 0, transform: `translate(${x}px,${y}px) ${extra}`, opacity });
// A piece of a real screen, lifted off the phone.
const lift = (el, src, [x, y, w, h], width) => {
  const k = width / w;
  return Object.assign($(`<div class="lift" style="width:${width}px;height:${h * k}px"><img src="assets/${src}.png" style="width:${1200 * k}px;left:${-x * k}px;top:${-y * k}px"></div>`, el), { hh: h * k });
};

/* Chapters: one feature after another under a chapter name */
const STEP = 2.2;
const chapter = (from, name, bg, ink, soft, list, blobList) => scene(from, from + .45 + list.length * STEP + .5, bg, (el) => {
  const back = blobs(el, blobList), last = list.length - 1;
  const tag = $(`<div class="a" style="left:0;right:0;top:280px;text-align:center"><span style="display:inline-block;padding:12px 38px;border-radius:60px;font-size:42px;font-weight:650;color:${ink};background:${soft}">${name}</span></div>`, el);
  const dots = list.map((_, i) => $(`<div class="a" style="top:620px;height:10px;border-radius:9px;background:${ink}"></div>`, el));
  const items = list.map(({ h, sub, size, draw }, i) => {
    const at = .35 + i * STEP, to = i === last ? at + STEP + .1 : at + STEP - .25;
    const box = $('<div class="fill"></div>', el);
    return { at, box, a: title(el, [h], 372, { size: size ?? 86, color: ink, from: at, to, step: .06 }), b: title(el, [sub], 505, { size: 52, color: ink, from: at + .2, to, step: .04 }), draw: draw(box) };
  });
  return (t) => {
    back(t);
    tag.style.opacity = p(t, .15, .4);
    const now = clamp(Math.floor((t - .35) / STEP), 0, last);
    dots.forEach((d, i) => css(d, { width: `${i === now ? 70 : 22}px`, left: `${540 - (last * 36 + 70) / 2 + i * 36 + (i > now ? 48 : 0)}px`, opacity: (i === now ? 1 : .35) * p(t, .3, .4) }));
    items.forEach(({ at, box, a, b, draw }, i) => {
      const s = t - at, on = s > -.1 && (s < STEP + .35 || i === last);
      box.style.display = on ? 'block' : 'none'; a(t); b(t);
      if (!on) return;
      const k = out(p(s, 0, .7)), bye = i === last ? 0 : io(p(s, STEP - .3, .55));
      css(box, { transform: `translateX(${(1 - k) * 900 - bye * 1150}px) rotate(${(1 - k) * 7 - bye * 6}deg)`, opacity: clamp(k * 2) });
      draw(s);
    });
  };
});
const Y0 = 690;
const plain = (w, y, ...shots) => (el) => { const f = phone(el, w, ...shots); return (t) => place(f, (1080 - w) / 2, y - t * 12); };
const face = (el, i, w, extra = '') => $(`<img class="a" src="assets/p${i}.jpg" style="width:${w}px;border-radius:50%;${extra}">`, el);
const icon = (d, color = '#fff', w = 96) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', cam: '<rect x="3" y="6" width="12" height="12" rx="3"/><path d="M15 11l6-3v8l-6-3"/>',
  share: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 14V8M9 10.500l3-3 3 3M8 21h8"/>', end: '<path d="M4 14c5-5 11-5 16 0l-3 2.500-3-1.500v-2.500h-4V15l-3 1.500z" fill="#fff"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', shield: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9.500C7.500 20 4 17 4 12V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>',
  app: '<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><path d="M16.750 13.500v6.500M13.500 16.750H20"/>',
  game: '<rect x="2.500" y="7" width="19" height="11" rx="5"/><path d="M8 10.500v4M6 12.500h4M15.500 11.500h.01M18 14h.01"/>', bot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V4M9 13h.01M15 13h.01M9.500 16h5"/>',
};

// With a voice: cue('hook') is that scene's { start, end }, and said('hook', 'video') is the second at which
// the word is spoken. Inside a scene, take away the scene's own start.
const cue = (id) => { const s = window.timing?.scenes.find((x) => x.id === id); if (!s) throw Error(`timing.js has no scene "${id}".`); return s; };
const said = (id, word, nth = 1) => { const w = cue(id).lines.flat().filter(([text]) => text.includes(word))[nth - 1]; if (!w) throw Error(`"${word}" is not said in scene "${id}".`); return w[1]; };

// Captions from timing.js, over every scene. The spoken word sits on a block; words still to come are faint.
// `bottom` keeps them clear of the buttons Facebook puts over the lowest 35%. tone(t) may change the colours: { back, ink, block, on }.
const captions = ({ bottom = Math.round(H * .64), size = 58, back = 'var(--night)', ink = '#fff', block = 'var(--accent)', on = '#fff', tone } = {}) => {
  if (!window.timing) return;
  const box = $('<div class="fill" style="z-index:9;pointer-events:none"></div>', document.body);
  const all = timing.captions.map((c) => {
    const e = $(`<div class="cap" style="bottom:${H - bottom}px;font-size:${size}px"><div></div></div>`, box);
    return { ...c, e, spans: c.words.map(([text]) => { const s = $('<span></span>', e.firstChild); s.textContent = text; return s; }) };
  });
  layers.push((t) => all.forEach(({ start, end, words, e, spans }, i) => {
    const first = i === 0 && start < .6, show = (first || t >= start) && t < end; // the first frame is the thumbnail
    e.style.display = show ? 'flex' : 'none';
    if (!show) return;
    if (!e.fitted) { // after a line break the box is wider than its words
      const x = spans.map((s) => [s.offsetLeft, s.offsetLeft + s.offsetWidth]);
      e.firstChild.style.width = `${Math.ceil(Math.max(...x.map((v) => v[1])) - Math.min(...x.map((v) => v[0]))) + 62}px`; e.fitted = true;
    }
    const c = { back, ink, block, on, ...tone?.(t) }, joined = first || (i && all[i - 1].end >= start - .01), k = joined ? 1 : out(p(t, start, .25));
    css(e.firstChild, { background: c.back, color: c.ink, opacity: k, transform: `translateY(${(1 - k) * 24}px)` });
    spans.forEach((s, n) => {
      const now = t >= words[n][1] && t < (words[n + 1]?.[1] ?? words[n][2] + .1);
      css(s, { opacity: t >= words[n][1] ? 1 : .45, background: now ? c.block : 'transparent', color: now ? c.on : 'inherit' });
    });
  }));
};

const JOIN = { spark: .8 }; // seconds; every other join takes .5

// Call once, after the last scene. The renderer uses window.ready and window.render.
const joins = {
  circle: (k) => `circle(${k * 1.05 * Math.hypot(W, H) / 2}px at 50% 50%)`,
  rise: (k) => `inset(${(1 - k) * H}px 0 0 0 round ${(1 - k) * 160}px)`,
  // A four-point spark that grows and turns until it fills the screen.
  spark: (k) => {
    const r = 30 + k ** 2 * H * 2.6, a = (1 - k) * 1.2, at = (n, m) => `${W / 2 + Math.cos(a + n * Math.PI / 4) * r * m} ${H / 2 + Math.sin(a + n * Math.PI / 4) * r * m}`;
    return `path("M${at(0, 1)} Q${at(1, .12)} ${at(2, 1)} Q${at(3, .12)} ${at(4, 1)} Q${at(5, .12)} ${at(6, 1)} Q${at(7, .12)} ${at(0, 1)}Z")`;
  },
};
const start = (duration) => {
  window.duration = duration;
  window.render = (t) => { layers.forEach((f) => f(t)); scenes.forEach(({ from, to, el, draw, join }, i) => {
    const on = t >= from && t < to;
    el.style.display = on ? 'block' : 'none';
    if (!on) return;
    // The new scene opens over the old one; the first simply starts.
    const kind = join ?? (i % 2 ? 'circle' : 'rise'), k = i && kind !== 'cut' ? io(p(t, from, JOIN[kind] ?? .5)) : 1;
    el.style.clipPath = k < 1 ? joins[kind](k) : 'none';
    draw(t - from);
  }); };
  window.ready = (async () => {
    await Promise.all(['600 40px Head', '600 40px Bn'].map((f) => document.fonts.load(f, 'Aঅ'))).catch(() => { throw Error('A font did not load. The page needs assets/Geist.ttf and assets/NotoSansBengali.ttf.'); });
    await Promise.all([...document.images].map((i) => i.decode().catch(() => { throw Error(`This picture is missing or damaged: ${decodeURI(i.src)}`); })));
    render(0);
    return true;
  })();
};
