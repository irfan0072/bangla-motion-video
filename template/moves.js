// Motion moves for the video styles in references/styles.md. Load after kit.js.
// Each one takes a scene element and returns a function of the scene's own time, so every render is identical.
$(`<style>
.glass{position:absolute;border-radius:44px;background:linear-gradient(140deg,#ffffff2e,#ffffff0d);border:2px solid #ffffff38;box-shadow:0 40px 90px -30px #000a,inset 0 2px 0 #ffffff40;color:#fff}
.pill{position:absolute;left:0;top:0;display:flex;align-items:center;gap:18px;padding:22px 38px;border-radius:60px;font-size:48px;font-weight:650;white-space:nowrap;box-shadow:0 24px 50px -24px #0006}
.plane{position:absolute;overflow:hidden;background:#fff;border-radius:44px;box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 45%,#fff),0 50px 120px -30px color-mix(in srgb,var(--accent) 70%,#000)}
.plane img{display:block;width:100%}
.card{position:absolute;border-radius:36px;background:#fff;border:6px solid var(--ink);box-shadow:14px 14px 0 var(--ink);color:var(--ink)}
.three{position:absolute;inset:0;perspective:1700px;overflow:hidden}
</style>`, document.head);

// The same "random" number every time for the same inputs.
const rnd = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const blend = (a, b, k) => `color-mix(in oklab, ${b} ${(clamp(k) * 100).toFixed(1)}%, ${a})`;

// Big words that land in the brand colour, then settle to ink. *word* keeps the colour.
const sweep = (el, line, y, { size = 112, ink = 'var(--ink)', from = 0, to = 99, step = .13, hold = .3 } = {}) => {
  const h = $(`<div class="h" style="top:${y}px;font-size:${size}px"></div>`, el);
  const words = line.split(' ').map((w, i, all) => [$(`<span class="w">${w.replaceAll('*', '')}${i < all.length - 1 ? ' ' : ''}</span>`, h), w.includes('*')]);
  return (t) => {
    const bye = inn(p(t, to, .3));
    h.style.visibility = t < from || bye >= 1 ? 'hidden' : 'visible';
    h.style.transform = `scale(${1 + bye * .12 + clamp(t - from, 0, 6) * .008})`;
    words.forEach(([w, keep], i) => {
      const at = from + i * step, k = out(p(t, at, .55)), q = keep ? 0 : io(p(t, at + hold, .55));
      css(w, { opacity: k * (1 - bye), transform: `translateY(${(1 - k) * 40}px)`, filter: k < 1 || bye ? `blur(${(1 - k) * 14 + bye * 12}px)` : 'none',
        color: blend(blend('var(--accent)', 'var(--accent2)', (1 - k) * .9), ink, q) });
    });
  };
};

// The mark pops in large, shrinks, and the name slides out from behind it. `mark` is HTML: an <img> or an <svg>.
const wordmark = (el, mark, name, y, { from = 0, size = 128, ink = 'var(--ink)' } = {}) => {
  const row = $(`<div class="a" style="left:0;right:0;top:${y}px;display:flex;justify-content:center;align-items:center;font-size:${size}px;font-weight:740;line-height:1.4;color:${ink}"><span style="display:grid;flex:none">${mark}</span><span style="overflow:hidden;white-space:nowrap"><span style="display:inline-block;padding-left:.24em">${name}</span></span></div>`, el);
  const [m, n] = row.children;
  return (t) => {
    const k = io(p(t, from + .5, .6));
    m.style.transform = `scale(${spring(t - from) * mix(2, 1, k)}) rotate(${(1 - k) * -14}deg)`;
    n.style.width = `${n.firstChild.offsetWidth * k}px`;
    n.firstChild.style.transform = `translateX(${(k - 1) * 40}%)`;
    row.style.visibility = t < from ? 'hidden' : 'visible';
  };
};

