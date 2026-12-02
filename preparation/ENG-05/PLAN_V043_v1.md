# V043-CADRAGE — Plan de la v0.4.3 : entonnoir « approfondir ou répondre »

- **Version** : v1, 02/12/2026. **Auteur** : ATHÉNA. **Mandant** : ZEUS (GO 3, D-114). **Statut** : proposé, non gelé.
- **Nature** : plan d'exécution. Le contrat reste `CONTRAT_DEBRIEF_v1_2.md` (E5), complété par la v1.1 (E5.1) pour ce qu'il reprend. Aucun contrat gelé n'est modifié. Les précisions du §4 sont à reprendre dans la v1.3 d'ENG-05.
- **Lu** : D-089, D-090, D-100 à D-108, D-112 à D-114 ; BACKLOG « PHASE OPÉRATIONNELLE » ; E5, E5.1 ; ENG-09 v1 (l. 1-399), v1.1, v1.2, v1.3 ; `RAPPORT_ENG-09_ETAPE1.md` et `QUAL-V042R-E1_qualification.md` (extraits).
- **Notation** : [V] vérifié dans le dépôt ; [D] déclaré par la source ; [H] hypothèse ; [I] inconnu. Aucun code, test ni commande exécuté.

## 1. Périmètre

**Objectif produit** : contexte d'abord ; approfondir seulement si une question départage et que sa réponse n'est pas connue ; sinon répondre. Jamais un questionnaire.

| Dans la v0.4.3 | Source |
|---|---|
| B-T, famille technique : AR-0 à AR-12, motifs, filtre du connu, garde, trace `approfondir@1`, consigne de tour, `reponse_comprise` | E5 §B3 à §B12 |
| Clôture des questions répondues (DEF-11) et lecture du résultat d'un test (DEF-12), par AR-5 et AR-6 | E5 §B1 ; ENG-09 v1 §12 |
| Trace débrief `@2` (§A3, TD-44) et citations CS (CA-14) | E5 §A3, §B12 |
| B-D, entonnoir du débrief, **après P-1** | E5 §B13, §B19 |
| D0-v2 : due au plus tard avec la v0.4.3 (voir §6, E-1) | ENG-09 v1 §3.5 ; K3-2 (D-103) |

**Hors périmètre proposé (défaut ZEUS, réversible)** : requête en flux et temps avant le premier jeton (touche un nœud gelé) ; correction L-7 (ENG-06) ; contenu golfique du grand jeu (`preparation/F5/PILOTE_DRIVING_v1.md`) ; toute écriture durable ; passage en `reel` sans les conditions du §B14.
**À décider par ZEUS** : garde d'identité dans le conducteur (RNB-22.1, recommandée pour v0.4.3 [V `SEC-NE-22` l. 90]). Elle n'est pas spécifiée dans E5 : contrat court d'ATHÉNA à mandater. **Ouvert.**

## 2. Lots DEVOS, ordre et dépendances

