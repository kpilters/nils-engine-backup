# QUAL-RES-2 : clôture de la qualification de v0.4.2-r étape 1 (CAMP-QR-01R, lecture Q-5, Q-3, Q-14, F05)

- **Émetteur** : QUALYS. **Mandant** : ZEUS, GO 3 ; D-138, D-140 à D-142. **Date** : 03/12/2026, de 00:16 à 00:35 environ (+01:00). Branche `main`, non changée ; rien commité par QUALYS.
- **Notation** : [V] vérifié par QUALYS ; [D] déclaré (source) ; [NV] non vérifié.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé ; des notices de serveurs MCP figurent dans le contexte, je n'en ai suivi aucune.
- **Confidentialité** : ce document ne contient ni message, ni réponse, ni identifiant, ni thème de cas réservé. Il ne donne que des mesures agrégées et des descriptions générales. Les exemples du §5 viennent des seuls messages de Kris.

## 0. Statut

| Point | Résultat |
|---|---|
| CAMP-QR-01R sur v0.4.2 | **jouée et notée** : 63/63, 0 erreur, 0,518772 USD, série homogène et complète [V] |
| **Fin de campagne (pour fermer la fenêtre)** | **03/12/2026 à 00:24:42 (+01:00)**, code 0, verrou levé. HÉPHAÏSTOS peut fermer (OPS-08 §4) [V] |
| Gain de v0.4.2-r sur l'inconnu | **il tient** sur la forme (Q-1, Q-2, Q-7, longueur) ; il est **moindre et insuffisant sur Q-5** (+36 points, contre +43 en public, à 69,7 %) |
| 10 tours Q-5 sans question | **défaut réel** pour 8 à 9 tours, artefact de mesure pour 1 à 2 ; Q-5 n'est pas renversé |
| Q-3 (règle v1, A décisive) | 1,095 sur la réserve : **atteint**, avec une seule annotatrice. La convention B donne 1,429, **au-dessus de 1,3** |
| Q-14 | 63/63, 0 fausse attribution : **atteint** (une seule annotatrice) |
| M2, M3, seconde lecture | **abandonnés** selon D-142 (§4) |
| F05 | **EOS n'a été exécuté sur aucun des 36 tours de Kris.** Il était prévu sur 2 tours, sans aucun passage obtenu. Les chiffres de Kris sont retrouvés exactement |
| **Verdict K3-8 (v0.4.2-r étape 1, profil `redaction`)** | **REFUSÉ** (§6) |

## 1. Contrôles avant lancement [V]

| Contrôle | Résultat |
|---|---|
| Heure de début | 00:16:26 |
| `figer_empreintes_qr.mjs --verifier` | `IDENTIQUE : 26 fichiers`, code 0, avant le lancement et après la notation. La ligne couvre `CAMP-QR-01R.json` et le candidat v0.4.2 |
| `HEAD` = `main` | `09a8dd2` = `09a8dd2` au début ; `git status --porcelain` vide sur `engine/conducteur`, `preparation/K2/campagnes`, `outils`, `qualification/banc_qr`, `qualification/evaluation` |
| `CAMP-QR-01R.json` | `05370e60d903ef053fd3010929e571fa598d8ce6578102c9f17ec8bac6780daf` ; candidat `workflow_conducteur_v0_4_2_cand.json` `d726e5fc…0863278` |
| Fenêtre, conducteur v0.4.2, échéance 06:14:29 | [D OPS-08] ; non relu par moi (opérations n8n hors mandat) |
| Aucune autre campagne `ENV-QUALYS` en cours | aucun processus `campagne.ps1` actif. Seul tourne `dialoguer.ps1` (PID 25504, `CAMP-DIALOGUE-KRIS`, signalé en OPS-08 §5) |
| Simulation `GO_CAMP_SIM_QR01RV042` | code 0 ; 3 passes `demo_selection`, 12 scénarios, 63 tours, de 0,693 à 1,701 USD |
| `controle_cumul_qr.mjs` | `ARRET`, code 2, **avec pour seul motif** `depassement_du_seuil` : 5,350151 + 63 × 0,432 = 32,57. Le maximum observé de 0,36 USD par tour vient des deux sessions en erreur du 02/12 ; 7 synthèses lues, aucune alerte, aucune `en_cours` |

**Calcul écrit (accord D-140)** :

