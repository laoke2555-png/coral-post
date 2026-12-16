// scenes.js — the four dive sites of The Coral Post.
// Each scene paints itself twice: once plain (left panel) and once with
// its differences switched on (right panel). A difference is a small
// named toggle the painter checks, so both pictures share every other
// brushstroke exactly — the hunt is fair by construction.

import {
  TAU, rng, rr, disc, ellipse, poly, strokePath,
  waterBackdrop, surfaceFoam, sandFloor, rock, branchCoral, seaFan,
  kelp, anemone, starfish, conch, clam, bubble, bubbleColumn,
  fish, angelfish, seahorse, jellyfish, turtle, manta, crab,
  crystals, treasureChest, anchor, barrel, messageBottle, porthole,
  shipWheel, pennant, glowShroom, snail, farFish, motes,
} from './art.js';

export const PANEL_W = 560;
export const PANEL_H = 540;

const on = (v, id) => v.has(id);

// ---------------------------------------------------------------- reef
function paintReef(g, v, t) {
  waterBackdrop(g, PANEL_W, PANEL_H, '#7fd8e8', '#2e9fc4', '#146a96', 0.13);
  farFish(g, PANEL_W, PANEL_H, 101, 'rgba(18,90,130,0.35)', t);
  surfaceFoam(g, PANEL_W, t);
  // distant reef ridge
  g.beginPath();
  g.moveTo(0, 470);
  g.bezierCurveTo(120, 400, 210, 452, 320, 424);
  g.bezierCurveTo(430, 398, 500, 440, 560, 420);
  g.lineTo(560, 540); g.lineTo(0, 540); g.closePath();
  g.fillStyle = 'rgba(20,110,140,0.55)'; g.fill();
  sandFloor(g, PANEL_W, PANEL_H, 468, '#f2ddae', '#d9b878', 11);
  // rocks and coral garden
  rock(g, 96, 512, 190, 92, '#5f7d8c', '#9db8c4');
  rock(g, 468, 518, 200, 104, '#567484', '#93aebc');
  rock(g, 286, 528, 170, 62, '#6b8a99', '#a8c2cd');
  branchCoral(g, 70, 486, 62, '#ff8a5c', '#ffd9a0', 21);
  branchCoral(g, 150, 500, 44, '#ff6d8a', '#ffc4d4', 22);
  branchCoral(g, 505, 492, 56, '#b388ff', '#e3d4ff', 23);
  seaFan(g, 428, 500, 62, '#ff9ecb', Math.sin(t * 0.8) * 0.03);
  seaFan(g, 196, 512, 44, '#7fe0d4', Math.sin(t * 0.8 + 2) * 0.03);
  kelp(g, 36, 520, 210, '#2e9e6b', t, 31, 3);
  kelp(g, 532, 524, 176, '#35b377', t, 32, 3);
  anemone(g, 128, 492, 34, '#ff8fb5', '#ffe3ee', t);
  // difference: the right-hand anemone turns teal
  if (on(v, 'anemone')) anemone(g, 478, 486, 38, '#2fd4c4', '#d8fff8', t);
  else anemone(g, 478, 486, 38, '#ff8fb5', '#ffe3ee', t);
  // clam with (or without) its pearl
  clam(g, 300, 502, 44, '#b07cc6', !on(v, 'pearl'));
  conch(g, 392, 516, 26, '#f6c177', '#c97b4a');
  conch(g, 232, 522, 19, '#f2a7bb', '#c96a86');
  // starfish on the right rock — missing on the right panel
  if (!on(v, 'starfish')) starfish(g, 452, 448, 30, '#ff9f43', '#ffe3b3', 0.5);
  starfish(g, 96, 462, 22, '#ff6d8a', '#ffd0dd', -0.3);
  // hero clownfish — orange here, violet there
  const bob = Math.sin(t * 1.7) * 6;
  if (on(v, 'clownfish')) fish(g, 168, 168 + bob, 46, '#9b6dff', '#efe6ff', 1, Math.sin(t * 5) * 0.05);
  else fish(g, 168, 168 + bob, 46, '#ff8c42', '#fff4e0', 1, Math.sin(t * 5) * 0.05);
  angelfish(g, 420, 210 + Math.sin(t * 1.3 + 1) * 7, 40, '#ffd34d', '#2e6fb7', -1);
  // school of blue tangs — one extra joins on the right
  const school = [[322, 108], [368, 138], [292, 146], [404, 96], [348, 82]];
  school.forEach(([x, y], i) => {
    fish(g, x + Math.sin(t * 1.4 + i) * 5, y + Math.cos(t * 1.8 + i * 2) * 4, 21, '#3d8bff', '#173a6e', 1, Math.sin(t * 6 + i) * 0.06);
  });
  if (on(v, 'school')) {
    fish(g, 262 + Math.sin(t * 1.4) * 5, 96, 21, '#3d8bff', '#173a6e', 1, Math.sin(t * 6) * 0.06);
  }
  // seahorse by the kelp — turns to face the other way
  seahorse(g, 224, 352 + Math.sin(t * 1.5) * 5, 42, '#ffb84d', '#ffe1ae', on(v, 'seahorse') ? -1 : 1);
  fish(g, 470, 330 + Math.sin(t * 2 + 3) * 5, 26, '#ff6d8a', '#ffe0ea', -1, Math.sin(t * 6) * 0.05);
  fish(g, 96, 300 + Math.cos(t * 1.6) * 5, 24, '#4dd0a6', '#e2fff2', 1, Math.sin(t * 6 + 2) * 0.05);
  // bubble vent behind the left rock — a big bubble appears on the right
  bubbleColumn(g, 66, 452, 9, t, 41);
  if (on(v, 'bubble')) bubble(g, 86, 286, 17, 0.9);
  bubbleColumn(g, 516, 470, 6, t, 42);
  crab(g, 356, 516, 24, '#ff7a59', '#c24e33');
  motes(g, PANEL_W, PANEL_H, 51, t);
}

