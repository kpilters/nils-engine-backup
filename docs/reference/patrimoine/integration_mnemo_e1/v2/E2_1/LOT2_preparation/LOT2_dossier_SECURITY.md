# Lot 2 — préparation des correctifs (27/11/2026) — NON APPLIQUÉ, NON TESTÉ

Statut : quatre sous-lots indépendants, minimaux, réversibles, soumis à SECURITY avant tout test. Aucune modification de base, aucun appel Cloud, aucune nuit Mnémo, D0-v1 inchangé, lot 1 intact (vue à 40 lignes).

| Sous-lot | Objet | Fichier | Ordre conseillé |
|---|---|---|---|
| 2a | C-6/N-1 : `nils_ordre_ligne_oubli` ne touche plus la frontière sur échec/obsolète | LOT2a_… | 1 |
| 2b | C-9 : REVOKE EXECUTE de `mnemo_nuit_appel` sur `carnet_oublier` (preuves MEMORY E2C9_01) | LOT2b_… | 2 |
| 2c | C-8 : pierres tombales d'engagements + garde trigger (tous chemins) | LOT2c_… | 3 (après 2b) |
| 2d | N-2 : interdiction de supprimer un tour portant `demande_oubli` | LOT2d_… | 4 |

Chaque sous-lot : fichier d'application, fichier de retour arrière, tests dans `LOT2_tests_TRANSACTION_ANNULEE_…sql` (scénarios, non exécutés), SHA-256 dans `SHA256_LOT2.txt`. Aucune dépendance entre eux, sauf 2c qui réécrit `carnet_oublier` : à appliquer après 2b (REVOKE conservé car CREATE OR REPLACE garde l'ACL).

## 2a — C-6/N-1
Défaut : l'UPDATE final remettait la frontière à NULL sur tout résultat ≠ 'inscrite' (aucune qualification, tour inconnu, ou `obsolete`/`conflit`/`refuse`) ; un rejeu ancien effaçait donc une frontière plus récente. Correctif : suppression de cet UPDATE ; retour 'absente' sans écriture. Propriétaire, ACL et search_path inchangés. Retour arrière : corps relevé le 27/11 (fichier fourni).
État attendu : empreinte ACL fonctions inchangée (8325ba70…), seul le corps change. Dépendance : aucune.
Observation (non modifiée) : un `doublon` dont le précédent était `obsolete` est compté 'inscrite' ; variante stricte possible (`(r->>'enregistre')::boolean`), à arbitrer par SECURITY.
Non construit : l'opération distincte et journalisée de remise à zéro volontaire (R2-13).