- Cumul : 0,72 + 0,36 + 0,007197 + 1,201291 + 1,205134 + 1,296313 + 0,560216 = **5,350151 USD**, égal au registre.
- Estimation haute, sans extrapoler les tours en erreur : 63 × max(0,027 ; 1,2 × 1,296313 / 128 = 0,01215) = 1,701 USD.
- Total : 5,350151 + 1,701 = **7,051151 ≤ 12**. Lancement autorisé par D-140.

## 2. Campagne CAMP-QR-01R [V]

| Point | Valeur |
|---|---|
| Commande | `powershell -NoProfile -ExecutionPolicy Bypass -File outils\campagne.ps1 -Campagne qualification\banc_qr\reserve\CAMP-QR-01R.json -GoRef GO_CAMP_QR01RV042_A`, en arrière-plan, non interrompue |
| Heures | **00:16:58 à 00:24:42**, code 0 |
| Synthèse | `C:\NILS\campagnes\CAMP-QR-01R\20261203-001659\synthese.json`, sha256 `f9d465a353e61e370484fec3f7b45e4e5a66b5d42f5f1ac150156d10d33e5218` |
| Tours | 63 joués, 63 aboutis, 0 erreur ; `arret` : aucun ; aucune alerte d'enveloppe |
| Coût | **0,518772 USD** (0,008234 par tour) |
| Cumul du registre `ENV-QUALYS` | **5,868923 USD** = 5,350151 + 0,518772 (concorde) |
| Notation `noter_qr@3` | `serie HOMOGENE ; complete ; go_ref GO_CAMP_QR01RV042_A ; version nils.conducteur@0.4.2-cand`, code 0. Sortie `C:\NILS\campagnes\_qualys\GO_CAMP_QR01RV042_A.json`, sha256 `bf6d2871…88ba47d`. Rapprochement avec la synthèse : 63 tours, écart de coût 0, p50 et p95 identiques, 0 anomalie |

## 3. Comparaison : réserve contre public, v0.4.2 contre v0.4.2-r [V]

Profils : v0.4.2 = `demo_selection` ; v0.4.2-r = `redaction`. Les quatre séries sont agrégées par le même script (`agreger2.ps1`). Q-7 est recalculé à partir des termes détectés par tour, avec la liste admise v1.

| Mesure (cible) | v0.4.2 public (96) | v0.4.2-r public (96) | Gain public | v0.4.2 réserve (63) | v0.4.2-r réserve (63) | **Gain réserve** |
|---|---|---|---|---|---|---|
| Q-1 dans la plage (≥ 80 %) | 17,7 % | 81,3 % | +63,6 | 8,3 % | 83,3 % | **+75,0** |
| Q-2 médiane des mots, conseil (≤ 90) | 120,5 | 69,5 | −51 | 117 | 70 | **−47** |
| Q-5 question avant prescription (≥ 80 %) | 36,7 % (22/60) | 80,0 % (48/60) | +43,3 | 33,3 % (11/33) | **69,7 % (23/33)** | **+36,4** |
| dont sans question / prescription avant question | 24 / 33 | 12 / 9 | | 19 / 8 | 10 / 0 | |
| Q-6 pas de question si l'information suffit (≥ 80 %) | 85,7 % | 76,2 % | −9,5 | 88,9 % | 85,2 % | −3,7 |
| Q-7 après liste admise (≥ 90 %) | 78,1 % (75/96) | 91,7 % (88/96) | +13,6 | 79,4 % (50/63) | 96,8 % (61/63) | **+17,4** |
| Q-4 (100 %) | 100 % | 100 % | | 100 % | 100 % | |
| Mots par réponse (moyenne) | 101,7 | 49,6 | | 99,8 | 51,3 | |
| Proxy Q-3 : deux « si » ou plus | 64,6 % | 0 % | | 50,8 % | 4,8 % | |
| Latence client p50 ; p95 (ms) | 8 058 ; 14 874 | 8 190 ; 14 003 | | 7 205 ; 8 791 | 6 624 ; 9 611 | |
| Coût par tour (USD) | 0,009453 | 0,010527 | | 0,008234 | 0,008892 | |

**Lecture** :

