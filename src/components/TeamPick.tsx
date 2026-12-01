// Saison 2 « Hémato vs Pneumo » (30/11, demande de Lounis) : chacun choisit son camp, une fois pour la saison (définitif).
// L'équipe donne le thème du site (src/components/SeasonTheme.tsx) et le skin mythique du palier 50 du pass Légendaire.
import { useEffect, useState } from "react";
import { chooseTeam, myPass, teamCounts, type Team } from "../api/pass";
import { useAuth } from "../auth/AuthProvider";
import { invalidate, load, ME, ME_TTL } from "../lib/dataCache";
import { useAsync } from "../lib/useAsync";
import { noteSeasonStart, setSeasonTheme } from "./SeasonTheme";

export const TEAMS: Record<Team, { name: string; icon: string; tagline: string; skin: string }> = {
  hemato: { name: "Team Hémato", icon: "🩸", tagline: "Sang, globules et hémoglobine. Thème sombre rouge sang.", skin: "Hémoglobine" },
  pneumo: { name: "Team Pneumo", icon: "🫁", tagline: "Air, bronches et alvéoles. Thème clair bleu ciel.", skin: "Le Souffle" },
};
const TEAM_KEY = "lmdp-equipe-saison-2";

/** Équipe connue du navigateur (pour filtrer les thèmes proposés). */
export function storedTeam(): Team | null {
  try { const v = localStorage.getItem(TEAM_KEY); return v === "hemato" || v === "pneumo" ? v : null; } catch { return null; }
}

async function pick(team: Team): Promise<Team> {
  const t = await chooseTeam(team);
  try { localStorage.setItem(TEAM_KEY, t); } catch { /* navigation privée */ }
  setSeasonTheme(t);
  invalidate(`${ME}pass`);
  return t;
}

/** Choix du camp : deux grandes cartes. `compact` pour la page du pass. */
export function TeamPicker({ compact, onChosen }: { compact?: boolean; onChosen: (t: Team) => void }) {
  const { data: counts } = useAsync(teamCounts, []);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const go = async (t: Team) => {
    if (!confirm(`Rejoindre la ${TEAMS[t].name} pour toute la saison ? Ce choix est définitif.`)) return;
    setBusy(true); setErr(null);
    try { onChosen(await pick(t)); } catch (e) { setErr((e as Error).message); setBusy(false); }
  };
  return (
    <div className={`team-picker${compact ? " compact" : ""}`} data-team-picker>
      <p className="team-picker-q"><b>Choisis ton camp</b> pour la saison (définitif) :</p>
      <div className="team-picker-cards">
        {(["hemato", "pneumo"] as Team[]).map((t) => (
          <button key={t} type="button" className={`team-card ${t}`} disabled={busy} onClick={() => go(t)} data-pick-team={t}>
            <span className="team-card-icon">{TEAMS[t].icon}</span>
            <b>{TEAMS[t].name}</b>
            <small>{TEAMS[t].tagline}</small>
            <small>Skin mythique : <b>{TEAMS[t].skin}</b></small>
            {counts && <span className="team-card-count">{counts[t]} membre{counts[t] > 1 ? "s" : ""}</span>}
          </button>
        ))}
      </div>
      {err && <p className="error small">{err}</p>}
    </div>
  );
}

/** Animation d'ouverture de saison sur l'accueil : plein écran tant que le joueur n'a pas d'équipe (« Plus tard » pour la session). */
export function TeamPickScreen() {
  const { profile } = useAuth();
  const later = `lmdp-equipe-plus-tard.${profile?.id}`;
  const [hidden, setHidden] = useState(() => { try { return sessionStorage.getItem(later) === "1"; } catch { return false; } });
  const { data: pass, loading, error } = useAsync(() => load(`${ME}pass`, myPass, ME_TTL), [profile?.id]);
  useEffect(() => {
    // Pas de saison pour sa promo (P2, 01/12) : on oublie le camp et le thème de saison choisis avant.
    if (!pass && !loading && !error && profile) {
      try { localStorage.removeItem(TEAM_KEY); } catch { /* rien */ }
      if (profile.role === "user") setSeasonTheme(null);
      return;
    }
    if (!pass) return;
    // Équipe remise à zéro en base (30/11) : on oublie aussi celle gardée dans le navigateur.
    // Équipe choisie sur un autre appareil : on la retient ici et son thème s'applique tout de suite.
    try {
      if (!pass.team) localStorage.removeItem(TEAM_KEY);
      else if (storedTeam() !== pass.team) { localStorage.setItem(TEAM_KEY, pass.team); setSeasonTheme(pass.team); }
    } catch { /* rien */ }
  }, [pass, pass?.team, loading, error, profile]);
  useEffect(() => { if (pass?.starts_at) noteSeasonStart(pass.starts_at); }, [pass?.starts_at]);
  if (hidden || !pass || pass.team || Date.now() < Date.parse(pass.starts_at)) return null;
  const close = () => { try { sessionStorage.setItem(later, "1"); } catch { /* rien */ } setHidden(true); };
  return (
    <div className="season-start" role="dialog" aria-modal="true" aria-labelledby="season-start-title" data-season-start>
      <div className="season-start-card">
        <div className="season-start-vs" aria-hidden="true"><span>🩸</span><b>VS</b><span>🫁</span></div>
        <span className="celebrate-pill">Saison 2</span>
        <h2 id="season-start-title">Hémato vs Pneumo</h2>
        <p>Une nouvelle saison commence ! Choisis ton camp : il change les couleurs du site et le skin mythique que tu peux gagner au bout du pass de combat.</p>
        <TeamPicker onChosen={() => setHidden(true)} />
        <button type="button" className="btn season-start-later" onClick={close}>Plus tard</button>
      </div>
    </div>
  );
}
