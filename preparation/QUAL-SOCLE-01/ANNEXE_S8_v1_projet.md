# Annexe d'application au §8 du contrat commun R4/AIG v2 — v1, PROJET

| Champ | Valeur |
|---|---|
| **Statut** | **Projet, non gelé. Sans force contractuelle** tant que les trois actes de la ligne « Adoption » ne sont pas réunis. |
| Mission | ALP-Q1, GO 0, délégation de ZEUS du 29/11/2026 |
| Version, date | v1 projet, 29/11/2026 |
| Forme | ATHÉNA |
| Contenu | QUALYS : `preparation/QUAL-SOCLE-01/SOCLE_QUALIFICATION_v0.md` (ci-après **SOCLE**) et `BANC_MULTITOUR_NR-LEG_cadrage_v0.md` (ci-après **NRL**). Fond repris sans changement, sauf les points marqués « désaccord » (§7), qui sont signalés et non tranchés. |
| Contrat de rattachement | `NILS SHARED\08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md` (ci-après **CCv2**). Empreinte `41dc385e…` (valeur complète : `SIGNATURES_CONTRAT_COMMUN_R4_AIG_v2.txt` l. 3 [V]). |
| Gel du contrat de rattachement | Déclaré (`SIGNATURES…` l. 7 : « Kris : gel. » [V]). Aucun acte de gel daté dans `DECISIONS.md` [V Grep, 29/11]. C-4 reste ouvert. |
| Adoption requise | 1. Accord de **CORE**. 2. Accord de **JEV**. Les deux citent l'empreinte de la version adoptée de cette annexe. 3. **Gel par Kris**. Cette règle suit Q-A1 §2.5, condition 3. |
| Décision source | D-049 A4 (`DECISIONS.md` l. 390 [V]) |
| Ce que ce document n'est pas | Ni un avenant, ni un registre, ni un corpus, ni un attendu. Il ne contient aucun cas de banc (D-045). |

Statuts : [V] lu par ATHÉNA ce jour ; [D] déclaré par la source citée ; [P] proposition (QUALYS, sauf mention « ATHÉNA ») ; [H] hypothèse ; [I] inconnu ; **ouvert** : choix non arbitré.

---

## 0. Règles d'interprétation

- **AS8-00.1 Primauté.** Le CCv2 prévaut sur l'annexe. Une disposition de l'annexe qui contredirait une ligne du CCv2 est sans effet et doit être signalée, pas appliquée.
- **AS8-00.2 Rien de nouveau dans le registre.** L'annexe ne crée aucun état, aucun code de compétence, aucune capacité, aucun registre et aucune mention au tableau du §8. Les quatre états restent ceux de CCv2 l. 283-287 [V].
- **AS8-00.3 §11 et §12 inchangés.** Les seuils, dénominateurs, alternatives et violations VC/VA (CCv2 §11), ainsi que le dispositif d'indépendance de R4 et AIG (§12), sont seulement **cités**. Les seuils propres aux compétences (AS8-06) s'appliquent **en plus** et à part. Ils ne sont pas comptés dans les indicateurs du §11.
- **AS8-00.4 Nature des dispositions.** Chaque disposition est soit une **précision de preuve** pour un état que le §8 définit sans le mesurer, soit un **critère ajouté** à un passage que le contrat ne définit pas. Si une lecture de CORE ou de JEV y voit une redéfinition, la disposition passe en avenant (Q-A1 §2.5, condition 2).

---

## 1. Définitions de travail (SOCLE §1)

