import { useState, type CSSProperties } from "react";
import { buyItem, equipItem, loadWallet } from "../api/shop";
import { useAuth } from "../auth/AuthProvider";
import { LevelBadge, TitleChip } from "../components/Cosmetics";
import { Chips, ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";
import { useAsync } from "../lib/useAsync";
import type { ItemKind, ShopItem } from "../types";

const KINDS: [ItemKind, string][] = [
  ["frame", "Cadres"],
  ["title", "Titres"],
  ["color", "Couleurs"],
  ["theme", "Thèmes"],
];

// Aperçu d'un article : le badge ou le titre tel qu'il apparaîtra sur l'accueil.
function Preview({ item }: { item: ShopItem }) {
  if (item.kind === "title") return <TitleChip title={item} />;
  if (item.kind === "frame") return <LevelBadge level="★" frame={item} size={56} />;
  if (item.kind === "color") return <LevelBadge level="★" color={item} size={56} />;
  return (
    <div className="theme-swatch" style={{ "--badge-a": item.style.a, "--badge-b": item.style.b } as CSSProperties} />
  );
}

export function ShopPage() {
  const { profile } = useAuth();
  const { data: wallet, error, reload } = useAsync(loadWallet, []);
  const [kind, setKind] = useState<ItemKind>("frame");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  if (error) return <ErrorBox message={error} />;
  if (!wallet) return <Spinner />;
  const { coins, items, owned, equipped } = wallet;

  async function act(item: ShopItem, action: "buy" | "equip" | "unequip") {
    setBusy(item.id);
    try {
      if (action === "buy") {
        await buyItem(item.id);
        await equipItem(item.kind, item.id);
        setMessage({ ok: true, text: `${item.name} acheté et équipé !` });
      } else {
        await equipItem(item.kind, action === "equip" ? item.id : null);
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
  const shown = items.filter((i) => i.kind === kind && (owned.has(i.id) || !i.available_from || Date.parse(i.available_from) <= now));

  return (
    <>
      <div className="toolbar">
        <h1 className="page-title">Boutique</h1>
        <span className="coins shop-wallet"><span className="coin" aria-hidden="true" />{plural(coins, "pièce")}</span>
      </div>

      <section className="card shop-preview" style={equipped.color ? { "--badge-a": equipped.color.style.a, "--badge-b": equipped.color.style.b } as CSSProperties : undefined}>
        <LevelBadge level="★" frame={equipped.frame} color={equipped.color} />
        <div>
          <div className="muted small">Ton profil</div>
          <div className="player-name">{profile?.display_name || profile?.username} <TitleChip title={equipped.title} /></div>
          <div className="muted small">Gagne des pièces avec les quêtes du jour, puis personnalise ton profil.</div>
        </div>
      </section>

      <Chips value={kind} onChange={(k) => setKind(k as ItemKind)} options={KINDS} />
      {message && <div className={message.ok ? "daily-msg ok" : "daily-msg bad"} role="status">{message.text}</div>}

      <div className="shop-grid">
        {shown.map((item) => {
          const has = owned.has(item.id);
          const on = equipped[item.kind]?.id === item.id;
          return (
            <article key={item.id} className={`shop-item${on ? " equipped" : ""}${item.available || has ? "" : " soon"}`} data-item={item.id}>
              <div className="shop-visual"><Preview item={item} /></div>
              <h3 className="shop-name">{item.name}</h3>
              <p className="muted small shop-desc">{item.description}</p>
              {on ? (
                <button type="button" className="btn small-btn" disabled={busy !== null} onClick={() => act(item, "unequip")}>Retirer</button>
              ) : has ? (
                <button type="button" className="btn small-btn primary" disabled={busy !== null} onClick={() => act(item, "equip")}>Équiper</button>
              ) : !item.available ? (
                <span className="btn small-btn" aria-disabled="true">{item.style.exclusive ? "Exclusif" : "Bientôt"}</span>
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
    </>
  );
}
