// Rend chaque fiche maladie HTML en PDF A4 : node seed/fiches-paramyco/render.cjs <dossier de sortie> [fichier.html…]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const out = process.argv[2] || __dirname; const only = process.argv.slice(3);
  const files = only.length ? only : fs.readdirSync(__dirname).filter((f) => f.endsWith('.html'));
  const b = await chromium.launch(); const p = await b.newPage();
  for (const f of files) {
    await p.goto('file://' + path.join(__dirname, path.basename(f))); await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: path.join(out, path.basename(f).replace('.html', '.pdf')), format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:7pt;color:#64748b;width:100%;padding:0 13mm;display:flex;justify-content:space-between"><span>La Médecine du Peuple · d\'après le poly de parasitologie-mycologie DFGSM3 2026-2027 (Drs Brenier-Pinchart, Maubon, Robert, Nguyen) · @la.medecine.du.peuple</span><span><span class=pageNumber></span>/<span class=totalPages></span></span></div>', margin: { top: '14mm', bottom: '16mm', left: '13mm', right: '13mm' } });
    console.log(f);
  }
  await b.close();
})();
