# Post épinglé et stories « à la une » : la mission du site. python3 build-mission.py → post-mission.html (1080×1350), story-mission.html (1080×1920)
FOOT = '<div class="foot"><div class="logo"><svg viewBox="0 0 32 32"><path d="M6 17h5l2-6 4 12 3-9 2 3h4" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>@la.medecine.du.peuple</div>'
def card(ic, b, span): return f'<div class="c"><div class="ic">{ic}</div><div class="t"><b>{b}</b><span>{span}</span></div></div>'
def step(n, b, span): return f'<div class="c"><div class="ic num">{n}</div><div class="t"><b>{b}</b><span>{span}</span></div></div>'
SLIDES = [
  ('Notre mission', '<h1><span>PAR les étudiants,</span><br><span><em>POUR</em> les étudiants</span></h1>',
   '<div class="sub">La Médecine du Peuple, c\'est quoi ?<br>On t\'explique 👉</div>'
   '<div class="stats"><div><b>248</b><span>étudiants inscrits</span></div><div><b>~3 000</b><span>QCM corrigés</span></div><div><b>95 000</b><span>réponses données</span></div></div>'),
  ('Le but', '<h2>Une seule plateforme<br><span>pour réviser la D1 et la P2</span></h2>',
   '<div class="sub">Fini les QCM éparpillés entre 10 Drive et 15 groupes WhatsApp</div><div class="cards">'
   + card('🎓', 'Annales des profs', 'SQI, UNESS, partiels : corrigés et expliqués, par sujet ou par SEPI')
   + card('🩺', 'Dossiers et épreuves blanches', 'Comme le jour J, avec chrono et classement')
   + card('📚', 'Fiches, flashcards, ancrage', 'Tout le cours au même endroit, révisé au bon moment')
   + '</div>'),
  ('Ton aide compte', '<h2>Tu as des QCM ?<br>Partage-les !</h2>',
   '<div class="sub">Une série d\'entraînement, un débrief, des annales : ce qui t\'a aidé peut aider toute ta promo</div><div class="cards">'
   + step('1', 'Envoie-les', 'Bouton 💬 Avis sur le site, ou en message ici')
   + step('2', 'On les met en forme', 'Corrigé vérifié, une explication par proposition')
   + step('3', 'Toute la promo en profite', 'En ligne dans S\'entraîner, avec ton nom si tu veux')
   + '</div>'),
  ('Que des QCM utiles', '<h2>Vos signalements<br>font le tri</h2>',
   '<div class="sub">Après chaque correction : <b>« Signaler ce QCM »</b></div><div class="cards">'
   + card('🚩', 'Tu signales', 'Erreur de correction, pas dans le cours, ambigu, pas utile…')
   + card('🔍', 'On vérifie', 'Le QCM est corrigé, ou retiré s\'il n\'a pas sa place')
   + card('✅', 'Il ne reste que l\'essentiel', '85 signalements reçus, 85 traités')
   + '</div>'),
  ('Rejoins-nous', '<h1><span>PAR les étudiants,</span><br><span><em>POUR</em> les étudiants</span></h1>',
   '<div class="sub">Gratuit · D1 et P2 · sur téléphone et ordi</div><div class="big-cta">📲 Lien en bio</div>'
   '<div class="sub small">Partage à ta promo : plus on est nombreux,<br>plus la banque de QCM grandit 💚</div>'),
]
CSS = '''*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:%(h)dpx;overflow:hidden;font-family:'Inter Display','Inter',sans-serif}
.s{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;padding:80px 80px %(pb)dpx;color:#fff;text-align:center;
  background:radial-gradient(circle at 50%% 30%%,#14897f 0%%,#0f766e 45%%,#0b4f4a 100%%)}
.s.on{display:flex}
.grid{position:absolute;inset:0;opacity:.08;background-image:linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px);background-size:60px 60px}
.badge{position:relative;background:#fff;color:#0f766e;font-weight:800;font-size:32px;letter-spacing:.06em;text-transform:uppercase;padding:14px 34px;border-radius:99px}
h1 span{white-space:nowrap}
h1{position:relative;font-weight:900;font-size:%(h1)dpx;line-height:1;letter-spacing:-.02em;margin-top:40px}
h1 em,h2 em{font-style:normal;color:#a7f3d0}
h2 span{white-space:nowrap}
h2{position:relative;font-weight:900;font-size:%(h2)dpx;line-height:1.02;margin-top:34px}
.sub{position:relative;font-size:36px;font-weight:600;opacity:.95;margin-top:28px;line-height:1.3}
.sub.small{font-size:32px;margin-top:44px}
.stats{position:relative;display:flex;gap:22px;width:100%%;margin-top:%(gap)dpx}
.stats div{flex:1;background:#fff;border-radius:28px;padding:30px 12px;box-shadow:0 14px 0 rgba(0,0,0,.15)}
.stats b{display:block;font-size:60px;font-weight:900;color:#0f766e}.stats span{font-size:26px;font-weight:600;color:#3d4450}
.cards{position:relative;display:flex;flex-direction:column;gap:24px;width:100%%;margin-top:%(gap)dpx}
.c{background:#fff;color:#16181d;border-radius:28px;padding:28px 36px;display:flex;gap:28px;align-items:center;text-align:left;box-shadow:0 14px 0 rgba(0,0,0,.15)}
.c .ic{flex:none;width:88px;height:88px;border-radius:50%%;background:#e0f2ef;display:grid;place-items:center;font-size:46px}
.c .ic.num{font-size:44px;font-weight:900;color:#0f766e}
.c b{display:block;font-size:38px;font-weight:900;color:#0f766e;margin-bottom:6px}
.c span{font-size:29px;font-weight:500;color:#3d4450;line-height:1.25}
.big-cta{position:relative;margin-top:56px;background:#fff;color:#0f766e;font-weight:900;font-size:50px;padding:30px 60px;border-radius:30px;box-shadow:0 14px 0 rgba(0,0,0,.15)}
.foot{position:absolute;bottom:%(fb)dpx;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:18px;font-weight:800;font-size:34px}
.logo{width:64px;height:64px;border-radius:16px;background:#fff;display:grid;place-items:center}.logo svg{width:72%%}'''
def build(name, h, pb, fb, h1, h2, gap):
    secs = ''.join(f'<section class="s" id="s{i}"><div class="grid"></div><div class="badge">{b}</div>{t}{body}{FOOT}</section>\n' for i, (b, t, body) in enumerate(SLIDES, 1))
    css = CSS % dict(h=h, pb=pb, fb=fb, h1=h1, h2=h2, gap=gap)
    open(name, 'w').write(f'<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>{css}</style></head><body>\n{secs}'
      "<script>function show(){document.querySelectorAll('.s').forEach(s=>s.classList.toggle('on','#'+s.id===(location.hash||'#s1')))}show();addEventListener('hashchange',show)</script></body></html>")
build('post-mission.html', 1350, 170, 70, 92, 76, 46)
build('story-mission.html', 1920, 230, 110, 92, 78, 60)
