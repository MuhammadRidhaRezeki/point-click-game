// Ember & the Lantern Fox — tiny synthesized sounds.
// No audio files: every chime is a WebAudio oscillator, created only after
// the player's first click, so the game stays silent until it is played.

let audioContext = null;

function ensureAudioContext() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  } catch {
    return null;
  }
  return audioContext;
}

function playTone(frequency, startAt, duration, volume, wave) {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = wave || 'sine';
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, ctx.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(ctx.currentTime + startAt);
  oscillator.stop(ctx.currentTime + startAt + duration + 0.05);
}

export function playChime() {
  playTone(660, 0, 0.35, 0.12, 'sine');
  playTone(990, 0.08, 0.4, 0.08, 'sine');
}

export function playBellTone() {
  playTone(392, 0, 1.4, 0.16, 'triangle');
  playTone(587, 0.05, 1.2, 0.1, 'sine');
  playTone(784, 0.12, 1.0, 0.07, 'sine');
}

export function playWinArpeggio() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((note, index) => playTone(note, index * 0.14, 0.6, 0.12, 'sine'));
}