// -------------------------------------------------------------- galleon
function paintGalleon(g, v, t) {
  waterBackdrop(g, PANEL_W, PANEL_H, '#5fb6d9', '#1f7fa8', '#0d4f73', 0.09);
  farFish(g, PANEL_W, PANEL_H, 202, 'rgba(10,70,105,0.4)', t);
  surfaceFoam(g, PANEL_W, t, 'rgba(255,255,255,0.4)');
  // broken hull, listing to starboard
  g.save();
  g.translate(280, 392); g.rotate(0.045);
  g.beginPath();
  g.moveTo(-238, -118);
  g.bezierCurveTo(-226, 30, -150, 104, -30, 118);
  g.lineTo(150, 112);
  g.bezierCurveTo(216, 96, 240, 10, 236, -96);
  g.lineTo(196, -118);
  g.bezierCurveTo(90, -88, -120, -88, -238, -118);
  g.closePath();
  const hull = g.createLinearGradient(0, -120, 0, 120);
  hull.addColorStop(0, '#7c4f2a'); hull.addColorStop(1, '#4c2f16');
  g.fillStyle = hull; g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 6; i++) {
    strokePath(g, [[-240, -78 + i * 34], [240, -66 + i * 34]], 'rgba(30,16,4,0.45)', 3.5);
  }
  ellipse(g, -120, -70, 150, 60, -0.1, 'rgba(255,214,150,0.16)');
  // algae patches
  const r = rng(61);
  for (let i = 0; i < 26; i++) {
    ellipse(g, -220 + r() * 440, -60 + r() * 160, 12 + r() * 26, 6 + r() * 10, r() * 3, 'rgba(64,160,110,0.35)');
  }
  g.restore();
  // gold trim stripe
  strokePath(g, [[-234, -96], [0, -70], [232, -82]], '#c9973f', 7);
  // portholes — the middle one goes dark
  porthole(g, -168, -28, 21, true);
  porthole(g, -56, -18, 21, !on(v, 'porthole'));
  porthole(g, 58, -16, 21, true);
  porthole(g, 168, -24, 21, true);
  g.restore();
  // deck structures: stern cabin + ship's wheel (turned on the right)
  rr(g, 392, 238, 118, 74, 8); g.fillStyle = '#6b4423'; g.fill();
  poly(g, [[384, 242], [451, 204], [518, 242]], '#4c2f16');
  rr(g, 432, 258, 38, 54, 5); g.fillStyle = '#2c1a0a'; g.fill();
  porthole(g, 451, 282, 13, true);
  shipWheel(g, 338, 272, 40, on(v, 'wheel') ? 0.39 : 0);
  strokePath(g, [[338, 312], [338, 344]], '#5d3a1c', 9);
  // main mast with tattered sail and pennant (red here, blue there)
  strokePath(g, [[196, 300], [188, 66]], '#5d3a1c', 11);
  strokePath(g, [[104, 116], [282, 104]], '#5d3a1c', 7);
  g.beginPath();
  g.moveTo(112, 122);
  g.bezierCurveTo(150, 196, 190, 232, 196, 288);
  g.bezierCurveTo(226, 232, 258, 182, 276, 112);
  g.bezierCurveTo(220, 128, 164, 130, 112, 122);
  g.closePath();
  const sail = g.createLinearGradient(0, 110, 0, 290);
  sail.addColorStop(0, '#f4ead2'); sail.addColorStop(1, '#d8c49c');
  g.fillStyle = sail; g.fill();
  // sail tears + patch
  poly(g, [[196, 288], [214, 244], [232, 262]], 'rgba(31,127,168,0.85)');
  rr(g, 150, 168, 34, 28, 3); g.fillStyle = '#c96a5a'; g.fill();
  g.strokeStyle = 'rgba(90,40,30,0.7)'; g.lineWidth = 2; g.setLineDash([4, 4]);
  g.strokeRect(150, 168, 34, 28); g.setLineDash([]);
  strokePath(g, [[188, 70], [104, 116]], 'rgba(40,26,12,0.65)', 2.5);
  strokePath(g, [[188, 70], [282, 104]], 'rgba(40,26,12,0.65)', 2.5);
  pennant(g, 188, 118, 40, on(v, 'flag') ? '#3d8bff' : '#ff5d5d', t);
  // crow's nest
  poly(g, [[164, 150], [216, 150], [206, 178], [174, 178]], '#7c4f2a');
  fish(g, 190, 140 + Math.sin(t * 2) * 3, 15, '#ffd34d', '#c97b1e', 1);
  // sand, treasure and cargo
  sandFloor(g, PANEL_W, PANEL_H, 486, '#e8d29e', '#c8a869', 12);
  rock(g, 52, 522, 130, 58, '#4d6474', '#7e99a9');
  rock(g, 520, 526, 120, 52, '#4d6474', '#7e99a9');
  kelp(g, 24, 528, 150, '#2b8a5e', t, 71, 2);
  branchCoral(g, 530, 512, 40, '#ff8a5c', '#ffd9a0', 72);
  treasureChest(g, 140, 508, 46, on(v, 'chest'));
  barrel(g, 262, 496, 30);
  barrel(g, 318, 504, 26);
  if (on(v, 'barrel')) barrel(g, 214, 506, 24);
  if (!on(v, 'anchor')) anchor(g, 452, 492, 44);
  if (!on(v, 'bottle')) messageBottle(g, 376, 512, 30, 0.9);
  // crab guard — scarlet here, teal there
  if (on(v, 'crab')) crab(g, 84, 516, 26, '#2fbfae', '#177e72');
  else crab(g, 84, 516, 26, '#ff6b57', '#c2402c');
  starfish(g, 500, 522, 20, '#ffb84d', '#ffe9c4', 0.9);
  conch(g, 420, 526, 18, '#f2a7bb', '#c96a86');
  fish(g, 96, 210 + Math.sin(t * 1.8) * 6, 27, '#4dd0a6', '#e2fff2', 1, Math.sin(t * 6) * 0.05);
  fish(g, 486, 168 + Math.cos(t * 1.5) * 6, 24, '#ff8c42', '#fff4e0', -1, Math.sin(t * 6 + 1) * 0.05);
  bubbleColumn(g, 240, 470, 7, t, 73);
  bubbleColumn(g, 500, 440, 5, t, 74);
  motes(g, PANEL_W, PANEL_H, 75, t);
}

