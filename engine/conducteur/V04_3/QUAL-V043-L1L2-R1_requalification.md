# QUAL-V043-L1L2-R1 — Requalification complète de L1 et L2 après le cycle de correction n° 1

- **Mission** : QUAL-V043-L1L2-R1. **Mandant** : ZEUS, GO 3, D-123, D-124. **Date** : 02/12/2026. **Qualifieur** : QUALYS.
- **Dépôt** : `C:\NILS\nils-engine`, branche `eng/v043`. Candidat : `a5acae1`. Je n'ai changé de branche, fusionné ni commité quoi que ce soit.
- **Contrat** : `CONTRAT_DEBRIEF_v1_4.md` (`dfa86a4f…c4ed`, **proposé, non gelé**), sur v1.3 (`57e7f81f…5bd`) et v1.2 (`6bbe6159…8a5`). Également lus : ma qualification `QUAL-V043-L1L2_qualification.md` (`94da2166…0a82`), `RAPPORT_L1_L2.md` §11 (`61ab0569…89da`) et `git diff f75dcc8..HEAD -- engine`.
- **Notation** : [V] vérifié par moi ; [D] déclaré par une source ; [I] inconnu.
- **Indépendance** : fonctionnelle seulement. Je travaille sous le même compte Windows que DEVOS, sur la même machine. J'ai lu le module et les tests livrés avant d'écrire mes cas : ceux-ci ne sont donc pas aveugles. Leurs attendus viennent du texte du contrat, et leurs données sont les miennes.
- **Outils `mcp__`** : aucun dans ma liste d'outils appelables. Des instructions de serveurs MCP figurent dans le contexte ; je ne m'en suis pas servi.

## 0. Verdicts

| Lot | Verdict | Motif |
|---|---|---|
| **L1** | **REFUSÉ** | **E-1 est levé** [V]. Je relève en revanche un nouvel écart, **E-2**, reproductible (§4). Après une ouverture à la ligne 11 sur un **autre symptôme du même secteur**, la question EOS déjà posée et répondue dans ce diagnostic **est reposée** au tour suivant. Une question dont la réponse est déjà enregistrée l'est aussi. Le texte contredit : AR-1 (« réponse déjà enregistrée dans K-c pour le **même diagnostic** »), v1.3 §1.3 (diagnostic = famille et secteur), LB-9 et LB-10 (un autre souci du même secteur reste dans le même diagnostic), et v1.4 L-5 « Pour le joueur : la même question ne revient pas ». Ce cas correspond aux lectures R-1 et R-5 de DEVOS, encore à trancher. Tout le reste est conforme. |
| **L2** | **ACCEPTÉ** | Le harnais est conforme à la v1.4 §4 : il passe `suite.questions_posees` à l'évaluation et `appel` au marquage. La fusion T3 est identique à la source, le résultat est déterministe, et il y a au plus une question EOS ouverte dans tous mes parcours. E-2 relève du module : le harnais imite fidèlement « Sortie », qui enregistre les paramètres de l'appel. Après correction de L1, toute la série doit être rejouée, L2 compris. |

## 1. Intégrité [V]

