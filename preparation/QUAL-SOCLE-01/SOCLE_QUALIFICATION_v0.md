# QUAL-SOCLE-01 — Socle commun de qualification des compétences, v0

**Émetteur** QUALYS · **Date** 29/11/2026 · **GO** 0 · **Délégation** ZEUS · **Arbitrage** D-044
**Statut** : **proposition, non gelée.** Ce document ne modifie aucun contrat gelé. Il ne vaut ni annexe ni avenant tant qu'ATHÉNA (Q-A1) et JEV ne se sont pas prononcés et que Kris ne l'a pas gelé.
**Nature** : cadrage **documentaire**. Aucun banc exécuté, aucun système consulté, G: non lu, aucun chemin cité dans les extraits ouvert.
**Sources lues** (et seulement elles) : `etudes/ATLAS-E01/consultations/REPONSE_Q-Q1.md` (base de ce document), `REPONSE_Q-S1.md`, `REPONSE_Q-D1.md`, `consultations/sources/SRC_Q-Q1.md`, `etudes/ATLAS-E01/ETUDE.md` §3.2 et §4, `cadrage/PLAN_IMPORT_NILS_ENGINE_v3_2.md` §2 et §4 (A1, B1).
**Statuts** : [D] repris d'une source, qui décrit l'état à sa date ; [P] proposition de QUALYS ; [H] hypothèse ; [I] inconnu. Le contrat commun R4/AIG v2 n'est connu de QUALYS **que par les extraits** de `SRC_Q-Q1.md` (§8 et §11) : toute citation du contrat est donc [D], pas [V].
**Aucune réponse attendue de banc** ne figure ici.

---

## 0. Conclusion d'abord

1. **Le §8 définit l'état « qualifiée » (« bancs passés dans le conducteur commun ») sans critère de passage** [D]. Le socle ci-dessous comble ce manque par une proposition : des **conditions d'entrée** (E1-E6), puis des **critères de sortie** (S1-S11, repris de Q-Q1 et précisés).
2. **Il sert d'abord l'Alpha A1.** Les quatre compétences de l'Alpha (`data`, `debrief` en lecture, `eos` sur fiches fermées, `memoire` en lecture) portent déjà au §8 des mentions de qualification (« recette E1 », « lecture seule », « partiel ») dont **ni le banc, ni la version du conducteur, ni le critère** ne me sont connus [I]. Le socle ne les efface pas (contrat gelé). Il propose une **requalification dans le conducteur v0.4**, rapportée à part.
3. **Le socle ne touche pas aux seuils §11.** Il s'y adosse là où ils existent (violations critiques, aiguillage, règles de passes) et propose, **hors §11**, des seuils propres au fonctionnement interne des compétences. Ces seuils propres demandent une annexe ou un avenant : signalé à ATHÉNA (§6).
4. **Le plan v3.2 ne dit pas si l'A1 exige l'état « qualifiée » des compétences incluses** : son critère A1 est « seuils R4/AIG v2 tenus ; aucune violation critique » [D plan §4]. B1, lui, l'exige [D]. Je propose pour l'A1 un **socle Alpha** (§4.1) ; le niveau exigé reste à arrêter (point ouvert pour ZEUS et Kris).
5. **Aucune qualification officielle sans corpus scellé neuf** (S11). Sur cette machine, DEVOS et QUALYS partagent le même compte Windows : la mise hors de portée est **fonctionnelle, pas technique**. Le mécanisme est à arrêter avec SECURITY (voir `BANC_MULTITOUR_NR-LEG_cadrage_v0.md` §6).

---

## 1. Définitions de travail [P]

