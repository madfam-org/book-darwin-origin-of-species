// Two chains of living beings, each checked by the one before it.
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

  const cat = (x, y, k = 1) => path(`M ${at(x - 9 * k)} ${at(y + 6 * k)} C ${at(x - 10 * k)} ${at(y - 3 * k)} ${at(x - 3 * k)} ${at(y - 5 * k)} ${at(x + 2 * k)} ${at(y - 4 * k)} L ${at(x + 3 * k)} ${at(y - 10 * k)} L ${at(x + 6 * k)} ${at(y - 7.5 * k)} L ${at(x + 9 * k)} ${at(y - 10 * k)} L ${at(x + 10 * k)} ${at(y - 4 * k)} C ${at(x + 10.5 * k)} ${at(y - 1 * k)} ${at(x + 8 * k)} ${at(y)} ${at(x + 7 * k)} ${at(y + 1 * k)} L ${at(x + 7 * k)} ${at(y + 6 * k)} Z M ${at(x - 9 * k)} ${at(y + 5 * k)} C ${at(x - 15 * k)} ${at(y + 4 * k)} ${at(x - 14 * k)} ${at(y - 3 * k)} ${at(x - 12 * k)} ${at(y - 6 * k)}`, { fill: 'currentColor', 'stroke-width': 1.8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  const mouse = (x, y) => path(`M ${at(x - 6)} ${at(y + 3)} C ${at(x - 6)} ${at(y - 4)} ${at(x + 2)} ${at(y - 5)} ${at(x + 7)} ${at(y + 3)} Z M ${at(x - 6)} ${at(y + 2)} C ${at(x - 10)} ${at(y + 3)} ${at(x - 9)} ${at(y - 2)} ${at(x - 12)} ${at(y - 1)}`, { fill: ROCK, stroke: ROCK, 'stroke-width': 1.1 }) + circle(x + 2.4, y - 3, 1.7, { fill: ROCK, stroke: 'none' });
  const nest = (x, y, whole) => (whole ? path(`M ${at(x - 8)} ${at(y + 5)} A 8 9 0 0 1 ${at(x + 8)} ${at(y + 5)} Z`, { fill: GOLD, stroke: 'none' }) + [2, -1.5].map((d) => seg([x - (d > 0 ? 7.6 : 5.6), y + d - 0.5], [x + (d > 0 ? 7.6 : 5.6), y + d - 0.5], { stroke: '#4a3b12', 'stroke-width': 1.7 })).join('') : path(`M ${at(x - 8)} ${at(y + 5)} L ${at(x - 6)} ${at(y)} L ${at(x - 3)} ${at(y + 3)} L ${at(x)} ${at(y - 1)} L ${at(x + 4)} ${at(y + 3)} L ${at(x + 8)} ${at(y + 5)} Z`, { 'stroke-width': 0.9, opacity: 0.5 }));
  const clover = (x, y, on) => seg([x, y + 8], [x, y], { stroke: LEAF, 'stroke-width': 1.4, opacity: on ? 1 : 0.35 }) + [-1, 1].map((d) => tag('ellipse', { cx: at(x + d * 3.4), cy: at(y + 5.5), rx: 3.2, ry: 1.7, fill: LEAF, opacity: on ? 1 : 0.35 })).join('') + (on ? circle(x, y - 2, 4.4, { fill: '#b8447a', stroke: 'none' }) : '');
  const bird = (x, y) => path(`M ${at(x - 8)} ${at(y - 2)} Q ${at(x - 4)} ${at(y - 7)} ${at(x)} ${at(y)} Q ${at(x + 4)} ${at(y - 7)} ${at(x + 8)} ${at(y - 2)}`, { 'stroke-width': 2, 'stroke-linecap': 'round' });
  const fly = (x, y) => tag('ellipse', { cx: at(x), cy: at(y), rx: 1.6, ry: 3, fill: 'currentColor' }) + [-1, 1].map((d) => tag('ellipse', { cx: at(x + d * 3), cy: at(y - 1), rx: 2.6, ry: 1.3, fill: 'none', stroke: 'currentColor', 'stroke-width': 0.8 })).join('');
  const cow = (x, y) => path(`M ${at(x - 9)} ${at(y + 7)} V ${at(y - 3)} Q ${at(x - 9)} ${at(y - 6)} ${at(x - 5)} ${at(y - 6)} H ${at(x + 4)} L ${at(x + 7)} ${at(y - 9)} L ${at(x + 12)} ${at(y - 4)} L ${at(x + 10)} ${at(y - 2)} L ${at(x + 7)} ${at(y - 2)} V ${at(y + 7)} H ${at(x + 4.6)} V ${at(y + 2)} H ${at(x - 6)} V ${at(y + 7)} Z`, { fill: ROCK, stroke: 'none' });
  const grass = (x, y, on) => [-4, -1.5, 1.5, 4].map((d) => seg([x + d * 0.5, y + 8], [x + d * 1.6, y + (on ? 0 : -8)], { stroke: LEAF, 'stroke-width': 1.5, opacity: on ? 0.55 : 1 })).join('');
  const FIGURE = FIG({
    about: 'Two chains of living beings, each checked by the one before it.',
    size: [372, 244], title: 'What hangs on what',
    selects: [{ key: 'where', values: ['england', 'paraguay'], at: 'england', label: 'Where', names: ['A village in England', 'Paraguay'] }],
    sliders: [{ key: 'cats', min: 0, max: 8, at: 4, label: 'Cats', when: (s) => s.where === 'england' }, { key: 'birds', min: 0, max: 8, at: 1, label: 'Birds that eat insects', when: (s) => s.where === 'paraguay' }],
    place(s) { const e = s.where === 'england'; const first = Math.round(e ? s.cats : s.birds); const second = e ? 16 - first * 2 : 24 - first * 3; const third = e ? clamp(Math.round(18 - second * 1.55), 0, 18) : clamp(Math.round((first - 2) * 1.6), 0, 10); const fourth = e ? Math.round(third * 1.1) : 20; return { e, first, second, third, fourth }; },
    claims: (p, s) => { const q = { ...s, [p.e ? 'cats' : 'birds']: Math.min(8, p.first + 1) }; const m = FIGURE.spec.place(q); return [['more of the first, no more of the second', m.second <= p.second ? 1 : 0, 1], ['and no fewer of the third', m.third >= p.third ? 1 : 0, 1], ['with four cats more than two thirds of the nests are lost', !p.e || p.first !== 4 || (18 - p.third) / 18 >= 2 / 3 ? 1 : 0, 1]]; },
    draw(p) {
      const o = []; const X = (i, n, room = 250) => 108 + (i + 0.5) * Math.min(22, room / n); const rows = [36, 92, 148, 204];
      const names = p.e ? [['cats'], ['field-mice'], ['nests of', 'humble-bees'], ['red clover']] : [['birds that', 'eat insects'], ['flies'], ['wild cattle', 'and horses'], ['the grass']];
      rows.forEach((y, i) => { o.push(box(8, y - 24, 356, 46, { rx: 6, fill: 'currentColor', 'fill-opacity': 0.045, stroke: 'none' })); names[i].forEach((q, j) => o.push(small(52, y + 4 + (j - (names[i].length - 1) / 2) * 14, q, { 'font-size': 12.5 }))); if (i < 3) o.push(arrow([52, y + 22], [52, y + 36], { stroke: HI, 'stroke-width': 1.6 })); });
      const put = (n, y, f) => { for (let i = 0; i < n; i += 1) o.push(f(i, y)); };
      if (p.e) { put(p.first, rows[0], (i, y) => cat(X(i, 8, 250) + 6 + i * 8, y + 1)); put(p.second, rows[1], (i, y) => mouse(X(i, 16), y)); put(18, rows[2], (i, y) => nest(X(i, 9, 250) + 4 - (i > 8 ? 198 : 0) + (i % 9) * 5, y + (i > 8 ? 11 : -9), i < p.third)); put(20, rows[3], (i, y) => clover(X(i, 10, 250) - (i > 9 ? 220 : 0) + (i % 10) * 3.4, y + (i > 9 ? 9 : -10), i < p.fourth)); } else { put(p.first, rows[0], (i, y) => bird(X(i, 8) + i * 8 + 4, y)); put(p.second, rows[1], (i, y) => fly(X(i, 12) - (i > 11 ? 252 : 0), y + (i > 11 ? 9 : -9))); put(p.third, rows[2], (i, y) => cow(X(i, 10) + i * 2.6, y)); put(20, rows[3], (i, y) => grass(X(i, 20) - 1, y, i < p.third * 2)); }
      return o;
    },
    say: (p) => (p.e ? `${p.first} ${p.first === 1 ? 'cat leaves' : 'cats leave'} ${p.second} mice; the mice leave ${p.third} nests of 18. Only humble-bees can feed from red clover, and so it ${p.third > 9 ? 'spreads' : p.third > 2 ? 'is scarce' : 'almost goes'}.` : p.third ? `${p.first} birds keep down the flies, and calves and foals live. Cattle run wild, and the grass is cropped.` : 'Few birds, many flies. They lay their eggs in the newborn calves and foals, and no cattle run wild.'),
    table: ['Row', 'In the drawing'], rows: (p) => (p.e ? [['Cats', p.first], ['Field-mice', p.second], ['Nests left, of 18', p.third], ['Heads of red clover', p.fourth]] : [['Birds that eat insects', p.first], ['Flies', p.second], ['Wild cattle and horses', p.third], ['The grass', p.third ? 'cropped' : 'tall']]),
    summary: ['Four rows, each acting on the row under it. In England cats eat mice, mice destroy the nests of humble-bees, and only humble-bees reach the honey of red clover: with more cats there is more clover. In Paraguay birds eat a fly that kills newborn calves and foals: with more birds cattle would run wild and the grass would change. The directions are Darwin’s; the numbers only show more and less, except that at four cats more than two thirds of the nests are lost, as Mr. Newman believed.', 'Cuatro filas; cada una actúa sobre la que tiene debajo. En Inglaterra los gatos comen ratones, los ratones destruyen los nidos de los abejorros y sólo los abejorros alcanzan la miel del trébol rojo: con más gatos hay más trébol. En Paraguay las aves comen una mosca que mata a los becerros y potros recién nacidos: con más aves el ganado se haría cimarrón y el pasto cambiaría. Las direcciones son de Darwin; los números sólo muestran más y menos, salvo que con cuatro gatos se pierden más de dos tercios de los nidos, como creía el señor Newman.'],
    plates: [['four-cats', {}, 'Cats, mice, humble-bees and red clover.', 'Gatos, ratones, abejorros y trébol rojo.'], ['fewer-cats', { cats: 2 }, 'With two cats: many mice, few nests, little clover.', 'Con dos gatos: muchos ratones, pocos nidos, poco trébol.'], ['more-cats', { cats: 8 }, 'With eight cats the nests are safe and the clover spreads.', 'Con ocho gatos los nidos están a salvo y el trébol se extiende.'], ['paraguay', { where: 'paraguay', birds: 6 }, 'Paraguay, if there were more birds that eat insects.', 'Paraguay, si hubiera más aves que comen insectos.']],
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
