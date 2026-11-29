# ADDENDUM v1.1 au PLAN OPÉRATIONNEL C4/C5 (CORE, 28/11/2026, suite du message 02:24)

Ce document **complète** `PLAN_OPERATIONNEL_C4_C5_CORE_28-11_v1.md` (L0–L9 inchangés sauf mention). Ce n'est pas un nouveau plan.
Aucune migration, écriture, droit, REVOKE ni activation. Seules des lectures ont été faites (EOS Recette `obaggzabonueuzgwxmja`, SELECT et catalogue).

## 1. Preuve FANZONE intégrée (R4)
- Faits (preuve `C4_preuve_Fanzone_cloture_28-11.md`) : chat-analyse et workflows dynamiques examinés ; 0 appelant de `objectif_declarer` / `carnet_oublier` ; seuls `nils-profil` et `admin-suivi-nils` atteignent EOS PROD, pas Recette. Limite déclarée par la preuve : pas d'accès SSH au VPS distant, dépôts locaux seulement.
- Décision de CORE : **R4 passe à FERMÉ**. Il n'est rouvert que sur insuffisance démontrée (un appelant trouvé, ou un journal d'appel postérieur).
- Conséquence sur L7 (2c-bis) : R4 n'est plus un prérequis bloquant. Restent comme conditions de L7 : point 5 (workflows qui construisent des workflows via l'API n8n), point 7 (texte SQL de o1), point 8 (résiduel W3/MEMORY), migration de signature faite (L6), et GO distinct.
- Risque résiduel à faire accepter par SECURITY : le VPS distant n'a pas été lu.