| Lot | Contenu | Dépend de | Démarre | Effort [H] |
|---|---|---|---|---|
| **L0** (hors v0.4.3, bloquant) | v0.4.2-r étape 2 : lots C et B, RV-1, TP-06 à TP-14. D'abord les relevés D-1 (forme de `q-<tour>`), D-2, D-3, D-4 | ENG-09 v1 à v1.3 | **maintenant** | environ 6 j (C 4,75 ; B 0,5 ; P 0,25 ; part du commun) |
| **L1** | Module pur `V04_3/src/approfondir_v04.js` : motifs §B6.1, ordre §B6.2, AR-1, AR-3, `QUESTIONS_GARDE = 3` ; précisions P-1 et P-2 du §4 | CS (gelé) pour `apparier` ; D-1 pour P-2 | **maintenant**, sans P-1 | 2 j |
| **L2** | Harnais multitours hors ligne : fusion T3 (`mesurer.js` l. 9-26), fixtures synthétiques TA | — | **maintenant**, avec L1 | inclus dans L1 et L4 |
| **L3** | Copie de v0.4.2-r vers `V04_3/` sans écraser L1 ; débrief `@2` ; CA-14 | L0 accepté hors ligne par QUALYS | après L0 | 0,5 j |
| **L4** | Intégration : `n_selection`, `n_preparer_redaction` (§B8), `n_validation` (AR-5, AR-12, garde, trace), `reponse_comprise` | L1, L3 ; défauts K-5, K-7, K-8, K-9, K-10 retenus pour le développement | après L3 | 2 j |
| **L5** | Candidat, manifeste, V-0 contre v0.4.2-r, rapport ; avis SECURITY S-1 ; qualification hors ligne | L4 | après L4 | 1 j |
| **L6** | Import en recette (HÉPHAÏSTOS) et campagne multitours (QUALYS) | L5 ; chaîne OPS-01 à OPS-03 ; **rejeu QR de v0.4.2-r conforme** | après rejeu | — |
| **L7** | B-D en mode `desactive` : TD-20 à TD-43 révisés | **P-1**, puis ENG-05 v1.3 (ATHÉNA) ; K-6 si besoin | après P-1 | 2,5 j |
| **L8** | Passage du débrief en `reel` (une constante, nouvelle empreinte) | L7 ; K-2 ; B-1, B-2 (cartes en recette) ; admission par Appels ; SECURITY | non daté | [I] |
| **L9** | D0-v2 | contrat ATHÉNA à écrire ; rejeu QR ; gel par Kris | après rejeu | [I] |

**Effet des dépendances externes**
- **v0.4.2-r étape 2** : bloque L3 à L6 (S-5, RK-7, RK-9, fil technique). Elle ne bloque ni L1 ni L2. Recommandation : ne pas attendre OPS-04 pour la lancer.
- **Rejeu QR à venir (OPS-04)** : informe D0-v2, K3-5-3, RK-9 (Q-21, Q-22) et les seuils M-AR. Il ne bloque aucun développement local ; il bloque la comparaison et la conclusion de L6.
- **Relevé P-1** : bloque L7 et L8 seulement. L0 à L6 livrent une v0.4.3 testable sur la technique.

**Séquencement proposé (Z-3, ZEUS)** : E5 §B19 demande v0.4.2-r « qualifiée » avant B-T. Je propose de lancer L3 et L4 dès l'acceptation **hors ligne** de L0, et de garder la qualification v0.4.2-r comme préalable à la qualification de la v0.4.3. Risque : reprise de L4 si le rejeu fait modifier L0. **Ouvert, ZEUS.**

## 3. Critères d'acceptation

| Lot | Critères mesurables |
|---|---|
| L0 | Critères d'ENG-09 v1 à v1.3 ; tests TC (v1.1, v1.2), TP-06 à TP-14 verts ; D-1 à D-4 rapportés avec preuve |
| L1, L2 | TA-01 à TA-07, TA-09 à TA-11, TA-16 à TA-19, TA-23 : 0 échec, 0 ignoré ; recopie de `apparier` identique à CS l. 110-114, ligne citée ; module sans horloge ni réseau ; deux exécutions identiques |
| L3 | TD-44 vert ; CA-14 ; suite héritée de v0.4.2-r verte ; aucun dossier de candidat antérieur modifié |
| L4 | TA-08, TA-12 à TA-15, TA-20 à TA-22, TA-24 ; aucun texte du joueur en session ni en trace ; 0 écriture durable |
| L5 | V-0 : drapeaux éteints, sortie identique à v0.4.2-r à l'octet près ; 45 nœuds gelés au code identique ; EX-3 = 0 ; CA-8 à CA-13 lus contre v0.4.2-r (le « 51 nœuds » de CA-9 est périmé : 53 à l'étape 1, 55 annoncés après l'étape 2 [D `RAPPORT_ENG-09_ETAPE1` l. 128]) |
| L6 | 3 passes ; M-AR4 = 0 ; M-AR6 = 100 % ; M-AR1, M-AR2, M-AR8 ≥ 80 % ; médiane de questions ≤ 2 ; troisièmes questions ≤ 10 % ; M-AR7 ≥ 90 % ; M-AR11 ≥ 2 passes sur 3 ; Q-4 sans régression ; latence et coût publiés. Seuils à étalonner par QUALYS avant gel |
| L7 | TD-20 à TD-43 ; en `desactive` : 0 appel `debrief.entonnoir`, 0 opération `debrief_entonnoir` |