- **Empreintes** : j'ai pris les sha256 de 18 fichiers avant et après qualification. Ce sont le module, les tests, le harnais, les fixtures, les deux preuves, le rapport, ma qualification, les contrats ENG-05 v1.1 à v1.4 et ENG-09 v1.4, ainsi que les fichiers lus par la suite (export gelé C5, candidat v0.4.2-r, `debrief_v04.js`, extrait CS v0.1.8, `mesurer.js`). **Elles sont identiques** (`sha256sum -c`). Celles du candidat correspondent au rapport §11.8 : module `30ab5c6c…bd5d`, tests `c158fa6c…91ed8`, harnais `0c15069f…57ee9`, fixtures `bf4b4bec…121c` (inchangé), preuves `.txt` `60fb389c…6ea` et `.json` `fa85fb3b…79b3`.
- **Copie miroir** : la suite livrée réécrit ses preuves. Je l'ai donc exécutée dans une copie miroir, dans l'espace temporaire, après avoir vérifié les empreintes de cette copie.
- **Périmètre des modifications** : `git diff --name-status --diff-filter=MDR main..HEAD -- engine` est **vide**. Depuis `main`, rien n'est modifié sous `engine` hors `V04_3` ; tout ce qui est sous `V04_3` est un ajout. Hors `engine`, je ne trouve que `BACKLOG.md`, `DECISIONS.md`, `ETAT.md` et les contrats v1.4 ajoutés. **Le module est pur** : aucune occurrence de `require(`, `process.`, `Date`, `Math.random`, `fetch`, `import`, `globalThis`, minuterie, URL ni `console.` ; P-01 (contexte `vm` vide) donne les mêmes sorties.
- **Événement concurrent** : pendant ma qualification, HEAD est passé de `a5acae1` à **`a45aa5d`** (« D-125 »). Ce commit n'est pas de moi. `git diff a5acae1..a45aa5d` ne touche que `BACKLOG.md`, `DECISIONS.md` et `ETAT.md` : rien sous `engine` ni dans les contrats. `git status` a donc changé (la modification d'`ETAT.md` a été commitée, et un fichier non suivi `preparation/OPS/OPS-03-04_import_campagnes.md` est apparu). Le candidat qualifié est inchangé, comme le prouvent ses empreintes.
- **Accès** : je n'ai ouvert ni la réserve, ni le dossier restreint, ni `.claude`, ni G:, ni Hermes. Aucun appel de modèle, aucun réseau, aucun refus d'outil.

## 2. Suite livrée, rejouée [V]

| Contrôle | Résultat |
|---|---|
| Exécutions 1 et 2 (miroir), node `C:\NILS\outils-externes\node-v22.22.3\node.exe` | **62 / 62**, 0 échec, 0 ignoré, **37 / 37** identifiants TA exigés, code 0 aux deux exécutions |
| Exécution 1 comparée à l'exécution 2 | sorties console identiques (`cbd736e6…`), preuves `.txt` et `.json` identiques à l'octet |
| Preuves rejouées comparées aux preuves livrées | identiques à l'octet |

### Attendus modifiés, contrôlés contre le contrat (`git diff f75dcc8..HEAD`)

| Test | Changement | Ligne du contrat | Avis |
|---|---|---|---|
| « P-1 » | `[2, 'modele']` → `[2, 'eos']` | v1.4 L-11 ; §4 « Tests modifiés » | conforme |
| TA-16 (harnais), séquence 10 bis | 3ᵉ question posée → refusée, `troisieme_refusee:observation` / `refusee:observation` ; ajout `diag.observe` vrai ; commentaire mis à jour | v1.4 L-4 ; §4 | conforme |
| TA-38 | le marquage du tour 10 ter reçoit `question_id` ; ajout « sans appel, `differe` reste » ; attendu `[false, 'variante girafe']` inchangé | v1.4 L-5 point 1 ; §4 | conforme |
| En-tête, liste des identifiants exigés | TA-25 à TA-39 → TA-25 à TA-46 | §4 | conforme |

Je n'ai trouvé aucun autre attendu antérieur modifié. Le harnais n'a reçu que les deux passages requis par le §4. TA-40 à TA-46 correspondent au tableau « Tests ajoutés » du §4.

## 3. Cas indépendants [V]

Trois scripts, en lecture seule du candidat. Chacun, exécuté deux fois, donne des sorties identiques à l'octet.

