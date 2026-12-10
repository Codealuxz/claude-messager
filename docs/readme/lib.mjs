// Briques des visuels du README. DA du projet : celle de ses messages Discord
// (gris du thème sombre, couleurs d'embed de server.js) avec l'orange de Claude Code.
import fs from 'node:fs';

const FONTS_DIR = new URL('./fonts/', import.meta.url);

export const C = {
  black: '#1e1f22',
  panel: '#2b2d31',
  ink2: '#313338',
  ink3: '#404249',
  cream: '#f2f3f5',
  cream2: '#dbdee1',
  muted: '#b5bac1',
  mutedDark: '#949ba4',
  accent: '#d97757',
  line: 'rgba(242,243,245,0.08)',
  lineDark: 'rgba(242,243,245,0.1)',
};

// Couleurs d'embed envoyées par server.js (objet COLORS).
export const EMBED = { info: '#3498db', error: '#ed4245', success: '#57f287', warning: '#fee75c' };

export const EASE = 'cubic-bezier(0.22,1,0.36,1)';

const metrics = JSON.parse(fs.readFileSync(new URL('metrics.json', FONTS_DIR), 'utf8'));
const FONT_FILES = { s4: 'Geist-Regular', s5: 'Geist-Medium', m4: 'GeistMono-Regular', m5: 'GeistMono-Medium' };
const fontData = Object.fromEntries(
  Object.entries(FONT_FILES).map(([k, f]) => [k, fs.readFileSync(new URL(`${f}.woff2`, FONTS_DIR)).toString('base64')]),
);

export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function measure(str, cls = 's4', size = 16, tracking = 0) {
  const m = metrics[FONT_FILES[cls]];
  let w = 0;
  for (const ch of str) {
    if (m.adv[ch] === undefined) throw new Error(`Glyphe absent du sous-ensemble : « ${ch} » dans « ${str} »`);
    w += m.adv[ch] / m.upm * size;
  }
  return w + tracking * size * Math.max(0, [...str].length - 1);
}

export function wrap(str, cls, size, maxW) {
  const lines = [];
  let cur = '';
  for (const word of str.split(' ')) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && measure(next, cls, size) > maxW) { lines.push(cur); cur = word; } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

const FACE = { s4: ['G', 400], s5: ['G', 500], m4: ['M', 400], m5: ['M', 500] };
const fontCss = used => [...used].map(k =>
  `@font-face{font-family:'${FACE[k][0]}';font-weight:${FACE[k][1]};src:url(data:font/woff2;base64,${fontData[k]}) format('woff2')}`).join('');

const BASE_CSS = `
.s4{font-family:'G',Helvetica,Arial,sans-serif;font-weight:400}
.s5{font-family:'G',Helvetica,Arial,sans-serif;font-weight:500}
.m4{font-family:'M',ui-monospace,monospace;font-weight:400}
.m5{font-family:'M',ui-monospace,monospace;font-weight:500}
.fb{transform-box:fill-box}
@keyframes rise{from{opacity:0;transform:translateY(18px)}}
@keyframes fade{from{opacity:0}}
@keyframes pop{from{opacity:0;transform:scale(.4)}}
@keyframes wipe{from{transform:scaleX(0)}}
@keyframes vis{0%,100%{opacity:1}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.sc{display:none}}
`;

