// Image à partager en story (1080 × 1920) aux couleurs du compte Instagram : vert canard, grille blanche,
// pastille en capitales, gros titre blanc, pied de page « @la.medecine.du.peuple ».
export interface ShareCard {
  pill: string;      // ex. « NIVEAU SUPÉRIEUR »
  big: string;       // ex. « 8 » ou « 🎯 »
  title: string;     // ex. « Externe »
  subtitle: string;  // ex. « Lounis vient de passer niveau 8 »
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
  g.fillStyle = "#fff"; g.beginPath(); g.arc(W / 2, 760, 230, 0, Math.PI * 2); g.fill();
  g.restore();
  g.fillStyle = "#e0f2ef"; g.beginPath(); g.arc(W / 2, 760, 195, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#0f766e"; g.font = font(900, card.big.length > 2 ? 150 : 210);
  g.fillText(card.big, W / 2, 775);

  g.fillStyle = "#fff"; g.font = font(900, 96);
  wrap(g, card.title, W / 2, 1130, 920, 110);
  g.font = font(600, 48); g.fillStyle = "rgba(255,255,255,.88)";
  wrap(g, card.subtitle, W / 2, 1330, 900, 64);

  g.font = font(800, 44); g.fillStyle = "#fff";
  g.fillText("@la.medecine.du.peuple", W / 2, H - 170);
  g.font = font(600, 34); g.fillStyle = "rgba(255,255,255,.75)";
  g.fillText("La Médecine du Peuple", W / 2, H - 110);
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

// Partage natif (téléphone) ou téléchargement de l'image.
export async function shareCard(card: ShareCard, fileName: string): Promise<"shared" | "downloaded"> {
  const canvas = drawShareCard(card);
  const blob = await new Promise<Blob>((ok) => canvas.toBlob((b) => ok(b!), "image/png"));
  const file = new File([blob], fileName, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], text: `${card.subtitle} · La Médecine du Peuple` });
      return "shared";
    } catch { /* partage annulé : on télécharge */ }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  return "downloaded";
}
