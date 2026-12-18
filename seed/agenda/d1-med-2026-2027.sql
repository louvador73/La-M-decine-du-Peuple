-- Planning de la fac des D1 Med (export ADE du 17/12/2026, 14/12/2026 au 01/02/2027), généré par :
--   python3 -I seed/agenda/ics2sql.py ADECal.ics <id de la promo D1 Med>
-- Gardé : SEPI, APP (une ligne par séance, groupes en note), examens, débriefings, pass externat, plénière.
-- Écarté : FIHU par groupe, EC optionnels, UE HBCC (M1), interventions SESA, réunions.
insert into public.agenda_events (promo_id, starts_on, start_time, end_time, title, kind, note) values
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2026-12-15','10:00','12:00','SEPI 4 Cancérologie 2 : Séméiologie clinique','sepi','UE 6 Hématologie Cancérologie; Jean Roget, Amphi Inférieur Sud'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2026-12-15','14:00','18:00','APP Thrombose · séance 1','td','Selon ton groupe : 14 h – 16 h : groupes 1, 3, 5, 7, 9 ; 16 h – 18 h : groupes 2, 4, 6, 8, 10'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2026-12-16','08:00','12:00','APP Thrombose · séance 1','td','Selon ton groupe : 8 h – 10 h : groupe 11 ; 10 h – 12 h : groupe 12'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2026-12-17','09:00','11:00','SEPI 3 Imagerie thoracique','sepi','UE 3 Appareil Respiratoire; Jean Roget, Amphi Central'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-05','11:00','12:00','SEPI 5 Hématologie 2 : Hémostase','sepi','UE 6 Hématologie Cancérologie; Lemarchand Amphithéâtre'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-05','14:00','18:00','APP Thrombose · séance 2 (notée)','td','Selon ton groupe : 14 h – 16 h : groupes 1, 3, 5, 7, 9 ; 16 h – 18 h : groupes 2, 4, 6, 8, 10'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-06','08:00','12:00','APP Thrombose · séance 2','td','Selon ton groupe : 8 h – 10 h : groupe 11 ; 10 h – 12 h : groupe 12'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-06','14:00','18:00','APP Obstruction bronchique · séance 1','td','Selon ton groupe : 14 h – 16 h : groupes 1, 3, 4, 6, 8, 10, 12 ; 16 h – 18 h : groupes 2, 5, 7, 9, 11'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-06','18:00','20:00','Pass externat','autre','Salles de l''IFPS'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-07','10:00','12:00','SEPI 4 Histo-Anapath','sepi','UE 3 Appareil Respiratoire; Jean Roget, Amphi Central'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-07','18:00','20:00','Pass externat','autre','Salles de l''IFPS'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-12','10:00','11:30','SEPI 6 Cancérologie 3 : Imagerie','sepi','UE 6 Hématologie Cancérologie; Jean Roget, Amphi Central'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-13','10:00','11:30','SEPI 5 Cancer bronchique','sepi','UE 3 Appareil Respiratoire; Lemarchand Amphithéâtre'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-13','14:00','18:00','APP Obstruction bronchique · séance 2 (notée)','td','Selon ton groupe : 14 h – 16 h : groupes 1, 3, 4, 6, 8, 10, 12 ; 16 h – 18 h : groupes 2, 5, 7, 9, 11'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-18','09:00','18:00','Examen FIHU Pôle S1','examen','Examen de FIHU des étudiants de ce pôle. Lemarchand Amphithéâtre,Boucherle TD 203'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-19','08:00','17:30','Examen FIHU Pôle S3','examen','Examen de FIHU des étudiants de ce pôle. Lemarchand Amphithéâtre'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-20','08:00','17:30','Examen FIHU Pôle S2','examen','Examen de FIHU des étudiants de ce pôle. Lemarchand Amphithéâtre,Boucherle Salle Mazaré'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-21','08:00','19:30','Examen FIHU Pôle T4','examen','Examen de FIHU des étudiants de ce pôle. Boucherle Amphithéâtre,Boucherle TD 203'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-21','09:00','09:30','Examen Hygiène','partiel','Lemarchand Amphithéâtre,Boucherle Salle Mazaré'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-21','09:30','10:30','Examen UE Hématologie - Cancérologie','partiel','Lemarchand Amphithéâtre,Boucherle Salle Mazaré'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-21','10:30','11:30','Examen UE Appareil respiratoire','partiel','Lemarchand Amphithéâtre,Boucherle Salle Mazaré'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-27','09:00','10:00','Debriefing UE6 Hématologie - Cancerologie','autre','Boucherle Amphithéâtre'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-27','10:00','11:30','Debriefing Hygiène + Grippe','autre','Boucherle Amphithéâtre'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-27','11:30','12:30','Debriefing Appareil respiratoire','autre','Boucherle Amphithéâtre'),
('d51d4c18-4be4-4135-94f0-2abfd16162c4','2027-01-28','10:00','12:30','Séance plénière du pack immersion','autre','Lemarchand Amphithéâtre');
insert into public.agenda_events (promo_id, starts_on, ends_on, title, kind, note) values ('d51d4c18-4be4-4135-94f0-2abfd16162c4', '2026-12-18', '2027-01-03', 'Vacances de Noël', 'vacances', 'Aucun cours à l''emploi du temps du 18 décembre au 3 janvier.');
-- Saison 2 du classement : jusqu'à la fin des partiels du jeudi 21/01/2027 (borne exclue : 22/01 0 h Paris).
update public.promos set season_until = timestamptz '2027-01-22 00:00 Europe/Paris' where id = 'd51d4c18-4be4-4135-94f0-2abfd16162c4';
delete from public.leaderboard_cache;
