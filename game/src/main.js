// main.js — The Coral Post: game state, input and the main loop.
// A spot-the-difference dive: two pictures of the same reef, a handful
// of sneaky changes, and a postman who swears he touched nothing.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import {
  VIEW_W, VIEW_H, PANEL_X, PANEL_Y,
  drawFrame, footerButtons, titleCards, winButtons,
} from './render.js';
import { playFind, playMiss, playHint, playClick, playWin, setMuted } from './audio.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');

// Crisp rendering on retina displays while keeping 1280×800 logic units.
const DPR = Math.min(2, window.devicePixelRatio || 1);
canvas.width = VIEW_W * DPR;
canvas.height = VIEW_H * DPR;
g.setTransform(DPR, 0, 0, DPR, 0, 0);

const HINTS_PER_SCENE = 3;
const FIND_POINTS = 100;
const STREAK_BONUS = 15;
const MISS_POINTS = 30;
const MISS_SECONDS = 3;
const HINT_POINTS = 60;

function loadBest() {
  try {
    return JSON.parse(localStorage.getItem('coral-post-best') || '{}');
  } catch {
    return {};
  }
}

const state = {
  screen: 'title', // 'title' | 'play' | 'win'
  paused: false,
  sceneIdx: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  misclicks: 0,
  hintsLeft: HINTS_PER_SCENE,
  elapsed: 0,
  message: '',
  messageKind: 'info',
  hintId: null,
  hintUntil: 0,
  recentId: null,
  missMark: null,
  penaltyFlash: 0,
  shake: 0,
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2, show: false },
  particles: [],
  floats: [],
  hover: null,
  muted: false,
  best: loadBest(),
  winAt: 0,
  winStars: 0,
  newBest: false,
  now: performance.now(),
  frozen: false, // screenshot mode: clock and animation hold still
};

function scene() { return SCENES[state.sceneIdx]; }

function say(message, kind = 'info') {
  state.message = message;
  state.messageKind = kind;
}

function startScene(idx) {
  state.sceneIdx = idx;
  state.screen = 'play';
  state.paused = false;
  state.found = new Set();
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.misclicks = 0;
  state.hintsLeft = HINTS_PER_SCENE;
  state.elapsed = 0;
  state.hintId = null;
  state.recentId = null;
  state.missMark = null;
  state.particles = [];
  state.floats = [];
  state.cursor = { x: PANEL_W / 2, y: PANEL_H / 2, show: false };
  say(`${scene().diffs.length} differences hide between the two pictures. Good hunting!`);
}

function burst(px, py, colors, count = 22) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 150;
    state.particles.push({
      kind: Math.random() > 0.45 ? 'bubble' : 'spark',
      x: px, y: py,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 70,
      r: 2.5 + Math.random() * 5,
      color: colors[i % colors.length],
      at: state.now,
      life: 750 + Math.random() * 650,
    });
  }
}

function floatText(str, x, y, color) {
  state.floats.push({ str, x, y, color, at: state.now });
}

function starsFor() {
  const s = scene();
  let stars = 1;
  if (state.elapsed <= s.par * 1.6 && state.misclicks <= 6) stars = 2;
  if (state.elapsed <= s.par && state.misclicks <= 2) stars = 3;
  return stars;
}

function finishScene() {
  state.screen = 'win';
  state.winAt = state.now;
  state.winStars = starsFor();
  const timeBonus = Math.max(0, Math.round((scene().par * 1.5 - state.elapsed) * 2));
  state.score += timeBonus;
  const prev = state.best[scene().id];
  state.newBest = !prev || state.score > prev.score;
  if (state.newBest) {
    state.best[scene().id] = { score: state.score, stars: state.winStars, time: Math.round(state.elapsed) };
    try { localStorage.setItem('coral-post-best', JSON.stringify(state.best)); } catch { /* private mode */ }
  }
  playWin();
  for (let i = 0; i < 5; i++) {
    burst(340 + i * 150, 240 + (i % 2) * 90,
      ['#ffd34d', '#7dffcb', '#ff8fd0', '#aee3ff'], 18);
  }
  say('Every difference found — the mail is safe again!', 'good');
}

