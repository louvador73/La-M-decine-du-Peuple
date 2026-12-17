import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { AfterExamCard, ReadinessCard } from "../components/Readiness";
import { buildReadiness, p2Ue, recentExam } from "../lib/readiness";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { syncAchievements } from "../api/player";
import { claimQuest, dailyQuests } from "../api/quests";
import { equipItem, loadWallet } from "../api/shop";
import { syncChests } from "../api/chests";
import { ChestCard } from "../components/Chests";
import { lastSeasonEnd } from "../api/season";
import { SeasonEndScreen, seasonEndFresh, seasonEndSeen } from "../components/SeasonEnd";
import { getStreak } from "../api/streak";
import { listSheets } from "../api/sheets";
import { createDuel, myDuels, myFriends, removeFriend, requestFriend, type Player } from "../api/social";
import { useAuth } from "../auth/AuthProvider";
import { LevelBadge, TitleChip } from "../components/Cosmetics";
import { AchievementBadge } from "../components/AchievementBadge";
import { Celebration } from "../components/Celebrate";
import { InstallApp } from "../components/InstallApp";
import { ReportThanks } from "../components/ReportThanks";
import { NewsButton, NewsPanel, seenNewsDate } from "../components/NewsBanner";
import { StreakCard, StreakChip } from "../components/StreakCard";
import { Emblem } from "../components/Emblems";
import { ErrorBox, Spinner } from "../components/ui";
import { achievementsFrom, markSeen, seenAchievements, type Achievement } from "../lib/achievements";
import { plural } from "../lib/format";
import { QUESTS_ANCHOR, QUESTS_CHANGED, scrollToQuests } from "../lib/questsNav";
import { currentMonth, monthLabel, prevMonth, recapMonths } from "../lib/recap";
import { play } from "../lib/fx";
import { levelFor, rankFor, xpFor } from "../lib/game";
import { TeamPickScreen } from "../components/TeamPick";
import { QuestPicker } from "../components/QuestPicker";
import { INTRO_EVENT, takeIntro } from "../lib/splash";
import { BloodCells, SeasonThemeChip, XpBar, seasonThemeAvailable } from "../components/SeasonTheme";
import { newsFor } from "../lib/news";
import { isDue } from "../lib/srs";
import { useAsync } from "../lib/useAsync";
import { useLibrary, useProgress } from "../lib/useLibrary";
import { isBeta, useAccess } from "../lib/access";
import { P2_SURVEY, surveyDone, surveyOpen } from "../lib/survey";
import { loadSession, restorable, sessionDone, sessionKey } from "../lib/savedSession";
import type { DailyQuest } from "../types";
import { useFiliere, useSiteName } from "../lib/filiere";

type QuestId = "qcm" | "ancrage" | "fiches" | "duel";

interface Quest {
  id: QuestId;
  kind: string;
  title: string;
  icon: ReactNode;
  count: number;
  countLabel: string;
  to: string;
  cta: string;
  extra?: ReactNode;
}

const ICONS: Record<QuestId, ReactNode> = {
  // Épée : attaquer de nouveaux QCM.
  qcm: <path d="M14.5 3H21v6.5l-9.8 9.8 1.4 1.4-1.4 1.4-2.8-2.8-3 3-1.4-1.4 3-3-2.8-2.8 1.4-1.4 1.4 1.4zM16 5l-8.4 8.4 2.8 2.8L19 7.7V5z" />,
  // Bouclier : consolider ses points faibles.
  ancrage: <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5zm-1 14.2-3.7-3.7 1.4-1.4 2.3 2.3 4.6-4.6 1.4 1.4z" />,
  // Livre : relire ses cours.
  fiches: <path d="M5 3h11a3 3 0 0 1 3 3v15H7a2 2 0 0 1-2-2zm2 14v2h10v-2zm2-11v2h7V6zm0 4v2h7v-2z" />,
  // Deux épées croisées : défier un ami.
  duel: (
    <g fill="none" stroke="var(--q)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2" />
      <path d="M14.5 6.5 18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2" />
    </g>
  ),
};

