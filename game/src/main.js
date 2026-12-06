// Ember & the Lantern Fox — bootstrap, game loop and input routing.
// Owns the canvas, the animation clock and the click/keyboard wiring; the
// painting lives in scene.js and fox.js, the rules in puzzle.js.

import { PuzzleState } from './puzzle.js';
import { paintForestScene } from './scene.js';
import { paintLanternFox } from './fox.js';
import { HOTSPOTS, SCENERY, hotspotAt, hotspotLabelAt } from './hotspots.js';
import { paintInventoryStrip, inventorySlotAt, INVENTORY_ITEMS } from './inventory.js';
import { DialogueBox } from './dialogue.js';
import { playChime, playBellTone, playWinArpeggio } from './sound.js';

const CANVAS_WIDTH = 1280;
const CANVAS_HEIGHT = 720;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const puzzle = new PuzzleState();
const dialogue = new DialogueBox();
let introOpen = true;
let hover = null; // { kind: 'hotspot'|'item'|'button', id } | null
let mouse = { x: 0, y: 0 };
let clock = 0;
let lastFrame = 0;
let winJinglePlayed = false;

const OPENING_LINE =
  'A little fox spirit guards this shrine. "The lantern is dark, friend — and the door will not open until the forest wakes."';

function startFreshGame() {
  puzzle.reset();
  dialogue.say(OPENING_LINE);
  introOpen = false;
  winJinglePlayed = false;
}

// Screenshot staging: ?shot=start | lit | bell | win jumps the real state
// machine to a state the player can reach by playing, so screenshots show
// genuine game states. Plain play (no query) always starts at the beginning.
function applyShotParam() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) {
    dialogue.say(OPENING_LINE);
    return;
  }
  introOpen = false;
  if (shot === 'start') {
    dialogue.say(OPENING_LINE);
  } else if (shot === 'lit') {
    puzzle.lanternLit = true;
    puzzle.emberSpent = true;
    puzzle.moves = 1;
    dialogue.say('The ember catches! Golden light spills across the shrine.');
  } else if (shot === 'bell') {
    puzzle.lanternLit = true;
    puzzle.emberSpent = true;
    puzzle.bellRung = true;
    puzzle.moves = 2;
    dialogue.say('DONG! The bell rings out — and somewhere deep in the forest, something answers.');
  } else if (shot === 'win') {
    puzzle.lanternLit = true;
    puzzle.emberSpent = true;
    puzzle.bellRung = true;
    puzzle.doorOpen = true;
    puzzle.keySpent = true;
    puzzle.won = true;
    puzzle.moves = 3;
    dialogue.say('The brass key turns with a click — the shrine door swings open!');
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

function refreshHover(point) {
  mouse = point;
  if (introOpen) {
    hover = pointInBeginButton(point) ? { kind: 'button', id: 'begin' } : null;
    return;
  }
  if (puzzle.won) {
    hover = pointInRestartButton(point) ? { kind: 'button', id: 'restart' } : null;
    return;
  }
  const slot = inventorySlotAt(point.x, point.y);
  if (slot) {
    hover = { kind: 'item', id: slot };
    return;
  }
  const spot = hotspotAt(point.x, point.y, puzzle);
  if (spot) {
    hover = { kind: 'hotspot', id: spot.id };
    return;
  }
  hover = null;
}

function handleClick(point) {
  if (introOpen) {
    if (pointInBeginButton(point)) {
      playChime();
      startFreshGame();
    }
    return;
  }
  if (puzzle.won) {
    if (pointInRestartButton(point)) {
      playChime();
      startFreshGame();
    }
    return;
  }
  const slot = inventorySlotAt(point.x, point.y);
  if (slot) {
    const item = INVENTORY_ITEMS.find((entry) => entry.id === slot);
    if (item && !item.used(puzzle)) {
      puzzle.selectedItem = puzzle.selectedItem === slot ? null : slot;
      playChime();
      dialogue.say(
        puzzle.selectedItem === 'ember'
          ? 'You hold the ember stone. It is warm as a heartbeat. Where will you carry its spark?'
          : 'You hold the brass key. It is old, heavy, and smells faintly of rain.',
      );
    } else {
      dialogue.say('That has already done its work — it rests now.');
    }
    return;
  }
  const spot = hotspotAt(point.x, point.y, puzzle);
  if (spot) {
    const line = puzzle.useHotspot(spot.id);
    dialogue.say(line);
    if (spot.id === 'lantern' && puzzle.lanternLit) playChime();
    if (spot.id === 'bell' && puzzle.bellRung) playBellTone();
    if (spot.id === 'door' && puzzle.won) playWinArpeggio();
    return;
  }
  const scenery = SCENERY.find(
    (place) => Math.hypot(point.x - place.x, point.y - place.y) < place.radius,
  );
  if (scenery) {
    dialogue.say(puzzle.inspectScenery(scenery.id));
  }
}

function pointInBeginButton(point) {
  return point.x >= 500 && point.x <= 780 && point.y >= 470 && point.y <= 530;
}

function pointInRestartButton(point) {
  return point.x >= 520 && point.x <= 760 && point.y >= 470 && point.y <= 530;
}

function paintIntroOverlay(time) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 6, 26, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('Ember & the Lantern Fox', CANVAS_WIDTH / 2, 250);
  ctx.fillStyle = '#f3e6c8';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('A tiny point-and-click tale of a shrine at dusk', CANVAS_WIDTH / 2, 300);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Light the lantern. Ring the bell. Open the door.', CANVAS_WIDTH / 2, 340);
  ctx.fillText('Click a hotspot — or pick an item from your pack first.', CANVAS_WIDTH / 2, 372);
  const pulse = 0.75 + 0.25 * Math.sin(time / 350);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#e8a34c';
  roundRect(500, 470, 280, 60, 14);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#2a1608';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Begin the tale', CANVAS_WIDTH / 2, 508);
  ctx.restore();
}