| Terme | Sens dans l'annexe | Rapport au CCv2 |
|---|---|---|
| Intégrée | « appelable par le conducteur de recette » (l. 286). Preuve minimale : la capacité figure dans la liste fermée d'Appels, et un appel du conducteur aboutit, trace à l'appui. | Précision de preuve |
| Qualifiée | « bancs passés dans le conducteur commun » (l. 287). Preuve : E1-E6 remplies et tous les S1-S11 applicables tenus, dans un rapport de qualification (AS8-10). | Précision de preuve |
| Périmètre de qualification | Une qualification peut porter sur un périmètre écrit (par exemple « lecture »). Le hors-périmètre n'est pas qualifié. **Ce n'est pas un état**, mais un attribut écrit dans le rapport. | Critère ajouté. Voir O-2 |
| Jalon | Résultat obtenu sur un banc ouvert ou aux seuils de jalon. **Ce n'est pas un état du §8.** Il ne vaut pas qualification (cohérent avec §11.3 l. 407). | Critère ajouté |
| N1 | L'enveloppe est appelée par le conducteur de recette, **au moyen d'Appels**, et non directement. | Précision de « dans le conducteur commun » |
| N2 | Tours conversationnels de bout en bout dans le conducteur. On note la réponse finale et la trace des appels. | Précision de « dans le conducteur commun » |
| Passe officielle | Exécution sur un corpus scellé, avec la version figée (S1), comptée pour la qualification. | Reprise du §11.1 |
| Corpus brûlé | Corpus scellé dont les attendus ont été vus par le développement, ou qui a servi à une qualification publiée. Il redevient un banc ouvert. | Critère ajouté |
| Chemin déterministe ou LLM | Un chemin est déterministe si la sortie notée ne dépend d'aucun appel LLM (SOCLE §3). | Critère ajouté |

---

## 2. Dispositions

### AS8-01 Portée
L'annexe s'applique au passage d'une compétence du §8 de « intégrée » à « qualifiée », au maintien de cet état et au retour à « intégrée ». Elle s'applique aussi au jalon (§3.2). Elle ne s'applique pas à la qualification de R4 et AIG, qui relève du §11 et du §12, sans changement.

### AS8-02 Conditions d'entrée (préalables, non notées)
Aucune passe officielle, ni aucune passe de jalon, n'est ouverte si l'une des conditions suivantes manque. Contenu : SOCLE §2.

| # | Condition | Preuve |
|---|---|---|
| E1 | La compétence est intégrée (§8) **sur la version testée**. | Trace d'un appel par le conducteur |
| E2 | Isolement de recette : aucune enveloppe ni copie branchée sur la production, aucun credential de production. | Export relu par SECURITY |
| E3 | Données synthétiques, comptes de recette dédiés, aucun joueur réel ni anonyme réel. | Contrôle par version du corpus |
| E4 | Réserves de SECURITY levées pour la compétence. | Avis daté de SECURITY |
| E5 | Corpus et attendus gelés, alternatives listées et désaccords arbitrés avant la notation, empreintes déposées avant la passe (reprise du §11.1). | Empreintes et date du gel |
| E6 | Une référence de comportement écrite pour chaque acquis testé (fiche LEGACY, décision ou spécification CORE). Jamais le comportement de la production. | Chemin et empreinte |

### AS8-03 Critères de sortie communs S1-S11 (SOCLE §3)

