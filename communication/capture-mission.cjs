// node communication/capture-mission.cjs : captures du post (1080×1350) et des stories (1080×1920) « mission »
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch();
  for (const [f, h] of [['post-mission', 1350], ['story-mission', 1920]]) { const p = await b.newPage({ viewport: { width: 1080, height: h } });
    for (let i = 1; i <= 5; i++) { await p.goto('file://' + path.resolve(__dirname, f + '.html') + '#s' + i); await p.reload(); await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: path.resolve(__dirname, `mission/${f}-${i}.jpg`), type: 'jpeg', quality: 92 }); } }
  await b.close(); })();
