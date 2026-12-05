-- NILS — FanZone Production : rattachement du compte à SA fiche. Étape bloquante, avant la toute première lecture par la chaîne.
-- Lecture seule. Remplacer <MON_COMPTE> dans l'éditeur seulement. Résultat lu par Kris seul : ni capture, ni envoi.
-- PROJET (REL-AN) : jamais essayé sur une base ; à admettre par SECURITY.
set transaction read only;
select j.id as fiche, j.prenom, j.nom, j.licence, j.ligue, count(*) over () as fiches_trouvees
from public.profiles p
join resultats.joueurs j on j.licence = p.linked_player_licence
where p.id = '<MON_COMPTE>'::uuid;
