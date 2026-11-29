# ATLAS-E01 — Extraits filtrés pour SECURITY (Q-S1)

Préparé par ATLAS le 29/11/2026, GO 0, tâche E01-SRC. Lecture de G: par Read ciblé et Grep sur fichiers nommés.
**Statuts** : [V] lu ce jour dans le fichier cité (preuve : le passage cité, lu le 29/11) ; [D] le contenu décrit l'état à la date du document, pas l'état réel d'aujourd'hui ; [I] inconnu. Chaque extrait est donc [V] pour « le document dit cela » et [D] pour « le système est ainsi ».
**Filtrage** : aucune donnée personnelle, aucun nom ni identifiant de credential, aucune référence de projet Supabase, aucune URL d'hôte. Identifiants de workflows tronqués. Les empreintes SHA-256 sont omises sauf mention.
La question est dans `consultations/DEMANDES.md` (Q-S1, points a à e).

---

## 0. Constat préalable d'ATLAS (à lire d'abord)

En préparant ce dossier, ATLAS a trouvé **deux documents de SECURITY du 28/11 qui répondent déjà à une grande partie de Q-S1** et que la passe 1 de l'étude n'avait pas lus :
- `NILS SHARED/06_SECURITY/INTEGRATION_MNEMO_E1/v2/VERDICT_SECURITY_PREPARATION_SKILLS_LOT1_2026-11-28.md` (ci-après « Verdict 28/11 ») ;
- `NILS SHARED/06_SECURITY/INTEGRATION_MNEMO_E1/v2/RAPPORT_SECURITY_GO_S1_S2_SKILLS_LOT1_2026-11-28.md` (ci-après « Rapport GO-S1/S2 »).

Correspondance proposée avec Q-S1 (à confirmer par SECURITY) :

| Point Q-S1 | Déjà traité par SECURITY le 28/11 ? | Où |
|---|---|---|
| (a) tables sans protection de lignes | **Oui** : exposition requalifiée ; correctif S-1 appliqué en FanZone Recette, suspendu en EOS Recette | §2 ci-dessous |
| (b) anonymat à trois états, « club corroboré » | **Oui** : politique ratifiée, « club corroboré » accepté ; script 61 v0.2 non ratifié, v0.3 après 4 corrections | §3 |
| (c) `nils_merite` | **Oui** : alerte H2 haute, lot 2 bloqué, correctif de production sous GO distinct | §4 |
| (d) `club.mes_golfs(text)` | **Non trouvé** dans les deux documents (Grep « mes_golfs » : 0 résultat dans chacun) | §5 |
| (e) lecture des définitions par SKILLS (G1) | **Oui, autrement** : SKILLS n'a pas d'accès à la production ; export des définitions fait par SECURITY (S-2), déposé pour SKILLS | §6 |

Conséquence proposée : Q-S1 peut se réduire à (d), à la confirmation de l'état actuel de (a) et (b), et aux trois signalements de données personnelles (§7).

---

## 1. Plan opérationnel lot 1 — risques retenus (§8)

Source : `NILS SHARED/05_SKILLS/PLAN_OPERATIONNEL_LOT1_recherche_et_calendrier_v1_2026-11-28.md`, §8, l. 178-195. Auteur SKILLS, 28/11/2026. [V lecture] [D état]

| # | Risque (résumé fidèle) | Compétence | Gravité | Parade proposée par SKILLS |
|---|---|---|---|---|
| 1 | Anonymat : recherche par nom d'un joueur anonyme ; « fuite 37/37 sur mois explicite relevée en G3 » | Recherche | haute | filtre d'enveloppe (v0.2) puis script 61 ; tests RE05 à RE09 |
| 2 | Oracle d'existence : compteur « N résultats masqués », ou réponse différente pour anonyme / inconnu / absent | Recherche | haute | réponse **identique** pour les trois (RE06), aucun compteur (R-c) |
| 3 | Statut inconnu traité comme public : « 4 228 clés sans identifiant au dernier mois relevé en production, 447 inconnues au total (G5) » | Recherche | haute en production, neutre en recette | prérequis production : propager l'identifiant aux mois 202610 et 202611 |
| 12 | Tables de recette sans protection de lignes : « 20 tables de FanZone Recette (`resultats.*`, `club.*`, `nils_m.*`, `compagnon.*`) et `public.nils_environnement_recette` (FanZone et EOS Recette) ont la sécurité par lignes désactivée » ; signalées par le conseiller Supabase comme lisibles et modifiables avec la clé anonyme ; données synthétiques | les deux | à traiter avant tout chargement du §7 | SECURITY : activer la protection ou fermer les droits `anon` / `authenticated` sur ces schémas |
| 14 | « `nils_merite` ne filtre pas l'anonymat (G5) » | Mérite (lot 2) | haute pour le lot 2 | hors lot 1 ; Mérite câblé seulement après Recherche et décision SECURITY |

