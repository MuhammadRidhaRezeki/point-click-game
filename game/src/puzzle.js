// Ember & the Lantern Fox — puzzle state machine.
// One small story in three beats: light the lantern, ring the bell, open the door.
// The fox remembers what the player has already done and answers accordingly.

export const PUZZLE_STEPS = ['lantern', 'bell', 'door'];

export class PuzzleState {
  constructor() {
    this.lanternLit = false;
    this.bellRung = false;
    this.doorOpen = false;
    this.won = false;
    this.selectedItem = null; // 'ember' | 'key' | null
    this.moves = 0;
    this.emberSpent = false;
    this.keySpent = false;
  }

  reset() {
    this.lanternLit = false;
    this.bellRung = false;
    this.doorOpen = false;
    this.won = false;
    this.selectedItem = null;
    this.moves = 0;
    this.emberSpent = false;
    this.keySpent = false;
  }

  stepsDone() {
    return (this.lanternLit ? 1 : 0) + (this.bellRung ? 1 : 0) + (this.doorOpen ? 1 : 0);
  }

  objectiveText() {
    if (this.won) return 'The shrine is awake — you did it!';
    if (!this.lanternLit) return 'Light the stone lantern with the ember stone.';
    if (!this.bellRung) return 'Ring the shrine bell to wake the forest.';
    if (!this.doorOpen) return 'Unlock the old wooden door with the brass key.';
    return '';
  }

  // The player clicked a hotspot while holding (or not holding) an inventory item.
  // Returns the dialogue line the fox speaks in reply.
  useHotspot(hotspotId) {
    this.moves += 1;
    if (hotspotId === 'lantern') return this.useLantern();
    if (hotspotId === 'bell') return this.useBell();
    if (hotspotId === 'door') return this.useDoor();
    return 'The fox tilts its head, curious.';
  }

  useLantern() {
    if (this.lanternLit) {
      return 'The lantern burns warm and steady. Moths dance in its glow.';
    }
    if (this.selectedItem === 'ember') {
      this.lanternLit = true;
      this.emberSpent = true;
      this.selectedItem = null;
      return 'The ember catches! Golden light spills across the shrine.';
    }
    return 'The stone lantern is cold and dark. It needs a spark — an ember, perhaps?';
  }

  useBell() {
    if (this.bellRung) {
      return 'The bell hums softly, remembering its song.';
    }
    if (!this.lanternLit) {
      return 'The bell hangs silent in the dark. Light the lantern first, the fox seems to say.';
    }
    this.bellRung = true;
    return 'DONG! The bell rings out — and somewhere deep in the forest, something answers.';
  }

  useDoor() {
    if (this.doorOpen) {
      return 'Warm light pours from the open shrine door.';
    }
    if (this.selectedItem === 'key') {
      this.doorOpen = true;
      this.keySpent = true;
      this.selectedItem = null;
      this.won = true;
      return 'The brass key turns with a click — the shrine door swings open!';
    }
    if (!this.bellRung) {
      return 'The old wooden door is locked tight. The fox whines: the bell has not rung yet.';
    }
    return 'Locked! The brass key in your pack should fit this old lock.';
  }

  // The player clicked a scenery spot (mushrooms, pond) — flavour, no puzzle effect.
  inspectScenery(place) {
    this.moves += 1;
    if (place === 'mushrooms') {
      return this.lanternLit
        ? 'The mushrooms glow faintly blue in the lantern light.'
        : 'Pale mushrooms crowd the roots. They seem to glow, just a little.';
    }
    if (place === 'pond') {
      return this.bellRung
        ? 'The pond mirrors the moon — and a fox-shaped ripple winks back.'
        : 'The pond is still and black as ink, holding the dusk sky.';
    }
    return 'The autumn forest rustles around you.';
  }
}