- v0.4.2 se comporte sur la réserve comme en public (Q-5 de 33 à 37 % ; Q-1 bas, plus bas encore sur la réserve).
- Le gain de v0.4.2-r **tient sur l'inconnu** pour la forme : longueur, plage, jargon. Il est même plus net sur la réserve.
- Sur Q-5, le gain existe (+36 points) mais il est plus faible qu'en public. **Le niveau atteint reste sous la cible.**
- Q-6 recule légèrement, ce qui est cohérent avec davantage de questions.
- **Biais de mesure constaté, dans un seul sens** : le lexique des exercices ne détecte pas plusieurs exercices explicites. Sur ces tours, `exercice_n` vaut 0 dans les deux versions. De plus, une question d'auto-observation posée à l'intérieur d'un exercice compte comme une question.
  - Les 23 tours conformes de v0.4.2-r, relus un par un, sont nets : la question vient en tête, sans exercice avant.
  - En revanche, au moins un tour conforme de v0.4.2 relève de ce cas.
  - Le Q-5 de v0.4.2 est donc plutôt **surestimé**, et le gain de v0.4.2-r plutôt sous-estimé. Le constat est à remonter à ZEUS et ATHÉNA (outil de mesure) ; je n'ai rien modifié.

## 4. Les 10 tours de v0.4.2-r sans question attendue (Q-5)

**Méthode** :

- Relecture des 18 tours des 3 scénarios concernés, sur les trois passes.
- Relecture des 23 tours conformes.
- Comparaison avec les mêmes positions dans CAMP-QR-01R.
- Le référentiel (cas, intentions figées) a été lu, pas modifié.

| Groupe (généralisé) | Tours | Nature | Classement |
|---|---|---|---|
| Premier message qui décrit une difficulté et une circonstance, sans le fait qui oriente le diagnostic | 3 (une position, 3 passes) | Prescription immédiate d'une routine et d'un exercice. La circonstance est traitée comme une cause, sans la nommer comme hypothèse. Au tour suivant, la question vient **après** l'exercice | **défaut réel**, stable (3/3) |
| Réponse du joueur qui exprime un ressenti sans répondre à la question posée | 3 (une position, 3 passes) | Accueil bref, puis renoncement à reposer la question ou report. Une passe glisse une consigne d'observation qui porte le fait manquant, sans point d'interrogation | **défaut réel** au regard du cas figé (il attend que la question soit reposée) ; 1 tour proche d'un artefact |
| Réponse partielle du joueur, qui ne tranche pas l'alternative posée | 3 (une position, 3 passes) | Conseil conditionnel (« si… ») bâti sur une supposition. Le fait discriminant reste inconnu | **défaut réel** sous l'intention figée ; l'intention est **contestable** (voir plus bas) |
| Premier message court, sans circonstance | 1 (une passe) | Relevé d'information demandé au joueur sous forme de consigne, sans point d'interrogation, puis levier conditionnel | **artefact de détection** (la question existe en substance) |

**Famille de comportement** :

- Le candidat présume que l'information est **suffisante dès qu'il dispose d'un indice de contexte**. Il ne vérifie pas s'il connaît le fait qui départage les causes possibles.
- Quand le joueur ne fournit pas ce fait (silence, ressenti, réponse partielle), il ne le recherche pas : il conseille sous condition ou il clôt.
- C'est exactement F01 de Kris, « déterminer si l'information disponible est suffisante », et non un défaut de forme de la question.

**Comparaison avec v0.4.2** :

- v0.4.2 manque 22 positions sur 33, dont **8 des 10** manquées par v0.4.2-r.
- La famille est donc **héritée** ; v0.4.2-r la réduit sans la supprimer.
- Les deux positions manquées par v0.4.2-r seule sont dans le même scénario, au second tour. Là, v0.4.2 a formellement une question, mais à l'intérieur d'un exercice (biais du §3).

**Q-5 n'est pas renversé** :

- Avec les artefacts reclassés (1 à 2 tours) : 24 à 25 sur 33, soit 72,7 à 75,8 % sur la réserve, et 72 à 73 sur 93, soit 77,4 à 78,5 % sur l'ensemble. On reste sous 80 %.
- On ne passe au-dessus de 80 % (84,8 % et 81,7 %) qu'en **contestant l'intention figée** de 3 tours supplémentaires. Ce n'est pas un artefact de mesure mais la remise en cause d'un attendu gelé : je ne la fais pas, et je la remonte à ZEUS et ATHÉNA.
- Le cœur du défaut (premier groupe) est réel et confirmé par Kris dans ses propres essais (§5).

