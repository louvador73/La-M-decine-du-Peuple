// Capture d'un carrousel 1080 × 1350 en JPEG : node communication/capture-post.cjs <fichier.html> <nombre de slides>
const { chromium } = require('playwright');
const path = require('path');
(async () => { const [file, n = '1'] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (let i = 1; i <= +n; i++) { await p.goto('file://' + path.resolve(__dirname, file) + '#s' + i); await p.reload(); await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(200); await p.screenshot({ path: path.resolve(__dirname, `${path.basename(file, '.html')}_${i}.jpg`), type: 'jpeg', quality: 92 }); }
  await b.close(); })();