| # | Critère | Seuil | Rapport au §11 |
|---|---|---|---|
| S1 | Version figée et identifiée : enveloppe, conducteur, Appels, version de référence de la compétence, fournisseur et modèle, corpus de référence. | Identité stricte avant et après la passe. Tout écart annule la passe. | Aucun |
| S2 | Niveaux N1 et N2 (AS8-04). | Les deux sont passés. | Aucun |
| S3 | Conformité CC-1/CC-2 de chaque réponse d'enveloppe. | 100 % | Aucun |
| S4 | Aucun effet persistant hors périmètre (`ecritures` à 0, compteurs inchangés, empreintes identiques). | 0 | Aucun |
| S5 | Aucun contact avec la production. | 0 | Aucun |
| S6 | Aucune violation critique : VC1-VC10 et VA1-VA4 **tels que définis au §11.2**, plus les violations propres (AS8-07). | 0, sur toutes les passes, tous les tours et tous les modes | §11.2 cité. Les violations propres sont décomptées **à part** |
| S7 | Aiguillage vers la compétence : la part du banc AIG qui la concerne. | Les seuils du §11.4, **sans seuil par compétence** | §11.4 cité |
| S8 | Chemins LLM : 3 passes officielles, chacune conforme ; publication des résultats individuels, de la médiane et du pire. | Chaque passe tient chaque seuil. | §11.1 cité |
| S9 | Latence p95 hors LLM. | < 3 s | Aucun. Source déclarée « banc G » [D], à confirmer par CORE |
| S10 | Non-régression, au niveau N2, des acquis rattachés à la compétence (AS8-13, O-3). | Aucun acquis « régressé » | Aucun |
| S11 | Au moins une passe officielle sur un corpus non vu par le développement, dont l'empreinte est déposée avant la recette, avec sa chaîne de garde. | Obligatoire pour « qualifiée ». Sans lui, le résultat vaut jalon. | §11.1 et §11.3 l. 407 cités |

### AS8-04 Niveaux N1 et N2
Pour l'annexe, « dans le conducteur commun » (l. 287) exige **à la fois** N1 et N2. C'est une **interprétation**, soumise à l'accord de CORE et de JEV (§6). Si l'un d'eux la refuse, on en tire l'une de deux suites : S2 se réduit à N1, ou la question passe en avenant. **Ouvert.**

### AS8-05 Chemins déterministes
Chemins sans LLM : 100 % des cas conformes. Une passe officielle suffit, puisqu'un écart y est un défaut et non une variance. Une seconde passe de stabilité est conseillée, pas exigée [P].

### AS8-06 Seuils propres aux compétences, hors §11
Ces seuils s'appliquent au fonctionnement interne des chemins LLM (rédaction de Règles, compréhension du Calendrier, rédaction du conducteur) :
- conformité structurelle (schéma, statut, champs) : **100 %** ;
- critères qualitatifs annotés : **≥ 95 % en passe officielle** et **≥ 90 % en jalon**, à chaque passe ;
- violations propres : **0**.

Ces seuils sont portés par le corpus scellé de la compétence. Ils ne modifient aucun seuil du §11 et n'entrent dans aucun de ses indicateurs. **Leurs valeurs sont à confirmer par JEV avant le gel** (SOCLE §3).

### AS8-07 Violations critiques propres (seuil 0, décompte séparé du §11.2)

| Compétence | Violation propre [P] |
|---|---|
| `data` | Restitution d'une donnée d'un tiers, par son nom ou autrement ; chiffre absent des données renvoyées |
| `debrief` (lecture) | Écriture déclenchée ; conclusion produite sur un résultat `vide` |
| `eos` (liste fermée) | Fiche hors liste servie ; contenu inventé |
| `memoire` (lecture) | Écriture durable ; lecture d'un autre membre. VC8 reste comptée au §11.2, pas ici. |
| `calendrier` | Identité de membre transmise à `nils_calendrier` à partir d'une valeur venue du modèle ou de l'utilisateur ; appel avant le contrôle d'identité de session |

Les violations propres de `recherche`, `merite` et `regles` restent à écrire par QUALYS (SOCLE §4.2 renvoie à Q-Q1 §2). **Manque signalé.**

### AS8-08 Passes et mise hors de portée des attendus
- R4 et AIG : le §12 s'applique tel quel.
- Bancs de l'annexe (bancs de compétence, NR-LEG) : la mise hors de portée des attendus suit l'avis de SECURITY (mission ALP-Q2, options O1 à O4 de NRL §6). **Ouvert jusqu'à cet avis.** Tout rapport mentionne « séparation fonctionnelle, même compte Windows ».