## 2. L0 réexaminé (MEMORY ADDENDUM_03 §4.2 + SECURITY)
Faits relevés :
- ADDENDUM_03 : le banc du pilote v2.4.1 hérite du fichier (`HERITES`) et 4 tests historiques l'importent. Trois sont identifiés : `test_v023_oubli_autorite.py` (L7, utilise `P.modele_deterministe`), `test_v022_oubli_autorite.py` (L7), `test_oubli_redeclaration.py` (L7). **Le quatrième n'est pas identifié par ma lecture** : à confirmer par MEMORY (liste exacte des 4 et de l'héritage `HERITES`).
- Le déplacement casserait : (a) les imports, (b) le manifeste W3 `SHA256_deploiement.txt` (conformité du fichier à son emplacement), (c) la preuve historique par hash (`9ec704c0…`).
- Le hash d'une copie est une preuve historique ; son contenu ne doit pas être modifié.

Options (ADDENDUM_03) :
- **N-A** : aucun déplacement ni modification. Neutralisation par statut documentaire et note d'usage dans un **nouveau** document. Risque nul tant que le script n'est pas lancé. Après le lot 2a (C-9), l'appel `carnet_oublier` du script échoue de toute façon par permission.
- **N-B** : déplacement sur W3 uniquement vers un sous-dossier historique. Exige un nouveau manifeste versionné et ne peut se faire qu'à un jalon (pilote v2.5), pas avant.

Position CORE (recommandation, à arbitrer) : **N-A maintenant, N-B reporté au jalon v2.5.** Raison : N-B casse un référentiel ratifié pour un risque que 2a supprime déjà.

Effet sur le plan : **L0 est SUSPENDU**. Il est remplacé par « L0-A : note d'usage documentaire (nouveau fichier, aucun fichier existant touché) », sous GO distinct et sans prérequis technique. L0-B (déplacement) est déplacé à l'après-v2.5. L2 (2a) ne dépend plus de L0.
Preuve de non-régression attendue pour L0-A : hashs de `phase_a_longitudinal.py` (`9ec704c0…` sur W3), des 4 tests, du pilote v2.4.1 et des manifestes inchangés.
Décision attendue : Kris, avec MEMORY et SECURITY (N-A / N-B).

## 3. Contrat C5 : cycle de création des tours de portée compte
### 3.1 État relevé (lecture seule)
- Création : `nils_tour_reserver(p_session,p_membre,p_client_msg_id,p_message,p_bail_s,p_attente_max_s)` (owner postgres, non DEFINER, EXECUTE postgres + `service_role`) insère dans `nils_orch_tours` **sans `fiche_id`** : tout nouveau tour naît donc avec `fiche_id NULL`.
- Rattachement : `nils_tour_inscrire_fiche(p_session,p_tour_id,p_membre,p_fiche)` : refuse `p_fiche` NULL ; met à jour `fiche_id` **seulement** si le tour correspond (session, membre), `fiche_id IS NULL` et `statut = 'en_cours'` ; renvoie `inscrite` ou `sans_effet` ; aucune validation de la valeur (accepte n'importe quel texte, y compris `_compte`, quelle que soit la casse ou la forme) ; pas de contrôle d'appartenance de la fiche au membre.
- Aucune contrainte ni trigger sur `nils_orch_tours` pour `fiche_id` (seuls pkey et check statut). ACL table : `service_role` a INSERT/UPDATE/DELETE direct (contournement possible de toute fonction).
- État : 3 tours à `NULL` (9000009, 9000010, 9100012), 3 à `'_compte'` (44, 76, 9100013).

### 3.2 Écarts par rapport à la garantie voulue
| # | Écart | Conséquence |
|---|---|---|
| G1 | Aucun chemin n'inscrit explicitement la portée compte : un tour sans fiche reste NULL, et NULL est refusé (`fiche_non_verifiable`) | une opération de portée compte ne peut pas être ordonnée sans inscription préalable |
| G2 | `nils_tour_inscrire_fiche` accepte toute chaîne, donc `_compte`, `_COMPTE`, `_compte ` ou une vraie fiche de ce nom | confusion de portée possible |
| G3 | Inscription possible uniquement en `en_cours` et une seule fois (NULL → valeur) | pas de correction ni de rattrapage ; tour terminé non inscrit = définitivement NULL |
| G4 | `service_role` peut écrire `fiche_id` directement par UPDATE/INSERT | un composant non autorisé peut créer un tour `_compte` ou changer sa portée |
| G5 | Pas de lien entre membre et fiche | une fiche d'un autre membre peut être inscrite |

### 3.3 Contrat ajouté (C5-CREATION, complète I1–I8, A1–A5, X1–X9)
- **C1** Un tour naît **toujours** avec `fiche_id NULL` (inchangé). La portée est posée **une seule fois**, par une fonction unique d'inscription, pendant `en_cours`.
- **C2** Deux formes d'inscription, exclusives : portée fiche (`p_fiche` = identifiant de fiche réel) et portée compte (paramètre explicite `p_portee = 'compte'`, jamais une chaîne libre). Le serveur écrit la constante `'_compte'` ; l'appelant ne la fournit pas.
- **C3** Réservation du nom : tout `p_fiche` dont la forme normalisée (trim, minuscules) vaut `_compte` ou commence par `_` est **refusé** dans la portée fiche. Contrainte `CHECK` envisagée sur `fiche_id` pour interdire hors constante les valeurs commençant par `_` (lot 2d-bis, à ratifier).
- **C4** Aucune valeur NULL n'est acceptée par `nils_ordre_appliquer` (inchangé, égalité stricte). Un tour de portée compte est donc, par construction, un tour inscrit `'_compte'`.
- **C5** Composants autorisés à inscrire : le conducteur de jour (n8n sous `service_role`) via la fonction d'inscription seulement. Mnémo (nuit) n'inscrit jamais. JEV qualifie mais n'inscrit pas.
- **C6** Idempotence : une seconde inscription identique rend `doublon` ; une inscription différente rend `conflit` (aucune écriture) ; jamais de changement de portée.
- **C7** Rattrapage : un tour non inscrit ne se répare pas en place. Il reste NULL et est tenu pour hors périmètre (les 3 existants restent en l'état, preuve historique).
- **C8** Appartenance : la fiche doit appartenir au membre si une table de propriété existe ; elle n'existe pas en Recette (relevé) : **point ouvert**, décision d'architecte.
- **C9** Contournement : `service_role` garde un UPDATE direct sur `nils_orch_tours`. Fermeture par colonne (REVOKE UPDATE sur `fiche_id`, GRANT par colonne) ou trigger de garde : option à ratifier, jamais appliquée sans GO distinct.

### 3.4 Tests ajoutés (transaction annulée, fixtures SYNTH-E2-T, ids explicites + OVERRIDING SYSTEM VALUE)
- S16 nouveau tour via `nils_tour_reserver` : `fiche_id` NULL.
- S17 inscription compte sur tour `en_cours` : `fiche_id = '_compte'` ; le même appel répété : `doublon`.
- S18 inscription fiche avec `_compte`, `_COMPTE`, ` _compte`, `_x` : refusée.
- S19 inscription sur tour `termine`, `echec`, autre session ou autre membre : `sans_effet` ou refus, aucune écriture.
- S20 `nils_ordre_appliquer` sur tour NULL : `refuse fiche_non_verifiable` ; sur tour `_compte` : `applique`.
- S21 inscription compte puis inscription fiche : `conflit`.
- S22 `mnemo_nuit` : permission refusée sur la fonction d'inscription.
- S23 (si C9 retenu) UPDATE direct de `fiche_id` par `service_role` : refusé.
Prérequis : lots L6 (C5-DB) ; E1-13 attendu : `corps_fonctions` et `acl_fonctions` changent (nouvelle ou modifiée fonction) ; `contraintes` change si C3 retenu.

## 4. L1 : ligne de base lecture seule (fait, 28/11)
Tout est conforme aux références, aucune écriture.
| Indicateur | Relevé | Référence |
|---|---|---|
| E1-13 v2 : 10 égalités | toutes vraies (carnets, oublis, clés, tours, état, origine, ACL tables, ACL fonctions + 26 policies, séquence 88, annexes) | conformes |
| `acl_fonctions` | `8325ba70…` | attendu avant 2a |
| `corps_fonctions` | `f1f214b9…` (45) | attendu avant 2b |
| `contraintes` | `69dde66c…` (64) | attendu avant 2d |
| memberships (formule SECURITY) | `5de1c4ea…` (45 lignes) | référence SECURITY (la mienne `4ee85970…` est d'une autre formule : on retient celle de SECURITY) |
| tours / qualifications / séquence | 57 / 3 / 88 | conformes |
| `mnemo_v_tours` | 40 lignes, md5 `28b9f1ec…`, viewdef `1c418b26…` | conformes |
| `objectif_declarer` o1 (pg_stat_statements) | calls = 2, depuis 26/11 18:03:18 | inchangé |
| `carnet_oublier` sous `mnemo_nuit` | calls = 1, depuis 26/11 18:09:51 | inchangé (les deux relances phase_a de Kris n'ont pas atteint la base) |
| corps `reinitialiser` | s_memory `0affcc38…`, s_core `a5f131ed…`, s_npe `57c49e28…` | nouvelles références à ajouter à E1-13 (demande SECURITY) |
| tours fiche NULL / `_compte` | 3 / 3 | conforme |

## 5. Coordination JEV (banc complémentaire de 38 cas) — préparation, aucun appel
- Attendus confirmés par CORE, sous conditions déjà posées : renommer `op_idx` en `rang_op` côté JEV ; cas dépendant du conducteur classés « abstention sûre = non-réussite » tant que le conducteur n'existe pas ; aucun attendu modifié après le premier tirage.
- Ajout issu du §3 : JEV ne doit pas supposer qu'un tour naît inscrit ; les cas portée compte attendent l'inscription C2 (S17) avant toute opération ordonnée.
- Séquence : P0 revue à 0 $ (aucun appel) → P1 un tirage par cas → P2 n = 3/5 sur les 18 cas critiques. P1 et P2 exigent un **GO Cloud distinct** de Kris. Rien n'est lancé.

## 6. Réconciliation MEMORY et SECURITY
- MEMORY (addenda 01–03) : v3 clôt les lacunes W3 sauf `.deleted` (code 2), exclusions et 6 tâches de contexte ; ADDENDUM_03 ajoute la contrainte sur `phase_a` (§2). Corrections à acter par MEMORY : « fait A » (coalesce) contredit par la vue vivante ; H1 pour o1 contredit par stats_since et S0 ; « 25/11 16:32 » incohérent avec stats_since 26/11 18:03:18.
- SECURITY : (a) variante B de 2a qualifiée pour essai annulé seulement avec 7 corrections C-B1…C-B7, application persistante non ratifiée ; (b) 2b et 2d : OVERRIDING SYSTEM VALUE et lock_timeout 3 s ratifiés, essais annulés autorisés ; (c) lot 1 bis : réserves (SHA à régénérer, attendu `md5 = NULL` après, empreinte de la viewdef ajoutée) ; (d) 2c : dépendances C2/C4/C5 ; (e) lot **2d-bis** (neutralisation des `reinitialiser` s_memory et s_core par refus explicite) à ajouter au séquencement après 2d, avec déclaration « aucun usage actif » de CORE, MEMORY, JEV et W3.
- Séquencement mis à jour : L0-A (note) ‖ L1 (fait) → L2 = 2a (variante B corrigée) → L3 = 2b → L4 = 2d → **L4-bis = 2d-bis** → L5 = 1 bis → L6 (C5-DB, incluant §3) → L7 = 2c-bis → L8 → L9. Chaque application persistante : ratification SECURITY, puis GO distinct de Kris.
- Divergence à signaler : SECURITY a posé sa propre formule de memberships ; CORE l'adopte pour tous les relevés.

## 7. Prochaines actions
| Qui | Action | Statut |
|---|---|---|
| SECURITY | Verdict sur l'addendum (R4 fermé, N-A, C5-CREATION C1–C9) | attendu avant tout lot |
| Kris | Arbitrage N-A / N-B ; GO L0-A (note) | en attente |
| MEMORY | Liste exacte des 4 tests et de `HERITES` ; addendum de rectification | à faire |
| CORE | Essais annulés 2a (variante B corrigée), 2b, 2d, après verdict SECURITY | en attente, non lancés |
| JEV | Réception des attendus ; GO Cloud pour P1/P2 | en attente |
| Architecte | Soumission des premiers lots d'implémentation | **après le verdict SECURITY** |
