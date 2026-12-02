# REC-L0-V043 — Recouvrement entre la v0.4.2-r étape 2 (avec ENG-09 v1.5) et la v0.4.3

- **Version** : v1.1, 03/12/2026 (v1 du même jour, complétée par le §6 après D-141, mission REC-D141). **Auteur** : ATHÉNA. **Mandant** : ZEUS (GO 3, D-138, D-139, D-141). **Statut** : proposé. Rien n'est arbitré par ce document ; aucun contrat modifié.
- **Lignes corrigées en v1.1** : marquées **[v1.1, D-141]** ; liste au §6.7.
- **Demande** : `qualification/utilisateur/TEST_UTILISATEUR_01_bilan_PO.md`.
- **Lu** : les trois copies de `preparation/CONVERGENCE_V2/copies_branches/` (non qualifiées) ; ENG-09 v1 à v1.5 ; ENG-05 v1.2 à v1.4 et PLAN_V043_v1 ; retour QUALYS ; F5 (étude v1.1, v1.2, méthode, pilote) ; graphrag 02, 07, 12, 14, 23 ; D-135 à D-140 ; `V04_2R/src/selection_v04.js` (`main`).
- **Non lu** : code des branches `eng/v042r-e2` et `eng/v043` (connu par les rapports) ; traces des essais ; banc QR ; sorties de campagnes. Aucune commande, aucun test.
- **Notation** : [V] vérifié dans le fichier cité ; [D] déclaré par la source ; [H] hypothèse ; [I] inconnu. « Jugement » : avis d'ATHÉNA.

## 0. Conclusion

1. **Peu de duplication, mais une couche commune.** L'étape 2 sait lire (tolérance, fil, réponse courte) et ouvrir EOS ; la v0.4.3 sait gérer des questions (filtrer, compter, sortir, reprendre). La seconde a besoin de la première [V ENG-05 v1.3 §6].
2. **Aucune des deux ne répond au cœur de F01 à F03** : juger si l'on en sait assez quand aucune compétence ne propose de question, assembler plusieurs observations, réviser une piste.
3. **Proposition** : ne pas publier l'étape 2 comme version à part. Une seule prochaine version (v0.4.3, famille technique) = étape 2 + part utile de v1.5 + L1 corrigé à L5. **[v1.1, D-141]** Le relevé de situation minimal, inclus en v1, est à retenir jusqu'au rendez-vous de convergence (§6.6).
4. **Portée du test de Kris** : il a porté sur l'étape 1 (`demo_selection`, `redaction`), donc sans le lot C ni la v0.4.3 [D D-137, D-138, D-140]. Il ne mesure ni l'un ni l'autre.

## 1. Élément par élément

G = garder (utile, réutilisé). A = absorber par la v0.4.3 (ne pas corriger ni étendre à part). S = suspendre ou retirer.

### 1.1 Étape 2 (livrée, 313/313 [D DEVOS], non qualifiée)

| Élément | Avis | Raison et preuve |
|---|---|---|
| Tolérance orthographique, lexique de demande, réponse courte | **G** | Acquis à préserver (bilan §3). Mots de langue, pas règles golfiques [D rapport, choix] |
| Fil technique, `fil_technique`, « et » en tête (v1.4), `aiguillage@2`, TX-1 à TX-6 | **G** | Socle de la v0.4.3 (secteur, fil, messages précédents) [V ENG-05 v1.3 §6]. La sortie en mémoire demandée au §6 point 1 n'est pas mentionnée au rapport : [I], à confirmer en L3 |
| S-5 ; RK-1 à RK-3, RK-4 (a), (a′), (c), RK-8 | **G** | Seule ouverture d'EOS sans mot magique ; AR-0 s'appuie sur S-5 [V ENG-05 v1.2 AR-0]. **[v1.1, D-141]** La condition 5 de S-5 (demande ou réponse courte) est plus étroite que l'arbitrage : à revoir après le rendez-vous, sans l'étendre avant (§6.1) |
| RK-7 (a), question déjà répondue (appariement) | **A** | AR-1 fait le même filtre, plus la session et la transmission des causes [V v1.2 AR-1] |
| RK-7 (b), rappel « vérifie ce qu'il a déjà dit » | **G** | Général ; à fondre dans la consigne de tour de L4 |
| RK-9, retenue de l'exercice | **G provisoire**, puis **A** | La v0.4.3 s'appuie dessus (P-1). Règle structurelle : elle ne juge pas la suffisance. Ne pas l'étendre (K3-5-6-b) |
| S-6 | **G** | Général, accordé (K3-9). Hors F01 à F05 |
| RV-1, `provenance@2`, couverture | **G** | Nécessaire pour mesurer l'appui EOS (F05). K13-1 ouvert |
| Lot B, effort bas au banc | **G** (code éteint) ; **S** (étude C4-b) | Sans lien avec F01 à F05. Étude à reprendre après la version intégrée |

