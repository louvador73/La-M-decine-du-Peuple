"""QCM de cours d'Amine (PDF « QCM - <cours>.pdf » de son Drive, MÉDECINE/<UE>/P2/QCM/SEPI n) -> JSON au format de loco-p2/qcm.json.
Usage : pdftotext -layout fichier.pdf fichier.txt ; python3 parse_amine.py spec.json sortie.json ['{"ancien chapitre": "nouveau"}']
spec.json = [[fichier.txt, chapitre, "SEPI n"], ...]. Alertes (verdict / grille de réponses discordants) dans sortie.json.warn.
"""

import json, re, sys

HDR = re.compile(r'^\s*(?:QCM|Question)\s+(\d+)\s*(?:[.:–—\-)]|\b)\s*(.*)$')
OPT = re.compile(r'^\s*(?:[☐□]\s*)?([A-E])(?:\s*[.)—–]\s+|\s{2,})(.*)$')
VERD = re.compile(r'(?:[✔✘✓✗✅❌]\s*)?\b(VRAI|FAUX|Vrai|Faux|Exact|Inexact)\b\s*[.:—–\-→]*\s*')
LETTERS = re.compile(r'R[ée]ponses?(?:\(s\))?\s*(?:justes?|exactes?)?(?:\(s\))?\s*:\s*(.*)')


def clean_lines(txt):
    out = []
    for l in txt.split('\n'):
        s = l.rstrip()
        if re.search(r'Page\s+\d+\s*(/|sur)\s*\d+', s) or re.fullmatch(r'\s*\d+\s*(/\s*\d+)?\s*', s):
            out.append('')
            continue
        if len(s) - len(s.lstrip()) >= 14:  # centered running headers / titles
            out.append('')
            continue
        if re.match(r'^\s*R[ée]ponse\(s\)\s*:\s*[….\s]*$', s):
            continue
        out.append(s)
    return out


def blocks(lines):
    cur = None
    res = []
    for l in lines:
        m = HDR.match(l)
        if m and not re.match(r'^\s*QCM\s+\d+\s+à\s+\d+', l) and not re.search(r'QCM\s+\d+\s+à\s+\d+\s*$', l):
            cur = {'n': int(m.group(1)), 'head': m.group(2).strip(), 'lines': []}
            res.append(cur)
        elif cur is not None:
            cur['lines'].append(l)
    return res


def join(parts):
    t = ' '.join(p.strip() for p in parts if p.strip())
    t = re.sub(r'(\w)- (\w)', lambda m: m.group(0) if m.group(2).isupper() else m.group(1) + '-' + m.group(2), t)
    return re.sub(r'\s+', ' ', t).strip()


def split_opts(lines):
    pre, opts, cur = [], {}, None
    for l in lines:
        m = OPT.match(l)
        if m and (cur is None or m.group(1) > cur) and m.group(1) not in opts:
            cur = m.group(1)
            opts[cur] = [m.group(2)]
        elif cur is None:
            pre.append(l)
        else:
            if not l.strip() and cur == 'E':
                opts[cur].append('\n')  # paragraph break after E: stop collecting later
            opts[cur].append(l)
    for k in opts:
        if '\n' in opts[k]:
            opts[k] = opts[k][:opts[k].index('\n')]
    return pre, opts


