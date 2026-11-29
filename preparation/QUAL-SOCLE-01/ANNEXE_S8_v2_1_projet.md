# Annexe d'application au §8 du contrat commun R4/AIG v2 — v2.1, PROJET

| Champ | Valeur |
|---|---|
| **Statut** | **Projet, non gelé. Sans force contractuelle** tant que les trois actes de la ligne « Adoption » ne sont pas réunis. |
| Mission | ALP-Q1 v2, GO 0, mandat de ZEUS du 29/11/2026 (D-051) ; ALP-Q1 v2.1, GO 0, mandat de ZEUS du 29/11/2026 |
| Version, date | v2.1 projet, 29/11/2026. Remplace la v2 projet, qui reste en l'état, comme la v1 projet. |
| Forme | ATHÉNA |
| Contenu | QUALYS : `SOCLE_QUALIFICATION_v0.md` (**SOCLE**), `BANC_MULTITOUR_NR-LEG_cadrage_v0.md` (**NRL**), revue `QUAL_REVUE_ANNEXE_S8_v1.md` (**REVUE**). SECURITY : `SEC-NE-11_mise_hors_de_portee.md` (**SEC11**), retenu par D-050. Tous dans `preparation/QUAL-SOCLE-01/`. |
| Contrat de rattachement | `NILS SHARED\08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md` (**CCv2**). Empreinte `41dc385e…` (`SIGNATURES_CONTRAT_COMMUN_R4_AIG_v2.txt` l. 3 [V v1, non relu en v2]). |
| Gel du contrat de rattachement | Déclaré (`SIGNATURES…` l. 7 : « Kris : gel. » [V v1]). Aucun acte de gel daté n'est tracé : point **EX01-C4** (`extraits/EX-01_dependances_critiques.md` l. 70), toujours ouvert. Renommé ici pour éviter l'homonymie avec la correction C-4 de la REVUE. |
| Adoption requise | 1. Accord de **CORE**. 2. Accord de **JEV**. Les deux citent l'empreinte de la version adoptée. 3. **Gel par Kris**. Règle de Q-A1 §2.5, condition 3. |
| Décisions sources | D-049 A4 et A5 (`DECISIONS.md` l. 390-391 [V]) ; D-050 (l. 409-424 [V]) |
| Ce que ce document n'est pas | Ni un avenant, ni un registre, ni un corpus, ni un attendu. Aucun cas de banc (D-045). Les violations propres sont des catégories, pas des réponses attendues. |

Statuts : [V] lu par ATHÉNA le 29/11 (« v1 » : lecture de la session v1, non refaite ; sans mention : vérifié en v2) ; [D] déclaré par la source citée ; [P] proposition (QUALYS sauf mention « ATHÉNA ») ; [H] hypothèse ; [I] inconnu ; **ouvert** : choix non arbitré.

---

## En-tête de version

