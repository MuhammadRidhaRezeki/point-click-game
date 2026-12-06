// Ember & the Lantern Fox — the painted forest scene.
// Everything is drawn in code: a dusk sky, a moon, layered tree lines, a
// pond, mushrooms, and the little wooden shrine the story is about.

const SKY_TOP = '#2b1b4d';
const SKY_MID = '#7a3d63';
const SKY_LOW = '#e08a4e';

function paintDuskSky(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, SKY_TOP);
  sky.addColorStop(0.55, SKY_MID);
  sky.addColorStop(1, SKY_LOW);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 470);

  // Early stars, fading in as the sky darkens upward.
  ctx.save();
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % 1280;
    const y = (i * 97) % 180;
    const twinkle = 0.35 + 0.3 * Math.sin(time / 700 + i * 1.7);
    ctx.globalAlpha = twinkle * (1 - y / 260);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(x, y, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // A low harvest moon with a soft halo.
  const halo = ctx.createRadialGradient(1085, 92, 8, 1085, 92, 90);
  halo.addColorStop(0, 'rgba(255, 236, 180, 0.85)');
  halo.addColorStop(0.35, 'rgba(255, 220, 150, 0.25)');
  halo.addColorStop(1, 'rgba(255, 220, 150, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(985, -8, 200, 200);
  ctx.fillStyle = '#ffedbb';
  ctx.beginPath();
  ctx.arc(1085, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 178, 110, 0.5)';
  ctx.beginPath();
  ctx.arc(1072, 84, 7, 0, Math.PI * 2);
  ctx.arc(1096, 104, 5, 0, Math.PI * 2);
  ctx.fill();
}

function paintDistantTrees(ctx) {
  // Far ridge: a soft purple silhouette.
  ctx.fillStyle = '#4a2b58';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  for (let x = 0; x <= 1280; x += 40) {
    const h = 400 + 26 * Math.sin(x / 130) + 14 * Math.sin(x / 47 + 2);
    ctx.lineTo(x, h);
  }
  ctx.lineTo(1280, 470);
  ctx.closePath();
  ctx.fill();

  // Nearer pines, darker, with trunks.
  ctx.fillStyle = '#33203f';
  for (let x = -20; x < 1300; x += 74) {
    const base = 452;
    const height = 66 + ((x * 37) % 41);
    ctx.beginPath();
    ctx.moveTo(x, base - height);
    ctx.lineTo(x - 26, base);
    ctx.lineTo(x + 26, base);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - 3, base - 12, 6, 14);
  }
}

