# Ancrage QCM · Cardio

Site d'entraînement aux QCM d'annales, avec une section **Ancrage** : chaque QCM raté y entre et revient au bon moment grâce à la répétition espacée (algorithme FSRS, celui d'Anki).

## Fonctionnalités

- **Entraînement corrigé** : correction et explication proposition par proposition, barème en discordances (0 → 1 pt, 1 → 0,5, 2 → 0,2, 3 et plus → 0).
- **Annale blanche** chronométrée, corrigée à la fin.
- **Ancrage** : raté → revu le lendemain, 1 discordance → intervalle un peu plus long, sans faute → intervalle nettement allongé. Boutons « J'ai hésité » et « Trop facile » pour ajuster. Un QCM est **ancré** après 3 réussites d'affilée avec un intervalle d'au moins 21 jours.
- **Tableau de bord** : révisions du jour, prévision sur 7 jours, réussite par notion, points faibles.
- Progression enregistrée dans le navigateur, avec export et import d'un fichier de sauvegarde.

## Ajouter des QCM

Créer un fichier dans `data/` sur le modèle de `data/cardio-sqi-2024.js`, puis l'ajouter dans `index.html` avant `js/app.js`.

## Lancer en local

```
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

Site statique (HTML, CSS et JS, sans dépendance) : il peut être hébergé tel quel sur GitHub Pages, Netlify ou Vercel.
