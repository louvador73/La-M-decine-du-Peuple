// Rend le poly HTML en PDF A4 : node seed/poly-hemato/render.cjs <dossier de sortie>
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || __dirname;
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, 'poly-hemato-sepi1.html')); await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.join(out, 'poly-hemato-sepi1.pdf'), format: 'A4', printBackground: true, displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:7pt;color:#64748b;width:100%;padding:0 13mm;display:flex;justify-content:space-between"><span>Hémato-Cancéro · SEPI 1 · cours des profs + « Les essentiels » · La Médecine du Peuple · @la.medecine.du.peuple</span><span><span class=pageNumber></span>/<span class=totalPages></span></span></div>',
    margin: { top: '14mm', bottom: '15mm', left: '13mm', right: '13mm' } });
  await b.close();
})();
