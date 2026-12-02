// Draws a terminal as one SVG, in the Dracula colours: typed commands, text, a fetch card, a panel
// with its title in the border, gradient meters and rows of logos. Everything comes in one piece
// at a time with CSS only (GitHub shows SVGs as images, so no script runs). The font is inside the
// file, because GitHub blocks outside fonts. Without motion every piece shows at once.
import { readFileSync } from 'node:fs';

const font = (w) => readFileSync(new URL(`./fonts/jbm-${w}.woff2`, import.meta.url)).toString('base64');
const F400 = font(400);
const F700 = font(700);

/** Dracula. */
export const T = {
  bg: '#282a36', bar: '#21222c', line: '#44475a', fg: '#f8f8f2', dim: '#6272a4', soft: '#bfc3d4',
  cyan: '#8be9fd', green: '#50fa7b', orange: '#ffb86c', pink: '#ff79c6', purple: '#bd93f9', red: '#ff5555', yellow: '#f1fa8c',
};
const CW = 7.8; // JetBrains Mono advance: 0.6 em at 13 px
const LH = 21;
const PAD = 18;
const BAR_H = 34;

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** A line is a string, or [text, classes] pieces. Classes: d dim, s soft, k cyan, g green, y yellow,
 * p pink, v purple, o orange, b bold, c1-c3 the projects. */
const tspans = (l) =>
  (typeof l === 'string' ? [[l]] : l).map(([t, c]) => (c ? `<tspan class="${c}">${esc(t)}</tspan>` : esc(t))).join('');