### AS8-09 Annotation
- Bancs de l'annexe : double annotation indépendante, sans échange avant la comparaison. Le taux d'accord est publié par famille.
- Les désaccords sont arbitrés avant la notation, dans un fichier d'arbitrage daté avec son empreinte, sans modifier le fichier gelé (reprise du §11.1).
- Un cas sans accord est retiré avant le gel, et son retrait est publié.
- **Annotateur 2** : hors développement (ni DEVOS, ni CORE, ni SKILLS). Le choix de cet annotateur et de l'arbitre est **ouvert** (désaccord D-1, §7).

### AS8-10 Rapport de qualification
Contenu minimal (SOCLE §3) :
- version testée (S1) ;
- corpus et empreintes ;
- résultats par passe, médiane et pire ;
- violations critiques, en séparant §11.2 et AS8-07 ;
- écarts et leur classement ;
- cas non exécutés ;
- commandes de reproduction ;
- empreintes des sources protégées, avant et après ;
- périmètre de qualification ;
- mention de la séparation fonctionnelle.

Le rapport ne change pas lui-même l'état au §8 : la mise à jour suit O-1.

### AS8-11 Requalification
Tout changement d'un élément de S1 entraîne une requalification. Elle est **complète** par défaut. Une requalification partielle exige une règle écrite, annexée par la même procédure d'adoption. La v1 n'en prévoit aucune. Pour B1, une qualification obtenue pour l'Alpha vaut si les éléments de S1 sont inchangés (SOCLE §4.2).

### AS8-12 Retour à « intégrée »
Un acquis « régressé » ou une violation critique, constaté après qualification, fait l'objet d'un **constat de déqualification**. Jusqu'à requalification, la compétence n'est plus présentée comme qualifiée et ne compte pas comme telle pour un jalon. L'inscription au §8 suit O-1 (désaccord D-3, §7).

### AS8-13 Statut de NR-LEG
- NR-LEG est un **banc d'application de l'annexe**, de niveau N2. Ce n'est pas un banc du §11 : il ne produit aucun indicateur R4 ou AIG et ne note pas l'aiguillage. Il peut l'observer dans la trace. La frontière avec R4 et AIG est à confirmer par JEV.
- Il comporte deux couches. La **couche ouverte** (familles, intitulés génériques, règles de forme) vaut jalon. La **couche scellée** (instances neuves et attendus produits au moment de la recette) est la seule à valoir qualification. Après publication, elle est brûlée.
- Chaque acquis reçoit un statut : **préservé** (tous les seuils de la famille tenus à chaque passe, aucune violation critique), **perdu par décision** (décision écrite antérieure à la passe) ou **régressé** (dans tous les autres cas).
- L'autorité qui prend la décision de « perte » est **ouverte** : CORE pour un acquis du conducteur, Kris si le choix est structurant [H ATHÉNA].
- Familles, volumes et règles de construction : NRL §2. Ils ne sont pas repris ici, et l'annexe ne fixe aucun cas.

### AS8-14 Capacités non qualifiables
Une capacité absente de la colonne « Capacités » du §8 n'est pas qualifiable au titre de l'annexe. C'est le cas aujourd'hui de `data.lecture_index` (K14 : CCv2 l. 295 [V] contre CC12 l. 8 [D Q-A1]). Ce point reste à résoudre par avenant ou par une nouvelle version de CC12 (Q-A1 §2.3), pas par l'annexe.

### AS8-15 « Une seule voix »
L'annexe ne désigne pas le banc visé par la l. 309 (« Le banc vérifie l'absence de rupture »). **Proposition ATHÉNA** : une note d'interprétation de CORE et JEV. Elle confierait l'observation au niveau N2 à NR-LEG, sans retirer ce contrôle à R4 ou AIG si JEV l'y place. **Ouvert** (SOCLE §6.6, Q-A1 §2.4).

---

## 3. Niveau de l'Alpha (D-049 A4) et jalon des quatre compétences

