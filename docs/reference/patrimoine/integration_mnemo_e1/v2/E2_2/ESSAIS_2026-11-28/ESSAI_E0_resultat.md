# Essai témoin E0 — résultat (CORE, 28/11/2026, GO explicite de Kris de 09:20)
**Verdict CORE : CONFORME. Annulation démontrée sur le connecteur réel pour la forme `begin;` + instructions + exception finale.** À lire et ratifier par SECURITY.

## 1. Identification
- Fichier exécuté : `E0_ESSAI_TEMOIN_ANNULATION_CONNECTEUR_NON_LANCE.sql`, SHA-256 recalculé avant soumission : `d8dc1ecde34dde1868ae193f694521e775ca9c2287e8fe519378e8f5da2ff0bf` (identique au GO et au verdict).
- Verdict SECURITY téléchargé depuis Drive et recalculé : `VERDICT_SECURITY_E0_ET_2a_v3_2026-11-28.md`, `318711ec9374bae119681bc921285dec48d724653f4a150bff6c64028eaf3b12` (identique au GO).
- Base : EOS Recette `obaggzabonueuzgwxmja` (`current_database = postgres`, PostgreSQL 17.12). Connecteur Supabase `execute_sql`.

## 2. Avant (appels distincts, lecture seule)
- `to_regclass('public.zz_e0_temoin')` = NULL ; `pg_temp.e0_t` = NULL.
- Sessions : 0 active, 0 transaction ouverte, 0 « idle in transaction », 0 session `mnemo_nuit` (autres connexions : authenticator, pgbouncer, supabase_admin, toutes au repos).
- Relevé commun (23 lignes) : toutes les lignes à référence fixe conformes. Lignes 14 et 15 relevées : `pg_default_acl` `573a7fd1d9e645c2a9c3f61b583a20f7`, attributs de rôles `e36e5e41e9755db1a6ad4a734dbf0b36`. Ligne 20 : 2196 entrées / plus ancien 2026-11-25 16:32:22.322133+00. Ligne 21 : 75.
- E1-13 v2 complet (deux requêtes, chacune séparément) : les 10 `egal_*` = true ; `tables_annexes` `8f887dd7015935470aa580dd933553cf` ; constantes du banc : `jeton_constante_banc_forme_v4` = true, `jeton_est_constante_banc` = true.

## 3. Essai (une seule soumission, texte exact du fichier, aucun COMMIT)
Réponse du connecteur : `ERROR: P0001: E0 1 1` — `CONTEXT: PL/pgSQL function inline_code_block line 1 at RAISE`.
Interprétation : la table temporaire et la table `public.zz_e0_temoin` étaient visibles, avec une ligne chacune, au moment de l'exception : les instructions ont partagé la même transaction et la même session.

## 4. Après (appels distincts)
- `to_regclass('public.zz_e0_temoin')` = **NULL** ; `pg_temp.e0_t` = NULL ; 0 relation de ces noms dans `pg_class`.
- Memberships : **45** (formule SECURITY `5de1c4eaa9979cf054b29759d9f14386`).
- 0 transaction ouverte, 0 « idle in transaction ».
- Relevé commun : **identique ligne à ligne** au relevé « avant », sauf la ligne 20 (écart autorisé) : 2196 → 2203 entrées (+7 : textes des requêtes de lecture et de l'essai enregistrés), plus ancienne entrée inchangée, `dealloc` 0, `stats_reset` inchangé. Lignes 16 à 19 inchangées. Ligne 21 inchangée (75). Lignes 14 et 15 inchangées.
- E1-13 v2 complet : les 10 `egal_*` = true, `tables_annexes` inchangé ; constantes du banc : true / true.

## 5. Écarts, incidents
Aucun. Aucune relance, aucun DROP, aucune correction manuelle. Aucune autre exécution que celles décrites ci-dessus.

## 6. Portée
E0 prouve, sur ce connecteur, qu'une exception finale après `begin;` annule toutes les instructions de la même soumission (dont un CREATE TABLE dans `public`). Cela lève la condition « E0 conforme » attachée par SECURITY à 2b, 2d v2, C5-T3, 2d-bis et à l'application 2a v3. **Aucun de ces lots n'est lancé** : chacun garde son GO distinct.