// A screen that rises from below, leaning back in space, and drifts closer. `inner` is HTML.
const tilt = (el, inner, { w = 860, h = 1200, y = 700, from = 0, rx = 48, ry = 0, rz = 0, rest = .45 } = {}) => {
  const e = $(`<div class="plane" style="width:${w}px;height:${h}px;left:${(W - w) / 2}px;top:${y}px">${inner}</div>`, $('<div class="three"></div>', el));
  return Object.assign((t) => {
    const k = out(p(t, from, 1.2)), r = mix(1, rest, k);
    css(e, { opacity: clamp((t - from) * 5), transform: `translateY(${(1 - k) * 800}px) rotateX(${rx * r}deg) rotateY(${ry * r}deg) rotateZ(${rz * r}deg) scale(${1 + clamp(t - from, 0, 8) * .014})` });
  }, { e });
};

// Labels that float around, line up, then circle a hub. items: [{ html, bg, color }]
const pills = (el, items, { y = H * .42, from = 0, stackAt = 1.4, orbitAt = 2.8, radius = 340, hub = '' } = {}) => {
  const c = $(`<div class="a" style="left:0;top:0;width:210px;height:210px;border-radius:58px;background:#fff;display:grid;place-items:center;box-shadow:0 0 0 46px color-mix(in srgb,var(--accent) 14%,transparent),0 0 0 100px color-mix(in srgb,var(--accent) 7%,transparent),0 40px 80px -20px color-mix(in srgb,var(--accent) 50%,transparent)">${hub}</div>`, el);
  const es = items.map((o) => $(`<div class="pill" style="background:${o.bg ?? '#fff'};color:${o.color ?? 'var(--ink)'}">${o.html}</div>`, el));
  return (t) => {
    const s = io(p(t, stackAt, .7)), o = io(p(t, orbitAt, .8)), n = es.length;
    c.style.transform = `translate(${W / 2 - 105}px,${y - 105}px) scale(${spring(t - orbitAt - .15)})`;
    es.forEach((e, i) => {
      const a = i * 2.4 + .6, turn = i / n * Math.PI * 2 - Math.PI / 2 + (t - orbitAt) * .45;
      let px = W / 2 + Math.cos(a) * W * .24 + Math.sin(t * .9 + i) * 16, py = y + Math.sin(a) * H * .2 + Math.cos(t * .8 + i * 2) * 20;
      px = mix(px, W / 2, s); py = mix(py, y + (i - (n - 1) / 2) * 128, s);
      px = mix(px, W / 2 + Math.cos(turn) * radius, o); py = mix(py, y + Math.sin(turn) * radius * 1.15, o);
      e.style.transform = `translate(${px}px,${py}px) translate(-50%,-50%) scale(${spring(t - from - i * .1)}) rotate(${(1 - s) * Math.sin(t + i * 2) * 5}deg)`;
    });
  };
};

// A number that counts up beside a bar that fills. bn: true writes Bangla digits.
const counter = (el, { y = 640, end = 100, of = '', from = 0, len = 1.6, size = 190, ink = 'var(--ink)', bn = false, bar = true } = {}) => {
  const digits = (n) => bn ? String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]) : String(n);
  const e = $(`<div class="a" style="left:0;right:0;top:${y}px;text-align:center;font-size:${size}px;line-height:1.2;font-weight:740;font-variant-numeric:tabular-nums;color:var(--accent)"><span></span><span style="color:${ink};opacity:.28">${of}</span></div>`, el);
  const b = bar && $(`<div class="a" style="left:110px;right:110px;top:${y + size * 1.4}px;height:74px;border-radius:60px;background:color-mix(in srgb,${ink} 10%,transparent);overflow:hidden"><i style="position:absolute;inset:0;border-radius:60px;background:linear-gradient(90deg,var(--accent2),var(--accent));transform-origin:0 50%"></i></div>`, el);
  return (t) => {
    const k = 1 - Math.pow(1 - p(t, from, len), 3);
    e.firstChild.textContent = digits(Math.round(end * k));
    css(e, { opacity: p(t, from - .1, .2) });
    if (b) { b.style.opacity = p(t, from - .1, .2); b.firstChild.style.transform = `translateX(${(k - 1) * 100}%)`; }
  };
};