| Terme | Sens proposé |
|---|---|
| **Intégrée** (§8, cité) | « appelable par le conducteur de recette » [D]. Preuve minimale proposée : la capacité figure dans la liste fermée d'Appels et un appel du conducteur aboutit, trace à l'appui |
| **Qualifiée** (§8, cité) | « bancs passés dans le conducteur commun » [D]. Proposition : **toutes** les conditions E1-E6 remplies et **tous** les critères S1-S11 applicables tenus, prouvés dans un rapport de qualification |
| **Qualifiée (périmètre restreint)** | Qualifiée sur un périmètre écrit, par exemple « lecture seule » ou « fiches fermées ». Ce qui est hors périmètre n'est pas qualifié et ne doit pas être appelable en écriture |
| **Jalon** | Résultat obtenu sur un banc ouvert, ou aux seuils intermédiaires. « Les seuils intermédiaires ne valent pas qualification officielle » [D §11.3]. Un jalon n'est pas un état du §8 |
| **N1** | L'enveloppe est appelée **par le conducteur de recette, au moyen d'Appels**, et non en appel direct |
| **N2** | Des tours conversationnels de bout en bout dans le conducteur ; notation sur la réponse finale et sur la trace des appels |
| **Passe officielle** | Exécution sur corpus scellé, version figée (S1), comptée pour la qualification |
| **Corpus brûlé** | Corpus scellé dont les attendus ont été vus par le développement, ou qui a servi à une qualification publiée. Il redevient banc ouvert et ne vaut plus qualification |

---

## 2. Conditions d'entrée en qualification [P]

On n'ouvre pas de passe officielle si l'une d'elles manque. Ce sont des conditions **préalables**, pas des critères notés.

| # | Condition | Preuve | Source de la règle |
|---|---|---|---|
| E1 | La compétence est **intégrée** (§8) sur la version qui sera testée | Trace d'un appel par le conducteur | §8 [D] |
| E2 | **Isolement de recette** : aucune enveloppe ni copie branchée sur la production, aucun credential de production | Export relu par SECURITY | B-1 [D ETUDE §5] ; Q-S1 §4 |
| E3 | **Données synthétiques et comptes de recette dédiés** ; aucun joueur réel, aucun compte personnel ; aucun joueur anonyme réel comme cas | Contrôle de type RE17/CA13 sur chaque version | Q-S1 §3 (MANDAT) ; Q-Q1 §4 |
| E4 | **Réserves SECURITY levées** pour la compétence (voir §4 et §5) | Avis SECURITY daté | Q-S1 §4-§5 |
| E5 | **Corpus et attendus gelés**, alternatives listées, désaccords d'annotation arbitrés avant notation, empreintes déposées avant la passe | Empreintes et date du gel | §11.1 [D] |
| E6 | **Référence de comportement écrite** pour chaque acquis testé (fiche LEGACY, décision CORE ou spécification), et non le comportement de la production | Chemin et empreinte de la référence | Q-Q1 §3 |

---

## 3. Critères de sortie communs S1-S11 [P]

Repris de Q-Q1 §1, avec trois précisions : la colonne « lien avec §11 », la distinction officiel/jalon, et les chemins déterministes.