export function svg(w, h, body, { css = '', title = '' } = {}) {
  const used = new Set([...body.matchAll(/class="(s4|s5|m4|m5)\b/g)].map(m => m[1]));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" role="img"${title ? ` aria-label="${esc(title)}"` : ''}>
${title ? `<title>${esc(title)}</title>` : ''}<defs><style>${fontCss(used)}${BASE_CSS}${css}</style></defs>
${body}
</svg>
`;
}

export const anim = (name, dur, delay = 0, extra = 'both') =>
  `animation:${name} ${dur}s ${EASE} ${delay.toFixed(3)}s ${extra}`;

export function text(str, { x = 0, y = 0, cls = 's4', size = 16, fill = C.black, tracking = 0, anchor = 'start', style = '', extra = '' } = {}) {
  measure(str, cls.split(' ')[0], size);
  const ls = tracking ? ` letter-spacing="${(tracking * size).toFixed(2)}"` : '';
  const an = anchor !== 'start' ? ` text-anchor="${anchor}"` : '';
  const st = style ? ` style="${style}"` : '';
  return `<text x="${x}" y="${y}" class="${cls}" font-size="${size}" fill="${fill}"${ls}${an}${st}${extra}>${esc(str)}</text>`;
}

// Titre découpé mot par mot, apparition en cascade comme le SplitText du site.
export function splitTitle(lines, { x, y, size, lh, fill = C.black, delay = 0, step = 0.06, highlight = null, hlFill = C.accent, hlText = C.black }) {
  const tracking = -0.035;
  const space = measure(' ', 's5', size) * 0.82;
  const wordW = w => measure(w, 's5', size, tracking);
  let marks = '';
  let words = '';
  let i = 0;
  lines.forEach((line, li) => {
    let cx = x;
    const ly = y + li * lh;
    let hl = null;
    const flush = () => {
      if (!hl) return;
      marks += `<rect x="${(hl.x - 8).toFixed(1)}" y="${(ly - size * 0.8).toFixed(1)}" width="${(hl.end - hl.x + 16).toFixed(1)}" height="${(size * 1.02).toFixed(1)}" rx="${(size * 0.14).toFixed(1)}" fill="${hlFill}" class="fb" style="transform-origin:left;${anim('wipe', 0.8, hl.d + 0.3)}"/>`;
      hl = null;
    };
    for (const word of line.split(' ')) {
      const w = wordW(word);
      const d = delay + i * step;
      const isHl = highlight && highlight.has(word.replace(/[.,!?:]/g, ''));
      if (isHl) { if (!hl) hl = { x: cx, d }; hl.end = cx + w; } else flush();
      words += text(word, { x: cx.toFixed(1), y: ly, size, cls: 's5', fill: isHl ? hlText : fill, tracking, style: anim('rise', 0.9, d) });
      cx += w + space;
      i++;
    }
    flush();
  });
  return { svg: marks + words, end: delay + i * step };
}

const SCRAMBLE = '#%&@$*+=<>/|_-01';
function scrambled(str, seed) {
  let s = seed * 9301 + 49297;
  return [...str].map(ch => {
    if (ch === ' ') return ' ';
    s = (s * 9301 + 49297) % 233280;
    return SCRAMBLE[Math.floor(s / 233280 * SCRAMBLE.length)];
  }).join('');
}

// Label en Geist Mono majuscules, avec l'effet ScrambleText du site.
export function monoLabel(str, { x, y, size = 12, fill = C.black, delay = 0, anchor = 'start', tracking = 0.08 } = {}) {
  const up = str.toUpperCase();
  const frames = 4, fd = 0.07;
  let out = '';
  for (let f = 0; f < frames; f++) {
    out += text(scrambled(up, f + up.length), { x, y, size, cls: 'm5 sc', fill, anchor, tracking, extra: ' opacity="0"', style: `animation:vis ${fd}s steps(1) ${(delay + f * fd).toFixed(3)}s 1` });
  }
  return out + text(up, { x, y, size, cls: 'm5', fill, anchor, tracking, style: `animation:fade .01s linear ${(delay + frames * fd).toFixed(3)}s backwards` });
}

// Pictogramme en matrice de points, comme les cartes de projets du site.
export function dotMatrix(rows, { x, y, step = 13, r = 4, on = C.accent, off = C.ink3, delay = 0 } = {}) {
  let out = '';
  rows.forEach((row, ry) => {
    [...row].forEach((ch, rx) => {
      const cx = x + rx * step, cy = y + ry * step;
      out += ch === '#'
        ? `<rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" rx="${(r * 0.38).toFixed(1)}" fill="${on}" class="fb" style="${anim('pop', 0.45, delay + (rx + ry) * 0.03)}"/>`
        : `<circle cx="${cx}" cy="${cy}" r="${(r * 0.4).toFixed(1)}" fill="${off}"/>`;
    });
  });
  return out;
}

// Icônes tracées sur une grille de 24, trait de 2.
const ICONS = {
  terminal: '<rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M7 10l3 2.5L7 15M12.5 15H17"/>',
  server: '<rect x="3" y="3.5" width="18" height="7" rx="2"/><rect x="3" y="13.5" width="18" height="7" rx="2"/><circle class="dot" cx="7.5" cy="7" r="1.2"/><circle class="dot" cx="7.5" cy="17" r="1.2"/>',
  chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 3.5V17A2.5 2.5 0 0 1 4 14.5z"/><path d="M8.5 10.5h7"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle class="dot" cx="12" cy="15.5" r="1.4"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
};

export function icon(name, { x, y, size = 24, color = C.black, width = 2 }) {
  const body = ICONS[name].replace(/class="dot"/g, `class="dot" fill="${color}" stroke="none"`);
  return `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
}
