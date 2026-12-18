-- Lots de la saison 2 des P2 (18/12, demande de Lounis), prioritaires dans la cérémonie et le classement figé.
update public.season_ends set prizes = '[
  {"rank": 1, "image": "/lots/skin-sur-mesure.jpg", "label": "Le skin de ton choix, créé sur mesure (ton avatar ou ce que tu veux)"},
  {"rank": 2, "label": "L''adhésion offerte pour toi et une personne de ton choix"},
  {"rank": 3, "label": "1 000 pièces + l''adhésion offerte pour la prochaine saison"}
]'::jsonb
where season = 2 and promo_id = '7d878dd5-6036-4917-9218-d47a9ecfb609';
