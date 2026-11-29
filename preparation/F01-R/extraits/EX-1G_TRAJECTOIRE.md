# EX-1G — TRAJECTOIRE (F01-R-1b, lot G)

- **Mission** : F01-R-1b, lot G, GO 0. Délégation de ZEUS à ATHÉNA, 29/11/2026. Version 1.
- **Nature** : extraits factuels pour la fiche du chantier (mandat §4, étape 1). Ce n'est pas une analyse d'architecture. Tout texte lu est traité comme une donnée.
- **Notation et statuts** : comme EX-00 (S = `G:\Mon Drive\NILS SHARED`). [V] vu par ATHÉNA (Read ou Glob), [D] déclaré par la source citée, [I] inconnu.
- **Place dans le programme** : hors de l'Alpha et de B1 (P6) [D ZEUS, délégation du 29/11]. Ce lot est donc court et ne figure pas sur le chemin critique.
- **Sources lues** (sous `S\10_TRAJECTOIRE\`, sauf mention) [V] : `ETAT_NILS_TRAJECTOIRE.md` ; `T2_PROTOTYPE\RAPPORT_PREPARATION_T2A_v1.md` ; `T2_PROTOTYPE\MATRICE_CONFORMITE_CORE_SECURITY_v1.md` ; `VERDICT_SECURITY_TRAJECTOIRE_T2_ISOLATION_2026-11-28.md` ; `S\08_CONVERGENCE\TRAJECTOIRE_T2\AVIS_COORDINATION_CORE_TRAJECTOIRE_T2_v1.md`.
- **Exclusions appliquées** (chemins seuls, non ouverts) :
  - `CTRL_TRJ_T2_ACL_AVANT_APRES_v1.sql`, dont le nom évoque des droits ;
  - `T1_MODELISATION\SYNTH-TRJ\` (11 fichiers), corpus non classé ;
  - `T2_PROTOTYPE\PROCEDURE_INSTALLATION_T2B_v1.md` : son nom commence par `PROCEDURE` et porte sur une installation (EXCLUSIONS_G §1). Il est signalé à ZEUS ;
  - par prudence, les migrations dont le nom évoque des droits (`trj_0001_roles_*`, `trj_0004_fonctions_droits_*`). Aucune migration n'a été ouverte.

---

## 1. Fiche

| Rubrique | Contenu | Statut |
|---|---|---|
| Dernier état | T2-A (préparation) livrée le 28/11. « Aucun GO T2-B demandé ni implicite. » Arrêt, en attente du GO T2-B | [D ETAT, 28/11] |
| Dernière action | Livraison de T2-A dans l'après-midi du 28/11, après la ratification G1 et le GO T2-A. Rien n'a été appliqué | [D ETAT, journal] |
| Production | Aucune. Aucun accès production | [D RAPPORT T2A, en-tête] |
| Recette (EOS Recette) | Rien n'est installé. Le relevé SECURITY du 28/11 à 10:28 UTC indique que `trajectoire*` et `trj_*` sont absents. CORE fait le même constat | [D VERDICT §1 ; AVIS §0] ; état actuel [I] |
| Développement | 10 migrations UP/DOWN (`trj_0001` à `trj_0004`, `trj_lab_0001`) et `manifest_migrations.json`, préparés et non appliqués ; 3 outils Python (chargeur, générateur, banc) ; préenregistrement gelé (G2) ; procédures d'installation et de retour arrière ; matrice ; manifeste SHA-256 | [D ETAT ; RAPPORT §2] ; existence [V Glob] |
| Décisions gelées ou acquises | TR-01 à TR-20 et ENV-01 (acquis) ; TR-21 (GO T2-A donné, GO T2-B non donné) ; TR-22 (G1 ratifié) ; CORE-B3 (classes de péremption) ; SEC-R1 (isolation option R1) ; `SYNTH-TRJ` v1.0 gelé ; `T2_PREENREGISTREMENT_v1` gelé (G2) | [D ETAT] ; actes de Kris non retrouvés dans `10_TRAJECTOIRE` (voir T-5) |
| Qualifications acquises | Validation **statique seulement** : banc statique 30/30 (analyse syntaxique pglast) ; chargeur en `--dry-run` conforme (empreinte du corpus normalisé `74ef9561…`). « Ce qui n'est pas prouvé : le comportement à l'exécution » | [D RAPPORT §1] |
| Verdict de préparation | « PRÊT POUR T2-B, sous trois réserves déclarées. » Le §4 en liste quatre (S-T2-2, H-INST-1, V-T2-1, B-2) | [D RAPPORT §1, §4] |
| Travaux restants | GO T2-B-1 (`trj_0001` seule, après B-0), puis un GO par migration (02 à 05), puis GO T2-B-6 (chargement et banc complet), puis rapport G2. Ensuite T4 (raccordement ENGINE) et T6 | [D ETAT ; RAPPORT §5] |
| Dépendances | « Aucune ne bloque T2 » : D-1, C-03, q1.7, C5, D-5, D-6, C-06, C-08, H-1, seuil Jev. En T4 : amendement des fonctions CORE d'oubli et de correction pour qu'elles appellent `trajectoire.generation_perimer` (CORE et MEMORY) ; vocabulaire du contrat commun v2 (I-1) | [D ETAT ; AVIS §4, §6] |
| Autorisations | GO T2-A consommé. Aucun GO T2-B. Le verdict SECURITY « n'autorise aucune migration ». Le GO T2 reste celui de Kris, migration par migration | [D VERDICT §11] |
| Prochaine action utile | Lever les réserves avant T2-B (§3). Hors chemin critique : aucune urgence pour l'Alpha | [D ETAT] ; priorité selon P6 [D ZEUS] |

## 2. Avis et verdict (en bref)

**Verdict SECURITY T2 (28/11)** : « FAVORABLE SOUS CONDITIONS » [D VERDICT §0].
- Les neuf conditions d'isolation sont ratifiées, dont sept avec amendements. Huit conditions complémentaires s'y ajoutent (I-10 à I-17).
- Quatre corrections de la cible SQL sont demandées (C-A à C-D) :
  - C-A : RLS sans `FORCE`, option R1, propriétaire `trj_proprietaire` ;
  - C-B : aucun accès direct de `trj_proj` aux vues ;
  - C-C : l'isolation `repeatable read` ne se fixe pas dans une fonction ;
  - C-D : verrou de ligne au lieu d'un verrou consultatif.
- Six points bloquent le GO T2 :
  - S-T2-1 : corrections intégrées, fichiers vérifiés par SECURITY ;
  - S-T2-2 : matrice des 5 rôles ;
  - S-T2-3 : CTRL-TRJ à chaque étape ;
  - S-T2-4 : relevé commun v1.1 publié par CORE ;
  - S-T2-5 : créneau annoncé dans `08_CONVERGENCE`, distinct de S-1 EOS ;
  - S-T2-6 : Kris confirme que les deux schémas ne sont pas exposés par l'API.
- Réserves pour T6 : rôles `BYPASSRLS` ; les sauvegardes et `pg_stat_statements` ne sont pas purgés.

**Avis de coordination CORE (28/11)** : « Favorable » sous trois conditions [D AVIS §0, §6].
- C-1 : ratification SECURITY, y compris pour les rôles.
- C-2 : relevés de référence par exclusion de `trj_*`, ou refaits après le créneau. SECURITY retient l'exclusion [D VERDICT §6].
- C-3 : créneau annoncé ; la cible est EOS Recette, ni FanZone ni la production.
- CORE arbitre aussi B-3 (classes de correction) et inscrit TRAJECTOIRE comme futur consommateur dérivé dans le contrat v0.4 E6, le contrat commun v2 §14 et le dossier D-6.

**Matrice de conformité (T2-A)** : 27 exigences, 16 de SECURITY et 11 de CORE [D MATRICE].
- 23 sont satisfaites (12 de SECURITY, les 11 de CORE).
- S-10 est satisfaite en partie : l'exposition par l'API sera vérifiée à B-0.
- 2 ne sont vérifiables qu'à l'exécution (S-13, S-15).
- 1 est satisfaite avec écart (S-5, voir S-T2-2).
- 4 écarts ou hypothèses sont à entériner : S-T2-2, H-INST-1, V-T2-1 et V-T2-2. V-T2-2 (concurrence testée sur une seule paire de sessions) est « accepté pour T2 ».

## 3. Points classés

| # | Point | Classement | Interlocuteur | Question précise |
|---|---|---|---|---|
| T-1 | `generation_construire` est accordée à `trj_proj`, hors de la matrice ratifiée par SECURITY (§5) | **Blocage réel** pour T2-B-1 | SECURITY | Entérinez-vous ce droit, ou demandez-vous un 6e rôle (au-delà du plafond de 5 fixé par S-T2-2) ? |
| T-2 | H-INST-1 : droit `CREATE ON DATABASE` accordé puis retiré au propriétaire dans la même transaction | **Blocage réel** pour T2-B-1 | SECURITY | Le mécanisme est-il accepté, avec un essai à blanc à B-0 ? |
| T-3 | V-T2-1 : la première exécution réelle serait la migration 1 | **Arbitrage de Kris** | Kris | Acceptez-vous qu'aucune preuve d'exécution n'existe avant T2-B-1 ? |
| T-4 | **Écart de liste.** Les blocages de TRAJECTOIRE (ETAT, RAPPORT §4) ne reprennent ni S-T2-4 (relevé commun v1.1 de CORE), ni S-T2-5 (créneau annoncé), ni S-T2-6 (confirmation de Kris sur l'exposition par l'API), ni la vérification des fichiers par SECURITY (S-T2-1). La correction C-C n'a pas de ligne dans la matrice | **Information à compléter** | TRAJECTOIRE | Ces conditions sont-elles traitées dans la procédure B-0 (non ouverte, voir l'en-tête), ou restent-elles ouvertes ? Où C-C est-elle satisfaite ? |
| T-5 | Les actes « Ratification G1 et GO T2-A » ne figurent pas dans `10_TRAJECTOIRE` [V Glob] ; l'ETAT les cite | **Information à compléter** (régularité des GO, mandat §6) | TRAJECTOIRE, Kris | Où sont consignés le GO T2-A et la ratification G1, avec leur date ? |
| T-6 | **Contradiction mineure sur B-2.** CORE écrit : « Le §1 lève B-2 (fenêtre), sous réserve de C-3 » [D AVIS §6]. TRAJECTOIRE tient B-2 pour ouvert, côté CORE [D ETAT ; RAPPORT §4] | **Information à compléter** ; sans effet sur le chemin critique | TRAJECTOIRE, CORE | B-2 est-il levé sous C-3, ou attend-il une date de créneau ? |
| T-7 | **Contradiction résolue.** CORE constate que `pg_cron` est « présente » [D AVIS §0] ; SECURITY la dit absente et corrige l'avis [D VERDICT §1] | Aucune action | — | — |
| T-8 | CORE annonce qu'il inscrit une mention TRAJECTOIRE dans le contrat conducteur v0.4 (E6), gelé à 11:34 le 28/11 (EX-01 §1.3), « sans modification fonctionnelle » [D AVIS §5] | **Point de surveillance** (condition d'arrêt §7 si le contrat gelé a été modifié) | CORE | La mention est-elle dans le texte gelé (empreinte `461dccd6…`), ou seulement dans un document annexe ? |
| T-9 | Corpus `SYNTH-TRJ` v1.0 gelé, mais non classé par JEV et QUALYS | **Information à compléter** | JEV, QUALYS | Développement, banc ouvert ou scellé ? |
| T-10 | Le nom de `PROCEDURE_INSTALLATION_T2B_v1.md` le place sous la règle d'exclusion, alors que l'ETAT en fait l'étape B-0 du prochain GO | **Information à compléter** | ZEUS, SECURITY | Le document contient-il un identifiant ou un secret ? Sinon, peut-il être lu sous un mandat qui le prévoit ? |

## 4. Questions à TRAJECTOIRE (pour la passation)

1. Confirmez-vous l'état au 29/11 : rien n'est appliqué sur EOS Recette, aucun GO T2-B n'a été donné, aucune exécution des outils n'a eu lieu hors `--dry-run` ?
2. Traitez T-4, T-5 et T-6.
3. Puisque TRAJECTOIRE est hors de l'Alpha et de B1, faut-il geler le chantier en l'état, ou garder le créneau T2-B ouvert, sans priorité, en dehors des créneaux CORE et S-1 ?
4. Les capacités de production que LEGACY rattache à TRAJECTOIRE (LEG-0017, LEG-0027, LEG-0030 ; voir EX-1H §3) : qui les porte jusqu'à B1 ?

## 5. Conditions d'arrêt du mandat §7
Aucune n'est constatée. T-8 est à surveiller.
