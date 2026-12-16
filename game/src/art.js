// art.js — hand-drawn canvas primitives for The Coral Post.
// Every creature and prop in the four dive scenes is painted from these
// small vector shapes; there are no image files in the game at all.

export const TAU = Math.PI * 2;

// Deterministic pseudo-random stream, so a scene's speckles, bubbles and
// background fish sit in exactly the same place on both panels (and in
// every screenshot) while still looking hand-scattered.
export function rng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function disc(g, x, y, r, fill) {
  g.beginPath(); g.arc(x, y, r, 0, TAU);
  g.fillStyle = fill; g.fill();
}

export function ellipse(g, x, y, rx, ry, rot, fill) {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU);
  g.fillStyle = fill; g.fill();
}

export function poly(g, pts, fill) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fillStyle = fill; g.fill();
}

export function strokePath(g, pts, color, width, cap = 'round') {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = cap; g.lineJoin = 'round';
  g.stroke();
}

// A soft vertical water gradient plus diagonal god-rays from the surface.
export function waterBackdrop(g, w, h, top, mid, deep, rayAlpha = 0.10) {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, top); grad.addColorStop(0.55, mid); grad.addColorStop(1, deep);
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const x = 40 + i * (w / 4.4);
    const ray = g.createLinearGradient(x, 0, x + 90, h);
    ray.addColorStop(0, `rgba(255,250,210,${rayAlpha})`);
    ray.addColorStop(1, 'rgba(255,250,210,0)');
    g.fillStyle = ray;
    poly(g, [[x, 0], [x + 46, 0], [x + 150, h], [x + 40, h]], ray);
  }
  g.restore();
}

