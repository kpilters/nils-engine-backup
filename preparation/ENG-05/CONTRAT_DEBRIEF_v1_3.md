# ENG-05 — Contrat v1.3 : delta sur la v1.2 (compte des questions, arbitrages A-1 à A-7, précisions P-1 à P-3)

- **Version** : v1.3, 02/12/2026. **Auteur** : ATHÉNA. **Mandant** : ZEUS (mission ENG-05-v1.3, GO 3, D-114, D-121).
- **Statut** : proposé, non gelé. Aucun contrat gelé n'est modifié. La v1.2 et la v1.1 restent en place et font foi pour tout ce qui n'est pas remplacé ici.
- **Lu** : `engine/conducteur/V04_3/` (rapport L1-L2, `src/approfondir_v04.js`, tests, harnais, fixtures) ; v1.2 ; v1.1 ; `PLAN_V043_v1.md` ; ENG-09 v1 à v1.3 ; `DECISIONS.md` D-113 à D-121 (extraits) ; extrait CS v0.1.8 l. 1-223 ; `V04_2R/src/noeuds/n_validation.js` ; candidat `0da0d185…` (recherches ciblées).
- **Non lu** : `qualification/banc_qr/reserve/`, dossier restreint, G:, fichiers de `.claude`. Aucune commande ni test exécuté.
- **Notation** : [V] vérifié ; [D] déclaré ; [H] hypothèse ; [I] inconnu.

## 1. P-2 et P-1 : compter les questions (remplace P-2 du plan §4 et la ligne « Identité du diagnostic » de la v1.2 §B7)

### 1.1 Décision

La question est **marquée au moment où elle est posée**. On ne la reconstitue pas après coup. C'est l'option (b) de DEVOS, sans opération nouvelle : « v0.4 Validation » ajoute un champ `diag` à l'opération `question` déjà présente dans le `delta`.

L'option (a), les `q-<tour>` consécutives du fil, est écartée. Elle compterait aussi des questions sans rapport avec un diagnostic, remettrait le compte à zéro après une digression et dépendrait d'une reconstitution fragile. `sujet_id` n'est lu dans aucun cas.

### 1.2 Marque `diag`

```
diag: { v: 1, famille: 'technique', secteur: <énumération sujet_compris>, origine: 'modele'|'eos',
        tour: <tour_id>, relance: bool, clos: bool, differe: bool }
```

- Aucune nouvelle clé de session, aucun compteur stocké, aucun texte nouveau. `bunker` est compté comme `petit_jeu` (CS l. 83).
- **Question du modèle marquée** si : `comprehension_v04` allumé ; le `delta` porte `q-<tour>` ; le fil a un secteur ; aucune question de compétence au tour ; et `forme = diagnostic`. Si `forme` est absente, la question est marquée quand le tour est une demande d'aide ou la suite d'un diagnostic ouvert.
- **P-1, au tour de RK-9** : la question du modèle est marquée quelle que soit `forme`, sauf `echange`. Aux tours suivants, la marque la rend lisible. Le paramètre `rk9` disparaît de `compterQuestions` (pas de double compte).
- **Question EOS** : « v0.4 Validation » appose `diag` (`origine: eos`, `tour`) sur l'opération `eos_diagnostic` du `delta`. Elle sert à A-1. Elle n'ajoute rien au compte.
- **Sans `tour_id`** (`q-x`) : pas de marque ; `n_questions: null`, `compte_motif: 'tour_id_absent'`.

### 1.3 Compte (diagnostic = famille et secteur, tant qu'il n'est pas clos)