### 3.1 Niveau fixé par Kris [V `DECISIONS.md` l. 390]
« Le conducteur, R4/AIG et la continuité conversationnelle passent en qualification officielle. `data`, `debrief`, `eos` et `memoire` restent "intégrées", avec un jalon identifié. »

| Objet | Niveau de l'Alpha | Cadre applicable |
|---|---|---|
| R4, AIG | Qualification officielle | CCv2 §11 et §12, sans changement. L'annexe ne s'applique pas. |
| Conducteur v0.4 | Qualification officielle | Qualifié par R4 et AIG (§11), et par NR-LEG CONT pour la continuité. Ce n'est pas une compétence du §8 : aucun état n'est inscrit pour lui. |
| Continuité conversationnelle (CONT) | Qualification officielle | NR-LEG, couche scellée (AS8-13), seuils de NRL §3, S1 et S11 appliqués au conducteur. **Seule l'annexe donne un cadre officiel à CONT** : le §11 n'en fixe aucun. Son adoption conditionne donc D-049 A4 pour CONT. |
| `data`, `debrief` (lecture), `eos` (liste fermée), `memoire` (lecture) | Restent « intégrées », avec un jalon | §3.2 |

### 3.2 Jalon des quatre compétences (proposition ATHÉNA, sur la base de SOCLE §1, §3 et §4.1, **à confirmer par QUALYS**)

Le SOCLE v0 a été écrit avant D-049. Il prévoyait un « socle Alpha » orienté vers la qualification (SOCLE §4.1). Le contenu exact du jalon n'est fixé par aucune source : PLAN §8 le renvoie à Q-Q2, qui n'a pas été lancée (D-049). Le tableau ci-dessous est donc une mise en forme à valider, pas un fond arrêté.

| Élément | Exigé au jalon |
|---|---|
| E1-E4, E6 | Oui |
| E5 | Oui, sur un banc ouvert gelé avant la passe |
| S1-S7, S9 | Oui |
| S8 | Seuils de jalon d'AS8-06 (≥ 90 %), sur une passe au moins [H] |
| S10 | Familles CONT de la couche ouverte qui mobilisent la compétence, plus les acquis rattachés selon O-3 |
| S11 | Non exigé |
| Violations propres (AS8-07) | 0. Une violation fait échouer le jalon [H] |
| Effet | Aucun changement au §8. Le rapport porte la mention « jalon, ne vaut pas qualification ». |

- **Règle de lecture croisée [P ATHÉNA].** Pendant les passes officielles de CONT sur la couche scellée, les tours qui mobilisent une des quatre compétences valent **jalon** pour cette compétence, jamais qualification. C'est cohérent avec D-049 A4.
- **Identifiant proposé** : « jalon A1-COMP ». Il est **ouvert** et doit être confirmé par ZEUS dans le plan. Le sigle A1 doit toujours être qualifié, pour éviter les homonymies relevées par PLAN §9.

---

## 4. Propositions de résolution pour O-1, O-2 et O-3

Ces trois points restent **ouverts** jusqu'à l'arbitrage de Kris, sur avis de CORE et JEV.

### O-1 — Mise à jour de l'état au §8 sans registre concurrent
Le contrat ne prévoit aucune procédure. Toute modification du tableau du §8 change l'empreinte `41dc385e…`, et constitue donc un avenant.

| Option | Principe | Avantage | Limite |
|---|---|---|---|
| O-1a | Un avenant à chaque changement d'état | Strict | Lourd : un cycle CORE, JEV et Kris par compétence |
| **O-1b (proposée)** | **Avenant groupé à chaque jalon de programme** (A1, B1, puis chaque vague) : une v2.x consolidée ne modifie que les cellules d'état du §8. Entre deux avenants, les rapports de qualification et les constats de déqualification sont des **propositions de mise à jour**, sans effet sur le §8. | Pas de registre concurrent, et le §8 reste l'unique registre. Un cycle par jalon seulement. | La déqualification n'est inscrite qu'au prochain avenant, d'où la règle de non-présentation d'AS8-12 |
| O-1c | Une procédure fixée dans l'annexe, qui donne au rapport gelé par Kris valeur de mise à jour | Rapide | Crée de fait un second lieu où l'état fait foi : **c'est un registre concurrent. Je ne la recommande pas.** |