Voisins utiles, non demandés : risque 11 (l'enveloppe actuelle contient l'adresse de la production et un credential Anthropic ; « ne jamais appeler les originaux depuis le conducteur de recette ») ; risque 13 (banc existant avec identifiants de membres réels et extraits de production : ne pas déposer en partagé).

## 1 bis. Plan opérationnel lot 1 — demandes de GO (§10, G1 et G3)

Source : même fichier, §10, l. 204-215. [V lecture] [D état]

- **G1 (à Kris)** : autoriser SKILLS à lire **en lecture seule** dans FanZone de production le texte des fonctions `nils_calendrier`, `compagnon.lieu_resoudre` (et dépendances directes), `chat_chercher_joueur`, `nils_m.resoudre_joueur`, `nils_m.resoudre_club` : « définitions et droits seulement, aucune donnée ». **Ou** faire déposer cet export par CORE ou SECURITY. Motif : sans cela les copies de recette ne sont pas fidèles ; « la lecture m'a été refusée aujourd'hui et je ne l'ai pas contournée ».
- **G3 (à SECURITY)** : (a) rôle de connexion dédié FanZone Recette en lecture seule, `EXECUTE` limité à la liste fermée des §2 et §3 ; (b) décision sur la politique d'anonymat à trois états (script 61 v0.2) et sur A7 ; (c) correction du point 12 avant chargement ; (d) scan des deux copies.
- **Ordre proposé par SKILLS** : G1 et G3(c) d'abord (« rien ne se charge avant »), puis G3(a)(b), G4, construction des copies, RE01-RE17 et CA01 sans coût, scan SECURITY, G5 et CA02, G6. Mérite (lot 2) ne démarre qu'après qualification de Recherche.

---

## 2. Point (a) — tables sans protection de lignes : ce que SECURITY a déjà établi

Source : Verdict 28/11, §0, l. 12-20. [V lecture] [D état au 28/11]
- Le signalement « 20 tables lisibles et modifiables » est « **inexact sur l'exposition** ». 38 tables de FanZone Recette n'ont pas de RLS, mais « ni `anon` ni `authenticated` n'ont `USAGE` sur leurs schémas, ni aucun droit sur elles ».
- « Une seule table est réellement exposée dans chaque projet : `public.nils_environnement_recette` » (lecture et écriture `anon`/`authenticated`, RLS désactivée).
- Corrections : un correctif S-1 pour les deux projets, plus une règle impérative S-4 (privilèges par défaut de `public`) pour tout chargement.

Source : Rapport GO-S1/S2, §0 et §2, l. 9-14 et 46-55. [V lecture] [D état au 28/11]
- S-1 FanZone Recette : **appliqué**, conforme (28/11, 10:15 UTC), sur GO-S1 de Kris.
- S-1 EOS Recette : **suspendu** pour conflit avec une référence CORE d'empreintes d'ACL (E1-13 v2) utilisée par des essais CORE en cours. Convergence à décider par Kris : option A (recommandée par SECURITY) après clôture des essais CORE et publication d'E1-13 v3 ; option B, E1-13 v3 à deux valeurs admises.
- Risque résiduel jugé « faible » : le marqueur EOS reste modifiable avec la clé anonyme, mais « l'échec reste sûr, sans escalade ».

État réel au 29/11 : [I] (non vérifié par ATLAS).