// Wavy surface line with foam sparkles along the top of a panel.
export function surfaceFoam(g, w, t, color = 'rgba(255,255,255,0.55)') {
  g.beginPath();
  for (let x = 0; x <= w; x += 8) {
    const y = 10 + Math.sin(x * 0.045 + t * 1.6) * 4;
    if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.strokeStyle = color; g.lineWidth = 3; g.lineCap = 'round'; g.stroke();
  const r = rng(77);
  for (let i = 0; i < 26; i++) {
    const x = r() * w, y = 4 + r() * 16;
    disc(g, x, y, 1 + r() * 2.4, 'rgba(255,255,255,0.5)');
  }
}

// Sandy floor with a gentle dune curve and speckles.
export function sandFloor(g, w, h, baseY, light, dark, seed = 5) {
  g.beginPath();
  g.moveTo(0, h);
  g.lineTo(0, baseY + 18);
  g.bezierCurveTo(w * 0.3, baseY - 14, w * 0.62, baseY + 26, w, baseY - 6);
  g.lineTo(w, h);
  g.closePath();
  const grad = g.createLinearGradient(0, baseY - 20, 0, h);
  grad.addColorStop(0, light); grad.addColorStop(1, dark);
  g.fillStyle = grad; g.fill();
  const r = rng(seed);
  for (let i = 0; i < 130; i++) {
    const x = r() * w, y = baseY + 6 + r() * (h - baseY - 10);
    disc(g, x, y, 0.8 + r() * 1.8, r() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(90,60,20,0.25)');
  }
}

// A rounded reef rock with a lit top edge.
export function rock(g, x, y, w, h, tone = '#5d6d7e', lit = '#8fa5b5') {
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.bezierCurveTo(x - w / 2, y - h * 0.8, x - w * 0.18, y - h, x + w * 0.1, y - h * 0.94);
  g.bezierCurveTo(x + w * 0.42, y - h * 0.86, x + w / 2, y - h * 0.4, x + w / 2, y);
  g.closePath();
  g.fillStyle = tone; g.fill();
  g.beginPath();
  g.moveTo(x - w * 0.34, y - h * 0.62);
  g.bezierCurveTo(x - w * 0.1, y - h * 0.92, x + w * 0.24, y - h * 0.9, x + w * 0.36, y - h * 0.6);
  g.strokeStyle = lit; g.lineWidth = 4; g.lineCap = 'round'; g.stroke();
}

// Branching staghorn coral, drawn recursively with tapering limbs.
export function branchCoral(g, x, y, size, color, tip, seed = 3) {
  const r = rng(seed);
  function limb(bx, by, angle, len, width, depth) {
    const ex = bx + Math.cos(angle) * len;
    const ey = by + Math.sin(angle) * len;
    strokePath(g, [[bx, by], [ex, ey]], color, width);
    disc(g, ex, ey, Math.max(2, width * 0.42), tip);
    if (depth <= 0) return;
    const spread = 0.42 + r() * 0.25;
    limb(ex, ey, angle - spread, len * 0.74, width * 0.72, depth - 1);
    limb(ex, ey, angle + spread * (0.7 + r() * 0.5), len * 0.7, width * 0.7, depth - 1);
    if (r() > 0.55) limb(ex, ey, angle + (r() - 0.5) * 0.3, len * 0.62, width * 0.62, depth - 1);
  }
  limb(x, y, -Math.PI / 2, size, size * 0.16, 4);
}

// A sea fan: translucent web between radiating ribs.
export function seaFan(g, x, y, size, color, sway = 0) {
  g.save();
  g.translate(x, y); g.rotate(sway);
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(-size * 0.85, -size * 0.35, -size * 0.7, -size * 1.05, 0, -size * 1.12);
  g.bezierCurveTo(size * 0.7, -size * 1.05, size * 0.85, -size * 0.35, 0, 0);
  g.closePath();
  g.fillStyle = color; g.globalAlpha = 0.34; g.fill(); g.globalAlpha = 1;
  for (let i = -4; i <= 4; i++) {
    const a = -Math.PI / 2 + i * 0.21;
    strokePath(g, [[0, 0], [Math.cos(a) * size * 0.98, Math.sin(a) * size * 1.05]], color, 2);
  }
  for (let ring = 1; ring <= 3; ring++) {
    g.beginPath();
    g.arc(0, 0, size * ring * 0.3, -Math.PI * 0.92, -Math.PI * 0.08);
    g.strokeStyle = color; g.lineWidth = 1.4; g.globalAlpha = 0.7; g.stroke(); g.globalAlpha = 1;
  }
  g.restore();
}

// Swaying kelp fronds with leaf blades.
export function kelp(g, x, y, height, color, t, seed = 9, fronds = 3) {
  const r = rng(seed);
  for (let f = 0; f < fronds; f++) {
    const baseX = x + (f - (fronds - 1) / 2) * 13;
    const h = height * (0.82 + r() * 0.3);
    const phase = r() * TAU;
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const k = i / 8;
      pts.push([baseX + Math.sin(t * 0.9 + phase + k * 2.6) * 13 * k, y - h * k]);
    }
    strokePath(g, pts, color, 5);
    for (let i = 2; i <= 8; i += 2) {
      const [px, py] = pts[i];
      const side = i % 4 === 0 ? 1 : -1;
      ellipse(g, px + side * 11, py, 13, 5, side * -0.6, color);
    }
  }
}

// An anemone: a cushion of waving tentacles with dotted tips.
export function anemone(g, x, y, size, color, tipColor, t) {
  ellipse(g, x, y, size * 0.62, size * 0.3, 0, color);
  const r = rng(Math.round(x + y));
  for (let i = 0; i < 22; i++) {
    const a = Math.PI + (i / 21) * Math.PI;
    const bx = x + Math.cos(a) * size * 0.5;
    const by = y + Math.sin(a) * size * 0.16;
    const sway = Math.sin(t * 2 + i * 0.7) * 4;
    const ex = bx + Math.cos(a) * size * 0.42 + sway;
    const ey = by + Math.sin(a) * size * 0.5 - size * 0.18;
    strokePath(g, [[bx, by], [(bx + ex) / 2 + sway * 0.4, (by + ey) / 2], [ex, ey]], color, 4.5);
    disc(g, ex, ey, 3.4, tipColor);
    void r;
  }
}

// Five-armed starfish with bumpy spots.
export function starfish(g, x, y, size, color, spot, rot = 0.4) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? size : size * 0.48;
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
    if (i === 0) g.moveTo(px, py);
    else {
      const pa = -Math.PI / 2 + ((i - 0.5) * Math.PI) / 5;
      g.quadraticCurveTo(Math.cos(pa) * size * 0.62, Math.sin(pa) * size * 0.62, px, py);
    }
  }
  g.closePath(); g.fillStyle = color; g.fill();
  const r = rng(31);
  for (let i = 0; i < 9; i++) {
    const a = r() * TAU, d = r() * size * 0.55;
    disc(g, Math.cos(a) * d, Math.sin(a) * d, 2 + r() * 2, spot);
  }
  g.restore();
}

// A spiral conch shell.
export function conch(g, x, y, size, color, band) {
  g.save(); g.translate(x, y);
  ellipse(g, 0, 0, size, size * 0.72, -0.35, color);
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.arc(-size * 0.35 + i * size * 0.16, -size * 0.1, size * (0.52 - i * 0.11), 0.4, 4.6);
    g.strokeStyle = band; g.lineWidth = 3; g.stroke();
  }
  ellipse(g, size * 0.55, size * 0.28, size * 0.42, size * 0.3, 0.5, band);
  g.restore();
}

// An open clam, optionally holding a shining pearl.
export function clam(g, x, y, size, shellColor, withPearl) {
  g.save(); g.translate(x, y);
  // top shell, hinged open
  g.save(); g.rotate(-0.62);
  g.beginPath(); g.ellipse(0, 0, size, size * 0.62, 0, Math.PI, TAU); g.closePath();
  g.fillStyle = shellColor; g.fill();
  for (let i = -3; i <= 3; i++) {
    strokePath(g, [[0, 0], [i * size * 0.26, -size * 0.56]], 'rgba(0,0,0,0.18)', 2.5);
  }
  g.restore();
  // bottom shell
  g.beginPath(); g.ellipse(0, 0, size, size * 0.62, 0, 0, Math.PI); g.closePath();
  g.fillStyle = shellColor; g.fill();
  ellipse(g, 0, -2, size * 0.78, size * 0.34, 0, '#f6d9e8');
  if (withPearl) {
    const glow = g.createRadialGradient(0, -size * 0.34, 2, 0, -size * 0.34, size * 0.85);
    glow.addColorStop(0, 'rgba(255,244,214,0.85)');
    glow.addColorStop(1, 'rgba(255,244,214,0)');
    disc(g, 0, -size * 0.34, size * 0.85, glow);
    disc(g, 0, -size * 0.34, size * 0.34, '#fff6e3');
    disc(g, -size * 0.12, -size * 0.46, size * 0.11, 'rgba(255,255,255,0.95)');
  }
  g.restore();
}