`n` = questions de compétence (`questions_posees` d'EOS ; 0 au grand jeu), plus les questions `origine: modele` du même secteur, avec `clos: false`, `relance: false` et une réponse différente de `non posée`.

- Le compte survit à une digression et à un autre secteur. Le motif `p2_non_lisible` est supprimé. Sans secteur : `compte_motif: 'secteur_absent'`.
- **Clôture** (`clos: true`) : après `sortie:abandon`, `sortie:decision` ou `sortie:directe` ; ou quand la réponse servie sur ce secteur ne contient aucun « ? » et que `forme` vaut `conseil` ou `analyse` (ou est absente), hors décisions `suspendre` et `ne_sait_pas`. Un nouveau souci dans le même secteur repart alors de zéro.
- **Reformulation** : si la question précédente n'a pas reçu de réponse (`statut: 'aucune'`), la nouvelle question marquée porte `relance: true` et n'est pas comptée. Une seule ; à la seconde absence, la question est fermée `sans réponse`.
- **Réémission** : pour modifier une marque, « v0.4 Validation » réémet l'élément de session existant (même `id`, mêmes champs, réponse du tour comprise), avec `fiche` réapposée seulement si l'identité l'autorise. « Lire l'appel » retire `fiche` à la relecture et garde les autres champs [V l. 69].

### 1.4 Garde au grand jeu

Aucune compétence ne propose la question : le code agit par la consigne (§3) et signale `garde_atteinte`. Une `q-<tour>` réellement posée reste enregistrée, même au-delà de 3 (AR-12), pour que la réponse soit lue. La règle « au-delà, aucune question enregistrée » (§B6.2) vaut pour les seules questions de compétence.

### 1.5 Clôture des `q-<tour>` (AR-5, DEF-11)

- Valeur de fermeture ajoutée au §B7 : `répondue` (jamais lue comme une réponse par AR-1).
- « v0.4 Validation » ferme la `q-<tour>` active si `reponse_comprise.statut` vaut `reponse` ou `autre`, ou, sans `reponse_comprise`, si le message est court. `ne_sait_pas` donne `ne sait pas`. `aucune` la laisse ouverte (relance).

## 2. A-1 à A-7

| N° | Arbitrage | Règle qui fait foi |
|---|---|---|
| **A-1** question EOS sans tour | **Corrigé** | Active si `diag.tour` est le dernier `tour_id` de l'historique ; en sommeil sinon ; active sans marque ou sans `tour_id` (comportement actuel). **En sommeil** : la ligne 6 reste (réponse appariée : R-8 gelé la lit déjà) ; les lignes 3, 4, 7, 8, 9 et la clôture simple (ligne 1) n'agissent pas ; `ARRET` et `DECISION` explicites la ferment (v1.1 E-2, E-3). La ligne 10 devient atteignable en technique : motif `RETOUR`, **ou** message qui nomme le secteur de la question avec une demande d'aide. Après la ligne 9, une question réémise pour reformulation reçoit le `tour` courant |
| **A-2** « et … » suspend | **Corrigé** | La ligne 4 ne s'applique d'emblée qu'aux marqueurs forts (`sinon`, `autre chose`, `changeons`, `parlons`, `au fait`, `rien a voir`, `autre question`, `autre sujet`). `et` en tête ne suspend jamais seul. Une compétence sans lien, ou un autre secteur nommé, ne suspend que si la réponse **n'est pas** appariée. Si elle l'est : `poursuivre`, appels de « (base) » conservés, plafond de 3 |
| **A-3** demande directe et réponse | **Corrigé** | Ligne 3 : `sortie:directe` dans tous les cas, sans question. Si le message apparie aussi la question active, la fermeture porte **la réponse** (et non `demande directe`), et l'appel transmet ses `causes`. Variante de TD-33 : `sortie:directe`, réponse gardée, appel `eos` conservé |
| **A-4** résultat annoncé après « ne sait pas » | **Corrigé** | Ligne **10 bis** : aucune question active ; la dernière question de diagnostic EOS est fermée `ne sait pas`, son `tour` est encore dans l'historique, son diagnostic n'a pas été fermé par une sortie ; pas de marqueur fort, de compétence sans lien ni d'autre secteur ; le message apparie une réponse attendue. Effet : `poursuivre`, `repondre` avec la réponse, appel avec ses `causes` (il remplace un appel `eos` du même secteur). Au grand jeu, le modèle lit le résultat dans la conversation |
| **A-5** il redemande l'exercice sans répondre | **(base) prime** | Ligne **3 bis** : si `ops_code` porte la fermeture `sans réponse : il redemande l'exercice` (CS l. 125-129), décision `sortie:directe`, aucune opération ajoutée, appel de « (base) » conservé, aucune question. La ligne 9 ne s'applique pas. Ce cas compte comme impatience (AR-3 iii) |
| **A-6** « impatience » sans motif | **Confirmé** | Le code voit `DIRECT`, `DECISION`, leurs fermetures et la relance de la ligne 3 bis. Le reste revient au modèle. Aucun lexique ajouté |
| **A-7** « à droite plutôt » | **Corrigé** | Si le dernier marqueur est `plutôt` et qu'aucun mot utile ne le suit, on lit le message entier (réponse unique toujours exigée). Les autres marqueurs sont inchangés. Vaut pour `approfondir_v04` seul |

**Sans nouvelle question à un tour de sortie** (précise AR-6 et AR-8) : si la décision est `sortie:abandon`, `sortie:decision`, `sortie:directe` ou `ne_sait_pas`, aucune question rendue par la compétence n'est proposée à ce tour ; elle n'est ni comptée ni marquée posée. Pour `ne_sait_pas`, ce point est le défaut de la question Q-D (§7). Avec RK-9 et `DIRECT` au même tour : la retenue de l'exercice demeure, la question disparaît, et NILS donne sa piste en la disant probable.

**Poursuite différée** (§B6.2 ligne 9, non codée en L1) : ligne **10 ter**. Quand une réponse comprise par le modèle ferme une question EOS (`diag.differe: true`), l'appel part au tour suivant (décision `poursuivre`) si le diagnostic n'est pas clos et que le joueur y reste ; `differe` repasse à `false`. Avec `statut: 'autre'` : fermeture `sans réponse`, appel différé sans `causes`, sans reformulation.

### Lectures du §6 du rapport

| Lecture | Verdict |
|---|---|
| 1 (portée des lignes 1 à 4) | **Corrigée** pour une question en sommeil (A-1). Confirmée pour le reste |
| 2 (choix de la question) | **Remplacée** : la question active l'emporte (EOS, puis débrief, puis `q-<tour>` marquée) ; sinon la plus récente en sommeil, ou celle du secteur nommé |
| 3 (compétence sans lien) | **Confirmée**, sous la condition d'A-2. Pour une `q-<tour>` marquée : compétence autre qu'EOS, appel EOS d'un autre secteur, ou autre secteur nommé |
| 4 (question précédente) | **Confirmée** |
| 5 (ordre de lecture d'AR-1) | **Confirmée**, avec A-7 |
| 6 (renvoi à L4) | **Confirmée** |

## 3. Consigne de tour (complète §B8 ; reste soumise à K-5)

Deux lignes conditionnelles ajoutées :
- deux questions déjà posées, sans « ne sait pas », impatience ni décision : « Une troisième question seulement si elle change vraiment le conseil. »
- il ne sait pas, à ce tour : « Pas de nouvelle question à ce tour. »

La ligne « Conclus maintenant » vaut pour la garde, la demande directe, la relance de la ligne 3 bis, et pour une troisième question refusée. Au grand jeu à la garde, elle ajoute : « présente ta piste comme probable. »

## 4. Précisions du plan intégrées et valeurs périmées

| Élément | Valeur qui fait foi |
|---|---|
| P-1 | §1.2 |
| P-2 | **remplacée** par le §1 |
| P-3 | Graphe putting déclaré limité à 2 questions [D] ; réglage en base [I]. La garde à 3 ne force rien. AR-QR-12 se construit au grand jeu ou sur fixture |
| `ENTONNOIR_MAX_QUESTIONS = 4` (v1.1 §B4.3, §B8, §10 ; TD-30) | `QUESTIONS_GARDE = 3`. La ligne d'avenant K-4 doit citer `QUESTIONS_GARDE` |
| ENG-09 « v1 et v1.1 » comme base (v1.2) | v1 à v1.3 (`comprehension@3`, `provenance@2`, RK-9) |
| §B19, v0.4.2-r qualifiée avant B-T | L3 et L4 partent à l'acceptation hors ligne de L0 (Z-3, D-115) ; la qualification de v0.4.2-r reste préalable à celle de v0.4.3 |
| CA-9, « 51 nœuds » | 53 à l'étape 1, 55 annoncés après l'étape 2 [D] |
| Ordre des traces de la v1.1 §7 | v1.2 §B11 |
| Contrat d'interface du débrief après P-1 (« v1.2 », « v1.3 ») | **v1.4**. B-D reste inchangé et [H-P1] ; le compte de questions du modèle pendant un débrief y sera traité |
| K-4, K-7 à K-10 | retenus pour le développement (D-121) ; K-5, K-2, K-6 ouverts |

## 5. Actions DEVOS

### 5.1 Reprise de L1-L2 (avant qualification ; module et harnais, rien de branché)

| Objet | Changement |
|---|---|
| `compterQuestions` | §1.3 ; entrée `secteur` ; plus de `competence: false → null` ni de `rk9` |
| Fonction pure de marquage (nouvelle) | §1.2, §1.3, §1.5 : rend le `delta` marqué, les clôtures et les réémissions |
| `questionDiagnostic`, `decider` | `q-<tour>` marquées (sans réponses attendues : lignes 1 à 4, 8, 9) ; A-1 à A-5 ; lignes 3 bis, 10 bis, 10 ter. La liste des décisions ne change pas |
| `evaluerQuestion` | entrée `decision` : aucune question à un tour de sortie (motif `sortie`) |
| `apresMarqueur` ou son appelant | A-7 |
| `FERMETURES`, `estReponse` | ajouter `répondue` ; la relance de base compte comme impatience |
| Harnais | marquage imité, grand jeu sans compétence, fusion T3 inchangée |

**Entrées nouvelles du module**, fournies par l'appelant : `secteur_message`, `fil` (secteur), `message_court`, `forme`, `reponse_comprise`, `rk9`.

**Tests modifiés** (déclarés dans le rapport) : TA-04 (le compte au grand jeu devient lisible) ; test « P-1 » (marque au lieu de `rk9`) ; TA-16 harnais (aucune question au tour « ne sait pas ») ; TA-17 (`variante girafe, dis moi juste quoi faire` : réponse enregistrée, causes transmises) ; TA-19 (ajouter `sinon`, et le cas `et` en tête).

**Tests ajoutés** :

| N° | Attendu |
|---|---|
| TA-25 | Grand jeu : deux questions marquées → `n = 2` ; troisième sous conditions ; au-delà, `garde_atteinte`, question gardée |
| TA-26 | Marquage : `diagnostic` marquée ; `clarification`, `echange`, question de calendrier non marquées ; `forme` absente selon §1.2 |
| TA-27 | Conclusion → `clos` ; nouveau souci du même secteur → `n = 0` ; `suspendre` et `ne_sait_pas` ne closent pas |
| TA-28 | Digression, autre secteur, retour : compte conservé, question répondue non reposée |
| TA-29 | P-1 : tour RK-9, puis tour suivant avec EOS : compte additionné, sans double compte |
| TA-30 | Sans `tour_id` : aucune marque, `tour_id_absent` |
| TA-31 | A-1 : EOS active puis en sommeil ; « cela dépend », « je ne sais pas » non lus ; réponse appariée lue ; retour atteint la ligne 10 |
| TA-32 | A-2 : « et … » avec réponse appariée → `poursuivre` ; « et » avec autre secteur sans réponse → `suspendre` ; deuxième tour d'AR-QR-13 en fixture |
| TA-33 | A-3 : réponse et demande d'exercice au même message |
| TA-34 | A-4 : résultat tardif relu ; hors conditions, aucun effet |
| TA-35 | A-5 : relance de « (base) » → `sortie:directe`, aucune question |
| TA-36 | A-7 : « variante girafe plutôt » apparié ; autres marqueurs inchangés |
| TA-37 | Aucune question rendue n'est posée aux quatre décisions de sortie |
| TA-38 | Ligne 10 ter et `statut: 'autre'` |
| TA-39 | §1.5 : fermeture `répondue`, relance unique, puis `sans réponse` |

Effort indicatif [H] : 1,5 j.

### 5.2 Ajouts à L4

Brancher le marquage, les réémissions et le retrait de `q-<tour>` quand une question EOS est réémise ; consigne du §3 ; TA-20 et TA-24 couvrent la marque ; TA-21 : aucune trace de `diag.tour` ; TA-22 : drapeaux éteints, aucune marque. **[I] à constater avec preuve** : rien après « v0.4 Validation » ne réécrit le `delta` ; l'appelant conserve le champ `diag` à la fusion ; `tour_id` présent dans l'historique. Effort [H] : +0,5 j.

## 6. Ce que le lot C de v0.4.2-r (L0) doit fournir

Le lot C n'écrit **aucune** marque.

1. Une sortie en mémoire de `comprehension_v04` (jamais dans la trace ni la session), lisible par « Préparer la rédaction » et « v0.4 Validation » : secteur du message ; fil `{ secteur, source }` ; les deux messages précédents du joueur **dans le même fil**, arrêtés à la dernière rupture ; message après tolérance ; message court ; `reponse_a` ; demande d'aide ; appel S-5 ; état de RK-9 (D-3).
2. **Contradiction à corriger (ENG-09 v1 §5.1, maillon 2)** : la recopie de CS l. 214 fait de « et … » une rupture du fil. « Et elles tournent encore à droite » ferait alors oublier ce que le joueur vient de dire. Demande : `et` en tête ne rompt pas seul le fil ; un autre secteur nommé ou un marqueur fort le rompt. CS gelé n'est pas touché. Test : fil conservé sur ce message, rompu sur « et mon bunker ? ».
3. Si ZEUS ne veut pas étendre L0, les points 1 et 2 se font dans la copie `V04_3/` en L3 ; le point 2 doit alors être consigné comme écart à ENG-09.

## 7. Question pour Kris

**Q-D (nouvelle).** « Quand NILS te pose une question et que tu réponds “je ne sais pas”, préfères-tu qu'il te propose une chose simple à observer, ou sa piste la plus probable, sans autre question à ce moment-là ? Ou qu'il puisse te poser tout de suite une autre question, plus facile ? »
- **Recommandation et défaut applicable entre-temps** : une chose à observer ou la piste probable, sans autre question. **Ouvert, Kris.** L'autre choix ne change qu'une condition du §2 (`ne_sait_pas`), TA-16 et TA-37.

Q-A, Q-B et Q-C (plan §6) sont inchangées ; Q-A porte sur le texte du §B8 complété au §3.

## 8. SECURITY, avenant, dépendances

- **Avis SECURITY requis**, dans S-1 (K-7, K-9), avant gel du candidat v0.4.3 ; il ne bloque pas la reprise hors ligne de L1-L2. Objet nouveau : champ `diag` en session (valeurs fermées et `tour_id`), valeur `répondue`, réémission d'éléments existants avec leur texte, rattachement de `fiche`, appels `eos.consulter` des lignes 10 bis et 10 ter. Aucune écriture durable, aucune nouvelle capacité.
- **Avenant** : à joindre à la ligne K-9 soumise à Kris avec la version à tester : « `repondre`, et marque `diag` sur les opérations `question` de la session, y compris par réémission ; valeurs fermées, aucun texte nouveau ». ZEUS juge si le défaut K-9 de D-121 couvre cette extension ; je ne le tranche pas. **Ouvert.**
- **ENG-09** : le point 2 du §6 demande une précision au contrat v0.4.2-r (ZEUS).
- **QUALYS** : AR-QR-13 et AR-QR-20 deviennent comptables ; mesurer la justesse de la marque (annotation : question de diagnostic ou non).

## 9. Limites ajoutées

- **LB-7** : au grand jeu, le compte repose sur la `forme` déclarée par le modèle, et la garde agit par la consigne seulement. Une question qui ne termine pas la réponse n'a pas de `q-<tour>` [V D-1] et n'est pas comptée.
- **LB-8** : la relance de « (base) » (CS l. 125) se déclenche sur des mots comme « travailler » ou « séance », même dans une réponse libre. Comportement gelé, à annoter.
- **LB-9** : un diagnostic laissé en sommeil sans conclusion garde son compte ; un souci différent du même secteur peut alors être conclu plus tôt.
