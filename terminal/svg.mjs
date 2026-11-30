// Draws a raw terminal as one SVG: panes of monospace lines, a tmux-style status bar, and typing
// done with CSS only (GitHub shows SVGs as images, so no script runs). The font is inside the
// file, because GitHub blocks outside fonts. Without motion every line shows at once.
import { readFileSync } from 'node:fs';

const FONT = readFileSync(new URL('./fonts/jbm-400.woff2', import.meta.url)).toString('base64');
const CW = 7.8; // JetBrains Mono advance: 0.6 em at 13 px
const LH = 21;
const PAD = 16;
const STATUS_H = 26;
const BG = '#0a0c11';

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** A line is a string, or [text, class] pieces. Classes: d dim, h highlight, k ok, c1-c3 projects. */
const pieces = (l) => (typeof l === 'string' ? [[l]] : l);
const tspans = (l) => pieces(l).map(([t, c]) => (c ? `<tspan class="${c}">${esc(t)}</tspan>` : esc(t))).join('');

const STYLE = `
@font-face{font-family:J;src:url(data:font/woff2;base64,${FONT}) format('woff2')}
text{font-family:J,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px;fill:#eef0f6;white-space:pre}
.d{fill:#7d859a}.h{fill:#ffd166}.k{fill:#7ee2a8}.c1{fill:#ff6a13}.c2{fill:#19b5a5}.c3{fill:#f2c46b}
.s{font-size:12px;fill:#0a0c11}
.cur{fill:#ffd166}
.a{animation:in .01s linear both}.f{animation:in .3s ease-out both}.bl{animation:blink 1.1s steps(1) infinite}
@keyframes in{from{opacity:0}to{opacity:1}}
@keyframes hide{from{opacity:1}to{opacity:0}}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

/** A big yellow pill with a play mark, for the link to the real terminal. */
export function button({ label, sub }) {
  const W = 340;
  const H = 72;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>@font-face{font-family:J;src:url(data:font/woff2;base64,${FONT}) format('woff2')}
text{font-family:J,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:#0a0c11}</style>
<rect width="${W}" height="${H}" rx="${H / 2}" fill="#ffd166"/>
<circle cx="38" cy="36" r="20" fill="#0a0c11"/>
<path d="M32 26 L48 36 L32 46 Z" fill="#ffd166"/>
<text x="72" y="34" font-size="22">${esc(label)}</text>
<text x="72" y="54" font-size="12" opacity=".7">${esc(sub)}</text>
</svg>
`;
}

/**
 * Renders panes of items: {cmd}, {out, wait?}, {gap}, {prompt, cursor?}. Each pane has `items` and
 * an optional `start` in seconds. `layout` is 'split' (side by side) or 'stack'.
 */
export function terminal({ panes, cols, layout = 'stack', status, animate = true, label }) {
  const paneW = cols * CW + PAD * 2;
  const paneH = (p) => p.items.length * LH + PAD * 2;
  const boxes = [];
  let W;
  let bodyH;
  if (layout === 'split') {
    W = paneW * panes.length + panes.length - 1;
    bodyH = Math.max(...panes.map(paneH));
    panes.forEach((_, i) => boxes.push({ x: i * (paneW + 1), y: 0, h: bodyH }));
  } else {
    W = paneW;
    let y = 0;
    for (const p of panes) {
      boxes.push({ x: 0, y, h: paneH(p) });
      y += paneH(p) + 1;
    }
    bodyH = y - 1;
  }
  const H = bodyH + (status ? STATUS_H : 0);
  const keys = [];
  const parts = [];

  panes.forEach((pane, pi) => {
    const box = boxes[pi];
    const x = box.x + PAD;
    let t = pane.start ?? 0.3;
    const body = pane.items.map((it, r) => {
      const top = box.y + PAD + r * LH;
      const y = top + 15;
      if (it.gap) {
        t += 0.2;
        return '';
      }
      if (it.cmd !== undefined) {
        const line = `<text x="${x}" y="${y}"><tspan class="h">$</tspan> ${esc(it.cmd)}</text>`;
        if (!animate) return line;
        const n = [...it.cmd].length;
        const x0 = x + 2 * CW;
        const ts = t + 0.35;
        const dur = Math.max(n * 0.055, 0.2);
        const k = `k${pi}_${r}`;
        keys.push(`@keyframes ${k}{from{transform:translate(${x0}px,${top}px)}to{transform:translate(${(x0 + n * CW).toFixed(1)}px,${top}px)}}`);
        const g = `<g class="a" style="animation-delay:${t.toFixed(2)}s">${line}<g transform="translate(${(x0 + n * CW).toFixed(1)} ${top})" style="animation:${k} ${dur.toFixed(2)}s steps(${n}) ${ts.toFixed(2)}s both"><rect class="cur" y="3" width="${CW}" height="${LH - 5}" opacity="0" style="animation:hide .01s linear ${(ts + dur + 0.2).toFixed(2)}s both"/><rect x="${CW}" width="${paneW}" height="${LH}" fill="${BG}"/></g></g>`;
        t = ts + dur + 0.3;
        return g;
      }
      if (it.prompt) {
        const cur = it.cursor ? `<rect class="cur bl" x="${x + 2 * CW}" y="${top + 3}" width="${CW}" height="${LH - 5}"/>` : '';
        const line = `<text x="${x}" y="${y}"><tspan class="h">$</tspan></text>${cur}`;
        return animate ? `<g class="a" style="animation-delay:${t.toFixed(2)}s">${line}</g>` : line;
      }
      const line = `<text x="${x}" y="${y}">${tspans(it.out)}</text>`;
      if (!animate) return line;
      const g = `<g class="f" style="animation-delay:${t.toFixed(2)}s">${line}</g>`;
      t += it.wait ?? 0.12;
      return g;
    });
    parts.push(
      `<clipPath id="p${pi}"><rect x="${box.x}" y="${box.y}" width="${paneW}" height="${box.h}"/></clipPath>`,
      `<g clip-path="url(#p${pi})">${body.join('')}</g>`,
    );
    if (pi > 0) {
      parts.push(
        layout === 'split'
          ? `<rect x="${box.x - 1}" y="0" width="1" height="${bodyH}" fill="#2b3349"/>`
          : `<rect x="0" y="${box.y - 1}" width="${W}" height="1" fill="#2b3349"/>`,
      );
    }
  });

  if (status) {
    parts.push(
      `<rect x="0" y="${bodyH}" width="${W}" height="${STATUS_H}" fill="#ffd166"/>`,
      `<text class="s" x="${PAD}" y="${bodyH + 17}">${esc(status.left)}</text>`,
      `<text class="s" x="${W - PAD}" y="${bodyH + 17}" text-anchor="end">${esc(status.right)}</text>`,
    );
  }

  const w = W.toFixed(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" xml:space="preserve" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>${STYLE}
${keys.join('\n')}</style>
<clipPath id="frame"><rect width="${w}" height="${H}" rx="10"/></clipPath>
<g clip-path="url(#frame)"><rect width="${w}" height="${H}" fill="${BG}"/>${parts.join('')}</g>
<rect x=".5" y=".5" width="${(W - 1).toFixed(1)}" height="${H - 1}" rx="9.5" fill="none" stroke="#2b3349"/>
</svg>
`;
}
