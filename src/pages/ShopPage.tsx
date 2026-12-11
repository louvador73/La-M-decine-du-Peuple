import { useState, type CSSProperties } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { buyItem, equipItem, loadWallet } from "../api/shop";
import { invalidate, ME } from "../lib/dataCache";
import { buyStreakFreeze, getStreak, MAX_FREEZES } from "../api/streak";
import { useAuth } from "../auth/AuthProvider";
import { GoodBurst } from "../components/Celebrate";
import { LevelBadge, TitleChip } from "../components/Cosmetics";
import { playGoodSound } from "../lib/fx";
import { Chips, ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";
import { SUPPORT_FRAME } from "../lib/support";
import { useAsync } from "../lib/useAsync";
import { isSkin, slotOf, type ItemKind, type ShopItem } from "../types";

// « gels » : les gels de série, consommables, à côté des cosmétiques.
// Les cadres sont rangés en deux onglets (30/11) : « Skins » (avatars) et « Badges » (cadres à emblème), qui se portent ensemble.
type Tab = Exclude<ItemKind, "frame"> | "skin" | "badge" | "gels";
const KINDS: [Tab, string][] = [
  ["skin", "Skins"],
  ["badge", "Badges"],
  ["title", "Titres"],
  ["color", "Couleurs"],
  ["effect", "Effets"],
  ["sound", "Sons"],
  ["theme", "Thèmes"],
  ["gels", "Gels de série"],
];

// Rayons de la boutique (30/11, demande de Lounis) : le pass de combat en tout premier, puis les profs, les étudiants,
// les exclusifs des coffres et le reste. Un rayon vide n'est pas affiché.
const SECTIONS: { id: string; title: string; test: (i: ShopItem) => boolean }[] = [
  { id: "pass", title: "🏆 Pass de combat", test: (i) => !!i.style.pass },
  { id: "profs", title: "👨‍🏫 Profs", test: (i) => ["cadre-baddie", "cadre-la-barriere", "cadre-belier", "cadre-tata-chantal"].includes(i.id) },
  { id: "etudiants", title: "🎓 Étudiants", test: (i) => ["cadre-oussama", "cadre-oussama-saiyan", "cadre-ferraraph"].includes(i.id) },
  { id: "coffres", title: "🎁 Dans les coffres", test: (i) => !!i.style.chest },
  { id: "autres", title: "✨ Autres", test: () => true },
];
const sectionOf = (i: ShopItem) => SECTIONS.find((s) => s.test(i))!.id;
// Masqués pour l'instant (30/11) : les cadres du début. Ceux qui les possèdent les voient toujours pour les équiper.
const HIDDEN = new Set(["cadre-67ers", "cadre-pionnier"]);

// Aperçu d'un article : le badge ou le titre tel qu'il apparaîtra sur l'accueil.
function Preview({ item }: { item: ShopItem }) {
  if (item.kind === "effect" && item.style.fx) return <EffectPreview item={item} />;
  if (item.kind === "sound" && item.style.sound) {
    const sound = item.style.sound;
    return (
      <button type="button" className="fx-preview sound" style={{ "--fx-a": item.style.a, "--fx-b": item.style.b } as CSSProperties}
        onClick={() => playGoodSound(sound)} aria-label={`Écouter : ${item.name}`}>
        <span aria-hidden="true">{sound === "beat" ? "❤️" : "🫁"}</span> ▶ Écouter
      </button>
    );
  }
  if (item.kind === "title") return <TitleChip title={item} />;
  if (item.kind === "frame") return <LevelBadge level="★" frame={item} size={56} />;
  if (item.kind === "color") return <LevelBadge level="★" color={item} size={56} />;
  return (
    <div className="theme-swatch" style={{ "--badge-a": item.style.a, "--badge-b": item.style.b } as CSSProperties} />
  );
}

// Aperçu d'un effet de bonne réponse : une mini carte « ✓ Juste ! » ; toucher rejoue l'effet.
function EffectPreview({ item }: { item: ShopItem }) {
  const [k, setK] = useState(0);
  return (
    <button type="button" className="fx-preview" style={{ "--fx-a": item.style.a, "--fx-b": item.style.b } as CSSProperties}
      onClick={() => setK((n) => n + 1)} aria-label={`Voir l'effet : ${item.name}`}>
      <span className="fx-preview-ok">✓ Juste !</span>
      <GoodBurst key={k} effect={item.style.fx!} />
    </button>
  );
}

export function ShopPage() {
  const { profile } = useAuth();
  const { data, error, reload } = useAsync(async () => {
    invalidate(ME); // la boutique montre toujours le solde exact (le porte-monnaie est gardé 2 minutes ailleurs)
    const [wallet, streak] = await Promise.all([loadWallet(), getStreak()]);
    return { wallet, streak };
  }, []);
  const [params] = useSearchParams();
  const [kind, setKind] = useState<Tab>(params.get("onglet") === "gels" ? "gels" : params.get("onglet") === "badges" ? "badge" : "skin");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;
  const { wallet, streak } = data;
  const { coins, items, owned, equipped } = wallet;

  async function buyFreeze() {
    setBusy("gel");
    try {
      await buyStreakFreeze();
      setMessage({ ok: true, text: "Gel de série acheté : ta série est protégée si tu rates un jour 🧊" });
      reload();
    } catch (e) {
      setMessage({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  async function act(item: ShopItem, action: "buy" | "equip" | "unequip") {
    setBusy(item.id);
    try {
      if (action === "buy") {
        await buyItem(item.id);
        await equipItem(slotOf(item), item.id);
        setMessage({ ok: true, text: `${item.name} acheté et équipé !` });
      } else {
        await equipItem(slotOf(item), action === "equip" ? item.id : null);
        setMessage(null);
      }
      reload();
    } catch (e) {
      setMessage({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  // Les articles programmés restent cachés jusqu'à leur date de mise en vente.
  const now = Date.now();
  const inTab = (i: ShopItem) => kind === "skin" ? isSkin(i) : kind === "badge" ? i.kind === "frame" && !isSkin(i) : i.kind === kind;
  const shown = items.filter((i) => inTab(i) && (owned.has(i.id) || (!HIDDEN.has(i.id) && (!i.available_from || Date.parse(i.available_from) <= now))));
  const groups = SECTIONS.map((s) => ({ ...s, list: shown.filter((i) => sectionOf(i) === s.id) })).filter((g) => g.list.length);

  return (
    <>
      <div className="toolbar">
        <h1 className="page-title">Boutique</h1>
        <span className="coins shop-wallet"><span className="coin" aria-hidden="true" />{plural(coins, "pièce")}</span>
      </div>

      <section className="card shop-preview" style={equipped.color ? { "--badge-a": equipped.color.style.a, "--badge-b": equipped.color.style.b } as CSSProperties : undefined}>
        <LevelBadge level="★" frame={equipped.frame} skin={equipped.skin} color={equipped.color} />
        <div>
          <div className="muted small">Ton profil</div>
          <div className="player-name">{profile?.display_name || profile?.username} <TitleChip title={equipped.title} /></div>
          <div className="muted small">Gagne des pièces avec les quêtes du jour, puis personnalise ton profil.</div>
        </div>
      </section>

      <Chips value={kind} onChange={setKind} options={KINDS} />
      {message && <div className={message.ok ? "daily-msg ok" : "daily-msg bad"} role="status">{message.text}</div>}

      {kind === "gels" ? (
        <div className="shop-grid">
          <article className="shop-item shop-freeze" data-item="gel-serie">
            <div className="shop-visual"><span className="freeze-icon" aria-hidden="true">🧊</span></div>
            <h3 className="shop-name">Gel de série</h3>
            <p className="muted small shop-desc">
              Tu rates un jour ? Le gel protège ta série de {plural(streak.streak, "jour")} 🔥. Utilisé automatiquement, {MAX_FREEZES} au maximum en stock.
            </p>
            <div className="freeze-stock">En stock : <strong>{streak.freezes}/{MAX_FREEZES}</strong></div>
            {streak.freezes >= MAX_FREEZES ? (
              <span className="btn small-btn" aria-disabled="true">Stock plein</span>
            ) : (
              <button type="button" className="btn small-btn shop-buy" disabled={busy !== null || coins < streak.price} onClick={buyFreeze}>
                <span className="coin" aria-hidden="true" />{streak.price}
              </button>
            )}
          </article>
        </div>
      ) : (
      groups.map((g) => (
      <section key={g.id} className="shop-section" data-section={g.id}>
        {groups.length > 1 && <h2 className="shop-section-title">{g.title}</h2>}
      <div className="shop-grid">
        {g.list.map((item) => {
          const has = owned.has(item.id);
          const on = equipped[slotOf(item)]?.id === item.id;
          return (
            <article key={item.id} className={`shop-item${on ? " equipped" : ""}${item.available || has ? "" : " soon"}`} data-item={item.id}>
              <div className="shop-visual"><Preview item={item} /></div>
              <h3 className="shop-name">{item.name}</h3>
              <p className="muted small shop-desc">{item.description}</p>
              {on ? (
                <button type="button" className="btn small-btn" disabled={busy !== null} onClick={() => act(item, "unequip")}>Retirer</button>
              ) : has ? (
                <button type="button" className="btn small-btn primary" disabled={busy !== null} onClick={() => act(item, "equip")}>Équiper</button>
              ) : item.id === SUPPORT_FRAME ? (
                <Link className="btn small-btn primary" to="/soutenir">💚 Soutenir</Link>
              ) : !item.available ? (
                <span className="btn small-btn" aria-disabled="true">{item.style.chest ? "🎁 Dans les coffres" : item.style.pass ? "🏆 Pass de combat" : item.style.exclusive ? "Exclusif" : "Bientôt"}</span>
              ) : (
                <button type="button" className="btn small-btn shop-buy" disabled={busy !== null || coins < item.price}
                  onClick={() => act(item, "buy")}>
                  <span className="coin" aria-hidden="true" />{item.price}
                </button>
              )}
              {on && <span className="shop-on">Équipé</span>}
            </article>
          );
        })}
      </div>
      </section>
      ))
      )}
    </>
  );
}