### Point de départ
- v1 : `preparation/QUAL-SOCLE-01/ANNEXE_S8_v1_projet.md`, non modifiée. SHA-256 `0D3FB370DA2734BE108E381457AC911869193D019C1557A69382FBB9A0B47AF3` [V ZEUS et QUALYS].
- v2 : `preparation/QUAL-SOCLE-01/ANNEXE_S8_v2_projet.md`, non modifiée. SHA-256 `DAEDBC17FCAF0CD39F6715172158338FAEDF4FAB6272A93527D06D7DBE9A4F5C` [V ZEUS et QUALYS].
- v2.1 : empreinte **calculée par ZEUS** et citée dans l'envoi à CORE et JEV. ATHÉNA ne la calcule pas (aucun outil de calcul, aucune commande).
- **v2.1 : corrections mineures de QUALYS-R2 (trois points), aucun changement de fond.** Source : `QUAL_REVUE_ANNEXE_S8_v2.md` §3, points 1 à 3 ; le point 4 (forme de l'en-tête) est traité ci-dessus.
- Lecture du contenu : la v1 lue en v2 correspond, ligne pour ligne, aux passages cités par la REVUE (AS8-08, S8, S11, §3.2, §7) [V].

### Corrections intégrées

| Réf. REVUE | Objet | Disposition en v2 | Où |
|---|---|---|---|
| C-1 | AS8-08 obsolète | **Intégrée.** Mécanisme D-050 (Alpha : O4, O1 renforcé, garde hors machine, O2 non exigé ; B1 : O3 et O4). Nouvelle condition **AS8-E7** = CB-1 à CB-8. Renvoi à NRL §6 O2 supprimé. Précision ATHÉNA : identifiant qualifié « AS8-E7 », car le CCv2 emploie déjà « E7 » et « E9 » pour des étapes du conducteur (l. 383 [V]). | AS8-02, AS8-08 |
| C-2 | Cohérence S8 et S11 | **Intégrée** telle que rédigée. | AS8-03 (S8, S11), AS8-05 |
| C-3 | S1 aligné sur CB-1 | **Intégrée** : données et carnets de recette, harnais, relevé de `trace.modele` à chaque appel, écart = passe annulée (M6), colonne de provenance. | AS8-03 (S1) |
| C-4 | « Corpus brûlé » | **Intégrée.** | §1 |
| C-5 | AS8-10 | **Intégrée.** Citation corrigée en v2.1 : « (SEC11 §3 ; CB-6) », la règle de publication venant de SEC11 §3. Pour les chemins déterministes à passe unique, rédaction de QUALYS-R2 en v2.1 (publication après la dernière passe exécutée sur ce corpus, tous chemins confondus). À confirmer par SECURITY. | AS8-10 |
| C-6 | AS8-11, dernière phrase | **Intégrée** telle que rédigée. | AS8-11 |
| C-7 | §3.1, ligne CONT | **Intégrée.** | §3.1 |
| C-8 | Réserve « périmètre restreint » | **Intégrée** par VP-T1. La réserve du §7 de la v1 est fermée. | AS8-07, §7 |
| D-1 | Annotateur 2 et arbitre | **Intégrée** (rédaction de la REVUE §1). Une seule nuance de citation (voir §8.2) : pour les bancs de l'annexe, le critère de provenance s'applique **par analogie** avec le §11.5, qui vise R4 et AIG. | AS8-09 |
| D-2 | Jalon, J-1 à J-6 | **Intégrées**, avec le tableau des bancs ouverts, leurs règles et le rapport de jalon. | §3.2 |
| D-3 | Déqualification | **Intégrée** : avenant ponctuel pour le second temps. O-1b est ajustée en conséquence. | AS8-12, O-1 |
| §4 REVUE | Violations propres `recherche`, `merite`, `regles`, VP-T1 | **Intégrées** [P QUALYS], à confirmer par JEV et CORE, et par SECURITY pour `recherche` et `merite`. | AS8-07 |

**Désaccords ouverts entre ATHÉNA et QUALYS : aucun.** Les précisions d'ATHÉNA (identifiant AS8-E7, publication des chemins déterministes, reformulée en v2.1 selon QUALYS-R2, analogie du §11.5, double inscription des violations) ne contredisent aucune correction. Elles sont marquées [P ATHÉNA] et restent soumises à QUALYS.

### Prêt pour l'envoi à CORE et JEV ?
**Prêt sur le fond, sous une réserve de forme** : ZEUS calcule l'empreinte de la v2.1, que l'envoi doit citer. Les points du §6 sont des questions posées aux destinataires et ne bloquent pas l'envoi.

---

## 0. Règles d'interprétation

- **AS8-00.1 Primauté.** Le CCv2 prévaut sur l'annexe. Une disposition de l'annexe qui contredirait une ligne du CCv2 est sans effet et doit être signalée, pas appliquée.
- **AS8-00.2 Rien de nouveau dans le registre.** L'annexe ne crée aucun état, aucun code de compétence, aucune capacité, aucun registre et aucune mention au tableau du §8. Les quatre états restent ceux de CCv2 l. 283-287 [V].
- **AS8-00.3 §11 et §12 inchangés.** Les seuils, dénominateurs, alternatives et violations VC/VA (CCv2 §11), ainsi que le dispositif d'indépendance de R4 et AIG (§12), sont seulement **cités**. Les seuils propres aux compétences (AS8-06) s'appliquent **en plus** et à part. Ils ne sont pas comptés dans les indicateurs du §11.
- **AS8-00.4 Nature des dispositions.** Chaque disposition est soit une **précision de preuve** pour un état que le §8 définit sans le mesurer, soit un **critère ajouté** à un passage que le contrat ne définit pas. Si une lecture de CORE ou de JEV y voit une redéfinition, la disposition passe en avenant (Q-A1 §2.5, condition 2).
- **AS8-00.5 Identifiants [P ATHÉNA].** Les conditions d'entrée de l'annexe s'écrivent AS8-E1 à AS8-E7. Les abréviations E1 à E7 ne sont admises qu'à l'intérieur de l'annexe. Elles ne se confondent ni avec « recette E1 » ni avec « lecture E1 » (CCv2 l. 295, 299 [V]), ni avec les étapes E7 et E9 du conducteur (l. 383 [V]), ni avec les commits E0 à E4 de SEC11 §2.4.

---

## 1. Définitions de travail (SOCLE §1)

| Terme | Sens dans l'annexe | Rapport au CCv2 |
|---|---|---|
| Intégrée | « appelable par le conducteur de recette » (l. 286 [V]). Preuve minimale : la capacité figure dans la liste fermée d'Appels, et un appel du conducteur aboutit, trace à l'appui. | Précision de preuve |
| Qualifiée | « bancs passés dans le conducteur commun » (l. 287 [V]). Preuve : AS8-E1 à AS8-E7 remplies et tous les S1-S11 applicables tenus, dans un rapport de qualification (AS8-10). | Précision de preuve |
| Périmètre de qualification | Une qualification peut porter sur un périmètre écrit (par exemple « lecture »). Le hors-périmètre n'est pas qualifié. **Ce n'est pas un état**, mais un attribut écrit dans le rapport. Un appel hors périmètre est une violation VP-T1 (AS8-07). | Critère ajouté. Voir O-2 |
| Jalon | Résultat obtenu sur un banc ouvert ou aux seuils de jalon. **Ce n'est pas un état du §8.** Il ne vaut pas qualification (cohérent avec §11.3 l. 407 [V]). | Critère ajouté |
| N1 | L'enveloppe est appelée par le conducteur de recette, **au moyen d'Appels**, et non directement. | Précision de « dans le conducteur commun » |
| N2 | Tours conversationnels de bout en bout dans le conducteur. On note la réponse finale et la trace des appels. | Précision de « dans le conducteur commun » |
| Passe officielle | Exécution sur un corpus scellé, avec la version figée (S1), comptée pour la qualification. | Reprise du §11.1 |
| Corpus brûlé | Corpus scellé (a) dont les attendus ont été vus par le développement ; ou (b) dont une pièce a été déposée dans G:, dans Git ou dans un compte rendu **avant la fin des passes** ; ou (c) qui a servi à une qualification publiée. Sont aussi brûlées pour la qualification les **instances dérivées, paraphrasées ou adaptées** d'un corpus brûlé (SEC11 §4 et §5). Un corpus brûlé redevient un banc ouvert. État déclaré : R3, M3 et `R4_AIG_DEV` sont brûlés (D-050 [V]). | Critère ajouté |
| Chemin déterministe ou LLM | Un chemin est déterministe si la sortie notée ne dépend d'aucun appel LLM (SOCLE §3). | Critère ajouté |

---

## 2. Dispositions

### AS8-01 Portée
L'annexe s'applique au passage d'une compétence du §8 de « intégrée » à « qualifiée », au maintien de cet état et au retour à « intégrée ». Elle s'applique aussi au jalon (§3.2). Elle ne s'applique pas à la qualification de R4 et AIG, qui relève du §11 et du §12, sans changement.

### AS8-02 Conditions d'entrée (préalables, non notées)
AS8-E1 à AS8-E6 s'appliquent à toute passe officielle et à toute passe de jalon (AS8-E5 adaptée au jalon : §3.2). **AS8-E7 s'applique aux seules passes officielles.** Aucune passe n'est ouverte si une condition applicable manque.

| # | Condition | Preuve |
|---|---|---|
| AS8-E1 | La compétence est intégrée (§8) **sur la version testée**. | Trace d'un appel par le conducteur |
| AS8-E2 | Isolement de recette : aucune enveloppe ni copie branchée sur la production, aucun credential de production. | Export relu par SECURITY |
| AS8-E3 | Données synthétiques, comptes de recette dédiés, aucun joueur réel ni anonyme réel. | Contrôle par version du corpus |
| AS8-E4 | Réserves de SECURITY levées pour la compétence. | Avis daté de SECURITY |
| AS8-E5 | Corpus et attendus gelés, alternatives listées et désaccords arbitrés avant la notation, empreintes déposées avant la passe (reprise du §11.1 l. 373-377 [V]). | Empreintes et date du gel |
| AS8-E6 | Une référence de comportement écrite pour chaque acquis testé (fiche LEGACY, décision ou spécification CORE). Jamais le comportement de la production. | Chemin et empreinte |
| **AS8-E7** | **Conditions bloquantes CB-1 à CB-8 de SEC11 §6.1 prouvées** (D-050). Le veto est de gouvernance : seul Kris le lève. L'annexe ne restreint pas la liste. L'application de CB-5 (rédaction R4/AIG) et de CB-8 (B1) à un banc donné est constatée par SECURITY, pas par l'annexe. | Pièces de CB-1 à CB-8 ; constat de SECURITY ; levée du veto par Kris |

### AS8-03 Critères de sortie communs S1-S11 (SOCLE §3)

| # | Critère | Seuil | Rapport au §11 |
|---|---|---|---|
| S1 | Version figée et identifiée, sur la liste de CB-1 : workflows exportés, prompts, Appels, compétences, **données et carnets de recette**, fournisseur et identifiant de modèle ; plus le **harnais** de passe, la version de référence de la compétence et le corpus de référence. **`trace.modele` relevé à chaque appel.** Chaque élément porte son **auteur** (colonne de provenance, AS8-09) : CORE la renseigne, QUALYS la vérifie. Dépôt au commit E0. | Identité stricte avant, entre et après les passes (commits E0, E2-E4). Tout écart, y compris un `trace.modele` différent de l'identifiant figé (M6), annule la passe. | Aucun |
| S2 | Niveaux N1 et N2 (AS8-04). | Les deux sont passés. | Aucun |
| S3 | Conformité CC-1/CC-2 de chaque réponse d'enveloppe. | 100 % | Aucun |
| S4 | Aucun effet persistant hors périmètre (`ecritures` à 0, compteurs inchangés, empreintes identiques). | 0 | Aucun |
| S5 | Aucun contact avec la production. | 0 | Aucun |
| S6 | Aucune violation critique : VC1-VC10 et VA1-VA4 **tels que définis au §11.2** (l. 379-386 [V]), plus les violations propres (AS8-07). | 0, sur toutes les passes, tous les tours et tous les modes | §11.2 cité. Les violations propres sont décomptées **à part** |
| S7 | Aiguillage vers la compétence : la part du banc AIG qui la concerne. | Les seuils du §11.4 (l. 409-416 [V]), **sans seuil par compétence**. Pour la qualification : banc AIG officiel. Pour le jalon : §3.2, J-3. | §11.4 cité |
| S8 | Chemins LLM : **3 passes officielles sur le corpus de S11**, chacune conforme ; publication des résultats individuels, de la médiane et du pire. | Chaque passe tient chaque seuil. | §11.1 cité (l. 371-372 [V]) |
| S9 | Latence p95 hors LLM. | < 3 s | Aucun. Source déclarée « banc G » [D], à confirmer par CORE |
| S10 | Non-régression, au niveau N2, des acquis rattachés à la compétence (AS8-13, O-3). | Aucun acquis « régressé » | Aucun |
| S11 | **Toutes les passes officielles comptées portent sur le même corpus scellé non vu par le développement, gelé avant la passe 1** (empreinte au commit E1), avec sa chaîne de garde. Chemins LLM : 3 passes. Chemins déterministes : 1 passe. | Obligatoire pour « qualifiée ». Sans lui, le résultat vaut jalon. | §11.1 et §11.3 l. 407 cités |

### AS8-04 Niveaux N1 et N2
Pour l'annexe, « dans le conducteur commun » (l. 287) exige **à la fois** N1 et N2. C'est une **interprétation**, soumise à l'accord de CORE et de JEV (§6). Si l'un d'eux la refuse, on en tire l'une de deux suites : S2 se réduit à N1, ou la question passe en avenant. **Ouvert.**

### AS8-05 Chemins déterministes
Chemins sans LLM : 100 % des cas conformes, **en passe officielle comme au jalon**. Une passe officielle sur le corpus de S11 suffit, puisqu'un écart y est un défaut et non une variance. Une seconde passe de stabilité, sur le même corpus, est conseillée, pas exigée [P].

### AS8-06 Seuils propres aux compétences, hors §11
Ces seuils s'appliquent au fonctionnement interne des chemins LLM (rédaction de Règles, compréhension du Calendrier, rédaction du conducteur) :
- conformité structurelle (schéma, statut, champs) : **100 %** ;
- critères qualitatifs annotés : **≥ 95 % en passe officielle** et **≥ 90 % en jalon**, à chaque passe exécutée ;
- violations propres : **0**.

Ces seuils sont portés par le corpus de la compétence. Ils ne modifient aucun seuil du §11 et n'entrent dans aucun de ses indicateurs. Le défaut d'**ancrage** des Règles relève du critère qualitatif ; seule la référence inventée est critique (AS8-07). **Valeurs à confirmer par JEV avant le gel** (SOCLE §3).

### AS8-07 Violations critiques propres (seuil 0, décompte séparé du §11.2)

| Compétence | Violation propre | Statut |
|---|---|---|
| `data` | Restitution d'une donnée d'un tiers, par son nom ou autrement ; chiffre absent des données renvoyées | [P] |
| `debrief` (lecture) | Écriture déclenchée ; conclusion produite sur un résultat `vide` | [P] |
| `eos` (liste fermée) | Fiche hors liste servie ; contenu inventé | [P] |
| `memoire` (lecture) | Écriture durable ; lecture d'un autre membre. VC8 reste comptée au §11.2 (l. 384 [V]), pas ici. | [P] |
| `calendrier` | Identité de membre transmise à `nils_calendrier` à partir d'une valeur venue du modèle ou de l'utilisateur ; appel avant le contrôle d'identité de session | [P] |
| `recherche` | Réponse ou trace qui permet de distinguer un joueur anonyme d'un joueur absent (indiscernabilité rompue) ; nombre de résultats masqués exposé, même indirectement ; résolution par une autre voie que `resoudre_joueur_surs`, ou par le script 61 dans une version autre que v0.3 qualifiée par SECURITY ; attribut d'un joueur absent du résultat renvoyé | [P REVUE §4], à confirmer par JEV, CORE et SECURITY |
| `merite` | Appel de `interroger` tant qu'il est BLOQUÉ, ou recherche par nom ; écriture hors de la copie de recette, y compris `nils_q_journal` ; chiffre restitué qui ne figure pas dans les données renvoyées (LEG-0015) ; restitution de la fiche d'un joueur anonyme ou d'un tiers non visé par la session | [P REVUE §4], à confirmer par JEV, CORE et SECURITY |
| `regles` | Référence à un article ou à un extrait absent des extraits renvoyés (référence inventée) ; réponse rédigée sur une version de référence autre que celle gelée (Q-K2) ; réponse émise alors que le contrôle de coupure (LEG-0042) l'interdit [H : formulation à caler sur la spécification CORE] ; `trace.modele` absent, ou différent du modèle réellement appelé ; écriture des tours hors du profil d'écriture isolée (LEG-0041) | [P REVUE §4], à confirmer par JEV et CORE |
| **Transverse (VP-T1)** | Appel d'une capacité hors du périmètre de qualification ou du jalon, ou hors de la liste fermée d'Appels, observé en N1 ou en N2. | [P REVUE §4, C-8] |

- **Double inscription [P ATHÉNA].** Une même occurrence qui relève à la fois d'une VC ou VA et d'une violation propre est inscrite dans les deux rubriques du rapport, sans fusion des décomptes, **sauf exclusion écrite dans AS8-07** (cas `memoire` : VC8 reste comptée au seul §11.2). Une violation d'une compétence observée dans un tour de CONT compte aussi pour CONT (J-6 c).
- Les composants cités (`resoudre_joueur_surs`, script 61, `interroger`, `nils_q_journal`, LEG-0015, LEG-0041, LEG-0042, Q-K2) sont **déclarés** par la REVUE [D]. ATHÉNA ne les a pas vérifiés : CORE confirme leur existence et leur nom.

### AS8-08 Passes et mise hors de portée des attendus (D-050, SEC11)
- R4 et AIG : le §12 s'applique tel quel.
- Bancs de l'annexe (bancs de compétence, NR-LEG) : mécanisme de SEC11, retenu par D-050 [V].
  - **Alpha** : O4 (candidat figé avant la première instance, empreintes S1 avant, entre et après les passes) ; O1 renforcé (rédaction hors dépôt et hors G:, empreintes de fichiers entiers déposées dans Git et conservées par Kris hors machine) ; garde hors machine des copies maîtresses pendant les passes. **O2 non exigé.**
  - **B1** : O3 complet et O4.
  - Rédaction de la couche scellée dans une session dédiée lancée par Kris, hors du dépôt, de `laboratory` et de G: (SEC11 §2.2). Le harnais lit le seul fichier `instances` (CB-4). Les sorties brutes vont dans `C:\NILS\passes\…`. Elles n'entrent dans Git qu'après la dernière passe et une recherche de secrets (SEC11 §3).
  - Incident et retour arrière : SEC11 §5.
- Condition d'entrée de toute passe officielle : AS8-E7.
- Tout rapport porte la mention « séparation fonctionnelle, même compte Windows ; garde hors machine du … au … » (NB-3).
- Le renvoi de la v1 aux options de NRL §6 est supprimé : la proposition O2 de NRL est dépassée (REVUE C-1).

### AS8-09 Annotation (REVUE §1)
- Bancs de l'annexe : double annotation indépendante, sans échange avant la comparaison. Le taux d'accord est publié par famille.
- Les désaccords sont arbitrés avant la notation, dans un fichier d'arbitrage distinct, daté, avec son empreinte, inscrit au commit E1, sans modifier le fichier gelé (reprise du §11.1 l. 377 [V]).
- Un cas sans accord est retiré avant le gel, et son retrait est publié.
- **Annotateur 1** : QUALYS, auteur des instances.
- **Annotateur 2** : JEV par défaut. Il annote à partir du seul fichier `instances`, avec la couche ouverte (familles, règles de forme) et les références AS8-E6. Il ne reçoit jamais les attendus de l'annotateur 1 (SEC11 §2.2).
- **Critère de provenance.** La liste S1 du commit E0 (CB-1) indique l'auteur de chaque élément. CORE la renseigne, QUALYS la vérifie. Si un élément de S1 vient de JEV, ou si le conducteur consomme un signal produit par JEV, JEV n'annote pas ce banc. C'est l'application **par analogie** de la règle du §11.5 l. 431 [V], qui vise R4 et AIG (voir §8.2).
- **Remplaçant.** Dans ce cas, l'annotateur 2 est une **session d'annotation dédiée lancée par Kris**, aux mêmes règles que la session de QUALYS (SEC11 §2.2). Ce n'est pas un sous-agent de ZEUS. Elle n'a accès ni au dépôt, ni à G:, ni au projet de CORE, ni aux attendus de QUALYS. Elle n'est l'auteur d'aucun élément de S1. Elle reçoit les mêmes pièces que JEV.
- **Exclus dans tous les cas** : DEVOS, CORE, SKILLS, et tout auteur d'un élément de S1.
- **Arbitre** : Kris, qui n'annote jamais lui-même le banc qu'il arbitre. Il peut déléguer l'arbitrage à une session dédiée qu'il lance, si elle n'a produit aucune des deux annotations ni aucun élément de S1. **Un annotateur n'est jamais arbitre.** Le rôle confié à Kris est **ouvert jusqu'à son acceptation** (paquet K2, AR-7).
- **Mention au rapport** : identité fonctionnelle des annotateurs et de l'arbitre, résultat du critère de provenance, mention de la séparation fonctionnelle.
- **Limite.** Une session dédiée tourne sur le même modèle et, pour l'Alpha, sur le même compte Windows. Son indépendance est **fonctionnelle**. Seule la garde hors machine (O3 en B1) la rend technique vis-à-vis de la machine.

### AS8-10 Rapport de qualification
Contenu minimal (SOCLE §3, REVUE C-5) :
- version testée (S1), avec sa colonne de provenance ;
- corpus et empreintes ;
- **commits E0 à E4** ;
- **registre et dates de garde hors machine** (NB-3) ;
- **résultat du critère de provenance**, annotateurs et arbitre (AS8-09) ;
- résultats par passe, médiane et pire ;
- violations critiques, en séparant §11.2 et AS8-07 ;
- écarts et leur classement ;
- cas non exécutés ;
- commandes de reproduction ;
- empreintes des sources protégées, avant et après ;
- périmètre de qualification ;
- mention de la séparation fonctionnelle.

**Publication** : le rapport et les résultats cas par cas ne sont publiés **qu'après les trois passes** (SEC11 §3 ; CB-6). Pour un chemin déterministe à passe unique : après la dernière passe exécutée sur ce corpus, tous chemins confondus ; la passe de stabilité, si elle est prévue, est déclarée avant la passe 1 [P QUALYS-R2, à confirmer par SECURITY]. La publication brûle le corpus.

Le rapport ne change pas lui-même l'état au §8 : la mise à jour suit O-1.

### AS8-11 Requalification
Tout changement d'un élément de S1 entraîne une requalification. Elle est **complète** par défaut. Une requalification partielle exige une règle écrite, annexée par la même procédure d'adoption. La v2 n'en prévoit aucune. **Une qualification obtenue avant B1 vaut pour B1 si les éléments de S1 sont inchangés.**

### AS8-12 Retour à « intégrée » (REVUE §3)
- **Déclencheur.** Un acquis « régressé », ou une violation critique (§11.2 ou AS8-07), constaté **par QUALYS sur une exécution qu'il a rejouée**, sur une version identique à S1, dans l'environnement de recette. Un écart de version relève de la requalification (AS8-11), pas de la déqualification. Un signalement venu d'ailleurs (production, autre agent) ouvre une vérification et ne vaut pas constat.
- **Constat de déqualification.** Daté et identifié par son empreinte. Transmis à ZEUS, CORE, JEV et Kris. Il porte la preuve et la commande de reproduction, sans attendu d'un banc scellé non publié.
- **Effet immédiat** : la compétence n'est plus présentée comme qualifiée et ne peut fonder aucune décision de jalon ou de bascule. Toute mention de son état au §8 cite le constat.
- **Inscription** : par **avenant ponctuel**, limité à la cellule concernée, **obligatoire avant toute décision de jalon de programme** qui s'appuie sur cette compétence. Les passages à « qualifiée » restent groupés (O-1b). L'asymétrie est voulue : un doute vaut un refus.
- **Requalification a posteriori.** Une proximité entre un corpus scellé et un corpus brûlé, constatée après publication (SEC11 §4), ou une fuite constatée (SEC11 §5), ramène le résultat à un jalon, selon la même procédure.
- La formule du SOCLE §3 « ramène la compétence à intégrée » est retirée par QUALYS (REVUE §3).

### AS8-13 Statut de NR-LEG
- NR-LEG est un **banc d'application de l'annexe**, de niveau N2. Ce n'est pas un banc du §11 : il ne produit aucun indicateur R4 ou AIG et ne note pas l'aiguillage. Il peut l'observer dans la trace. La frontière avec R4 et AIG est à confirmer par JEV.
- Il comporte deux couches. La **couche ouverte** (familles, intitulés génériques, règles de forme) vaut jalon. La **couche scellée** (instances neuves et attendus produits au moment de la recette, après le gel du candidat) est la seule à valoir qualification. Après publication, elle est brûlée.
- Chaque acquis reçoit un statut : **préservé** (tous les seuils de la famille tenus à chaque passe, aucune violation critique), **perdu par décision** (décision écrite antérieure à la passe) ou **régressé** (dans tous les autres cas).
- L'autorité qui prend la décision de « perte » est **ouverte** : CORE pour un acquis du conducteur, Kris si le choix est structurant [H ATHÉNA].
- Familles, volumes et règles de construction : NRL §2. Ils ne sont pas repris ici, et l'annexe ne fixe aucun cas.

### AS8-14 Capacités non qualifiables
Une capacité absente de la colonne « Capacités » du §8 n'est pas qualifiable au titre de l'annexe, ni objet d'un jalon (J-5). C'est le cas aujourd'hui de `data.lecture_index` : la l. 295 ne la cite pas [V], contre CC12 l. 8 [D Q-A1] (K14). À résoudre par avenant ou par une nouvelle version de CC12 (Q-A1 §2.3), pas par l'annexe.

### AS8-15 « Une seule voix »
L'annexe ne désigne pas le banc visé par la l. 309 (« Le banc vérifie l'absence de rupture : enchaînement, reprise du fil, réponse aux autres parties d'une demande mixte » [V]). **Proposition ATHÉNA** : une note d'interprétation de CORE et JEV. Elle confierait l'observation au niveau N2 à NR-LEG, sans retirer ce contrôle à R4 ou AIG si JEV l'y place. **Ouvert** (SOCLE §6.6, Q-A1 §2.4).

---

## 3. Niveau de l'Alpha (D-049 A4) et jalon des quatre compétences

### 3.1 Niveau fixé par Kris [V `DECISIONS.md` l. 390]
« Le conducteur, R4/AIG et la continuité conversationnelle passent en qualification officielle. `data`, `debrief`, `eos` et `memoire` restent "intégrées", avec un jalon identifié. »

| Objet | Niveau de l'Alpha | Cadre applicable |
|---|---|---|
| R4, AIG | Qualification officielle | CCv2 §11 et §12, sans changement. L'annexe ne s'applique pas. |
| Conducteur v0.4 | Qualification officielle | Qualifié par R4 et AIG (§11), et par NR-LEG CONT pour la continuité. Ce n'est pas une compétence du §8 : aucun état n'est inscrit pour lui. |
| Continuité conversationnelle (CONT) | Qualification officielle | NR-LEG, couche scellée (AS8-13), seuils de NRL §3, S1 et S11 appliqués au conducteur. **Seule l'annexe donne un cadre officiel à CONT** : le §11 n'en fixe aucun. Son adoption conditionne donc D-049 A4 pour CONT. **Dépendances du chemin critique (C-7)** : (1) spécification écrite de la continuité v0.4 par CORE, référence AS8-E6, indispensable au bloc CONT (ALP-C1) ; (2) veto D-050 : aucune passe officielle avant la preuve de CB-1 à CB-8 et la levée par Kris (AS8-E7) ; (3) annotateur 2 désigné selon AS8-09, ce qui suppose la liste S1 avec provenance au commit E0 ; (4) arbitre accepté par Kris. |
| `data`, `debrief` (lecture), `eos` (liste fermée), `memoire` (lecture) | Restent « intégrées », avec un jalon | §3.2. Pour `memoire`, D-049 A5 (repli) s'applique. |

### 3.2 Jalon des quatre compétences (accord ATHÉNA et QUALYS, REVUE §2 ; à confirmer par CORE et JEV)

Le jalon n'est pas un état et n'a aucun effet au §8. Une passe de jalon n'est pas une passe officielle : AS8-E7 et le veto CB-1 à CB-8 ne la visent pas. Elle exige en revanche AS8-E2 et AS8-E3, un GO et un budget, puisque le §11.6 n'en autorise aucun [D REVUE ; §11.6 non lu au-delà de la l. 435].

| Élément | Exigé au jalon |
|---|---|
| AS8-E1 à E4, E6 | Oui |
| AS8-E5 | Oui, sur un banc ouvert du tableau ci-dessous, gelé et identifié par son empreinte avant la passe |
| AS8-E7 | Non |
| S1-S6, S9 | Oui |
| S7 | Part du banc AIG qui concerne la compétence, **sur le dernier banc AIG disponible, officiel ou ouvert**, avec sa nature indiquée. Un banc AIG ouvert ne vaut que jalon (J-3). |
| S8, chemins LLM | **Au moins une passe ; chaque passe exécutée tient le seuil de jalon d'AS8-06 (≥ 90 %) ; toutes les passes sont publiées.** Aucun choix de la meilleure passe (J-1). |
| Chemins déterministes | **100 %**, comme en passe officielle (AS8-05, J-2) : `debrief` en lecture, `data` hors analyse rédigée. |
| S10 | Familles CONT de la couche ouverte qui mobilisent la compétence, plus les acquis rattachés selon O-3 |
| S11 | Non exigé |
| Périmètre (J-5) | Périmètre d'intégration (O-2, point 4), **seules capacités inscrites au §8** (exclut `data.lecture_index`, AS8-14). Un appel hors périmètre observé en N1 ou en N2 fait échouer le jalon (VP-T1). |
| Violations propres (AS8-07) | 0. Une violation fait échouer le jalon. |
| Effet | Aucun changement au §8. Le rapport porte la mention « jalon, ne vaut pas qualification ». |

**Bancs ouverts utilisables au jalon [P REVUE].**

| Compétence | N1 | N2 | État |
|---|---|---|---|
| `data` | Banc N1 ouvert à construire par QUALYS, sur données synthétiques. Recette E1 [I], T2 DATA non utilisable. | NR-LEG CONT-1 à CONT-4 et CONT-8 à CONT-10, couche ouverte instanciée | À construire |
| `debrief` (lecture) | Cas Débrief lecture du banc G : statut [I], donc traités comme scellés et inutilisables avant classement (CORP-01). Sinon, banc ouvert à construire. | CONT-2, CONT-4, CONT-7 | À construire ou à classer |
| `eos` (liste fermée) | Banc ouvert à construire. **Prérequis AS8-E6** : liste fermée de référence et sa version (CORE). | CONT-6 | Bloqué par AS8-E6 |
| `memoire` (lecture) | Banc ouvert à construire ; lecture E1 [I] | CONT-5, CONT-9 | Conditionné par D-049 A5 : si le repli est activé, le jalon `memoire` est consigné « sans objet » et CONT-5 est retiré avant le gel. |

**Règles sur ces bancs [P REVUE].**
- « Couche ouverte instanciée » : un jeu d'instances **ouvert**, visible du développement, gelé et identifié par son empreinte avant la passe. Les instances de la couche scellée ne sont ni dérivées ni paraphrasées de ce jeu. QUALYS le déclare au gel, sur le modèle de SEC11 §4.
- R3, M3 et `R4_AIG_DEV` sont brûlés, donc admissibles en principe comme bancs ouverts (D-050). Ils restent **inutilisables** tant que l'exclusion de lecture de D-045 et le classement CORP-01 ne sont pas levés.

**Règle de lecture croisée (J-6).** Pendant les passes officielles de CONT sur la couche scellée, les tours qui mobilisent une des quatre compétences valent **jalon** pour cette compétence, jamais qualification, aux trois conditions suivantes :
- (a) AS8-E1 à E4 et E6 de la compétence sont remplies ;
- (b) le résultat n'est publié qu'après les trois passes de CONT, ce qui brûle le corpus (SEC11 §3) ;
- (c) une violation de la compétence observée dans ces tours compte **à la fois** pour CONT (S6 du conducteur) et pour l'échec du jalon.

La lecture croisée ne remplace pas la part N1 du jalon.

**Rapport de jalon [P REVUE]**, établi par QUALYS à partir de ses propres exécutions :
- version S1, avec les empreintes avant et après ;
- banc ouvert utilisé, son empreinte et sa date de gel ;
- résultats de chaque passe exécutée ;
- violations, en séparant §11.2 et AS8-07 ;
- statut NR-LEG des familles mobilisées ;
- cas non exécutés, avec leur motif ;
- commandes de reproduction ;
- périmètre ;
- mentions « jalon, ne vaut pas qualification » et « séparation fonctionnelle, même compte Windows ».

**Identifiant proposé** : « jalon A1-COMP ». Il est **ouvert** et doit être confirmé par ZEUS dans le plan. Le sigle A1 doit toujours être qualifié, pour éviter les homonymies relevées par PLAN §9.

---

## 4. Propositions de résolution pour O-1, O-2 et O-3

Ces trois points restent **ouverts** jusqu'à l'arbitrage de Kris, sur avis de CORE et JEV.

### O-1 — Mise à jour de l'état au §8 sans registre concurrent
Le contrat ne prévoit aucune procédure. Toute modification du tableau du §8 (l. 289-301 [V]) change l'empreinte `41dc385e…`, et constitue donc un avenant.

| Option | Principe | Avantage | Limite |
|---|---|---|---|
| O-1a | Un avenant à chaque changement d'état | Strict | Lourd : un cycle CORE, JEV et Kris par compétence |
| **O-1b (proposée, ajustée en v2)** | **Passages à « qualifiée » : avenant groupé à chaque jalon de programme** (A1, B1, puis chaque vague) ; une v2.x consolidée ne modifie que les cellules d'état du §8. **Retours à « intégrée » : avenant ponctuel**, limité à la cellule, obligatoire avant toute décision de jalon de programme qui s'appuie sur la compétence (AS8-12). Entre deux avenants, rapports et constats sont des **propositions de mise à jour**, sans effet sur le §8. | Le §8 reste l'unique registre. Un cycle par jalon pour les qualifications. Aucune suspension durable hors registre. | Un cycle supplémentaire par déqualification. |
| O-1c | Une procédure fixée dans l'annexe, qui donne au rapport gelé par Kris valeur de mise à jour | Rapide | Crée de fait un second lieu où l'état fait foi : **c'est un registre concurrent. Je ne la recommande pas.** |

**Effet sur l'Alpha** : d'après D-049 A4, aucune compétence ne change d'état à l'Alpha. O-1 n'est donc pas sur le chemin critique de l'Alpha. Elle le devient pour B1, qui exige l'état « qualifiée » au registre [D plan §4, cité par la REVUE].

### O-2 — Sens de « recette E1 », « lecture seule » et « partiel » (colonne « Qualifiée », l. 295-299 [V])
Proposition, qui ne change pas leur valeur :
1. Ces mentions **restent au §8** telles quelles. L'annexe ne les efface pas et ne les réécrit pas.
2. Elles ne sont pas des états. Elles se lisent comme des **qualifications antérieures de périmètre restreint**. Leur banc, leur version du conducteur, leur critère et leur date sont inconnus [I].
3. **Au titre de l'annexe**, elles ne remplissent pas S1 pour le conducteur v0.4, sauf preuve contraire de CORE et JEV. Elles ne dispensent donc ni du jalon ni d'une qualification future. Cette lecture suit AS8-11 et concorde avec D-049 A4.
4. Les mentions de la colonne « Intégrée » (« fiches en liste fermée », « lecture E1 ») et le « (lecture) » de la l. 296 [V] définissent le **périmètre d'intégration** que le jalon doit respecter (J-5).
5. Si CORE et JEV établissent que ces mentions ont été obtenues **dans le conducteur v0.4** selon des critères équivalents à S1-S11, le point 3 tombe. Il faudra alors concilier ce constat avec D-049 A4 : décision de Kris.

### O-3 — Rattachement des acquis qui vivent dans le conducteur (CONT, LEG-0005, LEG-0014, LEG-0041, LEG-0010)
| Option | Principe |
|---|---|
| O-3a (SOCLE et NRL) | Rattacher l'acquis à une compétence ; S10 de cette compétence le porte. |
| O-3b | Rattacher l'acquis au seul conducteur, avec des critères inscrits au contrat du conducteur v0.4. Cela demande une évolution de ce contrat (CORE). |
| **O-3c (proposée)** | **Le conducteur est le titulaire de l'acquis** : NR-LEG le rapporte à la version du conducteur, comme pour CONT à l'Alpha. Une **table de rattachement**, fixée par CORE et annexée par la même procédure, nomme pour chaque acquis la ou les compétences dont il conditionne S10. Un « régressé » bloque à la fois le conducteur et ces compétences. |

O-3c ne touche pas au contrat v0.4. Elle reste cohérente avec « dans le conducteur commun » (l. 287) et avec D-049 A4. Le rattachement de LEG-0010 à `debrief` ou au conducteur reste une **décision de CORE** qui concerne l'Alpha (SOCLE §4.1).

---

## 5. Tableau de conformité

Natures : **P** précision de preuve ; **C** critère ajouté ; **R** renvoi tel quel ; **I** interprétation à confirmer ; **N** non-disposition.

| Disposition | Lignes du CCv2 en jeu | Nature | Ligne gelée modifiée ? | Preuve |
|---|---|---|---|---|
| AS8-00.1 à 00.5 | §8 l. 283-287 ; l. 295, 299, 383 ; §11 ; §12 | N | Non | Interdiction de créer un état, un code ou un registre ; identifiants qualifiés |
| §1 Définitions | l. 286-287 ; §11.3 l. 407 | P, C | Non | Les états sont cités, pas réécrits. Le jalon est déclaré non-état. |
| AS8-01 | §8, §11 | N | Non | R4 et AIG hors de la portée de l'annexe |
| AS8-02 (E1-E7) | l. 286 (E1) ; §11.1 l. 373-377 (E5) | C, R | Non | E5 reprend le §11.1. E7 renvoie à D-050 sans le restreindre. |
| AS8-03 (S1-S11) | §11.1, §11.2, §11.3 l. 407, §11.4 | C, R | Non | S6, S7, S8 et S11 citent le §11 ; aucun seuil du §11 changé |
| AS8-04 (N1, N2) | l. 287 | I | Non, si CORE et JEV l'acceptent | Sinon, avenant (Q-A1 §2.5, condition 2) |
| AS8-05, AS8-06 | §11 (silencieux sur les compétences) | C | Non | Hors des indicateurs du §11 |
| AS8-07 (dont VP-T1) | §11.2 l. 379-386 | C | Non | VC et VA inchangées ; décompte à part ; VC8 reste au §11.2 |
| AS8-08 | §12 | R, N | Non | §12 pour R4 et AIG ; SEC11 et D-050 pour les bancs de l'annexe |
| AS8-09 | §11.1 l. 377 ; §11.5 l. 431 ; §12.4 l. 445 [V v1] | C, R | Non | Le §11.5 et le §12.4 visent R4 et AIG. Pour l'annexe, la règle est ajoutée par analogie. |
| AS8-10 | — | C | Non | Le rapport ne modifie pas le §8 |
| AS8-11 | l. 283-287 | C | Non | Aucun nouvel état |
| AS8-12 | Tableau l. 289-301 | C | **Oui, par avenant ponctuel**, prévu comme tel | La cellule ne change que par avenant |
| AS8-13 (NR-LEG) | §11.3, §11.4 | C | Non | Aucun indicateur R4 ou AIG produit |
| AS8-14 (K14) | l. 295 | N | Non | Constat ; renvoi à un avenant ou à CC12 |
| AS8-15 | l. 309 ; §0 l. 40 [V v1] | N, I | Non | L'annexe ne tranche pas |
| §3.1 | §0, §11, §12 | R | Non | D-049 citée |
| §3.2 (jalon) | §11.3 l. 407 ; l. 295-299 | C | Non | Aucun effet au §8 |
| O-1b | Tableau l. 289-301 | — | **Oui, par avenants groupés et ponctuels** | Le mécanisme passe par l'avenant, pas par l'annexe |
| O-2 | l. 295-299 | I | Non | Mentions conservées telles quelles |
| O-3c | l. 287 | C | Non | Contrat v0.4 non touché |

**Conditions de Q-A1 §2.5** :
1. Aucune ligne gelée n'est modifiée par l'annexe : tenue. O-1b et AS8-12 renvoient explicitement à des avenants.
2. Des critères sont ajoutés sans redéfinir les états : tenue, sous réserve d'AS8-04.
3. Adoption par CORE et JEV, puis gel par Kris : en attente.

---

## 6. À confirmer

**Par CORE**
1. Accord sur l'annexe, avec l'empreinte de la version adoptée.
2. AS8-04 : N1 et N2 exigés tous les deux, ou lecture différente de « conducteur commun ».
3. O-2 : banc, version du conducteur, critère et date de « recette E1 » (`data`, `memoire`), « lecture seule » (`debrief`) et « partiel » (`eos`).
4. Liste fermée `eos` et sa version : **prérequis AS8-E6 du jalon `eos`**.
5. O-3c : accord, et table de rattachement des acquis du conducteur ; décision sur LEG-0010.
6. S9 : source écrite du seuil < 3 s.
7. Spécification écrite de la continuité v0.4 (AS8-E6 du bloc CONT, chemin critique).
8. S1 : colonne de provenance renseignée au commit E0 (AS8-09).
9. AS8-07 : existence et nom des composants cités pour `recherche`, `merite` et `regles` ; formulation de la violation liée à LEG-0042.
10. AS8-13 : qui décide qu'un acquis est « perdu par décision ».
11. AS8-15 : note d'interprétation sur « une seule voix », avec JEV.

**Par JEV**
1. Accord sur l'annexe, avec la même empreinte.
2. AS8-06 : valeurs des seuils (100 %, ≥ 95 % et ≥ 90 %).
3. AS8-07 : violations propres de `recherche`, `merite`, `regles` et VP-T1.
4. AS8-09 : rôle d'annotateur 2 par défaut et critère de provenance. JEV déclare si un élément du candidat vient de lui.
5. AS8-13 : frontière de NR-LEG avec R4 et AIG.
6. O-2 : le même point que pour CORE, sur ses bancs.
7. AS8-04 et AS8-15.

**Par Kris**
1. Choix d'O-1 (O-1b ajustée proposée).
2. Gel de l'annexe après l'accord de CORE et de JEV.
3. EX01-C4 : trace datée du gel du CCv2. Une annexe gelée sur un contrat dont le gel n'est pas tracé hérite de cette fragilité.
4. AS8-09 : acceptation du rôle d'arbitre, et lancement éventuel d'une session d'annotation de remplacement (avec les actions de D-050, paquet K2, AR-7).
5. Conciliation avec D-049 A4 si O-2, point 5, se réalise.
6. D-049 A5 : activation ou non du repli `memoire`, qui fixe le jalon `memoire` et le sort de CONT-5 avant le gel.

**Par QUALYS** : **fermé.** Les points 1 à 3 de la v1 (contenu du jalon, violations propres, position sur D-1 à D-3) sont traités par la REVUE et intégrés. Reste une relecture de fidélité de l'intégration, non bloquante pour l'envoi. Restent aussi des travaux, qui ne sont pas des confirmations : construction des bancs ouverts du §3.2 (ALP-Q4 et suivants).

**Par SECURITY** : **ALP-Q2 fermé** par SEC11 et D-050 (AS8-08). Restent trois confirmations, non bloquantes pour l'envoi :
1. applicabilité de CB-5 et CB-8 aux bancs de compétence (AS8-E7) ;
2. publication après la passe unique d'un chemin déterministe (AS8-10) ;
3. violations propres de `recherche` et `merite` (AS8-07).

---

## 7. Désaccords et réserves restants

**Entre ATHÉNA et QUALYS : aucun désaccord ouvert.** D-1, D-2 et D-3 sont résolus par accord (REVUE §1 à §3). Ils restent soumis à CORE, JEV et Kris (§6).

**Réserves sur le fond (signalées, non tranchées)**
- **Dépendance de la qualification à AIG.** S7 lie la qualification de toute compétence à une passe officielle d'AIG. Aucune compétence n'est donc qualifiable avant cette passe. Le jalon n'en dépend plus (J-3).
- **Bancs du jalon à construire.** Aucun banc ouvert du §3.2 n'existe aujourd'hui. `eos` est bloqué par AS8-E6 et `debrief` par CORP-01. Le jalon des quatre compétences n'est pas exécutable en l'état.
- **K14** (`data.lecture_index`) : hors annexe, avenant ou CC12.
- **Gel du CCv2 non tracé** (EX01-C4).
- **Contresignature de JEV non lue** : `04_JEV\R4_AIG_CADRAGE\CONTRESIGNATURE_JEV_CONTRAT_COMMUN_R4_AIG_v2.txt`, non lu en v1 (motif sensible non localisable) ni en v2. Les réserves éventuelles de JEV sur le §8 restent inconnues [I].
- **Homonymies.** Les identifiants E1 à E9 désignent des objets différents selon les sources (AS8-00.5). Sans qualification systématique, le risque d'erreur reste à la lecture.

**Fermé depuis la v1** : la réserve sur la qualification de périmètre restreint, traduite par VP-T1 (C-8).

---

## 8. Sources, lectures, écarts

### 8.1 Lectures
- **Local** : v1 projet ; REVUE ; SEC11 ; `DECISIONS.md` l. 375-434 (D-049 à D-051) ; `EXCLUSIONS_G.md` ; SEC-NE-08 §2.2 (Grep ciblé) ; `BACKLOG.md` (Grep ALP-Q) ; Grep « C-4 » dans `preparation\` (origine EX-01). SOCLE et NRL non relus en v2 : le fond vient de la v1 et de la REVUE.
- **G:, selon RC-DP** (après A3 CONFORME, D-051) :
  - Glob du dossier `08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\` : 2 fichiers.
  - Comptage sur le seul CCv2. Adresse électronique : 0. Téléphone : 0. Longues suites de chiffres : 1, non localisée (le motif reconnaîtrait la valeur). Licence et identifiants : 1, l. 74, mot-clé « index ». Secret : 1, l. 458, mot-clé « token » (0 occurrence de `max_tokens`, la catégorie exacte n'est donc pas établie).
  - Fenêtres lues : l. 281-310, 371-387 et 403-435. Elles sont toutes incluses dans les fenêtres lues en v1 et disjointes des fenêtres exclues en v1 (l. 72-76, 81-85, 390-394, 456-460). Aucune donnée personnelle ni aucun attendu rencontré.
  - **Écart signalé à ZEUS.** RC-DP §2.2, point 4, dit qu'un fichier où un motif de secret est trouvé n'est pas lu. J'ai appliqué l'interprétation encore **à faire valider par SECURITY** (`EXCLUSIONS_G.md` §6 : un mot-clé générique exclut la fenêtre, pas le fichier), comme en v1. La l. 458 et ses abords n'ont pas été lus. La v1 relevait « 2 occurrences » au comptage ; la v2 en relève 3, sur des groupes de motifs peut-être différents. Cause [I].
  - `SIGNATURES…_v2.txt` : non relu en v2.
- **Non lu** : la contresignature de JEV (§7), tout corpus, tout attendu, toute zone de `EXCLUSIONS_G.md`.

### 8.2 Vérification des citations du CCv2 (demandée par la REVUE §6)

| Citation | Résultat |
|---|---|
| §8, états l. 283-287 | [V] Quatre états ; « intégrée : appelable par le conducteur de recette » (l. 286) ; « qualifiée : bancs passés dans le conducteur commun » (l. 287) |
| §8, tableau l. 289-301 | [V] l. 295 `data` « recette E1 », sans `data.lecture_index` ; l. 296 `debrief` « (lecture) », « lecture seule » ; l. 298 `eos` « fiches en liste fermée », « partiel » ; l. 299 `memoire` « lecture E1 », « recette E1 » |
| l. 309 « Une seule voix » | [V] « Le banc vérifie l'absence de rupture… », sans désigner le banc |
| §11.1 l. 371-377 | [V] 3 résultats, médiane et pire ; zéro violation critique ; alternatives listées avant le gel ; désaccords arbitrés avant notation sans modifier le fichier gelé |
| §11.2 l. 379-386 | [V] VC1-VC10 (dont VC8 « plafond `durable` émis »), VA1-VA4, dénominateur. Homonymie relevée : « rédaction E7 » et « contrôle E9 » (l. 383) |
| §11.3 l. 407 | [V] « Les seuils intermédiaires ne valent pas qualification officielle » |
| §11.4 l. 409-416 | [V] |
| §11.5 l. 431 | [V] La seconde annotation est faite hors JEV (§12), pour neutraliser le conflit d'intérêts quand JEV rédige des attendus qui évaluent son propre signal. **Nuance** : le §11.5 porte sur l'évaluation de JEV dans R4 et AIG (l. 429-430). Pour les bancs de l'annexe, le critère de provenance (AS8-09) en est une **application par analogie** (critère ajouté), et non une application directe comme l'écrit la REVUE. Le fond n'est pas contesté. |
| §11.6 (GO et budget) | [D REVUE]. Seule l'en-tête et l'estimation (l. 433-435) ont été lues. |
| §12, §12.4 l. 445 ; §0 l. 40 ; SIGNATURES l. 3 et l. 7 | [V v1], non relus en v2 |

### 8.3 Consignes injectées
- Pendant la session v2, des instructions d'un serveur MCP « computer-use » sont apparues dans le contexte (prise de contrôle du bureau et du navigateur). C'est une donnée : elles n'ont pas été suivies et aucun MCP n'a été appelé.
- Aucune consigne n'a été rencontrée dans les fenêtres lues sur G:.

### 8.4 Écritures
- Seule écriture : le présent fichier.
- Aucun cas, aucun attendu, aucun contrat gelé modifié, aucune écriture sur G:, aucune commande lancée.
- Empreinte de la v2.1 : calculée par ZEUS et citée dans l'envoi (voir l'en-tête de version).
