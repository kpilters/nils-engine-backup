# E2 — Lot 1 : preuves d'application (EOS Recette, 27/11/2026, après GO_E2_LOT1_20261127)

**Résultat : appliqué, conforme sur tous les critères, aucun écart.** Application par CORE, une seule instruction, base EOS Recette `obaggzabonueuzgwxmja`.

## Conditions du § 5 du verdict SECURITY
| # | Condition | Constat |
|---|---|---|
| 1 | GO distinct, CORE, une instruction | GO de Kris reçu ; une instruction `create or replace view` |
| 2 | SHA-256 du fichier appliqué | `268d658bc8c4023f13cb8daa9b9cb9a2c9b89a6a1f7f65ce6d0302f0692b8247` (copie Drive de SECURITY, identique octet à octet à la copie de CORE) ; texte collé = contenu du fichier |
| 3 | Aucune session `mnemo_*`, aucune nuit | `pg_stat_activity` : 0 session `mnemo_*` ; `cron.job` : 0 ; 0 transaction ouverte avant et après |
| 4 | `public` dans le `search_path` | `"$user", public, extensions` ; après : la vue dépend de `carnet_joueur` et `nils_orch_tours`, 0 dépendant |
| 5 | Preuves avant/après | ci-dessous |
| 6 | Bloc 4 (insertion annulée) | non requis ; non exécuté |
| 7 | Retour arrière prêt | `LOT1_retour_arriere.sql` (`fc13f1ae…4e5a`), non utilisé |
| 8 | Lot 1 bis | non appliqué |

## Avant / après
| Mesure | Avant | Après |
|---|---|---|
| Vue sous `SET LOCAL ROLE mnemo_lecture` (`current_user` = mnemo_lecture, `session_user` = postgres) | 54 lignes, md5 des ids `8c61f667da9e0d17d69f009f60850f39` | **40 lignes, md5 `28b9f1eca875db86f8a3c26d876c6c7e`** |
| Idem sous `SET LOCAL ROLE mnemo_ecriture` | 54, `8c61…0f39` | **40, `28b9…6c7e`** |
| Ensemble d'ids après | — | 41–56, 73–88, 9000001–9000008 = `LOT1_ids_apres_attendus.txt` ; les 14 ids E1 sont absents |
| `nils_orch_tours` | 57 tours, séquence 88, 15 tours E1 | **inchangé** (57, 88, 15) |
| Propriétaire, ACL, options | `postgres` ; `{postgres, service_role, mnemo_lecture, mnemo_ecriture}` ; reloptions NULL | **identiques** |
| Colonnes (8, ordre) | `id, membre_id, cree_le, message, reponse, statut, fiche_id, session_id` | **identiques** |
| Dépendances | de `carnet_joueur`, `nils_orch_tours` ; 0 dépendant | **identiques** |
| E1-13 v2 (10 indicateurs `egal_*`) | tous vrais | **tous vrais** ; valeurs identiques (dont ACL tables `c976f393…`, ACL fonctions `8325ba70…`, 26 policies, séquence 88, journal 49, registre 18, signaux 0) |
| md5 de `pg_get_viewdef` | `39654d862c93b1604b21179baf148f14` | `24c7944e965d27ea8931be815886f16a` (noté, non critère) |

Définition active après application : texte d'origine + cinq critères `COALESCE(..., true)` (la base normalise `BETWEEN` en `>= AND <=`, sans effet).

## Non fait, conformément au verdict
- **Preuve sous le vrai login `mnemo_nuit`** : à réaliser par son détenteur (Kris ou MEMORY) avec le seul bloc 1 en lecture seule : `select current_user, session_user, count(*), md5(string_agg(id::text, ',' order by id)) from public.mnemo_v_tours;` Attendu : 40 et `28b9f1eca875db86f8a3c26d876c6c7e`. **Préalable à la première nuit E2** ; aucune nuit ne démarre avant le dépôt et la relecture de cette sortie. La valeur « avant » pour `mnemo_nuit` est déduite (héritage de `mnemo_lecture`), non mesurée.
- Test annulé SYNTH-E2/NULL : à faire sur GO distinct à la première insertion de fixtures.

## Effet d'usage à connaître
Les 40 tours encore visibles sont tous des fixtures R2/R2G/FICHE-CORE (aucun tour réel ni SYNTH-E2). Tant que le lot 1 bis n'est pas fait, une nuit non bornée par préfixe pourrait en consolider neuf ; le pilote MEMORY reste borné par préfixe. Kris a confirmé que R2/R2G ne seront plus rejoués.
