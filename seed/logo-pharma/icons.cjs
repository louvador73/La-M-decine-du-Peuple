// Icônes de l'appli pharma, rendues depuis public/logo-pharma-app.svg (19/12).
// La variante « maskable » a le fond à bords francs : Android découpe lui-même la forme.
// Lancer : node seed/logo-pharma/icons.cjs
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..", "..");
const svg = fs.readFileSync(path.join(root, "public/logo-pharma-app.svg"), "utf8");
const jobs = [
  [svg, 192, "pharma-192.png"], [svg, 512, "pharma-512.png"], [svg, 180, "pharma-apple-touch-icon.png"],
  [svg.replace('rx="66"', 'rx="0"'), 512, "pharma-maskable-512.png"],
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 1 });
  for (const [src, size, name] of jobs) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<style>*{margin:0;padding:0}body{width:${size}px;height:${size}px;overflow:hidden}svg{display:block;width:${size}px;height:${size}px}</style>${src}`);
    await p.screenshot({ path: path.join(root, "public/icons", name), omitBackground: true });
  }
  await b.close();
  console.log("icônes rendues — penser à les repasser en 255 couleurs sans tramage (Pillow) pour le poids");
})();
