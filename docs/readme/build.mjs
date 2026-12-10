// Génère les visuels du README : node docs/readme/build.mjs
import fs from 'node:fs';
import { C, EMBED, EASE, svg, text, splitTitle, monoLabel, icon, measure, wrap, anim } from './lib.mjs';

const OUT = new URL('./', import.meta.url);
const W = 1000;
const TILE = 320;
const R = 16;

const THEMES = {
  dark: { bg: C.black, fg: C.cream, muted: C.mutedDark, soft: C.panel, line: C.lineDark },
  chat: { bg: C.ink2, fg: C.cream, muted: C.mutedDark, soft: C.panel, line: C.line },
  accent: { bg: C.accent, fg: C.black, muted: 'rgba(30,31,34,.72)', soft: 'rgba(30,31,34,.12)', line: 'rgba(30,31,34,.18)' },
};

const write = (name, content) => {
  fs.writeFileSync(new URL(name, OUT), content);
  console.log(`${name.padEnd(24)} ${(content.length / 1024).toFixed(1)} Ko`);
};

const card = (w, h, fill) => `<rect width="${w}" height="${h}" rx="${R}" fill="${fill}"/>`;

// Embed Discord : bande de couleur à gauche, comme dans le client.
let clipId = 0;
function embed(x, y, w, h, color, fill, inner = '') {
  const id = `e${++clipId}`;
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/><rect x="${x}" y="${y}" width="4" height="${h}" fill="${color}"/></g>${inner}`;
}

const mention = (label, x, y, size = 13) => {
  const w = measure(label, 's5', size) + 10;
  return { w, svg: `<rect x="${x}" y="${y - size - 2}" width="${w.toFixed(1)}" height="${size + 8}" rx="4" fill="rgba(217,119,87,.2)"/>${text(label, { x: x + 5, y, size, cls: 's5', fill: C.accent })}` };
};

const botAvatar = (cx, cy, r) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.accent}"/>${icon('chat', { x: cx - r * 0.55, y: cy - r * 0.52, size: r * 1.1, color: C.black, width: 2.2 })}`;

const typingDots = (x, y, fill, delay, dur) =>
  `<g class="sc" style="opacity:0;animation:typing ${dur}s linear ${delay}s 1">${[0, 1, 2].map(i =>
    `<circle cx="${x + i * 9}" cy="${y}" r="3" fill="${fill}" style="animation:pulse .9s ease-in-out ${(i * 0.15).toFixed(2)}s infinite"/>`).join('')}</g>`;

const TYPING_CSS = '@keyframes typing{0%{opacity:0}2%,98%{opacity:1}100%{opacity:0}}';

// ---------- Bannière : Claude Code écrit dans un salon Discord ----------

function hero() {
  const h = 480;
  const t = splitTitle(['Claude Code', 'vous écrit', 'sur Discord.'], { x: 40, y: 172, size: 56, lh: 62, fill: C.cream, highlight: new Set(['Discord']), delay: 0.2 });

  const routes = ['POST /send', 'POST /ask', 'GET /health'];
  let rx = 40;
  const pills = routes.map((r, i) => {
    const w = measure(r, 'm5', 12, 0.04) + 28;
    const g = `<g style="${anim('rise', 0.7, t.end + 0.25 + i * 0.07)}"><rect x="${rx}" y="398" width="${w.toFixed(1)}" height="32" rx="16" stroke="${C.lineDark}"/>${text(r, { x: (rx + 14).toFixed(1), y: 418.5, size: 12, cls: 'm5', fill: C.cream, tracking: 0.04 })}</g>`;
    rx += w + 10;
    return g;
  }).join('');

  const px = 500, py = 84, pw = 460, ph = 356;
  const name = 'Claude Messager';
  const nameW = measure(name, 's5', 15);
  const at = mention('@vous', 568, 272);
  const panel = `<g style="${anim('fade', 0.8, 0.25)}"><rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="${R}" fill="${C.ink2}"/>
${text('#', { x: 524, y: 118, size: 16, cls: 'm5', fill: C.mutedDark })}${text('claude-code', { x: 542, y: 118, size: 14, cls: 's5', fill: C.cream })}
<circle cx="${px + pw - 92}" cy="113" r="4" fill="${EMBED.success}" style="animation:pulse 2s ease-in-out infinite"/>${text('EN LIGNE', { x: px + pw - 24, y: 117.5, size: 11, cls: 'm5', fill: C.mutedDark, anchor: 'end', tracking: 0.08 })}
<path d="M${px} 136.5h${pw}" stroke="${C.lineDark}"/></g>
<g style="${anim('rise', 0.8, 0.7)}">${botAvatar(540, 174, 18)}
${text(name, { x: 568, y: 170, size: 15, cls: 's5', fill: C.cream })}
<rect x="${(576 + nameW).toFixed(1)}" y="158" width="32" height="16" rx="4" fill="${C.accent}"/>${text('BOT', { x: (592 + nameW).toFixed(1), y: 170, size: 10, cls: 'm5', fill: C.black, anchor: 'middle' })}
${text('aujourd’hui à 18:42', { x: (618 + nameW).toFixed(1), y: 170, size: 12, fill: C.mutedDark })}</g>
<g style="${anim('rise', 0.8, 0.85)}">${embed(568, 184, 372, 62, EMBED.success, C.panel,
    text('Tâche terminée', { x: 586, y: 208, size: 15, cls: 's5', fill: C.cream })
    + text('README refait, 12 visuels générés et poussés.', { x: 586, y: 230, size: 13, fill: C.mutedDark }))}</g>
<g style="${anim('rise', 0.8, 1.6)}">${at.svg}</g>
<g style="${anim('rise', 0.8, 1.7)}">${embed(568, 284, 372, 62, EMBED.warning, C.panel,
    text('Question', { x: 586, y: 308, size: 15, cls: 's5', fill: C.cream })
    + text('On déploie la version 2 maintenant ?', { x: 586, y: 330, size: 13, fill: C.mutedDark }))}</g>
${typingDots(572, 386, C.mutedDark, 2.3, 0.9)}
<g style="${anim('rise', 0.7, 3.2)}"><circle cx="540" cy="384" r="18" fill="${C.cream}"/>${text('V', { x: 540, y: 389.5, size: 15, cls: 's5', fill: C.black, anchor: 'middle' })}
${text('Vous', { x: 568, y: 380, size: 15, cls: 's5', fill: C.cream })}${text('Oui, vas-y.', { x: 568, y: 402, size: 14, fill: C.cream })}</g>`;

  const body = `${card(W, h, C.black)}
${monoLabel('claude-messager', { x: 40, y: 52, fill: C.cream, delay: 0.05 })}
${monoLabel('Claude Code → Discord', { x: 960, y: 52, fill: C.accent, anchor: 'end', delay: 0.1 })}
${t.svg}
${text('Une notification quand la tâche est finie,', { x: 40, y: 340, size: 18, fill: C.mutedDark, style: anim('rise', 0.8, t.end) })}
${text('une question qui attend votre réponse.', { x: 40, y: 366, size: 18, fill: C.mutedDark, style: anim('rise', 0.8, t.end + 0.06) })}
${pills}
${panel}`;
  write('hero.svg', svg(W, h, body, { css: TYPING_CSS, title: 'Claude Messager : Claude Code vous écrit sur Discord, une notification quand la tâche est finie, une question qui attend votre réponse' }));
}

// ---------- Schéma : Claude Code, serveur, salon Discord ----------

function flow() {
  const h = 430, cy = 214, r = 58;
  const nodes = [
    { x: 150, name: 'Claude Code', sub: 'appelle l’API avec node', fill: C.accent, ic: 'terminal', color: C.black },
    { x: 500, name: 'Claude Messager', sub: 'Express et discord.js', fill: C.ink3, ic: 'server', color: C.cream },
    { x: 850, name: 'Salon Discord', sub: 'le bot poste, vous répondez', fill: C.cream, ic: 'chat', color: C.black },
  ];
  const span = nodes[1].x - nodes[0].x - 2 * r - 28;
  const labels = [['POST /ask', '{"status":"replied"}'], ['EMBED + MENTION', 'VOTRE RÉPONSE']];
  let lanes = '';
  for (let seg = 0; seg < 2; seg++) {
    const x1 = nodes[seg].x + r + 14;
    const mid = x1 + span / 2;
    const d0 = 0.9 + seg * 0.2;
    lanes += `<g style="${anim('fade', 0.8, d0)}">
<path d="M${x1} ${cy - 16}h${span}" stroke="${C.ink3}" stroke-width="2" stroke-dasharray="1 9" stroke-linecap="round"/>
<path d="M${x1} ${cy + 16}h${span}" stroke="${C.ink3}" stroke-width="2" stroke-dasharray="1 9" stroke-linecap="round"/>
${text(labels[seg][0], { x: mid, y: cy - 34, size: 11, cls: 'm5', fill: C.mutedDark, anchor: 'middle', tracking: 0.04 })}
${text(labels[seg][1], { x: mid, y: cy + 46, size: 11, cls: 'm5', fill: C.mutedDark, anchor: 'middle', tracking: 0.04 })}</g>`;
    for (let k = 0; k < 3; k++) {
      const delay = -(k * 0.8 + seg * 0.4);
      lanes += `<rect x="${x1 - 5}" y="${cy - 21}" width="10" height="10" rx="3" fill="${C.accent}" style="animation:right 2.4s linear ${delay.toFixed(2)}s infinite"/>`;
      lanes += `<rect x="${x1 - 5}" y="${cy + 11}" width="10" height="10" rx="3" fill="${C.cream}" style="animation:left 2.4s linear ${(delay - 1.2).toFixed(2)}s infinite"/>`;
    }
  }
  const boxes = nodes.map((n, i) => `<g class="fb" style="transform-origin:center;${anim('pop', 0.7, 0.2 + i * 0.12)}"><circle cx="${n.x}" cy="${cy}" r="${r}" fill="${n.fill}"/>${icon(n.ic, { x: n.x - 20, y: cy - 20, size: 40, color: n.color })}</g>
${text(n.name, { x: n.x, y: cy + r + 46, size: 22, cls: 's5', fill: C.cream, anchor: 'middle', tracking: -0.03, style: anim('rise', 0.8, 0.4 + i * 0.12) })}
${text(n.sub, { x: n.x, y: cy + r + 72, size: 15, fill: C.mutedDark, anchor: 'middle', style: anim('rise', 0.8, 0.5 + i * 0.12) })}`).join('');
  const head = splitTitle(['Le trajet d’une question'], { x: 40, y: 70, size: 30, lh: 30, fill: C.cream });
  const body = `${card(W, h, C.black)}
${head.svg}
${monoLabel('5 min d’attente par défaut', { x: 960, y: 66, fill: C.accent, anchor: 'end', delay: 0.4 })}
${lanes}${boxes}
<path d="M40 374.5h920" stroke="${C.lineDark}" style="${anim('fade', 0.8, 1.2)}"/>
${text('La requête HTTP reste ouverte jusqu’à votre réponse, ou jusqu’au délai maximal.', { x: W / 2, y: 404, size: 15, fill: C.mutedDark, anchor: 'middle', style: anim('fade', 0.8, 1.3) })}`;
  const css = `@keyframes right{from{transform:translateX(0);opacity:0}12%{opacity:1}88%{opacity:1}to{transform:translateX(${span}px);opacity:0}}
@keyframes left{from{transform:translateX(${span}px);opacity:0}12%{opacity:1}88%{opacity:1}to{transform:translateX(0);opacity:0}}`;
  write('flow.svg', svg(W, h, body, { css, title: 'Claude Code envoie POST /ask au serveur, le bot poste la question dans le salon Discord, votre réponse revient au terminal en JSON' }));
}

// ---------- Tuiles de fonctionnalités ----------

const MINI = {
  send: t => `${text('POST /send', { x: 24, y: 44, size: 12, cls: 'm5', fill: t.muted, tracking: 0.04, style: anim('fade', 0.6, 0.1) })}
${text('{"status":"sent"}', { x: 296, y: 44, size: 12, cls: 'm5', fill: C.accent, anchor: 'end', style: anim('fade', 0.6, 1.1) })}
<g style="${anim('rise', 0.8, 0.3)}">${embed(24, 60, 272, 96, EMBED.success, t.soft,
    text('Déploiement terminé', { x: 42, y: 86, size: 15, cls: 's5', fill: t.fg })
    + `<rect x="42" y="100" width="210" height="7" rx="3.5" fill="${C.ink3}"/><rect x="42" y="114" width="150" height="7" rx="3.5" fill="${C.ink3}"/>`
    + text('aujourd’hui à 18:42', { x: 42, y: 142, size: 11, fill: t.muted }))}</g>`,

  ask: t => `<g style="${anim('rise', 0.8, 0.2)}">${embed(24, 30, 236, 64, EMBED.warning, t.soft,
    text('Question', { x: 42, y: 54, size: 14, cls: 's5', fill: t.fg }) + text('On garde Redis ?', { x: 42, y: 76, size: 13, fill: t.muted }))}</g>
<g class="sc" style="opacity:0;animation:typing .8s linear .8s 1"><rect x="236" y="108" width="60" height="40" rx="20" fill="${C.black}"/>${[0, 1, 2].map(i => `<circle cx="${254 + i * 12}" cy="128" r="3.2" fill="${C.cream}" style="animation:pulse .9s ease-in-out ${(i * 0.15).toFixed(2)}s infinite"/>`).join('')}</g>
<g style="${anim('rise', 0.7, 1.6)}"><rect x="150" y="108" width="146" height="40" rx="20" fill="${C.black}"/>${text('Non, Postgres.', { x: 223, y: 133, size: 14, fill: C.cream, anchor: 'middle' })}</g>
${text('"status": "replied"', { x: 24, y: 176, size: 12, cls: 'm5', fill: t.muted, style: anim('fade', 0.6, 2) })}`,

  colors: () => Object.entries(EMBED).sort((a, b) => ['info', 'success', 'warning', 'error'].indexOf(a[0]) - ['info', 'success', 'warning', 'error'].indexOf(b[0]))
    .map(([name, hex], i) => {
      const x = 24 + i * 70;
      return `<g class="fb" style="transform-origin:center;${anim('pop', 0.6, 0.2 + i * 0.07)}"><rect x="${x}" y="34" width="62" height="118" rx="16" fill="${C.black}"/><circle cx="${x + 31}" cy="72" r="17" fill="${hex}"/>${text(name.toUpperCase(), { x: x + 31, y: 118, size: 9.5, cls: 'm5', fill: C.cream, anchor: 'middle' })}${text(hex.toUpperCase(), { x: x + 31, y: 136, size: 8.5, cls: 'm4', fill: C.mutedDark, anchor: 'middle' })}</g>`;
    }).join(''),

  ping: t => {
    const at = mention('@vous', 62, 74, 14);
    return `<g style="${anim('rise', 0.8, 0.2)}">${botAvatar(38, 66, 15)}${at.svg}${text('tâche terminée', { x: (70 + at.w).toFixed(1), y: 74, size: 14, fill: t.fg })}</g>
<g class="fb" style="transform-origin:50% 10%;animation:ring 3s ease-in-out 1.2s infinite">${icon('bell', { x: 268, y: 28, size: 22, color: C.accent })}</g>
<g style="${anim('rise', 0.8, 0.45)}"><rect x="24" y="108" width="272" height="52" rx="26" fill="${t.soft}"/>${text('"ping": true', { x: 46, y: 139, size: 14, cls: 'm5', fill: t.fg })}
<rect x="236" y="120" width="44" height="28" rx="14" fill="${C.ink3}"/><rect x="236" y="120" width="44" height="28" rx="14" fill="${EMBED.success}" style="animation:fade .3s ${EASE} 1s backwards"/>
<circle cx="250" cy="134" r="10" fill="${C.cream}" style="transform:translateX(16px);animation:knob .45s ${EASE} .9s backwards"/></g>`;
  },

  fields: t => {
    const cols = [['Projet', 'messager'], ['Branche', 'main'], ['Durée', '4 min']];
    return `<g style="${anim('rise', 0.8, 0.2)}">${embed(24, 28, 272, 140, EMBED.info, t.soft, text('Build terminé', { x: 42, y: 54, size: 14, cls: 's5', fill: t.fg }))}</g>
${cols.map(([n, v], i) => `<g style="${anim('rise', 0.7, 0.45 + i * 0.08)}">${text(n, { x: 42 + i * 84, y: 84, size: 12, cls: 's5', fill: t.fg })}${text(v, { x: 42 + i * 84, y: 102, size: 12, fill: t.muted })}</g>`).join('')}
<g style="${anim('rise', 0.7, 0.75)}">${text('Note', { x: 42, y: 132, size: 12, cls: 's5', fill: t.fg })}${text('Rien à signaler.', { x: 42, y: 150, size: 12, fill: t.muted })}</g>`;
  },

  secret: t => `<g style="${anim('rise', 0.8, 0.2)}"><rect x="24" y="34" width="272" height="52" rx="16" fill="${C.black}"/>${icon('lock', { x: 40, y: 48, size: 22, color: C.accent })}
${text('x-api-secret: ••••••', { x: 72, y: 65, size: 12, cls: 'm5', fill: C.cream })}${text('200', { x: 278, y: 65, size: 13, cls: 'm5', fill: EMBED.success, anchor: 'end' })}</g>
<g style="${anim('rise', 0.8, 0.4)}"><rect x="24" y="96" width="272" height="52" rx="16" fill="${C.black}"/>
${text('sans en-tête', { x: 40, y: 127, size: 12, cls: 'm5', fill: C.mutedDark })}${text('401', { x: 278, y: 127, size: 13, cls: 'm5', fill: EMBED.error, anchor: 'end' })}</g>
${text('GET /health reste libre', { x: 24, y: 176, size: 12, cls: 'm5', fill: t.muted, style: anim('fade', 0.6, 0.8) })}`,
};

const FEATURES = [
  { slug: 'send', title: 'Notifier', sub: 'Un embed dans le salon, sans attendre', theme: 'dark' },
  { slug: 'ask', title: 'Poser une question', sub: 'La requête attend votre réponse', theme: 'chat' },
  { slug: 'colors', title: 'Quatre couleurs', sub: 'info, success, warning, error', theme: 'accent' },
  { slug: 'ping', title: 'Mention à la demande', sub: 'Une notification sur le téléphone', theme: 'dark' },
  { slug: 'fields', title: 'Champs en plus', sub: 'Des paires nom et valeur dans l’embed', theme: 'chat' },
  { slug: 'secret', title: 'Protégé par un secret', sub: 'En-tête x-api-secret, sinon 401', theme: 'accent' },
];

const FEATURE_CSS = `${TYPING_CSS}
@keyframes knob{from{transform:translateX(0)}}
@keyframes ring{0%,24%,100%{transform:rotate(0)}4%{transform:rotate(14deg)}8%{transform:rotate(-12deg)}12%{transform:rotate(9deg)}16%{transform:rotate(-6deg)}20%{transform:rotate(3deg)}}`;

function feature(f) {
  const t = THEMES[f.theme], h = 280, pad = 24;
  const lines = wrap(f.title, 's5', 26, TILE - pad * 2);
  const head = splitTitle(lines, { x: pad, y: 228 - (lines.length - 1) * 28, size: 26, lh: 28, fill: t.fg, delay: 0.35, hlFill: C.black, hlText: C.accent });
  if (measure(f.sub, 's4', 15) > TILE - pad * 2) throw new Error(`Sous-titre trop long : ${f.sub}`);
  const body = `${card(TILE, h, t.bg)}${MINI[f.slug](t)}${head.svg}${text(f.sub, { x: pad, y: 258, size: 15, fill: t.muted, style: anim('rise', 0.7, head.end) })}`;
  write(`feature-${f.slug}.svg`, svg(TILE, h, body, { css: FEATURE_CSS, title: `${f.title} : ${f.sub}` }));
}

// ---------- Chiffres ----------

function stat(file, value, label, theme) {
  const t = THEMES[theme], h = 170;
  const body = `${card(TILE, h, t.bg)}${text(String(value), { x: 24, y: 102, size: 66, cls: 's5', fill: t.fg, tracking: -0.04, style: anim('rise', 0.9, 0.2) })}${text(label, { x: 26, y: 138, size: 15, fill: t.muted, style: anim('rise', 0.8, 0.35) })}`;
  write(file, svg(TILE, h, body, { title: `${value} ${label}` }));
}

// ---------- Stack ----------

function stack() {
  const pkg = JSON.parse(fs.readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
  const major = name => pkg.dependencies[name].replace(/^\D*/, '').split('.')[0];
  const nodeTag = fs.readFileSync(new URL('../../Dockerfile', import.meta.url), 'utf8').match(/FROM node:(\d+)/)[1];
  const pad = 40;
  const cols = [
    ['serveur', [`Node.js ${nodeTag}`, `Express ${major('express')}`, `discord.js ${major('discord.js')}`, `dotenv ${major('dotenv')}`]],
    ['côté Discord', ['Bot et embeds', 'Mentions', 'Intent Message Content', 'Collecteur de messages']],
    ['livraison', ['Docker', `node:${nodeTag} slim`, 'npm ci', 'Fichier .env']],
  ];
  const colW = (W - pad * 2) / cols.length;
  const h = 128 + 4 * 50 + 22;
  const head = splitTitle(['La stack'], { x: pad, y: 66, size: 30, lh: 30, fill: C.cream });
  let k = 0;
  const grid = cols.map(([label, items], ci) => {
    const x = pad + ci * colW;
    return monoLabel(label, { x, y: 112, fill: C.mutedDark, delay: 0.2 + ci * 0.06 })
      + items.map((it, ri) => {
        const w = measure(it, 's5', 15) + 36;
        return `<g style="${anim('rise', 0.7, 0.3 + (k++) * 0.04)}"><rect x="${x}" y="${128 + ri * 50}" width="${w.toFixed(1)}" height="40" rx="20" fill="${C.ink3}"/>${text(it, { x: x + 18, y: 153.5 + ri * 50, size: 15, cls: 's5', fill: C.cream })}</g>`;
      }).join('');
  }).join('');
  write('stack.svg', svg(W, h, `${card(W, h, C.black)}${head.svg}${grid}`, { title: `Stack : ${cols.flatMap(c => c[1]).join(', ')}` }));
}

hero();
flow();
FEATURES.forEach(feature);
const serverLines = fs.readFileSync(new URL('../../server.js', import.meta.url), 'utf8').trimEnd().split('\n').length;
stat('stat-routes.svg', 3, 'routes HTTP, et c’est tout', 'accent');
stat('stat-timeout.svg', '5 min', 'd’attente par défaut sur /ask', 'dark');
stat('stat-lines.svg', serverLines, 'lignes dans server.js', 'dark');
stack();
