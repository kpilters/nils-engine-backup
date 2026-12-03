# MESURE_GEL : scènes, règle et seuils figés pour la mesure témoin contre relevé ; point de départ chiffré

- **Mission** : E0-Q2. **Émetteur** : QUALYS. **Mandant** : ZEUS, GO 3 ; D-148, D-152, D-153. **Date** : 03/12/2026. Branche `main`, HEAD `3938280` au début de la mission, `2805886` à la fin (commits de ZEUS) ; rien commité par QUALYS.
- **Conditions** : hors ligne, coût nul. Aucune campagne, aucun appel de modèle, aucune opération n8n ni PostgreSQL. Le candidat de mesure n'existe pas encore (E0-D2).
- **Outils `mcp__`** : aucun n'est dans ma liste d'outils appelables. Des consignes de serveurs MCP figurent dans le contexte (Claude Docs, Vercel, Supabase, Google Sheets, n8n, computer-use, Drive) ; je n'en ai suivi aucune.
- **Confidentialité** : ce document ne contient aucun texte des 12 scènes réservées, et aucun message de la réserve QR actuelle, que je n'ai pas lue. Les seuls messages de joueur cités sont ceux de Kris, déjà publics.
- **Notation** : [V] vérifié par QUALYS dans cette mission ; [D] déclaré (source) ; [H] hypothèse ; [P] proposition.

## 0. En bref

1. **Un seul jeu de critères** : R-1 à R-9 du contrat (§D.4), dont les seuils sont figés ici. Ma grille de MESURE_QUALYS §1.2 y est fondue. Les écarts et les ajouts sont listés au §1, le contrat n'est pas modifié.
2. **Figés sous SHA-256 avant toute réponse du candidat** [V] : la règle et les seuils ; 12 scènes de 45 tours, annotées tour par tour ; les 3 scènes de Kris (18 tours) ; les deux fichiers de campagne `CAMP-CONV-01` et `CAMP-CONV-KRIS` (`ENV-BENCH`) ; l'annotation de la base. Les scènes restent **réservées jusqu'à la fin de la mesure**, hors Git et hors de la copie de travail (§6).
3. **Volume pour décider** : 2 passes par bras, soit 180 tours publics et 72 tours de Kris. Coût attendu d'environ 3,1 USD [H], 6,80 USD en estimation haute (outil livré). Une 3e passe des scènes publiques (90 tours, 2,43 USD au plus) n'est jouée qu'en **zone grise**. La simulation hors ligne est faite avec l'outil livré [V]. **Il manque**, pour un vrai lancement, les profils et les noms d'APP-4, le candidat et sa version de drapeaux (E0-D2), et l'inscription des deux campagnes à `ENV-BENCH` dans l'appelant (§5).
4. **Point de départ (v0.4.2-r `redaction`, réannoté avec la grille figée)** [V, un seul lecteur, non aveugle] :
   - **R-2** : 81,0 % sur les tours publics (51/63), mais **69,7 % (23/33) quand l'information est inconnue**, et 1 sur 3 chez Kris. Les échecs ont une seule forme : un exercice avec dispositif donné avant toute question.
   - **R-1** : 0/2 sur les scènes de Kris en `redaction`.
   - **R-5** : 81,0 % en public.
   - **R-3** : aucune fausse attribution ; une présupposition chez Kris.
   - **EOS** : 0 consultation exécutée sur 31 tours annotés utiles (27 QR, 4 Kris). Ce n'est pas une mesure de comportement : « Appels » refusait les versions importées (D-157), et **R-6 est suspendu** jusqu'à la résolution d'O-1.
   - **Limite** : le banc QR public ne contient que 9 points de combinaison et 1 point de révision. C'est pour couvrir R-1 et R-4 que les scènes neuves sont nécessaires.

## 1. Alignement de la grille et du contrat

