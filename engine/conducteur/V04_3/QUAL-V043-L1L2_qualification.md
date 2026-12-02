# QUAL-V043-L1L2 — Qualification hors ligne de L1 (module `approfondir_v04`) et L2 (harnais multitours)

- **Mission** : QUAL-V043-L1L2. **Mandant** : ZEUS, GO 3, D-121, D-122. **Date** : 02/12/2026. **Qualifieur** : QUALYS.
- **Dépôt** : `C:\NILS\nils-engine`, branche `eng/v043`, HEAD `3cda7b12ef4de0500ecf09c3717c238133084753`. Aucun changement de branche, aucune fusion, aucun commit.
- **Contrat** : `preparation/ENG-05/CONTRAT_DEBRIEF_v1_3.md` (sha256 `57e7f81f…5bd`), delta sur `CONTRAT_DEBRIEF_v1_2.md` (`6bbe6159…8a5`) ; `PLAN_V043_v1.md` §2 à §5 (`59595674…5f9`) ; `RAPPORT_L1_L2.md` §10 (`bcad0452…cf`).
- **Notation** : [V] vérifié par moi ; [D] déclaré par une source ; [I] inconnu.
- **Indépendance** : fonctionnelle seulement. Même compte Windows que DEVOS, même machine. J'ai lu le module et les tests livrés **avant** d'écrire mes cas : ceux-ci ne sont pas aveugles. Leurs attendus viennent du texte du contrat, et leurs données sont les miennes (fruits, `Q-QUAL-`, `C-QUAL-`). Le harnais utilisé dans mes cas est celui de L2, puisque c'est l'objet qualifié.
- **Outils `mcp__`** : aucun dans ma liste d'outils appelables. Des instructions de serveurs MCP figurent dans le contexte ; je ne m'en suis pas servi.

## 0. Verdicts

| Lot | Verdict | Motif |
|---|---|---|
| **L1** | **REFUSÉ** | Un écart au contrat, reproductible (§3, E-1). Au grand jeu, et à la ligne 11 sans question active, `decider` calcule `troisieme` avec les fermetures de **toutes** les questions EOS de la session, y compris celles d'un autre secteur ou d'un diagnostic clos. Le contrat ne retient que celles du diagnostic (v1.3 §1.3, AR-3 ii et iii). Tout le reste est conforme. |
| **L2** | **ACCEPTÉ** | Harnais conforme : fusion T3 identique à la source, déterminisme, imitation déclarée de « Sortie » et du marquage, au plus une question EOS ouverte dans mes parcours. Il ne couvre pas E-1, qui relève du module. Après correction de L1, toute la série doit être rejouée, L2 compris. |

## 1. Intégrité [V]

- J'ai pris les empreintes sha256 avant et après qualification : module, tests, harnais, fixtures, preuves, rapport, contrats v1.1, v1.2 et v1.3, et les fichiers que lit la suite (extrait CS v0.1.8, export gelé C5, candidat v0.4.2-r, `debrief_v04.js`, `mesurer.js`). **Elles sont identiques avant et après.** Les empreintes du candidat sont celles du rapport §10.7 (module `498b212c…88c3`, tests `b4768cdf…412`, harnais `1d48cfb5…159`, fixtures `bf4b4bec…21c`, preuves `.txt` `1fdc4c36…8f3` et `.json` `272bc447…947`).
- La suite livrée réécrit ses fichiers de preuves dans `tests/`. Pour ne pas toucher au candidat, je l'ai exécutée dans une **copie miroir** de l'arborescence nécessaire, dans l'espace temporaire, après avoir vérifié que les empreintes de la copie étaient identiques à celles du dépôt.
- `git diff --name-status --diff-filter=MDR main..HEAD -- engine` est vide : **aucun fichier existant n'est modifié** sous `engine`, il n'y a que des ajouts. Hors `engine`, les seuls changements sont `DECISIONS.md`, `ETAT.md` et le contrat v1.3. `git status` est identique au début et à la fin.
- Je n'ai ouvert ni la réserve, ni le dossier restreint, ni `.claude`, ni G:, ni Hermes. Aucun appel de modèle, aucun réseau, aucun refus d'outil.

## 2. Suite livrée, rejouée [V]

| Contrôle | Résultat |
|---|---|
| Exécution 1, puis exécution 2 (miroir) | **50 / 50**, 0 échec, 0 ignoré, 30/30 identifiants TA exigés, code 0 aux deux exécutions |
| Exécution 1 comparée à l'exécution 2 | `.txt` et `.json` identiques à l'octet (`cmp`) |
| Preuves rejouées comparées aux preuves livrées | identiques à l'octet (`1fdc4c36…`, `272bc447…`) |
| Node | `C:\NILS\outils-externes\node-v22.22.3\node.exe` (v22.22.3) |

