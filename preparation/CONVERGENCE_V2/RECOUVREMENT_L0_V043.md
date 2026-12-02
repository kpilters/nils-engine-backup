# REC-L0-V043 — Recouvrement entre la v0.4.2-r étape 2 (avec ENG-09 v1.5) et la v0.4.3

- **Version** : v1, 03/12/2026. **Auteur** : ATHÉNA. **Mandant** : ZEUS (GO 3, D-138, D-139). **Statut** : proposé. Rien n'est arbitré ici ; aucun contrat modifié.
- **Demande** : `qualification/utilisateur/TEST_UTILISATEUR_01_bilan_PO.md`.
- **Lu** : les trois copies de `preparation/CONVERGENCE_V2/copies_branches/` (non qualifiées) ; ENG-09 v1 à v1.5 ; ENG-05 v1.2 à v1.4 et PLAN_V043_v1 ; retour QUALYS ; F5 (étude v1.1, v1.2, méthode, pilote) ; graphrag 02, 07, 12, 14, 23 ; D-135 à D-140 ; `V04_2R/src/selection_v04.js` (`main`).
- **Non lu** : code des branches `eng/v042r-e2` et `eng/v043` (connu par les rapports) ; traces des essais ; banc QR ; sorties de campagnes. Aucune commande, aucun test.
- **Notation** : [V] vérifié dans le fichier cité ; [D] déclaré par la source ; [H] hypothèse ; [I] inconnu. « Jugement » : avis d'ATHÉNA.

## 0. Conclusion

1. **Peu de duplication, mais une couche commune.** L'étape 2 sait lire (tolérance, fil, réponse courte) et ouvrir EOS ; la v0.4.3 sait gérer des questions (filtrer, compter, sortir, reprendre). La seconde a besoin de la première [V ENG-05 v1.3 §6].
2. **Aucune des deux ne répond au cœur de F01 à F03** : juger si l'on en sait assez quand aucune compétence ne propose de question, assembler plusieurs observations, réviser une piste.
3. **Proposition** : ne pas publier l'étape 2 comme version à part. Une seule prochaine version (v0.4.3, famille technique) = étape 2 + part utile de v1.5 + L1 corrigé à L5 + un relevé de situation minimal.
4. **Portée du test de Kris** : il a porté sur l'étape 1 (`demo_selection`, `redaction`), donc sans le lot C ni la v0.4.3 [D D-137, D-138, D-140]. Il ne mesure ni l'un ni l'autre.

## 1. Élément par élément

G = garder (utile, réutilisé). A = absorber par la v0.4.3 (ne pas corriger ni étendre à part). S = suspendre ou retirer.

### 1.1 Étape 2 (livrée, 313/313 [D DEVOS], non qualifiée)

| Élément | Avis | Raison et preuve |
|---|---|---|
| Tolérance orthographique, lexique de demande, réponse courte | **G** | Acquis à préserver (bilan §3). Mots de langue, pas règles golfiques [D rapport, choix] |
| Fil technique, `fil_technique`, « et » en tête (v1.4), `aiguillage@2`, TX-1 à TX-6 | **G** | Socle de la v0.4.3 (secteur, fil, messages précédents) [V ENG-05 v1.3 §6]. La sortie en mémoire demandée au §6 point 1 n'est pas mentionnée au rapport : [I], à confirmer en L3 |
| S-5 ; RK-1 à RK-3, RK-4 (a), (a′), (c), RK-8 | **G** | Seule ouverture d'EOS sans mot magique ; AR-0 s'appuie sur S-5 [V ENG-05 v1.2 AR-0] |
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
| **F05** EOS | Avant : aucun passage utilisé sur 96 tours [D retour QUALYS, B-2]. Restent sans appui même avec A-1 : plainte sans demande (K15-1), grand jeu, question ouverte, exercice servi [V v1.5 §1.5]. Contenu et forme réels d'`eos.consulter` [I] (D-4, QF-G5) ; état « possible / renforcée » et règles de cause documentés [D graphrag 12, 14], leur arrivée jusqu'à la rédaction [I] ; départ : aucun contenu au dépôt [V pilote driving] | Putting et petit jeu : appel probable, utilité non prouvée. Driver et fers : non couverts. Présence d'appels dans les essais : traces à lire (QUALYS) |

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

**Total DEVOS : environ 7 jours [H], fourchette 6 à 9.** Efforts de QUALYS, SECURITY et délais d'import : [I]. Budget de campagne : ordre de 3 USD [H, plan §5], à rechiffrer.

À tout moment, sans développement : constater une sortie réelle d'`eos.consulter` (D-4, question ou exercice, règles et état de cause) sur messages synthétiques ; Kris exécute GJ-0.2 s'il ne l'a pas fait (seul déblocage connu du contenu driver et fers [D pilote driving §5]).

### 3.2 Le seul ajout : un relevé de situation (proposé, **ouvert Kris** avec K-5)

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
- **Plus tôt, F05 seul (ouvert, Kris)** : après les étapes 1 et 3, import de l'étape 2 avec A-1. C'est un essai intermédiaire : import, SECURITY et condition K3-8 à repasser, aucun gain attendu sur F02 ou F03, driver et fers inchangés. Non recommandé si le constat D-4 suffit.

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
- K15-1 (consulter EOS sur une plainte sans demande) ; débrief (P-1) ; D0-v2 ; requête en flux.

## 5. Arbitrages et contradictions

| Pour | Point (tous **ouverts**) | Recommandation |
|---|---|---|
| ZEUS | D-139 : lever la suspension pour A-1, A-2, A-7 seulement ; A-3 reporté en L4 | Oui |
| ZEUS, Kris | **Contradiction** : la qualification de v0.4.2-r est préalable à celle de v0.4.3 (E5 §B19, D-115, v1.3 §4), K3-8 est non conforme (D-136), et une version unique ne rejoue pas l'étape 2 à part | Préalable remplacé par : campagnes de l'étape 1 closes et étape 2 acceptée hors ligne |
| Kris | RK-4 (b) (K3-5-1-r) | Retirer |
| Kris | Relevé de situation, avec la consigne K-5 | Oui, sans mémoire nouvelle |
| Kris | **Contradiction** : D0-v2 due avec la v0.4.3 (K3-2) contre D-138 | Reporter après la version |
| Kris (au gel) | Avenant regroupé : K-5, K-8, K-9 avec `diag` et `observe`, L-8 bis, remplacement A-1, `provenance@2` (K13-1), `comprehension@4`, relevé | Une seule soumission |
| Kris | Q-D (« je ne sais pas ») | Défaut inchangé |
| ZEUS | ENG-05 v1.4 réserve « v1.5 » au contrat du débrief ; l'arbitrage E-2 a besoin d'une version | Le contrat unique prend v1.5, le débrief passe à la suivante |

**Prochaine action proposée** : ZEUS recueille les deux arbitrages qui conditionnent le développement (ordre des préalables, relevé de situation), puis mandate ATHÉNA pour le contrat unique ; QUALYS poursuit la qualification sans changement.