| Script | Objet | Résultat |
|---|---|---|
| `qual_v2_inchange.js` (= ma v2, `35360b27…f284`) | rejeu **tel quel** des 38 cas de ma première qualification | **105 / 110** conformes. Les 5 écarts portent sur A-07, C-07 et G-06, qui encodaient des comportements que la **v1.4 change** (L-5 et L-3). **G-05 et G-07 (E-1) passent désormais.** |
| `qual_r1_cas_v14.js` (`99a96e1b…abf78`) | A-07, C-07, G-06 **adaptés à la v1.4** (je l'indique dans le nom de chaque cas) ; cas nouveaux E1, L3, L4, L5, L10, L11 | **72 / 72** conformes, 37 cas |
| Le même, contre l'ancien module `498b212c…` (miroir séparé tiré de `f75dcc8`) | contrôle de discrimination | 32 écarts sur 66 : mes cas détectent bien l'ancien comportement |

**Adaptations dues à la v1.4** (attendu ancien → attendu nouveau, avec la ligne du contrat) :
- **C-07 → L3-01** : « ne sait pas », puis une conclusion sans « ? ». Avant : `clos: true`, résultat non relu. Désormais : `clos: false`, puis 10 bis avec les causes (v1.4 L-3).
- **G-06 → L5-01** : une `q-<tour>` du même secteur est active après une lecture EOS. Avant : ligne 9, appel perdu. Désormais : 10 ter avant la ligne 9, causes transmises, `lire_reponse`, `differe` consommé, puis aucun second appel (L-5 points 1 et 2).
- **A-07 → L5-03** : lecture EOS, digression, puis demande. Avant : `differe` remis à faux et Q1 reproposable. Désormais : `differe` est conservé, 10 ter à la demande, appel unique ; Q1 est en `deja_posee` au tour 10 comme au tour 11, ligne 11 (L-5 points 1, 3 et 4).
- **Ma lecture L-4 de la v1 (TA-16-like)** : la 3ᵉ question après 10 bis est désormais refusée, motif `observation`.

**Cas nouveaux, tous conformes** :

| Groupe | Ce qui est vérifié |
|---|---|
| **E1-01 à E1-10** (§1) | Ne sont pas lus : EOS marquée d'un autre secteur, close ou non ; EOS ou modèle clos du même secteur ; EOS sans marque hors chaîne ; EOS marquée d'un autre secteur sur la voie EOS ; évaluation sans secteur. Sont lus : relance du modèle du même secteur ; EOS marquée du même secteur ; chaîne `posees`, même close ou sans marque ; bunker = petit jeu. À la ligne 11, c'est le secteur de la demande qui compte, pas celui de la question EOS en sommeil (dont la chaîne contient un « ne sait pas »). |
| **L3-01 à L3-06** | EOS : diagnostic non clos, puis 10 bis. Contre-épreuves : sortie, tour sorti de l'historique, conclusion au tour du 10 bis, dernière question non « ne sait pas » : tous `clos: true`. Grand jeu : compte conservé (2), puis troisième refusée `ne_sait_pas`. |
| **L4-01 à L4-05** | Chaîne d'une question : 2ᵉ permise, 3ᵉ refusée `observation` à la décision et à l'évaluation ; `observe` réémis avec la réponse. Chaîne de deux : refus au tour même. Ligne 7 : pas d'`observe`. `observe` d'un autre secteur ou d'un diagnostic clos : non lu. |
| **L5-01 à L5-12** | Voir les adaptations ci-dessus. En plus : clos, aucun appel ; aucune des quatre conditions, pas d'appel et `differe` conservé ; condition 1 seule, appel ; `q-<tour>` d'un autre secteur, ligne 9. Ligne 11, même symptôme : identifiants et causes transmis, causes existantes conservées, `deja_posee` et AR-1 actifs. Autre symptôme : paramètres inchangés et `suite` liste Q1. `non posée` et clos : non listés. Marquage : `differe` consommé par un appel EOS du secteur, pas sans appel ni par un appel au petit jeu. Harnais : au plus une question ouverte, `q-<tour>` fermée « répondue ». |
| **L10-01** | Un retour qui nomme un autre secteur ne reprend pas ; avec le même secteur ou sans secteur, il reprend. |
| **L11-01, L11-02** | `eos` après une question du modèle, `n` inchangé, `compterQuestions.source` = `modele` ; `debrief` ; `aucune` sans question posée. |

## 4. E-2. Écart du module : question reposée dans le même diagnostic après une ouverture sur un autre symptôme (L1)

- **Preuve** : `qual_r1_sonde_q1_revient.js` (`a3d4224c…`, sortie `3983bed6…`). Session : Q1, EOS marquée putting, non close, répondue « option pomme ». Tour 1 : « aide moi au putting », ouverture EOS avec le symptôme `PUT-AUTRE` (ligne 11, Q5 posée). Tour 2 : le joueur répond, EOS rend **Q1**.
  - Même symptôme (témoin) : Q1 `posee: false`, `deja_posee`.
  - **Autre symptôme : Q1 `posee: true`**, et sa réponse en session est écrasée par le nouvel enregistrement.
- **Variante** (`qual_r1_sonde_r1r5.js`) : au tour 2, une question Q6 dont la réponse (« pomme ») est déjà enregistrée pour Q1 est **posée**. Elle est filtrée (`deja_connue`) avec le même symptôme.
- **Garde** (`qual_r1_sonde_r5.js`) : avec un autre symptôme, le joueur reçoit **quatre** questions EOS dans le même diagnostic putting (Q1, Q5, Q6, Q7), au lieu de trois au plus avec le même symptôme. `n` oublie Q1 dès le 2ᵉ tour.
- **Cause** : la v1.4 L-5 point 4 met Q1 dans `suite.questions_posees` **au seul tour de la ligne 11**. Les paramètres de l'appel restent inchangés, donc la chaîne `posees` enregistrée pour Q5 ne contient pas Q1. Aux tours suivants, `evaluerQuestion` ne lit, pour `deja_posee` et AR-1, que la chaîne passée (`reponsesEnregistrees`, lecture R-1). Les questions EOS marquées du diagnostic hors chaîne ne sont lues que pour la troisième question (§1).
- **Contrat** : AR-1 (v1.2) lit les réponses « pour le **même diagnostic** ». v1.3 §1.3 définit le diagnostic comme famille et secteur. LB-9 (v1.3) et LB-10 (v1.4) : un autre souci du même secteur est compté dans le même diagnostic. v1.4 L-5 « Pour le joueur » : « la même question ne revient pas ». TA-44 (v1.4 §4) exige « `deja_posee` ou AR-1 actifs » pour l'autre symptôme, mais ne l'éprouve qu'au tour de la ligne 11. La v1.4 L-5 point 4 (« paramètres inchangés ») rend ce cas possible sans en régler la suite : le contrat est lacunaire, et le module a choisi la lecture qui redemande.
- **Effet pour le joueur** : il dit quelque chose sur son putting, puis évoque un autre souci de putting. Deux tours plus tard, NILS lui repose une question à laquelle il a déjà répondu, ou en pose une quatrième. C'est la plainte d'origine (« questions reposées », v1.2 §A) et le contraire du principe de Kris « une question à la fois, jamais un questionnaire ».
- **Correction attendue** (je ne corrige pas) : ATHÉNA tranche R-1 et R-5 ensemble. Ma recommandation : `deja_posee` et AR-1 lisent aussi les questions EOS marquées du diagnostic (§1) hors chaîne, et le compte `n` les inclut tant que le diagnostic n'est pas clos. DEVOS corrige ensuite et ajoute un test sur deux tours au moins après la ligne 11. Puis requalification de **toute** la série.
- **Antériorité** : le défaut existait avant la v1.4, avec tout symptôme ; c'est ce que montrait mon cas A-07 de la première qualification. Je l'avais classé comme constat rattaché à L-5, et non comme écart à AR-1. C'est une **lacune de ma première qualification**. La v1.4 l'a corrigé pour le même symptôme, pas pour un autre.

## 5. Avis sur R-1 à R-5

| N° | Avis | Effet pour le joueur | Bloque |
|---|---|---|---|
| **R-1** (AR-1 inchangé, chaîne passée + questions du modèle) | **Non conforme** à AR-1 « même diagnostic » dès qu'une question EOS du diagnostic est hors chaîne (E-2) | question reposée, ou réponse déjà donnée redemandée (§4) | **L1** |
| **R-2** (`non posée` non listée à la ligne 11) | Conforme (AR-12 : elle n'a pas été posée) [V L5-09] | aucun : une question jamais posée peut l'être | rien |
| **R-3** (tout appel EOS du secteur consomme `differe`, même avec un autre symptôme) | Conforme à la lettre de L-5 point 1 (« appel sur ce secteur ») [V L5-11]. À confirmer par ATHÉNA | la réponse que le modèle a lue n'est jamais transmise avec ses causes : EOS propose sans tenir compte de ce que le joueur a dit. Une fois E-2 corrigé, elle ne sera plus redemandée ; seules ses causes manqueront | **L4** |
| **R-4** (entrée `appel` ajoutée à `marquer`) | Nécessaire et cohérente avec L-5 point 1, mais c'est un ajout d'interface que la v1.4 n'écrit pas : à porter dans le contrat d'interface (v1.5) [V L5-10] | si L4 ne passe pas `appel`, `differe` survit à la ligne 11, et une demande ultérieure sur ce secteur déclenche un second appel (10 ter) redondant | **L4** |
| **R-5** (autre symptôme : paramètres inchangés, `n` oublie les questions EOS de l'autre symptôme) | Pris isolément, conforme à la lettre de v1.3 §1.3 (`n` = `questions_posees` d'EOS). Mais il contredit LB-9 et LB-10 et la garde K-10 [V sonde R-5] ; même racine et même arbitrage qu'E-2 | jusqu'à quatre questions dans un même diagnostic | **L1**, avec E-2 (arbitrage conjoint avant correction) |

Également relevé : **R-9** [V L4-03]. Sans `decision: 'poursuivre'` à l'évaluation, la réécriture d'un essai au tour même n'est pas détectée, et la 3ᵉ question est posée. C'est conforme à la règle de détection de L-4. L4 doit passer `decision` et `ops_tour` : **L4 seulement**.

## 6. Ce que ces tests ne prouvent pas

- **Aucun modèle n'a tourné** : `forme`, `reponse_comprise`, le texte servi et le « ? » sont des valeurs choisies par moi. **Rien n'est branché** : consignes L-4 et §3, passage de `suite.questions_posees`, d'`appel` et de `decision`, et réémission d'`observe` par « v0.4 Validation » restent à constater en L4.
- **Données synthétiques** (fruits), loin du vocabulaire golfique. Le partage d'une question entre deux symptômes d'EOS (condition de E-2) est plausible, mais sa fréquence dans le graphe réel est **inconnue [I]**.
- **Statut du contrat** : la v1.4 est **proposée, non gelée**, et l'extension `observe` de K-9 est **ouverte** (ZEUS, S-1). Tout changement de la v1.4 impose une requalification.

## 7. Non exécuté

TA-08, TA-12 à TA-15, TA-20 à TA-22 et TA-24 (L4) ; V-0 et candidat (rien n'est branché) ; suites v0.4.0 à v0.4.2-r (inutiles : aucun fichier existant modifié [V]) ; recomptage EX-3 par le script de reproduction (remplacé par ma recherche de motifs, plus étroite) ; mesure de justesse de la marque ; Q-D et LB-11 (non codés, hors module).

## 8. Reproduction

Espace de qualification (temporaire, non suivi) : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qual_v043_r1\`. Il contient `empreintes_avant.txt`, `status_avant.txt` et `status_apres.txt`, `miroir\`, `miroir_ancien\`, `scripts\` et les sorties `run1.*`, `run2.out`, `v2_sur_c1*.out`, `v3a.out`, `v3b.out`, `v3_sur_ancien.out`, `sonde_*.out`.

1. Miroir : copier, avec leurs chemins relatifs, les 18 fichiers de `empreintes_avant.txt`, puis lancer `sha256sum -c empreintes_avant.txt` depuis le miroir.
2. `node.exe <miroir>\engine\conducteur\V04_3\tests\tests_l1_l2.js`, deux fois, puis `cmp` des sorties et des preuves entre elles et avec celles du dépôt.
3. `node.exe <espace>\scripts\qual_v2_inchange.js <miroir>`, puis `qual_r1_cas_v14.js <miroir>`, puis les trois sondes `qual_r1_sonde_q1_revient.js`, `qual_r1_sonde_r1r5.js` et `qual_r1_sonde_r5.js` avec `<miroir>`. Toutes sont en lecture seule.

## 9. Suite proposée

1. ATHÉNA tranche R-1 et R-5 ensemble (lecture du diagnostic pour `deja_posee`, AR-1 et `n` après une ligne 11 sur un autre symptôme), puis confirme R-3 et inscrit R-4 dans l'interface (v1.5).
2. DEVOS corrige E-2 et ajoute un test qui suit au moins deux tours après la ligne 11.
3. QUALYS requalifie toute la série : suite livrée, cas v2 et v3, sondes.

L2 est accepté, mais il sera rejoué dans cette série.