function paintGround(ctx) {
  const ground = ctx.createLinearGradient(0, 440, 0, 720);
  ground.addColorStop(0, '#5a3a28');
  ground.addColorStop(0.5, '#3d2718');
  ground.addColorStop(1, '#241408');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 440, 1280, 280);

  // Fallen maple leaves scattered on the ground.
  const leafColours = ['#c96a2e', '#d99a35', '#a34a24', '#e0b13c'];
  for (let i = 0; i < 46; i++) {
    const x = (i * 211 + 40) % 1280;
    const y = 460 + ((i * 131) % 240);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i % 8) * 0.8);
    ctx.fillStyle = leafColours[i % leafColours.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function paintPond(ctx, time) {
  const shimmer = 0.5 + 0.2 * Math.sin(time / 900);
  ctx.save();
  ctx.fillStyle = '#1d2f4d';
  ctx.beginPath();
  ctx.ellipse(175, 545, 150, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(255, 214, 140, ${shimmer})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(175, 545, 118, 30, 0, 0.15, Math.PI - 0.4);
  ctx.fillStyle = 'rgba(255, 236, 180, 0.5)';
  ctx.beginPath();
  ctx.ellipse(120, 532, 46, 10, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintMushroomCluster(ctx) {
  const mushrooms = [
    { x: 300, y: 622, s: 1.0 },
    { x: 336, y: 632, s: 0.7 },
    { x: 268, y: 634, s: 0.55 },
  ];
  for (const m of mushrooms) {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.scale(m.s, m.s);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-5, -26, 10, 28);
    ctx.fillStyle = '#c94f2e';
    ctx.beginPath();
    ctx.arc(0, -26, 20, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3d0';
    ctx.beginPath();
    ctx.arc(-8, -36, 3.5, 0, Math.PI * 2);
    ctx.arc(6, -42, 3, 0, Math.PI * 2);
    ctx.arc(10, -30, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function paintShrine(ctx, puzzle, time) {
  // A small wooden shrine with a curved roof, standing right of centre.
  ctx.save();
  // Stone steps.
  ctx.fillStyle = '#6d6a72';
  ctx.fillRect(748, 428, 180, 12);
  ctx.fillStyle = '#7d7a84';
  ctx.fillRect(760, 416, 156, 12);
  // Timber walls.
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(762, 300, 152, 116);
  ctx.fillStyle = '#8d5a30';
  ctx.fillRect(762, 300, 152, 10);
  ctx.fillStyle = '#5e3619';
  ctx.fillRect(762, 300, 10, 116);
  ctx.fillRect(904, 300, 10, 116);
  // Curved roof, dark tiles with a warm rim.
  ctx.fillStyle = '#3a2430';
  ctx.beginPath();
  ctx.moveTo(730, 306);
  ctx.quadraticCurveTo(838, 238, 946, 306);
  ctx.lineTo(930, 318);
  ctx.quadraticCurveTo(838, 262, 746, 318);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d99a35';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(730, 306);
  ctx.quadraticCurveTo(838, 238, 946, 306);
  ctx.stroke();
  // The old wooden door, the goal of the whole tale.
  const doorX = 806;
  const doorY = 322;
  if (puzzle.doorOpen) {
    const glow = ctx.createRadialGradient(838, 380, 6, 838, 380, 130);
    glow.addColorStop(0, 'rgba(255, 214, 120, 0.95)');
    glow.addColorStop(0.5, 'rgba(255, 180, 80, 0.45)');
    glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(700, 260, 280, 200);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(doorX, doorY, 64, 94);
    ctx.fillStyle = '#7a4a26';
    ctx.fillRect(doorX, doorY, 6, 94);
    ctx.save();
    ctx.translate(doorX + 64, doorY);
    ctx.fillStyle = '#4a2a12';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(26, 12);
    ctx.lineTo(26, 94);
    ctx.lineTo(0, 94);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#4a2a12';
    ctx.fillRect(doorX, doorY, 64, 94);
    ctx.strokeStyle = '#2a1608';
    ctx.lineWidth = 2;
    ctx.strokeRect(doorX + 3, doorY + 3, 58, 88);
    ctx.beginPath();
    ctx.moveTo(doorX + 32, doorY);
    ctx.lineTo(doorX + 32, doorY + 94);
    ctx.stroke();
    // Brass ring handle and a keyhole.
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(doorX + 48, doorY + 48, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#1c0e04';
    ctx.beginPath();
    ctx.arc(doorX + 32, doorY + 52, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Paper lanterns flanking the shrine, unlit until the story wakes.
  paintPaperLantern(ctx, 742, 330, puzzle.lanternLit, time);
  paintPaperLantern(ctx, 934, 330, puzzle.lanternLit, time);
  ctx.restore();
}

function paintPaperLantern(ctx, x, y, lit, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#2a1608';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, -30);
  ctx.stroke();
  const glow = lit ? 0.85 + 0.15 * Math.sin(time / 300) : 0;
  if (lit) {
    const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
    halo.addColorStop(0, `rgba(255, 190, 90, ${0.55 * glow})`);
    halo.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(-46, -46, 92, 92);
  }
  ctx.fillStyle = lit ? '#ffd98a' : '#c9b8a0';
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? '#a34a24' : '#6d5a44';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, -6, 13, 4, 0, 0, Math.PI);
  ctx.ellipse(0, 6, 13, 4, 0, 0, Math.PI);
  ctx.stroke();
  ctx.restore();
}

function paintStoneLantern(ctx, puzzle, time) {
  // The stone lantern: the first puzzle. Cold grey until the ember wakes it.
  ctx.save();
  ctx.translate(420, 0);
  ctx.fillStyle = '#5d5a60';
  ctx.fillRect(398, 520, 44, 10);
  ctx.fillRect(404, 496, 32, 24);
  ctx.fillStyle = '#6d6a72';
  ctx.fillRect(408, 452, 24, 44);
  ctx.fillStyle = '#7d7a84';
  ctx.beginPath();
  ctx.moveTo(396, 452);
  ctx.lineTo(444, 452);
  ctx.lineTo(432, 436);
  ctx.lineTo(408, 436);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a464e';
  ctx.beginPath();
  ctx.moveTo(402, 436);
  ctx.lineTo(438, 436);
  ctx.lineTo(428, 420);
  ctx.lineTo(412, 420);
  ctx.closePath();
  ctx.fill();
  // Fire chamber.
  if (puzzle.lanternLit) {
    const flicker = 0.8 + 0.2 * Math.sin(time / 160) * Math.sin(time / 47);
    const halo = ctx.createRadialGradient(420, 474, 6, 420, 474, 150);
    halo.addColorStop(0, `rgba(255, 196, 96, ${0.75 * flicker})`);
    halo.addColorStop(0.45, `rgba(255, 160, 60, ${0.3 * flicker})`);
    halo.addColorStop(1, 'rgba(255, 160, 60, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(270, 324, 300, 300);
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath();
    ctx.ellipse(420, 474, 12, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9a2e';
    ctx.beginPath();
    ctx.ellipse(420, 480, 7, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#1c1410';
    ctx.fillRect(412, 462, 16, 24);
  }
  ctx.restore();
}

function paintBellFrame(ctx, puzzle, time) {
  // A wooden bell frame at the right edge, the second puzzle.
  ctx.save();
  ctx.strokeStyle = '#4a2a12';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(1020, 440);
  ctx.lineTo(1020, 180);
  ctx.lineTo(1150, 180);
  ctx.lineTo(1150, 440);
  ctx.stroke();
  ctx.fillStyle = '#3a2430';
  ctx.beginPath();
  ctx.moveTo(1006, 186);
  ctx.lineTo(1164, 186);
  ctx.lineTo(1148, 158);
  ctx.lineTo(1022, 158);
  ctx.closePath();
  ctx.fill();
  // The bell itself, swaying gently after it is rung.
  const sway = puzzle.bellRung ? Math.sin(time / 500) * 0.06 : 0;
  ctx.translate(1085, 196);
  ctx.rotate(sway);
  ctx.fillStyle = '#c9a13c';
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(6, 0);
  ctx.lineTo(30, 58);
  ctx.quadraticCurveTo(0, 70, -30, 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(0, 58, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6a1e';
  ctx.beginPath();
  ctx.arc(0, 70, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintFireflies(ctx, time, lit) {
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const x = 120 + ((i * 173 + Math.sin(time / 1400 + i) * 40) % 1040);
    const y = 300 + ((i * 89) % 180) + Math.sin(time / 900 + i * 2) * 12;
    const glow = lit ? 0.9 : 0.35;
    ctx.globalAlpha = glow * (0.4 + 0.4 * Math.sin(time / 400 + i * 1.3));
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintForestScene(ctx, puzzle, time) {
  paintDuskSky(ctx, time);
  paintDistantTrees(ctx);
  paintGround(ctx);
  paintPond(ctx, time);
  paintMushroomCluster(ctx);
  paintShrine(ctx, puzzle, time);
  paintStoneLantern(ctx, puzzle, time);
  paintBellFrame(ctx, puzzle, time);
  paintFireflies(ctx, time, puzzle.lanternLit);
}
