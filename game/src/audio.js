// Procedural Web Audio only: every sound is a short oscillator blip made in
// code. No audio files, no network, nothing vendored.
let audioContext = null;

export function ensureAudio() {
  if (audioContext) return audioContext;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioContext = new Ctor();
  return audioContext;
}

export function playGardenTone(state, kind) {
  if (state.muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const now = ctx.currentTime;
  const notes = {
    plant: [523, 659],
    water: [392, 494, 587],
    harvest: [659, 784, 1047],
    shoo: [880, 660],
    day: [440, 554, 659],
    error: [196],
  }[kind] || [440];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'water' ? 'sine' : 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now + i * 0.07);
    gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.07 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.07);
    osc.stop(now + i * 0.07 + 0.2);
  });
}

export function toggleGardenMute(state) {
  state.muted = !state.muted;
  return state.muted;
}
