-- Lots du classement des pharma (15/12, demande de Rayan) : pas de Collège en pharma.
-- Seules les promos de la filière pharma changent ; les lots communs (leaderboard_prizes, D1 médecine)
-- et ceux des autres promos restent tels quels.
-- Valeur estimée en pièces : 1er ~200 (skin unique), 2e ~160, 3e ~100, pour que le 1er reste au-dessus.
-- Lots à remettre à la main à la fin du mois : skin dessiné, coffre ajouté dans `chests`
-- (kind 'gift', rarity 'or' ou 'argent'), gel dans `streak_freezes` à prix 0.
-- Gels de série : 2 au plus en stock ; un gel en trop est remplacé par 20 pièces, comme dans les coffres.
update promos
set prizes = '[
      {"rank": 1, "label": "Un skin personnalisé, créé sur mesure"},
      {"rank": 2, "label": "Un coffre en or + 1 gel de série"},
      {"rank": 3, "label": "Un coffre en argent + 1 gel de série"}
    ]'::jsonb,
    prize_note = null
where filiere = 'pharma';
