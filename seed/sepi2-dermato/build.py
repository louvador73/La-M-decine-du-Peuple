import genanki, sys, os, hashlib
sys.path.insert(0, os.path.dirname(__file__)); from cards import CARDS
D=os.path.dirname(__file__)
css = """.card { font-family: Arial, sans-serif; font-size: 18px; text-align: left; color: #1f2933; background: #ffffff; line-height: 1.45; }
.nightMode .card, .night_mode .card { color: #e6e6e6; background: #1e1e1e; }
img { max-width: 100%; max-height: 420px; height: auto; border-radius: 6px; display: block; margin: 8px auto; }
.q { font-weight: bold; }
.extra { margin-top: 10px; font-size: 16px; color: #52606d; border-top: 1px dashed #bbb; padding-top: 8px; }
.nightMode .extra, .night_mode .extra { color: #b5bcc4; }
.src { font-size: 12px; color: #8a94a0; margin-top: 8px; }
b { color: #0b5cad; }
.nightMode b, .night_mode b { color: #6fb1ff; }
"""
model = genanki.Model(1792415886297, 'SEPI2 Carte',
  fields=[{'name':'Front'},{'name':'Back'},{'name':'Extra'},{'name':'Source'}],
  templates=[{'name':'Card 1','qfmt':"<div class='q'>{{Front}}</div>",
    'afmt':"{{FrontSide}}<hr id=answer><div>{{Back}}</div>{{#Extra}}<div class='extra'>{{Extra}}</div>{{/Extra}}{{#Source}}<div class='src'>{{Source}}</div>{{/Source}}"}],
  css=css)
deck = genanki.Deck(1793900000001, 'D1::INFECTIO::SEPI 2::SEPI 2 part 3 - Présentiel (retrans) : photos & cas cliniques')
media=[]
for front, back, extra, src, img in CARDS:
    f = front + (f'<img src="{img}">' if img else '')
    if img: media.append(os.path.join(D,'media',img))
    guid = genanki.guid_for('sepi2-pres', front, img or '')
    deck.add_note(genanki.Note(model=model, fields=[f, back, extra or '', src], guid=guid, tags=['SEPI2','presentiel','retrans']))
pkg = genanki.Package(deck); pkg.media_files = media
out = sys.argv[1]; pkg.write_to_file(out); print(len(CARDS), 'cartes,', len(media), 'images ->', out)