### 1.2 Règles propres à une difficulté golfique

| Règle | Avis | Raison et preuve |
|---|---|---|
| RK-4 (b) : distance de 3 à 5 m vers `PUT-08` ; avec elle RK-4 bis et RK-5 | **S, ouvert Kris** (K3-5-1-r) | L'arbre documenté n'a qu'une cause principale : une cause et un exercice peuvent venir de la seule distance [D graphrag 02 §4 ; V ENG-09 v1.2 §2.2]. Contenu servi [I]. **Je révise ma recommandation v1.2** (garder sous RK-9) au vu de D-138. Repli : `PUT-00` ; une ligne et ses tests |
| RK-6 : montée et descente, putting seul | **A** | Cas particulier de « ne pas perdre ce qui est dit ». Accordé (K3-5-5) : le laisser tel quel, ne pas étendre, retirer quand le relevé du §3.2 le couvre (accord de Kris) |
| v1.5 `green_seul`, `mot_plein_jeu` | **G**, listes fermées, non étendues | Abstentions : sans elles, le remplacement A-1 ouvrirait un arbre hors sujet [V v1.5 §1.4]. À retirer avec la sélection lexicale |
| K3-5-4, et défaut B-1 de QUALYS (côté avant l'exercice au putting court) | **Ne pas coder** | Correctif spécifique, exclu par D-138. Reste un critère de mesure (Q-5, Q-19) ; contenu d'arbre à GI |
| Table CS des symptômes (recopie) | **G** | Gelée et existante ; pas une règle nouvelle |

TX-6 et RK-4 (b), RK-6 se contredisent déjà [D rapport A-5] ; le retrait de RK-4 (b) réduit l'écart.

### 1.3 ENG-09 v1.5 (contrat, non codé ; D-139)

| Élément | Avis | Raison |
|---|---|---|
| A-1, remplacement de la recherche fermée | **G, à coder** | Sans lui, S-5 ne joue pas sur des formulations courantes [D rapport A-1]. Priorité EOS de Kris. Risque RI-1 (§3.4) |
| A-2, fait `eos_exercice_*` retiré ; RK-9 conditions 5 et 6 | **G, à coder** | La session ne doit pas croire servi un exercice retenu ; le défaut survivrait en v0.4.3 |
| A-3, question EOS source du fil | **A** | La marque `diag.tour` de L4 date les questions EOS et lève aussi LA-2 [V v1.3 §1.2, v1.5 §3]. Coder une seule fois, en L4 |
| A-7, reformulation sans appel | **G, à coder** | Protège un acquis ; nécessaire avec A-1 |
| A-6, TC-29, TC-30 | Rien à coder | — |
| Q-3, Q-7 (mesure) | **G** | Applicables dès maintenant (D-139). Aucun chantier de rédaction |

### 1.4 Lots v0.4.3

| Lot | Avis | État et raison |
|---|---|---|
| L1, module « approfondir ou répondre » | **G, à corriger** | **Refusé** (E-2 : question reposée après un autre symptôme du même secteur) [D QUALYS-R1 §4]. R-1 et R-5 à arbitrer (ATHÉNA) ; recommandation de QUALYS à suivre. Puis R-3, R-4 |
| L2, harnais multitours | **G** | Accepté, à rejouer avec la série |
| L1, lignes 10 bis, 10 ter, marques, L-3, L-4, L-5 | **G, ne plus étendre** | Tenue de registre des questions ; aucune ligne nouvelle pour F02 ou F03 (jugement : complexité déjà élevée) |
| L3, copie, trace débrief `@2`, CA-14 | **G** | La copie part de l'étape 2 avec A-1, A-2, A-7 |
| L4, intégration, `reponse_comprise`, consigne (K-5) | **G, point d'intégration** | Reçoit A-3 et le §3.2 |
| L5, L6 | **G** | Un seul candidat, une seule campagne |
| L7, L8, débrief | **S** de cette version | Dépend de P-1 [H-P1] ; non visé par F01 à F05 |
| L9, D0-v2 | **S, ouvert Kris** | Due « au plus tard avec la v0.4.3 » (K3-2) ; D-138 écarte un nouveau chantier de rédaction. Le report demande son accord |

## 2. Ce que ni l'étape 2 ni la v0.4.3 ne couvrent

| Faiblesse | Fait | Jugement |
|---|---|---|
| **F01** prématuré | RK-9 ne joue que sur une entrée EOS générique ou par distance [V v1.2 §4.1]. La v0.4.3 n'ouvre un diagnostic que si une compétence rend une question ; au grand jeu, le modèle décide seul [V v1.2 AR-0, §B5]. AR-2 signale sans reprendre. La règle 3 du bloc existait dans le profil `redaction` | Couverture partielle ; fers et driver non couverts. La consigne seule n'a probablement pas suffi [H, traces non lues] |
| **F02** profondeur | La session garde des questions, un fil (secteur) et des exercices ; aucune représentation de la situation. « Aucune nouvelle clé », aucun texte libre [V v1.2 §B7, §B10]. EOS reçoit intention, un symptôme, causes, questions posées, index [V CS l. 137] | **Non couvert.** Une combinaison d'observations ne vit que dans le raisonnement du modèle, sur l'historique |
| **F03** première piste | Existent : autocorrection d'une réponse (AR-7), retour (AR-9), causes transmises et conservées [V CS l. 137 ; D QUALYS L5]. S-5 est bloquée par une question ouverte ou un exercice déjà servi sur le même symptôme [V v1 §5.2] | **Non couvert** : aucune règle pour enrichir, réviser ou abandonner une piste. Les blocages peuvent la figer [H] |
| **F04** accompagnement | Existent : observation proposée (AR-6), résultat relu après « ne sait pas » (10 bis), L-3, L-4. Après une conclusion, un essai rapporté ouvre un nouveau diagnostic (LB-11) [V v1.4]. Aucune écriture durable ; `kg_essai` non utilisé [V METHODE §1.1] | Couvert pour un seul chemin. Pas de suivi conseil, essai, résultat |
| **F05** EOS | Avant : aucun passage utilisé sur 96 tours [D retour QUALYS, B-2]. Restent sans appui même avec A-1 : plainte sans demande (**[v1.1, D-141]** écart avec l'arbitrage sur K15-1, et non plus choix en attente), grand jeu, question ouverte, exercice servi [V v1.5 §1.5]. Contenu et forme réels d'`eos.consulter` [I] (D-4, QF-G5) ; état « possible / renforcée » et règles de cause documentés [D graphrag 12, 14], leur arrivée jusqu'à la rédaction [I] ; départ : aucun contenu au dépôt [V pilote driving] | Putting et petit jeu : appel probable, utilité non prouvée. Driver et fers : non couverts. Présence d'appels dans les essais : traces à lire (QUALYS) |

**La capacité générale demandée par Kris est le manque principal.** Aujourd'hui, « ce qui manque » = la question que l'arbre EOS rend [V v1.2 §B2, « variable qui départage »]. Hors arbre, rien ne le représente, rien ne le contrôle, rien ne le mesure.

## 3. Plus petite suite proposée

### 3.1 Une seule prochaine version : v0.4.3 technique

| # | Travail | Responsable | Effort DEVOS [H] |
|---|---|---|---|
| 1 | Terminer la qualification en cours (campagnes, M2, M3, traces F05) ; qualifier l'étape 2 hors ligne | QUALYS | — |
| 2 | Un contrat court unique : arbitrage R-1, R-3, R-4, R-5 ; v1.5 retenue (§1.3) ; relevé de situation (§3.2) ; lignes d'avenant regroupées | ATHÉNA | — |
| 3 | Sur la branche de l'étape 2 : A-1, A-2, A-7 ; RK-4 (b) selon Kris | DEVOS | 1,0 j |
| 4 | En parallèle, branche v0.4.3 : correction E-2 ; requalification L1-L2 | DEVOS, QUALYS | 0,5 j |
| 5 | L3 : copie vers `V04_3/` | DEVOS | 0,5 j |
| 6 | L4, avec la marque et A-3 absorbé | DEVOS | 2,75 j |
| 7 | Relevé de situation | DEVOS | 1,25 j |
| 8 | L5 : candidat, V-0, avis SECURITY ; une qualification | DEVOS, QUALYS, SECURITY | 1,0 j |
| 9 | Import et campagne multitours unique (L6) ; essai de Kris | HÉPHAÏSTOS, QUALYS | — |

**[v1.1, D-141]** Les étapes 2 (partie relevé) et 7 sont à retenir jusqu'au rendez-vous : voir §6.6, environ 5,75 jours [H] sans elles.

**Total DEVOS : environ 7 jours [H], fourchette 6 à 9.** Efforts de QUALYS, SECURITY et délais d'import : [I]. Budget de campagne : ordre de 3 USD [H, plan §5], à rechiffrer.

À tout moment, sans développement : constater une sortie réelle d'`eos.consulter` (D-4, question ou exercice, règles et état de cause) sur messages synthétiques ; Kris exécute GJ-0.2 s'il ne l'a pas fait (seul déblocage connu du contenu driver et fers [D pilote driving §5]).

### 3.2 Le seul ajout : un relevé de situation (proposé, **ouvert Kris** avec K-5)

**[v1.1, D-141]** Il touche aux informations manquantes et aux hypothèses, que D-141 attribue aussi à EOS et renvoie au rendez-vous sans développement. Recommandation révisée : ne pas le développer avant le rendez-vous (§6.6). Le texte ci-dessous reste comme matière à discuter.

Avant de rédiger, le modèle déclare dans l'outil de réponse (même voie que `forme`, `provenance`, `reponse_comprise`) :
- ce que le joueur a établi dans ce fil et qui compte, mis ensemble ;
- la piste : première, maintenue, enrichie, révisée, abandonnée ;
- suffisance : assez pour conseiller, ou **une** information manquante qui changerait le conseil, ou sans objet ;
- suite : conseiller, faire observer, demander ; au retour d'un essai, ce qu'il montre.

Bornes :
- aucun contenu golfique, aucune liste de questions, aucun arbre ; « rien ne manque » est une réponse normale ; jamais de question obligatoire ;
- le code signale les incohérences (par exemple exercice prescrit alors qu'une information décisive est déclarée manquante), sans reprise ;
- première étape **sans mémoire nouvelle** : le modèle relit l'historique ; trace en valeurs fermées et comptes seulement. Conserver ce relevé d'un tour à l'autre changerait le contenu de session : avenant, SECURITY, Kris ;
- drapeau distinct recommandé, pour comparer avec et sans (nouvelle ligne de liste et d'avenant).

Limites : c'est une déclaration du modèle, pas une preuve de compréhension ; effet [H]. DEVOS doit établir si le schéma permet d'obtenir le relevé avant le texte [I].

Mesures (QUALYS, seuils à étalonner, conversations multitours) : prescription avant une information décisive (F01) ; observations combinées et utilisées (F02) ; piste révisée après une information contraire (F03) ; résultat d'un essai exploité (F04) ; tours avec contenu EOS utile (F05) ; contre-épreuve : pas de question quand l'information suffit ; acquis du bilan §3 sans régression ; latence et coût.

### 3.3 Ce que Kris peut tester, au plus tôt

- **Recommandé** : le candidat unique (après l'étape 9), avec ses trois scénarios, comparés à ses essais du 03/12.
- **Plus tôt, F05 seul (ouvert, Kris)** : après les étapes 1 et 3, import de l'étape 2 avec A-1. C'est un essai intermédiaire : import, SECURITY et condition K3-8 à repasser, aucun gain attendu sur F02 ou F03, driver et fers inchangés. Non recommandé si le constat D-4 suffit. **[v1.1, D-141]** Cet essai ne montrerait pas l'arbitrage : une difficulté racontée sans demande n'ouvre toujours aucun appel [V v1.5 §1.5].

### 3.4 Risques

| Id | Risque | Parade |
|---|---|---|
| RI-1 | A-1 ouvre des entrées par mot où EOS peut rendre un exercice direct (RK-9 hors champ) : **F01 aggravé au putting** | Mesure par `s5.mode` [V v1.5 §1.6] et relevé ; réviser RK-9 sur constat, sans règle golfique |
| RI-2 | Contenu EOS servi différent du documenté (85 ou 224 notions, `kg_consulter` en service [I]) | Constat D-4 avant l'étape 6 |
| RI-3 | Intégration en une fois : effets difficiles à attribuer | Drapeaux séparés, V-0, comparaison avec et sans le relevé |
| RI-4 | Latence au-delà de l'ambition (plus d'appels EOS, relevé) | Publier ; pas de seuil relâché |
| RI-5 | L4 : l'appelant conserve-t-il `diag` ? un nœud réécrit-il le `delta` ? [I] | À prouver [V v1.3 §5.2] |
| RI-6 | `main` doit garder le candidat d'étape 1 jusqu'à la fin des campagnes ; script de reproduction lié (D-136, D-137) | Aucune fusion avant |

## 4. Pour le rendez-vous de convergence (hors prochaine version)

- Compréhension conservée d'un tour à l'autre et d'une séance à l'autre : MNÉMO, Hindsight, P9.
- Boucle conseil, essai, résultat, progrès : TRAJECTOIRE ; écritures aujourd'hui exclues.
- EOS et GraphRAG : transmettre plusieurs observations au graphe, recevoir des hypothèses révisables ; contenu grand jeu (S3-G ou S3-F, GJ-0.2) ; recherche libre en recette.
- JEV et CORE : compréhension sémantique à la place des listes lexicales, ce qui permettrait de retirer les règles du §1.2.
- NPE : cité par Kris ; non examiné ici.
- **[v1.1, D-141]** K15-1 n'est plus une question ouverte sur le principe : le « non » par défaut est écarté. Restent les critères de consultation et le rôle d'EOS (§6).
- Débrief (P-1) ; D0-v2 ; requête en flux.

## 5. Arbitrages et contradictions

| Pour | Point (tous **ouverts**) | Recommandation |
|---|---|---|
| ZEUS | D-139 : lever la suspension pour A-1, A-2, A-7 seulement ; A-3 reporté en L4 | Oui |
| ZEUS, Kris | **Contradiction** : la qualification de v0.4.2-r est préalable à celle de v0.4.3 (E5 §B19, D-115, v1.3 §4), K3-8 est non conforme (D-136), et une version unique ne rejoue pas l'étape 2 à part | Préalable remplacé par : campagnes de l'étape 1 closes et étape 2 acceptée hors ligne |
| Kris | RK-4 (b) (K3-5-1-r) | Retirer |
| Kris | Relevé de situation, avec la consigne K-5 | **[v1.1, D-141]** À examiner au rendez-vous, avec le rôle d'EOS ; K-5 reste distinct |
| Kris | **Contradiction** : D0-v2 due avec la v0.4.3 (K3-2) contre D-138 | Reporter après la version |
| Kris (au gel) | Avenant regroupé : K-5, K-8, K-9 avec `diag` et `observe`, L-8 bis, remplacement A-1, `provenance@2` (K13-1), `comprehension@4` ; **[v1.1, D-141]** le relevé n'y entre que si Kris le retient au rendez-vous | Une seule soumission |
| Kris | Q-D (« je ne sais pas ») | Défaut inchangé |
| ZEUS | ENG-05 v1.4 réserve « v1.5 » au contrat du débrief ; l'arbitrage E-2 a besoin d'une version | Le contrat unique prend v1.5, le débrief passe à la suivante |

**Prochaine action proposée** : **[v1.1, D-141]** voir §6.6.

## 6. Intégration de D-141 (v1.1)

**Source** : `DECISIONS.md` D-141 ; bilan PO, message 3 [D Kris]. **Lu en plus** : D-138 à D-141 ; ENG-09 v1 §5.2, v1.2, v1.5 ; ENG-05 v1.2 §B2 à §B6 ; graphrag 01 (SQL, l. 520-599), 02, 07, 12, 14, 23 ; EX-1F ; PILOTE_DRIVING_v1 (extraits) ; candidat v0.4.2 (`main`, extraits l. 121, 280, 293, 402) ; rapport L1-L2 (copie non qualifiée, extraits) ; `etudes/ATLAS-E03/ETUDE.md` (à la lecture : position initiale seule, antérieure à D-141 d'après son propre en-tête). **Non lu** : l'enveloppe `eos` elle-même, la base EOS, les traces. Aucune commande, aucun appel.

**L'arbitrage, tel qu'écrit** : une difficulté exprimée sans question peut être une demande implicite ; EOS contribue aussi à la compréhension de la situation, aux informations manquantes, aux questions diagnostiques et aux hypothèses ; pas de consultation systématique (intention, contexte, valeur ajoutée) ; aucun développement sur ce point pour l'instant.

### 6.1 Effet sur les verdicts, K15-1 et les abstentions

| Objet | Avant D-141 | Après D-141 |
|---|---|---|
| **K15-1** | Ouvert ; ma recommandation et le défaut : « non » (v1.5 §8 ; D-139) | **Défaut et recommandation écartés.** Le principe est arbitré : la demande implicite existe. Il ne dit ni « toujours consulter », ni quand. Critères : §6.4. Aucun nouveau défaut n'est fixé |
| Comportement du candidat jusqu'au rendez-vous | Conforme au défaut | Aucun appel sur une difficulté racontée [V v1.5 §1.5]. C'est un **écart connu** avec l'arbitrage, laissé en place par l'absence de développement. À dire ainsi, pas « conforme » |
| S-5, condition 5 ; RK-2 en ce qu'il la rappelle | G | **G, non étendue ; à réviser après le rendez-vous** |
| RK-2, la distance seule ne déclenche rien ; RK-4 (b) | G ; S ouvert Kris | Inchangés. D-141 vise une difficulté exprimée, pas une distance |
| RK-9 | G provisoire | **G provisoire, plus exposée** si l'on consulte davantage : elle ne couvre que les entrées génériques ou par distance. Une entrée par un mot reste hors champ [V v1.2 §4.1] |
| AR-0 (a), « le joueur demande de l'aide » (ENG-05) | Repris par L1, L4 | **À réexaminer** : formulation plus étroite que D-141. L1 reçoit la demande d'aide de son appelant [D rapport L1-L2] : la définition se fixe en L4. L1 : verdict inchangé |
| A-1, A-2, A-7 | G, à coder | **Inchangés** : A-1 porte sur des demandes explicites, A-2 et A-7 sur la fidélité. Ils n'appliquent pas D-141 |
| A-3 | A | Inchangé |
| Relevé de situation (§3.2) | Ajout recommandé | **Retenu jusqu'au rendez-vous** (jugement) |
| Autres lignes du §1 | — | Inchangées |

**Abstentions d'ENG-09 v1.5 et de S-5**

| Abstention | Effet de D-141 | Avis |
|---|---|---|
| `sans_demande` (condition 5) | Contredite dans son caractère général | Rendez-vous (§6.4). Sa fréquence est mesurable sans développement [V v1.5 §7.3] |
| `mot_plein_jeu` | Aucune : elle évite d'ouvrir un arbre hors sujet | Garder. Le grand jeu reste sans contenu à consulter |
| `green_seul` | Aucune sur la règle. Le secteur ambigu peut être une information manquante | Garder ; cas à porter au rendez-vous |
| `reformulation` (A-7) | Aucune : reformuler n'exprime pas une difficulté nouvelle | Garder. LA-3 (« j'y arrive toujours pas » sans secteur) est à relire sous D-141 |
| Émotion sans demande (condition 3) | Tension : un récit chargé d'émotion peut contenir une difficulté | Garder jusqu'au rendez-vous ; question 2 |
| Refus d'exercice ou de conseil ; clôture | Aucune sur la clôture. Portée du refus sur une consultation pour comprendre : non dite | Garder ; question 4 |
| Question EOS ouverte ; exercice déjà servi (condition 6) | Elles limitent la révision des hypothèses | Garder ; question 5 |
| Grand jeu (v1.5 §1.5) | « Mon drive part souvent à droite », exemple de Kris, **ne peut pas être honoré par EOS dans le conducteur** : aucune compétence au grand jeu [V ENG-05 v1.2 §B5] | À dire à Kris : un déclencheur seul n'y changerait rien |

Pour l'autre exemple, les mots « putts courts » désignent, quand un appel a lieu, une entrée par un mot (`PUT-03`) [V v1.2 TC-39]. L'arbre documenté a plusieurs causes principales et une question d'entrée [D graphrag 02 §4]. Ce que le service rendrait réellement : [I].

### 6.2 Ce qu'EOS devrait fournir, face à ce qu'il fournit

La colonne « devrait » décrit des capacités déduites de D-141 (proposition d'ATHÉNA), sans contenu golfique. [V] porte sur le dépôt, jamais sur le service en fonctionnement.

| Rôle | EOS devrait pouvoir fournir | Vérifié | Déclaré | Inconnu |
|---|---|---|---|---|
| **Compréhension de la situation** | Recevoir plusieurs faits du joueur et leurs conditions ; dire ce qui les relie ou les oppose ; dire s'il ne couvre pas le cas | Le conducteur envoie une intention, un symptôme, des causes, les questions posées, l'index [V ENG-09 v1 §5.2 ; v1.1 RK-1 ; candidat l. 121]. Aucun paramètre de distance [V v1.1 RK-1] ; le complément du modèle n'envoie qu'intention et symptôme [V candidat l. 402] | Graphe indexé par un symptôme ; lieu et matériel prévus dans la fonction proposée, non passés par la v1 du branchement [D graphrag 01, 23] | Toute capacité à recevoir plusieurs observations ; ce que lit l'enveloppe servie |
| **Informations manquantes** | Les nommer, dire lesquelles changeraient le levier, dire quand rien ne manque | Le conducteur traite une question ou un exercice [V candidat l. 280, 293]. Aucune liste d'informations manquantes n'est lue dans les sources consultées | Le manque s'exprime par la question d'entrée, posée s'il reste plus d'une cause principale [D graphrag 02 §4, 01] | Autre forme dans la version en service |
| **Questions diagnostiques** | Une question qui départage, ses réponses, ce que chacune écarte ; un choix tenant compte du déjà dit | Question servie, mémorisée avec son parcours ; réponse appariée aux réponses prévues [V candidat l. 121, 280] | Putting : 10 questions au squelette, 11 déclarées validées en v3.3 [D graphrag 02, 14] ; deux au plus depuis v3.2 [D 12] ; priorité entre questions à égalité : alphabétique à cette date [D 12 §4] | Texte de la fonction en service ; priorité fixée depuis ; questions du petit jeu (contenu absent du dépôt) |
| **Hypothèses** | Les causes encore possibles, leur état, ce qui les renforce ou les écarte, leur révision après un fait contraire ou un essai | Des causes sont transmises d'un tour au suivant dans le parcours [V candidat l. 121] | Causes pondérées ; la version proposée rend une cause à la fois [D graphrag 01, 02] ; état « possible » ou « renforcée », jamais « vérifiée » [D 12] ; règles de la cause transmises au rédacteur [D 14] | Que l'ensemble des causes, leur état et les règles arrivent à la rédaction du conducteur ; toute révision en arrière |
| **Intention** | Servir à comprendre sans pousser d'exercice | Valeurs envoyées : `sentrainer` ou `comprendre` ; S-5 envoie `sentrainer` [V ENG-09 v1 §5.2 ; candidat l. 402] | `raconter` : silence ; `comprendre` : une question au plus puis une explication, sans exercice poussé ; `sentrainer` : peut rendre un exercice [D graphrag 07 §2, proposition] | Comportement servi pour `comprendre` |
| **Couverture** | Secteurs couverts, et absence dite | Grand jeu : aucune compétence au conducteur [V ENG-05 v1.2 §B5] | Putting : 85 notions validées [D graphrag 14] ; 224 nœuds putting et petit jeu [D EX-1F] ; recette : 15 fiches fermées par codes, dont « poser une cause à partir d'une fiche seule » est interdit [D EX-1F §8] | Base lue par `eos.consulter` (QF-G5) ; contenu petit jeu ; écart 85 / 224 ; contenu driving (GJ-0.2 absent [D pilote driving]) |

**Exemple de F02** (ratés qui changent de côté sous pression et disparaissent à l'entraînement) : le squelette documenté porte une question sur le côté et une sur l'enjeu, rattachées à des entrées de symptôme différentes [D graphrag 02 §3-4]. Aucun mécanisme lu ne les combine. Le fond relève de GI et de Kris.

**Point à ne pas manquer** : sous le contrat documenté, classer une difficulté racontée en `raconter` reproduirait le « non » ; la consulter en `sentrainer` peut conduire à un exercice (F01). La détection de l'intention est déclarée hors du graphe, ni écrite ni testée à sa date [D graphrag 07 §2].

### 6.3 Ce que cela ne permet pas de conclure

- Que la contribution attendue par Kris existe aujourd'hui : une question d'arbre sur le putting est documentée ; le reste est partiel ou [I].
- Qu'un déclenchement élargi suffirait : sans constat de sortie réelle (D-4), sa valeur est [H].
- Qu'il faille un nouveau composant ou une nouvelle compétence : `eos` reste la compétence du registre §8 ; aucun code nouveau n'est proposé.

### 6.4 « Consulter ou non » : questions pour le rendez-vous (pas des règles à coder)

**Intention**
1. À quoi reconnaît-on qu'une difficulté racontée demande un accompagnement, et quand s'agit-il seulement de partager ? Qui en juge : le modèle, le code, JEV et CORE ?
2. Quand le récit est surtout une émotion, faut-il d'abord accueillir, consulter sans rien proposer, ou attendre ?
3. Pour une demande implicite, qu'attend-on d'EOS : comprendre, sans exercice ? Que devient l'intention si le joueur demande ensuite un exercice (le parcours garde l'intention initiale [V v1.2 §4.2]) ?
4. Un refus d'exercice ou de conseil interdit-il aussi de consulter pour comprendre ?

**Contexte**
5. Dans un fil déjà ouvert (question en attente, exercice servi, essai rapporté), qu'est-ce qui justifie de reconsulter pour réviser ou abandonner une piste ?
6. Ce qui est déjà connu (conversation, mémoire, données) peut-il rendre la consultation inutile, ou doit-il au contraire lui être transmis ? Quelles données, sous quel avis de SECURITY ?
7. Secteur ambigu ou non couvert : demander, répondre sur savoir du modèle tracé, ou dire l'absence ?

**Valeur ajoutée**
8. Qu'est-ce qui compte comme valeur : une question qui départage et que NILS n'aurait pas posée, une hypothèse de plus, un conseil changé, une cause écartée ?
9. Peut-on l'estimer avant l'appel, ou faut-il distinguer **consulter** et **utiliser** ? Si l'on consulte sans utiliser, que doit retenir la session (aujourd'hui un exercice servi par EOS est enregistré, même non prescrit, hors cas corrigés par A-2 [V v1.2 §4.3 ; v1.5 §2]) ?
10. Quel coût et quelle latence acceptons-nous pour une consultation qui n'apporte rien ?
11. Sur quels cas multitours annotés juger qu'on a consulté à raison ou à tort, dans les deux sens ? Qui valide le fond golfique ?
12. Quand EOS et le modèle divergent, qui l'emporte, et que dit-on au joueur ?

**Préalables utiles au rendez-vous, sans développement** : part des tours en `sans_demande` (QUALYS) ; sorties réelles d'`eos.consulter` en `comprendre` et en `sentrainer` sur messages synthétiques (sous GO) ; réponses de GI sur QF-G5, l'écart 85 / 224 et le petit jeu.

### 6.5 Pour ATLAS (convergence)

La position initiale d'ATLAS-E03 propose un objet unique, le « dossier de situation » [D, hypothèse]. D-141 pose la question de son partage avec EOS : qui tient les faits, les manques et les hypothèses, qui les éclaire. Le relevé du §3.2 ne doit pas devenir un second objet à côté.

### 6.6 Effet sur la suite proposée (tout reste **ouvert**)

| Étape du §3.1 | Effet |
|---|---|
| 1, qualification en cours | Inchangée |
| 2, contrat court unique | Sans le relevé et sans critère de consultation. À écrire seulement sur mandat ; aucun n'est produit ici |
| 3 à 5 (A-1, A-2, A-7 ; correction E-2 ; copie L3) | Inchangées, sous la levée de D-139 par ZEUS. Aucune ne développe le point de D-141 |
| 6, L4 | Ne pas élargir la « demande d'aide ». Soit L4 attend le rendez-vous, soit elle garde la demande d'aide comme entrée isolée, remplaçable ensuite. **Recommandation : la seconde**, écart dit ; **ouvert ZEUS** |
| 7, relevé | **Retenu.** Total DEVOS sans lui : environ 5,75 j [H] ; l'économie n'est que provisoire |
| 8, 9, candidat et campagne | Possibles, en annonçant que le candidat n'applique pas D-141. Avant ou après le rendez-vous : **ouvert Kris** (D-138 : moins de versions) |

- **Signalement à ZEUS** : ENG-09 v1.5 (proposé, non modifié) reste inexact au §1.5 (« un choix produit : K15-1 »), au §7.3 (« éclaire K15-1 ») et au §8 (recommandation et défaut « non ») ; D-139 mentionne le même défaut, remplacé par D-141. À porter dans le contrat unique, ou dans un delta si v1.5 est transmis seul à DEVOS.
- **Prochaine action proposée** : ZEUS remet ce §6 à ATLAS pour le dossier de convergence ; recueille l'ordre entre rendez-vous, L4 et candidat ; QUALYS poursuit sans changement ; aucun développement sur D-141.

### 6.7 Lignes de la v1 corrigées

| Endroit | Correction |
|---|---|
| En-tête | Version v1.1 |
| §0, point 3 | Relevé retiré de la version proposée jusqu'au rendez-vous |
| §1.1, ligne S-5 | Condition 5 à revoir |
| §2, ligne F05 | Plainte sans demande : écart, non plus K15-1 en attente |
| §3.1, après le tableau ; §3.2, tête | Relevé retenu |
| §3.3 | L'essai F05 ne montre pas l'arbitrage |
| §4, dernière puce | K15-1 n'est plus ouvert sur le principe |
| §5, relevé et avenant regroupé ; prochaine action | Renvoi au rendez-vous et au §6.6 |