---

## 3. Point (b) — anonymat à trois états et script 61

### 3.1 Rapport G5 de SKILLS

Source : `NILS SHARED/05_SKILLS/RAPPORT_SKILLS_G5_recette_representative_v1.md`, §2, l. 7-30. 25/11/2026. Le rapport indique « Aucun nom dans ce rapport ». [V lecture] [D état au 25/11]

**Analyse des clés sans identifiant (dernier mois relevé, 202611)**, lecture seule sur FanZone (agrégats seulement) :
- Les mois 202610 et 202611 n'ont « aucun identifiant joueur » dans `mv_releve` (environ 5 400 lignes chacun), alors que 202407-202609 sont presque entièrement résolus. Cause à confirmer par CORE/pipeline.
- 3 870 clés sur 4 228 résolubles par l'historique (un seul identifiant antérieur, 0 ambigu) ; parmi elles, 2 anonymes.
- 358 clés vraiment inconnues ; l'appariement direct par clé de nom échoue (normalisations incompatibles).
- `resultats.joueurs` : 40 266 joueurs, 253 anonymes. « Aucune table de visibilité vérifiable n'a été trouvée en dehors de la colonne `anonyme`. » Le statut public ne peut venir que d'un identifiant fédéral non anonyme.
- Totaux par clé, toutes périodes : 7 546 publiques, 5 anonymes, 447 inconnues.

**Politique et script (non appliqué)**, l. 16-19 :
- Script `61_anonymat_structurel_v0_2.sql` : `anonyme` si un identifiant lié l'est ; `public` si un seul identifiant, non anonyme, et tout relevé sans identifiant dans un club déjà vu (**règle « club corroboré »**) ; sinon `inconnu`.
- `resoudre_joueur_surs` ne rend que les publics ; `resoudre_joueur_masques` donne le nombre de résultats masqués sans nom. Retour arrière : script 69.
- Recette isolée sur 13 lignes synthétiques : cas nom complet, partiel, prénom seul, avec ou sans mois, homonymes, inconnu masqué, club non corroboré masqué, deux identifiants masqués, changement de statut immédiat et réversible, agrégats intacts.
- **Limites déclarées** : « club corroboré » est une règle de prudence de SKILLS, à valider par SECURITY. Les caches hors base ne sont pas couverts : « un joueur devenu anonyme reste nommé dans ce qui a déjà été écrit » (journal `nils_q_journal`, carnet Mnémo, réponses déjà données). Cache n8n/orchestrateur non audité.

**Voies de restitution** (lecture du code, sans exécution), l. 21-30 :
| Voie | Constat G5 |
|---|---|
| `public.chat_chercher_joueur` | filtre `anonyme` ; « seule voie protégée » |
| `nils_m.resoudre_joueur` / `resoudre_club` | aucun filtre ; club : pas de nom de joueur |
| `public.nils_merite` | voir §4 |
| `chat_classements`, `chat_points_merite` | portent sur le joueur du compte ; fonctions `analytics.*` appelées non lues |
| `mv_releve` | lisible seulement par `postgres` ; « le contrôle doit rester dans la requête » |
| Résultats de compétitions, historiques sportifs | non audités |

Demande du rapport : « Demande à SECURITY/CORE : instruire le script 61 et trancher la politique pour `nils_merite` et les voies non auditées. »

### 3.2 Décision déjà prise par SECURITY

