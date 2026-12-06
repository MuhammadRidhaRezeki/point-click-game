// Ember & the Lantern Fox — the three hotspots and the scenery spots.
// A hotspot is a circle in the scene with a label, a gentle pulsing ring
// and a "solved" look once its puzzle beat is done.

export const HOTSPOT_LABELS = {
  lantern: 'Stone Lantern — light it',
  bell: 'Shrine Bell — ring it',
  door: 'Old Wooden Door — unlock it',
};

export function hotspotLabelAt(id) {
  return HOTSPOT_LABELS[id] || id;
}

// Scenery the player can inspect for flavour (mushrooms, pond).
export const SCENERY = [
  { id: 'mushrooms', x: 302, y: 622, radius: 52 },
  { id: 'pond', x: 175, y: 545, radius: 120 },
];

function paintHotspotRing(ctx, spot, puzzle, time, hovered) {
  const done =
    (spot.id === 'lantern' && puzzle.lanternLit) ||
    (spot.id === 'bell' && puzzle.bellRung) ||
    (spot.id === 'door' && puzzle.doorOpen);
  const pulse = 0.55 + 0.35 * Math.sin(time / 420 + spot.phase);
  ctx.save();
  ctx.strokeStyle = done ? 'rgba(255, 217, 138, 0.9)' : `rgba(255, 217, 138, ${pulse})`;
  ctx.lineWidth = hovered ? 4 : 3;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -time / 60;
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, spot.radius + (hovered ? 6 : 0), 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // A small glowing dot at the ring's top so the ring reads as "click me".
  const dotAngle = -Math.PI / 2 + Math.sin(time / 600 + spot.phase) * 0.5;
  ctx.fillStyle = done ? '#ffe9a8' : '#ffd98a';
  ctx.beginPath();
  ctx.arc(
    spot.x + Math.cos(dotAngle) * (spot.radius + (hovered ? 6 : 0)),
    spot.y + Math.sin(dotAngle) * (spot.radius + (hovered ? 6 : 0)),
    hovered ? 6 : 4.5,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  // Label plate under the ring.
  ctx.font = 'bold 16px Georgia, serif';
  const label = HOTSPOT_LABELS[spot.id];
  const width = ctx.measureText(label).width + 20;
  const labelY = spot.y + spot.radius + 14;
  ctx.fillStyle = done ? 'rgba(46, 30, 4, 0.85)' : 'rgba(20, 10, 4, 0.78)';
  ctx.beginPath();
  ctx.roundRect(spot.x - width / 2, labelY, width, 26, 8);
  ctx.fill();
  ctx.fillStyle = done ? '#ffe9a8' : '#ffd98a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, spot.x, labelY + 14);
  ctx.restore();
}

export const HOTSPOTS = [
  {
    id: 'lantern',
    x: 420,
    y: 458,
    radius: 54,
    phase: 0,
    paint(ctx, puzzle, time, hovered) {
      paintHotspotRing(ctx, this, puzzle, time, hovered);
    },
  },
  {
    id: 'bell',
    x: 1085,
    y: 235,
    radius: 52,
    phase: 2.1,
    paint(ctx, puzzle, time, hovered) {
      paintHotspotRing(ctx, this, puzzle, time, hovered);
    },
  },
  {
    id: 'door',
    x: 838,
    y: 369,
    radius: 62,
    phase: 4.2,
    paint(ctx, puzzle, time, hovered) {
      paintHotspotRing(ctx, this, puzzle, time, hovered);
    },
  },
];

export function hotspotAt(x, y, puzzle) {
  for (const spot of HOTSPOTS) {
    if (Math.hypot(x - spot.x, y - spot.y) <= spot.radius + 8) return spot;
  }
  return null;
}