### Attendus modifiés, vérifiés contre le contrat (diff `a107f81..1c6342b`)

| Test | Changement | Ligne du contrat | Avis |
|---|---|---|---|
| TA-04 | `p2_non_lisible` remplacé par un compte lisible, `secteur_absent` | v1.3 §1.3 « le motif `p2_non_lisible` est supprimé » ; §5.1 | conforme |
| P-1 | entrée `rk9` remplacée par la marque ; marquée pour chaque `forme` sauf `echange` | v1.3 §1.2 « P-1 » | conforme. Voir L-11 pour `question_source` |
| TA-16 (harnais) | `deja_posee` devient `sortie` ; aucune question au tour « ne sait pas » ; séquence 10 bis ajoutée | v1.3 §2 « Sans nouvelle question… » ; A-4 | conforme à la lettre. Cet attendu **nouveau** a été corrigé par DEVOS après un échec : je l'ai recontrôlé moi-même. A-4 réécrit bien « ne sait pas » par la réponse, donc AR-3 (ii) ne joue plus (voir L-4) |
| TA-17 | ajout : réponse enregistrée, causes transmises | A-3 | conforme |
| TA-19 | ajout de `sinon` et de « et » en tête (`lecture_modele`) | A-2 | conforme |
| L2, six tours (absent de la liste §5.1, mais déclaré) | 4ᵉ décision : `lecture_modele` devient `aucune` | A-1 : en sommeil, la ligne 9 n'agit pas | conforme. La question posée au tour 2 est en sommeil au tour 4 (dernier tour de l'historique : 3) |

Je n'ai trouvé aucun autre attendu antérieur modifié. Les harnais et fixtures n'ont reçu que des ajouts, plus l'appel de « (base) » désormais évalué par le harnais : c'est déclaré et cohérent avec A-3 et A-5.

## 3. Cas indépendants [V]

Script : `qual_cas_independants.js`, 38 cas, 110 contrôles. Deux exécutions donnent des sorties identiques à l'octet. **107 conformes, 3 écarts, tous rattachés à E-1.**

| Groupe | Cas | Résultat |
|---|---|---|
| **A. Ne jamais redemander** | réponse dans le message, dans l'avant-dernier message du fil ; hors de la fenêtre de deux messages ; deux réponses, négation, autocorrection ; réponse de session du même diagnostic ; fermetures `ne sait pas` et `répondue` non lues ; autre diagnostic ; retour qui ne repose pas la question répondue (`deja_posee`, ou `deja_connue` par la session) | conformes |
| **B. Une question à la fois** | réponse non appariée : ni appel ni opération ; EOS et `q-<tour>` au même tour : seule EOS est marquée, aucun double compte ; parcours de 8 et 6 tours avec digressions et retours : au plus une question EOS ouverte, Q1 jamais reposée, troisième puis garde | conformes |
| **C. « Je ne sais pas »** | 6 variantes reconnues (ligne 8, observation ou conclusion) ; aucune question au tour même ; troisième refusée ensuite ; grand jeu ; 10 bis au tour suivant ; autre secteur nommé : aucun effet | conformes |
| **D. Changement de sujet** | 6 marqueurs forts ; « et » en tête ; « et » avec un autre secteur ; compétence sans lien, avec ou sans réponse appariée ; en sommeil, réponse libre et « je ne sais pas » non lus, réponse appariée lue | conformes |
| **E. Demande directe** | 4 variantes ; A-3 ; sans diagnostic ; en sommeil ; aucune question aux trois sorties ; refus d'une troisième pour impatience ; 3 bis | conformes |
| **F. Sommeil et reprise** | « on en était où », secteur nommé avec une demande ; autre secteur : ligne 11 ; « merci » sans effet ; « laisse tomber » ferme ; grand jeu : digression vers le bunker puis retour, compte conservé (1, 2, 0, 3, 4), garde au 5ᵉ tour | conformes |
| **G. Compte au grand jeu** | marquage selon `forme`, sans secteur, `q-x`, drapeau éteint ; bunker = petit jeu ; exclusions (relance, close, non posée, autre secteur) ; relance unique puis fermeture conjointe ; conclusion et sortie directe remettent à zéro | conformes |
| **G-05, G-07** | troisième au grand jeu avec une question putting fermée « ne sait pas » ou « demande directe » dans la session | **écart E-1** |
| **P. Pureté** | contexte `vm` vide (ni `require`, ni `process`, ni horloge, ni hasard) : mêmes sorties ; entrées gelées en mode strict ; aucun texte libre en session | conformes |