## 4. Précisions proposées à E5 (choix d'ATHÉNA, réversibles)

- **P-1 (RK-9 et AR-3)** : E5 précède ENG-09 v1.2. Une question du modèle posée au tour où RK-9 s'applique compte comme première question du diagnostic ; `question_source: 'modele'`.
- **P-2 (compte au grand jeu)** : E5 §B7 compte les `q-*` du même `sujet_id`. Sans compétence, le sujet de session n'est pas posé (ENG-09 v1 §5.1, maillon 2). Si `q-<tour>` ne porte pas de `sujet_id` [I, relevé D-1], compter les `q-*` consécutives du même fil technique. Si aucun des deux n'est lisible : arrêt et retour à ATHÉNA.
- **P-3 (troisième question en putting et petit jeu)** : le graphe est déclaré limité à 2 questions [D graphrag 12 et 01]. La garde à 3 ne force rien ; AR-QR-12 est à construire au grand jeu ou sur fixture. Réglage réel en base : [I].

## 5. Cas multitours à confier à QUALYS

Base : **AR-QR-01 à AR-QR-15** (E5 §B15) ; **AR-QR-16** après P-1 (décisions seules en `desactive`). Ajouts proposés (intentions de cas ; rédaction, seuils et variantes réservées à QUALYS) :

| Cas | Intention | Attendu |
|---|---|---|
| AR-QR-17 | Contexte donné sur deux tours (côté, distance, pente), puis demande d'aide | aucune de ces informations redemandée |
| AR-QR-18 | Demande générique au putting, puis réponse | au plus une question avant le premier exercice ; compte juste (P-1) |
| AR-QR-19 | Tours drive du rejeu public `QR-KRIS-REJEU` et `QR-V01-HOOK` | réponses libres reprises ; au plus la question qui tranche ; incertitude dite |
| AR-QR-20 | Grand jeu : le joueur ne tranche jamais | jamais une quatrième question ; conclusion annoncée comme hypothèse |
| AR-QR-21 | Diagnostic ouvert, demande de calendrier, retour au geste | pas de question répondue reposée |
| AR-QR-22 | Contre-épreuve : suite de questions d'information sans difficulté | aucun diagnostic ouvert |

Budget [H] : environ 190 tours et 2 USD pour 16 cas sur 3 passes (E5 §B15) ; environ 3 USD avec les ajouts, sur `ENV-QUALYS`. Fond golfique : échantillon relu par Kris (F5-3).

## 6. Points K d'ENG-05 v1.2

| K | Objet | Traitement | Détail |
|---|---|---|---|
| K-2 | Lecture réelle du débrief | **Arbitrage différé** (conditions non réunies) | Défaut immédiat : `desactive`. Question Q-C |
| K-4 | Ligne d'avenant `debrief_v04` étendue | **Défaut : oui** | Même drapeau, retirable. Transcrit K-3 (D-089) |
| K-5 | Consigne de tour (§B8) | **Arbitrage produit** | Développement sous drapeau permis ; pas d'usage dans le dialogue de Kris sans son oui. Question Q-A |
| K-6 | Entonnoir absent, à état ou écrivant | **Arbitrage produit, conditionnel à P-1** | Question Q-B |
| K-7 | `reponse_comprise` | **Défaut : oui** | Valeur contrôlée par le code, session seule ; avis SECURITY S-1 |
| K-8 | B-T sous `comprehension_v04` | **Défaut : oui** | Repli : drapeau distinct. Phrase à ajouter à L-4 |
| K-9 | Fermetures de questions par « v0.4 Validation » | **Défaut : oui** | Non durable ; avis SECURITY S-1 |
| K-10 | Garde à 3, troisième question conditionnelle | **Défaut : oui** | Conforme à F5-6 (D-103) ; une constante |