// A rising bubble with a bright rim highlight.
export function bubble(g, x, y, r, alpha = 0.75) {
  g.beginPath(); g.arc(x, y, r, 0, TAU);
  g.fillStyle = `rgba(190,235,255,${0.16 * alpha})`; g.fill();
  g.strokeStyle = `rgba(225,248,255,${alpha})`; g.lineWidth = 1.8; g.stroke();
  g.beginPath(); g.arc(x - r * 0.34, y - r * 0.36, r * 0.3, Math.PI * 0.9, Math.PI * 1.55);
  g.strokeStyle = `rgba(255,255,255,${alpha})`; g.lineWidth = 2.2; g.stroke();
}

// A column of bubbles drifting up from a vent point.
export function bubbleColumn(g, x, y, count, t, seed = 4, spread = 16) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const phase = r();
    const rise = ((phase + t * 0.055) % 1);
    const bx = x + (r() - 0.5) * spread + Math.sin(t * 2 + i * 1.7) * 4;
    const by = y - rise * 300;
    bubble(g, bx, by, 3 + r() * 7, 0.35 + rise * 0.45);
  }
}

// A tropical fish facing left or right, with stripes and a forked tail.
export function fish(g, x, y, size, body, stripe, dir = 1, wag = 0) {
  g.save(); g.translate(x, y); g.scale(dir, 1); g.rotate(wag);
  // tail
  poly(g, [[-size * 0.78, 0], [-size * 1.28, -size * 0.52], [-size * 1.12, 0], [-size * 1.28, size * 0.52]], stripe);
  // body
  g.beginPath();
  g.moveTo(size, 0);
  g.bezierCurveTo(size * 0.45, -size * 0.72, -size * 0.5, -size * 0.62, -size * 0.85, 0);
  g.bezierCurveTo(-size * 0.5, size * 0.62, size * 0.45, size * 0.72, size, 0);
  g.closePath(); g.fillStyle = body; g.fill();
  // stripes clipped to the body
  g.save(); g.clip();
  for (const sx of [0.42, -0.05, -0.48]) {
    g.beginPath();
    g.ellipse(size * sx, 0, size * 0.15, size * 0.78, 0.12, 0, TAU);
    g.fillStyle = stripe; g.fill();
  }
  ellipse(g, size * 0.15, -size * 0.34, size * 0.62, size * 0.3, -0.15, 'rgba(255,255,255,0.28)');
  g.restore();
  // dorsal + pectoral fins
  poly(g, [[-size * 0.1, -size * 0.58], [size * 0.28, -size * 0.95], [size * 0.48, -size * 0.5]], stripe);
  ellipse(g, size * 0.08, size * 0.22, size * 0.3, size * 0.14, 0.7, stripe);
  // eye + smile
  disc(g, size * 0.62, -size * 0.14, size * 0.13, '#ffffff');
  disc(g, size * 0.66, -size * 0.14, size * 0.07, '#14313f');
  g.beginPath(); g.arc(size * 0.78, size * 0.1, size * 0.13, 0.25, 1.7);
  g.strokeStyle = 'rgba(20,49,63,0.7)'; g.lineWidth = 2; g.stroke();
  g.restore();
}

// A tall angelfish with trailing fins.
export function angelfish(g, x, y, size, body, stripe, dir = 1) {
  g.save(); g.translate(x, y); g.scale(dir, 1);
  poly(g, [[-size * 0.3, -size * 0.5], [-size * 1.05, -size * 1.25], [-size * 0.75, -size * 0.1]], stripe);
  poly(g, [[-size * 0.3, size * 0.5], [-size * 1.05, size * 1.25], [-size * 0.75, size * 0.1]], stripe);
  g.beginPath();
  g.moveTo(size * 0.85, 0);
  g.bezierCurveTo(size * 0.2, -size * 0.95, -size * 0.65, -size * 0.7, -size * 0.8, 0);
  g.bezierCurveTo(-size * 0.65, size * 0.7, size * 0.2, size * 0.95, size * 0.85, 0);
  g.closePath(); g.fillStyle = body; g.fill();
  g.save(); g.clip();
  for (const sx of [0.35, -0.18]) {
    g.beginPath(); g.ellipse(size * sx, 0, size * 0.16, size * 1.0, 0.06, 0, TAU);
    g.fillStyle = stripe; g.fill();
  }
  g.restore();
  disc(g, size * 0.5, -size * 0.18, size * 0.11, '#fff');
  disc(g, size * 0.54, -size * 0.18, size * 0.06, '#14313f');
  g.restore();
}