const STYLE = `
@font-face{font-family:J;font-weight:400;src:url(data:font/woff2;base64,${F400}) format('woff2')}
@font-face{font-family:J;font-weight:700;src:url(data:font/woff2;base64,${F700}) format('woff2')}
text{font-family:J,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px;fill:${T.fg};white-space:pre}
.d{fill:${T.dim}}.s{fill:${T.soft}}.k{fill:${T.cyan}}.g{fill:${T.green}}.y{fill:${T.yellow}}.p{fill:${T.pink}}.v{fill:${T.purple}}.o{fill:${T.orange}}
.b{font-weight:700}.c1{fill:#ff6a13}.c2{fill:#19b5a5}.c3{fill:#f2c46b}
.art{font-size:14px;font-weight:700;fill:url(#art)}
.tt{font-size:12px;fill:${T.dim}}
.cur{fill:${T.fg}}
.a{animation:in .01s linear both}.f{animation:in .35s ease-out both}.bl{animation:blink 1.1s steps(1) infinite}
.grow{transform-box:fill-box;transform-origin:0 50%;animation:grow .7s cubic-bezier(.2,.7,.2,1) both}
@keyframes in{from{opacity:0}to{opacity:1}}
@keyframes hide{from{opacity:1}to{opacity:0}}
@keyframes blink{50%{opacity:0}}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

/**
 * Renders items, top to bottom: {cmd}, {out, wait?}, {gap}, {fetch: {art, rows, swatches, stacked}},
 * {panel: {title, color, items}}, {meter: {label, frac, value}}, {icons: [...], size?},
 * {prompt, cursor?, note?}. An icon is {path, color, title} or {inner, title} (SVG markup).
 */
export function terminal({ cols, items, label, title }) {
  const W = cols * CW + PAD * 2;
  const keys = [];
  const defs = [];
  let y = BAR_H + 14;
  let t = 0.3;
  let n = 0;
  const at = () => `animation-delay:${t.toFixed(2)}s`;
  const text = (x, top, line, attrs = '') => `<text x="${x}" y="${top + 15}"${attrs}>${tspans(line)}</text>`;
  const fade = (inner, wait) => {
    const g = `<g class="f" style="${at()}">${inner}</g>`;
    t += wait;
    return g;
  };

  const typed = (cmd, x, width) => {
    const start = t;
    const len = [...cmd].length;
    const xs = x + 2 * CW;
    const xe = (xs + len * CW).toFixed(1);
    const ts = t + 0.3;
    const dur = Math.max(len * 0.045, 0.2);
    const k = `k${n++}`;
    keys.push(`@keyframes ${k}{from{transform:translate(${xs}px,${y}px)}to{transform:translate(${xe}px,${y}px)}}`);
    t = ts + dur + 0.25;
    return `<g class="a" style="animation-delay:${start.toFixed(2)}s">${text(x, y, [['❯', 'g b'], [` ${cmd}`]])}<g transform="translate(${xe} ${y})" style="animation:${k} ${dur.toFixed(2)}s steps(${len}) ${ts.toFixed(2)}s both"><rect class="cur" y="3" width="${CW}" height="${LH - 5}" opacity="0" style="animation:hide .01s linear ${(ts + dur + 0.15).toFixed(2)}s both"/><rect x="${CW}" width="${width}" height="${LH}" fill="${T.bg}"/></g></g>`;
  };

  const fetch = (f, x) => {
    const top = y;
    const artW = Math.max(...f.art.map((s) => [...s].length)) * 8.4;
    const artH = f.art.length * 17;
    defs.push(`<linearGradient id="art" x1="0" y1="${top}" x2="0" y2="${top + artH}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${T.pink}"/><stop offset=".5" stop-color="${T.purple}"/><stop offset="1" stop-color="${T.cyan}"/></linearGradient>`);
    let out = fade(f.art.map((s, i) => `<text x="${x}" y="${top + 14 + i * 17}" class="art">${esc(s)}</text>`).join(''), 0.3);
    const kx = f.stacked ? x : x + artW + 30;
    let ry = f.stacked ? top + artH + 16 : top;
    for (const r of f.rows) {
      out += fade(text(kx, ry, r), 0.09);
      ry += LH;
    }
    if (f.swatches) {
      out += fade(f.swatches.map((c, i) => `<rect x="${kx + i * 24}" y="${ry + 5}" width="24" height="13" fill="${c}"/>`).join(''), 0.2);
      ry += LH;
    }
    y = Math.max(ry, top + artH);
    return out;
  };

  const meter = (m, x, width) => {
    const lw = 12 * CW;
    const vw = 10 * CW;
    const tx = x + lw;
    const tw = width - lw - vw;
    if (!defs.some((d) => d.includes('id="mg"'))) {
      defs.push(`<linearGradient id="mg" x1="${tx}" x2="${tx + tw}" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${T.green}"/><stop offset=".55" stop-color="${T.yellow}"/><stop offset="1" stop-color="${T.pink}"/></linearGradient>`);
    }
    const fw = Math.max(3, m.frac * tw).toFixed(1);
    const s = `<g class="f" style="${at()}">${text(x, y, m.label)}<rect x="${tx}" y="${y + 6}" width="${tw.toFixed(1)}" height="9" rx="2" fill="${T.line}"/><rect class="grow" style="${at()}" x="${tx}" y="${y + 6}" width="${fw}" height="9" rx="2" fill="url(#mg)"/>${text(x + width, y, [[m.value, 's']], ' text-anchor="end"')}</g>`;
    t += 0.14;
    return s;
  };

  const icons = (list, x, width, size) => {
    const cell = size + 12;
    const per = Math.max(1, Math.floor((width + 12) / cell));
    let out = '';
    list.forEach((ic, i) => {
      const ix = x + (i % per) * cell;
      const iy = y + Math.floor(i / per) * cell + 2;
      const body = ic.inner ?? `<path fill="${ic.color}" d="${ic.path}"/>`;
      out += fade(`<svg x="${ix}" y="${iy}" width="${size}" height="${size}" viewBox="0 0 24 24"><title>${esc(ic.title)}</title>${body}</svg>`, 0.035);
    });
    y += Math.ceil(list.length / per) * cell + 2;
    return out;
  };

  const render = (list, x, width) => {
    let out = '';
    for (const it of list) {
      if (it.gap) {
        y += 12;
        t += 0.15;
      } else if (it.cmd !== undefined) {
        out += typed(it.cmd, x, width);
        y += LH;
      } else if (it.out) {
        out += fade(text(x, y, it.out), it.wait ?? 0.08);
        y += LH;
      } else if (it.fetch) {
        out += fetch(it.fetch, x);
      } else if (it.meter) {
        out += meter(it.meter, x, width);
        y += LH;
      } else if (it.icons) {
        out += icons(it.icons, x, width, it.size ?? 22);
      } else if (it.panel) {
        const p = it.panel;
        const top = y;
        const start = t;
        y += 18;
        const inner = render(p.items, x + 14, width - 28);
        y += 8;
        const tw = ([...p.title].length + 2) * CW;
        out += `<g class="f" style="animation-delay:${start.toFixed(2)}s"><rect x="${x + 0.5}" y="${top + 8.5}" width="${width - 1}" height="${y - top - 9}" rx="8" fill="none" stroke="${p.color}"/><rect x="${x + 12}" y="${top}" width="${tw}" height="17" fill="${T.bg}"/><text x="${x + 12 + CW}" y="${top + 13}" class="b" style="fill:${p.color}">${esc(p.title)}</text></g>${inner}`;
        y += 4;
      } else if (it.prompt) {
        const cur = it.cursor ? `<rect class="cur bl" x="${x + 2 * CW}" y="${y + 3}" width="${CW}" height="${LH - 5}"/>` : '';
        const note = it.note ? text(x + 4 * CW, y, [[it.note, 'd']]) : '';
        out += `<g class="a" style="${at()}">${text(x, y, [['❯', 'g b']])}${cur}${note}</g>`;
        y += LH;
      }
    }
    return out;
  };

  const body = render(items, PAD, W - PAD * 2);
  const H = Math.ceil(y + PAD);
  const w = W.toFixed(1);
  const bar = `<rect width="${w}" height="${BAR_H}" fill="${T.bar}"/>${[T.red, T.yellow, T.green].map((c, i) => `<circle cx="${20 + i * 18}" cy="${BAR_H / 2}" r="6" fill="${c}"/>`).join('')}<text x="${W / 2}" y="${BAR_H / 2 + 4}" text-anchor="middle" class="tt">${esc(title)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" xml:space="preserve" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>${STYLE}
${keys.join('\n')}</style>
<defs>${defs.join('')}<clipPath id="frame"><rect width="${w}" height="${H}" rx="12"/></clipPath></defs>
<g clip-path="url(#frame)"><rect width="${w}" height="${H}" fill="${T.bg}"/>${bar}${body}</g>
<rect x=".5" y=".5" width="${(W - 1).toFixed(1)}" height="${H - 1}" rx="11.5" fill="none" stroke="${T.line}"/>
</svg>
`;
}

/** A square tile with one logo on it, for a link under the terminal. */
export function tile({ title, inner }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<rect x=".5" y=".5" width="47" height="47" rx="11" fill="${T.bg}" stroke="${T.line}"/>
<svg x="12" y="12" width="24" height="24" viewBox="0 0 24 24">${inner}</svg>
</svg>
`;
}

/** A small pill with a play mark, for the link to the real terminal. */
export function button({ label, sub, bg = T.purple, fg = T.bg }) {
  const H = 48;
  const W = Math.ceil(48 + Math.max([...label].length * 9.6, [...sub].length * 6.6) + 22);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>@font-face{font-family:J;font-weight:700;src:url(data:font/woff2;base64,${F700}) format('woff2')}
text{font-family:J,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-weight:700;fill:${fg}}</style>
<rect width="${W}" height="${H}" rx="${H / 2}" fill="${bg}"/>
<circle cx="24" cy="24" r="14" fill="${fg}"/>
<path d="M20 17 L31 24 L20 31 Z" fill="${bg}"/>
<text x="48" y="22" font-size="16">${esc(label)}</text>
<text x="48" y="37" font-size="11" opacity=".75">${esc(sub)}</text>
</svg>
`;
}