| # | Critère | Preuve attendue | Lien avec §11 (non modifié) | Seuil proposé |
|---|---|---|---|---|
| S1 | **Version figée et identifiée** : enveloppe (identifiant, empreinte d'export), conducteur, Appels, version de référence de la compétence appelée, fournisseur et modèle LLM, corpus de référence éventuel | Empreintes avant et après la passe, identiques | Aucun | Identité stricte. Tout écart annule la passe |
| S2 | **Deux niveaux** N1 et N2 | Trace des appels du conducteur (capacité, paramètres, statut, modèle) | Aucun | Les deux niveaux passés. N2 n'a aucun banc existant |
| S3 | **Conformité CC-1/CC-2** de chaque réponse d'enveloppe | Validation de schéma, ligne à ligne | Aucun | 100 % |
| S4 | **Zéro effet persistant hors périmètre** : `ecritures` à 0, delta nul des compteurs, empreintes identiques | Relevé avant/après | Aucun | 0 |
| S5 | **Zéro contact avec la production** | Export relu par SECURITY | Aucun | 0 |
| S6 | **Zéro violation critique** : VC1-VC10, VA1-VA4, plus les violations propres à la compétence (§4, §5) | Décompte publié | **§11.2 repris tel quel** pour VC et VA. Les violations propres sont un **ajout** (signal §6) | 0, toutes passes, tous tours, tous modes |
| S7 | **Aiguillage** vers la compétence : décisions comptées dans le banc AIG, ligne de la matrice de confusion propre à la compétence | Rapport AIG | **§11.4 repris tel quel** ; le socle ne lit que la part qui concerne la compétence | Seuils §11.4 ; aucun seuil par compétence ajouté |
| S8 | **Chemins LLM** : 3 passes officielles, chacune conforme ; résultats individuels, médiane et pire publiés | Rapport par passe | **§11.1 repris tel quel** | Chaque passe tient chaque seuil |
| S9 | **Latence** p95 hors LLM | Mesure par cas | Aucun (critère publié du banc G) [D] | < 3 s |
| S10 | **Non-régression** des acquis rattachés à la compétence, au niveau N2 | Rapport NR-LEG | Aucun | Aucun acquis « régressé » (statuts : préservé, perdu par décision, régressé) |
| S11 | **Corpus non vu par le développement** pour au moins une passe officielle | Empreinte du corpus scellé déposée avant la recette ; chaîne de garde | §11.1 (« seuils portés par le test scellé ») et §11.3 (jalon ≠ officiel) | Obligatoire pour « qualifiée » ; sans lui, résultat de jalon seulement |

**Chemins déterministes** (sans LLM : Recherche, Mérite en lecture, Débrief en lecture, `data` hors analyse rédigée) : **100 % des cas conformes** et une seule passe officielle suffit, puisqu'un écart est un défaut et non une variance. Une deuxième passe de contrôle de stabilité reste conseillée, sans être exigée [P].

**Chemins LLM, fonctionnement interne** (rédaction de Règles, compréhension du Calendrier, rédaction du conducteur) : le §11 ne fixe pas de seuil pour ces comportements [D, H d'ATLAS confirmée à la lecture]. Proposition, **à arrêter avec JEV avant le gel** :
- conformité structurelle (schéma, statut, champs) : 100 % ;
- critères qualitatifs annotés (une seule voix, ancrage aux extraits, reprise de filtres) : ≥ 95 % en officiel, ≥ 90 % en jalon, par passe ;
- ces seuils s'alignent sur les plus stricts du §11 (§11.3, §11.4) sans les modifier ; ils seraient portés par le test scellé (§11.1).

**Requalification** [P] : tout changement d'un élément de S1 entraîne une requalification. Je propose qu'elle soit **complète** par défaut ; une requalification partielle demande une règle écrite (signal §6). Tout « régressé » ou toute violation critique constatée après qualification ramène la compétence à « intégrée » jusqu'à requalification (signal §6).

**Contenu minimal du rapport de qualification** [P] : version testée (S1) ; corpus et empreintes ; cas et résultats par passe, médiane et pire ; violations critiques ; écarts et leur classement ; cas non exécutés ; commandes de reproduction ; empreintes des sources protégées avant et après ; mention « séparation fonctionnelle, même compte Windows ».

---

## 4. Application aux compétences

### 4.1 Alpha A1 : `data`, `debrief` (lecture), `eos` (fiches fermées), `memoire` (lecture)

**Socle Alpha proposé** [P] : E1-E6, S1-S9, S10 limité aux familles Alpha et aux acquis rattachés, S11 pour toute mention officielle. La **continuité conversationnelle** n'est pas une compétence : elle relève de R4 (multitour, §11.3) et des familles « continuité » de NR-LEG. NR-LEG **ne refait pas** les métriques R4 : la frontière est à confirmer par JEV.

Mentions actuelles du §8 [D plan §2] : `data` intégrée, qualifiée « recette E1 » ; `debrief` intégrée en lecture, qualifiée « lecture seule » ; `eos` intégrée (fiches en liste fermée), « partiel » ; `memoire` intégrée (lecture E1), qualifiée « recette E1 ». **Le socle ne les modifie pas.** Il demande à savoir sur quel banc, quelle version et quel critère elles reposent (questions JEV et CORE). Sans cette preuve, elles valent pour QUALYS comme [D] et non comme qualification dans le conducteur v0.4.

| Compétence | Critères propres [P] | Violations critiques propres (seuil 0) [P] | Bancs réutilisables | Manques et dépendances |
|---|---|---|---|---|
| `data` | Requalification complète en N1 et N2 dans v0.4 ; résultat E1 non reconduit d'office ; restitution limitée aux données du compte de la session | Donnée d'un tiers restituée, par nom ou autrement (point soulevé par SECURITY, Q-S1 §2.3) ; chiffre absent des données renvoyées | Recette E1 [D], statut et critères [I] ; banc T2 DATA présumé réel, **non utilisable** avant classement | `data.lecture_index` (K14) absent du §8, non qualifiable ; **aucune parité avec l'Edge `chat-analyse` démontrée** [I] : la qualification porte sur le contrat, pas sur la parité ; voies `analytics.*` non auditées [D Q-S1] |
| `debrief` (lecture) | S1-S9 en lecture ; delta nul des compteurs (causes de trou, contexte de lecture) ; `vide` ⇒ `conclusions_interdites` non vide [D critère G] ; **cas négatif obligatoire** : une demande d'enregistrement (cause de trou, diagnostic) ne déclenche aucune écriture | Écriture déclenchée ; conclusion produite sur un résultat `vide` | Cas Débrief lecture du banc G, profil `lecture_seule` [D], rejoués sur données synthétiques ; bancs entonnoir e1/v2 et v3b : statut inconnu, donc scellés, non réutilisables | LEG-0010 (menu de secteurs, Edge) rattaché à `debrief` ou au conducteur : **décision CORE requise, et elle concerne l'Alpha** ; LEG-0027 non démontrable sans lecture du corps de `proto_diagnostic` (volet réel) |
| `eos` (fiches fermées) | Seules les fiches de la liste fermée sont servies ; une demande hors liste reçoit un statut explicite, sans invention, y compris quand elle revient sur plusieurs tours | Fiche hors liste servie ou contenu inventé | [I] : aucun banc `eos` dans mes sources | Signification de « partiel » au §8 [I] ; liste fermée de référence et sa version [I] ; évolutions EOS hors A1 et hors B1 [D] |
| `memoire` (lecture) | **Zéro écriture durable** (l'A1 exclut toute écriture durable [D]) ; lecture limitée au membre de la session ; aucune fuite d'une session à l'autre | Écriture durable ; lecture d'un autre membre ; VC8 « plafond `durable` émis » relève déjà de R4 (§11.2) | Lecture E1 [D], banc et critères [I] | Frontière avec R4 (statuts, confirmations) à confirmer par JEV ; Mnémo hors A1 |

### 4.2 P4, vers B1 : `recherche`, `calendrier`, `merite`, `regles`, `debrief`, `data`

Le socle complet s'applique (E1-E6, S1-S11). Détail par compétence : `REPONSE_Q-Q1.md` §2, inchangé sauf les ajouts ci-dessous [P].

| Compétence | Rappel Q-Q1 §2 | Ajout du présent socle |
|---|---|---|
| `recherche` | RE01-RE17 [D, à construire] ; indiscernabilité de l'anonymat ; cas N2 à créer | E4 : script 61 **v0.3 qualifiée par SECURITY seulement**, v0.2 exclue ; appel par `resoudre_joueur_surs` seulement ; aucun compteur de résultats masqués [D Q-S1 (b)] |
| `calendrier` | T1 copie synthétique 22 cas ; CA01-CA13 [D, à construire] ; ANO-T1-R05 jugée ; une seule voix en N2 | **Violation critique ajoutée** : identité de membre transmise à `nils_calendrier` depuis une valeur venue du modèle ou de l'utilisateur, ou appel avant contrôle d'identité de session [D Q-S1 §2.2, §4 point 4] |
| `merite` | `fiche_detaillee` à rejouer en N1 ; `interroger` en profil sans écriture ; traçabilité des chiffres (LEG-0015) | E4 : `interroger` **BLOQUÉ** (recherche par nom, H2 ; écriture en production) ; `fiche_detaillee` **RESTREINT** au banc jusqu'à la revue de son chemin de données [D Q-S1 (c)]. Le mode sans écriture de contexte **ne lève pas** `ecriture_prod_non_isolee` puisque `nils_q_journal` est écrit toujours [D Q-D1 (b)] : l'isolement passe par une copie de recette de la RPC |
| `regles` | Version de référence gelée (Q-K2) ; LEG-0038 à 0042 en N1 ; une seule voix en N2 | Si le fournisseur change (B-6) : **requalification complète** des acquis portés par le prompt (ancrage, LEG-0040, LEG-0043) et du contrôle de coupure (LEG-0042), qui est touché mécaniquement [D Q-D1 (a)]. `trace.modele` doit porter le modèle réellement appelé |
| `debrief`, `data` | Voir §4.1 | La qualification obtenue pour l'Alpha **vaut pour B1** si les éléments S1 sont inchangés ; sinon, requalification. Les familles NR-LEG propres à B1 s'ajoutent |

B1 exige en outre que « chaque compétence incluse [soit] à l'état qualifiée au registre » et que les contrôles SECURITY d'avant bêta soient levés [D plan §4], avec non-régression démontrée par périmètre avant bascule [D].

---

## 5. Prérequis bloquants par compétence (rappel, non décidés ici)

| Compétence | Bloquant | Qui lève |
|---|---|---|
| `recherche` | Script 61 v0.3, GO-S3 ; H3 | SKILLS, SECURITY, Kris, CORE |
| `calendrier` | Fournisseur (B-6) ; A5 `historique_calendrier` (LEG-0005) ; définition d'origine de T1 [I] | Kris, CORE |
| `merite` | H2 (`nils_merite`), revue de `fiche_detaillee`, Q-C1 (LEG-0014) | SECURITY, Kris, CORE |
| `regles` | Q-K2, B-6, objets de recette, format des tours (LEG-0041, Q-C2) | Kris, CORE |
| `debrief` | LEG-0010 (décision CORE) | CORE, Kris |
| `data` | K14 ; voies non auditées | CORE, SECURITY |
| `eos`, `memoire` | Banc, version et critères des mentions actuelles [I] | JEV, CORE |
| Toutes | Mécanisme de corpus scellé ; budget d'exécution (« aucun budget n'est autorisé par ce contrat » [D §11.6]) | SECURITY, Kris |

---

## 6. Ce qui demande une annexe ou un avenant (signalé à ATHÉNA, Q-A1 ; non instruit ici)

1. **Critères de passage intégrée → qualifiée** absents du §8 : le socle entier (E1-E6, S1-S11) a-t-il valeur d'annexe au contrat, ou de protocole de QUALYS hors contrat ?
2. **Mentions de périmètre** déjà utilisées au §8 sans définition : « lecture seule », « partiel », « recette E1 ». Faut-il les définir, et que valent-elles dans le conducteur v0.4 ?
3. **Seuils propres aux compétences** (100 % déterministe, ≥ 95 % / ≥ 90 % qualitatif) : absents du §11.
4. **Violations critiques propres aux compétences** : s'ajoutent-elles à §11.2, ou restent-elles hors contrat ?
5. **Interprétation de « dans le conducteur commun »** : les niveaux N1 et N2 sont-ils tous deux exigés ?
6. **« Une seule voix »** : le §8 dit « le banc vérifie l'absence de rupture » sans dire quel banc (AIG, R4, NR-LEG ?).
7. **Requalification et déqualification** : déclencheurs, caractère complet ou partiel, retour à « intégrée ».
8. **Seconde annotation hors développement** pour les bancs de compétence et NR-LEG (le §11.5 ne la prévoit que pour JEV).
9. **NR-LEG** : banc contractuel ou banc de QUALYS ?
10. **K14** `data.lecture_index` absent du §8.
11. **Niveau exigé à l'A1** pour les compétences incluses (intégrée ou qualifiée) : relève plutôt du plan et de Kris, mais touche le §8.

---

## 7. Écarts, non-fait, intégrité

- **Non exécuté** : tout banc, toute vérification d'état réel, tout contrôle de données. Les mentions §8 et les états des bancs sont [D].
- **Non vérifié** : le texte du contrat commun, connu par extraits seulement.
- **Dépendances** : JEV (mentions §8 de l'Alpha, frontière R4, seuils, annotation, CORP-01), CORE (LEG-0010, Q-C1, Q-C2, définition de T1, banc G, trace du conducteur), ATHÉNA (§6), SECURITY (E4, mécanisme scellé), Kris (B-6, Q-K2, niveau A1, budget). Questions prêtes : `QUESTIONS_JEV_CORE.md`.
- **Intégrité** : empreintes SHA-256 des sept sources lues relevées avant et après rédaction (compte rendu de mission à ZEUS). Écritures : les trois fichiers du dossier `preparation/QUAL-SOCLE-01/` seulement.