// The heart of the game: a click (or Space) at panel coordinates.
function markAt(x, y, side) {
  if (state.screen !== 'play' || state.paused) return;
  const s = scene();
  // nearest unfound difference whose ring contains the point
  let best = null;
  let bestDist = Infinity;
  for (const d of s.diffs) {
    if (state.found.has(d.id)) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  const px = PANEL_X[side] + x;
  const py = PANEL_Y + y;
  if (best) {
    state.found.add(best.id);
    state.recentId = best.id;
    if (state.hintId === best.id) state.hintId = null;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = FIND_POINTS + (state.streak - 1) * STREAK_BONUS;
    state.score += gained;
    playFind(state.streak - 1);
    burst(PANEL_X[0] + best.x, PANEL_Y + best.y, ['#ffd34d', '#fff3cf', '#7dffcb']);
    burst(PANEL_X[1] + best.x, PANEL_Y + best.y, ['#ffd34d', '#fff3cf', '#7dffcb']);
    floatText(`+${gained}`, px, py - 26, '#ffd34d');
    const left = s.diffs.length - state.found.size;
    if (left === 0) {
      say(`Found it — ${best.label}!`, 'good');
      setTimeout(() => { if (state.screen === 'play') finishScene(); }, 650);
    } else {
      say(`Found it — ${best.label}! ${left} to go.`, 'good');
    }
  } else {
    // clicking an already-found ring is forgiven, not punished
    const already = s.diffs.some((d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
    if (already) {
      say('That one is already in the bag.', 'info');
      return;
    }
    state.misclicks += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - MISS_POINTS);
    state.elapsed += MISS_SECONDS;
    state.penaltyFlash = 1.4;
    state.shake = 1;
    state.missMark = { x, y, side, at: state.now };
    playMiss();
    floatText(`−${MISS_POINTS}`, px, py - 22, '#ff9d9d');
    say(`Nothing changed there… −${MISS_POINTS} pts, +${MISS_SECONDS}s.`, 'bad');
  }
}

function useHint() {
  if (state.screen !== 'play' || state.paused) return;
  const remaining = scene().diffs.filter((d) => !state.found.has(d.id));
  if (remaining.length === 0) return;
  if (state.hintsLeft <= 0) {
    say('No hints left in the satchel — trust your eyes!', 'bad');
    return;
  }
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - HINT_POINTS);
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintId = pick.id;
  state.hintUntil = state.now + 2600;
  playHint();
  say(`Sonar ping… something glitters over there. (−${HINT_POINTS} pts)`, 'info');
}

function togglePause() {
  if (state.screen !== 'play') return;
  state.paused = !state.paused;
  playClick();
}

function toggleSound() {
  state.muted = !state.muted;
  setMuted(state.muted);
  if (!state.muted) playClick();
}

function nextScene() {
  if (state.sceneIdx < SCENES.length - 1) startScene(state.sceneIdx + 1);
  else state.screen = 'title';
}

function pressButton(id) {
  playClick();
  if (id.startsWith('scene-')) { startScene(Number(id.slice(6))); return; }
  switch (id) {
    case 'hint': useHint(); break;
    case 'pause': togglePause(); break;
    case 'restart': startScene(state.sceneIdx); break;
    case 'menu': state.screen = 'title'; state.paused = false; break;
    case 'sound': toggleSound(); break;
    case 'next': nextScene(); break;
    case 'win-next': nextScene(); break;
    case 'win-replay': startScene(state.sceneIdx); break;
    default: break;
  }
}

function buttonsNow() {
  if (state.screen === 'title') return titleCards();
  if (state.screen === 'win') return [...winButtons(state), ...footerButtons(state)];
  return footerButtons(state);
}

function toLogic(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = toLogic(event);
  const hit = buttonsNow().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  state.hover = hit ? hit.id : null;
  canvas.style.cursor = hit ? 'pointer' : 'crosshair';
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toLogic(event);
  const hit = buttonsNow().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) { pressButton(hit.id); return; }
  if (state.screen !== 'play' || state.paused) return;
  for (let side = 0; side < 2; side++) {
    const lx = p.x - PANEL_X[side];
    const ly = p.y - PANEL_Y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
      state.cursor.x = lx;
      state.cursor.y = ly;
      markAt(lx, ly, side);
      return;
    }
  }
});

