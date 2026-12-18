"""Export ADE (.ics) → lignes agenda_events d'une promo (17-18/12/2026, Agenda du site).

  python3 -I seed/agenda/ics2sql.py <fichier .ics> <id de la promo> > sortie.sql

Gardé : SEPI, APP (une ligne par séance, horaires des groupes en note), TP / TD / ateliers par groupe,
examens (partiels de l'année, examens FIHU par pôle, examen de TP), débriefings, journées communes (handicap,
pass externat, plénière). Écarté : EC optionnels (cours et examens), FIHU par groupe, UE HBCC (M1), SESA, réunions.
"""
import re
import sys
from collections import defaultdict
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

P = ZoneInfo("Europe/Paris")
raw = open(sys.argv[1], encoding="utf-8").read().replace("\r\n", "\n").replace("\n ", "")
clean = lambda x: x.replace("\\,", ",").replace("\\n", "\n").strip()
loc_ = lambda l: (l.replace("Santé-JRoget-", "Jean-Roget, ").replace("Santé-", "").replace("-", " ").rstrip(",") or None) if l else None
hh = lambda x: f"{x.hour} h" + (f" {x.minute:02d}" if x.minute else "")

evs = []
for b in raw.split("BEGIN:VEVENT")[1:]:
    d = {}
    for line in b.split("\n"):
        if ":" in line:
            k, v = line.split(":", 1)
            d[k.split(";")[0]] = v
    f = lambda s: datetime.strptime(s, "%Y%m%dT%H%M%SZ").replace(tzinfo=timezone.utc).astimezone(P)
    evs.append(dict(s=f(d["DTSTART"]), e=f(d["DTEND"]), t=re.sub(r"\s+", " ", clean(d["SUMMARY"])),
                    loc=clean(d.get("LOCATION", "")), desc=clean(d.get("DESCRIPTION", ""))))

out = []
def add(s, e, title, kind, note=None):
    out.append(dict(day=s.strftime("%Y-%m-%d"), st=s.strftime("%H:%M"), et=e.strftime("%H:%M"), title=title, kind=kind, note=note))

def ue_of(desc):
    m = re.search(r"\n((?:UE [^\n]+)|IMMUNOLOGIE|LCA [^\n]+)", desc)
    return m.group(1).strip() if m else None

app = defaultdict(list)          # (sujet, séance, jour) → [(début, fin, groupe)]
app_noted = set()                # (sujet, séance) notées
app_global = {}                  # séances sans groupe (« pré-réservation »)
for ev in evs:
    t = ev["t"]
    if re.search(r"\bEC\b|^Cours EC|Travaux dirigés EC|^Exam EC|^EXAMEN EC|^UE HBCC|INTERVENTION SESA|^Réunion|^FIHU|champion", t):
        continue
    m = re.match(r"APP (.+?) Gpe (\d+) séance (\d)", t)
    if m:
        app[(m.group(1).strip(), m.group(3), ev["s"].date())].append((ev["s"], ev["e"], int(m.group(2))))
        continue
    m = re.match(r"APP (?:\d+ )?(.+?) séance ?(\d)", t)
    if m:
        key = (m.group(1).replace("Somesthesie", "Somesthésie").strip(), m.group(2))
        if "notée" in t:
            app_noted.add(key)
        app_global[key + (ev["s"].date(),)] = ev
        continue
    if "SEPI" in t:
        add(ev["s"], ev["e"], t, "sepi", "; ".join(x for x in [ue_of(ev["desc"]), loc_(ev["loc"])] if x))
    elif re.match(r"Examen (UE|Hygiène|LCA|Appareil|Bioch|GRD)", t):
        add(ev["s"], ev["e"], t, "partiel", loc_(ev["loc"]))
    elif t.startswith("Examen FIHU"):
        add(ev["s"], ev["e"], t, "examen", "Examen de FIHU des étudiants de ce pôle. " + (loc_(ev["loc"]) or ""))
    elif t.startswith("Examen TP"):
        add(ev["s"], ev["e"], t, "examen", loc_(ev["loc"]))
    elif re.match(r"(TP|TD\d*|Atelier) ", t):
        add(ev["s"], ev["e"], t.replace(" Gp ", " · groupe ").replace("Groupe ", "groupes ").replace(" G", " groupe ") if t.startswith("Atelier") else t.replace(" Gp ", " · groupe "), "td", loc_(ev["loc"]))
    elif re.match(r"(?i)d[ée]brief", t):
        add(ev["s"], ev["e"], t, "autre", loc_(ev["loc"]))
    elif t == "Pass externat":
        add(ev["s"], ev["e"], t, "autre", "Salles de l'IFPS")
    elif t.startswith("Séance plénière pack immersion"):
        add(ev["s"], ev["e"], "Séance plénière du pack immersion", "autre", loc_(ev["loc"]))
    elif "HANDICAP" in t.upper():
        add(ev["s"], ev["e"], t[:1] + t[1:].lower().replace("handicap", "handicap"), "autre", loc_(ev["loc"]))
    else:
        print("écarté :", ev["s"].strftime("%d/%m/%Y"), t, file=sys.stderr)

for (topic, seance, day), rows in sorted(app.items()):
    rows.sort(key=lambda r: (r[0], r[2]))
    slots = defaultdict(list)
    for s, e, g in rows:
        slots[(hh(s), hh(e))].append(g)
    note = "Selon ton groupe : " + " ; ".join(
        f"{a} – {b} : groupe{'s' if len(gs) > 1 else ''} {', '.join(map(str, sorted(gs)))}" for (a, b), gs in slots.items())
    noted = any(k[1] == seance and (k[0] in topic or topic in k[0] or k[0].split()[0] == topic.split()[0]) for k in app_noted)
    add(min(r[0] for r in rows), max(r[1] for r in rows), f"APP {topic} · séance {seance}{' (notée)' if noted else ''}", "td", note)
    for k in list(app_global):
        if k[2] == day and k[1] == seance:
            del app_global[k]
for (topic, seance, _), ev in app_global.items():
    add(ev["s"], ev["e"], f"APP {topic} · séance {seance}{' (notée)' if (topic, seance) in app_noted else ''}", "td",
        "Salles de l'IFPS, selon ton groupe")

q = lambda x: "null" if x is None else "'" + x.replace("'", "''") + "'"
promo = sys.argv[2]
rows = sorted(out, key=lambda o: (o["day"], o["st"]))
print("insert into public.agenda_events (promo_id, starts_on, start_time, end_time, title, kind, note) values")
print(",\n".join(f"('{promo}','{o['day']}','{o['st']}','{o['et']}',{q(o['title'])},'{o['kind']}',{q(o['note'])})" for o in rows) + ";")
for o in rows:
    print("--", o["day"], o["st"], o["et"], o["kind"], o["title"], "|", (o["note"] or "")[:90], file=sys.stderr)
