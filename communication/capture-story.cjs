// Capture des stories 1080 × 1920 : node communication/capture-story.cjs <fichier.html> <nombre de slides>
const { chromium } = require('playwright');
const path = require('path');
(async () => { const [file = 'story-cardio.html', n = '2'] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (let i = 1; i <= +n; i++) { await p.goto('file://' + path.resolve(__dirname, file) + '#s' + i); await p.reload(); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.resolve(__dirname, `${path.basename(file, '.html')}_${i}.png`) }); }
  await b.close(); })();