// Accueil façon écran de sélection de quête : profil du joueur, puis trois façons de réviser.
export function HomePage() {
  const { profile } = useAuth();
  const filiere = useFiliere().id;
  const access = useAccess();
  const { lib, error: e1 } = useLibrary();
  const { progress, error: e2 } = useProgress();
  // Jauge « Prêt pour le partiel ? » : recalculée seulement quand les QCM ou les réponses changent.
  // Message « Changement du site » (adhésion) après le partiel : pas pour les P2 et les K3, qui ont le site gratuit.
  const freeYear = isBeta(access.info?.exempt);
  // « Prêt pour le partiel ? » (jauge et compte à rebours) : réservé aux P2, qui ont le prochain partiel (07/12, demande de Lounis) ; l'admin le voit aussi.
  const showReady = access.info?.exempt === "p2" || profile?.role === "admin";
  const examDone = useMemo(() => (lib ? recentExam(lib.tags) : null), [lib]);
  const readiness = useMemo(() => (lib && progress ? buildReadiness(lib.questions, lib.tags, progress.attempts, progress.cards).filter(p2Ue) : []), [lib, progress]);
  // Accueil épuré : la série et les nouveautés tiennent dans deux pastilles, leur détail s'ouvre au clic.
  const [pop, setPop] = useState<"streak" | "news" | null>(null);
  // Choix de la quête façon jeu vidéo, ouvert par « Commencer » sur l'écran de chargement (src/lib/splash.ts).
  const [picker, setPicker] = useState(takeIntro);
  useEffect(() => {
    const open = (e: Event) => { if (takeIntro()) { e.preventDefault(); setPicker(true); } };
    window.addEventListener(INTRO_EVENT, open);
    return () => window.removeEventListener(INTRO_EVENT, open);
  }, []);
  const [newsSeen] = useState(seenNewsDate);
  const { data: sheets, error: e3 } = useAsync(listSheets, []);
  const daily = useAsync(async () => {
    const [quests, wallet, streak] = await Promise.all([dailyQuests(), loadWallet(), getStreak()]);
    return { quests, wallet, streak };
  }, []);
  // « Récupérer mes récompenses » de la colonne de droite : /#quetes-du-jour → défilement vers les quêtes.
  const { hash } = useLocation();
  const ready = !!(lib && progress && sheets && daily.data);
  useEffect(() => {
    if (ready && hash === `#${QUESTS_ANCHOR}`) requestAnimationFrame(() => scrollToQuests());
  }, [ready, hash]);
  // Coffres à ouvrir (niveaux atteints, quêtes du jour toutes réclamées) : chargés à part, comme les amis.
  const chests = useAsync(syncChests, []);
  // Fin de saison (28/11) : la cérémonie s'ouvre d'elle-même une fois, tant que la saison vient de se finir.
  const seasonEnd = useAsync(() => (profile ? lastSeasonEnd(profile.id) : Promise.resolve(null)), [profile?.id]);
  const [seasonClosed, setSeasonClosed] = useState(false);
  const showSeason = !!(profile && seasonEnd.data && !seasonClosed && seasonEndFresh(seasonEnd.data) && !seasonEndSeen(seasonEnd.data.season, profile.id));
  // Amis et duels : chargés à part, la page s'affiche même si cette partie échoue.
  const social = useAsync(async () => {
    const [friends, duels] = await Promise.all([myFriends(), myDuels()]);
    return { friends, duels };
  }, []);
  const e4 = daily.error;
  if (e1 || e2 || e3 || e4) return <ErrorBox message={(e1 || e2 || e3 || e4)!} />;
  if (!lib || !progress || !sheets || !daily.data) return <Spinner />;
  const { quests: todayQuests, wallet, streak } = daily.data;
  const mySheets = sheets.filter((s) => !lib.hiddenUeNames.has(s.subject));
  const { coins, equipped } = wallet;

  const now = Date.now();
  const known = new Set(lib.questions.map((q) => q.id));
  const cards = progress.cards.filter((c) => known.has(c.question_id));
  const due = cards.filter((c) => c.state === "ancrage" && isDue({ state: c.state, due: Date.parse(c.due) }, now)).length;
  const fresh = lib.questions.filter((q) => !progress.lastByQuestion.has(q.id)).length;

  const xp = xpFor(progress.attempts) + wallet.earnedXp;
  const { level, into, needed } = levelFor(xp);
  // Thème de la saison pneumo-hémato : proposé aux étudiants qui voient ces UE (D1), pendant la saison.
  const seasonTheme = seasonThemeAvailable() && lib.tags.some((t) => t.category === "UE" && (t.name === "Hémato-Cancéro" || t.name === "Pneumologie"));
  const name = profile?.display_name || profile?.username;
  const news = newsFor(new Set(lib.tags.filter((t) => t.category === "UE").map((t) => t.name)), undefined, undefined, filiere);

  const friends = social.data?.friends ?? [];
  const pals = friends.filter((f) => f.status === "ami");
  const toPlay = (social.data?.duels ?? []).filter((d) => d.my_score === null && !d.expired).length;
  const received = friends.filter((f) => f.status === "reçue").length;

  // La quête conseillée : d'abord les erreurs à revoir, puis un défi en attente, sinon de nouveaux QCM, sinon la lecture.
  const advised: QuestId = due > 0 ? "ancrage" : toPlay > 0 ? "duel" : fresh > 0 ? "qcm" : "fiches";

  // Session de QCM laissée en cours (S'entraîner la garde dans le navigateur).
  const savedRaw = profile ? loadSession(sessionKey(profile.id)) : null;
  const saved = savedRaw ? restorable(savedRaw, new Map(lib.questions.map((q) => [q.id, q]))) : null;
  const weak = examDone === null && showReady ? readiness.find((u) => u.weakest) ?? null : null;

  // « Continuer » : une seule action évidente, choisie pour l'étudiant (05/12, refonte de l'accueil).
  const next: { eyebrow: string; title: string; detail: string; to: string; cta: string; why: QuestId | "weak" | "resume" } =
    saved ? {
      eyebrow: "Session en cours", title: "Reprends où tu en étais",
      detail: `${sessionDone(saved.slots)} / ${plural(saved.questions.length, "QCM")} faits`,
      to: "/libre?reprendre=1", cta: "Reprendre", why: "resume",
    } : !access.hess && due > 0 ? {
      eyebrow: "Ancrage du jour", title: "Revois tes erreurs",
      detail: `${plural(due, "QCM")} à revoir aujourd'hui`, to: "/ancrage?start=1", cta: "Lancer l'ancrage", why: "ancrage",
    } : weak?.weakest ? {
      eyebrow: "Point faible", title: `${weak.ue.name} · ${weak.weakest.title}`,
      detail: `${Math.round(100 * weak.weakest.mastery)} % maîtrisé · 20 QCM ciblés`,
      to: `/pret?ue=${weak.ue.id}&travailler=${weak.weakest.key}`, cta: "Travailler", why: "weak",
    } : fresh > 0 ? {
      eyebrow: "Entraînement", title: "Attaque de nouveaux QCM",
      detail: `${plural(fresh, "QCM")} jamais ${fresh > 1 ? "faits" : "fait"}`, to: "/libre", cta: "S'entraîner", why: "qcm",
    } : {
      eyebrow: "Bibliothèque", title: "Relis tes fiches", detail: plural(mySheets.length, "fiche"), to: "/fiches", cta: "Ouvrir", why: "fiches",
    };

  // Les autres activités, en liste compacte (avant : 4 grandes cartes avec description).
  const quests: Quest[] = [
    { id: "qcm", kind: "Entraînement", title: "Affronter des QCM", icon: ICONS.qcm, count: fresh,
      countLabel: fresh > 1 ? "QCM jamais faits" : "QCM jamais fait", to: "/libre", cta: "S'entraîner" },
    ...(access.hess ? [] : [{ id: "ancrage" as const, kind: "Ancrage", title: "Revoir ses erreurs", icon: ICONS.ancrage, count: due,
      countLabel: "à revoir aujourd'hui", to: due ? "/ancrage?start=1" : "/ancrage", cta: due ? "Lancer l'ancrage" : "Voir mes ancrages" }]),
    { id: "fiches", kind: "Bibliothèque", title: "Relire ses fiches", icon: ICONS.fiches, count: mySheets.length,
      countLabel: mySheets.length > 1 ? "fiches de cours" : "fiche de cours", to: "/fiches", cta: "Ouvrir la bibliothèque" },
    ...(access.hess ? [] : [{ id: "duel" as const, kind: "Duel", title: "Défier un ami", icon: ICONS.duel, count: toPlay || pals.length,
      countLabel: toPlay ? (toPlay > 1 ? "défis à relever" : "défi à relever") : pals.length > 1 ? "amis" : "ami",
      to: "/duels", cta: toPlay ? "Relever le défi" : "Lancer un duel",
      extra: received ? <Link className="quest-alt" to="/duels">{plural(received, "demande")} d'ami à accepter</Link> : undefined }]),
  ];

  return (
    <>
      {picker && <QuestPicker quests={quests} advised={advised} name={name} onClose={() => setPicker(false)} />}
      {seasonTheme && <BloodCells />}
      <div className="home-chips">
        {seasonTheme && <SeasonThemeChip all={profile?.role === "admin"} />}
        <StreakChip s={streak} open={pop === "streak"} onToggle={() => setPop(pop === "streak" ? null : "streak")} />
        <NewsButton items={news} open={pop === "news"} onToggle={() => setPop(pop === "news" ? null : "news")} />
      </div>
      {pop === "streak" && <div className="home-pop"><StreakCard s={streak} /></div>}
      {pop === "news" && <NewsPanel items={news} seen={newsSeen} />}
      {/* Le thème vient du choix de l'équipe (TeamPickScreen) : plus de carte de présentation des thèmes (30/11). */}
      <TeamPickScreen />

      <section className="player" style={equipped.color ? { "--badge-a": equipped.color.style.a, "--badge-b": equipped.color.style.b } as CSSProperties : undefined}>
        <LevelBadge level={level} frame={equipped.frame} skin={equipped.skin} color={equipped.color} />
        <div className="player-main">
          <Link to="/rangs" className="player-rank">{rankFor(level, filiere)} · niveau {level}</Link>
          <h1 className="player-name">Bonjour {name} <TitleChip title={equipped.title} /></h1>
          <XpBar into={into} needed={needed} />
          <div className="player-meta">
            <span>{into} / {needed} XP</span>
            <Link className="coins" to="/boutique" title="Dépenser mes pièces dans la boutique">
              <span className="coin" aria-hidden="true" />{plural(coins, "pièce")}
            </Link>
          </div>
        </div>
      </section>

      {(social.data || social.error) && (
        <NewAchievements name={name ?? "Je"} list={achievementsFrom({
          questions: lib.questions, tags: lib.tags, attempts: progress.attempts, duels: social.data?.duels ?? [],
          bestStreak: streak.best, owned: wallet.owned, filiere,
        })} />
      )}

      {showSeason && <SeasonEndScreen end={seasonEnd.data!} userId={profile!.id} onClose={() => setSeasonClosed(true)} />}

      <section className={`card next-card next-${next.why}`} data-testid="next-card">
        <div className="next-text">
          <div className="next-eyebrow">{next.eyebrow}</div>
          <h2 className="next-title">{next.title}</h2>
          <div className="next-detail">{next.detail}</div>
        </div>
        <Link className="btn primary chunky next-go" to={next.to}>{next.cta} <span aria-hidden="true">▸</span></Link>
      </section>

      {/* Une seule annonce à la fois : la première affichée cache les suivantes (CSS .home-notices). */}
      <div className="home-notices">
        {profile && access.info?.exempt === "p2" && Date.now() < P2_LUCK_UNTIL && <P2GoodLuckCard userId={profile.id} />}
        {profile && access.info?.exempt === "p2" && surveyOpen(P2_SURVEY) && !surveyDone(P2_SURVEY.id, profile.id) && <SurveyCard />}
        {examDone !== null && !freeYear && <AfterExamCard examAt={examDone} />}
        {profile && <ReportThanks userId={profile.id} />}
        {chests.data && <ChestCard chests={chests.data} onOpened={() => { chests.reload(); daily.reload(); }} />}
        {profile && wallet.owned.has("cadre-soutien") && (
          <SupporterGift userId={profile.id} equipped={equipped.frame?.id === "cadre-soutien"} onEquipped={() => daily.reload()} />
        )}
        {profile && access.info?.exempt === "p2" && !access.info.member_until && <P2DonCard userId={profile.id} />}
        {wallet.bonuses.includes("welcome-pack") && <WelcomePack equipped={equipped.frame?.id === "cadre-pionnier"} />}
        <RecapBanner attempts={progress.attempts} />
        <InstallApp />
      </div>

      {showReady && (examDone === null || freeYear) && <ReadinessCard list={readiness} hideGo />}

      <h2 className="quest-heading">Choisis ta quête</h2>
      <div className="quests">
        {quests.map((q) => (
          <article key={q.id} className={`quest quest-${q.id}${q.id === advised ? " advised" : ""}`} data-quest={q.id}>
            {q.id === advised && <span className="quest-ribbon">Conseillé</span>}
            <svg className="quest-icon" viewBox="0 0 24 24" aria-hidden="true">{q.icon}</svg>
            <div className="quest-kind">{q.kind}</div>
            <h3 className="quest-title">{q.title}</h3>
            <div className="quest-stat"><span className="quest-count">{q.count}</span> {q.countLabel}</div>
            <Link className="btn quest-go" to={q.to}>{q.cta} <span aria-hidden="true">▸</span></Link>
            {q.extra}
          </article>
        ))}
      </div>

      {social.data && (received > 0 || pals.length > 0) && <HomeFriends friends={friends} onChange={social.reload} />}

      <DailyQuests quests={todayQuests} onClaimed={() => { daily.reload(); chests.reload(); }} />
    </>
  );
}

// Mes amis, sur l'accueil : demandes reçues à accepter, amis à défier en un clic (duel toutes matières).
function HomeFriends({ friends, onChange }: { friends: Player[]; onChange: () => void }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const received = friends.filter((f) => f.status === "reçue");
  const pals = friends.filter((f) => f.status === "ami");

  async function act(id: string, fn: () => Promise<void>) {
    setBusy(id);
    setError(null);
    try { await fn(); onChange(); } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }
  async function challenge(id: string) {
    setBusy(id);
    setError(null);
    try {
      const d = await createDuel(id, null);
      navigate(`/duel/${d.code}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(null);
    }
  }

  return (
    <section className="card home-friends">
      <div className="toolbar">
        <h2>👥 Mes amis</h2>
        <Link className="link small" to="/duels">{pals.length || received.length ? "Tout voir" : "Ajouter des amis"} ▸</Link>
      </div>
      {error && <div className="alert bad">{error}</div>}
      {received.length > 0 && (
        <ul className="duel-list">
          {received.map((p) => (
            <li key={p.id} className="duel-row friend-request">
              <span>🔔 <strong>{p.name}</strong> veut être ton ami</span>
              <span className="row-actions">
                <button type="button" className="btn small-btn primary" disabled={busy === p.id} onClick={() => act(p.id, () => requestFriend(p.id))}>Accepter</button>
                <button type="button" className="link small" disabled={busy === p.id} onClick={() => act(p.id, () => removeFriend(p.id))}>Refuser</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {pals.length > 0 ? (
        <ul className="duel-list">
          {pals.slice(0, 6).map((p) => (
            <li key={p.id} className="duel-row">
              <span><strong>{p.name}</strong> <span className="muted small">{p.promo}</span></span>
              <button type="button" className="btn small-btn btn-duel" disabled={busy === p.id} onClick={() => challenge(p.id)}>
                {busy === p.id ? "…" : "⚔️ Défier"}
              </button>
            </li>
          ))}
        </ul>
      ) : received.length === 0 && (
        <p className="muted small">
          Pas encore d'amis sur le site. <Link to="/duels">Cherche leur pseudo</Link>, ou envoie-leur un lien de défi : relever ton défi vous rend amis.
        </p>
      )}
      {pals.length > 6 && <p className="muted small"><Link to="/duels">Voir tes {pals.length} amis</Link></p>}
    </section>
  );
}

// Quêtes du jour : progression, puis bouton pour réclamer la récompense une fois terminée.
function DailyQuests({ quests, onClaimed }: { quests: DailyQuest[]; onClaimed: () => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const done = quests.filter((q) => q.claimed).length;

  async function claim(q: DailyQuest) {
    setBusy(q.id);
    try {
      const c = await claimQuest(q.id);
      setMessage({ ok: true, text: `${q.title} : +${c.xp ? `${c.xp} XP` : plural(c.coins, "pièce")} !` });
      onClaimed();
      window.dispatchEvent(new Event(QUESTS_CHANGED));
    } catch (e) {
      setMessage({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="card daily" id={QUESTS_ANCHOR}>
      <div className="toolbar">
        <h2>Quêtes du jour</h2>
        <span className="muted small">{done} / {quests.length} terminées · renouvelées à minuit</span>
      </div>
      {message && <div className={message.ok ? "daily-msg ok" : "daily-msg bad"} role="status">{message.text}</div>}
      <ul className="daily-list">
        {quests.map((q) => {
          const complete = q.progress >= q.target;
          return (
            <li key={q.id} className={q.claimed ? "daily-quest claimed" : "daily-quest"} data-daily={q.id}>
              <div className="daily-main">
                <div className="daily-title">{q.title}</div>
                <div className="muted small">{q.description}</div>
                <div className="daily-bar"><span style={{ width: `${(100 * q.progress) / q.target}%` }} /></div>
              </div>
              <div className="daily-side">
                <span className={q.xp ? "reward xp-reward" : "reward coin-reward"}>
                  {q.xp ? `+${q.xp} XP` : <><span className="coin" aria-hidden="true" />+{q.coins}</>}
                </span>
                {q.claimed
                  ? <span className="daily-state">Réclamée ✓</span>
                  : complete
                    ? <button type="button" className="btn small-btn daily-claim" disabled={busy !== null}
                        onClick={() => claim(q)}>{busy === q.id ? "…" : "Réclamer"}</button>
                    : <span className="daily-state">{q.progress} / {q.target}</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// Bannière du welcome pack (inscrits d'avant la saison 1), jusqu'à ce que le joueur la ferme.
function WelcomePack({ equipped }: { equipped: boolean }) {
  const key = "welcome-pack-vu";
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem(key) === "1"; } catch { return false; }
  });
  if (hidden) return null;
  function close() {
    try { localStorage.setItem(key, "1"); } catch { /* stockage indisponible */ }
    setHidden(true);
  }
  return (
    <section className="card welcome-pack">
      <Emblem name="pionnier" className="welcome-emblem" />
      <div className="welcome-text">
        <strong>🎁 Ton welcome pack est arrivé !</strong>
        <span className="muted small">
          Merci d'être là avant la saison 1 : <strong className="ink">+67 pièces</strong> et le cadre exclusif <strong className="ink">Pionnier</strong>,
          introuvable après le 1er novembre.
        </span>
      </div>
      <div className="welcome-actions">
        {!equipped && <Link className="btn primary" to="/boutique?onglet=badges">Équiper mon cadre</Link>}
        <button type="button" className="link" onClick={close}>Fermer</button>
      </div>
    </section>
  );
}

// Cadre « Soutien » reçu après un don (offert par un admin) : remerciement sur l'accueil, une fois par compte (navigateur).
// P2 (accès gratuit) : invitation discrète à faire un don (05/12, des P2 ne trouvaient pas comment donner).
// Masquable pour de bon (navigateur) ; disparaît d'elle-même après un don.
// Message de bonne chance aux P2 Med avant les partiels du jeudi 17/12 (16/12, demande de Lounis),
// affiché jusqu'au vendredi 18/12 0 h (Paris). Le coffre de bonne chance est créé par sync_chests().
const P2_LUCK_UNTIL = Date.parse("2026-12-18T00:00:00+01:00");

function P2GoodLuckCard({ userId }: { userId: string }) {
  const key = `lmdp-p2-bonne-chance-2026-12.${userId}`;
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem(key) === "1"; } catch { return false; }
  });
  if (hidden) return null;
  const close = () => {
    try { localStorage.setItem(key, "1"); } catch { /* stockage indisponible */ }
    setHidden(true);
  };
  return (
    <section className="card welcome-pack supporter-gift" data-testid="p2-luck-card">
      <span className="welcome-emblem" aria-hidden="true" style={{ fontSize: 44, lineHeight: 1 }}>🍀</span>
      <div className="welcome-text">
        <strong>Bon partiel les P2 !</strong>
        <span className="muted small">
          Toute l'équipe LMDP vous souhaite bonne chance. InshAllah vous réussissez, si Dieu le veut ! On espère que le site vous a servi.
          Pensez à faire une pause après le partiel. Et à la fin de la semaine, on ajoute l'<strong>ANATOMIE</strong> sous forme de jeu vidéo !!
          En attendant, un coffre de bonne chance vous attend 🎁
        </span>
      </div>
      <div className="welcome-actions">
        <button type="button" className="btn primary" onClick={close}>Ouvrir mon coffre 🎁</button>
      </div>
    </section>
  );
}

function P2DonCard({ userId }: { userId: string }) {
  const key = `lmdp-p2-don-vu.${userId}`;
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem(key) === "1"; } catch { return false; }
  });
  if (hidden) return null;
  const close = () => {
    try { localStorage.setItem(key, "1"); } catch { /* stockage indisponible */ }
    setHidden(true);
  };
  return (
    <section className="card welcome-pack supporter-gift" data-testid="p2-don-card">
      <Emblem name="soutien" className="welcome-emblem" />
      <div className="welcome-text">
        <strong>💚 Version bêta : le site est gratuit pour ta promo</strong>
        <span className="muted small">
          Si tu veux nous aider à payer l'hébergement et l'IA, tu peux faire un don libre de 5 à 15 €. Jamais obligatoire !
        </span>
      </div>
      <div className="welcome-actions">
        <Link className="btn primary" to="/soutenir">Faire un don</Link>
        <button type="button" className="link" onClick={close}>Plus tard</button>
      </div>
    </section>
  );
}

function SupporterGift({ userId, equipped, onEquipped }: { userId: string; equipped: boolean; onEquipped: () => void }) {
  const site = useSiteName();
  const key = `lmdp-soutien-vu.${userId}`;
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem(key) === "1"; } catch { return false; }
  });
  const [busy, setBusy] = useState(false);
  if (hidden) return null;
  function close() {
    try { localStorage.setItem(key, "1"); } catch { /* stockage indisponible */ }
    setHidden(true);
  }
  async function equip() {
    setBusy(true);
    try { await equipItem("frame", "cadre-soutien"); onEquipped(); close(); } finally { setBusy(false); }
  }
  return (
    <section className="card welcome-pack supporter-gift" data-testid="supporter-gift">
      <Emblem name="soutien" className="welcome-emblem" />
      <div className="welcome-text">
        <strong>💚 Merci pour ton don !</strong>
        <span className="muted small">
          Tu reçois le cadre exclusif <strong className="ink">Soutien</strong>, réservé à celles et ceux qui font vivre le site.
          Et comme promis : le site t'est offert à vie 🎁
        </span>
        <span className="muted small">— {site}</span>
      </div>
      <div className="welcome-actions">
        {!equipped && <button type="button" className="btn primary" onClick={equip} disabled={busy}>Équiper mon cadre</button>}
        <button type="button" className="link" onClick={close}>Fermer</button>
      </div>
    </section>
  );
}

// Annonce les succès débloqués depuis la dernière visite (la première fois, on note simplement ceux déjà acquis).
function NewAchievements({ list, name }: { list: Achievement[]; name: string }) {
  const site = useSiteName();
  const unlocked = list.filter((a) => a.unlocked);
  const [fresh, setFresh] = useState<Achievement[] | null>(null);
  const key = unlocked.map((a) => a.id).join(",");
  useEffect(() => {
    syncAchievements(unlocked.map((a) => a.id)).catch(() => undefined); // pour la carte joueur
    const seen = seenAchievements();
    if (!seen) { markSeen(unlocked.map((a) => a.id)); return; }
    const news = unlocked.filter((a) => !seen.has(a.id));
    if (news.length) { setFresh(news); play("badge"); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  if (!fresh?.length) return null;
  const a = fresh[0];
  const close = () => {
    const rest = fresh.slice(1);
    if (!rest.length) markSeen(unlocked.map((x) => x.id));
    setFresh(rest);
  };
  return (
    <Celebration
      pill={fresh.length > 1 ? `Nouveau succès · encore ${fresh.length - 1}` : "Nouveau succès"}
      big={<AchievementBadge a={a} size={130} />}
      title={a.name}
      text={<>{a.desc}. <Link to="/succes" onClick={close}>Voir tous mes succès</Link></>}
      share={{ pill: "NOUVEAU SUCCÈS", big: a.icon, title: a.name, subtitle: `${name} a débloqué « ${a.name} » : ${a.desc.toLowerCase()}` }}
      message={`🏅 J'ai débloqué le succès « ${a.name} » sur ${site} (${a.desc.toLowerCase()}). Tu fais mieux ? 😏`}
      fileName={`succes-${a.id}.png`}
      onClose={close}
    />
  );
}

// Questionnaire des P2 après les partiels du 17/12 (demande de Lounis) : affiché tant qu'il n'est pas envoyé (navigateur).
function SurveyCard() {
  return (
    <section className="card survey-card" data-survey-card>
      <span className="survey-card-icon" aria-hidden="true">📝</span>
      <div>
        <strong>Ton avis sur le site</strong>
        <span className="muted small">3 minutes pour noter le site et choisir avec nous la suite : jeu d'anatomie, neuro, uro…</span>
      </div>
      <Link className="btn primary chunky" to="/avis">Donner mon avis</Link>
    </section>
  );
}

// Début de mois : le récap du mois précédent est prêt (masquable, une fois par mois).
function RecapBanner({ attempts }: { attempts: { created_at: string }[] }) {
  const last = prevMonth(currentMonth());
  const key = `recap-vu-${last}`;
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem(key) === "1"; } catch { return false; } });
  const day = Number(new Date().toLocaleDateString("fr-FR", { timeZone: "Europe/Paris", day: "numeric" }));
  if (hidden || day > 10 || !recapMonths(attempts).includes(last)) return null;
  const close = () => { try { localStorage.setItem(key, "1"); } catch { /* navigation privée */ } setHidden(true); };
  return (
    <section className="card recap-banner">
      <span className="recap-banner-icon" aria-hidden="true">🎁</span>
      <div><strong>Ton récap de {monthLabel(last).split(" ")[0]} est prêt !</strong><br />
        <span className="muted small">Tes QCM, ta matière n°1, ton rythme et ton classement, à envoyer à tes amis.</span></div>
      <div className="welcome-actions">
        <Link className="btn primary" to={`/recap?mois=${last}`} onClick={close}>Voir mon récap</Link>
        <button type="button" className="link" onClick={close}>Plus tard</button>
      </div>
    </section>
  );
}