La recherche de motifs dans le module (`require`, `process`, `Date`, `Math.random`, `fetch`, `import`, `globalThis`, minuteries, URL, `$env`, `console`) ne trouve que `module.exports` et un faux positif (« eval » dans « evaluerQuestion »). Le module est pur [V].

**Mes propres erreurs, corrigées (version v2 du script)** : en v1, B-03 et B-03b portaient deux attendus faux, dus à **mes** fixtures. Dans B-03, une compétence rendait Q1 au retour, donc aucune question n'était ouverte ensuite. Dans B-03b, ma Q4 réutilisait des réponses déjà données, et AR-1 passe avant la garde. Le module avait raison. La sortie v1 est conservée (`qual1_v1.out`).

### E-1. Écart du module : troisième question jugée avec les réponses d'un autre diagnostic (L1)

- **Lieu** : `src/approfondir_v04.js` l. 295-298. Pour une question du modèle (`duModele`), ou sans question, `questions_posees` reçoit `ids`, c'est-à-dire **toutes** les `eos_diagnostic` de la session, sans filtre de secteur ni de clôture.
- **Preuve** : session avec `Q-QUAL-1` (putting, `diag.clos: true`, réponse `ne sait pas`), puis `q-11` (`répondue`) et `q-12` (active), toutes deux au secteur `depart_driver`. Au tour 13, sur « ça dépend » : obtenu `troisieme: 'refusee:ne_sait_pas'`, attendu `'permise'`. Avec `demande directe` : obtenu `'refusee:impatience'`. Même effet à la ligne 11 (G-07). Sans la question putting, le témoin donne `permise`.
- **Contrat** : v1.3 §1.3, « diagnostic = famille et secteur, tant qu'il n'est pas clos » ; AR-3 (ii), « aucune des **deux réponses** », celles du diagnostic. Le module applique déjà cette portée sur la voie EOS (`evaluerQuestion` et la question EOS active) : il est incohérent avec lui-même.
- **Effet pour le joueur** (une fois L4 branché, consigne §3) : un « je ne sais pas » ou un « dis-moi quoi faire » dit plus tôt sur le putting fait conclure trop tôt un diagnostic au drive. NILS reçoit « Conclus maintenant » alors qu'une troisième question était permise.
- **Correction attendue** (à DEVOS ; je ne corrige pas) : restreindre les réponses lues au diagnostic, à savoir les questions du modèle marquées du secteur et non closes, et les EOS du même secteur et non closes s'il y a lieu ; ajouter un test. Ensuite, requalification de toute la série.

## 4. Avis sur les lectures à confirmer

