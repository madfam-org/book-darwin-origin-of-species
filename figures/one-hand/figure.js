// The bones of the arm and hand in man, mole, horse, porpoise and bat, one colour for each bone.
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

  /* Each fore limb from the shoulder down, drawn with one list of bones: upper arm, the two bones of the forearm, the wrist, and five fingers from the thumb.
     Lengths are parts of the whole. A finger: the way it points, from straight down towards the thumb; its bones; its breadth. */
  const LIMB = {
    man: { name: 'Man', does: 'made for grasping', upper: [0.36, 0.062], fore: [0.29, 0.042, 0.29, 0.036], bend: 4, wrist: [0.05, 0.1], fingers: [[34, [0.065, 0.045, 0.035, 0], 0.024], [10, [0.09, 0.055, 0.036, 0.026], 0.02], [0, [0.088, 0.06, 0.04, 0.028], 0.021], [-9, [0.082, 0.055, 0.037, 0.026], 0.02], [-20, [0.075, 0.044, 0.028, 0.022], 0.018]] },
    mole: { name: 'Mole', does: 'made for digging', upper: [0.26, 0.2], fore: [0.24, 0.07, 0.3, 0.08], bend: 18, wrist: [0.07, 0.24], fingers: [[36, [0.05, 0.05, 0.12, 0], 0.045], [16, [0.055, 0.05, 0.05, 0.14], 0.05], [0, [0.06, 0.05, 0.05, 0.16], 0.052], [-14, [0.055, 0.05, 0.05, 0.14], 0.05], [-32, [0.045, 0.045, 0.045, 0.1], 0.042]] },
    horse: { name: 'Horse', does: 'made for running', upper: [0.24, 0.085], fore: [0.31, 0.07, 0.13, 0.026], bend: 14, wrist: [0.05, 0.095], fingers: [[8, [0, 0, 0, 0], 0.01], [5, [0.15, 0, 0, 0], 0.012], [0, [0.22, 0.085, 0.045, 0.06], 0.055], [-5, [0.15, 0, 0, 0], 0.012], [-8, [0, 0, 0, 0], 0.01]] },
    porpoise: { name: 'Porpoise', does: 'made for swimming', upper: [0.15, 0.14], fore: [0.19, 0.12, 0.17, 0.09], bend: 6, wrist: [0.09, 0.2], fingers: [[30, [0.05, 0.03, 0, 0], 0.035], [8, [0.12, 0.1, 0.09, 0.17], 0.036], [-6, [0.11, 0.1, 0.09, 0.1], 0.036], [-22, [0.08, 0.05, 0.03, 0], 0.034], [-36, [0.05, 0.025, 0, 0], 0.032]] },
    bat: { name: 'Bat', does: 'made for flying', upper: [0.2, 0.03], fore: [0.33, 0.024, 0.12, 0.012], bend: 34, wrist: [0.03, 0.045], fingers: [[76, [0.03, 0.045, 0.02, 0], 0.012], [22, [0.29, 0.03, 0.02, 0], 0.011], [8, [0.3, 0.13, 0.12, 0.05], 0.012], [-24, [0.28, 0.1, 0.09, 0], 0.011], [-56, [0.27, 0.08, 0.07, 0], 0.011]] },
  };
  const TONE = { upper: '#c2452d', radius: '#2f7bd0', ulna: '#3d8b4f', wrist: '#8a63a8', finger: '#d9a441' };
  const blendLimb = (a, b, k) => (typeof a === 'number' ? a + (b - a) * k : Array.isArray(a) ? a.map((v, i) => blendLimb(v, b[i], k)) : Object.fromEntries(['upper', 'fore', 'bend', 'wrist', 'fingers'].map((q) => [q, blendLimb(a[q], b[q], k)])));
  /** The bones of a limb, each from one end to the other with its breadth: the shoulder at the origin, the hand downwards. */
  function bones(l) {
    const down = (from, a, d) => [from[0] - Math.sin(a * RAD) * d, from[1] + Math.cos(a * RAD) * d]; const list = []; const elbow = down([0, 0], -l.bend, l.upper[0]); list.push(['upper', [0, 0], elbow, l.upper[1]]);
    const [r, rw, u, uw] = l.fore; const side = (rw + uw) * 0.5; const wristAt = down(elbow, l.bend * 0.8, r); list.push(['ulna', add(elbow, [side * 0.62, -u * 0.06]), add(mix(elbow, wristAt, u / r), [side * 0.55, 0]), uw], ['radius', add(elbow, [-side * 0.45, 0]), add(wristAt, [-side * 0.35, 0]), rw]);
    const [h, w] = l.wrist; const a0 = l.bend * 0.3; for (let i = 0; i < 8; i += 1) { const row = i < 4 ? 0 : 1; const q = add(down(wristAt, a0, h * (0.28 + row * 0.46)), [w * (((i % 4) + 0.5) / 4 - 0.5), 0]); list.push(['wrist', add(q, [-w * 0.07, 0]), add(q, [w * 0.07, 0]), h * 0.42]); }
    const palm = down(wristAt, a0, h); l.fingers.forEach(([a, parts, fw], i) => { let q = add(palm, [w * ((i + 0.5) / 5 - 0.5), 0]); parts.forEach((d, j) => { if (d < 0.004) return; const e = down(q, a, d * 0.93); list.push(['finger', q, e, fw * (1 - j * 0.12), i, j]); q = down(q, a, d); }); }); return list;
  }
  const FIGURE = FIG({
    about: 'The bones of the arm and hand in man, mole, horse, porpoise and bat, one colour for each bone.',
    size: [372, 336], title: 'The same bones',
    selects: [{ key: 'animal', values: ['mole', 'horse', 'porpoise', 'bat'], at: 'mole', label: 'Beside the arm of a man', names: ['the mole', 'the horse', 'the porpoise', 'the bat'] }],
    sliders: [{ key: 'change', min: 0, max: 100, at: 100, label: 'Change', tell: (v) => (v < 1 ? 'the arm of a man' : v > 99 ? 'complete' : `${Math.round(v)} in 100`) }],
    place(s) { const k = s.change / 100; const l = blendLimb(LIMB.man, LIMB[s.animal], k); const list = bones(l); const whole = bones(LIMB[s.animal]); return { k, list, man: bones(LIMB.man), whole, animal: LIMB[s.animal], fingers: new Set(whole.filter((b) => b[0] === 'finger').map((b) => b[4])).size }; },
    claims: (p, s) => [['the arm of a man has 19 bones in the fingers', p.man.filter((b) => b[0] === 'finger').length, 19], ['the same kinds in the same order', [...new Set(p.whole.map((b) => b[0]))].join() === 'upper,ulna,radius,wrist,finger' ? 1 : 0, 1], ['the horse keeps one finger and two splints', s.animal === 'horse' ? p.fingers : 3, 3]],
    draw(p) {
      const o = [];
      const put = (list, c, width, height) => { const xs = list.flatMap((b) => [b[1][0], b[2][0]]); const ys = list.flatMap((b) => [b[1][1], b[2][1]]); const pad = 0.05; const [x0, x1, y0, y1] = [Math.min(...xs) - pad, Math.max(...xs) + pad, Math.min(...ys) - pad, Math.max(...ys) + pad]; const k = Math.min(width / (x1 - x0), height / (y1 - y0)); const to = ([x, y]) => [c + (x - (x0 + x1) / 2) * k, 34 + (y - y0) * k];
        for (const [kind, a, b, w] of list) { const [u, v] = [to(a), to(b)]; const d = far(u, v); const t = w * k; const n = d > 0.5 ? unit(sub(v, u)) : [0, 1]; const s = [-n[1], n[0]]; const e = Math.min(t * 0.5, d * 0.5); const waist = kind === 'wrist' ? 0.5 : d < t * 1.4 ? 0.42 : 0.3; const A = add(u, n, e * 0.3); const B = add(v, n, -e * 0.3); const m = mix(A, B, 0.5); const pt = (q, z) => add(q, s, z * t); const S = ([x, y]) => `${at(x)} ${at(y)}`;
          o.push(path(`M ${S(pt(A, 0.5))} Q ${S(pt(m, waist * 2 - 0.5 + 0.1))} ${S(pt(B, 0.46))} Q ${S(add(v, n, e * 0.35))} ${S(pt(B, -0.46))} Q ${S(pt(m, -(waist * 2 - 0.5 + 0.1)))} ${S(pt(A, -0.5))} Q ${S(add(u, n, -e * 0.35))} ${S(pt(A, 0.5))} Z`, { fill: TONE[kind], 'fill-opacity': 0.85, stroke: '#2b2622', 'stroke-width': 0.9, 'stroke-linejoin': 'round' })); } };
      o.push(seg([176, 26], [176, 296], { ...DOTS, opacity: 0.5 }), small(92, 18, 'Man', { 'font-size': 13 }), small(270, 18, p.k > 0.99 ? p.animal.name : p.k < 0.01 ? 'Man' : `between man and ${p.animal.name.toLowerCase()}`, { 'font-size': 13 })); put(p.man, 92, 130, 256); put(p.list, 270, 180, 256);
      [['upper arm', TONE.upper], ['radius', TONE.radius], ['ulna', TONE.ulna], ['wrist', TONE.wrist], ['hand and fingers', TONE.finger]].forEach(([q, c], i) => { const x = [14, 92, 152, 206, 262][i]; o.push(box(x, 314, 10, 10, { fill: c, stroke: 'none' }), small(x + 14, 323, q, { 'text-anchor': 'start', 'font-size': 11.5 })); }); return o;
    },
    say: (p) => { const q = p.animal; return p.k > 0.99 ? { Mole: 'The mole digs with it: every bone is short and broad, and the last of each finger is a claw.', Horse: 'The horse runs on one finger. Two thin splints beside it are what is left of its neighbours.', Porpoise: 'The porpoise swims with it: a short stiff paddle, with extra joints in the second and third fingers.', Bat: 'The bat flies with it: four fingers as long as the arm hold the wing open. The thumb is a hook.' }[q.name] : p.k < 0.01 ? 'Two arms of a man. Move the slider: each bone keeps its place and its neighbours, and only its form changes.' : `Each bone keeps its neighbours, and only its length and breadth change.`; },
    table: ['Bones', 'Man', 'The other'], rows: (p) => { const n = (l, k) => l.filter((b) => b[0] === k).length; return [['Upper arm', 1, 1], ['Forearm', 2, 2], ['Fingers', 5, `${p.fingers}${p.animal.name === 'Horse' ? ' (one and two splints)' : ''}`], ['Bones drawn in the hand', n(p.man, 'finger'), n(p.whole, 'finger')], ['Use', 'grasping', p.animal.does.replace('made for ', '')]]; },
    summary: ['At the left is the arm of a man from the shoulder to the finger tips; at the right that of a mole, a horse, a porpoise or a bat, drawn to the same height. Each kind of bone has its colour: one bone in the upper arm, two in the forearm, the small ones of the wrist, and the fingers. The slider changes the one into the other: lengths and breadths change, and the order never does. The drawings are simplified; the wrist is shown with eight bones in all, and of the many joints of the porpoise only some are drawn.', 'A la izquierda está el brazo de un hombre desde el hombro hasta la punta de los dedos; a la derecha el de un topo, un caballo, una marsopa o un murciélago, dibujado a la misma altura. Cada clase de hueso tiene su color: uno en el brazo, dos en el antebrazo, los pequeños de la muñeca y los dedos. El control cambia el uno en el otro: cambian los largos y los anchos, y nunca el orden. Los dibujos están simplificados; la muñeca lleva ocho huesos en todos, y de las muchas articulaciones de la marsopa sólo se dibujan algunas.'],
    plates: [['man-and-mole', {}, 'The arm of a man and the fore limb of a mole.', 'El brazo de un hombre y la pata delantera de un topo.'], ['man-and-horse', { animal: 'horse' }, 'The arm of a man and the fore leg of a horse.', 'El brazo de un hombre y la pata delantera de un caballo.'], ['man-and-porpoise', { animal: 'porpoise' }, 'The arm of a man and the paddle of a porpoise.', 'El brazo de un hombre y la aleta de una marsopa.'], ['man-and-bat', { animal: 'bat' }, 'The arm of a man and the wing of a bat.', 'El brazo de un hombre y el ala de un murciélago.'], ['half-way', { animal: 'bat', change: 50 }, 'Half-way from the arm to the wing.', 'A medio camino del brazo al ala.']],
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
