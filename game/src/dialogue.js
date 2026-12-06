// Ember & the Lantern Fox — the dialogue box.
// The fox speaks in a parchment bar above the inventory strip. Each line
// fades in, lingers while the player reads, and the fox remembers the last
// thing she said (dialogue.currentLine is the game's memory of the talk).

const BOX_X = 40;
const BOX_Y = 556;
const BOX_WIDTH = 1200;
const BOX_HEIGHT = 84;
const FADE_IN_MS = 350;
const LINE_HOLD_MS = 9000;

export class DialogueBox {
  constructor() {
    this.currentLine = '';
    this.shownAt = 0;
    this.lastLine = '';
  }

  say(line) {
    this.lastLine = this.currentLine;
    this.currentLine = line;
    this.shownAt = performance.now();
  }

  tick(delta) {
    // Lines linger; nothing to expire while the player is reading.
  }

  paint(ctx, time) {
    if (!this.currentLine) return;
    const age = performance.now() - this.shownAt;
    const alpha = Math.min(1, age / FADE_IN_MS);
    ctx.save();
    ctx.globalAlpha = alpha;
    // Parchment bar.
    ctx.fillStyle = 'rgba(24, 14, 4, 0.88)';
    ctx.beginPath();
    ctx.roundRect(BOX_X, BOX_Y, BOX_WIDTH, BOX_HEIGHT, 12);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.stroke();
    // The fox's portrait dot: a tiny amber ear-mark so the line reads as hers.
    ctx.fillStyle = '#c96a2e';
    ctx.beginPath();
    ctx.moveTo(BOX_X + 26, BOX_Y + 52);
    ctx.lineTo(BOX_X + 18, BOX_Y + 22);
    ctx.lineTo(BOX_X + 38, BOX_Y + 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c96a2e';
    ctx.beginPath();
    ctx.moveTo(BOX_X + 48, BOX_Y + 52);
    ctx.lineTo(BOX_X + 56, BOX_Y + 22);
    ctx.lineTo(BOX_X + 36, BOX_Y + 30);
    ctx.closePath();
    ctx.fill();
    // Speaker name + the line, wrapped to two lines at most.
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('LANTERN FOX', BOX_X + 72, BOX_Y + 26);
    ctx.fillStyle = '#fdf3dc';
    ctx.font = '19px Georgia, serif';
    const wrapped = wrapDialogueLine(ctx, this.currentLine, BOX_WIDTH - 96);
    wrapped.forEach((line, index) => {
      ctx.fillText(line, BOX_X + 72, BOX_Y + 52 + index * 24);
    });
    ctx.restore();
  }
}

function wrapDialogueLine(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}