Source : Verdict 28/11, §5, l. 91-114. [V lecture] [D état au 28/11]
- **Politique ratifiée** (« validée par Kris le 25/11 ») : public = restitution nominative ; anonyme = aucune restitution, même indirecte ; inconnu = aucune restitution tant que la visibilité n'est pas établie.
- **Acceptés** : la règle « club corroboré » ; l'absence de restitution de licence ; une réponse identique pour anonyme, inconnu et inexistant (RE05-RE07) ; l'interdiction de mémoriser un nom de tiers (A9).
- **Script 61 v0.2 non ratifié en l'état** ; v0.3 après quatre corrections : (1) supprimer `resoudre_joueur_masques` (« oracle d'existence ») ; (2) `resoudre_joueur_surs` en `SECURITY DEFINER`, `search_path` fixe ; (3) révoquer `EXECUTE`/`SELECT` de `PUBLIC`, `anon`, `authenticated` sur la fonction et sur `nils_m.v_joueur_anonymat`, accorder au seul rôle S-2 ; (4) tests RE05-RE09, cas `anonyme` nul, cas identifiant absent de `resultats.joueurs`.
- Application en production : hors lot 1, GO distinct, après qualification en recette.
- A7 (`sources[]`) ratifié : Recherche ne restitue que les candidats `public`, par prénom, nom et club ; Calendrier restitue compétitions et contacts **de club** publiés, aucun contact de membre ; position arrondie à 3 décimales, absente de `trace` et du journal.

Rappel dans Rapport GO-S1/S2, §4, l. 80-85 : mêmes quatre conditions pour GO-S3 (script 61 v0.3, SKILLS livre, SECURITY qualifie). [V lecture] [D]

---

## 4. Point (c) — `nils_merite` ne filtre pas l'anonymat

Source : Rapport G5, §2.3, l. 26. [V lecture] [D état au 25/11]
- `public.nils_merite` : 34 Ko, `SECURITY DEFINER`, accessible à `authenticated`. « Lit `mv_releve` et `resultats.joueurs`, appelle `resoudre_joueur`, ne mentionne jamais `anonyme`. » « Une question par nom sur un joueur anonyme est à considérer exposée. »
- Non exécuté (la fonction écrit). Mesure agrégée : les 5 anonymes ont leur meilleur rang entre 410 et 918, donc 0 apparition dans un top 100 : « l'exposition porte sur la recherche par nom, pas sur les classements ». À confirmer par un test bout en bout autorisé.

Source : Rapport GO-S1/S2, §5, alerte H2, l. 114. [V lecture] [D état au 28/11]
- Production : `DEFINER`, volatile (écrit le journal), `EXECUTE` pour `authenticated`, aucune mention de `anonyme`, contrôle `auth.uid()` présent. « Tout membre connecté peut interroger par nom un joueur anonyme. » Priorité **haute**.
- Mesure conservatoire : « Mérite n'est branché à aucune voie de recherche par nom du chat avant correction (lot 2 bloqué). » Correctif de production (filtre par `v_joueur_anonymat`) : décision de Kris, GO distinct, après qualification du script 61 v0.3.