## 2b — C-9
Preuve d'usage : aucun composant de nuit n'appelle `carnet_oublier` (MEMORY E2C9_01 : U-1..U-6 ; seul usage = script Phase A clos). Correctif : `revoke execute … from mnemo_nuit_appel`. Retour arrière : GRANT d'origine.
État attendu : ACL = {mnemo_carnet_proprietaire, service_role} ; empreinte ACL fonctions passe de 8325ba702a392ea3416bc26e5d75768b à **dc43dfd16843766e62b4c380fb6d71f4** (calcul à blanc en lecture seule, formule E1-13 sur propriétaire+ACL des fonctions publiques hors `carnet_lire_pour_tour`) ; autres indicateurs inchangés.
Réserves ouvertes (non levées par moi) : scan W3 par Kris ; confirmation qu'aucun n8n n'appelle la fonction sous `service_role` (je n'ai pas ouvert les workflows — le droit de `service_role` reste hors périmètre) ; l'outil Hermes v0.1 (`mnemo.py`, appel à deux arguments) ne peut plus fonctionner de toute façon.

## 2c — C-8
Constat : `objectif_declarer` (EXECUTE : propriétaire et `service_role`) réinsère la clé effacée par un oubli puis recrée l'engagement ; aucune trace de l'oubli, aucun argument de tour.
Correctif : table `carnet_engagements_oublies` (PK membre, fiche, clé ; lecture seule `service_role`) alimentée par `carnet_oublier` (clés ciblées ou toutes les clés existantes) ; trigger `BEFORE INSERT` sur `carnet_engagement_cles` qui lève `engagement_oublie_non_redeclarable`. Le trigger est sur le point de passage unique : il ferme l'appel direct `service_role` et tout ancien chemin, sans modifier `objectif_declarer`. Portée exacte (membre, fiche, clé), aucun élargissement au compte.
Fail closed : la levée d'une pierre tombale (re-déclaration explicite par le joueur) n'est pas construite (E2b) ; en attendant, une clé oubliée ne peut pas être redéclarée. À arbitrer : exception levée (choisie, explicite) plutôt que retour `false` (qui ferait croire à un doublon).
Limites : (1) les clés oubliées avant le lot n'ont pas de pierre tombale (inreconstructibles ; une seule entrée `cles` au journal, test de Phase A) ; (2) un écrivain disposant de droits d'écriture directs sur les tables (superuser) contournerait le trigger ; (3) si SECURITY veut un jalon d'ordre (tour) plutôt qu'une interdiction, il faudra un argument de tour à `objectif_declarer`, donc une modification de contrat appelant.
État attendu : +1 table, +1 fonction trigger, +1 trigger ; l'empreinte ACL tables et fonctions change (nouvelles références à fixer par essai annulé, SECURITY les valide) ; ACL de `carnet_oublier` inchangée par le CREATE OR REPLACE. Retour arrière : trigger, fonction, ancien corps ; la table n'est supprimée que vide.

## 2d — N-2
Constat : FK `nils_tour_qualification.tour_id → nils_orch_tours(id) ON DELETE CASCADE` ; supprimer un tour efface ses `demande_oubli`. Aucune fonction ne supprime de tour aujourd'hui, `service_role` le peut.
Correctif : trigger `BEFORE DELETE` sur `nils_orch_tours` refusant la suppression d'un tour portant une `demande_oubli`, sauf compte supprimé (`nils_comptes_supprimes`, pour l'effacement légitime). Cascade et FK inchangées pour tous les autres tours. Pas de modification de schéma des données.
Limites : TRUNCATE et `session_replication_role = replica` non couverts (droits superuser) ; la preuve de l'oubli d'un compte supprimé est de toute façon éteinte avec le compte.
État attendu : +1 fonction, +1 trigger ; empreinte ACL fonctions à refixer par essai annulé. Retour arrière : drop trigger et fonction.

## Demandes à SECURITY
1. Valider chaque sous-lot (ou demander des modifications) et le cadre de test : transaction annulée, fixtures SYNTH-E2 uniquement.
2. Arbitrer : 2a variante stricte du doublon ; 2c exception vs `false`, absence de levée en attendant E2b ; 2d exception compte supprimé.
3. Fixer les nouvelles références E1-13 v2 après essai annulé (2c, 2d).
Prérequis non techniques : scan W3 (Kris) et confirmation CORE sur n8n pour 2b ; fixtures SYNTH-E2 insérées par MEMORY pour les tests.

## Mise à jour 28/11/2026 (sous-lots 2a, 2b, 2d poursuivis ; 2c inchangé, en attente d'arbitrage SECURITY)
- **Tests exécutables écrits, non lancés** : `LOT2a_2d_TESTS_EXECUTABLES_TRANSACTION_ANNULEE_apres_SECURITY.sql` (autonome, compte `SYNTH-E2-T`, ids explicites 9200001+ pour **ne pas consommer la séquence** : un essai avec insertion par séquence aurait déplacé la valeur de référence 88 ; mêmes précautions pour tout essai de 2c). Joue 2a en deux phases (corps actuel : le défaut N-1 doit être démontré ; corps corrigé : tout vrai) puis 2d. `LOT2b_preuves_LECTURE_SEULE.sql` : droits de `mnemo_nuit` avant/après et empreinte ACL.
- **Lettre `T` et UUID `e2f1…`** : réservés aux essais annulés ; à faire ratifier par SECURITY (le nommage SYNTH-E2 de MEMORY n'utilise que A–D).
- **Concordance avec MEMORY** : références C-9 de son vérificateur v2.4 (`8325ba70…` avant, `dc43dfd1…` après) identiques à celles de CORE. Numérotation à aligner : **2b = C-9** (MEMORY l'appelle « lot 2a »).
- **Preuve `mnemo_nuit`** : obtenue sur W3 (40 tours, md5 `28b9f1ec…`). Le prérequis de lot 1 est levé.
- **Ordre proposé** (décision SECURITY) : 2a → 2b → 2d (2c après arbitrage) → lot 1 bis. 2b reste conditionné au scan W3 et à la confirmation n8n/`service_role` (CORE doit encore confirmer ce dernier point : je n'ai pas lu les workflows).
