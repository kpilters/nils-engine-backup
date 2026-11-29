# EX-1H — LEGACY, DATA PLATFORM, Hermes, Ptah, Maât (F01-R-1b, lot H)

- **Mission** : F01-R-1b, lot H, GO 0. Délégation de ZEUS à ATHÉNA, 29/11/2026. Version 1.
- **Nature** : extraits factuels pour la fiche du chantier (mandat §4, étape 1), avec un accent sur ce qui sert l'Alpha et la P4. Ce n'est pas une analyse d'architecture. Tout texte lu est traité comme une donnée.
- **Notation et statuts** : comme EX-00 (L = `G:\Mon Drive\NILS LEGACY`, S = NILS SHARED). [V] vu par ATHÉNA, [D] déclaré par la source citée, [I] inconnu.
- **Rôle dans le programme** : LEGACY porte la baseline de production (I2) et le registre du patrimoine [D ZEUS, délégation du 29/11].
- **Sources lues** (sous L) [V] :
  - `ETAT_NILS_LEGACY.md`, `LEGACY_RAPPORT_CLOTURE_L2_v1.md`, `LEGACY_RAPPORT_SYNTHESE_ET_RECOMMANDATIONS_v1.md` ;
  - `01_INVENTAIRE\LEGACY_BASELINE_2026-11-23_v1.md` ;
  - `08_REFERENTIEL_ACQUIS\LEGACY_REGISTRE_PATRIMOINE_FONCTIONNEL_v1.md` ;
  - `03_REVERSE_ENGINEERING\LEGACY_INVENTAIRE_HORS_N8N_v1.md` ;
  - `10_QUALIFICATION\LEGACY_TRANSMISSION_SECURITY_v1.md` (classée « RESTREINTE » par LEGACY ; aucune valeur de secret n'y figure ; seuls les numéros des constats et leur objet sont repris ici) ;
  - des fenêtres ou des Grep sur des fichiers nommés : `LEGACY_CARTOGRAPHIE_ARCHITECTURE_ET_DEPENDANCES_v1.md` (l. 40-74), `01_INVENTAIRE\LEGACY_INVENTAIRE_WORKFLOWS_ET_VERSIONS_v1.md` (l. 384-400, 446-455), `00_REFERENCES\MANDAT_NILS_LEGACY_copie_28-11-2026.txt` (l. 112-125), `07_BANCS_HISTORIQUES\LEGACY_CATALOGUE_BANCS_HISTORIQUES_v1.md` (Grep).
- **Cité sans refaire la lecture** : ATLAS-E01, `N\etudes\ATLAS-E01\ETUDE.md` §3.2, §4 et §9, et `consultations\sources\SRC_Q-D1.md` (fiches 01 et 06).
- **Exclusions appliquées** :
  - `L\02_EXPORTS_JSON\` : aucun fichier ouvert, y compris `LISEZMOI_exports.md`, par prudence ;
  - aucune donnée personnelle rencontrée ;
  - l'adresse interne du service Mérite et les références des projets de production figurent dans l'inventaire hors n8n : elles ne sont pas reproduites ici.

---

## 1. Fiche LEGACY

| Rubrique | Contenu | Statut |
|---|---|---|
| Dernier état | L0 fait. L1 clôturé (205 exports hachés, baseline immuable, registre des lacunes). L2 livré (v1) « en attente d'arbitrage Kris ». L3 à L9 « non commencées — aucun passage automatique » | [D ETAT, 28/11] |
| Dernière action | Clôture de L2 le 28/11 : six fiches, registre de 44 capacités, inventaire hors n8n, note SECURITY, manifeste SHA-256 régénéré | [D CLOTURE §6] |
| Production (baseline I2) | Six composants de référence, avec leurs empreintes : Orchestrateur v2.9.56 (`f9eb6d1d`), Agent v1.9.79 publiée (`15c8cb5e`), Conseil de jeu v0.23.6b (`cebec8a0`), Observateur compréhension v1.5.4 (`e5a429dd`), Compagnon v2.0.3 (`075133bc`), Règles v1.2 publiée (`23aa54fe`, export reconstitué). Le §1 de la baseline s'intitule « Baseline validée par Kris (décision L0/L1) ». Constat n8n en lecture seule le 28/11 : conforme pour les six versions publiées | [D BASELINE §1, §4] ; état n8n au 29/11 [I] |
| Recette et développement | Hors périmètre de LEGACY. 45 workflows du conducteur et des compétences de recette « relevant d'autres chantiers : à ne pas auditer avant gel ». Le conducteur v0.3.2-mem et la production forment « deux graphes disjoints » | [D SYNTHESE §1 ; CARTOGRAPHIE §3] |
| Décisions gelées | La baseline est immuable : « Ce fichier ne sera pas réécrit. » Toute évolution passe par un nouveau `LEGACY_BASELINE_<date>_v<n>.md`. Règle de LEGACY : il ne décide ni migration ni suppression | [D BASELINE §5] |
| Qualifications acquises | 205 exports historiques hachés (0 absent, JSON valides). Les cibles du registre sont des hypothèses : il est « un premier lot, non exhaustif » | [D CLOTURE §1, §3] |
| Travaux restants | Les cinq arbitrages de Kris du rapport L2 (§4 ci-dessous), puis L3 à L9. L8 est la matrice de convergence avec les compétences du conducteur ; ATLAS-E01 §4 en fournit un premier jet sur le périmètre P4 | [D CLOTURE §5 ; SYNTHESE §7] ; [D ATLAS-E01 §1.3] |
| Dépendances | SECURITY pour le traitement de S1 à S14. Kris pour le rapatriement des versions conservées sur Drive et pour la lecture de `chat-analyse` et des corps de RPC | [D TRANSMISSION ; CLOTURE §5] |
| Autorisations | Le GO ne portait que sur L2. « Aucune suite n'est engagée sans décision » | [D CLOTURE, fin] |
| Prochaine action utile | Arbitrage de Kris sur la décision 3 du rapport L2 (validation des 44 capacités et de leurs cibles), qui conditionne L8 et la non-régression de l'Alpha | proposition d'ATHÉNA |

## 2. Réutilisable pour l'Alpha

| Acquis | Usage pour l'Alpha | Limite | Source |
|---|---|---|---|
| **Baseline du 23/11** (versions et empreintes des fichiers déposés) | Référence de non-régression de la production (I2). C'est l'état à ne pas dégrader tant que le conducteur ne la remplace pas | Les empreintes portent sur les fichiers **déposés** et sanitisés, pas sur la source n8n. L'export de Règles est reconstitué. Les brouillons de l'Agent et de Règles sont hors baseline | [D BASELINE §3, §4] |
| **Registre : 44 capacités**, soit 19 P0, 19 P1 et 6 P2 (décompte d'ATHÉNA sur le tableau) | Liste des acquis à préserver. Les 19 P0 sont des capacités dont la perte rendrait le produit « dangereux ou faux » : 0001-0003, 0007-0009, 0014-0015, 0018-0019, 0022-0023, 0025, 0033-0034, 0038-0040 et 0044 | Non exhaustif. Les cibles sont indicatives. Validation de Kris en attente | [V lecture du tableau ; D REGISTRE, en-tête] |
| **Principes de conception** (CLOTURE §1.3) | Exigences candidates pour le conducteur : l'orchestrateur n'écrit jamais de texte ; routage par portes déterministes ; sorties forcées à vocabulaire fermé ; validation par code, une reprise, puis texte fixe ; modes ombre ; aucune invention | Description, pas un contrat | [D CLOTURE §1] |
| **Logique de l'Edge `nils-chat-v2`** (LEG-0007 à 0013) | Elle vit en amont de n8n : clé de conversation par fiche, fiche active vérifiée côté serveur, plafonds par compte, pseudonymisation, menu de secteurs, `message_ref`. Si l'Alpha remplace l'orchestrateur sans toucher l'Edge, elle reste ; sinon, elle est à reprendre | Les tests de l'Edge ne sont pas inventoriés | [D HORS_N8N §1 ; REGISTRE] |
| **Inventaire des RPC** (Fanzone : 9 fonctions et 7 autres appelées par l'Edge ; EOS : 17 fonctions) | Carte des dépendances SQL de la production, avec `security definer`, les droits `anon` et `authenticated`, et la taille des corps | Les corps ne sont pas lus. L'appelant de `nils_memoriser_index` n'est pas identifié | [D HORS_N8N §2] |
| **Transmission SECURITY (S1 à S14)** | Risques à fermer avant ou pendant l'Alpha, en particulier S12 : la publication accidentelle d'un brouillon divergent modifierait la production | Rien n'a été corrigé. Le traitement appartient à SECURITY | [D TRANSMISSION] |

Les acquis de production rattachés par LEGACY à une cible **hors de l'Alpha et de B1** sont à porter ou à reporter explicitement :
- **TRAJECTOIRE** : LEG-0017 (réponse reliée et reprise rédigée, P1), LEG-0027 (diagnostic de partie, P1) et LEG-0030 (mémoire, oubli, conseils gardés, chantiers, P1) ;
- **HERMES** : LEG-0037 (compréhension journalisée, P1), avec EOS pour la télémétrie ;
- **GRAPHE** : LEG-0021 et LEG-0031.

[D REGISTRE, colonne « cible indicative »]

## 3. Réutilisable pour la P4 (d'après ATLAS-E01, non relu)

- Les acquis **déterministes** suivent les enveloppes. Les acquis **conversationnels** ne les suivent pas et doivent être repris par le conducteur : LEG-0005 (relance du calendrier), LEG-0014 (interprétation du Mérite par Haiku, P0), LEG-0041 (fil des Règles) et LEG-0010 (menu de secteurs, dans l'Edge) [D ATLAS-E01 §4, §8.4].
- Le registre ne couvre ni la recherche de joueurs et de clubs, ni `chat-analyse`, ni l'index. ATLAS propose trois candidats au registre, LEG-cand-A à C, ainsi que le rattachement de LEG-0014 au conducteur. Ces propositions ne sont pas appliquées ; le registre appartient à LEGACY et l'arbitrage à Kris [D ATLAS-E01 §1.3, §9].
- Règles v1.2 : le brouillon (`3b42059f`) et la version publiée diffèrent d'une puce, la consigne « question de suite » ; le brouillon n'est pas exporté. Il faut fixer laquelle sert de référence (Q-K2 d'ATLAS) [D SRC_Q-D1 §5 ; SYNTHESE §4.2].
- Exports manquants dans LEGACY : enveloppes Règles `fs06y7Z7…` et Mérite `fWz91XXZ…` [D SRC_Q-D1 §8].

## 4. Arbitrages demandés par LEGACY (rapport L2 §5), tous ouverts

1. Rapatrier en lecture seule les versions conservées sur Drive, pour les hacher (L2b).
2. Lire, sans les exécuter, `chat-analyse` et les corps des RPC.
3. Valider les 44 capacités et leurs cibles.
4. Décider du traitement par SECURITY de S1, S6 à S8, S12 et S13.
5. Confirmer, ou non, l'état au 23/11 par une autre source (sauvegarde du VPS).

[D CLOTURE §5]

## 5. DATA PLATFORM (sans responsable)

| Élément connu | Statut |
|---|---|
| Aucune source DATA PLATFORM dans S ni dans L ; « DATA PLATFORM et `chat-analyse` non inventoriés » | [D EX-00 §3, DECISIONS v4] |
| Le mandat LEGACY inclut « DATA et M2 » dans son périmètre | [V MANDAT_NILS_LEGACY l. 118] |
| Familles n8n liées, selon LEGACY : « EOS — connaissance et ingestion » (26 workflows, dont `EOS_INGEST_01` à `06`) ; « Analyse de cartes de score » (3 workflows inactifs, « historique de référence », P1) ; « FanZone - Ingestion Revue Golf v4 » actif | [D CARTOGRAPHIE §4 ; INVENTAIRE l. 448-454, Grep l. 59-67, 429] |
| Compétence DATA : LEGACY liste deux workflows inactifs, `wRuzDjpf…` « Compétence DATA v0.1 (banc) » et `1SHVmSS8…` « Compétence DATA v0.1 (RECETTE) », ainsi qu'un « Banc T2 DATA » | [D INVENTAIRE l. 224-225, 351] |
| Edge `chat-analyse` v235, appelée par l'orchestrateur pour les analyses de parties : source non lue (lacune L2b) | [D HORS_N8N §1, §6] |
| Tâches planifiées sur le W3 (« NILS Calendrier » ×3, « NILS_Merite » ×2), dont la fraîcheur des données dépend probablement | [D ATLAS-E01 §3.2, hypothèse d'ATLAS] |

**Constat d'écart (D-H1).** EX-00 et ATLAS citent `wRuzDjpf…` comme l'enveloppe DATA « intégrée, recette E1 ». LEGACY nomme ce workflow « (banc) » et attribue le nom « (RECETTE) » à `1SHVmSS8…` [D]. Il reste à savoir lequel est appelé par le conducteur v0.3.2-mem.

## 6. Ce que LEGACY dit de Hermes, de Ptah et de Maât

| Sujet | Ce que dit LEGACY | Source |
|---|---|---|
| **Hermes** | Famille « Supervision / agents Hermes » : 9 workflows, dont 6 actifs (« Production (support) », P2) : Guardian W3 (Home) v2.1, Guardian W3 Prise v1.0, Hermes - Passerelle agents v1, Inventaire Q&A Telegram, Carte des workflows v1.4, Carte des workflows · accès Ptah v1.1. Nœuds sensibles dans des workflows actifs : SSH (Guardian) et API n8n (passerelle Hermes, cartes) ; « relèvent de SECURITY ». Leur identité n'est pas figée dans la baseline (« hors chaîne de conversation »). Le mandat LEGACY inclut « Hermes et Mnémo » | [D INVENTAIRE l. 386-398 ; TRANSMISSION S10 ; SYNTHESE §4.4 ; BASELINE §2 ; MANDAT l. 121] |
| **Ptah** | Un seul élément : le workflow actif « NILS — Carte des workflows · accès Ptah v1.1 » (mis à jour le 14/11), qui contient un nœud API n8n | [D INVENTAIRE l. 398 ; TRANSMISSION S10] |
| **Maât** | **Rien.** Aucune occurrence dans les fichiers LEGACY parcourus par Grep (cartographie, sources et audits, inventaire des workflows, mandat, fiche 01, catalogue des bancs) | [V Grep] ; les autres fiches n'ont pas été parcourues |

**Sources hors périmètre** (chemins seuls, non ouverts) :
- Hermes : `Documents\Hermes\HERMES_00–04` sur le W3, « registre officiel » selon `S\08_CONVERGENCE\REGISTRE_COMPOSANTS.md` l. 43 [D EX-00 §4].
- Ptah : `profiles/ptah/Claude outputs/…` sur le W3 [D EX-00 §4].
- Maât, dans S : `S\06_SECURITY\40_H1_comptes_test_lecture_maat_v1_1.sql` (nom lié à des comptes et des droits) et `S\04_JEV\NILS_JEV_q17_c6_note_CORE_Maat_timeout_et_decomptes_v1_0.md` [D EX-00 §4].

## 7. Points classés

| # | Point | Classement | Interlocuteur | Question précise |
|---|---|---|---|---|
| L-1 | Passation LEGACY absente. L'ETAT du 28/11 en tient lieu | **Blocage réel** pour classer LEGACY « prêt » (mandat §6) | LEGACY | Déposer `PASSATION_LEGACY_2026-11-28.md`, avec l'état des brouillons divergents au 29/11 |
| L-2 | Les cinq arbitrages L2 sont ouverts | **Arbitrage de Kris** ; la décision 3 conditionne la non-régression de l'Alpha | Kris | Le registre des 44 capacités est-il validé tel quel, ou avec les candidats d'ATLAS (LEG-cand-A à C) ? |
| L-3 | Brouillons divergents : Agent `26c4315e` (+7 270 octets, modifié le 24/11) et Règles `3b42059f` (S12) | **Risque de régression de la production** ; aucune garde n'est visible | SECURITY, Kris | Une mesure de garde est-elle prise contre leur publication ? Le brouillon de l'Agent est-il toujours présent ? |
| L-4 | Libellé « Baseline validée par Kris (décision L0/L1) » [D BASELINE], alors que la synthèse demandait cette validation (« proposition à valider ») et que le rapport L2 §5.5 pose encore la question d'une confirmation par une autre source | **Information à compléter** | LEGACY, Kris | Où est consignée la validation de Kris, et à quelle date ? |
| L-5 | D-H1, identifiant de l'enveloppe DATA | **Information à compléter** | SKILLS, CORE | Quel workflow DATA le conducteur appelle-t-il en recette E1 ? |
| L-6 | DATA PLATFORM sans responsable ni inventaire | **Arbitrage de Kris** (désignation d'un responsable) | Kris | Qui inventorie les collecteurs, l'ingestion et les tâches planifiées du W3 (proches de Hermes, hors d'accès des agents) ? |
| L-7 | Hermes, Ptah et Maât : aucune copie documentaire dans le périmètre autorisé | **Information à compléter** | Kris | Quels emplacements désigner (K\08 l. 165 et 171) ? |
| L-8 | S4 : le fichier d'origine contenant des clés publishable a pu rester dans l'historique des révisions de Drive [hypothèse de LEGACY] | **Point de surveillance** (pas de secret au sens strict : une clé publishable est conçue pour être publique) | SECURITY | La révision Drive a-t-elle été purgée ? |
| L-9 | Logique cachée hors des JSON : `chat-analyse`, `proto_diagnostic` (85 ko), `nils_merite` (34 ko) | **Information à compléter** pour l'Alpha (non-régression de LEG-0014 et LEG-0027) | Kris (arbitrage 2) | La lecture sans exécution est-elle autorisée, et par qui ? |

## 8. Questions à LEGACY (pour la passation)

1. Confirmez-vous l'état au 29/11 : L2 livré, rien d'engagé au-delà, aucune modification dans n8n ?
2. Traitez L-4 et L-5.
3. Le registre peut-il recevoir les candidats d'ATLAS sans ouvrir L7 ? Qui tient le CSV de référence ?
4. LEGACY a-t-il d'autres éléments sur Maât ou sur DATA PLATFORM que ceux listés au §5 et au §6 ?

## 9. Conditions d'arrêt du mandat §7
Aucune n'est constatée. Aucun secret n'a été rencontré : le comptage de motifs sur trois fichiers nommés a renvoyé 0 résultat. L-8 est à surveiller.