Alertes voisines du même rapport (l. 115-116), utiles à la P4 : **H3** (mois 202610-202611 sans identifiant : toute clé de ces mois traitée comme inconnue ; correction pipeline par CORE) ; **H4 nouvelle** (lecture directe de `resultats.joueurs`, colonne `anonyme` comprise, par `authenticated` avec une politique de lecture ouverte : « haute si exposé » ; vérification par Kris du réglage des schémas exposés de l'API FanZone). [V lecture] [D]

Point resté ouvert pour la P4 [H d'ATLAS] : H2 bloque Mérite en lecture par nom ; la capacité `merite.fiche_detaillee` (qualifiée R1 le 26/11 selon l'étude) n'est pas examinée dans ces deux documents.

---

## 5. Point (d) — `club.mes_golfs(text)`

Source : `NILS SHARED/05_SKILLS/INVENTAIRE_capacites_restantes_v1.md`, tableau l. 10 et « Points à remonter » l. 13. SKILLS, 25/11/2026. [V lecture] [D état au 25/11]
- Deux surcharges : `club.mes_golfs()` et `club.mes_golfs(text)`. La seconde « accepte une licence en paramètre et prend le joueur correspondant avant `analytics.mon_joueur_id()` » ; lecture seule ; recouvrement partiel avec Recherche clubs et Calendrier.
- Alerte : « `club.mes_golfs(text)` est exécutable par `anon` et `public` (droits relevés) et accepte une licence libre ; d'après la définition, un appelant non connecté pourrait obtenir le golf de rattachement et les golfs des cartes de club du joueur correspondant. **Exposition non testée** (aucun appel fait avec une vraie licence) ; correction à traiter par SECURITY. »
- Recommandation SKILLS : une éventuelle enveloppe n'appelle que la version sans paramètre, ou refuse toute licence en entrée.
- « Points à remonter », l. 13 : « à traiter en priorité ». Autres droits relevés : `club.mes_golfs()`, `nils_mes_fiches_liees()`, `nils_requete` : `authenticated` seulement ; `departs_rechercher` : fermé à `anon` et `authenticated`, appel serveur seulement.

Traitement par SECURITY : **[I]**. Aucune mention dans le Verdict 28/11 ni dans le Rapport GO-S1/S2 (Grep sur ces deux fichiers). Les constats SKILLS du 28/11 (`05_SKILLS/CONSTATS_SKILLS_droits_recette_lot1_pour_SECURITY_2026-11-28.md`) n'en parlent pas non plus (Grep). Production réelle au 29/11 : [I].

---

## 6. Point (e) — lecture des définitions de production (G1)

Source : Verdict 28/11, §6, l. 116-124. [V lecture] [D état au 28/11]
- Exécutant : **SECURITY**, en lecture seule, sur FanZone production, après GO de Kris (GO-S2). « Cela répond à la demande G1 de SKILLS. **SKILLS ne reçoit pas d'accès à la production.** »
- Contenu limité au catalogue (définitions, ACL, propriétaire, volatilité, configuration) des fonctions de G1 plus `_nils_fiche_active_compte` et leurs dépendances ; relations citées (colonnes, contraintes, index, vues, RLS, politiques) ; extensions.
- Interdit : tout `SELECT` sur une table ou une vue utilisateur, tout comptage, toute valeur de données. Relecture et caviardage des littéraux personnels avant transmission.

Source : Rapport GO-S1/S2, §3, l. 57-78. [V lecture] [D état au 28/11]
- S-2 **fait**, assaini, déposé (`EXPORT_DEFINITIONS_PROD_LOT1_v1`, dans `06_SECURITY/INTEGRATION_MNEMO_E1/v2/` et copie dans `05_SKILLS/`) : 29 fonctions, 28 relations, extensions. Aucune ligne métier lue.
- Assainissement : 4 occurrences d'une adresse de contact d'administration caviardées (valeur non reproduite ici).
- Constats : les 29 fonctions sont `STABLE` ou `IMMUTABLE`, sans écriture : « la lecture seule du lot 1 est établie ». `nils_calendrier` « prend l'identité du membre dans un paramètre libre », donc le contrôle d'identité doit précéder l'appel.
- Conditions restantes (GO-S3, GO-S4), l. 80-108 : reproduction fidèle des fonctions, `revoke` sur les objets de `public`, garde de recette en tête de script ; rôle `skills_lecture_lot1` à liste fermée d'`EXECUTE` (5 fonctions) ; point d'attention sur `resoudre_club` (invocateur, lit trois relations ; option recommandée : fonction `DEFINER` de recette ; jamais de `SELECT` sur `mv_releve` ni `resultats.joueurs`).

---

## 7. Signalements de données personnelles (passe 1, `ETUDE.md` §12)

Rappel, sans les valeurs : trois documents de NILS SHARED contiennent des données personnelles.
- `NILS SHARED/05_SKILLS/ETAT_CHANTIER_SKILLS.md` l. 29 : nom d'un joueur réel utilisé en recette.
- `NILS SHARED/05_SKILLS/NILS_lot_G_transmission_CORE_v2.md` l. 76 : noms de joueurs dans des mesures ; l. 95 : adresse électronique d'un compte.
Ces lignes n'ont pas été relues pour ce dossier. [D source : `ETUDE.md` §12, 29/11]

## 8. Ce que ce dossier ne contient pas
- Aucun contenu de `06_SECURITY/rapports_detailles/` (chemin seul).
- Le contenu des scripts SQL (S-1, script 61, export S-2) : non lu, non reproduit.
- Les §1-4 et §7 du Verdict 28/11 (rôle S-2, conditions de qualification des copies) : seulement résumés via le Rapport GO-S1/S2 §4.
- L'état réel des droits au 29/11 : [I], hors des accès d'ATLAS.
