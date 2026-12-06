// Ember & the Lantern Fox — the inventory strip.
// Two objects, always visible at the bottom of the screen: the ember stone
// and the brass key. Click one to hold it, click a hotspot to use it.

export const INVENTORY_ITEMS = [
  {
    id: 'ember',
    name: 'Ember Stone',
    hint: 'a warm spark',
    used: (puzzle) => puzzle.emberSpent,
  },
  {
    id: 'key',
    name: 'Brass Key',
    hint: 'old and heavy',
    used: (puzzle) => puzzle.keySpent,
  },
];

const STRIP_Y = 648;
const STRIP_HEIGHT = 72;
const SLOT_SIZE = 48;
const SLOT_Y = 660;
const SLOT_START_X = 120;
const SLOT_GAP = 132;

function paintEmberStoneIcon(ctx, x, y, size, dimmed, selected) {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);
  ctx.fillStyle = dimmed ? '#5a4a44' : '#8a3a22';
  ctx.beginPath();
  ctx.moveTo(-16, 10);
  ctx.lineTo(-10, -14);
  ctx.lineTo(6, -18);
  ctx.lineTo(17, -2);
  ctx.lineTo(10, 14);
  ctx.closePath();
  ctx.fill();
  if (!dimmed) {
    ctx.fillStyle = '#ff9a2e';
    ctx.beginPath();
    ctx.ellipse(-2, -2, 7, 5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(-2, -3, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintBrassKeyIcon(ctx, x, y, size, dimmed, selected) {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);
  ctx.rotate(-0.6);
  ctx.strokeStyle = dimmed ? '#7a6a44' : '#d9a441';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-12, 0, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(18, 0);
  ctx.moveTo(12, 0);
  ctx.lineTo(12, 8);
  ctx.moveTo(18, 0);
  ctx.lineTo(18, 8);
  ctx.stroke();
  ctx.restore();
}

function paintInventorySlot(ctx, item, index, puzzle, hover) {
  const x = SLOT_START_X + index * (SLOT_SIZE + SLOT_GAP);
  const y = SLOT_Y;
  const dimmed = item.used(puzzle);
  const selected = puzzle.selectedItem === item.id;
  const hovered = hover && hover.kind === 'item' && hover.id === item.id;

  ctx.save();
  ctx.fillStyle = selected ? '#e8a34c' : hovered ? '#5a3a22' : '#3a2412';
  ctx.strokeStyle = selected ? '#ffe9a8' : '#8a6a3a';
  ctx.lineWidth = selected ? 3 : 2;
  ctx.beginPath();
  ctx.roundRect(x, y, SLOT_SIZE, SLOT_SIZE, 10);
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = dimmed ? 0.45 : 1;
  if (item.id === 'ember') paintEmberStoneIcon(ctx, x, y, SLOT_SIZE, dimmed, selected);
  else paintBrassKeyIcon(ctx, x, y, SLOT_SIZE, dimmed, selected);
  ctx.globalAlpha = 1;
  // Name beside the slot, vertically centred, so the strip reads at a glance.
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = dimmed ? '#9a8a72' : '#f3e6c8';
  ctx.fillText(item.name, x + SLOT_SIZE + 10, y + SLOT_SIZE / 2);
  ctx.restore();
}

export function paintInventoryStrip(ctx, puzzle, hover) {
  ctx.save();
  // Wooden strip across the bottom of the screen.
  ctx.fillStyle = '#241408';
  ctx.fillRect(0, STRIP_Y, 1280, STRIP_HEIGHT);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(0, STRIP_Y, 1280, 4);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#d9b878';
  ctx.fillText('YOUR PACK', 24, STRIP_Y + STRIP_HEIGHT / 2);
  for (let i = 0; i < INVENTORY_ITEMS.length; i++) {
    paintInventorySlot(ctx, INVENTORY_ITEMS[i], i, puzzle, hover);
  }
  // The current objective, right-aligned, so the player always knows the goal.
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f3e6c8';
  const objective = puzzle.objectiveText();
  ctx.fillText(objective, 1256, STRIP_Y + 26);
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillStyle = '#c9a86a';
  ctx.fillText(
    puzzle.selectedItem
      ? `Holding: ${puzzle.selectedItem === 'ember' ? 'Ember Stone' : 'Brass Key'} — click a hotspot to use it`
      : 'Click an item to hold it · Esc to restart',
    1256,
    STRIP_Y + 50,
  );
  ctx.restore();
}

export function inventorySlotAt(x, y) {
  if (y < STRIP_Y || y > STRIP_Y + STRIP_HEIGHT) return null;
  for (let i = 0; i < INVENTORY_ITEMS.length; i++) {
    const slotX = SLOT_START_X + i * (SLOT_SIZE + SLOT_GAP);
    if (x >= slotX && x <= slotX + SLOT_SIZE && y >= SLOT_Y && y <= SLOT_Y + SLOT_SIZE) {
      return INVENTORY_ITEMS[i].id;
    }
  }
  return null;
}