// --------------------------------------------------------------- grotto
function paintGrotto(g, v, t) {
  waterBackdrop(g, PANEL_W, PANEL_H, '#2a2a72', '#1b1b52', '#0c0c33', 0.03);
  // cave walls: dark rock framing the scene
  const cave = (flip) => {
    g.save();
    if (flip) { g.translate(PANEL_W, 0); g.scale(-1, 1); }
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(150, 0);
    g.bezierCurveTo(96, 90, 128, 190, 78, 300);
    g.bezierCurveTo(48, 380, 84, 470, 40, 540);
    g.lineTo(0, 540); g.closePath();
    g.fillStyle = '#23204d'; g.fill();
    g.beginPath();
    g.moveTo(150, 0);
    g.bezierCurveTo(96, 90, 128, 190, 78, 300);
    g.bezierCurveTo(48, 380, 84, 470, 40, 540);
    g.strokeStyle = 'rgba(140,130,255,0.35)'; g.lineWidth = 4; g.stroke();
    g.restore();
  };
  cave(false); cave(true);
  // stalactites — one grows longer on the right
  const stal = [[120, 74], [210, 110], [300, 66], [392, 96], [468, 60]];
  stal.forEach(([x, len], i) => {
    const extra = on(v, 'stalactite') && i === 1 ? 58 : 0;
    poly(g, [[x - 22, 0], [x + 22, 0], [x + 3, len + extra]], '#2e2a63');
    poly(g, [[x, 0], [x + 22, 0], [x + 3, len + extra]], '#3a3578');
    disc(g, x + 3, len + extra, 3, 'rgba(190,220,255,0.9)');
  });
  // glowing floor ledge
  g.beginPath();
  g.moveTo(0, 540); g.lineTo(0, 492);
  g.bezierCurveTo(150, 462, 400, 462, 560, 492);
  g.lineTo(560, 540); g.closePath();
  const floor = g.createLinearGradient(0, 460, 0, 540);
  floor.addColorStop(0, '#35306e'); floor.addColorStop(1, '#1a1745');
  g.fillStyle = floor; g.fill();
  // crystals — an extra cluster sprouts on the right
  crystals(g, 118, 494, 54, '#7c5cff', '#b79cff', 81, 5);
  crystals(g, 452, 498, 48, '#2fd4ff', '#a8ecff', 82, 4);
  if (on(v, 'crystal')) crystals(g, 282, 504, 38, '#ff7dd8', '#ffc4ef', 83, 4);
  // mushrooms — the tall one's cap changes colour
  glowShroom(g, 196, 498, 34, on(v, 'shroom') ? '#2fd4c4' : '#ff7dd8', 'rgba(255,125,216,0.35)');
  glowShroom(g, 238, 508, 22, '#9b6dff', 'rgba(155,109,255,0.35)');
  glowShroom(g, 384, 504, 26, '#ffb84d', 'rgba(255,184,77,0.32)');
  glowShroom(g, 92, 524, 18, '#2fd4ff', 'rgba(47,212,255,0.32)');
  // the great jelly — pink here, cyan there
  if (on(v, 'jelly')) jellyfish(g, 282, 196, 62, '#37d5f2', 'rgba(55,213,242,0.4)', t, 3);
  else jellyfish(g, 282, 196, 62, '#ff8fd0', 'rgba(255,143,208,0.4)', t, 3);
  jellyfish(g, 128, 150, 34, '#b79cff', 'rgba(183,156,255,0.38)', t, 7);
  jellyfish(g, 448, 132, 30, '#ffd34d', 'rgba(255,211,77,0.36)', t, 11);
  // small jelly that vanishes on the right
  if (!on(v, 'smalljelly')) jellyfish(g, 402, 300, 24, '#7dffcb', 'rgba(125,255,203,0.38)', t, 13);
  jellyfish(g, 160, 322, 26, '#ff9e7d', 'rgba(255,158,125,0.36)', t, 17);
  // string of pearls draped between two rocks — one pearl fewer
  const pearls = on(v, 'pearls') ? 6 : 7;
  strokePath(g, [[150, 428], [280, 466], [410, 428]], 'rgba(220,210,255,0.5)', 2);
  for (let i = 0; i < pearls; i++) {
    const k = pearls === 1 ? 0.5 : i / (pearls - 1);
    const x = 150 + k * 260;
    const y = 428 + Math.sin(k * Math.PI) * 34;
    disc(g, x, y, 7, '#fff3fa');
    disc(g, x - 2, y - 2, 2.4, '#ffffff');
  }
  rock(g, 146, 486, 92, 64, '#2e2a63', '#4c4694');
  rock(g, 416, 486, 92, 64, '#2e2a63', '#4c4694');
  // snail on the ledge — shell turns violet
  snail(g, 330, 484, 26, on(v, 'snail') ? '#9b6dff' : '#ff9e5c', on(v, 'snail') ? '#5e3fb8' : '#c96a2e');
  // ghost fish silhouettes — one more drifts in on the right
  const ghosts = [[96, 250], [486, 240], [220, 96]];
  ghosts.forEach(([x, y], i) => {
    fish(g, x + Math.sin(t + i * 2) * 6, y, 20, 'rgba(170,190,255,0.5)', 'rgba(220,232,255,0.55)', i % 2 ? -1 : 1);
  });
  if (on(v, 'ghostfish')) fish(g, 470 + Math.sin(t) * 6, 356, 20, 'rgba(170,190,255,0.5)', 'rgba(220,232,255,0.55)', -1);
  // anemone with glowing dots — dots go out on the right
  anemone(g, 500, 500, 30, '#5e4fd0', on(v, 'anemone') ? '#5e4fd0' : '#a8ecff', t);
  bubbleColumn(g, 70, 470, 6, t, 84);
  bubbleColumn(g, 512, 460, 6, t, 85);
  motes(g, PANEL_W, PANEL_H, 86, t, 70);
}

