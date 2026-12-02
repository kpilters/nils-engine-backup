# ENG-05 — Contrat v1.4 : delta sur la v1.3 (portée des fermetures E-1, arbitrages L-3, L-4, L-5, L-11)

- **Version** : v1.4, 02/12/2026. **Auteur** : ATHÉNA. **Mandant** : ZEUS (mission ENG-05-v1.4, GO 3, D-123).
- **Statut** : proposé, non gelé. Aucun contrat gelé n'est modifié. La v1.3, la v1.2 et la v1.1 font foi pour tout ce qui n'est pas remplacé ici.
- **Lu** : `QUAL-V043-L1L2_qualification.md` ; `RAPPORT_L1_L2.md` ; v1.3 ; v1.2 ; `src/approfondir_v04.js` ; `tests/tests_l1_l2.js` (l. 150-489) ; `tests/harnais_multitours.js` ; `DECISIONS.md` D-120 à D-123. Aucune commande ni test exécuté.
- **Notation** : [V] vérifié ; [D] déclaré ; [H] hypothèse ; [I] inconnu.
- **Principes de Kris appliqués** (mandat) : entonnoir naturel, jamais mécanique ; une question à la fois avant la prescription ; après un test fait par le joueur, pas de nouvel interrogatoire.

## 1. E-1 : quelles fermetures lit la troisième question

L'intention d'AR-3 et de la v1.3 §1.3 ne change pas : on ne lit que **le diagnostic en cours**.

**Diagnostic lu** = celui pour lequel `n` est compté :
- si la décision désigne une question (`question_id`, lignes 10 bis et 10 ter comprises), son secteur ;
- à la ligne 11, le secteur de la demande (celui qui sert au compte), **jamais** celui d'une question en sommeil d'un autre secteur ;
- sinon, le secteur du fil.

**Questions lues** (secteur normalisé, `bunker` = `petit_jeu`) :
- les questions du modèle marquées de ce secteur, `clos: false`, relances comprises ;
- les questions EOS marquées de ce secteur, `clos: false` ;
- sur la voie EOS, en plus, la chaîne `posees` de la question désignée (comportement qualifié, inchangé).

**Jamais lues** : un autre secteur ; un diagnostic `clos: true` hors de cette chaîne ; une question EOS sans marque hors de cette chaîne. Sans secteur et sans question désignée, aucune réponse de session n'est lue. Les motifs du message et les opérations du tour sur les questions lues le restent.

**Pour le joueur** : un « je ne sais pas » ou un « dis-moi quoi faire » dit sur le putting ne fait plus conclure trop tôt au drive.

## 2. L-3, L-4, L-5, L-11

### L-3 : une conclusion ne ferme pas un diagnostic qui attend un essai

- **Règle** (complète v1.3 §1.3, « Clôture ») : la clôture **par conclusion** n'a pas lieu si, après les opérations du tour, la dernière question marquée du secteur avec `clos: false` (EOS ou modèle) est fermée `ne sait pas` et si son `diag.tour` est encore dans l'historique. Les sorties (`sortie:*`) ferment toujours. Aucun champ nouveau.
- **Pour le joueur** : « je ne sais pas », puis « ok je vais tester », puis son résultat : NILS se souvient d'où ils en étaient. Le résultat est relu (10 bis, EOS) ou lu par le modèle avec le compte conservé (grand jeu).
- **LB-10** : tant que ce tour reste dans l'historique (10 éléments au plus), un nouveau souci du même secteur est compté dans le même diagnostic ; NILS peut conclure plus tôt.

### L-4 : après l'essai du joueur, jamais de troisième question

