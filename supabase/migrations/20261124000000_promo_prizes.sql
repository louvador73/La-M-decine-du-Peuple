-- Lots du classement propres à une promo (24/11, demande de Lounis : les P2, encore peu nombreux, ont 3 « lots surprise »
-- et un message « de vrais lots comme les D1 quand vous serez plus nombreux »). NULL = lots communs (leaderboard_prizes).
alter table promos add column if not exists prizes jsonb;
alter table promos add column if not exists prize_note text;
comment on column promos.prizes is 'Lots du classement de cette promo : [{"rank": 1, "label": "…"}, …] ; NULL = lots communs de leaderboard_prizes.';
comment on column promos.prize_note is 'Message affiché sous les lots de cette promo (facultatif).';
update promos set prizes = '[{"rank":1,"label":"Lot surprise"},{"rank":2,"label":"Lot surprise"},{"rank":3,"label":"Lot surprise"}]'::jsonb,
  prize_note = 'Vous êtes encore peu nombreux en P2 : quand la promo aura grandi, vous aurez de vrais lots, comme les D1 (un Collège au choix pour le 1er…). Parlez du site autour de vous 😉'
where name = 'P2 2026-2027';
