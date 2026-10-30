const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const s of ["s1","s2","s3","s4","s5","s6"]) { await p.goto('file://' + __dirname + '/modele-carrousel.html#' + s); await p.reload(); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${__dirname}/slide_${s.slice(1)}.png` }); }
  await b.close(); })();