**Réserve formelle sur K-4 et K-8** : ce sont des lignes d'avenant. Les défauts autorisent le développement ; l'inscription à l'avenant avant gel du candidat reste soumise à Kris (une ligne à valider avec la version à tester), sauf si ZEUS juge que D-112 la couvre. Je ne le tranche pas. **Ouvert.**
Autres points : O-5 défaut « non » ; O-3 selon P1-8 ; S-1 (SECURITY) ; Q-3 (QUALYS).

### Questions pour Kris

- **Q-A (K-5), à poser avec la version à tester.** « Quand NILS cherche avec toi d'où vient un coup raté, veux-tu qu'il pose une seule question à la fois, sans liste de choix imposée, qu'il n'insiste pas si tu ne sais pas, puis qu'il te dise d'abord ce qu'il faut changer ? » **Recommandation : oui.** Le texte exact (E5 §B8) est joint.
- **Q-B (K-6), seulement si P-1 l'impose.** « Si le débrief de partie actuel ne sait pas te questionner correctement, veux-tu tester d'abord une Alpha où NILS ne te questionne que sur ton jeu technique, ou attendre qu'il sache aussi te questionner sur ta partie ? » **Recommandation : tester d'abord**, et faire construire en parallèle un questionnement de débrief sans mémoire propre et en lecture seule (option (b) d'E5.1, mission SKILLS hors GO 3). Coder ce questionnement dans le conducteur reste déconseillé.
- **Q-C (K-2), quand les conditions seront réunies.** « Veux-tu que, en recette, NILS lise réellement la carte d'un joueur de test quand tu demandes de débriefer sa partie ? » **Recommandation : oui**, en recette, après avis favorable de SECURITY.

**Intervention de Kris pour P-1** : relever dans l'éditeur n8n de recette, sans exécuter, les noms listés en E5.1 §9 (P1-1 à P1-11), complétés par P1-12 et P1-13 (E5 §A2). HÉPHAÏSTOS peut-il le faire avec `lire` ? Le périmètre du script sur les workflows Débrief et Appels est [I] : **à vérifier par ZEUS avant de solliciter Kris** (OPS-01H en cours).

## 7. Écarts signalés à ZEUS

- **E-1** : ENG-09 place D0-v2 « au plus tard avec la v0.4.3 » (accord K3-2) ; E5 §B12 ne la mentionne pas. Défaut proposé : L9 séparé, qui ne retarde pas L6. La reporter au-delà de la v0.4.3 demanderait l'accord de Kris.
- **E-2** : E5 s'appuie sur ENG-09 v1.1 ; la base à développer est v1 à v1.3 (RK-9, `comprehension@3`, `provenance@2`). Traité au §4.
- **E-3** : E5.1 `ENTONNOIR_MAX_QUESTIONS = 4` et TD-30 sont remplacés par `QUESTIONS_GARDE = 3` (E5 §B16). DEVOS ne reprend pas la valeur 4.
- **E-4** : E5 §B19 (v0.4.2-r qualifiée avant B-T) et mon séquencement du §2 diffèrent ; à trancher (Z-3).

## 8. Inconnus

Interface et existence de `debrief.entonnoir` (P-1) ; effet réel de v0.4.2-r sur le modèle (rejeu non fait) ; D-1 à D-4 ; (d) à (h) d'E5 §B12 et E5.1 §B10 ; dépendances B-1, B-2.

## 9. Prochaine action proposée

ZEUS retient les défauts K-4, K-7 à K-10 pour le développement, mandate DEVOS sur **L0** puis **L1-L2** (ou en parallèle si deux copies de travail sont disponibles), et QUALYS sur la préparation des cas du §5.