// --------------------------------------------------------------- lagoon
function paintLagoon(g, v, t) {
  // dusk gradient: amber surface melting into teal depths
  const grad = g.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, '#ffb37d'); grad.addColorStop(0.34, '#e8837a');
  grad.addColorStop(0.62, '#2e7fa8'); grad.addColorStop(1, '#14506e');
  g.fillStyle = grad; g.fillRect(0, 0, PANEL_W, PANEL_H);
  // the sun, seen through the surface — sinks lower on the right
  const sunY = on(v, 'sun') ? 118 : 74;
  const sunGlow = g.createRadialGradient(408, sunY, 6, 408, sunY, 150);
  sunGlow.addColorStop(0, 'rgba(255,236,180,0.95)');
  sunGlow.addColorStop(0.35, 'rgba(255,190,120,0.5)');
  sunGlow.addColorStop(1, 'rgba(255,170,110,0)');
  disc(g, 408, sunY, 150, sunGlow);
  disc(g, 408, sunY, 40, '#fff3cf');
  // shimmering light path under the sun
  const r = rng(91);
  for (let i = 0; i < 30; i++) {
    const y = sunY + 46 + r() * 300;
    const wdt = 14 + r() * 54 * (1 - (y - sunY) / 420);
    ellipse(g, 408 + (r() - 0.5) * 90, y, Math.max(6, wdt), 2.6, 0, `rgba(255,226,170,${0.34 - r() * 0.18})`);
  }
  surfaceFoam(g, PANEL_W, t, 'rgba(255,240,220,0.65)');
  farFish(g, PANEL_W, PANEL_H, 303, 'rgba(70,40,80,0.35)', t);
  // manta gliding through the light — gone on the right
  if (!on(v, 'manta')) manta(g, 150, 196 + Math.sin(t * 0.9) * 7, 62, '#3a4a72', '#dfe9f5', t * 1.6);
  // the old turtle, centre stage
  const swim = Math.sin(t * 1.1) * 6;
  turtle(g, 272, 300 + swim, 96, '#3f9e6e', '#7fc98f', '#2b7a52', {
    spots: !on(v, 'shellspots'),
    bracelet: on(v, 'bracelet'),
  });
  // baby turtle trailing behind — missing on the right
  if (!on(v, 'baby')) {
    turtle(g, 104, 372 + Math.sin(t * 1.4 + 2) * 5, 40, '#57b57e', '#97d8a8', '#3c8a5c', { spots: true });
  }
  // reef floor
  sandFloor(g, PANEL_W, PANEL_H, 478, '#e9cf9e', '#c39f66', 13);
  rock(g, 84, 520, 170, 76, '#51697a', '#87a2b2');
  rock(g, 484, 524, 180, 84, '#4a6172', '#7d99aa');
  // coral — magenta here, amber there
  if (on(v, 'coral')) branchCoral(g, 492, 500, 54, '#ffb84d', '#ffe9c4', 95);
  else branchCoral(g, 492, 500, 54, '#ff5da2', '#ffc4dd', 95);
  branchCoral(g, 64, 506, 46, '#ff8a5c', '#ffd9a0', 96);
  seaFan(g, 168, 516, 48, '#b388ff', Math.sin(t * 0.8) * 0.03);
  // kelp — an extra tall frond rises on the right
  kelp(g, 526, 528, 168, '#2e8a5e', t, 97, on(v, 'kelp') ? 5 : 3);
  kelp(g, 30, 530, 140, '#35996a', t, 98, 3);
  anemone(g, 396, 508, 32, '#ff8fb5', '#ffe3ee', t);
  clam(g, 262, 516, 36, '#8a6fd0', true);
  // starfish — orange here, blue there
  if (on(v, 'starfish')) starfish(g, 150, 500, 26, '#3d8bff', '#cfe6ff', 0.7);
  else starfish(g, 150, 500, 26, '#ff9f43', '#ffe3b3', 0.7);
  // ring of bubbles from the turtle's nose — only on the right
  if (on(v, 'bubblering')) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + t * 0.4;
      bubble(g, 404 + Math.cos(a) * 30, 238 + swim + Math.sin(a) * 24, 6.5, 0.9);
    }
  }
  bubbleColumn(g, 206, 452, 6, t, 99);
  // escort fish — one extra on the right
  const escort = [[452, 330], [492, 366], [428, 386]];
  escort.forEach(([x, y], i) => {
    fish(g, x + Math.sin(t * 1.5 + i) * 5, y, 20, '#ffd34d', '#c97b1e', -1, Math.sin(t * 6 + i) * 0.06);
  });
  if (on(v, 'escort')) fish(g, 472 + Math.sin(t * 1.5) * 5, 300, 20, '#ffd34d', '#c97b1e', -1, Math.sin(t * 6) * 0.06);
  fish(g, 120, 128 + Math.cos(t * 1.6) * 5, 23, '#ff8fb5', '#ffe3ee', 1, Math.sin(t * 6) * 0.05);
  crab(g, 336, 522, 22, '#ff7a59', '#c24e33');
  motes(g, PANEL_W, PANEL_H, 100, t, 38);
}