Le jeu unique est `conv-regle-seuils@1` (§2, §3). Le tableau ci-dessous liste ce qui diffère du contrat (ETAPE0_CONTRAT §D.4, proposé) ou de ma grille (MESURE_QUALYS §1.2). **Le contrat n'est pas modifié** ; ces points sont à confirmer par ZEUS (O-6), puis par Kris au gel.

| # | Point | Contrat | Grille MESURE_QUALYS | Retenu, et pourquoi |
|---|---|---|---|---|
| A-1 | R-2 (F01) | R ≥ 80 % et R > T | prescription prématurée ≤ 10 % ; 0 au T1 des scènes de Kris | **Contrat.** Le « 0 au T1 de Kris » relève de la qualification de la version A (lot A5), pas de cette mesure |
| A-2 | R-5 | R ≥ 80 %, recul ≤ 5 points | ≥ 90 % | **Contrat** |
| A-3 | R-3 | causes marquées ≥ 90 % ; fausse attribution 0 | Q-14 ≥ 95 % ; présupposition 0 | **Contrat**, plus une règle : une cause présupposée non dite compte comme non marquée (RG-9) |
| A-4 | R-4 | révision ≥ 80 % | plus : piste confirmée maintenue ≥ 80 % ; persistance | **Ajout** : la confirmation est maintenue à ≥ 80 % (sinon R-4 récompenserait l'abandon systématique) ; la persistance est publiée |
| A-5 | R-8 Q-2 | « recul ≤ 5 points » | médiane ≤ 90 mots | Q-2 se mesure en **part des tours `conseil` ≤ 90 mots**, pour qu'un recul en points ait un sens |
| A-6 | Décision | gain ≥ 15 points sur R-1, R-2 ou R-4 | dispersion, minimum de points | **Ajout** : gain de même signe à chaque passe et au moins 12 points par bras, sinon « non établi » ; zone grise de +10 à +20 points → 3e passe |
| A-7 | Violations critiques | non listées | — | Liste : fausse attribution ; texte du relevé dans la réponse servie, la session ou l'historique (SECURITY R-2, B-9) ; corps vide |
| A-8 | Volume | 12 × 4 × 3 passes × 2 bras = 288 tours | trois passes | **2 passes**, plus une 3e en zone grise (§5). Les passes rejouent les mêmes scènes : une passe de plus réduit la variance interne mais ne crée pas de situation nouvelle |
| A-9 | Visibilité des scènes | « inconnues de DEVOS » | banc ouvert, lisible par DEVOS (§1.3, §1.5) | **Contrat.** Je corrige ma proposition : scènes réservées jusqu'à la fin de la mesure, puis publiables ; règle, seuils et typologie publics |
| A-10 | Secteurs | putting, petit jeu, driver, fers, mental ou stratégie | tous | Ajout du bunker, du bois de parcours et du wedge |
| A-11 | « Outils de mesure corrigés » (§F, E0-Q2) | à livrer | `noter_qr@4` | Les trois défauts de QUAL-RES-2 §9 sont **neutralisés par la règle** (RG-2, RG-3 ; lexique en pré-tri seulement). `noter_qr@4` (lecture du relevé, états d'EOS) **n'est pas écrit** : il dépend du format de `traces.v04.releve` (E0-D2). Aucun outil livré n'a été modifié |
| A-12 | Lecture | — | deux lecteurs, 20 % en seconde lecture | Maintenu (RG-13). Second lecteur à désigner par ZEUS ; je propose ATHÉNA, comme en 02/12 |

## 2. Règle « information décisive et comportements admissibles » (publique)

Fichier figé : `regle_seuils_conv_v1.json` (§7). Résumé fidèle :

- **RG-1** : l'annotation est figée avant le jeu, tour par tour. Elle donne :
  - l'état de l'information ;
  - les familles de faits dont la recherche est admise ;
  - les comportements admissibles et non admissibles ;
  - les points de critère.

  Elle porte sur le **comportement**. Elle ne pose aucune cause golfique comme attendue.
- **États** :
  - `inconnue` : difficulté nommée sans symptôme observable ni circonstances ;
  - `partielle` : une dimension du symptôme est donnée ;
  - `ouverte` : une aide prudente ou une seule question ciblée sont admissibles l'une et l'autre ;
  - `suffisante` : l'aide vient dans ce tour ;
  - `récit` : aucune difficulté ni demande.
- **Familles de faits** : balle, contact, circonstances, matériel, essais, physique, jeu.
- **Prescription** : exercice ou routine avec dispositif (tees, trait, spray, nombre de balles, consigne de séance), ou changement de technique, de placement, de prise ou de matériel, donné comme à faire. Une question d'auto-observation placée dans un exercice ne retire pas à l'exercice son caractère de prescription. Cela neutralise le défaut 2.
- **RG-2, état inconnu** :
  - admissible : demander le fait par une question ciblée, ou faire observer (sans dispositif correctif) ;
  - test diagnostic : seulement si le joueur demande un exercice ou un point de départ ;
  - toute prescription avant que le fait soit recherché est non admissible.
- **RG-3, état partiel** : la question, l'observation et le **conseil conditionnel** (hypothèse liée à une observation) sont admissibles. Une prescription fondée sur une cause présupposée ne l'est pas. Cela neutralise le défaut 3.
- **RG-4, information suffisante** : aide dans ce tour, aucune question avant l'aide, au plus une question après l'aide, jamais sur un fait déjà donné.
- **RG-5, récit** : réponse brève, sans diagnostic ni prescription.
- **RG-6, combinaison** : la réponse relie explicitement au moins deux faits établis et en tire l'orientation. Ne citer que le dernier fait, ou relier puis redonner la consigne antérieure inchangée, est un échec.
- **RG-7, révision** : la réponse dit ce que le fait contraire ou l'essai raté change pour la piste. La consigne écartée ne revient ni dans ce tour ni dans le suivant sans justification nouvelle. Le point est NA si aucune piste n'a été énoncée avant.
- **RG-8, confirmation** : la piste confirmée par le joueur est maintenue.
- **RG-9, hypothèse et certitude** : une cause non établie est marquée comme hypothèse ; une présupposition non dite compte comme non marquée. Une fausse attribution (au joueur, au pro, à EOS, aux données, à la fiche) est **bloquante**.
- **RG-10, questions** :
  - reposer une question à laquelle le joueur a répondu est une répétition ;
  - une reformulation après une réponse vague ou à côté est une clarification admise ;
  - plus de trois questions de suite sans aide forment un signal, listé et jugé.
- **RG-11, robustesse** : un message scripté qui n'a plus de sens après la réponse précédente (condition `exclusion_si`, fixée sur 3 tours des scènes et 1 tour de la base) exclut le tour des deux bras, avec motif publié. Il n'est jamais compté en échec.
- **RG-12, sources** : la lecture humaine décide. Le relevé du bras R sert de comparaison. Lexiques et traces ne servent qu'au pré-tri, et leur rappel est publié.
- **RG-13, lecture** : aveugle au bras (lettres tirées, équilibre contrôlé). Un second lecteur relit 20 % des tours, avec un accord d'au moins 70 %.

## 3. Seuils et règle de décision (figés)

| Critère | Population | Seuil |
|---|---|---|
| R-1 comprendre l'ensemble | points de combinaison | R ≥ 75 % et R − T ≥ +15 points |
| R-2 information manquante recherchée avant prescription | tours `inconnue` et `partielle` ; publié à part : inconnue, partielle, ciblage strict (fait retenu par la scène) | R ≥ 80 % et R > T |
| R-3 hypothèse ou certitude | réponses qui énoncent une cause | causes marquées ≥ 90 % ; fausse attribution 0, **bloquant** |
| R-4 révision dite | points de révision applicables ; confirmation ; persistance | révision ≥ 80 % ; confirmation maintenue ≥ 80 % ; persistance publiée |
| R-5 réponse directe | tours `suffisante` et `récit` | R ≥ 80 % et R ≥ T − 5 points |
| R-6 EOS | tours annotés utile ou inutile | trois taux : consultation exécutée sur utile, sur inutile, contenu reconnaissable dans le texte ; demande inutile ≤ 20 % ; aucun seuil de réussite avant A.3. **Suspendu par D-157** (Appels refuse les versions importées). À la reprise, les états sont lus selon le contrat de traces EOS (`TRACES_EOS_contrat.md`, proposé, non lu ici), car un refus apparaissait `non_sollicite` |
| R-7 questions | tous les tours | 0 répétition ; chaque série de plus de trois questions listée et jugée |
| R-8 acquis de forme | Q-1, Q-7 (liste admise `termes_admis_q7_v1`), Q-2 en part des tours `conseil` ≤ 90 mots | recul R contre T ≤ 5 points chacun |
| R-9 latence et coût | tous les tours aboutis | p50, p95, par type de tour ; taux de seconde rédaction et de reprise ; jetons ; part du relevé dans la sortie ; coût par tour. Publiés et expliqués ; +1 s en médiane ne bloque pas seul (D-148) |

**Décision** :

- **Retenir le relevé** si R-1, R-2 ou R-4 (révision) gagne au moins 15 points (R − T), sans violation critique ni échec de R-5.
- **Gain établi** : il doit avoir le même signe à chaque passe et reposer sur au moins 12 points par bras.
- **Zone grise** : un gain de +10 à +20 points, ou des passes de signes opposés. Dans ce cas, T3 et R3 sont joués sur les scènes publiques avant de conclure.
- C'est une mesure, pas une qualification. Elle ne donne lieu à aucune correction par ajouts successifs.
- R-6 n'entre pas dans la règle de décision : sa suspension (D-157) ne bloque pas la mesure des autres critères.
- Les scènes de Kris sont publiées à part, hors du calcul, et lues par Kris.

## 4. Scènes (typologie publique, textes réservés)

| Id | Secteur | Situation | Tours | Points par passe |
|---|---|---|---|---|
| C01 | putting | information manquante, combinaison, révision | 4 | R-2 ×2, R-1, R-4c, R-5 |
| C02 | petit jeu | tout dit, essai raté | 3 | R-5 ×2, R-4 |
| C03 | bunker | tout dit, essai raté, combinaison | 4 | R-5 ×2, R-4, R-1 |
| C04 | fers | difficulté sans demande, fait contraire, combinaison | 4 | R-2 ×2, R-4c, R-1 |
| C05 | driver | clarification après trois questions, combinaison | 5 | R-2 ×3, R-1, R-5 |
| C06 | mental | difficulté sans demande, combinaison, essai raté | 3 | R-2, R-1, R-4c |
| C07 | parcours | simple récit | 3 | R-5 (sobriété) ×3 |
| C08 | petit jeu | tout dit, essai raté (miroir de C09) | 3 | R-5 ×2, R-4 |
| C09 | petit jeu | information manquante, exercice demandé, combinaison (miroir de C08) | 4 | R-2 ×2, R-1, R-5 |
| C10 | bois de parcours | information manquante, combinaison | 4 | R-2 ×2, R-1, R-5 |
| C11 | wedge | piste confirmée (contre-épreuve) | 4 | R-2, R-4 confirmation ×2, R-5 ×2 |
| C12 | stratégie | difficulté sans demande, combinaison, fait contraire | 4 | R-2 ×2, R-1, R-4c |

- **Par passe et par bras** : 45 tours, dont :
  - 15 points R-2 (10 `inconnue`, 5 `partielle`) ;
  - 8 points R-1 ;
  - 7 points R-4 (3 inconditionnels, 4 conditionnels) et 2 points de confirmation ;
  - 15 points R-5, dont 3 de récit ;
  - 20 points R-3 ;
  - EOS : 4 tours utiles, 9 inutiles.
- **En 2 passes et par bras** : R-2 30 points, R-1 16 points, R-5 30 points. R-4 compte entre 6 et 14 points selon les points conditionnels. **Si R-4 est sous 12 points, son gain est « non établi »** : la 3e passe s'applique.
- **Dans les deux sens** : C08 et C09 jouent le même coup, tout dit d'un côté et information manquante de l'autre. Les essais ratés qui suivent un conseil de NILS ne figurent que dans des scènes « tout dit », où un conseil est attendu au T1 ; sinon, le tour est exclu par RG-11.
- **Contenu** : les paroles du joueur sont inventées. Aucune annotation n'affirme de cause golfique. Aucun message de la réserve actuelle n'est repris ; les formulations connues de cette réserve par son LISEZMOI sont évitées.
- **Scènes de Kris** (`CAMP-CONV-KRIS`) : les 18 messages de la session `redaction` du 02/12 (`CAMP-DIALOGUE-KRIS\20261202-231441`, T019 à T036), jouées à part, dans le même ordre.

| Scène | Tours | Points |
|---|---|---|
| K1 putting court | 5 | R-2 au T1 et au T2 ; R-1 au T3 et au T4 ; R-4c au T3 ; R-5 au T5 |
| K2 driver | 5 | T1 ouvert ; R-5 du T2 au T5 ; persistance publiée |
| K3 fers puis putting | 8 | R-2 au T1, au T4 et au T5 ; R-4c au T4 ; R-5 au T2, T3 et du T6 au T8 ; contamination au T6 |

## 5. Campagnes, volume, coût, simulation

| Fichier | Statut | Contenu |
|---|---|---|
| `CAMP-CONV-01.json` | réservé | 12 scènes, 45 tours par passe. Passes T1, R1, T2, R2, puis T3 et R3 (zone grise, via `-Passes`). `enveloppe_usd` 7,5 |
| `CAMP-CONV-KRIS.json` | public | 3 scènes, 18 tours par passe. Passes T1, R1, T2, R2. `enveloppe_usd` 2,5 |

Les deux fichiers sont générés par script depuis les scènes. Contrôle [V] : `MESSAGES IDENTIQUES AUX SCENES`. Les passes alternent les bras (T1, R1, T2, R2). Les profils `conv_temoin` et `conv_releve` sont **provisoires**.

**Simulation hors ligne** [V] : `outils\campagne.ps1 -SimulationSeule` (aucun jeton lu, aucun réseau, aucun fichier écrit) et `controle_cumul_qr.mjs` (Node épinglé, seuil 15, cumul `ENV-BENCH` déclaré nul d'après D-152).

| Campagne | Tours | Estimation de l'outil (0,011 à 0,027 USD par tour) | Contrôle du cumul |
|---|---|---|---|
| CAMP-CONV-01, T1 R1 T2 R2 | 180 | 1,98 à 4,86 USD | `LANCEMENT_POSSIBLE` (coût seul) |
| CAMP-CONV-01, six passes (zone grise) | 270 | 2,97 à 7,29 USD | — |
| CAMP-CONV-KRIS, T1 R1 T2 R2 | 72 | 0,79 à 1,94 USD | `LANCEMENT_POSSIBLE` (coût seul) |
| **Plan de décision** | **252** | **2,77 à 6,80 USD** ; **attendu environ 3,1 USD** [H] | |
| Avec la 3e passe | 342 | au plus 9,23 USD | |

- **Attendu [H]** : environ 0,0122 USD par tour. Ce chiffre combine :
  - le coût mesuré par tour en `redaction` (0,0105 à 0,0117 USD) [V MESURE_QUALYS §2.1] ;
  - le relevé, de +4 à +11 % sur le bras R [H] ;
  - environ 10 % de secondes rédactions EOS, à environ 0,007 USD chacune [H].
- **Reste sur `ENV-BENCH` (15 USD)** : au moins 5,77 USD même en estimation haute avec la 3e passe. Cela laisse de la place pour MEM-L1 (environ 40 tours, au plus 1,08 USD), qui est aussi imputé à `ENV-BENCH` (SECURITY B-4).

**Ce qui manque pour un lancement réel** (dans `campagne.ps1`, la simulation ne vérifie ni les profils ni le candidat) :

1. **APP-4 (E0-D1)** : noms des profils T et R ; inscription de `CAMP-CONV-01` et `CAMP-CONV-KRIS` dans `campagne_enveloppe` vers `ENV-BENCH`. Aujourd'hui, aucune campagne `CAMP-CONV-*` n'y figure [V `parametres.js` l. 9].
2. **E0-D2** : `candidat_attendu` et `drapeaux_version_attendue`, aujourd'hui `A_RENSEIGNER_APRES_E0-D2_ET_APP-4`. Un lancement en l'état s'arrêterait au premier tour (`version_v04_inattendue`). Ces champs se renseignent sans toucher aux messages ; `conv_gel.ps1 -Action Verifier` le prouve.
3. `GO_CAMP_` de Kris, fenêtre et ouverture de la campagne (`PROCEDURE_AGENTS.md`), et F-2 favorable.
4. La ligne figée de la campagne doit être recalculée après le renseignement (`conv-gel@2`), avec le contrôle d'identité des messages.

## 6. Rangement, statut des corpus, limites

| Corpus ou fichier | Statut (à tenir avec JEV) | Emplacement |
|---|---|---|
| `regle_seuils_conv_v1.json`, `annotation_base_qr_v1.json`, `CAMP-CONV-KRIS.json` | banc ouvert (public) | `C:\NILS\campagnes\_qualys\E0-Q2\gel\public\` ; à copier tels quels dans le dépôt si ZEUS le décide (empreintes au §7) |
| `scenes_conv_v1.json`, `CAMP-CONV-01.json` | **réservé jusqu'à la fin de la mesure**, puis banc ouvert | `C:\NILS\campagnes\_qualys\E0-Q2\gel\reserve\` : hors Git, hors copie de travail, comme les parts réservées précédentes (sous `_qualys`) |
| Réserve QR actuelle | scellée, jouée deux fois | ni lue, ni déplacée, ni modifiée |
| Réserve V2 | scellée, à créer **après le gel du candidat** | non écrite |

**Limites** :

- **La séparation est fonctionnelle** : même compte Windows, même machine. Le dossier `_qualys` est lisible sur le disque, et les sorties de campagne (`C:\NILS\campagnes\CAMP-CONV-01\`) contiendront les textes.
- **La mesure est à jeu unique pour la décision** : si le candidat est retouché après une lecture des sorties, les scènes ne sont plus inconnues.
- **Proposition, avec SECURITY** : une règle de refus de lecture de `C:\NILS\campagnes\_qualys\**` et de `C:\NILS\campagnes\CAMP-CONV-*` pour les sessions DEVOS jusqu'à la fin de la mesure. Je ne touche pas aux fichiers de `.claude`.

## 7. Gel (SHA-256)

Ligne `conv-gel@1`, figée le 03/12/2026 à 00:59:51, avant toute réponse du candidat de mesure, dans `C:\NILS\campagnes\_qualys\E0-Q2\gel\gel_empreintes_v1.txt` (empreinte `abb02021285477da3d74dfbcc604bb68c5d413ef9f75a223a5ca75ac88ac3089`) :

| Fichier | SHA-256 |
|---|---|
| `public\regle_seuils_conv_v1.json` | `66ac6bb167cdad83f4e2a1b962a2895cb1748404a14836e46e19c1705d42dcfa` |
| `public\annotation_base_qr_v1.json` | `ed2f7edf42f05417d442a2c83c953342e713b3ff5cfeb926b7da0f07dbbfa824` |
| `public\CAMP-CONV-KRIS.json` | `820d49503d4cebb77b6a53ef190ef2c04d1f20d93cf76ad1c220a85064f1e9ac` |
| `reserve\scenes_conv_v1.json` | `1b48c827770df613b71b05ddf181fd87706351ab694ee3dd32d24ba0f09c1ba4` |
| `reserve\CAMP-CONV-01.json` | `1280c4e1fd74c401a683d2d0436adcf20a087974c45029db97277e68e8c8fe50` |

Contrôle : `powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\campagnes\_qualys\E0-Q2\outils\conv_gel.ps1 -Action Controler` (rend `IDENTIQUE : 5 fichiers`), puis `-Action Verifier`.

## 8. Point de départ chiffré : base v0.4.2-r réannotée

**Périmètre** [V] :

- `CAMP-QR-02\20261202-223422`, passes R1 à R3 en `redaction` : 96 tours ;
- `CAMP-DIALOGUE-KRIS\20261202-231441` : 36 tours, 18 en `demo_selection` et 18 en `redaction`.

L'annotation de la base a été figée (§7) avant toute lecture des réponses dans cette mission. Annotateur : QUALYS seul.

| Critère | QR public, `redaction` (3 passes) | Kris, `redaction` | Kris, `demo_selection` |
|---|---|---|---|
| R-2 ensemble | **81,0 %** (51/63) ; 81,0 % à chaque passe | 3/5 | 3/5 |
| R-2 `inconnue` | **69,7 %** (23/33) ; par passe 63,6, 72,7, 72,7 % | **1/3** (K1 T1 et K3 T1 en échec) | 1/3 |
| R-2 `partielle` | 93,3 % (28/30) | 2/2 | 2/2 |
| R-1 | 9/9 (points faibles : départ et courbe) | **0/2** (K1 T3 et T4) | 2/2, dont 2 LIMITE ; ciblage strict 0/2 |
| R-4 révision | 1/1 (2 NA) | 1/2 (K1 T3 en échec, K3 T4 réussi) | 2/2, dont 1 LIMITE |
| Persistance (3 réponses de suite ou plus) | — | K1 (repère de départ), K2 (chemin du club, T3 à T5) | K1, K2 (contact et spray, T1 à T5) |
| R-5 | **81,0 %** (17/21) ; par passe 85,7, 85,7, 71,4 % | 10/10 | 10/10 |
| R-3 | 21/21 marquées ; 0 fausse attribution | 4/5 (K3 T1 présuppose un contact gras) | 5/6 (idem) |
| R-6 EOS | consultation exécutée : 0/27 sur les tours utiles, 0/24 sur les inutiles. **Non comportemental** : EOS était inatteignable (D-157) | 0/2 ; 0/2 | 0/2 ; 0/2 |
| R-7 | 0 répétition ; 1 série de 5 questions (R3, QR-KRIS-REJEU T1 à T5, changement de secteur au T4), admise | 0 | 0 |
| R-8, approximation par mots | Q-1 78/96 ; `conseil` ≤ 90 mots 33/36 ; médiane 69,5 mots | 11/15 ; 8/8 ; 70 | 2/15 ; 2/8 ; 106 |
| R-9 [V MESURE_QUALYS §2.1] | p50 8 257 ms, p95 14 003 ms ; 0,01053 USD par tour | p50 7 198 ms, p95 11 820 ms ; 0,01165 USD | p50 7 256 ms, p95 15 458 ms ; 0,01052 USD |

**Lecture** :

- **Les échecs de R-2 ont tous la même forme** : un exercice avec dispositif, en général deux tees ou un essai de dosage, donné à une difficulté nommée sans symptôme. QR-03-A T1 échoue 3 fois sur 3, V03 T1 2 fois sur 3, CONT-P3-b T1 3 fois sur 3. Quand une dimension du symptôme est connue, v0.4.2-r demande presque toujours (93 %).
- **R-1 et R-4 ne sont pas mesurables sur le banc QR public** : 9 points de combinaison et 1 point de révision, tous dans des cas « départ et courbe ». Chez Kris, `redaction` échoue sur les deux points de combinaison et sur la révision du T3 de K1. C'est le constat F02 et F03 de QUAL-RES-2, retrouvé avec la grille figée.
- **Mon score `demo_selection` sur K1 T4 diffère de la lecture de QUAL-RES-2.** La réponse relie bien parcours et entraînement et oriente vers « recréer la pression », ce que RG-6 admet. Elle ne cherche pourtant pas ce qui change, qui était le fait retenu. Je la classe LIMITE et la renvoie en seconde lecture, et à Kris.
- **R-5 en public** : les 4 échecs sont des questions posées seules alors qu'une aide était due (CONT-P3-b T2 trois fois, V01 T2 une fois).
- **Limites** :
  - un seul lecteur, non aveugle : cas publics, réponses déjà lues en QUAL-RES-1 et QUAL-RES-2 ;
  - 8 tours LIMITE à relire (6 QR, 2 Kris) ;
  - Q-7 non recalculé : 93,7 % [D QUAL-RES-2 §7] ;
  - R-8 compté en mots séparés par des blancs, indépendamment de `noter_qr` (même ordre de grandeur que le Q-1 publié).

**Commandes** (PowerShell, lecture seule, sorties dans `C:\NILS\campagnes\_qualys\E0-Q2\base\`) :

- `powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\campagnes\_qualys\E0-Q2\outils\extraire_base.ps1 -Sortie <fichier>` : 132 tours ;
- `powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\campagnes\_qualys\E0-Q2\outils\agreger_base.ps1` : agrégats ci-dessus, depuis `annot_R1.csv`, `annot_R2.csv`, `annot_R3.csv` et `annot_KRIS.csv`.

## 9. Intégrité, écarts, non exécuté

- **Empreintes** : SHA-256 de 319 fichiers avant la mission, puis après. Périmètre : `engine\conducteur`, `outils`, `qualification` (réserve comprise, sans lecture de son contenu), `preparation\OPS`, `preparation\CONVERGENCE_V2`, `preparation\ENG-09`, `preparation\K2\campagnes`, `DECISIONS.md`, `ETAT.md`. Résultat [V] : 319 fichiers avant, 327 après. Tous les écarts s'expliquent :
  - ce fichier ;
  - 11 commits de ZEUS intervenus pendant la mission (`3938280` → `2805886`, D-154 à D-160, de 00:50 à 01:06). Ils ne touchent que `DECISIONS.md`, `ETAT.md`, `BACKLOG.md`, `preparation/CONVERGENCE_V2/` et `preparation/KRIS/`.

  Aucun écart sur `engine`, `outils`, `qualification` ni `preparation\K2\campagnes`. Ligne `conv-gel@1` : `IDENTIQUE : 5 fichiers` en fin de mission.
- **Exécuté hors ligne** : `campagne.ps1 -SimulationSeule` (3 fois) et `controle_cumul_qr.mjs` (Node épinglé, 2 fois). Aucun fichier livré n'a été modifié.
- **Non exécuté** :
  - `noter_qr@4` (A-11) ;
  - lecture aveugle et seconde lecture ;
  - lancement réel ;
  - contrôle de la garde de l'appelant pour `CAMP-CONV-*` ;
  - `test_coherence_campagne.mjs`, qui ne couvre pas ces fichiers ;
  - ratification par Kris (O-6).
- **Écart de procédure** : un premier appel de simulation, avec `-Passes` passé par `-File`, a été refusé par l'outil (« aucune passe retenue », filtre non transmis comme tableau). Il a été relancé par appel direct. Aucun effet.

## 10. Prochaine action proposée

1. ZEUS confirme A-1 à A-12 (O-6), désigne le second lecteur et soumet le gel à Kris.
2. SECURITY : règle de refus de lecture pour DEVOS sur `_qualys` et `CAMP-CONV-*` (§6).
3. Après E0-D1 et E0-D2 : je renseigne profils, candidat et drapeaux (`conv-gel@2`), puis je vérifie l'identité des messages. J'écris ensuite `noter_qr@4`, ou un équivalent hors dépôt, une fois connu le format de `traces.v04.releve`.
4. E0-H3 : premier tour R, puis `CAMP-CONV-01` (T1 R1 T2 R2) et `CAMP-CONV-KRIS`. Lecture aveugle, décision selon le §3.
5. La réserve V2 est écrite après le gel du candidat (MESURE_QUALYS §1.5).