- **Règle** : quand la ligne 10 bis relit un résultat, « v0.4 Validation » ajoute `diag.observe: true` à la question réécrite (réémission, v1.3 §1.3). Champ absent = faux. Détection : `decision = poursuivre`, question EOS marquée dont la réponse en session est `ne sait pas`, réécrite au tour par une réponse. La ligne 7 (autocorrection) ne le pose pas.
- AR-3 (ii) refuse la troisième question si une question lue (§1) porte `observe: true`, **ou** est réécrite ainsi au tour même (`decider` et `evaluerQuestion`). Motif : `observation`.
- Au grand jeu, rien à ajouter : la valeur `ne sait pas` reste en session et refuse déjà.
- **Pour le joueur** : il a fait l'effort d'essayer. NILS exploite le résultat ; s'il n'avait eu qu'une question, il peut encore en recevoir **une**, jamais deux.
- **Consigne de tour** (L4, sous K-5), à la ligne 10 bis : « Il rapporte le résultat de son essai : dis d'abord ce qu'il montre. Pas de série de questions. »
- Choix d'ATHÉNA en application du principe de Kris, révisable par lui. `observe` est une extension de la marque `diag`, donc de K-9 : à joindre à l'avis SECURITY S-1 et à la ligne d'avenant. ZEUS juge si D-122 couvre cette extension : **ouvert**.

### L-5 : la réponse donnée à EOS n'est ni perdue ni redemandée (remplace la « Poursuite différée » de la v1.3 §2)

1. **`differe` dure jusqu'à l'usage.** Il repasse à `false` seulement quand l'appel est fait (10 ter : `decision = poursuivre` et `question_id` = cette question ; ou ligne 11 du §2 point 4, `decision = ouvrir` ou `repondre_direct` avec appel sur ce secteur) ou quand le diagnostic est clos. Quand `differe` est posé, `diag.tour` reçoit le tour de la lecture.
2. **10 ter passe avant la ligne 9** quand la question active est une `q-<tour>` du **même secteur**. Les lignes 1 à 4 et 8 restent devant ; `differe` est alors conservé. La `q-<tour>` se ferme selon la v1.3 §1.5 et `consigne.lire_reponse` est vrai. Une seule question au plus dans la réponse.
3. **Quand 10 ter s'applique** (diagnostic non clos, le joueur y reste), l'une au moins : `diag.tour` est le dernier tour ; une `q-<tour>` du même secteur est active ; demande d'aide sur ce secteur (message, sinon fil) ; motif `RETOUR` sans autre secteur nommé. Sinon, aucun appel à ce tour.
4. **Ligne 11, tout le connu** : les questions EOS du diagnostic (§1) comptent comme posées. `suite.questions_posees` les liste ; l'appelant les passe à `evaluerQuestion` (compte, `deja_posee`, AR-1). Si l'appel est `eos.consulter` avec le **même symptôme** qu'elles, ses paramètres reçoivent leurs identifiants et, s'il n'a pas de `causes`, celles de la dernière réponse appariée de ce symptôme. Avec un autre symptôme, les paramètres ne changent pas.

- **Pour le joueur** : après sa réponse, une digression ou une question propre à NILS, EOS tient compte de ce qu'il a dit et la même question ne revient pas.

### L-11 : `question_source` désigne la question proposée

- **Règle** : dans `evaluerQuestion`, quand `poser: true`, `question_source` vaut `eos` (famille technique) ou `debrief`, quel que soit le contenu du compte. Dans la trace §B11, `modele` est réservé à une question du modèle réellement posée et marquée ; sans question posée, `aucune`.
- `compterQuestions.source` et `decider.question_source` décrivent le compte ou la question désignée ; ils ne sont pas copiés dans la trace. Aucun champ de composition n'est ajouté.
- **Pour le joueur** : aucun effet visible. EX-10 ne transmet plus à GI des questions déjà présentes dans EOS.

## 3. Autres lectures de DEVOS

| N° | Verdict |
|---|---|
| L-1 | **Confirmée** : le compte d'EOS reste lisible sans secteur ; au grand jeu, `n: null`. |
| L-2 | **Confirmée** : une demande directe qui répond à une question en sommeil garde la réponse. |
| L-6 | **Confirmée** : `reponse_comprise` absente = `aucune` ; hors liste = `autre`, sans texte libre. |
| L-7 | **Confirmée** : question et reformulation se ferment ensemble ; une absence sans reformulation ne laisse pas de trace. |
| L-8 | **Confirmée** : une `q-<tour>` close et encore ouverte n'est plus une question de diagnostic. |
| L-9 | **Confirmée** : une question en sommeil ne masque pas une demande d'aide. |
| L-10 | **Corrigée** : `RETOUR` qui nomme un secteur différent de celui de la question en sommeil ne la reprend pas (suite : lignes 10 ter à 12) ; sans secteur nommé, inchangé. |
| L-12 | **Confirmée** : la sortie d'un débrief ne clôt aucun diagnostic technique. |
| L-13 | **Confirmée** : la question active est suivie ; lecture R-8 par « (base) » à contrôler en L4. |