// ---------------------------------------------------------------- data
export const SCENES = [
  {
    id: 'reef',
    name: 'Sunlit Reef',
    sub: 'First dive · gentle current',
    par: 75,
    accent: '#ffb84d',
    paint: paintReef,
    diffs: [
      { id: 'clownfish', x: 168, y: 168, r: 52, label: 'the clownfish changed colour' },
      { id: 'school', x: 262, y: 96, r: 34, label: 'an extra tang joined the school' },
      { id: 'bubble', x: 86, y: 286, r: 34, label: 'a big bubble appeared' },
      { id: 'seahorse', x: 224, y: 352, r: 46, label: 'the seahorse turned around' },
      { id: 'starfish', x: 446, y: 442, r: 32, label: 'the starfish wandered off' },
      { id: 'pearl', x: 300, y: 486, r: 44, label: 'the clam lost its pearl' },
      { id: 'anemone', x: 488, y: 482, r: 36, label: 'the anemone turned teal' },
    ],
  },
  {
    id: 'galleon',
    name: 'Sunken Galleon',
    sub: 'Second dive · buried post',
    par: 100,
    accent: '#ffd34d',
    paint: paintGalleon,
    diffs: [
      { id: 'flag', x: 222, y: 66, r: 44, label: 'the pennant changed colour' },
      { id: 'porthole', x: 224, y: 374, r: 36, label: 'a porthole went dark' },
      { id: 'wheel', x: 338, y: 272, r: 52, label: 'the ship\u2019s wheel turned' },
      { id: 'chest', x: 140, y: 478, r: 56, label: 'the treasure chest opened' },
      { id: 'barrel', x: 214, y: 506, r: 38, label: 'an extra barrel rolled in' },
      { id: 'anchor', x: 452, y: 492, r: 52, label: 'the anchor vanished' },
      { id: 'bottle', x: 376, y: 512, r: 38, label: 'the message bottle is gone' },
      { id: 'crab', x: 84, y: 516, r: 40, label: 'the guard crab changed colour' },
    ],
  },
  {
    id: 'grotto',
    name: 'Jellyfish Grotto',
    sub: 'Third dive · lights in the deep',
    par: 125,
    accent: '#ff8fd0',
    paint: paintGrotto,
    diffs: [
      { id: 'jelly', x: 282, y: 186, r: 68, label: 'the great jelly changed colour' },
      { id: 'stalactite', x: 213, y: 120, r: 44, label: 'a stalactite grew longer' },
      { id: 'smalljelly', x: 402, y: 300, r: 40, label: 'the little jelly drifted away' },
      { id: 'ghostfish', x: 470, y: 356, r: 36, label: 'a ghost fish slipped in' },
      { id: 'pearls', x: 280, y: 452, r: 38, label: 'a pearl is missing from the string' },
      { id: 'crystal', x: 266, y: 492, r: 36, label: 'new crystals sprouted' },
      { id: 'shroom', x: 196, y: 472, r: 40, label: 'the tall mushroom changed colour' },
      { id: 'snail', x: 340, y: 478, r: 36, label: 'the snail\u2019s shell turned violet' },
      { id: 'anemone', x: 500, y: 486, r: 40, label: 'the anemone\u2019s lights went out' },
    ],
  },
  {
    id: 'lagoon',
    name: 'Turtle Lagoon',
    sub: 'Final dive · dusk delivery',
    par: 150,
    accent: '#ff9e7d',
    paint: paintLagoon,
    diffs: [
      { id: 'sun', x: 408, y: 96, r: 56, label: 'the sun sank lower' },
      { id: 'manta', x: 150, y: 196, r: 76, label: 'the manta ray glided away' },
      { id: 'shellspots', x: 272, y: 272, r: 62, label: 'the shell spots faded' },
      { id: 'bracelet', x: 348, y: 366, r: 40, label: 'the turtle gained a bracelet' },
      { id: 'bubblering', x: 404, y: 238, r: 44, label: 'a ring of bubbles appeared' },
      { id: 'baby', x: 104, y: 372, r: 52, label: 'the baby turtle is missing' },
      { id: 'escort', x: 472, y: 300, r: 34, label: 'an extra escort fish arrived' },
      { id: 'coral', x: 492, y: 466, r: 48, label: 'the coral changed colour' },
      { id: 'kelp', x: 528, y: 398, r: 40, label: 'extra kelp fronds rose up' },
      { id: 'starfish', x: 150, y: 500, r: 38, label: 'the starfish turned blue' },
    ],
  },
];
