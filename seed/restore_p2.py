"""Remet en ligne les annales P2 retirées le 30/10 (sauvegarde exacte, mêmes identifiants).

Usage : python3 seed/restore_p2.py [--go]   (sans --go : affiche seulement les comptes)
"""
import json, subprocess, sys
from pathlib import Path

REF = "hzkvshojykyidplzemsq"
data = json.loads((Path(__file__).parent / "p2-backup-2026-10-30.json").read_text())
print({k: len(v or []) for k, v in data.items()})
if "--go" not in sys.argv:
    sys.exit(0)

def lit(v):
    return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::json"

sql = f"""begin;
insert into case_files select * from json_populate_recordset(null::case_files, {lit(data['case_files'] or [])});
insert into questions select * from json_populate_recordset(null::questions, {lit(data['questions'])});
insert into question_tags select * from json_populate_recordset(null::question_tags, {lit(data['question_tags'])});
commit;"""
out = subprocess.run(
    ["curl", "-sS", "-X", "POST", f"https://api.supabase.com/v1/projects/{REF}/database/query",
     "-H", "Content-Type: application/json", "-d", "@-"],
    input=json.dumps({"query": sql}), capture_output=True, text=True)
print(out.stdout or out.stderr)