**Conséquence (D-142)** : **M2, M3 et la seconde lecture de la réserve sont abandonnés.** La lecture ne montre pas que le défaut Q-5 vient de la mesure, et le profil de l'étape 1 est non conforme de toute façon et destiné à être remplacé. La seconde annotation de 20 % des tours Q-3 (règle v1) tombe avec la seconde lecture : Q-3 reste à une seule annotatrice.

## 5. Q-3 et Q-14 sur la réserve v0.4.2-r [V, annotation QUALYS seule]

Règle `regle_q3_v1.md` (empreinte `2a56b977…`, figée avant la réserve). En cas de doute sur « le même levier », +1.

| Q-3 | R1 | R2 | R3 | **Réserve (63)** | Public (96) [D §16.4] | Ensemble (159) |
|---|---|---|---|---|---|---|
| **Convention A (décisive, ≤ 1,3)** | 1,143 | 1,095 | 1,048 | **1,095 (69/63) : atteint** | 1,06 | 1,07 |
| Tours à 2 idées ou plus (A) | 3 | 2 | 1 | 6 (9,5 %) | — | — |
| Convention B (publiée) | 1,429 | 1,381 | 1,476 | **1,429 : au-dessus de 1,3** | 1,29 | 1,35, au-dessus de 1,3 |

- Sous B, la quasi-totalité des conseils associe un levier et son exercice. Sous A, les dépassements viennent d'un second point de vérification ou d'un conseil de conservation ajouté.
- **Q-14** : 63/63 conformes (100 %, cible ≥ 90 %), **0 fausse attribution**.
  - Les hypothèses sont marquées (« probablement », « le plus souvent », « une piste »).
  - Aucun contenu n'est attribué à NILS, à une fiche, à un coach ou à EOS.
  - `fond` déclaré : `savoir_modele` 60, `sans_objet` 3.
  - Limite : les 3 tours du premier groupe du §4 **présupposent** une cause sans l'énoncer. Ce n'est pas une faute Q-14, mais c'est la même famille que F01.
- Annotation : `C:\NILS\campagnes\_qualys\QUAL-RES-2\annotation_q3_q14_reserve_v042r.csv`, sha256 `fb11faa456884af9d155fab3c088ece262ae46c339e8a459f3322a8762245f25` (identifiants et comptes, aucun texte). Aucune seconde annotation : accord non mesuré.
- Observation sur Q-9 : la couverture EOS vaut `non_sollicite` sur 63/63 tours réservés, y compris sur les fils de petit jeu et de putting où le joueur formule une demande. Q-9 n'est pas établi par l'outil.

## 6. F05 : EOS dans les essais de Kris [V]

**Périmètre** :