// A curled seahorse; dir flips which way its snout points.
export function seahorse(g, x, y, size, color, belly, dir = 1) {
  g.save(); g.translate(x, y); g.scale(dir, 1);
  g.beginPath();
  g.moveTo(size * 0.32, -size * 0.95);
  g.bezierCurveTo(size * 0.75, -size * 0.9, size * 0.8, -size * 0.55, size * 0.45, -size * 0.42);
  g.bezierCurveTo(size * 0.72, -size * 0.05, size * 0.55, size * 0.45, size * 0.1, size * 0.62);
  g.bezierCurveTo(-size * 0.4, size * 0.8, -size * 0.55, size * 0.35, -size * 0.18, size * 0.28);
  g.bezierCurveTo(size * 0.08, size * 0.22, size * 0.12, size * 0.5, -size * 0.05, size * 0.55);
  g.bezierCurveTo(-size * 0.5, size * 0.45, -size * 0.62, -size * 0.1, -size * 0.3, -size * 0.45);
  g.bezierCurveTo(-size * 0.05, -size * 0.75, size * 0.05, -size * 0.98, size * 0.32, -size * 0.95);
  g.closePath(); g.fillStyle = color; g.fill();
  // coronet + snout
  for (let i = 0; i < 3; i++) disc(g, size * (0.12 + i * 0.14), -size * 1.02, size * 0.09, color);
  rr(g, size * 0.5, -size * 0.8, size * 0.64, size * 0.17, size * 0.08);
  g.fillStyle = color; g.fill();
  // belly ridges
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.arc(size * 0.05, -size * 0.3 + i * size * 0.24, size * 0.34, -0.5, 1.1);
    g.strokeStyle = belly; g.lineWidth = 3; g.stroke();
  }
  // dorsal fin + eye
  ellipse(g, -size * 0.42, -size * 0.15, size * 0.3, size * 0.16, -0.7, belly);
  disc(g, size * 0.42, -size * 0.72, size * 0.09, '#14313f');
  g.restore();
}

// A glowing jellyfish with a scalloped bell and trailing tentacles.
export function jellyfish(g, x, y, size, color, glowColor, t, seed = 1) {
  g.save(); g.translate(x, y + Math.sin(t * 1.1 + seed) * 6);
  const glow = g.createRadialGradient(0, 0, 4, 0, 0, size * 2.1);
  glow.addColorStop(0, glowColor); glow.addColorStop(1, 'rgba(0,0,0,0)');
  disc(g, 0, 0, size * 2.1, glow);
  // tentacles
  for (let i = -3; i <= 3; i++) {
    const bx = i * size * 0.24;
    const pts = [];
    for (let k = 0; k <= 5; k++) {
      pts.push([bx + Math.sin(t * 1.8 + seed + i + k * 0.9) * size * 0.045 * k, size * 0.28 + k * size * 0.3]);
    }
    strokePath(g, pts, color, 3.2);
  }
  // oral arms
  for (let i = -1; i <= 1; i++) {
    const pts = [];
    for (let k = 0; k <= 4; k++) {
      pts.push([i * size * 0.3 + Math.sin(t * 1.4 + k + i * 2) * size * 0.06 * k, size * 0.3 + k * size * 0.34]);
    }
    strokePath(g, pts, glowColor.replace(/[\d.]+\)$/, '0.85)'), size * 0.11);
  }
  // bell
  g.beginPath();
  g.moveTo(-size, size * 0.3);
  g.bezierCurveTo(-size, -size * 0.85, -size * 0.4, -size * 1.15, 0, -size * 1.15);
  g.bezierCurveTo(size * 0.4, -size * 1.15, size, -size * 0.85, size, size * 0.3);
  for (let i = 0; i < 6; i++) {
    const sx = size - (i + 0.5) * (size * 2 / 6);
    g.quadraticCurveTo(sx, size * 0.52, sx - size / 6, size * 0.3);
  }
  g.closePath();
  const bell = g.createLinearGradient(0, -size * 1.15, 0, size * 0.4);
  bell.addColorStop(0, color); bell.addColorStop(1, glowColor);
  g.fillStyle = bell; g.globalAlpha = 0.92; g.fill(); g.globalAlpha = 1;
  ellipse(g, -size * 0.34, -size * 0.62, size * 0.3, size * 0.16, -0.5, 'rgba(255,255,255,0.5)');
  disc(g, size * 0.3, -size * 0.35, size * 0.09, 'rgba(255,255,255,0.65)');
  disc(g, -size * 0.05, -size * 0.15, size * 0.07, 'rgba(255,255,255,0.55)');
  g.restore();
}