function paintWinOverlay(time) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 10, 2, 0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('The shrine wakes!', CANVAS_WIDTH / 2, 250);
  ctx.fillStyle = '#fff3d0';
  ctx.font = '24px Georgia, serif';
  ctx.fillText(`The lantern burns, the bell has sung, the door stands open —`, CANVAS_WIDTH / 2, 300);
  ctx.fillText(`and the Lantern Fox bows to you. ${puzzle.moves} clicks, little traveller.`, CANVAS_WIDTH / 2, 336);
  const pulse = 0.75 + 0.25 * Math.sin(time / 350);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#e8a34c';
  roundRect(520, 470, 240, 60, 14);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#2a1608';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Play again', CANVAS_WIDTH / 2, 508);
  ctx.restore();
}

function roundRect(x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function paintFrame(time) {
  paintForestScene(ctx, puzzle, time);
  paintLanternFox(ctx, puzzle, time);
  // Hotspot rings and labels float over the scene.
  for (const spot of HOTSPOTS) {
    spot.paint(ctx, puzzle, time, hover && hover.kind === 'hotspot' && hover.id === spot.id);
  }
  dialogue.paint(ctx, time);
  paintInventoryStrip(ctx, puzzle, hover);
  // Hover tooltip: the cursor says what answers back.
  if (hover && hover.kind === 'hotspot') {
    const label = hotspotLabelAt(hover.id);
    ctx.save();
    ctx.font = 'bold 17px Georgia, serif';
    const width = ctx.measureText(label).width + 24;
    const x = Math.min(Math.max(mouse.x + 14, 8), CANVAS_WIDTH - width - 8);
    const y = Math.min(mouse.y + 18, CANVAS_HEIGHT - 40);
    ctx.fillStyle = 'rgba(20, 10, 4, 0.88)';
    roundRect(x, y, width, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 12, y + 16);
    ctx.restore();
  }
  if (introOpen) paintIntroOverlay(time);
  if (puzzle.won) {
    if (!winJinglePlayed) {
      playWinArpeggio();
      winJinglePlayed = true;
    }
    paintWinOverlay(time);
  }
}

function frameLoop(timestamp) {
  clock = timestamp;
  const delta = Math.min(timestamp - lastFrame, 100);
  lastFrame = timestamp;
  dialogue.tick(delta);
  paintFrame(clock);
  requestAnimationFrame(frameLoop);
}

canvas.addEventListener('mousemove', (event) => refreshHover(canvasPoint(event)));
canvas.addEventListener('click', (event) => handleClick(canvasPoint(event)));
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' || event.key === 'r' || event.key === 'R') startFreshGame();
  if (event.key === '1') puzzle.selectedItem = puzzle.selectedItem === 'ember' ? null : 'ember';
  if (event.key === '2') puzzle.selectedItem = puzzle.selectedItem === 'key' ? null : 'key';
});

canvas.style.cursor = 'default';
const cursorWatcher = setInterval(() => {
  canvas.style.cursor = hover ? 'pointer' : 'default';
}, 120);

applyShotParam();
requestAnimationFrame((timestamp) => {
  lastFrame = timestamp;
  frameLoop(timestamp);
});

// Headless play-test hook: the same clicks a player makes, callable from a
// test driver. Not part of the visible game.
window.__ember = {
  puzzle,
  dialogue,
  clickAt(x, y) {
    handleClick({ x, y });
  },
  state() {
    return {
      lanternLit: puzzle.lanternLit,
      bellRung: puzzle.bellRung,
      doorOpen: puzzle.doorOpen,
      won: puzzle.won,
      moves: puzzle.moves,
      line: dialogue.currentLine,
    };
  },
};
