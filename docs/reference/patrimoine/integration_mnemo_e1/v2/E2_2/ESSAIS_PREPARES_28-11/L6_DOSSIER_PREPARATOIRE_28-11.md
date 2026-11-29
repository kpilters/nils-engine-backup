# DOSSIER PRÉPARATOIRE L6 — non appliqué, fixtures non figées (CORE, 28/11/2026)

**Statut : PRÉPARATION.** Rien n'est appliqué, rien n'est essayé, rien n'est ratifié. L6 ne démarre qu'après : (1) JEV-C5-M3 analysé ; (2) C5-T3 exécuté et relu ; (3) lots 2a, 2b, 2d appliqués et leurs preuves relues ; (4) ratification SECURITY des pièces ; (5) `GO_C5_DB` distinct de Kris.

## 1. Pièces (fichier : `L6_EBAUCHE_SQL_NON_APPLIQUE_NON_RATIFIE.sql`)
| Pièce | Contenu | Retour arrière | Amendement |
|---|---|---|---|
| P1 | `nils_tour_inscrire_portee` (DEFINER, `search_path ''`, `compte` → `_compte` posé par le serveur) | `DROP FUNCTION` | A-1, A-2 |
| P2 | `nils_ordre_appliquer` : second contrôle de doublon comparé au **dernier** événement du tour (corps actuel md5 `e5fe99d0…`) ; nouveau corps md5 `866f64a8…` | corps `e5fe99d0…` | A-6 |
| P3 | `objectif_declarer` à 7 arguments : gardes, frontière stricte et reprise qualifiée avant le registre, écriture atomique | `DROP FUNCTION` (7 arguments) | A-1, A-3, A-4, A-5, A-7 |
| P4 | lot 2e : CHECK de réservation du préfixe `_` (exception `_compte`) | `DROP CONSTRAINT` | A-2 |
Syntaxe SQL et PL/pgSQL des quatre pièces vérifiée par l'analyseur PostgreSQL (aucune exécution). Les empreintes SHA-256 du fichier figurent dans `SHA256_E2-2_ESSAIS_PREPARES_28-11.txt`.

## 2. Droits à ratifier (non décidés)
- Propriétaire P3 (**D3**) : recommandation CORE = rôle dédié `nils_engagement_proprietaire`, sans login, droits minimaux : INSERT/SELECT sur `carnet_engagement_cles`, INSERT/UPDATE/SELECT sur `carnet_joueur`, SELECT sur `nils_orch_tours`, `nils_tour_qualification`, `nils_comptes_supprimes`, `nils_ordre_registre` et `nils_ordre_evenements`, plus INSERT/UPDATE sur ces deux dernières (le registre est écrit par `nils_ordre_appliquer`, SECURITY INVOKER : elle s'exécute avec les droits du propriétaire de P3). P1 : propriétaire dédié avec `UPDATE (fiche_id)` sur `nils_orch_tours`. À confirmer par SECURITY, à ne pas créer avant ratification.
- EXECUTE : `service_role` seulement (P1, P3). `REVOKE … FROM PUBLIC` explicite, vérifier `anon`, `authenticated`, `mnemo_*`.
- L'ancienne `objectif_declarer(4)` reste en place jusqu'à L7 (2c-bis).

## 3. Prérequis et ordre interne
1. JEV-C5-M3 (analyse JEV : forme réelle des tours `_compte` produits par le conducteur) — **prérequis**, non reçu. 2. C5-T3 relu : si T3-g/T3-h ne confirment pas A-6/A-7, P2/P3 sont à reprendre. 3. 2a, 2b, 2d, 1 bis appliqués et preuves 40→0 relues. 4. Essai annulé de L6 (nouveau dossier, GO distinct). 5. Application : P4 → P1 → P2 → P3, chaque pièce sous GO distinct, relevé commun entre chaque.

## 4. Non-régression
Le banc permanent du contrat v1.2 §7 (ABA, FR, RO, CF, ID, AT, RA, I1–I8, G1–G9, O1–O5, S1–S21, R1–R9) est joué avant et après. **Les fixtures ne sont pas figées** : ids explicites hors plages exclues, comptes `SYNTH-E2-T…`, à définir à l'essai L6 avec MEMORY.

## 5. Cartographie des écritures directes `service_role` (R-S1) et fermeture ciblée
Fait (lecture seule, 28/11) : `service_role` a INSERT/UPDATE/DELETE/TRUNCATE direct sur `nils_orch_tours`, `nils_ordre_registre`, `nils_ordre_evenements`, car les fonctions d'écriture sont SECURITY INVOKER (propriétaire `postgres`). Écrivains légitimes connus : les fonctions `nils_tour_reserver`, `nils_tour_inscrire_fiche`, `nils_ordre_appliquer`, les fonctions de clôture de tour et de qualification. **À établir avant la fermeture** (hypothèse : le conducteur n8n n'écrit qu'à travers ces fonctions) : la liste des nœuds n8n qui font un INSERT/UPDATE direct sur ces tables — relistage des seuls workflows modifiés depuis le balayage des 185 (arbitrage de l'architecte), sans nouveau scan W3.
Fermeture ciblée proposée (à ratifier, **avant les comptes réels**, pas en Recette maintenant) : rendre DEFINER, avec propriétaires dédiés, les seules fonctions d'écriture ; puis `REVOKE INSERT, UPDATE, DELETE, TRUNCATE` sur ces **trois** tables pour `service_role` seulement ; aucun REVOKE global ; essai annulé et banc de non-régression sur tous les appelants identifiés ; retour arrière = re-GRANT. Aucune action maintenant.

## 6. Points ouverts pour SECURITY / architecte
D1 mise à jour d'un engagement existant ; D2 écriture compte depuis un tour de fiche (recommandation : option i) ; D3 propriétaire ; D4 paramètre de provenance (recommandation : non) ; D5 plage `op_idx` 1..999 pour engagements ; D6 gel `consolidation_tour` conservatoire. Risque résiduel à soumettre à SECURITY sans rouvrir l'audit : **absence de lecture directe du VPS distant** (Fanzone fermé ; aucun fait nouveau).