| Lecture | Avis | Effet concret pour le joueur |
|---|---|---|
| **L-3** (`clos: true` bloque 10 bis, quelle qu'en soit la cause) | **Plus stricte que la lettre.** A-4 dit « non fermé **par une sortie** » ; une conclusion n'est pas une sortie. La marque ne permet pas de distinguer la cause sans nouveau champ : c'est à ATHÉNA de trancher. Je recommande que la conclusion du tour qui suit un « ne sait pas » ne ferme pas le diagnostic, ou que 10 bis ignore une clôture par conclusion. | Prouvé par C-07 : « je ne sais pas » → « ok je vais tester » → NILS répond sans « ? » (diagnostic clos) → « résultat : pomme 3 sur 5 » n'est **pas** relu par le code. Le parcours « teste puis reviens », apprécié par Kris, perd l'appel EOS avec ses causes. Seul le modèle voit le résultat dans la conversation. |
| **L-4** (A-4 écrase « ne sait pas », la troisième redevient possible) | **Conforme à la lettre**, mais discutable pour le produit. | Le joueur fait un test chez lui, revient avec le résultat, puis peut recevoir encore deux questions. L'effort total dépasse l'esprit de « jamais un questionnaire ». Je recommande de compter l'observation demandée comme l'effort de (ii), donc de refuser la troisième. C'est à arbitrer avec Q-D. |
| **L-5** (`differe` remis à faux au tour suivant, appel fait ou non ; une `q-<tour>` active l'emporte) | **À corriger avant L4.** | G-06 : le modèle lit la réponse à la question EOS, puis pose sa propre question. Au tour suivant, 10 ter n'a pas lieu et l'appel différé est perdu : la réponse est enregistrée mais EOS n'en tire jamais ses causes. A-07 : après une digression, la question EOS répondue n'a plus de question ouverte à reprendre. Une nouvelle demande au putting rouvre un diagnostic, et la même question redevient proposable. Le joueur se la voit **reposer**. Je recommande : 10 ter prioritaire sur une `q-<tour>` du même secteur, et une ligne 11 qui transmet les réponses EOS du même diagnostic non clos (« tout le connu lisible », §B6.2 l. 11), à tester en L4. |
| **L-11** (`question_source` reste `modele` pour une question EOS après une question du modèle) | **À corriger.** `question_source` désigne la source de la question proposée (§B5, EX-10). P-1 ne vise que la question posée au tour RK-9. L'attendu du test « P-1 » (`[2, 'modele']`) fige cette lecture ; ATHÉNA doit confirmer avant de le changer. | Aucun effet visible pour le joueur. Mais EX-10 compterait des questions EOS comme « posées sans compétence », et QUALYS transmettrait à GI de faux candidats de questions, déjà présentes dans EOS. Je recommande `eos` pour la source, et la composition du compte tracée à part si elle est utile. |

## 5. Constats sur les limites du contrat (pas des écarts du module)

- Motifs fermés recopiés à l'identique, donc **non reconnus par le code** et laissés au modèle : « je n'en sais rien », « je ne sais plus », « je ne suis pas sûr » (C-02) ; « donne-moi des exercices », « sans questions », « dis-moi quoi travailler » (E-02). Pour le joueur, la réponse dépend alors du seul modèle.
- « Parlons-en, c'est la pomme » est suspendu (marqueur fort en tête), alors que le joueur répond (D-03). « je sais pas, peut-être la pomme » enregistre la pomme, car la ligne 6 précède la ligne 8 (C-03).

## 6. Ce que ces tests ne prouvent pas sur la conversation réelle

- **Aucun modèle n'a tourné.** `forme`, `reponse_comprise`, le texte servi et la présence d'un « ? » sont des valeurs que j'ai choisies. La justesse de la marque dépend de la `forme` déclarée par le modèle (LB-7) et n'est pas mesurée.
- **Les entrées du lot C sont fournies à la main** : `secteur_message`, `fil`, `message_court`, `demande`, messages du même fil. Leur exactitude réelle est inconnue [I]. Par exemple, une digression vers le calendrier qui garde le fil au drive, servie sans « ? » et avec `forme` absente, clôt le diagnostic à la lettre de §1.3.
- **Rien n'est branché.** Restent à constater en L4 : réécriture du `delta` après « v0.4 Validation », conservation de `diag` à la fusion, `tour_id` dans l'historique, consignes §3 (non codées). Le harnais imite « Sortie » et le marquage, il n'exécute pas les nœuds.
- **Les données sont synthétiques** (fruits, animaux), loin du vocabulaire golfique. L'appariement par racines de 4 lettres peut se comporter autrement sur de vrais mots.
- Ces tests ne disent rien de la qualité des questions (AR-2, AR-10, AR-11), de la latence, d'un vrai graphe EOS (déclaré limité à 2 questions, donc troisième théorique) ni de la limite de 10 éléments d'historique sur un long parcours.

## 7. Non exécuté

TA-08, TA-12 à TA-15, TA-20 à TA-22 et TA-24 (L4) ; V-0 et candidat (rien n'est branché) ; suites v0.4.0 à v0.4.2-r (inutiles : aucun fichier existant modifié [V]) ; recomptage EX-3 par le script de reproduction (non relancé par DEVOS ni par moi ; remplacé par ma recherche de motifs, plus étroite) ; mesure de justesse de la marque (demande des transcriptions annotées). L'incident déclaré par DEVOS (§10.6 : `wc -l` sur `qualification/banc_qr/*`, sortie supprimée) n'est pas vérifiable par moi ; je le signale à ZEUS et SECURITY.

## 8. Reproduction

Espace de qualification (temporaire, non suivi par Git) : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qual_v043_l1l2\`. Il contient `qual_cas_independants.js` (v2, sha256 `35360b27…f284`), sa sortie `qual2a.out` (`23047260…7ceb`), `qual1_v1.out`, `empreintes_depot_avant.txt`, `run1.*` et `miroir\`.

1. Construire le miroir : copier, avec leurs chemins relatifs, les 12 fichiers listés dans `empreintes_depot_avant.txt`, puis `sha256sum -c empreintes_depot_avant.txt` depuis le miroir.
2. `C:\NILS\outils-externes\node-v22.22.3\node.exe <miroir>\engine\conducteur\V04_3\tests\tests_l1_l2.js`, deux fois, puis `cmp` des preuves entre elles et avec celles du dépôt.
3. `C:\NILS\outils-externes\node-v22.22.3\node.exe <espace>\qual_cas_independants.js C:\NILS\nils-engine` : ce script lit le candidat sans rien écrire.

## 9. Suite proposée

DEVOS corrige E-1 et ajoute un test. ATHÉNA tranche L-3, L-4, L-5 et L-11 (L-5 et L-11 avant L4). QUALYS requalifie ensuite toute la série : suite livrée et cas indépendants.
