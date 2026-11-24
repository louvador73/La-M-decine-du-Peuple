# Import de QCM générés par l'IA (voir seed/qcm-ia/GUIDE.md), au format texte de seed/import_annale.py.
# Usage : python3 import_qcm_ia.py fichier.txt "UE" "Matière" "SEPI" "Chapitre" [--json] > fichier.sql (ou .json pour la fonction qcm-import)
# Vérifie chaque question (explication par proposition, « Vrai » ⇔ bonne réponse, QRU à une seule bonne réponse,
# réponses acceptées pour les QROC), puis écrit le SQL : questions sans banque, source « <UE> · <Chapitre> »,
# tags UE, Matière, SEPI, Chapitre et Source « Claude » ; dossiers progressifs pour les blocs « # DP ».
# Difficulté (15/11) : une ligne « % Facile », « % Moyen » ou « % Difficile » s'applique aux questions qui suivent
# (tag de catégorie « Difficulté ») ; si le fichier en contient une, chaque question doit avoir sa difficulté.
import json, sys
f, ue, matiere, sepi, chapitre = sys.argv[1:6]
# --source NOM : tag Source (défaut « Claude ») ; --annale : QCM réels (SEPI présentiels…), sans les règles d'équilibre des QCM IA.
SOURCE = sys.argv[sys.argv.index('--source') + 1] if '--source' in sys.argv else 'Claude'
REAL = '--annale' in sys.argv
LEVELS = ('Facile', 'Moyen', 'Difficile')
blocks, cur, q, level = [], None, None, None
for l in (l.rstrip('\n') for l in open(f)):
    if not l.strip(): continue
    if l.startswith('# '):
        t = l[2:].strip(); t = t[3:] if t.startswith('DP ') else t
        cur = {'title': None if t == 'SQI' else t, 'intro': None, 'qs': []}; blocks.append(cur)
    elif l.startswith('@ '): cur['intro'] = l[2:]
    elif l.startswith('% '):
        level = l[2:].strip(); assert level in LEVELS, ('difficulté inconnue', level)
    elif l[:2] in ('Q ', 'Q*', 'R '):
        q = {'kind': l[0], 'single': l[1] == '*', 'stem': l[2:].strip(), 'opts': [], 'acc': [], 'expl': None, 'level': level}; cur['qs'].append(q)
    elif l[:2] in ('+ ', '- '):
        t, _, e = l[2:].partition(' | '); q['opts'].append((t.strip(), l[0] == '+', e.strip()))
    elif l.startswith('= '): q['acc'] = [a.strip() for a in l[2:].split(';') if a.strip()]
    elif l.startswith('! '): q['expl'] = l[2:]
    else: sys.exit('ligne non reconnue : ' + l[:80])
n = 0
graded = any(x['level'] for b in blocks for x in b['qs'])
for b in blocks:
    if b['title']: assert b['intro'], ('dossier sans énoncé', b['title'])
    for x in b['qs']:
        n += 1
        assert x['expl'], (n, 'commentaire manquant', x['stem'][:50])
        if graded: assert x['level'], (n, 'difficulté manquante', x['stem'][:50])
        if x['kind'] == 'R': assert x['acc'], (n, 'QROC sans réponse'); continue
        assert 4 <= len(x['opts']) <= 5, (n, 'nombre de propositions', len(x['opts']))
        good = [o for o in x['opts'] if o[1]]
        assert good, (n, 'aucune bonne réponse')
        if x['single']: assert len(good) == 1, (n, 'QRU à plusieurs réponses')
        for o in x['opts']:
            assert o[2] and o[2].startswith('Vrai' if o[1] else 'Faux'), (n, 'explication', o[0][:40])
        # Règle du 20/11 : pas de QRM à 5 bonnes réponses (voir GUIDE.md § 3 ter).
        if not x['single'] and not REAL: assert len(good) < 5, (n, '5 bonnes réponses : trop facile', x['stem'][:50])