def parse(path, chap, sepi):
    lines = clean_lines(open(path, encoding='utf-8').read())
    bl = blocks(lines)
    byn = {}
    for b in bl:
        byn.setdefault(b['n'], []).append(b)
    out, warn = [], []
    for n in sorted(byn):
        cands = byn[n]
        q = cands[0]
        corr = max(cands[1:] or cands, key=lambda b: len(VERD.findall('\n'.join(b['lines']))))
        pre, opts = split_opts(q['lines'])
        head = q['head']
        stem_lines = [p for p in pre if p.strip()]
        if head and stem_lines and not re.search(r'[:?,]$', head) and len(head) < 60 and stem_lines[0].strip()[:1].isupper():
            head = ''  # subtitle like "Anatomie"
        stem = join([head] + stem_lines)
        stem = re.sub(r'\s*R[ée]ponse\(s\).*$', '', stem)
        cpre, copts = split_opts(corr['lines'])
        ctext = corr['head'] + ' ' + ' '.join(cpre)
        lm = LETTERS.search(ctext.replace('\n', ' '))
        letters = None
        if lm:
            toks = re.split(r'(\s*[,–\-]\s*|\s+et\s+|\s+)', lm.group(1))
            got = []
            for t in toks:
                if re.fullmatch(r'[A-E]+', t): got += list(t)
                elif t.strip(' ,–-') in ('', 'et'): continue
                else: break
            letters = set(got) if got else None
        if re.search(r'Aucune', ctext) and not lm:
            letters = set()
        o = []
        for k in 'ABCDE':
            if k not in opts:
                warn.append(f'{path} Q{n}: option {k} manquante')
                continue
            text = join(opts[k])
            text = re.sub(r'\s*(—|–|→)?\s*(✔|✘)?\s*(VRAI|FAUX)\b.*$', '', text)
            c = '\x01'.join(re.sub(r'\s+', ' ', l).strip() for l in copts.get(k, []) if l.strip())
            c = re.sub(r'(\w)-\s*\x01\s*(?=[a-zà-ÿ])', r'\1-', c)
            vm = VERD.search(c)
            if not vm:
                warn.append(f'{path} Q{n}{k}: pas de verdict: {c[:80]}')
                ok = k in (letters or set())
                expl = ''
            else:
                ok = vm.group(1).lower() in ('vrai', 'exact')
                expl = c[vm.end():].strip().lstrip(' .:—–-→\x01')
                if not expl:  # verdict at end, explanation before? (rare)
                    expl = ''
            if letters is not None and (k in letters) != ok:
                warn.append(f'{path} Q{n}{k}: verdict {ok} vs lettres {sorted(letters)}')
            expl = re.sub(r'^[\s\x01]*→[\s\x01]*', '', expl)
            tn = re.sub(r'\W', '', text)
            if tn and re.sub(r'\W', '', expl).startswith(tn):
                # l'explication recopie d'abord l'item : on le retire s'il est suivi d'une coupure
                i, cnt = 0, 0
                while i < len(expl) and cnt < len(tn):
                    if re.match(r'\w', expl[i]): cnt += 1
                    i += 1
                rest = expl[i:]
                if re.match(r'^[\s.]*(\x01|→|:|—|$)', rest):
                    expl = rest.replace('\x01', ' ').strip().lstrip(' .:—–-→')
            expl = re.sub(r'\s*\x01\s*', ' ', expl).strip()
            if expl and expl[0].islower():
                expl = expl[0].upper() + expl[1:]
            e = ('Vrai.' if ok else 'Faux.') + (' ' + expl if expl else '')
            o.append({'key': k, 'text': text, 'correct': ok, 'explanation': e})
        if letters is None:
            warn.append(f'{path} Q{n}: pas de ligne de réponses')
        out.append({'sepi': sepi, 'chap': chap, 'pos': n, 'stem': stem, 'opts': o, 'img': None})
    return out, warn


def tidy(qs, rename=None):
    """Nettoyages finaux : verdict répété, ponctuation orpheline, « (figure n) », traits d'union coupés."""
    for q in qs:
        if rename and q['chap'] in rename:
            q['chap'] = rename[q['chap']]
        q['stem'] = re.sub(r'\s*\((?:figure|fig\.)\s*\d+\)', '', q['stem'])
        for o in q['opts']:
            v = 'Vrai' if o['correct'] else 'Faux'
            e = o['explanation']
            m = re.match(r'^(Vrai|Faux)\.\s+(Vrai|Faux|VRAI|FAUX|Exact|Inexact|Juste)\b\s*[.:—–\-,]*\s*', e)
            if m:
                e = v + '. ' + e[m.end():]
            m = re.match(r'^(Vrai|Faux)\.\s+([,;:.)\-–—]+)\s*(.*)$', e)
            if m:
                e = v + '. ' + m.group(3)
            m = re.match(r'^(Vrai|Faux)\.\s+\((.*)\)\.?$', e)
            if m:
                e = v + '. ' + m.group(2) + '.'
            e = e.strip()
            if len(e) > 6 and e[6].islower():
                e = e[:6] + e[6].upper() + e[7:]
            o['explanation'] = e.rstrip() if len(e) > 5 else v + '.'
        for k in ('stem',):
            q[k] = re.sub(r'(\w)-(ou|et) ', r'\1- \2 ', q[k])
        for o in q['opts']:
            o['text'] = re.sub(r'(\w)-(ou|et) ', r'\1- \2 ', o['text'])
            o['explanation'] = re.sub(r'(\w)-(ou|et) ', r'\1- \2 ', o['explanation'])
    return qs


if __name__ == '__main__':
    spec = json.load(open(sys.argv[1]))
    allq, allw = [], []
    for path, chap, sepi in spec:
        q, w = parse(path, chap, sepi)
        print(f'{path}: {len(q)} QCM, {len(w)} alertes', file=sys.stderr)
        allq += q
        allw += w
    rename = json.loads(sys.argv[3]) if len(sys.argv) > 3 else None
    json.dump(tidy(allq, rename), open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
    open(sys.argv[2] + '.warn', 'w').write('\n'.join(allw))
