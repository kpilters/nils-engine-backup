# Preuves — essai annulé M1_01 v2 — EOS Recette — 27/11/2026
GO : Kris (12:12) et SECURITY (verdict M1 v2, § 8). Périmètre : essai annulé seulement. Pas d'installation, pas de M2, pas de credential, aucun appel Cloud, aucune modification de workflow.

## Fichier exécuté
- `M1_01_lecture_carnet_conducteur_v2_PROPOSITION_NON_EXECUTEE.sql` (06_SECURITY/INTEGRATION_MNEMO_E1/v2/), 18 662 octets.
- SHA-256 recalculé juste avant l'exécution : `ae6d7cc5bb2230f001ef61671dcf4426e624fe57b41e493ce1fc65667c81e237` = valeur attendue. `v_test := true` (1 occurrence), aucune édition.
- Limite à signaler : la console SQL de Supabase (outil de requête) reçoit le texte tel quel et ne permet pas d'en calculer l'empreinte côté serveur. Le texte transmis est la reproduction du fichier vérifié ; son comportement (23 → 26 policies, toutes les gardes passées jusqu'à la ligne 141 du bloc, le `raise` final) correspond au contrôle prévu. SECURITY peut rejouer le fichier tel quel depuis son poste si elle veut une exécution par empreinte.
- La capture `Tee-Object` (R2-15) vise une console PowerShell ; l'exécution a été faite par l'outil de requête, dont la sortie intégrale figure ci-dessous (aucun compteur d'appels modèle impliqué).

## Sortie intégrale
```
ERROR:  P0001: TEST_ANNULE : roles, 3 policies, droits de colonne et fonction crees puis annules ; policies 23 -> 26 ; appartenances, schema, roles, ACL, carnets et comptages identiques
CONTEXT:  PL/pgSQL function inline_code_block line 141 at RAISE
```
Résultat conforme à l'attendu (`TEST_ANNULE`). Ligne 141 du bloc = le `raise` final de `v_test`, après toutes les vérifications, y compris la boucle des fonctions avec les deux exceptions nommées.

## Relevé après l'essai (lecture seule, 2026-11-27 11:13:39 UTC)
| Contrôle | Attendu | Relevé |
|---|---|---|
| rôles `nils_lecture_proprietaire`, `nils_lecture_appel`, `nils_conducteur_lecture` | 0 | 0 |
| fonction `carnet_lire_pour_tour` | 0 | 0 |
| 3 policies nouvelles | 0 | 0 |
| policies au total | 23 | 23 |
| appartenances nouvelles | 0 | 0 |
| droits de colonne au propriétaire | 0 | 0 |
| ACL du schéma public | inchangée | `{pg_database_owner=UC/pg_database_owner,=U/…,postgres=U/…,anon=U/…,authenticated=U/…,service_role=U/…,lab_dev=U/…,lab_eval_rw=U/…,nils_ordre_proprietaire=U/…,nils_regles_proprietaire=U/…,n8n_recette_eos=U/…,mnemo_carnet_proprietaire=U/…}` |
| sessions `nils_orch_etat` | 0 | 0 |
| tours `nils_orch_tours` | 42 | 42 |
| carnets `carnet_joueur` | 10 | 10 |
Aucune modification persistante constatée. L'ACL du schéma est identique à l'ACL relevée dans le script avant création (le script compare avant/après et n'a pas échoué).

## Suite (non engagée)
Étape 3 (installation réelle, `v_test := false`) : nouvelle édition, nouvelle empreinte, GO distinct de Kris, relevé SECURITY immédiat. Rien n'est fait à ce stade.
