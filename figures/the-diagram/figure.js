// The one picture in the Origin, drawn again after the leaf of 1859 and made to grow line by line.
// No dependency: the figure's folder is all it needs. Made from its source by the edition's figure kit.
(() => {
  'use strict';

  // ---- Drawing: each function returns a piece of SVG, as text. The live figure and its still plates use the same ones. ----

  const SANS = "Seravek, 'Gill Sans Nova', Ubuntu, Calibri, 'DejaVu Sans', sans-serif";
  const SERIF = "Charter, 'Bitstream Charter', 'Sitka Text', Cambria, 'Iowan Old Style', Georgia, serif";
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const at = (v) => String(Math.round(v * 100) / 100);
  const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== false).map(([k, v]) => ` ${k}="${esc(typeof v === 'number' ? at(v) : v)}"`).join('');
  const tag = (name, o, inside) => `<${name}${attrs(o)}${inside === undefined ? ' /' : ''}>${inside === undefined ? '' : `${inside}</${name}>`}`;
  const line = (x1, y1, x2, y2, o = {}) => tag('line', { x1, y1, x2, y2, stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const circle = (cx, cy, r, o = {}) => tag('circle', { cx, cy, r, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const path = (d, o = {}) => tag('path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const poly = (points, o = {}) => path(`M ${points.map(([x, y]) => `${at(x)} ${at(y)}`).join(' L ')} Z`, o);
  /** `s` is marked-up text already: plain words go through `esc` first. */
  const text = (x, y, s, o = {}) => tag('text', { x, y, 'font-family': SANS, 'font-size': 14, fill: 'currentColor', ...o }, s);
  const QUIET = '#5d6470';

  // ---- Shared by the figures of the Origin: points, arrows, words, and the frame of a figure. ----

  const RAD = Math.PI / 180;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const inner = (a, b) => a[0] * b[0] + a[1] * b[1];
  const outer = (a, b) => a[0] * b[1] - a[1] * b[0];
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const unit = (v) => { const n = Math.hypot(...v); return [v[0] / n, v[1] / n]; };
  /** From `a`, `d` along the direction `deg`: 0 looks right and 90 looks up. */
  const polar = (a, deg, d) => [a[0] + Math.cos(deg * RAD) * d, a[1] - Math.sin(deg * RAD) * d];
  /** Where the line through `a` along `u` meets the line through `c` along `v`. */
  const cross = (a, u, c, v) => add(a, u, outer(sub(c, a), v) / outer(u, v));
  /** The foot of the perpendicular let fall from `q` on the line through `a` along `u`. */
  const foot = (q, a, u) => add(a, u, inner(sub(q, a), u) / inner(u, u));
  const area = (...c) => Math.abs(c.reduce((sum, a, i) => sum + outer(a, c[(i + 1) % c.length]), 0)) / 2;
  const curve = (f, from, to, n = 72) => Array.from({ length: n + 1 }, (_, i) => f(from + ((to - from) * i) / n));
  const trace = (points, o = {}) => path(`M ${points.map(([x, y]) => `${at(x)} ${at(y)}`).join(' L ')}`, { 'stroke-linejoin': 'round', ...o });
  const BOLD = { 'stroke-width': 2.6, 'stroke-linecap': 'round' };
  const THIN = { 'stroke-width': 0.8 };
  const DOTS = { 'stroke-width': 0.9, 'stroke-dasharray': '3 4' };
  const WASH = { fill: 'currentColor', 'fill-opacity': 0.1, stroke: 'none' };
  const spot = (a, r = 2.8) => circle(a[0], a[1], r, { fill: 'currentColor', stroke: 'none' });
  const seg = (a, b, o = {}) => line(a[0], a[1], b[0], b[1], o);
  /** A line with its head at `b`. */
  function arrow(a, b, o = {}) {
    const d = far(a, b);
    if (d < 3) return '';
    const u = unit(sub(b, a));
    const h = Math.min(9, d * 0.6);
    const back = add(b, u, -h);
    const n = [-u[1] * h * 0.42, u[0] * h * 0.42];
    return seg(a, back, { 'stroke-width': 2, ...o }) + poly([b, add(back, n), add(back, n, -1)], { fill: o.stroke ?? 'currentColor', stroke: 'none' });
  }

  const SIDE = { n: [0, -9], s: [0, 20], e: [13, 6], w: [-13, 6], ne: [11, -6], nw: [-11, -6], se: [12, 18], sw: [-12, 18] };
  const num = (v, d = 2) => String(Number(v.toFixed(d)));
  /** A whole number in groups of three: 1,250. */
  const grouped = (v) => { const w = String(Math.round(v)); return w.replace(/\B(?=(\d{3})+$)/g, ','); };
  const deg = (v, d = 1) => `${num(v, d)}°`;
  /** A whole number of any size in groups of three. */
  const big = (v) => { const w = String(v < 0n ? -v : v); return (v < 0n ? '−' : '') + (w.length > 4 ? w.replace(/\B(?=(\d{3})+$)/g, ',') : w); };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const box = (x, y, width, height, o = {}) => tag('rect', { x: at(x), y: at(y), width: at(width), height: at(height), fill: 'none', stroke: 'currentColor', ...o });
  const word = (x, y, q, o = {}) => text(x, y, q, { 'font-size': 13, 'text-anchor': 'middle', ...o });
  const letter = (x, y, q, o = {}) => text(x, y, q, { 'font-family': SERIF, 'font-style': 'italic', 'font-size': 17, 'text-anchor': 'middle', ...o });

  const toward = (a) => [Math.cos(a * RAD), -Math.sin(a * RAD)];
  const course = (d) => Math.atan2(-d[1], d[0]) / RAD;
  const LAND = '#e6dcc3'; const SEA = '#d6e6f3'; const ROCK = '#8a6f4d';
  const HI = '#c2452d'; const WATER = '#2f7bd0'; const LEAF = '#3d8b4f'; const GOLD = '#b08a00';
  const STONE = { fill: 'currentColor', 'fill-opacity': 0.07, 'stroke-width': 1.3 };
  const DARK = { fill: 'currentColor', 'fill-opacity': 0.75, stroke: 'none' };
  const MARK = { stroke: HI, 'stroke-width': 2.2 };
  const small = (x, y, q, o = {}) => text(x, y, q, { 'font-size': 12, 'text-anchor': 'middle', ...o });
  /** A measure: a thin line from a to b with a stroke at each end, and its words at the side. `off` moves the words from the middle. */
  function dim(a, b, q, off = [0, -6], o = {}) {
    const u = far(a, b) < 1e-6 ? [1, 0] : unit(sub(b, a)); const n = [-u[1] * 4, u[0] * 4]; const m = mix(a, b, 0.5);
    return seg(a, b, { 'stroke-width': 0.9, ...o }) + [a, b].map((c) => seg(add(c, n), add(c, n, -1), { 'stroke-width': 0.9, ...o })).join('') + (q ? small(m[0] + off[0], m[1] + off[1], esc(q), Math.abs(off[0]) > 6 ? { 'text-anchor': off[0] > 0 ? 'start' : 'end' } : {}) : '');
  }
  const arc = (c, r, from, to, o = {}) => trace(curve((a) => polar(c, a, r), from, to, 40), o);
  /** A small standing figure of a person, `h` high, feet at (x, y). */
  const person = (x, y, h, c = 'currentColor') => circle(x, y - h * 0.86, h * 0.14, { fill: c, stroke: 'none' }) + tag('rect', { x: at(x - h * 0.13), y: at(y - h * 0.7), width: at(h * 0.26), height: at(h * 0.38), rx: at(h * 0.08), fill: c }) + path(`M ${at(x - h * 0.2)} ${at(y - h * 0.66)} L ${at(x - h * 0.24)} ${at(y - h * 0.36)} M ${at(x + h * 0.2)} ${at(y - h * 0.66)} L ${at(x + h * 0.24)} ${at(y - h * 0.36)} M ${at(x - h * 0.07)} ${at(y - h * 0.36)} L ${at(x - h * 0.07)} ${at(y)} M ${at(x + h * 0.07)} ${at(y - h * 0.36)} L ${at(x + h * 0.07)} ${at(y)}`, { stroke: c, 'stroke-width': at(h * 0.085), 'stroke-linecap': 'round' });

  const sup = (n) => (n === 1 ? '' : String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]));
  const said1 = (list, and = 'and') => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} ${and} ${list[list.length - 1]}`);
  /** Words on a drawing, with a pale edge so that they are read over a line. */
  const label = (x, y, q, o = {}) => text(x, y, esc(q), { 'font-size': 12, 'text-anchor': 'middle', stroke: '#fff', 'stroke-width': 2.6, 'stroke-linejoin': 'round', 'paint-order': 'stroke', ...o });
  /** A round mark with its letter or number. */
  const badge = (x, y, q, o = {}) => circle(x, y, 8.5, { fill: '#fff', 'stroke-width': 1.2, ...o }) + small(x, y + 4.2, q, { 'font-size': 11.5 });
  /** Between the points of a list, by straight lines: the height at `x` of a slope given by its corners. */
  const along = (list, x) => { if (x <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i += 1) if (x <= list[i][0]) return list[i - 1][1] + ((list[i][1] - list[i - 1][1]) * (x - list[i - 1][0])) / (list[i][0] - list[i - 1][0]); return list[list.length - 1][1]; };
  /** A colour between two others, each given as red, green and blue. */
  const blend = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
  /** The same chance every time: numbers from 0 to 1, one after another, from a beginning. */
  const dice = (seed) => { let v = seed % 2147483647 || 1; return () => { v = (v * 48271) % 2147483647; return v / 2147483647; }; };
  /** A number between two others, 0 at the first and 1 at the second. */
  const part = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const LANGS = ['en'];
  /** The book is in English; the summary and the names of the plates are given in Spanish too. */
  function FIG(spec) {
    const sliders = spec.sliders ?? []; const selects = spec.selects ?? []; const checks = spec.checks ?? []; const steps = spec.steps;
    const list = [...sliders, ...(steps ? [{ key: 'step', min: 0, max: steps.max, step: 1, at: steps.at ?? steps.max }] : [])];
    const [w, h] = spec.size;
    const one = (q, t) => (Array.isArray(q) ? q[t.lang === 'en' ? 0 : 1] : q);
    const words = { en: { back: 'Back', next: 'Next', again: 'From the start', run: 'Run', stop: 'Stop' }, 'es-MX': { back: 'Atrás', next: 'Siguiente', again: 'Desde el principio', run: 'Mover', stop: 'Parar' } };
    const texts = Object.fromEntries(LANGS.map((lang) => [lang, { lang, title: spec.title, ...words[lang], count: (k, n) => `${Math.ceil(k)} / ${n}` }]));
    const draw = (s, t) => [spec.draw(spec.place(s, t.lang), s, t.lang)].flat(4).filter(Boolean).join('');
    const measured = (s, t) => { const p = spec.place(s, t.lang); return spec.measure ? spec.measure(p, s, t.lang) : p; };
    return {
      spec, about: spec.about, size: spec.size, minHeightPx: Math.ceil((448 * h) / w + 56 + 46 * (sliders.length + selects.length + checks.length + (steps ? 1 : 0)) + 8), says: true,
      defaults: Object.fromEntries([...list, ...selects, ...checks].map((c) => [c.key, c.at])),
      parameters: { ...Object.fromEntries(list.map((c) => [c.key, { type: 'number', min: c.min, max: c.max, default: c.at, step: c.step ?? 1 }])), ...Object.fromEntries(selects.map((c) => [c.key, { type: 'enum', values: c.values, default: c.at }])), ...Object.fromEntries(checks.map((c) => [c.key, { type: 'boolean', default: c.at }])) },
      glide: list.map((c) => c.key), glideMs: spec.glideMs ?? 700, text: texts, draw,
      say: (s, t) => one(spec.say(measured(s, t), s), t),
      rows: (s, t) => spec.rows(measured(s, t), s).map((r) => Object.fromEntries(spec.table.map((q, i) => [one(q, t), one(r[i], t)]))),
      controls: [
        ...selects.map((c) => ({ type: 'select', key: c.key, label: (t) => one(c.label, t), options: (t) => c.values.map((v, i) => [v, one(c.names[i], t)]), when: c.when, also: c.also })),
        ...sliders.map((c) => ({ type: 'range', key: c.key, min: c.min, max: c.max, step: c.step ?? 1, when: c.when, label: (t, s) => one(typeof c.label === 'function' ? c.label(s) : c.label, t), value: (t, s) => (c.tell ? String(one(c.tell(s[c.key], s), t)) : String(s[c.key])) })),
        ...checks.map((c) => ({ type: 'check', key: c.key, label: (t) => one(c.label, t), when: c.when })),
        ...(steps ? [{ type: 'steps', key: 'step', max: steps.max, everyMs: steps.everyMs ?? 1300, words: (t) => t }] : []),
      ],
      summary: { en: spec.summary[0], 'es-MX': spec.summary[1] }, plates: spec.plates.map(([id, params, en, es]) => ({ id, params, label: { en, 'es-MX': es } })),
    };
  }

  // The places are read from the leaf of 1859: across, from 0 at the left edge to 2,000 at the right.
  const BASE = { A: 587, B: 660, C: 754, D: 852, E: 985, F: 1064, G: 1243, H: 1326, I: 1420, K: 1498, L: 1571 };
  const UP = { B: 0.7, C: 1.4, D: 2.85, E: 10, F: 14, G: 6.5, H: 2.7, K: 0.7, L: 1.6 };
  const NODES = {
    a1: 530, m1: 631, a2: 472, s2: 610, m2: 684, a3: 443, i3: 631, m3: 716, a4: 396, d4: 484, i4: 603, m4: 757, a5: 361, d5: 505, k5: 669, m5: 792, a6: 290, f6: 399, k6: 642, m6: 834, a7: 283, f7: 428, k7: 640, l7: 790, m7: 883, a8: 249, f8: 497, k8: 636, l8: 744, m8: 883, a9: 190, f9: 501, m9: 898, a10: 128, f10: 549, m10: 911,
    z1: 1480, t2: 1424, z2: 1504, t3: 1396, z3: 1550, z4: 1590, u5: 1492, z5: 1650, u6: 1424, z6: 1669, u7: 1384, w7: 1607, z7: 1713, u8: 1360, w8: 1571, z8: 1764, w9: 1516, z9: 1769, w10: 1515, z10: 1814,
  };
  const FROM = { a1: 'A', m1: 'A', a2: 'a1', s2: 'm1', m2: 'm1', i3: 'm2', d4: 'a3', i4: 'i3', d5: 'd4', k5: 'm4', f6: 'a5', l7: 'm6', z1: 'I', t2: 'z1', z2: 'z1', u5: 'z4', w7: 'z6' };
  /** The last four thousand generations, drawn in one stroke from the eleventh line: where each begins and ends, and the form it comes from. */
  const LAST = { a14: [105, 38, 'a10'], q14: [134, 139, 'a10'], p14: [157, 238, 'a10'], b14: [531, 501, 'f10'], f14: [564, 637, 'f10'], o14: [883, 797, 'm10'], e14: [912, 916, 'm10'], m14: [936, 1002, 'm10'], n14: [1494, 1437, 'w10'], r14: [1518, 1523, 'w10'], w14: [1537, 1603, 'w10'], y14: [1794, 1738, 'z10'], v14: [1816, 1816, 'z10'], z14: [1837, 1901, 'z10'] };
  const level = (n) => Number(n.replace(/\D/g, '') || 0);
  const parent = (n) => LAST[n]?.[2] ?? FROM[n] ?? `${n[0]}${level(n) - 1}`;
  const stock = (n) => { let q = n; while (level(q)) q = parent(q); return q; };
  const FAMILIES = [['a14', 'q14', 'p14'], ['b14', 'f14'], ['o14', 'e14', 'm14'], ['n14', 'r14', 'w14'], ['y14', 'v14', 'z14']];
  const FOUND = ['a1', 'a5', 'a10', 'f8', 'm3', 'm6', 'm9'];
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV'];
  const FIGURE = FIG({
    about: 'The one picture in the Origin, drawn again after the leaf of 1859 and made to grow line by line.',
    size: [420, 452], title: 'The diagram',
    selects: [{ key: 'look', values: ['all', 'eight', 'rock', 'groups'], at: 'all', label: 'Look at', names: ['The lines of descent', 'The eight from A', 'Layers of rock', 'Groups inside groups'] }],
    steps: { max: 14, everyMs: 900 },
    place(s) {
      const T = s.step; const k = Math.floor(T + 1e-6); const names = k <= 10 ? Object.keys(NODES).filter((n) => level(n) === k) : Object.keys(LAST);
      const same = Object.keys(UP).filter((c) => UP[c] >= k - 1e-9);
      return { T, k, a: k ? names.filter((n) => stock(n) === 'A').length : 1, i: k ? names.filter((n) => stock(n) === 'I').length : 1, same };
    },
    claims: (p) => [['at the start there are eleven', p.k ? 11 : p.a + p.i + p.same.length, 11], ['ten thousand: three from A and two from I', p.k === 10 ? p.a * 10 + p.i : 32, 32], ['at the end eight, six and one make fifteen', p.k === 14 ? p.a + p.i + p.same.length : 15, 15],
      ['every form comes from the line before', Object.keys(NODES).every((n) => { const q = parent(n); return level(q) === level(n) - 1 && (NODES[q] ?? BASE[q]) !== undefined; }) ? 1 : 0, 1], ['the eight all come from A', Object.keys(LAST).filter((n) => stock(n) === 'A').length, 8]],
    draw(p, s) {
      const X = (v) => 12 + v * 0.193; const Y = (t) => 402 - t * 24; const o = []; const T = p.T;
      const tone = (n) => { const r = stock(n); return r === 'A' ? HI : r === 'I' ? WATER : 'currentColor'; };
      const faint = (n) => (s.look === 'eight' && stock(n) !== 'A' ? 0.22 : 1);
      if (s.look === 'rock') for (let t = 0; t < Math.ceil(T); t += 1) o.push(box(X(-20), Y(Math.min(T, t + 1)), X(1935) - X(-20), Y(t) - Y(Math.min(T, t + 1)), { fill: ROCK, 'fill-opacity': t % 2 ? 0.16 : 0.28, stroke: 'none' }));
      for (let t = 0; t <= 14; t += 1) { const now = s.look === 'rock' && Math.abs(t - T) < 0.02; o.push(seg([X(-20), Y(t)], [X(1935), Y(t)], { 'stroke-width': now ? 3 : 0.7, stroke: now ? LEAF : 'currentColor', opacity: t <= T + 0.02 ? 1 : 0.25 })); if (t) o.push(small(405, Y(t) + 4, ROMAN[t], { 'font-size': 10.5, 'font-family': SERIF, opacity: t <= T + 0.02 ? 1 : 0.35 })); }
      // Under the letters the lines draw together towards one older species.
      for (const [c, v] of Object.entries(BASE)) { o.push(seg([X(v), Y(0) + 20], [X(v + (1010 - v) * 0.2), Y(0) + 46], { 'stroke-width': 0.9, 'stroke-dasharray': '4 3', opacity: faint(c) }), text(X(v), Y(0) + 16, c, { 'font-family': SERIF, 'font-weight': 700, 'font-size': 14, 'text-anchor': 'middle', fill: tone(c), opacity: faint(c) })); }
      for (const [c, u] of Object.entries(UP)) { const to = Math.min(T, u, 10); if (to > 0) o.push(seg([X(BASE[c]), Y(0)], [X(BASE[c] - (BASE[c] - (c === 'E' ? 979 : c === 'F' ? 1058 : BASE[c])) * (to / 10)), Y(to)], { 'stroke-width': 1.1, 'stroke-dasharray': '1.5 2.6', opacity: faint(c) })); }
      // Of each form a fan of young, all a little different; of the fan one line or two go on.
      const all = { ...BASE, ...NODES }; const parents = new Set(Object.keys(NODES).map(parent));
      for (const n of parents) { const t = level(n); if (T <= t) continue; const g = Math.min(1, T - t); const roll = dice(n.charCodeAt(0) * 131 + t * 977 + 5); for (const dx of [-15, -9, -3.5, 2.5, 8, 14]) { const w = dx + (roll() - 0.5) * 4; const h = (0.62 - Math.abs(dx) * 0.013 + (roll() - 0.5) * 0.16) * g; o.push(seg([X(all[n]), Y(t)], [X(all[n]) + w * h * 1.5, Y(t + h)], { stroke: tone(n), 'stroke-width': 0.8, 'stroke-dasharray': '1.2 2.2', opacity: 0.8 * faint(n) })); } }
      for (const [n, x] of Object.entries(NODES)) { const t = level(n) - 1; if (T <= t) continue; const g = Math.min(1, T - t); const q = parent(n); const a = [X(all[q]), Y(t)]; const b = [X(x), Y(t + 1)]; o.push(seg(a, mix(a, b, g), { stroke: tone(n), 'stroke-width': 1.7, 'stroke-dasharray': '2 2.2', opacity: faint(n) })); if (g > 0.98) o.push(small(X(x) + (n[0] === 'a' || n[0] === 'u' || n[0] === 't' || n === 'w10' || n === 's2' ? -9 : 10), Y(t + 1) - 3, `${n[0]}${sup(level(n)) || '¹'}`, { 'font-family': SERIF, 'font-style': 'italic', 'font-size': 10.5, fill: tone(n), opacity: faint(n) })); }
      if (T > 11) { const g = (T - 11) / 3; const up = { q14: 1, e14: 1, m14: 0, F14: 1, r14: 1, v14: 1 }; for (const [n, [x, y]] of [...Object.entries(LAST), ['F14', [1056, 1056]]]) { const a = [X(x), Y(11)]; const b = [X(y), Y(14)]; const c = n === 'F14' ? 'currentColor' : tone(n); const f = n === 'F14' ? (s.look === 'eight' ? 0.22 : 1) : faint(n); o.push(seg(a, mix(a, b, g), { stroke: c, 'stroke-width': 1.7, 'stroke-dasharray': '5 3', opacity: f })); if (g > 0.98) o.push(small(X(y), Y(14) - (up[n] ? 15 : 5), `${n[0]}¹⁴`, { 'font-family': SERIF, 'font-style': n[0] === 'F' ? 'normal' : 'italic', 'font-size': 10.5, fill: c, opacity: f })); } }
      const span = (list, y, q, c) => { const u = X(LAST[list[0]][1]) - 5; const v = X(LAST[list[list.length - 1]][1]) + 5; return trace([[u, y + 5], [u, y], [v, y], [v, y + 5]], { stroke: c, 'stroke-width': 1.5 }) + small(clamp((u + v) / 2, 40, 380), y - 4, q, { fill: c, 'font-size': 11 }); };
      if (T > 13.98 && s.look === 'eight') o.push(span(FAMILIES[0], 42, 'since X', HI), span(FAMILIES[1], 42, 'since V', HI), span(FAMILIES[2], 42, 'since the start', HI), ...['a10', 'a5', 'A'].map((n) => circle(X(all[n]), Y(level(n)), 6, { stroke: HI, 'stroke-width': 1.8 })));
      if (T > 13.98 && s.look === 'groups') o.push(...FAMILIES.map((f) => span(f, 42, '', tone(f[0]))), span(['a14', 'm14'], 28, 'one order, from A', HI), span(['n14', 'z14'], 28, 'another, from I', WATER));
      if (s.look === 'rock') o.push(...FOUND.filter((n) => level(n) < T).map((n) => circle(X(all[n]), Y(level(n)), 5.5, { stroke: GOLD, 'stroke-width': 2.2, fill: '#fff', 'fill-opacity': 0.6 })));
      return o;
    },
    say(p, s) {
      if (s.look === 'rock' && p.k) return p.k === 14 ? 'Each line is a layer of rock; only the top one lives. The seven finds he names, ringed, would join three families into one.' : `Each line is a layer of rock. Only line ${ROMAN[p.k]} is alive; all that lies below is dead and buried.`;
      if (s.look === 'eight' && p.k === 14) return 'The three at the left parted last and are most alike. The three at the right parted from them at the very beginning.';
      if (s.look === 'groups' && p.k === 14) return 'Small groups stand inside large ones. The nearer the common parent, the closer the kin.';
      if (!p.k) return 'Eleven species of one large genus, A to L. The further apart they stand, the more they differ.';
      const same = p.same.length ? `${said1(p.same)} ${p.same.length > 1 ? 'live' : 'lives'} on unchanged` : 'none has stayed as it was';
      return `After ${p.k},000 generations: ${p.a} ${p.a > 1 ? 'forms' : 'form'} from A, ${p.i} from I, and ${same}.`;
    },
    table: ['What', 'How many'], rows: (p) => [['Generations', `${grouped(p.k * 1000)}`], ['Forms from A', p.a], ['Forms from I', p.i], ['Unchanged', p.same.length ? p.same.join(', ') : 'none'], ['All that live', p.a + p.i + p.same.length]],
    summary: ['Eleven species, A to L, stand along the lowest line at unequal distances. From A and from I dotted lines rise and branch, line by line, each line standing for a thousand generations; most of the young of each fan come to nothing. The other nine rise straight and most of them stop. At the tenth line three forms descend from A and two from I; at the fourteenth there are eight and six, and F has not changed. The same drawing can be read as layers of rock, with the living on the top line only, or as groups inside groups.', 'Once especies, de la A a la L, están sobre la línea más baja a distancias desiguales. De la A y de la I suben líneas de puntos que se ramifican, línea por línea; cada línea vale mil generaciones y casi todas las crías de cada abanico se pierden. Las otras nueve suben derechas y casi todas se detienen. En la décima línea hay tres formas que vienen de A y dos que vienen de I; en la decimocuarta son ocho y seis, y F no ha cambiado. El mismo dibujo puede leerse como capas de roca, con los vivos sólo en la línea de arriba, o como grupos dentro de grupos.'],
    plates: [['fourteen-thousand', {}, 'Fourteen thousand generations: eight species from A, six from I, and F unchanged.', 'Catorce mil generaciones: ocho especies de A, seis de I, y F sin cambio.'], ['the-start', { step: 0 }, 'Eleven species of one genus, A to L.', 'Once especies de un género, de la A a la L.'], ['a-thousand', { step: 1 }, 'After a thousand generations: a¹ and m¹ from A, z¹ from I.', 'Tras mil generaciones: a¹ y m¹ de A, z¹ de I.'], ['five-thousand', { step: 5 }, 'After five thousand generations.', 'Tras cinco mil generaciones.'], ['ten-thousand', { step: 10 }, 'After ten thousand generations: three forms from A, two from I.', 'Tras diez mil generaciones: tres formas de A y dos de I.'], ['eight-from-a', { look: 'eight' }, 'The eight species that come from A, and how long ago each group parted.', 'Las ocho especies que vienen de A, y desde cuándo se separó cada grupo.'], ['as-strata', { look: 'rock' }, 'The same diagram read as layers of rock. The ringed finds link the three families of A.', 'El mismo diagrama leído como capas de roca. Los hallazgos marcados unen las tres familias de A.'], ['as-families', { look: 'groups' }, 'The same diagram read as groups inside groups.', 'El mismo diagrama leído como grupos dentro de grupos.']],
  });

  // ---- The channel. The same shape as `acceptFigureChannel` in the figure kit, in plain JavaScript. ----

  function acceptFigureChannel(scope, handlers) {
    const listener = (event) => {
      const { data, source, ports } = event;
      if (source !== scope.parent || ports.length !== 1) return;
      if (data?.type !== 'nauta-press:figure-channel' || data.protocol !== 1) return;
      scope.removeEventListener('message', listener);
      const port = ports[0];
      const send = (method, params) => port.postMessage({ jsonrpc: '2.0', method, params });
      const channel = {
        resize: (params) => send('host:resize', params),
        stateChanged: (params) => send('figure:stateChanged', params),
        captureReady: (params) => send('figure:captureReady', params),
        navigateRef: (params) => send('host:navigateRef', params),
      };
      port.onmessage = ({ data: message }) => {
        if (message?.jsonrpc !== '2.0') return;
        if (message.method === 'figure:init') handlers.onInit(message.params, channel);
        else if (message.method === 'figure:setState') handlers.onSetState(message.params, channel);
      };
    };
    scope.addEventListener('message', listener);
  }

  // ---- What every figure of these editions shares: controls, steps, motion and the report to the page. ----

  const root = document.documentElement;
  const drawing = document.getElementById('drawing');
  const controls = document.getElementById('controls');
  // What the figure says of its state, in the reader's language. A plate serves every language, so it carries letters and no words.
  const said = document.createElement('p');
  said.id = 'said';
  if (FIGURE.says) drawing.after(said);
  const state = { ...FIGURE.defaults };
  let lang = root.lang in FIGURE.text ? root.lang : Object.keys(FIGURE.text)[0];
  let t = FIGURE.text[lang];
  let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let capturing = false;
  let channel = null;
  let playing = 0;
  let frame = 0;
  const widgets = [];

  const top = (key) => (FIGURE.max?.[key] ? FIGURE.max[key](state) : Infinity);
  function settle() {
    for (const key of Object.keys(FIGURE.max ?? {})) state[key] = Math.min(state[key], top(key));
  }

  function draw(seen = state, phase = 1) {
    drawing.innerHTML = FIGURE.draw(seen, t, phase, FIGURE.from);
    drawing.setAttribute('aria-label', FIGURE.say(state, t));
    if (FIGURE.says) said.textContent = FIGURE.say(state, t);
  }

  function show() {
    draw();
    for (const w of widgets) w();
    if (FIGURE.fits) fit();
  }

  /** For a figure whose controls come and go: it asks the page for the height that its content takes. */
  function fit() {
    if (!channel) return;
    const [w, h] = FIGURE.size;
    drawing.style.maxHeight = `${Math.round(h * 1.3)}px`;
    delete root.dataset.tight;
    const parts = [...drawing.parentElement.children].filter((e) => e !== drawing);
    const tall = Math.ceil(Math.min((drawing.clientWidth * h) / w, h * 1.3) + parts.reduce((sum, e) => sum + e.offsetHeight, 0) + 8);
    if (Math.abs(tall - innerHeight) > 4) channel.resize({ heightPx: tall });
    // A page gives a figure its least height, except in a guide on a small screen: there the drawing and its steps come first.
    if (innerHeight < FIGURE.minHeightPx) root.dataset.tight = '';
  }

  function report(announce) {
    channel?.stateChanged({
      params: { ...state },
      tableRows: FIGURE.rows(state, t),
      ...(announce ? { liveAnnouncement: FIGURE.say(state, t) } : {}),
    });
  }

  /** Moves to a new state: at once, or drawing what lies between when the reader has not asked for stillness. */
  function go(changes, announce = true) {
    const before = { ...state };
    Object.assign(state, changes);
    settle();
    cancelAnimationFrame(frame);
    const glide = (FIGURE.glide ?? []).filter((k) => typeof state[k] === 'number' && before[k] !== state[k]);
    if (still || capturing || glide.length === 0) show();
    else {
      for (const w of widgets) w();
      const start = performance.now();
      const long = FIGURE.glideMs ?? 700;
      const tick = (now) => {
        // The first frame can carry a time from just before the start: a motion never goes back beyond where it began.
        const p = Math.min(1, Math.max(0, now - start) / long);
        const e = 1 - (1 - p) ** 3;
        const seen = { ...state };
        for (const k of glide) seen[k] = before[k] + (state[k] - before[k]) * e;
        draw(p < 1 ? seen : state, p);
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    report(announce);
  }

  function stop() {
    clearInterval(playing);
    playing = 0;
  }

  const el = (name, props = {}, ...inside) => {
    const e = Object.assign(document.createElement(name), props);
    e.append(...inside);
    return e;
  };

  const MAKE = {
    range(c) {
      const words = el('span');
      const input = el('input', { type: 'range', min: String(c.min), step: String(c.step ?? 1) });
      input.oninput = () => { stop(); cancelAnimationFrame(frame); state[c.key] = Number(input.value); settle(); show(); report(false); };
      input.onchange = () => report(true);
      widgets.push(() => {
        input.max = String(Math.min(c.max ?? Infinity, top(c.key)));
        input.value = String(state[c.key]);
        words.textContent = c.label(t, state);
        input.setAttribute('aria-valuetext', c.value ? c.value(t, state) : String(state[c.key]));
      });
      return el('label', { className: 'range' }, words, input);
    },
    select(c) {
      const words = el('span');
      const input = el('select');
      input.onchange = () => { stop(); go({ [c.key]: input.value, ...(typeof c.also === 'function' ? c.also(input.value) : c.also ?? {}) }); };
      widgets.push(() => {
        const list = c.options(t);
        if (input.options.length !== list.length || input.options[0].textContent !== list[0][1]) input.replaceChildren(...list.map(([value, label]) => el('option', { value }, label)));
        input.value = String(state[c.key]);
        words.textContent = c.label(t);
      });
      return el('label', {}, words, input);
    },
    check(c) {
      const words = el('span');
      const input = el('input', { type: 'checkbox' });
      input.onchange = () => { stop(); go({ [c.key]: input.checked }); };
      widgets.push(() => { input.checked = state[c.key]; words.textContent = c.label(t); });
      return el('label', {}, input, words);
    },
    steps(c) {
      const back = el('button', { type: 'button' });
      const next = el('button', { type: 'button' });
      const run = el('button', { type: 'button' });
      const count = el('span', { className: 'count' });
      const last = () => Math.min(c.max ?? Infinity, top(c.key));
      back.onclick = () => { stop(); if (state[c.key] > 0) go({ [c.key]: Math.ceil(state[c.key]) - 1 }); };
      next.onclick = () => { stop(); go({ [c.key]: state[c.key] >= last() ? 0 : Math.floor(state[c.key]) + 1 }); };
      run.onclick = () => {
        if (playing) { stop(); show(); report(true); return; }
        const forward = () => {
          if (state[c.key] >= last()) { stop(); show(); report(true); return; }
          go({ [c.key]: Math.floor(state[c.key]) + 1 }, false);
        };
        if (state[c.key] >= last()) go({ [c.key]: 0 }, false);
        playing = setInterval(forward, c.everyMs ?? 1100);
        forward();
      };
      widgets.push(() => {
        back.textContent = c.words(t).back;
        next.textContent = state[c.key] >= last() ? c.words(t).again : c.words(t).next;
        run.textContent = playing ? c.words(t).stop : c.words(t).run;
        back.setAttribute('aria-disabled', String(state[c.key] <= 0));
        run.hidden = still;
        count.textContent = c.words(t).count(state[c.key], last());
      });
      return el('div', { className: 'steps' }, back, next, run, count);
    },
    list(c) {
      const box = el('ol', { className: 'list' });
      widgets.push(() => {
        const items = c.items(t, state);
        while (box.children.length > items.length) box.lastChild.remove();
        items.forEach((item, i) => {
          if (!box.children[i]) {
            const b = el('button', { type: 'button' });
            b.onclick = () => { stop(); const to = c.to(state, i); if (to) go(to); };
            box.append(el('li', {}, b));
          }
          const b = box.children[i].firstChild;
          b.textContent = item.words;
          b.setAttribute('aria-pressed', String(item.taken));
        });
      });
      return box;
    },
    note(c) {
      const words = el('p', { className: 'note' });
      widgets.push(() => { words.textContent = c.when && !c.when(state) ? '' : c.text(t, state); });
      return words;
    },
    act(c) {
      const b = el('button', { type: 'button' });
      b.onclick = () => { stop(); const to = c.to(state); if (to) go(to); };
      widgets.push(() => { b.textContent = c.label(t, state); b.setAttribute('aria-disabled', String(!c.to(state))); });
      return b;
    },
    goto(c) {
      const b = el('button', { type: 'button' });
      b.onclick = () => { const to = c.to(state); if (to) channel?.navigateRef({ targetNodeId: to }); };
      widgets.push(() => { b.hidden = !channel || !c.to(state); b.textContent = c.label(t, state); });
      return b;
    },
  };

  function write() {
    document.title = t.title;
    root.lang = lang;
  }

  controls.append(...FIGURE.controls.map((c) => {
    const made = MAKE[c.type](c);
    if (c.when) widgets.push(() => { made.hidden = !c.when(state); });
    return made;
  }));
  FIGURE.wire?.({ drawing, state, go, stop, show, report: () => report(true), still: () => still });
  write();
  show();

  acceptFigureChannel(window, {
    onInit(params, opened) {
      channel = opened;
      if (params.locale in FIGURE.text) lang = params.locale;
      t = FIGURE.text[lang];
      capturing = params.mode === 'capture';
      still = still || params.reducedMotion === true;
      root.dataset.theme = params.theme;
      Object.assign(state, params.initialParams);
      settle();
      write();
      show();
      if (FIGURE.fits) { fit(); addEventListener('resize', fit); }
      else channel.resize({ heightPx: document.querySelector('main').scrollHeight });
      report(false);
    },
    onSetState(params) {
      stop();
      go(params.params, !capturing);
      if (capturing && params.stepId) channel.captureReady({ plateId: params.stepId, svgMarkup: new XMLSerializer().serializeToString(drawing) });
    },
  });

})();