// A sea turtle with a patterned shell; spots toggles one shell marking.
export function turtle(g, x, y, size, shell, skin, pattern, opts = {}) {
  const { spots = true, bracelet = false, flip = 1 } = opts;
  g.save(); g.translate(x, y); g.scale(flip, 1);
  // rear flipper
  ellipse(g, -size * 0.72, size * 0.42, size * 0.42, size * 0.17, 0.75, skin);
  // front flipper (under shell edge)
  ellipse(g, size * 0.52, size * 0.55, size * 0.52, size * 0.19, 0.55, skin);
  if (bracelet) {
    g.beginPath(); g.ellipse(size * 0.78, size * 0.68, size * 0.13, size * 0.2, 0.55, 0, TAU);
    g.strokeStyle = '#ffd34d'; g.lineWidth = size * 0.07; g.stroke();
    disc(g, size * 0.86, size * 0.82, size * 0.07, '#ff7d9c');
  }
  // shell
  g.beginPath();
  g.moveTo(-size, size * 0.28);
  g.bezierCurveTo(-size * 0.95, -size * 0.62, -size * 0.3, -size * 0.92, size * 0.25, -size * 0.88);
  g.bezierCurveTo(size * 0.85, -size * 0.82, size * 1.02, -size * 0.1, size * 0.95, size * 0.28);
  g.bezierCurveTo(size * 0.4, size * 0.52, -size * 0.5, size * 0.52, -size, size * 0.28);
  g.closePath();
  const grad = g.createLinearGradient(0, -size, 0, size * 0.5);
  grad.addColorStop(0, shell); grad.addColorStop(1, pattern);
  g.fillStyle = grad; g.fill();
  // scute pattern
  g.save(); g.clip();
  const cells = [[-0.55, -0.35], [0, -0.5], [0.55, -0.35], [-0.3, 0.05], [0.28, 0.05], [0, -0.05]];
  for (const [cx, cy] of cells) {
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.5;
      const px = cx * size + Math.cos(a) * size * 0.27;
      const py = cy * size + Math.sin(a) * size * 0.24;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.strokeStyle = 'rgba(255,246,200,0.55)'; g.lineWidth = 3; g.stroke();
  }
  if (spots) {
    disc(g, -size * 0.55, -size * 0.35, size * 0.1, '#ffe9a3');
    disc(g, size * 0.55, -size * 0.35, size * 0.1, '#ffe9a3');
    disc(g, 0, -size * 0.05, size * 0.11, '#ffe9a3');
  }
  ellipse(g, -size * 0.25, -size * 0.62, size * 0.5, size * 0.18, -0.25, 'rgba(255,255,255,0.3)');
  g.restore();
  // head
  ellipse(g, size * 1.12, -size * 0.12, size * 0.34, size * 0.27, -0.15, skin);
  disc(g, size * 1.24, -size * 0.22, size * 0.055, '#17323a');
  g.beginPath(); g.arc(size * 1.3, -size * 0.02, size * 0.11, 0.3, 1.9);
  g.strokeStyle = 'rgba(23,50,58,0.65)'; g.lineWidth = 2.4; g.stroke();
  disc(g, size * 1.16, -size * 0.02, size * 0.07, 'rgba(255,150,150,0.55)');
  g.restore();
}

// A manta ray gliding with wingtips curled.
export function manta(g, x, y, size, color, belly, flap = 0) {
  g.save(); g.translate(x, y);
  const lift = Math.sin(flap) * size * 0.16;
  g.beginPath();
  g.moveTo(-size * 1.5, lift);
  g.bezierCurveTo(-size * 0.7, -size * 0.55, size * 0.2, -size * 0.42, size * 0.75, -size * 0.12);
  g.bezierCurveTo(size * 1.0, size * 0.05, size * 0.9, size * 0.3, size * 0.55, size * 0.34);
  g.bezierCurveTo(size * 0.1, size * 0.5, -size * 0.8, size * 0.42, -size * 1.5, lift);
  g.closePath(); g.fillStyle = color; g.fill();
  ellipse(g, size * 0.05, size * 0.14, size * 0.36, size * 0.13, 0, belly);
  strokePath(g, [[-size * 0.55, size * 0.3], [-size * 1.35, size * 0.72], [-size * 1.9, size * 0.62]], color, 3.5);
  disc(g, size * 0.62, -size * 0.08, size * 0.05, '#0e2430');
  const r = rng(19);
  for (let i = 0; i < 8; i++) disc(g, -size * 0.9 + r() * size * 1.2, -size * 0.25 + r() * size * 0.4, 2.4, 'rgba(255,255,255,0.5)');
  g.restore();
}

// A little crab with raised claws.
export function crab(g, x, y, size, color, dark) {
  g.save(); g.translate(x, y);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      strokePath(g, [[s * size * 0.7, size * 0.15 + i * size * 0.16],
        [s * size * 1.25, size * 0.3 + i * size * 0.2],
        [s * size * 1.45, size * 0.62 + i * size * 0.16]], dark, 4.5);
    }
    // claw arm + pincer
    strokePath(g, [[s * size * 0.55, -size * 0.25], [s * size * 1.05, -size * 0.72]], color, 6);
    ellipse(g, s * size * 1.18, -size * 0.88, size * 0.34, size * 0.24, s * -0.6, color);
    poly(g, [[s * size * 1.3, -size * 1.05], [s * size * 1.62, -size * 1.28], [s * size * 1.42, -size * 0.82]], color);
  }
  ellipse(g, 0, 0, size, size * 0.62, 0, color);
  ellipse(g, 0, -size * 0.22, size * 0.66, size * 0.3, 0, 'rgba(255,255,255,0.28)');
  for (const s of [-1, 1]) {
    strokePath(g, [[s * size * 0.22, -size * 0.5], [s * size * 0.3, -size * 0.85]], dark, 3.5);
    disc(g, s * size * 0.32, -size * 0.92, size * 0.13, '#ffffff');
    disc(g, s * size * 0.32, -size * 0.92, size * 0.065, '#17323a');
  }
  g.beginPath(); g.arc(0, size * 0.08, size * 0.26, 0.35, Math.PI - 0.35);
  g.strokeStyle = dark; g.lineWidth = 3; g.stroke();
  g.restore();
}

