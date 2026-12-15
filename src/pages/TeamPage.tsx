import { Link } from "react-router-dom";
import { levelLabel, teamPage, type TeamMember } from "../api/contrib";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";
import { useAsync } from "../lib/useAsync";
import { useSiteName } from "../lib/filiere";

// « L'équipe » (15/12) : les relecteurs par promo, les étudiants dont des questions ont été publiées et ceux qui partagent
// leurs paquets de flashcards. Le site est fait par des étudiants : on les montre.
export function TeamPage() {
  const site = useSiteName();
  const { data, error } = useAsync(() => teamPage(), []);
  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;

  const byPromo = new Map<string, TeamMember[]>();
  for (const r of data.reviewers) {
    const k = r.promo ?? "Autres";
    byPromo.set(k, [...(byPromo.get(k) ?? []), r]);
  }

  return (
    <div className="page team-page">
      <h1 className="page-title">L'équipe</h1>
      <section className="card support-hero">
        <span className="support-heart" aria-hidden="true">🤝</span>
        <p className="support-lead">
          {site} est fait par des étudiants, pour les étudiants. Chaque question est relue par un étudiant de la promo concernée,
          et tu peux toi aussi <Link to="/proposer">proposer tes questions</Link> ou partager tes paquets de flashcards.
        </p>
      </section>

      <section className="card">
        <h2>🛡️ Les relecteurs</h2>
        <p className="muted small">Ils vérifient les questions de leur promo, corrigent les signalements et relisent vos propositions.</p>
        {!data.reviewers.length ? <Empty>L'équipe de relecture se forme.</Empty> : (
          [...byPromo].map(([promo, list]) => (
            <div key={promo} className="team-group">
              <h3 className="team-promo">{promo}</h3>
              <ul className="team-list">
                {list.map((m) => (
                  <li key={m.id}><Link to={`/joueur/${m.id}`} className="team-member"><span className="reviewer-badge">🛡️ Relecteur</span> {m.name}</Link></li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>

      <section className="card">
        <h2>✍️ Ils ont proposé des questions</h2>
        {!data.contributors.length ? (
          <Empty>Personne pour l'instant : <Link to="/proposer">sois le premier ou la première</Link> !</Empty>
        ) : (
          <ol className="team-rank">
            {data.contributors.map((m) => (
              <li key={m.id}><Link to={`/joueur/${m.id}`}>{m.name}</Link> <span className="muted small">{levelLabel(m.level)} · {m.questions > 1 ? `${m.questions} questions publiées` : "1 question publiée"}</span></li>
            ))}
          </ol>
        )}
      </section>

      <section className="card">
        <h2>🃏 Ils partagent leurs flashcards</h2>
        {!data.sharers.length ? (
          <Empty>Aucun paquet partagé pour l'instant. Partage les tiens depuis <Link to="/flashcards">Flashcards</Link>.</Empty>
        ) : (
          <ol className="team-rank">
            {data.sharers.map((m) => (
              <li key={m.id}><Link to={`/joueur/${m.id}`}>{m.name}</Link> <span className="muted small">{levelLabel(m.level)} · {plural(m.decks, "paquet")} · {m.followers > 1 ? `${m.followers} étudiants l'ont ajouté` : m.followers === 1 ? "1 étudiant l'a ajouté" : "pas encore ajouté"}</span></li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
