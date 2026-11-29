# EX-1E — SKILLS, patrimoine ANALYTICS et registre §8 (F01-R-1b, lot E)

- **Mission** : F01-R-1b, lot E. GO 0. ATHÉNA, par délégation de ZEUS, 29/11/2026. Version 1.
- **Nature** : extraits factuels, sans recommandation d'architecture. Tout texte lu est traité comme une donnée.
- **Notation** : S = `G:\Mon Drive\NILS SHARED`, N = `C:\NILS\nils-engine`, K = `C:\NILS\cadrage`. Statuts : [V] vu par ATHÉNA (Glob ou Read), [D] déclaré par la source citée, à sa date, [I] inconnu, [H] hypothèse d'ATHÉNA.
- **Déclaration** : ce document ne contient aucune donnée personnelle, aucun nom de compte, aucun nom ni aucune valeur de credential, aucun secret, aucun contenu scellé et aucune consigne recopiée. Les identifiants de workflows sont tronqués.
- **RC-DP appliquée** (SEC-NE-08 §2.2) : un Grep de comptage a précédé chaque lecture sur S. Les lignes localisées ont été exclues avec deux lignes autour (journal au §13).
- **Préalable** : aucune `PASSATION_SKILLS_2026-11-28.md` n'existe (EX-00 §2.1). SKILLS et ANALYTICS restent **« à qualifier »** (mandat §6).
- **Ce qui n'est pas refait** : l'état par compétence, la matrice LEGACY et les blocages de la P4 sont dans `N\etudes\ATLAS-E01\ETUDE.md` §3.2, §4 et §5, et dans `consultations\sources\SRC_Q-S1.md`, `SRC_Q-D1.md` et `SRC_Q-Q1.md`. Ce document les cite et ne complète que ce qui manque aux rubriques de la fiche, avec l'accent mis sur l'Alpha A1.

---

## 0. Alertes pour ZEUS

| # | Fait | Statut | Portée |
|---|---|---|---|
| AL-E1 | `S\05_SKILLS\ETAT_CHANTIER_SKILLS.md` : des motifs de secret ont été localisés aux l. 6 et 14. La l. 14 contient le mot-clé « mot de passe », avec deux occurrences de `service_role`. **Fenêtres l. 4 à 8 et 12 à 16 non lues**, en plus de la l. 29 (avec les l. 27 à 31). | [V par comptage et mot-clé] | §7 non déclenché : aucune valeur vue. La lecture des fenêtres restantes suit l'interprétation d'EXCLUSIONS_G §6 (exclusion de la fenêtre, pas du fichier). Le point 4 de RC-DP, en lecture stricte, aurait exclu tout le fichier : **à faire valider par SECURITY**. Si la l. 14 contient une valeur, le document est lisible par toutes les sessions |
| AL-E2 | `S\01_CORE\RAPPORT_INTEGRATION_L3B_DATA_v1.md`, l. 21 à 25 et l. 41 : **noms d'usage de comptes de test** (catégorie : pseudonymes ou prénoms, rattachement à une personne réelle [I]). Ces lignes ont été lues dans la même fenêtre que le reste du rapport, avant que le constat soit possible. Rien n'est reproduit | [V] | Même nature que l'incident de la l. 29 d'ETAT SKILLS. À ajouter à la liste tenue au registre F01-R. Le nettoyage relève du propriétaire ou de Kris, pas d'un agent |
| AL-E3 | **Les identifiants des enveloppes appelées en recette ne sont pas ceux du registre.** Appels de recette `QsgMYbHg…` (version `71b7a306`, lue par CORE le 28/11) route `data` vers `1SHVmSS8…`, `debrief` vers `BaAmCopT…` et `eos` vers `C8GrPyxj…`. La cartographie K `STRUCTURE_DEPOT_CIBLE_v3_2.md` §3 donne `wRuzDjpf…`, `h4pBQovD…` et `AT6kc6Kp…` | [D CORE, `PREPARATION_INTEGRATION_COMPETENCES_RECETTE_v1.md` §0] ; [V K] | Ce que l'Alpha appellera n'est pas l'enveloppe documentée par SKILLS. Le lien entre copie et original (version, base lue) est [I]. **Information à compléter avant P2 en recette** |