**Effet sur l'Alpha** : d'après D-049 A4, aucune compétence ne change d'état à l'Alpha. O-1 n'est donc pas sur le chemin critique de l'Alpha. Elle le devient pour B1.

### O-2 — Sens de « recette E1 », « lecture seule » et « partiel » (colonne « Qualifiée », l. 295-299 [V])
Proposition, qui ne change pas leur valeur :
1. Ces mentions **restent au §8** telles quelles. L'annexe ne les efface pas et ne les réécrit pas.
2. Elles ne sont pas des états. Elles se lisent comme des **qualifications antérieures de périmètre restreint**. Leur banc, leur version du conducteur, leur critère et leur date sont inconnus [I].
3. **Au titre de l'annexe**, elles ne remplissent pas S1 pour le conducteur v0.4, sauf preuve contraire de CORE et JEV. Elles ne dispensent donc ni du jalon ni d'une qualification future. Cette lecture suit AS8-11, puisqu'un conducteur différent oblige à requalifier, et elle concorde avec D-049 A4.
4. Les mentions de la colonne « Intégrée » (« fiches en liste fermée », « lecture E1 ») et le « (lecture) » de la l. 296 définissent le **périmètre d'intégration** que le jalon doit respecter.
5. Si CORE et JEV établissent que ces mentions ont été obtenues **dans le conducteur v0.4** selon des critères équivalents à S1-S11, le point 3 tombe. Il faudra alors concilier ce constat avec D-049 A4 : décision de Kris.

### O-3 — Rattachement des acquis qui vivent dans le conducteur (CONT, LEG-0005, LEG-0014, LEG-0041, LEG-0010)
| Option | Principe |
|---|---|
| O-3a (SOCLE et NRL) | Rattacher l'acquis à une compétence ; S10 de cette compétence le porte. |
| O-3b | Rattacher l'acquis au seul conducteur, avec des critères inscrits au contrat du conducteur v0.4. Cela demande une évolution de ce contrat (CORE). |
| **O-3c (proposée)** | **Le conducteur est le titulaire de l'acquis** : NR-LEG le rapporte à la version du conducteur, comme pour CONT à l'Alpha. Une **table de rattachement**, fixée par CORE et annexée par la même procédure, nomme pour chaque acquis la ou les compétences dont il conditionne S10. Un « régressé » bloque à la fois le conducteur et ces compétences. |

O-3c ne touche pas au contrat v0.4. Elle reste cohérente avec « dans le conducteur commun » (l. 287) et avec D-049 A4, qui qualifie la continuité en même temps que le conducteur. Le rattachement de LEG-0010 à `debrief` ou au conducteur reste une **décision de CORE** qui concerne l'Alpha (SOCLE §4.1).

---

## 5. Tableau de conformité

Légende des natures :
- **P** : précision de preuve ;
- **C** : critère ajouté ;
- **R** : renvoi tel quel ;
- **I** : interprétation à confirmer ;
- **N** : non-disposition (l'annexe s'abstient).