## 4. Actions DEVOS (module, harnais, tests ; rien de branché)

| Objet | Changement |
|---|---|
| `decider` | §1 (secteur et questions lus pour `troisieme`) ; L-5 points 2 à 4 ; L-10 |
| `evaluerQuestion` | mêmes questions lues ; motif `troisieme_refusee:observation` ; L-11 |
| `marquer` | L-3 ; `diag.observe` (L-4) ; `differe` et `diag.tour` (L-5 point 1) |
| Harnais | passe `suite.questions_posees` à l'évaluation quand elle existe |

**Tests modifiés** (à déclarer) : test « P-1 » (`[2, 'eos']`) ; TA-16 harnais, séquence 10 bis (la deuxième question reste posée, la troisième est refusée, motif `observation`) ; TA-38 (le marquage du tour 10 ter reçoit `question_id` ; `differe` ne tombe plus sans appel). Tout autre attendu qui change est déclaré avec la ligne du contrat, jamais modifié en silence.

**Tests ajoutés** (fixtures synthétiques) :

| N° | Attendu |
|---|---|
| TA-40 | E-1, lignes 9 et 11 : putting clos ou ouvert avec `ne sait pas` ou `demande directe`, diagnostic au drive à deux questions : `permise` ; même secteur non clos : refusée ; même secteur clos : non lu ; ligne 11 avec question en sommeil d'un autre secteur : secteur de la demande |
| TA-41 | L-3, EOS et grand jeu : « ne sait pas », conclusion sans « ? » : `clos: false` ; résultat ensuite : relu ou compte conservé ; contre-épreuves : sortie, tour hors historique, conclusion après 10 bis : `clos: true` |
| TA-42 | L-4 : après 10 bis à une question, une deuxième permise, troisième refusée ; à deux questions, refus au tour même ; `observe` réémis ; ligne 7 sans `observe` |
| TA-43 | L-5, points 1 à 3 : `q-<tour>` active après lecture EOS : 10 ter avec causes ; « ne sait pas » à la `q-<tour>` puis retour : appel conservé ; digression puis demande : appel fait une seule fois ; clos : aucun appel |
| TA-44 | L-5 point 4 : même symptôme : identifiants et causes transmis, question non reproposée ; autre symptôme : paramètres inchangés, `deja_posee` ou AR-1 actifs |
| TA-45 | L-11 : question EOS après une question du modèle : `eos`, compte inchangé |
| TA-46 | L-10 : retour nommant un autre secteur : pas de reprise |

Puis requalification de **toute** la série par QUALYS (D-123), avec ses cas G-05, G-07, G-06, A-07 et C-07. Effort [H] : 1 j.

**Ajouts à L4** : consigne du §2 (L-4) ; passage de `suite.questions_posees` ; `observe` sans trace ni texte ; `reponse_comprise` lisible au tour 10 ter avec `q-<tour>` active [I].

## 5. Points ouverts, limites, versions

- **Q-D** (« je ne sais pas ») reste **ouverte, Kris**. Défaut : aucune autre question à ce tour. L-3 et L-4 ne la tranchent pas.
- **LB-11** : hors « je ne sais pas », un essai rapporté après une conclusion ouvre un nouveau diagnostic ; seule la consigne et le modèle évitent de requestionner. À annoter par QUALYS.
- K-5, K-9 (avenant, avec `diag` et `observe`), S-1 : inchangés dans leur statut, ouverts avant gel.
- **ENG-09** : la rupture du fil (« et » en tête) est précisée par `preparation/ENG-09/CONTRAT_V042R_v1_4.md`.
- Le contrat d'interface du débrief après P-1 devient la **v1.5** (remplace la mention « v1.4 » de la v1.3 §4).