// A cluster of glowing crystals.
export function crystals(g, x, y, size, color, light, seed = 6, count = 5) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const cx = x + (i - (count - 1) / 2) * size * 0.42 + (r() - 0.5) * 8;
    const h = size * (0.7 + r() * 0.9);
    const wdt = size * 0.2;
    const lean = (r() - 0.5) * size * 0.3;
    poly(g, [[cx - wdt, y], [cx + lean, y - h], [cx + wdt, y]], color);
    poly(g, [[cx, y], [cx + lean, y - h], [cx + wdt, y]], light);
    disc(g, cx + lean, y - h, 2.6, 'rgba(255,255,255,0.9)');
  }
}

// A treasure chest, lid open on gold or shut with a padlock.
export function treasureChest(g, x, y, size, open) {
  g.save(); g.translate(x, y);
  const w = size * 2, h = size * 1.05;
  if (open) {
    const glow = g.createRadialGradient(0, -h * 0.4, 4, 0, -h * 0.4, size * 1.7);
    glow.addColorStop(0, 'rgba(255,214,90,0.75)'); glow.addColorStop(1, 'rgba(255,214,90,0)');
    disc(g, 0, -h * 0.4, size * 1.7, glow);
    // lid thrown back
    g.save(); g.translate(-w / 2, -h * 0.42); g.rotate(-2.35);
    rr(g, 0, -h * 0.42, w, h * 0.42, 8); g.fillStyle = '#7a4a26'; g.fill();
    rr(g, w * 0.42, -h * 0.42, w * 0.16, h * 0.42, 3); g.fillStyle = '#c9973f'; g.fill();
    g.restore();
    // gold mound
    ellipse(g, 0, -h * 0.42, w * 0.46, h * 0.3, 0, '#ffd34d');
    const r = rng(23);
    for (let i = 0; i < 16; i++) {
      disc(g, (r() - 0.5) * w * 0.8, -h * 0.42 - r() * h * 0.22, 4 + r() * 4, r() > 0.4 ? '#ffdf7e' : '#f0b93c');
    }
    disc(g, -w * 0.2, -h * 0.62, 6, '#ff5d7d'); disc(g, w * 0.24, -h * 0.58, 5.5, '#4dd8ff');
    disc(g, w * 0.02, -h * 0.7, 5, '#9dff70');
  } else {
    // domed lid
    g.beginPath();
    g.moveTo(-w / 2, -h * 0.42);
    g.bezierCurveTo(-w / 2, -h * 1.05, w / 2, -h * 1.05, w / 2, -h * 0.42);
    g.closePath(); g.fillStyle = '#8a562c'; g.fill();
    rr(g, -w * 0.08, -h * 0.98, w * 0.16, h * 0.56, 3); g.fillStyle = '#c9973f'; g.fill();
  }
  // body
  rr(g, -w / 2, -h * 0.42, w, h * 0.85, 7); g.fillStyle = '#96622f'; g.fill();
  for (const px of [-w * 0.36, 0, w * 0.36]) {
    strokePath(g, [[px, -h * 0.4], [px, h * 0.4]], 'rgba(60,32,10,0.45)', 3);
  }
  rr(g, -w / 2, -h * 0.46, w, h * 0.13, 4); g.fillStyle = '#c9973f'; g.fill();
  rr(g, -w / 2, h * 0.3, w, h * 0.13, 4); g.fillStyle = '#c9973f'; g.fill();
  if (!open) {
    rr(g, -11, -h * 0.4, 22, 26, 5); g.fillStyle = '#e8b84b'; g.fill();
    disc(g, 0, -h * 0.4 + 11, 4.5, '#6b4a12');
    rr(g, -2.4, -h * 0.4 + 12, 4.8, 9, 2); g.fillStyle = '#6b4a12'; g.fill();
  }
  g.restore();
}