---

## 1. Dernier état vérifié

- **SKILLS** : dernier état écrit au 26/11, 16 h 30 [V lu, fenêtres]. Citation : « Après ces deux livraisons : SKILLS en support de la convergence (aucun nouveau développement autonome) » [D SKILLS].
  - Mode support décidé par Kris le 26/11 à 01 h 05 : SKILLS n'intervient que sur les défauts d'intégration et les dépendances restantes. « Aucune campagne, aucun test de charge, aucune nouvelle compétence » [D, l. 3].
  - Les dépôts du 28/11 sont postérieurs à cet état : le plan opérationnel du lot 1 et les constats de droits pour SECURITY. Ils sont déjà extraits par ATLAS (`SRC_Q-S1.md` §1, §1 bis, §6) : **ETAT SKILLS est en retard d'au moins deux jours** [V].
- **ANALYTICS (`data`)** : pas de dossier dédié (EX-00 §1.1). Dernier document propre à la compétence : la validation de la fixture M2 v1.2, « VALIDE, sujet clos » (26/11) [V lu].
- **Point de vue de CORE au 28/11** [V lu, `S\01_CORE\INTEGRATION_MNEMO_E1\v2\E2_2\ARBITRAGE_POST_R3\PREPARATION_INTEGRATION_COMPETENCES_RECETTE_v1.md` §0] : dans Appels de recette, `data`, `eos` et `debrief` ont une enveloppe. `calendrier`, `recherche`, `regles` et `merite` sont à `null`, avec les motifs de blocage `non_isole_en_recette` et `ecriture_prod_non_isolee`. « Aucun repli vers la production n'est possible » [D CORE].

## 2. Dernière action

| Date | Action | Source |
|---|---|---|
| 26/11, 16 h 30 | Enveloppe EOS fiches de recette `ahNoCB9Q…` livrée inactive ; correctif 58c/59f soumis à SECURITY | [D ETAT SKILLS l. 56-57] ; détail en EX-1F §3 |
| 28/11 | Plan opérationnel lot 1 (Recherche et Calendrier) et constats de droits pour SECURITY | [D, cités par ATLAS `SRC_Q-S1.md`] |
| 28/11 | SECURITY dépose l'export des définitions de production (S-2) pour SKILLS ; S-1 appliqué en FanZone Recette, suspendu en EOS Recette | [D, cités par ATLAS `SRC_Q-S1.md` §2 et §6] |

La dernière action **propre à `data`** est le rapport L3B du 24/11 (§6). Aucune action datée du 27 ou du 28/11 n'est documentée côté SKILLS pour `data` ni pour `debrief` [V, dans les fichiers lus].

## 3. Versions

