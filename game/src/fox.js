// Ember & the Lantern Fox — the fox spirit herself.
// Painted in code as a sitting fox with a readable silhouette: big ears, a
// white chest, a curled tail tipped in ember gold. She breathes, blinks and
// watches the player's cursor.

export function paintLanternFox(ctx, puzzle, time) {
  const cx = 600;
  const baseY = 548;
  const breathing = Math.sin(time / 900) * 2;
  const blink = (time % 3600) < 140 ? 0.25 : 1;

  ctx.save();
  ctx.translate(cx, baseY);

  // Soft shadow under the fox.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 74, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Curled tail, sweeping right, ember-tipped.
  ctx.save();
  ctx.rotate(0.12);
  ctx.fillStyle = '#c96a2e';
  ctx.beginPath();
  ctx.ellipse(52, -8, 46, 20, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.ellipse(88, -26, 20, 13, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Haunches and sitting body.
  ctx.fillStyle = '#c96a2e';
  ctx.beginPath();
  ctx.ellipse(0, -34 + breathing * 0.4, 46, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  // White chest.
  ctx.fillStyle = '#fdf3dc';
  ctx.beginPath();
  ctx.ellipse(-4, -30 + breathing * 0.4, 26, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  // Front paws tucked together.
  ctx.fillStyle = '#a34a24';
  ctx.beginPath();
  ctx.ellipse(-14, 2, 10, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(8, 2, 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head.
  const headY = -96 + breathing * 0.4;
  ctx.fillStyle = '#c96a2e';
  ctx.beginPath();
  ctx.ellipse(0, headY, 34, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ears, tall and dark-tipped.
  ctx.fillStyle = '#c96a2e';
  ctx.beginPath();
  ctx.moveTo(-26, headY - 18);
  ctx.lineTo(-32, headY - 52);
  ctx.lineTo(-8, headY - 28);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(26, headY - 18);
  ctx.lineTo(32, headY - 52);
  ctx.lineTo(8, headY - 28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a1c10';
  ctx.beginPath();
  ctx.moveTo(-27, headY - 30);
  ctx.lineTo(-31, headY - 48);
  ctx.lineTo(-16, headY - 32);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(27, headY - 30);
  ctx.lineTo(31, headY - 48);
  ctx.lineTo(16, headY - 32);
  ctx.closePath();
  ctx.fill();
  // Inner ears.
  ctx.fillStyle = '#f3c9a0';
  ctx.beginPath();
  ctx.moveTo(-24, headY - 24);
  ctx.lineTo(-28, headY - 44);
  ctx.lineTo(-13, headY - 28);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(24, headY - 24);
  ctx.lineTo(28, headY - 44);
  ctx.lineTo(13, headY - 28);
  ctx.closePath();
  ctx.fill();

  // White muzzle and dark nose.
  ctx.fillStyle = '#fdf3dc';
  ctx.beginPath();
  ctx.ellipse(0, headY + 14, 18, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241408';
  ctx.beginPath();
  ctx.ellipse(0, headY + 8, 6, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes: amber, blinking, following the story's mood.
  const eyeColour = puzzle.won ? '#ffd98a' : '#ffb347';
  ctx.fillStyle = '#241408';
  ctx.beginPath();
  ctx.ellipse(-13, headY - 4, 5.5, 6.5 * blink, 0, 0, Math.PI * 2);
  ctx.ellipse(13, headY - 4, 5.5, 6.5 * blink, 0, 0, Math.PI * 2);
  ctx.fill();
  if (blink > 0.5) {
    ctx.fillStyle = eyeColour;
    ctx.beginPath();
    ctx.arc(-12, headY - 5, 2, 0, Math.PI * 2);
    ctx.arc(14, headY - 5, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // A tiny ember glow on her forehead when the lantern is lit — she is the
  // lantern's keeper, and the light answers her.
  if (puzzle.lanternLit) {
    const glow = 0.6 + 0.4 * Math.sin(time / 300);
    ctx.globalAlpha = glow;
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath();
    ctx.arc(0, headY - 26, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}