// Paper bits thrown up from a point. Use once in a video, for a real "done" moment.
const confetti = (el, { x = W / 2, y = H * .45, from = 0, n = 46, colors = ['var(--accent)', 'var(--accent2)', '#FFC145', '#fff'] } = {}) => {
  const es = Array.from({ length: n }, (_, i) => $(`<div class="a" style="left:0;top:0;width:${18 + rnd(i) * 26}px;height:${14 + rnd(i, 1) * 34}px;border-radius:5px;background:${colors[i % colors.length]}"></div>`, el));
  return (t) => es.forEach((e, i) => {
    const s = t - from, a = -Math.PI * rnd(i, 2), v = 700 + rnd(i, 3) * 1300, slow = (1 - Math.exp(-2 * s)) / 2;
    e.style.visibility = s < 0 ? 'hidden' : 'visible';
    if (s >= 0) e.style.transform = `translate(${x + Math.cos(a) * v * slow}px,${y + Math.sin(a) * v * 1.4 * slow + 420 * s * s}px) rotate3d(${rnd(i, 4)},1,${rnd(i, 5)},${s * (200 + rnd(i, 6) * 500)}deg)`;
  });
};

// Many inputs run along curves into one result. sources: HTML strings; target: HTML.
const flow = (el, sources, target, { y = H * .42, from = 0, gap = 142 } = {}) => {
  const n = sources.length, X = 480, Z = 660, svg = $(`<svg class="a" style="left:0;top:0" width="${W}" height="${H}" fill="none" stroke-width="4"></svg>`, el);
  const rows = sources.map((html, i) => {
    const cy = y + (i - (n - 1) / 2) * gap;
    svg.insertAdjacentHTML('beforeend', `<path d="M${X} ${cy}C${X + 110} ${cy} ${Z - 110} ${y} ${Z} ${y}" stroke="var(--accent2)" pathLength="1" stroke-dasharray="1"/><circle r="11" fill="#fff"/>`);
    const [path, dot] = [...svg.children].slice(-2);
    return { path, dot, len: path.getTotalLength(), box: $(`<div class="glass" style="left:64px;top:${cy - 54}px;width:${X - 64}px;height:108px;border-radius:32px;display:flex;align-items:center;gap:22px;padding:0 30px;font-size:44px;font-weight:620">${html}</div>`, el) };
  });
  const goal = $(`<div class="glass" style="left:${Z}px;top:${y - 170}px;width:${W - Z - 64}px;height:340px;display:grid;place-items:center;text-align:center;font-size:52px;font-weight:700;border-color:var(--accent2)">${target}</div>`, el);
  return (t) => {
    rows.forEach(({ path, dot, len, box }, i) => {
      const k = out(p(t, from + i * .12, .6)), s = t - from - 1.2 - i * .3, q = ((s % 1.5) + 1.5) % 1.5 / 1.1;
      css(box, { opacity: k, transform: `translateX(${(k - 1) * 260}px)` });
      path.style.strokeDashoffset = 1 - io(p(t, from + .5 + i * .1, .7));
      path.style.opacity = p(t, from + .5 + i * .1, .1) * .8;
      dot.style.opacity = s > 0 && q < 1 ? 1 : 0;
      if (s > 0 && q < 1) { const at = path.getPointAtLength(io(q) * len); dot.setAttribute('cx', at.x); dot.setAttribute('cy', at.y); }
    });
    goal.style.transform = `scale(${spring(t - from - 1)})`;
  };
};