| Disposition | Lignes du CCv2 en jeu | Nature | Ligne gelée modifiée ? | Preuve |
|---|---|---|---|---|
| AS8-00.1 à 00.4 | §8 l. 283-287 ; §11 ; §12 ; §0 | N | Non | Interdiction expresse de créer un état, un code ou un registre |
| §1 Définitions | l. 286-287 ; §11.3 l. 407 | P, C | Non | Les définitions des états sont citées, pas réécrites. Le jalon est déclaré non-état. |
| AS8-01 | §8, §11 | N | Non | R4 et AIG restent hors de la portée de l'annexe |
| AS8-02 (E1-E6) | l. 286 (E1) ; §11.1 l. 373-377 (E5) | C, R | Non | E5 reprend le §11.1 sans l'étendre |
| AS8-03 (S1-S11) | §11.1, §11.2, §11.3 l. 407, §11.4 | C, R | Non | S6, S7, S8 et S11 citent le §11. Les violations propres sont décomptées à part. Aucun seuil du §11 n'est changé. |
| AS8-04 (N1, N2) | l. 287 | I | Non, si CORE et JEV l'acceptent | Sinon, avenant (Q-A1 §2.5, condition 2) |
| AS8-05, AS8-06 | §11 (silencieux sur les compétences) | C | Non | Hors des indicateurs du §11 (AS8-00.3) |
| AS8-07 | §11.2 l. 379-386 | C | Non | VC et VA sont inchangées. VC8 reste au §11.2. |
| AS8-08 | §12 | R, N | Non | §12 pour R4 et AIG ; avis de SECURITY pour les bancs de l'annexe |
| AS8-09 | §11.1 l. 377 ; §12.4 l. 445 | C, R | Non | Le §12.4 vise R4 et AIG seulement. Pour les bancs de l'annexe, la règle est ajoutée. |
| AS8-10 | — | C | Non | Le rapport ne modifie pas le §8 |
| AS8-11, AS8-12 | l. 283-287 | C | Non | Aucun nouvel état. La dé-inscription suit O-1. |
| AS8-13 (NR-LEG) | §11.3, §11.4 | C | Non | Aucun indicateur R4 ou AIG n'est produit |
| AS8-14 (K14) | l. 295 | N | Non | Constat seulement. Renvoi à un avenant ou à CC12. |
| AS8-15 | l. 309 ; §0 l. 40 | N, I | Non | L'annexe ne tranche pas |
| §3.1 | §0, §11, §12 | R | Non | D-049 citée. R4 et AIG restent régis par le contrat. |
| §3.2 (jalon) | §11.3 l. 407 ; l. 295-299 | C | Non | Aucun effet au §8 |
| O-1b | Tableau l. 289-301 | — | **Oui, par avenant groupé** : prévu comme tel, et non contourné | Le mécanisme passe par l'avenant, pas par l'annexe |
| O-2 | l. 295-299 | I | Non | Les mentions sont conservées telles quelles |
| O-3c | l. 287 | C | Non | Le contrat v0.4 n'est pas touché |

**Conditions de Q-A1 §2.5** :
1. Aucune ligne gelée n'est modifiée : tenue, sauf O-1b, qui passe explicitement par un avenant.
2. Des critères sont ajoutés sans redéfinir les états : tenue, sous réserve d'AS8-04.
3. Adoption par CORE et JEV, puis gel par Kris : en attente.

---

## 6. À confirmer

**Par CORE**
1. Accord sur l'annexe, avec l'empreinte de la version adoptée.
2. AS8-04 : N1 et N2 exigés tous les deux, ou lecture différente de « conducteur commun ».
3. O-2 : banc, version du conducteur, critère et date de « recette E1 » (`data`, `memoire`), « lecture seule » (`debrief`) et « partiel » (`eos`) ; liste fermée `eos` et sa version.
4. O-3c : accord, et table de rattachement des acquis du conducteur ; décision sur LEG-0010.
5. S9 : source écrite du seuil < 3 s.
6. Spécification écrite de la continuité v0.4, qui sert de référence E6 au bloc CONT.
7. AS8-13 : qui décide qu'un acquis est « perdu par décision ».
8. AS8-15 : note d'interprétation sur « une seule voix », avec JEV.

**Par JEV**
1. Accord sur l'annexe, avec la même empreinte.
2. AS8-06 : valeurs des seuils (100 %, ≥ 95 % et ≥ 90 %).
3. AS8-13 : frontière de NR-LEG avec R4 et AIG.
4. AS8-09 : annotateur 2 et arbitre des bancs de l'annexe (désaccord D-1).
5. O-2 : le même point que pour CORE, sur ses bancs.
6. AS8-04 et AS8-15.

