// render.js — every pixel of The Coral Post's frame: title screen with
// scene cards, the twin dive panels, HUD, markers and the victory card.
// Pure drawing: main.js owns the state, this file only reads it.

import { TAU, rr, disc, ellipse, bubble, rng } from './art.js';
import { SCENES, PANEL_W, PANEL_H } from './scenes.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANEL_Y = 132;
export const PANEL_X = [36, 684];

const FONT = '"Avenir Next", "Segoe UI", system-ui, sans-serif';
const INK = '#eaf7ff';
const DIM = 'rgba(190,228,248,0.78)';
const GOLD = '#ffd34d';

export function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function text(g, str, x, y, size, color = INK, align = 'left', weight = 600) {
  g.font = `${weight} ${size}px ${FONT}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(str, x, y);
}

function panelPath(g, x, y) {
  rr(g, x, y, PANEL_W, PANEL_H, 22);
}

// Deep-sea backdrop behind everything, with drifting bubbles.
function backdrop(g, t) {
  const grad = g.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#0d4a73');
  grad.addColorStop(0.55, '#083557');
  grad.addColorStop(1, '#041e33');
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  const r = rng(7);
  for (let i = 0; i < 34; i++) {
    const x = r() * VIEW_W;
    const y = (r() * VIEW_H - t * (6 + r() * 10)) % VIEW_H;
    bubble(g, x, (y + VIEW_H) % VIEW_H, 2 + r() * 6, 0.28);
  }
  // soft vignette
  const vig = g.createRadialGradient(640, 400, 380, 640, 400, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,10,24,0.5)');
  g.fillStyle = vig;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
}

// ------------------------------------------------------------- buttons
export function footerButtons(state) {
  const y = 700, h = 52;
  return [
    { id: 'hint', x: 36, y, w: 196, h, label: `Hint  (${state.hintsLeft} left)`, key: 'H' },
    { id: 'pause', x: 248, y, w: 150, h, label: state.paused ? 'Resume' : 'Pause', key: 'P' },
    { id: 'restart', x: 414, y, w: 150, h, label: 'Restart', key: 'R' },
    { id: 'menu', x: 716, y, w: 150, h, label: 'All dives', key: 'M' },
    { id: 'sound', x: 882, y, w: 150, h, label: state.muted ? 'Sound off' : 'Sound on', key: 'S' },
    { id: 'next', x: 1048, y, w: 196, h, label: 'Next dive  ›', key: 'N' },
  ];
}

export function titleCards() {
  return SCENES.map((scene, i) => ({
    id: `scene-${i}`, sceneIdx: i,
    x: 46 + i * 302, y: 268, w: 284, h: 392,
  }));
}

export function winButtons(state) {
  const last = state.sceneIdx >= SCENES.length - 1;
  return [
    { id: 'win-next', x: 440, y: 560, w: 190, h: 56, label: last ? 'Back to dives' : 'Next dive  ›' },
    { id: 'win-replay', x: 650, y: 560, w: 190, h: 56, label: 'Dive again' },
  ];
}

function drawButton(g, b, opts = {}) {
  const { primary = false, disabled = false, hover = false } = opts;
  rr(g, b.x, b.y, b.w, b.h, 16);
  const grad = g.createLinearGradient(0, b.y, 0, b.y + b.h);
  if (primary) {
    grad.addColorStop(0, '#ffcf5c'); grad.addColorStop(1, '#f59e2e');
  } else {
    grad.addColorStop(0, hover ? 'rgba(70,150,200,0.95)' : 'rgba(28,92,138,0.92)');
    grad.addColorStop(1, hover ? 'rgba(40,116,168,0.95)' : 'rgba(16,64,102,0.92)');
  }
  g.fillStyle = grad;
  g.globalAlpha = disabled ? 0.45 : 1;
  g.fill();
  g.strokeStyle = primary ? 'rgba(255,240,200,0.9)' : 'rgba(150,220,255,0.45)';
  g.lineWidth = 1.6;
  g.stroke();
  text(g, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 20,
    primary ? '#4a2c05' : INK, 'center', 700);
  if (b.key) {
    text(g, b.key, b.x + b.w - 16, b.y + 15, 12, primary ? 'rgba(74,44,5,0.6)' : DIM, 'center', 700);
  }
  g.globalAlpha = 1;
}

// --------------------------------------------------------------- title
function drawTitle(g, state, t) {
  backdrop(g, t);
  text(g, 'THE CORAL POST', 640, 92, 76, '#ffffff', 'center', 800);
  text(g, 'a spot-the-difference dive in four deliveries', 640, 152, 25, '#aee3ff', 'center', 500);
  text(g, 'Two pictures of the same reef — but the postman changed a few things. Find every difference!',
    640, 196, 19, DIM, 'center', 500);
  // little pearl divider
  for (let i = -2; i <= 2; i++) {
    disc(g, 640 + i * 34, 232, i === 0 ? 6 : 4, i === 0 ? GOLD : 'rgba(190,228,248,0.7)');
  }
  for (const card of titleCards()) {
    const scene = SCENES[card.sceneIdx];
    const hover = state.hover === card.id;
    const lift = hover ? -6 : 0;
    g.save();
    g.translate(0, lift);
    rr(g, card.x, card.y, card.w, card.h, 20);
    g.fillStyle = 'rgba(8,48,80,0.92)';
    g.fill();
    g.strokeStyle = hover ? scene.accent : 'rgba(150,220,255,0.35)';
    g.lineWidth = hover ? 3 : 1.6;
    g.stroke();
    // live miniature of the scene itself
    g.save();
    rr(g, card.x + 14, card.y + 14, card.w - 28, 246, 14);
    g.clip();
    g.translate(card.x + 14, card.y + 14);
    g.scale((card.w - 28) / PANEL_W, 246 / PANEL_H);
    scene.paint(g, new Set(), t);
    g.restore();
    rr(g, card.x + 14, card.y + 14, card.w - 28, 246, 14);
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1.4; g.stroke();
    text(g, `${card.sceneIdx + 1}. ${scene.name}`, card.x + card.w / 2, card.y + 292, 25, '#ffffff', 'center', 750);
    text(g, scene.sub, card.x + card.w / 2, card.y + 322, 15.5, DIM, 'center', 500);
    text(g, `${scene.diffs.length} differences · par ${fmtTime(scene.par)}`,
      card.x + card.w / 2, card.y + 350, 16, scene.accent, 'center', 700);
    const best = state.best[scene.id];
    if (best) {
      for (let i = 0; i < 3; i++) {
        drawStar(g, card.x + card.w / 2 - 30 + i * 30, card.y + 376, 11,
          i < best.stars ? GOLD : 'rgba(160,200,225,0.35)');
      }
    } else {
      text(g, 'not dived yet', card.x + card.w / 2, card.y + 376, 14, 'rgba(160,200,225,0.6)', 'center', 500);
    }
    g.restore();
  }
  text(g, 'Click a dive, or press 1–4 · differences hide in either picture · misclicks cost 30 points and 3 seconds',
    640, 726, 17, DIM, 'center', 500);
  text(g, 'Keyboard: arrows / WASD move the pearl cursor · Space marks · H hint · P pause',
    640, 756, 17, DIM, 'center', 500);
}

export function drawStar(g, x, y, r, fill) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.46;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

// ---------------------------------------------------------------- play
function drawHeader(g, state) {
  const scene = SCENES[state.sceneIdx];
  const total = scene.diffs.length;
  const left = total - state.found.size;
  text(g, scene.name, 38, 44, 34, '#ffffff', 'left', 800);
  text(g, `Dive ${state.sceneIdx + 1} of ${SCENES.length} · ${scene.sub}`, 38, 80, 16.5, DIM, 'left', 500);
  // the big remaining counter, centre stage
  rr(g, 508, 16, 264, 96, 20);
  g.fillStyle = 'rgba(6,40,68,0.85)';
  g.fill();
  g.strokeStyle = 'rgba(150,220,255,0.4)';
  g.lineWidth = 1.6;
  g.stroke();
  text(g, String(left), 600, 58, 58, left === 0 ? '#8dffb0' : GOLD, 'center', 800);
  text(g, left === 1 ? 'difference' : 'differences', 676, 46, 17, DIM, 'left', 600);
  text(g, 'left to find', 676, 70, 17, DIM, 'left', 600);
  // progress pips
  for (let i = 0; i < total; i++) {
    const x = 640 - (total - 1) * 13 + i * 26;
    disc(g, x, 98, 7, i < state.found.size ? '#8dffb0' : 'rgba(160,205,235,0.35)');
    if (i < state.found.size) {
      g.beginPath();
      g.moveTo(x - 3.4, 98); g.lineTo(x - 1, 101); g.lineTo(x + 3.8, 94.6);
      g.strokeStyle = '#0a4a2a'; g.lineWidth = 2; g.lineCap = 'round'; g.stroke();
    }
  }
  // timer + score, right side
  text(g, fmtTime(state.elapsed), 1242, 42, 36, '#ffffff', 'right', 800);
  text(g, `par ${fmtTime(scene.par)}`, 1242, 74, 15, DIM, 'right', 500);
  text(g, `${state.score} pts`, 1046, 42, 30, GOLD, 'right', 800);
  const streakTxt = state.streak >= 2 ? `streak ×${state.streak}` : 'find them all';
  text(g, streakTxt, 1046, 74, 15, state.streak >= 2 ? '#ffb37d' : DIM, 'right', 600);
  if (state.penaltyFlash > 0) {
    text(g, '+3s', 1242, 100, 16, '#ff8f8f', 'right', 700);
  }
}

function drawMarker(g, x, y, r, t, fresh) {
  const pulse = fresh ? 1 + Math.sin(t * 10) * 0.07 : 1;
  g.beginPath(); g.arc(x, y, r * pulse, 0, TAU);
  g.strokeStyle = 'rgba(255,211,77,0.95)';
  g.lineWidth = 4.5;
  g.stroke();
  g.beginPath(); g.arc(x, y, (r + 5) * pulse, 0, TAU);
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.lineWidth = 2;
  g.stroke();
  // check badge at the ring's shoulder
  const bx = x + r * 0.72, by = y - r * 0.72;
  disc(g, bx, by, 13, '#2ecc71');
  g.beginPath(); g.arc(bx, by, 13, 0, TAU);
  g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.stroke();
  g.beginPath();
  g.moveTo(bx - 5.5, by + 0.5); g.lineTo(bx - 1.5, by + 4.5); g.lineTo(bx + 6, by - 4.5);
  g.strokeStyle = '#ffffff'; g.lineWidth = 3.2; g.lineCap = 'round'; g.lineJoin = 'round';
  g.stroke();
}

function drawPanels(g, state, t) {
  const scene = SCENES[state.sceneIdx];
  const all = new Set(scene.diffs.map((d) => d.id));
  const shakeX = state.shake > 0 ? Math.sin(t * 70) * 5 * state.shake : 0;
  PANEL_X.forEach((px, side) => {
    g.save();
    g.translate(shakeX, 0);
    // frame shadow + border
    rr(g, px - 3, PANEL_Y - 3, PANEL_W + 6, PANEL_H + 6, 24);
    g.fillStyle = 'rgba(2,20,38,0.65)';
    g.fill();
    g.save();
    panelPath(g, px, PANEL_Y);
    g.clip();
    g.translate(px, PANEL_Y);
    scene.paint(g, side === 0 ? new Set() : all, t);
    // found markers on both pictures
    for (const d of scene.diffs) {
      if (!state.found.has(d.id)) continue;
      drawMarker(g, d.x, d.y, Math.max(26, d.r * 0.82), t, state.recentId === d.id);
    }
    // hint sonar ring
    if (state.hintId && state.hintUntil > state.now) {
      const d = scene.diffs.find((x) => x.id === state.hintId);
      if (d) {
        const k = 1 - (state.hintUntil - state.now) / 2600;
        const ringR = 18 + (k % 0.5) * 2 * 46;
        g.beginPath(); g.arc(d.x, d.y, ringR, 0, TAU);
        g.strokeStyle = `rgba(125,255,203,${0.9 - (k % 0.5) * 1.4})`;
        g.lineWidth = 4;
        g.stroke();
        g.beginPath(); g.arc(d.x, d.y, 12 + Math.sin(t * 8) * 3, 0, TAU);
        g.strokeStyle = '#7dffcb'; g.lineWidth = 3; g.stroke();
      }
    }
    // misclick ripple
    if (state.missMark && state.now - state.missMark.at < 650 && state.missMark.side === side) {
      const k = (state.now - state.missMark.at) / 650;
      g.beginPath(); g.arc(state.missMark.x, state.missMark.y, 8 + k * 30, 0, TAU);
      g.strokeStyle = `rgba(255,120,120,${1 - k})`;
      g.lineWidth = 4;
      g.stroke();
      const m = 9;
      g.beginPath();
      g.moveTo(state.missMark.x - m, state.missMark.y - m);
      g.lineTo(state.missMark.x + m, state.missMark.y + m);
      g.moveTo(state.missMark.x + m, state.missMark.y - m);
      g.lineTo(state.missMark.x - m, state.missMark.y + m);
      g.strokeStyle = `rgba(255,120,120,${1 - k})`;
      g.lineWidth = 4; g.lineCap = 'round';
      g.stroke();
    }
    // pearl keyboard cursor, mirrored on both panels
    if (state.cursor.show && !state.paused && state.screen === 'play') {
      const { x, y } = state.cursor;
      g.beginPath(); g.arc(x, y, 21 + Math.sin(t * 4) * 2, 0, TAU);
      g.strokeStyle = 'rgba(255,255,255,0.9)';
      g.lineWidth = 2.6;
      g.setLineDash([7, 6]);
      g.stroke();
      g.setLineDash([]);
      disc(g, x, y, 5, '#fff6e3');
      disc(g, x - 1.6, y - 1.6, 1.8, '#ffffff');
    }
    g.restore();
    panelPath(g, px, PANEL_Y);
    g.strokeStyle = 'rgba(170,228,255,0.55)';
    g.lineWidth = 2.4;
    g.stroke();
    // side label
    const label = side === 0 ? 'THE REEF' : 'THE REEF, AFTER THE POSTMAN';
    rr(g, px + 16, PANEL_Y + 14, side === 0 ? 108 : 262, 32, 16);
    g.fillStyle = 'rgba(4,32,54,0.72)';
    g.fill();
    text(g, label, px + 16 + (side === 0 ? 54 : 131), PANEL_Y + 31, 14.5, '#cfeeff', 'center', 700);
    g.restore();
  });
  // centre badge between the panels
  disc(g, 640, PANEL_Y + PANEL_H / 2, 34, '#0a4a73');
  g.beginPath(); g.arc(640, PANEL_Y + PANEL_H / 2, 34, 0, TAU);
  g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke();
  text(g, 'VS', 640, PANEL_Y + PANEL_H / 2 + 1, 24, GOLD, 'center', 800);
}

function drawFooter(g, state) {
  // message line
  const kindColor = { good: '#8dffb0', bad: '#ff9d9d', info: '#cfeeff' }[state.messageKind] || '#cfeeff';
  text(g, state.message, 640, 684, 19, kindColor, 'center', 600);
  for (const b of footerButtons(state)) {
    drawButton(g, b, {
      primary: b.id === 'next',
      disabled: (b.id === 'hint' && state.hintsLeft <= 0) ||
        (b.id === 'next' && state.sceneIdx >= SCENES.length - 1),
      hover: state.hover === b.id,
    });
  }
  text(g, 'click either picture · arrows + Space work too', 640, 772, 14.5, DIM, 'center', 500);
}

function drawParticles(g, state) {
  for (const p of state.particles) {
    const k = 1 - (state.now - p.at) / p.life;
    if (k <= 0) continue;
    if (p.kind === 'bubble') {
      bubble(g, p.x, p.y, p.r, 0.85 * k);
    } else {
      disc(g, p.x, p.y, p.r * k + 0.6, p.color);
    }
  }
  for (const f of state.floats) {
    const k = (state.now - f.at) / 1100;
    if (k >= 1) continue;
    g.globalAlpha = 1 - k * k;
    text(g, f.str, f.x, f.y - k * 54, 26, f.color, 'center', 800);
    g.globalAlpha = 1;
  }
}

// ----------------------------------------------------------------- win
function drawWin(g, state, t) {
  const scene = SCENES[state.sceneIdx];
  g.fillStyle = 'rgba(3,22,40,0.66)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  rr(g, 360, 128, 560, 500, 26);
  const grad = g.createLinearGradient(0, 128, 0, 628);
  grad.addColorStop(0, '#0e527e');
  grad.addColorStop(1, '#07304e');
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = GOLD;
  g.lineWidth = 2.6;
  g.stroke();
  text(g, 'DELIVERY COMPLETE!', 640, 188, 40, '#ffffff', 'center', 800);
  text(g, `${scene.name} — every difference found`, 640, 230, 19, '#aee3ff', 'center', 600);
  // stars pop in one by one
  for (let i = 0; i < 3; i++) {
    const born = state.winAt + 350 + i * 320;
    const k = Math.min(1, Math.max(0, (state.now - born) / 260));
    const r = 40 * (k === 0 ? 0 : 0.6 + 0.4 * k + Math.sin(k * Math.PI) * 0.25);
    if (r > 0) {
      drawStar(g, 640 - 104 + i * 104, 312, r,
        i < state.winStars ? GOLD : 'rgba(160,200,225,0.3)');
    }
  }
  const rows = [
    ['Time', `${fmtTime(state.elapsed)}  (par ${fmtTime(scene.par)})`],
    ['Score', `${state.score} pts`],
    ['Misclicks', String(state.misclicks)],
    ['Hints used', String(3 - state.hintsLeft)],
    ['Best streak', `×${state.bestStreak}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 384 + i * 32;
    text(g, label, 470, y, 19, DIM, 'left', 600);
    text(g, value, 810, y, 19, '#ffffff', 'right', 750);
  });
  if (state.newBest) {
    text(g, '★ new best dive! ★', 640, 536, 18, GOLD, 'center', 700);
  }
  for (const b of winButtons(state)) {
    drawButton(g, b, { primary: b.id === 'win-next', hover: state.hover === b.id });
  }
}

function drawPause(g, state) {
  g.fillStyle = 'rgba(3,22,40,0.62)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  rr(g, 440, 290, 400, 220, 24);
  g.fillStyle = '#0a4066';
  g.fill();
  g.strokeStyle = 'rgba(150,220,255,0.5)';
  g.lineWidth = 2;
  g.stroke();
  text(g, 'PAUSED', 640, 356, 44, '#ffffff', 'center', 800);
  text(g, 'the reef holds its breath…', 640, 402, 18, DIM, 'center', 500);
  text(g, 'press P or click Resume', 640, 452, 17, '#aee3ff', 'center', 600);
  void state;
}

export function drawFrame(g, state, t) {
  if (state.screen === 'title') {
    drawTitle(g, state, t);
    drawParticles(g, state);
    return;
  }
  backdrop(g, t);
  drawHeader(g, state);
  drawPanels(g, state, t);
  drawFooter(g, state);
  drawParticles(g, state);
  if (state.screen === 'win') drawWin(g, state, t);
  else if (state.paused) drawPause(g, state);
}
