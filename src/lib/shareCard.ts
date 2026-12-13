// Image jointe aux messages « Partager à mes amis » (1080 × 1920) aux couleurs du compte Instagram : vert canard, grille blanche,
// pastille en capitales, gros titre blanc, pied de page « @la.medecine.du.peuple ».
import { siteName } from "./filiere";

export interface ShareCard {
  pill: string;      // ex. « NIVEAU SUPÉRIEUR »
  big: string;       // ex. « 8 » ou « 🎯 »
  title: string;     // ex. « Externe »
  subtitle: string;  // ex. « Lounis vient de passer niveau 8 »
  /** Récap : chiffres affichés en cartes blanches sous le titre (valeur, libellé). */
  lines?: [string, string][];
}

export function drawShareCard(card: ShareCard): HTMLCanvasElement {
  const W = 1080, H = 1920;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const bg = g.createRadialGradient(W / 2, H * 0.3, 0, W / 2, H * 0.3, H * 0.9);
  bg.addColorStop(0, "#14897f"); bg.addColorStop(0.45, "#0f766e"); bg.addColorStop(1, "#0b4f4a");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = 2;
  for (let x = 0; x <= W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y <= H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }

  const font = (w: number, s: number) => `${w} ${s}px Inter, system-ui, sans-serif`;
  g.textAlign = "center"; g.textBaseline = "middle";

  // Pastille
  g.font = font(800, 40);
  const pw = g.measureText(card.pill).width + 90;
  g.fillStyle = "#fff";
  roundRect(g, (W - pw) / 2, 330, pw, 84, 42); g.fill();
  g.fillStyle = "#0f766e"; g.fillText(card.pill, W / 2, 374);

  // Médaillon
  g.save();
  g.shadowColor = "rgba(0,0,0,.3)"; g.shadowBlur = 50; g.shadowOffsetY = 18;
  const cy = card.lines?.length ? 700 : 760, r = card.lines?.length ? 190 : 230;
  g.fillStyle = "#fff"; g.beginPath(); g.arc(W / 2, cy, r, 0, Math.PI * 2); g.fill();
  g.restore();
  g.fillStyle = "#e0f2ef"; g.beginPath(); g.arc(W / 2, cy, r - 35, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#0f766e"; g.font = font(900, (card.big.length > 2 ? 150 : 210) * (r / 230));
  g.fillText(card.big, W / 2, cy + 15);

  if (card.lines?.length) {
    // Récap : médaillon plus haut, puis les chiffres en cartes.
    g.fillStyle = "#fff"; g.font = font(900, 80);
    wrap(g, card.title, W / 2, 1065, 940, 92);
    const top = 1150, h = 112, gap = 22;
    card.lines.slice(0, 4).forEach(([value, label], i) => {
      const y = top + i * (h + gap);
      g.save(); g.shadowColor = "rgba(0,0,0,.2)"; g.shadowBlur = 24; g.shadowOffsetY = 8;
      g.fillStyle = "#fff"; roundRect(g, 110, y, W - 220, h, 26); g.fill(); g.restore();
      g.textAlign = "left"; g.fillStyle = "#0f766e"; g.font = font(900, 54); g.fillText(value, 150, y + h / 2 + 2);
      const vw = g.measureText(value).width;
      g.fillStyle = "#334155"; g.font = font(600, 38); g.fillText(label, 150 + vw + 26, y + h / 2 + 2);
      g.textAlign = "center";
    });
  } else {
    g.fillStyle = "#fff"; g.font = font(900, 96);
    wrap(g, card.title, W / 2, 1130, 920, 110);
    g.font = font(600, 48); g.fillStyle = "rgba(255,255,255,.88)";
    wrap(g, card.subtitle, W / 2, 1330, 900, 64);
  }

  g.font = font(800, 44); g.fillStyle = "#fff";
  g.fillText("@la.medecine.du.peuple", W / 2, H - 170);
  g.font = font(600, 34); g.fillStyle = "rgba(255,255,255,.75)";
  g.fillText(siteName(), W / 2, H - 110);
  return c;
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > max && line) { lines.push(line); line = w; } else line = test;
  }
  lines.push(line);
  lines.forEach((l, i) => g.fillText(l, x, y + i * lh));
}

// Lien d'inscription du site (choix de l'année à l'inscription), joint aux messages envoyés aux amis.
export function inviteUrl(): string {
  return `${location.origin}/rejoindre/inscription`;
}

// « Partager à mes amis » : feuille de partage du téléphone (WhatsApp, Messages, Snapchat…) avec le message,
// le lien d'inscription et, si l'appli l'accepte, l'image ; sinon le message est copié pour être collé.
export async function shareToFriends(message: string, card?: ShareCard, fileName = "la-medecine-du-peuple.png"): Promise<"shared" | "copied" | "cancelled"> {
  const text = `${message}\n👉 ${inviteUrl()}`;
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share) {
    let files: File[] | undefined;
    if (card) {
      const blob = await new Promise<Blob | null>((ok) => drawShareCard(card).toBlob(ok, "image/png"));
      if (blob) files = [new File([blob], fileName, { type: "image/png" })];
    }
    const data: ShareData = files && nav.canShare?.({ files, text }) ? { files, text } : { text };
    try {
      await nav.share(data);
      return "shared";
    } catch (e) {
      if ((e as Error).name === "AbortError") return "cancelled";
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "cancelled";
  }
}