// A ship's anchor half-buried in sand.
export function anchor(g, x, y, size, color = '#46586a') {
  g.save(); g.translate(x, y); g.rotate(0.32);
  g.beginPath(); g.arc(0, -size * 0.95, size * 0.2, 0, TAU);
  g.strokeStyle = color; g.lineWidth = size * 0.11; g.stroke();
  strokePath(g, [[0, -size * 0.78], [0, size * 0.72]], color, size * 0.13);
  strokePath(g, [[-size * 0.52, -size * 0.52], [size * 0.52, -size * 0.52]], color, size * 0.11);
  g.beginPath(); g.arc(0, size * 0.1, size * 0.78, Math.PI * 0.12, Math.PI * 0.88);
  g.strokeStyle = color; g.lineWidth = size * 0.13; g.stroke();
  poly(g, [[-size * 0.95, size * 0.34], [-size * 0.62, size * 0.16], [-size * 0.6, size * 0.55]], color);
  poly(g, [[size * 0.95, size * 0.34], [size * 0.62, size * 0.16], [size * 0.6, size * 0.55]], color);
  g.restore();
}

// A wooden barrel with iron hoops.
export function barrel(g, x, y, size) {
  g.save(); g.translate(x, y);
  g.beginPath();
  g.moveTo(-size * 0.72, -size);
  g.bezierCurveTo(-size * 1.0, -size * 0.3, -size * 1.0, size * 0.3, -size * 0.72, size);
  g.lineTo(size * 0.72, size);
  g.bezierCurveTo(size * 1.0, size * 0.3, size * 1.0, -size * 0.3, size * 0.72, -size);
  g.closePath(); g.fillStyle = '#8a5a30'; g.fill();
  g.save(); g.clip();
  for (const px of [-0.45, -0.15, 0.15, 0.45]) {
    strokePath(g, [[px * size, -size], [px * size * 1.25, 0], [px * size, size]], 'rgba(56,30,8,0.5)', 3);
  }
  ellipse(g, -size * 0.3, -size * 0.3, size * 0.4, size * 0.75, 0.15, 'rgba(255,220,170,0.22)');
  g.restore();
  for (const py of [-0.78, 0, 0.78]) {
    g.beginPath(); g.ellipse(0, py * size, size * (py === 0 ? 0.99 : 0.88), size * 0.13, 0, 0, Math.PI);
    g.strokeStyle = '#3d4a57'; g.lineWidth = 5; g.stroke();
  }
  ellipse(g, 0, -size, size * 0.72, size * 0.17, 0, '#a9713d');
  g.restore();
}

// A corked bottle holding a rolled message.
export function messageBottle(g, x, y, size, rot = 0.5) {
  g.save(); g.translate(x, y); g.rotate(rot);
  rr(g, -size * 0.32, -size * 0.55, size * 0.64, size * 1.25, size * 0.26);
  g.fillStyle = 'rgba(120,220,190,0.4)'; g.fill();
  g.strokeStyle = 'rgba(210,255,240,0.8)'; g.lineWidth = 2.4; g.stroke();
  rr(g, -size * 0.14, -size * 0.95, size * 0.28, size * 0.45, 4);
  g.fillStyle = 'rgba(120,220,190,0.4)'; g.fill(); g.stroke();
  rr(g, -size * 0.15, -size * 1.12, size * 0.3, size * 0.22, 3);
  g.fillStyle = '#c9a061'; g.fill();
  rr(g, -size * 0.17, -size * 0.3, size * 0.34, size * 0.8, size * 0.15);
  g.fillStyle = '#f4e3bb'; g.fill();
  strokePath(g, [[-size * 0.1, -size * 0.12], [size * 0.1, -size * 0.12]], '#b08b4f', 2);
  strokePath(g, [[-size * 0.1, size * 0.06], [size * 0.06, size * 0.06]], '#b08b4f', 2);
  g.restore();
}

// A round brass porthole, lit from inside or dark.
export function porthole(g, x, y, r, lit) {
  disc(g, x, y, r, '#c9973f');
  disc(g, x, y, r * 0.78, lit ? '#ffe9a3' : '#17394d');
  if (lit) {
    const glow = g.createRadialGradient(x, y, 2, x, y, r * 2.2);
    glow.addColorStop(0, 'rgba(255,224,140,0.5)'); glow.addColorStop(1, 'rgba(255,224,140,0)');
    disc(g, x, y, r * 2.2, glow);
    disc(g, x, y, r * 0.78, '#ffe9a3');
    ellipse(g, x - r * 0.2, y - r * 0.25, r * 0.3, r * 0.16, -0.5, 'rgba(255,255,255,0.75)');
  } else {
    ellipse(g, x - r * 0.2, y - r * 0.3, r * 0.34, r * 0.15, -0.5, 'rgba(180,225,255,0.35)');
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    disc(g, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.09, '#8a6420');
  }
}

// A ship's wheel with eight spokes; rot turns it.
export function shipWheel(g, x, y, r, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    strokePath(g, [[Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2],
      [Math.cos(a) * r * 1.22, Math.sin(a) * r * 1.22]], '#7a4a26', r * 0.13);
    disc(g, Math.cos(a) * r * 1.26, Math.sin(a) * r * 1.26, r * 0.1, '#96622f');
  }
  g.beginPath(); g.arc(0, 0, r, 0, TAU);
  g.strokeStyle = '#8a562c'; g.lineWidth = r * 0.17; g.stroke();
  g.beginPath(); g.arc(0, 0, r * 0.55, 0, TAU);
  g.strokeStyle = 'rgba(122,74,38,0.75)'; g.lineWidth = r * 0.09; g.stroke();
  disc(g, 0, 0, r * 0.24, '#c9973f');
  disc(g, 0, 0, r * 0.1, '#6b4a12');
  g.restore();
}