const MOVE_KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (state.screen === 'title') {
    const n = Number(key);
    if (n >= 1 && n <= SCENES.length) startScene(n - 1);
    return;
  }
  if (key === ' ' || key === 'Enter') {
    event.preventDefault();
    if (state.screen === 'win') { nextScene(); return; }
    markAt(state.cursor.x, state.cursor.y, 0);
    return;
  }
  const move = MOVE_KEYS[key] || MOVE_KEYS[key.toLowerCase()];
  if (move && state.screen === 'play' && !state.paused) {
    event.preventDefault();
    const step = event.shiftKey ? 6 : 22;
    state.cursor.show = true;
    state.cursor.x = Math.min(PANEL_W - 8, Math.max(8, state.cursor.x + move[0] * step));
    state.cursor.y = Math.min(PANEL_H - 8, Math.max(8, state.cursor.y + move[1] * step));
    return;
  }
  switch (key.toLowerCase()) {
    case 'h': useHint(); break;
    case 'p': togglePause(); break;
    case 'r': if (state.screen !== 'title') startScene(state.sceneIdx); break;
    case 'm': state.screen = 'title'; state.paused = false; break;
    case 'n': nextScene(); break;
    case 's': toggleSound(); break;
    case 'escape': state.screen = 'title'; state.paused = false; break;
    default: break;
  }
});

// ------------------------------------------------------- screenshot mode
// ?shot=title|reef|galleon|grotto|lagoon|win freezes the clock and sets
// up a lively mid-hunt state, so screenshots show the real game at work.
function applyShot(name) {
  state.frozen = true;
  document.getElementById('foot').style.display = 'none';
  const setup = (idx, foundIds, elapsed, score, message) => {
    startScene(idx);
    state.found = new Set(foundIds);
    state.elapsed = elapsed;
    state.score = score;
    state.streak = 3;
    state.bestStreak = 4;
    state.recentId = foundIds[foundIds.length - 1] || null;
    state.cursor.show = true;
    state.cursor.x = 388;
    state.cursor.y = 318;
    say(message, 'good');
  };
  if (name === 'title') {
    state.screen = 'title';
    state.best = {
      reef: { score: 812, stars: 3, time: 61 },
      galleon: { score: 905, stars: 2, time: 118 },
    };
  } else if (name === 'reef') {
    setup(0, ['clownfish', 'seahorse', 'starfish'], 38, 345,
      'Found it — the starfish wandered off! 4 to go.');
    state.hintId = 'pearl';
    state.hintUntil = state.now + 650;
  } else if (name === 'galleon') {
    setup(1, ['flag', 'chest', 'anchor', 'porthole'], 57, 490,
      'Found it — a porthole went dark! 4 to go.');
  } else if (name === 'grotto') {
    setup(2, ['jelly', 'shroom', 'crystal'], 71, 360,
      'Found it — new crystals sprouted! 6 to go.');
    state.hintId = 'smalljelly';
    state.hintUntil = state.now + 650;
  } else if (name === 'lagoon') {
    setup(3, ['sun', 'manta', 'baby', 'starfish', 'escort'], 84, 640,
      'Found it — an extra escort fish arrived! 5 to go.');
  } else if (name === 'win') {
    startScene(3);
    state.found = new Set(scene().diffs.map((d) => d.id));
    state.elapsed = 132;
    state.score = 1240;
    state.misclicks = 2;
    state.hintsLeft = 2;
    state.bestStreak = 6;
    state.screen = 'win';
    state.winStars = 3;
    state.winAt = state.now - 4000;
    state.newBest = true;
    say('Every difference found — the mail is safe again!', 'good');
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);

// -------------------------------------------------------------- the loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.now = state.frozen ? state.now : now;
  if (!state.frozen) {
    if (state.screen === 'play' && !state.paused) state.elapsed += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
    if (state.penaltyFlash > 0) state.penaltyFlash -= dt;
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy -= 130 * dt; // bubbles buoy upward
      p.vx *= 0.985;
    }
    state.particles = state.particles.filter((p) => now - p.at < p.life);
    state.floats = state.floats.filter((f) => now - f.at < 1100);
  }
  const t = state.frozen ? 2.4 : now / 1000;
  drawFrame(g, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
