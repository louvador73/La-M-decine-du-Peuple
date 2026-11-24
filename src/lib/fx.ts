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
