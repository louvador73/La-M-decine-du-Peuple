// Capture du carrousel « Fiches de synthèse parasito-myco » : node communication/post-fiches-paramyco/capture.cjs <dossier>
const { chromium } = require('playwright'); const path = require('path');
(async () => { const out = process.argv[2] || __dirname; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const s of ["s1","s2","s3","s4","s5"]) { await p.goto('file://' + path.join(__dirname, '..', 'post-fiches-paramyco.html') + '#' + s); await p.reload(); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, `fiches-paramyco_${s.slice(1)}.png`) }); }
  await b.close(); })();