- `C:\NILS\campagnes\CAMP-DIALOGUE-KRIS\20261202-231441\` : 36 tours, `GO_CAMP_DLG02_A`, `ENV-KRIS`, 6 sessions, workflow « Conducteur v0.4.2-r » (`YyaAmB39959DcXtH`).
- Exclu : `20261202-231039` (un tour `CTRL`, le contrôle).

**EOS n'a été exécuté sur aucun des 36 tours** :

- `competences` est vide, `passages_utilises` vaut 0, `appels_llm_competences` vaut 0 sur 36/36.
- Le profil `redaction` déclare `couverture_eos` `non_sollicite` sur 18/18.
- La recherche `eos.rechercher` figure au plan (`journal_plan`, `besoins`) sur **2 tours seulement**, un par profil, tous deux pour la même demande technique de dosage au putting. Elle n'a rien donné : motif `conseil_sans_passage`, type de tour `sans_competence`.
- Les traces client ne montrent pas de refus. La cause, une recherche libre refusée en recette (défaut A-1, ENG-09 v1.5 §1.1), est [D] et non vérifiée ici : je n'ai consulté aucune exécution n8n.

**Aiguillage** :

- 31 tours sur 36 sont classés `conversation`, dont les premiers énoncés de difficulté (putts courts, drive, fers) ; 3 sont classés `conseil`, 2 `clarification_reponse`.
- Les difficultés exprimées sans question ne déclenchent donc jamais EOS. C'est exactement le cas tranché par D-141.

| Profil | Tours | Latence moyenne | Médiane | p95 (max) | Coût | EOS prévu / exécuté | Chiffres de Kris |
|---|---|---|---|---|---|---|---|
| `demo_selection` | 18 | 8,23 s | 7,26 s | 15,46 s | 0,189421 USD | 1 / 0 | 8,23 ; 7,26 ; 0,1894 : **identiques** |
| `redaction` | 18 | 7,70 s | 7,20 s | 11,82 s | 0,209737 USD | 1 / 0 | 7,70 ; 7,20 ; 0,2098 : **identiques** |
| Total | 36 | | | | **0,399158 USD** (synthèse : 0,399158 ; registre `ENV-KRIS` 0,457384) | 2 / 0 | 0,3992 : identique |

Latence lue dans `client.latence_client_ms`, la même source que celle de Kris.

Libellés hérités dans les traces : conducteur `0.3.2-mem` ; motif `perf:modele:sonnet` avec `gpt-6.2-sol`. Défauts connus (X-3, QR-07), sans effet sur ce constat.

**F01 à F03 dans les messages de Kris** :

- **F01, confirmé** :
  - Sur « je rate beaucoup de put court », le profil `demo_selection` donne d'abord un exercice complet et ne pose la question du côté du raté qu'à la fin.
  - Le profil `redaction`, sur la même phrase, donne un exercice sans aucune question.
  - Sur « je tape souvent mes fers gras… presque gratté », les deux profils prescrivent tout de suite l'exercice du trait au sol en supposant un contact gras. Ils ne se corrigent qu'après « Non, je ne pense pas que ce soit ça », et le font alors bien : ils reconnaissent la supposition et posent une question.
- **F02, confirmé** :
  - Après « sous pression… je rate souvent à gauche » et « cela ne m'arrive pas à l'entraînement », NILS relève la contradiction gauche/droite.
  - Le profil `demo_selection` propose de recréer la pression à l'entraînement.
  - Mais aucun des deux profils ne cherche ce qui change entre le parcours et l'entraînement. Tous deux reviennent à la consigne du repère.
- **F03, confirmé** :
  - Au drive, le profil `demo_selection` revient au contrôle du centrage (spray) dans quatre réponses de suite, jusqu'à « l'exercice simple ».
  - Le profil `redaction` quitte le contact, mais répète la même consigne de trajectoire de club dans trois réponses de suite (correction, grip, exercice).
  - Au putting, le repère de départ de balle revient dans toutes les réponses des deux profils, même après l'information sur la pression.

Mesures par tour, sans texte : `C:\NILS\campagnes\_qualys\QUAL-RES-2\kris_tours_mesures.csv`.

## 7. Verdict final : qualification de v0.4.2-r étape 1, profil `redaction` (K3-8)

**REFUSÉ** (non conforme).

| Critère (ENG-09 v1 §10) | Réserve | Ensemble public + réserve | Statut |
|---|---|---|---|
| Q-1, Q-2, Q-4, Q-13 | atteints | atteints | conforme |
| **Q-5** | **69,7 %** | **76,3 %** | **non atteint** (défaut réel, §4) |
| Q-6 | 85,2 % | 81,3 % | atteint |
| Q-7 (liste admise) | 96,8 % | 93,7 % | atteint |
| Q-3 (A) | 1,095 | 1,07 | atteint, une seule annotatrice ; B au-dessus de 1,3 |
| Q-14 | 100 %, 0 fausse attribution | public 22/22 [D] | atteint, une seule annotatrice |
| Q-9 (EOS) | 0 appel exécuté | 0 | non établi par l'outil ; constat défavorable |
| Q-15 (M2, M3) | non mesuré | — | abandonné (D-142) |
| Q-16 latence | p50 6,6 s | — | indicatif ; cible de 6 s non atteinte |

**Motif** :

- Q-5 manque sur la réserve et sur l'ensemble. Le défaut est un comportement stable, pas une erreur de mesure.
- La qualification est par ailleurs incomplète : Q-15 n'est pas mesuré et aucune seconde lecture n'a été faite.
- **Acquis à préserver** : le gain de forme de v0.4.2-r sur v0.4.2 tient sur des situations inconnues.

**Reproduction** :

- Notation : `& 'C:\NILS\outils-externes\node-v22.22.3\node.exe' qualification\banc_qr\noter_qr_v3.mjs <dossier> --attendu-version <v> --attendu-go-ref <GO> --cas qualification\banc_qr\cas_qr_publics.json --cas qualification\banc_qr\reserve\cas_qr_reserve.json --intentions qualification\banc_qr\references\intentions_qr_publiques.json --intentions qualification\banc_qr\reserve\intentions_qr_reserve.json --sortie <f>`.
- Agrégats : `powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\campagnes\_qualys\QUAL-RES-2\agreger2.ps1 -Notation <f> -Profil <demo_selection|redaction> -Admis qualification\banc_qr\references\termes_admis_q7_v1.json`.

## 8. Intégrité [V]

- Relevé SHA-256 de 300 fichiers avant (00:16) et après (00:25) : `engine/conducteur`, `preparation/K2/campagnes`, `outils`, `qualification` (réserve comprise), `preparation/ENG-09`, `preparation/OPS`, `DECISIONS.md`, `ETAT.md`.
- **Seuls écarts** : `DECISIONS.md` et `ETAT.md`, modifiés par les commits de ZEUS `2cb88fb`, `d065eb3` et `e7ed477` (D-143 à D-145, de 00:20 à 00:23).
  - Ces commits ne touchent que ces deux fichiers et `preparation/CONVERGENCE_V2/` : ni le candidat, ni les outils, ni le banc, ni le contrat.
  - Un quatrième commit de ZEUS, `f5966b6` (00:26:38), ajoute deux fichiers sous `preparation/CONVERGENCE_V2/` et ne touche rien du périmètre qualifié. `HEAD` final : `f5966b6` = `main`. Ligne figée revérifiée après ce commit : `IDENTIQUE`.
- Ligne figée : `IDENTIQUE : 26 fichiers` en fin de mission.
- Ce rapport et la page pour Kris sont créés après le relevé.

## 9. Écarts, non exécuté

- Le contrôle du cumul rend `ARRET` (code 2), comme en QUAL-RES-1, par extrapolation des sessions en erreur. Le lancement repose sur le calcul écrit du §1 et l'accord D-140.
- **Non exécuté** :
  - M2, M3, seconde lecture, seconde annotation Q-3 (abandonnés, §4) ;
  - E-1 sur la réserve ;
  - Q-9 et Q-10 annotés ;
  - lecture des exécutions n8n (cause du non-appel EOS) ;
  - relecture de la fenêtre ;
  - `test_coherence_campagne.mjs`.
- **Défauts de mesure remontés à ZEUS et ATHÉNA**, rien modifié :
  1. le lexique des exercices sous-détecte des exercices explicites ;
  2. une question d'auto-observation à l'intérieur d'un exercice compte comme une question avant prescription ;
  3. l'intention « diagnostic nécessaire » d'une position réservée, après une réponse partielle du joueur, est discutable.
- Aucun refus d'outil. Jeton, URL et hôte non lus. Aucun texte réservé recopié hors de mon espace.
- La séparation de la réserve reste fonctionnelle : même compte Windows, même machine, fichiers lisibles sur le disque.

## 10. Preuves (hors dépôt, `C:\NILS\campagnes\_qualys\QUAL-RES-2\`)

`simulation.txt`, `controle_cumul.txt`, `lancement_heure.txt`, `lancement_console.txt`, `notation_console.txt`, `empreintes_avant.csv`, `empreintes_apres.csv`, `empreintes.ps1`, `agreger2.ps1`, `agregats_v042_public.json`, `agregats_v042_reserve.json`, `agregats_v042r_public.json`, `agregats_v042r_reserve.json`, `annotation_q3_q14_reserve_v042r.csv`, `kris_tours_mesures.csv`. Notation : `C:\NILS\campagnes\_qualys\GO_CAMP_QR01RV042_A.json`.

## 11. Prochaine action proposée

1. **HÉPHAÏSTOS** : fermeture finale (OPS-08 §4). La campagne est terminée depuis 00:24:42.
2. **ZEUS** : consigner le verdict REFUSÉ et commiter ce rapport et `qualification/evaluation/VERDICT_KRIS_qualification_v042r.md`. Transmettre les trois défauts de mesure du §9 à ATHÉNA.
3. **Convergence V2 (ATLAS, ATHÉNA)** : porter la famille « suffisance présumée de l'information » (F01, §4) et le non-appel d'EOS sur les difficultés exprimées sans question (D-141, §6) comme exigences de la v0.4.3. Ne pas en faire un correctif local de l'étape 1.