| Composant | Identifiant | Version, empreinte | Où | Statut |
|---|---|---|---|---|
| Enveloppe DATA (banc) | `wRuzDjpf…` | « Compétence DATA v0.1 (banc) » ; retour arrière L3B vers la version `43002bda…` (22/11) | n8n ; banc sur données réelles avec comptes de test (24/11) | [D L3B §6 ; contrat M2 l. 2] |
| Enveloppe `data` appelée en recette | `1SHVmSS8…` | [I] | Appels de recette `QsgMYbHg…` v`71b7a306` | [D CORE 28/11] ; lien avec `wRuzDjpf…` [I] |
| Fonction SQL | `public.nils_analyse_carte(uuid, date)` ; `analytics.analyse_carte_niveau1` | — | base FanZone (projet [I]) | [D L3B §2, §6] |
| Contrat de sortie M2 | `nils.m2.carte` | 1.0.0 | `S\00_CONTRATS_COMMUNS\CONTRAT_DATA_ANALYSE_CARTE_M2_v1.md` (24/11) | [V lu] |
| Fixture M2 | `FIXTURE_A_carte_M2_synthetique_v1_2` | v1.2 | — | « VALIDE » [D SKILLS 26/11] |
| Enveloppe Débrief (banc) | `h4pBQovD…` | — | n8n | [D ETAT SKILLS l. 25] |
| Enveloppe `debrief` appelée en recette | `BaAmCopT…` | [I] | Appels de recette | [D CORE 28/11] ; lien avec `h4pBQovD…` [I] |
| Ordre conversationnel Débrief | 58b v0.7 | « QUALIFIÉ en FanZone Recette » (CORE 50/50, SECURITY final) | FanZone Recette | [D ETAT SKILLS l. 49] ; ne concerne que les écritures |
| Correctif rejeu après oubli | 58c / 59f (v0.7.1) | candidat, soumis à SECURITY | — | [D l. 57] ; décision SECURITY [I] |
| Scripts SQL | 51b appliqué en recette ; 62 / 69b candidats ; 58b v0.5, 59d et 58 v0.4 abandonnés | — | `S\05_SKILLS\INTEGRATION_CORE_v1\02_SQL\` | [D l. 45 ; V existence] |
| Appels (recette, v0.1.10) | `d0GowTBp…` | copie de v0.1.9, Recherche et Débrief câblés (26/11) | n8n, inactif | [D l. 25] ; remplacé ensuite par `QsgMYbHg…` [D CORE] |

Production : SKILLS n'a **aucun composant en production** au sens « I » de sa propre échelle (25/11) [D `00_LISEZMOI_SYNTHESE_POUR_CORE_v1.md` l. 5]. L'Edge `chat-analyse` (v235) reste non lue [D K STRUCTURE §5.2].

## 4. Décisions gelées ou faisant autorité

- **Registre §8** du contrat commun R4/AIG v2 (`41dc385e…`) : référence unique des codes. Le §8 fait foi sur toute cartographie [D K STRUCTURE §4]. Ses lignes `data` et `debrief` sont citées par ATLAS (`SRC_Q-Q1.md` §1). Le contrat **n'a pas été relu** ici : EX-1C AL-5 y a localisé des motifs à lever.
- **Contrat M2 `nils.m2.carte` 1.0.0** : extensible par ajout seulement (K8 à K12). « Une clé qui change un interdit existant ou le sens d'une valeur impose la version 2.0.0 » [V lu §8]. Statut de gel formel : [I].
- **Mode support de SKILLS** (Kris, 26/11) [D].
- **Politique d'anonymat à trois états**, ratifiée par SECURITY et validée par Kris le 25/11 : voir ATLAS `SRC_Q-S1.md` §3.2. Elle ne touche pas `data` [H : `data` ne lit que le joueur du compte, identité relue en base].
- « CORE reste seul responsable du branchement » ; « CORE seul modifie le conducteur et Appels » [D ETAT SKILLS l. 24 ; lot G v2 cité par ATLAS].

## 5. Qualifications acquises

| Compétence | État §8 [D, via ATLAS et K PLAN v3.2 §2] | Preuve écrite trouvée | Ce que la preuve couvre |
|---|---|---|---|
| `data` (`data.dossier`, `.ou_je_perds`, `.repartition_scores`, `data.analyse_carte`) | disponible, intégrée, **qualifiée « recette E1 »** | L3B (24/11) : 18 appels, 0 écriture, 0 appel de modèle, refus d'identité forgée, de date invalide et d'injection SQL [V lu §3] ; fixture M2 v1.2 « VALIDE » [V lu] | L3B porte sur l'enveloppe **de banc** `wRuzDjpf…` et sur le **conducteur `VB6e3KMw…`**, antérieur à v0.3.2 et v0.4 [D L3B §1]. **La preuve de la mention « recette E1 » n'a pas été trouvée** dans les fichiers lus [I]. Candidat [H, chemin seul] : `S\01_CORE\INTEGRATION_MNEMO_E1\v2\E1_B5\PREUVES_fixture_A_lecture_seule_B5.md` |
| `debrief` (`debrief.entonnoir`, `debrief.dossier_epreuve`, en lecture) | disponible, intégrée en lecture, « lecture seule » | D01 à D09 testés sur le workflow réel en lecture seule (25/11) [D LISEZMOI l. 12] ; « prêts (en lecture seule), câblés par CORE dans Appels v0.1.10 ; **à qualifier par les conversations CV** » [D ETAT SKILLS l. 39] | Aucune preuve de passage des conversations CV n'a été trouvée [I]. « lecture seule » au §8 décrit un périmètre, pas un banc passé [H] |
| Écritures du Débrief | hors A1 et hors B1 | 58b v0.7 qualifié en FanZone Recette [D] | Ordre et intégrité des écritures seulement. Enveloppes d'écriture « non construites, suspendues » [D LISEZMOI l. 19] |
| Autres (`recherche`, `calendrier`, `merite`, `regles`) | voir ATLAS `ETUDE.md` §3.2 | — | Hors A1 |

**Constat pour l'Alpha** : au sens du §8 (« qualifiée : bancs passés dans le conducteur commun »), ni `data` ni `debrief` ne sont qualifiées dans le conducteur v0.4. L'Alpha A1 ne demande que l'état « intégrée » [V K PLAN v3.2 §4]. La qualification elle-même est portée par les seuils AIG du contrat commun (§11.4), qui notent la décision d'aiguillage, pas le fonctionnement interne de la compétence [D, ATLAS `SRC_Q-Q1.md` §2].

## 6. Rapport L3B DATA (24/11) — ce qui sert l'Alpha

Source : `S\01_CORE\RAPPORT_INTEGRATION_L3B_DATA_v1.md` [V lu, l. 1-5 et 11-56 ; l. 6-10 exclues].
- **Ajout** : capacité `data.analyse_carte`, avec un paramètre `date` facultatif et un modèle SQL fixe. Contrôle de date : jour réel, pas dans le futur, pas avant 2018. Sortie `nils.m2.carte` 1.0.0. Les trois capacités existantes suivent un chemin de code inchangé.
- **Banc réel** : 18 appels sur 4 comptes de test, avec 6 cas nominaux, 9 refus ou erreurs et 3 non-régressions. Tous conformes à leur attente déclarée. Latence de la capacité : 132 à 199 ms en régime établi.
- **Non exécuté [N]** :
  - les joueurs A à G par l'enveloppe, faute de compte de test rattaché. Ils sont validés au niveau SQL et normalisation seulement ;
  - une table `supervision.fixtures_banc_identite` « proposée, non créée », à autoriser par Kris ;
  - concurrence, charge, panne réelle.
- **Anomalies [A]** :
  - (1) dans l'enveloppe d'origine, une date mal formée n'est jamais refusée par `valide`. Non corrigé, hors périmètre ;
  - (2) `fiabilite: moyenne` est **une valeur nouvelle pour CC-2**. Sa compatibilité avec le conducteur était « à confirmer (L3C) » ;
  - (3) le banc `b2fohyoc…` laisse des exécutions dans l'historique.
- **Retour arrière** : documenté, sans donnée à restaurer.
- **Lecture pour l'Alpha** [H] : l'anomalie (2) devra être vérifiée contre le contrat v0.4 du conducteur, que je n'ai pas lu. Le contrat M2 interdit de citer tout chiffre hors `chiffres_citables` et toute source technique [V M2 §7]. C'est un critère directement testable par QUALYS dans les réponses de l'Alpha. Réserve SKILLS : « le score ajusté […] n'est pas citable dans le normaliseur actuel ; tout texte de conducteur qui le citerait sera refusé » [D VALIDATION fixture M2 v1.2].

## 7. Ce que l'Alpha A1 et B1 exigent de SKILLS

| Jalon | Exigence [V K PLAN v3.2 §4] | État documentaire | Écart |
|---|---|---|---|
| A1 | `data` intégrée, appelable par le conducteur v0.4 en recette | `data` routé vers `1SHVmSS8…` dans Appels de recette [D CORE 28/11] | Identité de la copie et base lue [I] (AL-E3). Anomalie `moyenne` (§6). Absence de la preuve E1 (§5) |
| A1 | `debrief` en lecture | routé vers `BaAmCopT…` [D CORE] ; écritures désactivées [D SKILLS] | Identité de la copie [I] ; CV non passées [I] |
| A1 | Aucune écriture durable | `data` : 0 écriture par construction [V M2 §9] ; `debrief` lecture : écritures désactivées [D] | Pas de preuve sur la copie de recette du Débrief [I] |
| A1 | Pas de `calendrier`, `recherche`, `merite`, `regles` | à `null` dans Appels de recette [D CORE] | Conforme |
| B1 | `calendrier`, `recherche`, `merite`, `regles` « intégrées et qualifiées » ; écritures du Débrief exclues | Voir ATLAS `ETUDE.md` §5, §8 et §10 (E01-M1 à M5) ; ordre proposé par CORE : Recherche, Calendrier, Mérite, Règles [D PREPARATION §2] | Prérequis : mission SKILLS (F-4), car SKILLS est en mode support ; données synthétiques ; tarifs ; avis SECURITY [D PREPARATION §3] |
| B1 | « Chaque compétence incluse est à l'état qualifiée » | `data` et `debrief` ne le sont pas au sens plein (§5) | **Ils devront être qualifiés pour B1**, et pas seulement intégrés [H d'après le critère B1] |

## 8. Registre §8 : cohérence

- **Aucun code nouveau n'est requis** par l'Alpha ni par B1 côté SKILLS [V K PLAN v3.2 §4 et ATLAS §8].
- **Points ouverts, déjà connus et non tranchés ici** :
  - K14, `data.lecture_index` : présente dans CC-1, absente du §8, instruite par CORE [D ATLAS §3.2, B-9] ;
  - homonymie entre « DATA » au sens de l'infrastructure et le code gelé `data`, la compétence d'analyse [D K STRUCTURE §3].
- **Nouveau** : la colonne « point d'exécution » de la cartographie (K STRUCTURE §3) ne correspond pas aux enveloppes réellement routées en recette (AL-E3). La cartographie est documentaire et c'est le §8 qui fait foi. Mais le §8 cite lui-même des enveloppes de banc pour `calendrier` et `recherche` (ATLAS `SRC_Q-Q1.md` §1) : la colonne « intégrée » pourrait renvoyer à une enveloppe différente de celle de la colonne « disponible » [H]. **À clarifier par CORE**, sans modifier le §8.
- **Valeur `fiabilite: moyenne`** : elle étend un énuméré de CC-2. Si CC-2 est gelé, l'extension relève d'un avenant [H]. Statut de CC-2 [I] (EX-01 §1.3 : « [I] »).

## 9. Travaux restants

1. Passation SKILLS du 28/11 (rubriques 4, 10 et 11 du gabarit 03).
2. Rattacher `1SHVmSS8…` et `BaAmCopT…` à leurs originaux, avec version, base lue et credential de recette (sans le nommer ici).
3. Établir la preuve de la mention « recette E1 » de `data` et dire ce qu'elle couvre.
4. Confirmer la compatibilité de `fiabilite: moyenne` avec le conducteur v0.4.
5. Qualifier `debrief` en lecture par les conversations CV, ou par le banc AIG seul : à préciser par QUALYS.
6. Pour B1 : tout le chemin P4 d'ATLAS (E01-M1 à M5).
7. Hors Alpha : 58c/59f (SECURITY) ; option 56 (cascade de `nils_lecture_contexte`, GO de Kris) [D LISEZMOI l. 34] ; table d'identité de banc (L3B §4).

## 10. Dépendances

| Dépend de | Pour | Source |
|---|---|---|
| CORE | conducteur v0.4 importé (C-2 d'EX-01) ; nouvelle version d'Appels de recette ; branchement | [D] |
| SECURITY | rôles de recette, avis par compétence nominative, validation de 58c/59f | [D PREPARATION §3 ; ETAT SKILLS l. 57] |
| JEV | banc AIG (décision d'aiguillage vers `data` et `debrief`) | [D contrat §11, via ATLAS] |
| Kris | mission SKILLS (F-4) pour sortir du mode support ; GO de création de copies | [D PREPARATION §3] |
| DATA PLATFORM | fraîcheur des données lues par `data` (cartes, index) | [I] non inventorié (EX-00 §3) |

## 11. Blocages

| # | Point | Classement | Interlocuteur |
|---|---|---|---|
| E-1 | Passation SKILLS absente | **Blocage réel** pour classer SKILLS « prêt » (mandat §6) | SKILLS |
| E-2 | Enveloppes de recette non rattachées aux originaux (AL-E3) | **Information à compléter**, bloquante pour la qualification A1 | CORE, SKILLS |
| E-3 | Preuve « recette E1 » de `data` introuvable | **Information à compléter** | CORE |
| E-4 | Mode support de SKILLS | **Blocage réel pour B1**, pas pour A1 | Kris (F-4) |
| E-5 | Motifs de secret aux l. 6 et 14 d'ETAT SKILLS ; données personnelles aux l. 29 de ce fichier et aux l. 21 à 25 et 41 de L3B | **Information à compléter**, condition §7 si une valeur existe | SECURITY, Kris |

## 12. Questions

**À SKILLS**
- QE-S1 : déposer `PASSATION_SKILLS_2026-11-28.md`. Qu'est-ce qui a été fait après le 26/11, 16 h 30 ?
- QE-S2 : `1SHVmSS8…` et `BaAmCopT…` sont-elles des copies de `wRuzDjpf…` et de `h4pBQovD…` ? Quelle version, quelle base lisent-elles (FanZone Recette ?), qui en est propriétaire ?
- QE-S3 : `debrief` en lecture a-t-il été rejoué dans un conducteur de recette, et sur quelles conversations (CV) ?
- QE-S4 : la table d'identité de banc proposée en L3B §4 a-t-elle été créée ? Les joueurs A à G ont-ils été passés par l'enveloppe ?
- QE-S5 : la citabilité du score ajusté (réserve de la fixture M2 v1.2) est-elle décidée ?

**À CORE (par ZEUS)**
- QE-C1 : quel document prouve la mention « recette E1 » de `data` au §8 ?
- QE-C2 : `fiabilite: moyenne` est-il accepté par le conducteur v0.4 ? CC-2 est-il gelé ?

**À SECURITY**
- QE-X1 : faut-il appliquer le point 4 de RC-DP à tout le fichier (lecture stricte) ou à la fenêtre (EXCLUSIONS_G §6) ? La l. 14 d'ETAT SKILLS contient-elle une valeur ?

## 13. Sources et journal RC-DP

| Fichier (sous S, sauf mention) | Comptage (DP / secret) | Localisé | Lu |
|---|---|---|---|
| `05_SKILLS\ETAT_CHANTIER_SKILLS.md` | 1 / 2 | l. 29 (licence) ; l. 6, 14 (secret) | l. 1-3, 9-11, 17-26, 32-59 |
| `01_CORE\RAPPORT_INTEGRATION_L3B_DATA_v1.md` | 0 / 1 | l. 8 | l. 1-5, 11-56 (AL-E2) |
| `00_CONTRATS_COMMUNS\CONTRAT_DATA_ANALYSE_CARTE_M2_v1.md` | 0 / 0 | — | entier (62 l.) |
| `05_SKILLS\INTEGRATION_CORE_v1\00_LISEZMOI_SYNTHESE_POUR_CORE_v1.md` | 1 / 1 | l. 40 (licence) ; l. 27 (secret) | l. 1-24, 30-37 |
| `01_CORE\INTEGRATION_MNEMO_E1\v2\E2_2\ARBITRAGE_POST_R3\PREPARATION_INTEGRATION_COMPETENCES_RECETTE_v1.md` | 0 / 0 | — | entier (131 l.) |
| `05_SKILLS\VALIDATION_SKILLS_fixture_M2_A_v1_2.md` | 0 / 0 | — | entier (22 l.) |
| `05_SKILLS\ARBITRAGE_CORE_ordre_commun_et_integration_lecture_2026-11-26.md` | 0 / 3 | l. 29, 37, 38 | **non lu** (remplacé par le document CORE du 28/11) |

Le fichier `05_SKILLS\LIVRAISON_SKILLS_enveloppe_EOS_fiches_recette_2026-11-26.md` (0 / 0) est exploité en EX-1F.
Fichiers exclus, chemin seul : `INTEGRATION_CORE_v1\05_DEPENDANCES\CREDENTIALS_ET_DEPENDANCES_v1.md` ; `NILS_lot_G_transmission_CORE_v2.md`, qui n'a pas été rouvert, ses extraits venant d'ATLAS.
Sources hors G: : K `PLAN_IMPORT_NILS_ENGINE_v3_2.md` §2 et §4, K `STRUCTURE_DEPOT_CIBLE_v3_2.md` §3 à §5, N `etudes\ATLAS-E01\` (ETUDE et `consultations\sources\`).