# Règle du 20/11 : au plus 15 % des QRM du chapitre avec 4 bonnes réponses.
_qrm = [x for b in blocks for x in b['qs'] if x['kind'] != 'R' and not x['single']]
_four = [x for x in _qrm if sum(1 for o in x['opts'] if o[1]) == 4]
assert REAL or not _qrm or len(_four) <= max(1, round(0.15 * len(_qrm))), ('trop de QRM à 4 bonnes réponses', len(_four), 'sur', len(_qrm))
if '--json' in sys.argv:
    qs, cs, pos = [], [], 0
    for bi, b in enumerate(blocks):
        if b['title']: cs.append({'key': str(bi), 'title': chapitre + ' · ' + b['title'], 'intro': b['intro']})
        for si, x in enumerate(b['qs'], 1):
            pos += 1
            typ = 'qroc' if x['kind'] == 'R' else ('single' if x['single'] else 'multiple')
            o = [] if typ == 'qroc' else [{'key': 'ABCDE'[j], 'text': t, 'correct': c, 'explanation': e} for j, (t, c, e) in enumerate(x['opts'])]
            qs.append({'case_key': str(bi) if b['title'] else None, 'step': si if b['title'] else None, 'position': pos, 'type': typ,
                       'stem': x['stem'], 'options': o, 'accepted_answers': x['acc'], 'explanation': x['expl'], 'difficulty': x['level']})
    print(json.dumps({'ue': ue, 'matiere': matiere, 'sepi': sepi, 'chapitre': chapitre, 'source': SOURCE, 'cases': cs, 'questions': qs}, ensure_ascii=False))
    print(f'-- {n} questions, {len(cs)} dossiers : vérifié', file=sys.stderr)
    sys.exit()
from collections import Counter
if graded: print('-- difficulté : ' + ', '.join(f'{k} {v}' for k, v in sorted(Counter(x['level'] for b in blocks for x in b['qs']).items(), key=lambda kv: LEVELS.index(kv[0]))), file=sys.stderr)
Q = lambda s: 'null' if s is None else "'" + s.replace("'", "''") + "'"
src = f'{ue} · {chapitre}'
sql = ["begin;", f"do $$ begin if exists (select 1 from questions where source = {Q(src)}) then raise exception 'chapitre déjà importé : %', {Q(src)}; end if; end $$;"]
for cat, name in (('Matière', matiere), ('SEPI', sepi), ('Chapitre', chapitre), ('Source', SOURCE)) + tuple(('Difficulté', d) for d in LEVELS if graded):
    sql.append(f"insert into tags(category,name) select {Q(cat)},{Q(name)} where not exists (select 1 from tags where category={Q(cat)} and name={Q(name)});")
sql.append("create temp table imp(k int, step int, pos int, type text, stem text, options jsonb, acc text[], expl text, lvl text) on commit drop;")
sql.append("create temp table cs(k int, id uuid, title text, intro text) on commit drop;")
rows, cases, pos = [], [], 0
for bi, b in enumerate(blocks):
    if b['title']: cases.append(f"({bi},gen_random_uuid(),{Q(chapitre + ' · ' + b['title'])},{Q(b['intro'])})")
    for si, x in enumerate(b['qs'], 1):
        pos += 1
        typ = 'qroc' if x['kind'] == 'R' else ('single' if x['single'] else 'multiple')
        o = [] if typ == 'qroc' else [{'key': 'ABCDE'[j], 'text': t, 'correct': c, 'explanation': e} for j, (t, c, e) in enumerate(x['opts'])]
        acc = 'array[' + ','.join(Q(a) for a in x['acc']) + ']::text[]' if x['acc'] else "'{}'"
        rows.append(f"({bi if b['title'] else 'null'},{si if b['title'] else 'null'},{pos},{Q(typ)},{Q(x['stem'])},{Q(json.dumps(o, ensure_ascii=False))}::jsonb,{acc},{Q(x['expl'])},{Q(x['level'])})")
if cases: sql.append("insert into cs values " + ",".join(cases) + ";")
sql.append("insert into imp values " + ",\n".join(rows) + ";")
sql.append(f"""insert into case_files(id,bank_id,title,intro,source) select id,null,title,intro,{Q(src)} from cs;
create temp table ins(id uuid, pos int) on commit drop;
with q as (insert into questions(bank_id,type,stem,options,accepted_answers,explanation,source,position,case_id,case_step)
 select null,imp.type,imp.stem,imp.options,imp.acc,imp.expl,{Q(src)},imp.pos,cs.id,imp.step from imp left join cs on cs.k=imp.k returning id, position)
insert into ins select id, position from q;
insert into question_tags(question_id,tag_id) select ins.id,t.id from ins cross join (select id from tags where (category='UE' and name={Q(ue)})
 or (category='Matière' and name={Q(matiere)}) or (category='SEPI' and name={Q(sepi)}) or (category='Chapitre' and name={Q(chapitre)}) or (category='Source' and name={Q(SOURCE)})) t;
insert into question_tags(question_id,tag_id) select ins.id,t.id from ins join imp on imp.pos=ins.pos join tags t on t.category='Difficulté' and t.name=imp.lvl;
commit;""")
print("\n".join(sql))
print(f'-- {n} questions, {len(cases)} dossiers : vérifié', file=sys.stderr)
