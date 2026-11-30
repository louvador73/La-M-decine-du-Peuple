// Effets de jeu pendant les sessions : petits sons (générés, sans fichier) et vibration.
// Les sons se coupent dans l'en-tête de la session ; le choix est gardé dans le navigateur.
const KEY = "lmdp-sons";

export function soundOn(): boolean {
  try { return localStorage.getItem(KEY) !== "0"; } catch { return true; }
}

export function setSoundOn(on: boolean) {
  try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* navigation privée */ }
}

export type Fx = "good" | "bad" | "combo" | "level" | "badge" | "chest";

// Notes (Hz) jouées l'une après l'autre pour chaque effet.
const TUNES: Record<Fx, number[]> = {
  good: [660, 880],
  bad: [220, 185],
  combo: [660, 880, 1175],
  level: [523, 659, 784, 1047],
  badge: [784, 988, 1319],
  chest: [392, 523, 659, 784, 1047, 1319],
};

let ctx: AudioContext | null = null;

// Sons de bonne réponse achetés dans la boutique (saison 2) : une inspiration (souffle filtré qui monte)
// ou un battement de cœur (« boum-boum » grave). Joués à la place du petit « ding » habituel.
export function playGoodSound(sound: "breath" | "beat") {
  if (!soundOn()) return;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    ctx ??= new Ctor();
    const c = ctx;
    const now = c.currentTime;
    if (sound === "beat") {
      [0, 0.2].forEach((dt, i) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        const t = now + dt;
        osc.type = "sine";
        osc.frequency.setValueAtTime(i ? 70 : 85, t);
        osc.frequency.exponentialRampToValueAtTime(40, t + 0.14);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(i ? 0.35 : 0.5, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        osc.connect(gain).connect(c.destination);
        osc.start(t);
        osc.stop(t + 0.2);
      });
      return;
    }
    const dur = 0.55;
    const buffer = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = c.createBufferSource();
    noise.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(500, now);
    filter.frequency.exponentialRampToValueAtTime(1800, now + dur);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.25, now + dur * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    noise.connect(filter).connect(gain).connect(c.destination);
    noise.start(now);
    noise.stop(now + dur);
  } catch { /* son indisponible */ }
}

export function play(fx: Fx) {
  if (fx === "bad") navigator.vibrate?.(40);
  if (!soundOn()) return;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    ctx ??= new Ctor();
    const step = fx === "level" || fx === "chest" ? 0.11 : 0.08;
    TUNES[fx].forEach((freq, i) => {
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      const t = ctx!.currentTime + i * step;
      osc.type = fx === "bad" ? "triangle" : "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + step + 0.12);
      osc.connect(gain).connect(ctx!.destination);
      osc.start(t);
      osc.stop(t + step + 0.15);
    });
  } catch { /* son indisponible */ }
}

// Paliers de combo (bonnes réponses d'affilée) qui déclenchent l'annonce.
export const COMBO_STEPS = [3, 5, 10, 15, 20, 30, 50];

export function comboLabel(n: number): string {
  return n >= 20 ? "Inarrêtable" : n >= 10 ? "En feu" : n >= 5 ? "Super série" : "Combo";
}

// Plus longue suite de bonnes réponses, dans l'ordre.
export function bestRun(correct: boolean[]): number {
  let best = 0;
  let run = 0;
  for (const c of correct) {
    run = c ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}