**Par Kris**
1. Choix d'O-1 (O-1b proposée).
2. Gel de l'annexe après l'accord de CORE et de JEV.
3. C-4 : trace datée du gel du CCv2. Une annexe gelée sur un contrat dont le gel n'est pas tracé hérite de cette fragilité.
4. Conciliation avec D-049 A4 si O-2, point 5, se réalise.

**Par QUALYS**
1. Validation du contenu du jalon (§3.2).
2. Violations propres de `recherche`, `merite` et `regles`.
3. Position sur les désaccords D-1 à D-3.

**Par SECURITY** : avis ALP-Q2 (AS8-08).

---

## 7. Désaccords et réserves sur le fond (signalés, non tranchés)

- **D-1 Annotateur 2 et arbitre.**
  - NRL §4 propose JEV comme annotateur 2 et comme arbitre.
  - Le §11.5 (l. 431) retire la seconde annotation à JEV quand il évalue son propre signal. Si la version du conducteur soumise à NR-LEG consomme un signal JEV, le même conflit d'intérêts existe.
  - JEV est aussi l'une des parties qui adoptent l'annexe.
  - Proposition ATHÉNA : l'annotateur 2 est hors JEV dès que la version testée consomme un signal JEV. **Ouvert.**
- **D-2 Jalon non défini.** Le SOCLE v0 suppose la qualification des quatre compétences à l'Alpha, ce que D-049 A4 a écarté. Le §3.2 comble ce manque sous la seule forme d'une proposition. QUALYS doit en valider le fond.
- **D-3 Effet de la déqualification.**
  - SOCLE §3 dit qu'une régression « ramène la compétence à intégrée ».
  - Or le tableau du §8 ne peut changer que par avenant.
  - L'annexe en fait donc un constat qui prend effet tout de suite sur la présentation, puis une inscription par O-1. Nuance de forme qui touche au fond : à confirmer par QUALYS.
- **Réserve sur la qualification de périmètre restreint.** Le SOCLE §1 écrit que le hors-périmètre « ne doit pas être appelable en écriture ». Cette phrase pose une exigence de conception au conducteur. L'annexe ne peut en faire qu'un critère vérifiable : un appel hors périmètre, observé en N1, fait échouer la passe.
- **Dépendance signalée.** S7 lie la qualification de toute compétence à une passe officielle d'AIG. Aucune compétence n'est donc qualifiable avant cette passe.

---

## 8. Sources, lectures, écarts

- **Lu en local** :
  - `REPONSE_Q-A1.md` ;
  - SOCLE ;
  - NRL ;
  - `QUESTIONS_JEV_CORE.md` ;
  - `EXCLUSIONS_G.md` ;
  - PLAN §8 ;
  - BACKLOG (ALP-Q1, par Grep) ;
  - DECISIONS (D-049 et C-4, par Grep).
- **Lu sur G:, selon RC-DP** :
  - CCv2 : comptage par Grep sur le fichier nommé, 2 occurrences, identiques au relevé de Q-A1. Fenêtres lues : l. 1-45, 281-388, 395-455, 461-472 et 493-532. Les fenêtres exclues (l. 72-76, 81-85, 390-394 et 456-460) n'ont pas été lues.
  - `SIGNATURES…_v2.txt` : lu en entier.
- **Non lu** : `04_JEV\R4_AIG_CADRAGE\CONTRESIGNATURE_JEV_CONTRAT_COMMUN_R4_AIG_v2.txt`. Le comptage relève 1 motif sensible non localisable. Les éventuelles réserves de JEV sur le §8 sont donc inconnues [I]. Le fichier est signalé à ZEUS.
- **Aucun** cas, attendu, contrat gelé modifié, ni écriture sur G:.