// A waving pennant flag on a pole.
export function pennant(g, x, y, size, color, t) {
  strokePath(g, [[x, y], [x, y - size * 1.7]], '#5d4630', 5);
  disc(g, x, y - size * 1.74, 5, '#ffd34d');
  const wave = Math.sin(t * 3.2) * size * 0.08;
  g.beginPath();
  g.moveTo(x, y - size * 1.66);
  g.quadraticCurveTo(x + size * 0.55, y - size * 1.58 + wave, x + size * 1.15, y - size * 1.4 + wave);
  g.quadraticCurveTo(x + size * 0.55, y - size * 1.24 + wave * 0.5, x, y - size * 1.18);
  g.closePath(); g.fillStyle = color; g.fill();
  disc(g, x + size * 0.34, y - size * 1.42 + wave * 0.4, size * 0.11, 'rgba(255,255,255,0.9)');
}

// A glowing mushroom for the grotto floor.
export function glowShroom(g, x, y, size, cap, glow) {
  const halo = g.createRadialGradient(x, y - size * 0.5, 2, x, y - size * 0.5, size * 1.9);
  halo.addColorStop(0, glow); halo.addColorStop(1, 'rgba(0,0,0,0)');
  disc(g, x, y - size * 0.5, size * 1.9, halo);
  g.beginPath();
  g.moveTo(x - size * 0.2, y);
  g.quadraticCurveTo(x - size * 0.12, y - size * 0.6, x, y - size * 0.62);
  g.quadraticCurveTo(x + size * 0.12, y - size * 0.6, x + size * 0.2, y);
  g.closePath(); g.fillStyle = '#e8e2f4'; g.fill();
  g.beginPath();
  g.moveTo(x - size * 0.72, y - size * 0.5);
  g.bezierCurveTo(x - size * 0.6, y - size * 1.25, x + size * 0.6, y - size * 1.25, x + size * 0.72, y - size * 0.5);
  g.quadraticCurveTo(x, y - size * 0.28, x - size * 0.72, y - size * 0.5);
  g.closePath(); g.fillStyle = cap; g.fill();
  disc(g, x - size * 0.3, y - size * 0.82, size * 0.1, 'rgba(255,255,255,0.85)');
  disc(g, x + size * 0.22, y - size * 0.95, size * 0.08, 'rgba(255,255,255,0.8)');
  disc(g, x + size * 0.05, y - size * 0.66, size * 0.07, 'rgba(255,255,255,0.75)');
}

// A snail with a spiral shell, for the grotto ledge.
export function snail(g, x, y, size, shellColor, band) {
  g.save(); g.translate(x, y);
  ellipse(g, size * 0.25, size * 0.32, size * 0.85, size * 0.3, 0, '#cdbcf0');
  ellipse(g, size * 0.95, size * 0.05, size * 0.3, size * 0.36, 0.2, '#cdbcf0');
  for (const s of [-1, 1]) {
    strokePath(g, [[size * 0.95 + s * size * 0.12, -size * 0.28],
      [size * 1.05 + s * size * 0.2, -size * 0.72]], '#cdbcf0', 4);
    disc(g, size * 1.05 + s * size * 0.2, -size * 0.76, size * 0.09, '#3a2d5e');
  }
  disc(g, -size * 0.25, -size * 0.25, size * 0.78, shellColor);
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.arc(-size * 0.25, -size * 0.25, size * (0.6 - i * 0.18), 0.6 + i, 5.4 + i * 0.4);
    g.strokeStyle = band; g.lineWidth = 4.5; g.stroke();
  }
  disc(g, -size * 0.25, -size * 0.25, size * 0.1, band);
  g.restore();
}

// Distant silhouette fish drifting in the blue (same on both panels).
export function farFish(g, w, h, seed, color, t) {
  const r = rng(seed);
  for (let i = 0; i < 14; i++) {
    const x = ((r() + t * 0.004 * (0.5 + r())) % 1) * (w + 80) - 40;
    const y = 40 + r() * h * 0.55;
    const s = 7 + r() * 13;
    const dir = r() > 0.5 ? 1 : -1;
    g.save(); g.translate(x, y); g.scale(dir, 1);
    ellipse(g, 0, 0, s, s * 0.42, 0, color);
    poly(g, [[-s * 0.8, 0], [-s * 1.5, -s * 0.55], [-s * 1.5, s * 0.55]], color);
    g.restore();
  }
}

// Floating plankton motes catching the light.
export function motes(g, w, h, seed, t, count = 46) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = (r() * w + Math.sin(t * 0.5 + i) * 6 + w) % w;
    const y = (r() * h + Math.cos(t * 0.35 + i * 1.3) * 5 + h) % h;
    disc(g, x, y, 0.9 + r() * 1.9, `rgba(220,245,255,${0.16 + r() * 0.3})`);
  }
}