// Screens on all four sides, seen from inside; the words go in the middle. screens: four HTML strings.
const tunnel = (el, screens, { from = 0, w = 460, h = 940 } = {}) => {
  const box = $('<div class="three" style="perspective:900px"></div>', el);
  const es = screens.map((s) => $(`<div class="plane" style="width:${w}px;height:${h}px;left:${(W - w) / 2}px;top:${(H - h) / 2}px;border:12px solid #0C1110;border-radius:64px">${s}</div>`, box));
  const at = [`translateX(${-W * .6}px) rotateY(68deg)`, `translateX(${W * .6}px) rotateY(-68deg)`, `translateY(${-H * .4}px) rotateX(-64deg)`, `translateY(${H * .4}px) rotateX(64deg)`];
  return (t) => {
    const k = out(p(t, from, 1.1));
    box.style.transform = `rotate(${(1 - k) * 40 + (t - from) * 1.5}deg) scale(${1.15})`;
    es.forEach((e, i) => css(e, { opacity: clamp((t - from) * 4), transform: `translateZ(${(1 - k) * 700 + (t - from) * 14}px) ${at[i]}` }));
  };
};

// A pointer that travels between points and clicks. points: [{ t, x, y, click }]. The point is the tip.
const cursor = (el, points, { from = points[0].t - .4, to = 99 } = {}) => {
  const ring = $('<div class="a" style="left:-70px;top:-70px;width:140px;height:140px;border-radius:50%;border:6px solid var(--accent2)"></div>', el);
  const e = $('<svg class="a" style="left:0;top:0;filter:drop-shadow(0 12px 16px #0005)" width="92" height="92" viewBox="0 0 24 24"><path d="M2 1l19 8.500-8 2.700L9.500 21z" fill="#fff" stroke="#0C1110" stroke-width="1.400" stroke-linejoin="round"/></svg>', el);
  return (t) => {
    let { x, y } = points[0], hit = -1;
    points.forEach((a, i) => {
      const b = points[i + 1]; if (b && t > a.t) { const k = io(p(t, a.t, b.t - a.t)); x = mix(a.x, b.x, k); y = mix(a.y, b.y, k); }
      if (a.click && t >= a.t) { hit = t - a.t; ring.style.translate = `${a.x}px ${a.y}px`; }
    });
    css(ring, { opacity: hit >= 0 ? 1 - clamp(hit / .5) : 0, transform: `scale(${.3 + out(hit / .5)})` });
    css(e, { opacity: p(t, from, .25) * (1 - p(t, to, .25)), transform: `translate(${x - 8}px,${y - 4}px) scale(${1 - press(t, points) * 2})`, transformOrigin: '8px 4px' });
  };
};
// How far a button is pushed at time t (0 to .08): scale(1 - press(t, points)).
const press = (t, points) => Math.max(0, ...points.filter((a) => a.click).map((a) => .08 * Math.max(0, 1 - Math.abs(t - a.t) / .16)));

// A thick round badge that spins in. For short benefits, one per beat.
const coin = (el, icon, y, { from = 0, to = 99, size = 250 } = {}) => {
  const e = $(`<div class="a" style="left:${(W - size) / 2}px;top:${y}px;width:${size}px;height:${size}px;transform-style:preserve-3d">${[...Array(7)].map((_, i) => `<i style="position:absolute;inset:0;border-radius:50%;background:var(--accent);transform:translateZ(${-i * 4}px)"></i>`).join('')}<b style="position:absolute;inset:0;border-radius:50%;background:linear-gradient(145deg,#fff,#dfe9f5);display:grid;place-items:center;transform:translateZ(2px)">${icon}</b></div>`, $('<div class="three"></div>', el));
  return (t) => { const k = out(p(t, from, 1)), bye = inn(p(t, to, .3)); css(e, { opacity: clamp((t - from) * 6) * (1 - bye), transform: `translateY(${(1 - k) * 200 - bye * 120}px) rotateY(${(1 - k) * -420 + 22 - k * 8 + Math.sin(t * 1.5) * 8}deg) rotateX(8deg)` }); };
};
