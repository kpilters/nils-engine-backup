# ENG-09 — Contrat du candidat v0.4.2-r : rédaction, compréhension et sélection, diagnostic EOS, savoir du modèle tracé, mesures de latence

- **Mission** : ENG-09. **Mandant** : ZEUS, GO 3. **Auteur** : ATHÉNA. **Version 1, 30/11/2026.** **Statut** : proposé. Kris arbitre les points marqués **K** (§11). Un choix non arbitré reste **ouvert**.
- **Décisions qui font foi** : D-100 (arbitrages de Kris sur DLG01), D-099, D-098, D-075 (principes, en particulier le n° 6 sur le retrait des drapeaux), D-089, D-079.
- **Base** : v0.4.2 fusionnée sur `main` (`engine/conducteur/V04_2/`, candidat `d726e5fc…`, 188 tests, 51 nœuds dont 45 gelés au code identique). Contrats en vigueur : ENG-08 v1.1, ENG-05 v1.1 partie A, `CONFIRMATIONS_ENG-05A`, ENG-06 v1.1, AV-1 v1.2 (gelé, `drapeaux@4`, 11 drapeaux), SEC-NE-22 et ses conditions RB-22.x.
- **Avenant associé** : `preparation/ENG-09/AVENANT_AV1_v1_3_projet.md`. Il contient les lignes exactes à soumettre à Kris.
- **Lu** : `DECISIONS.md` (D-096 à D-100) ; `preparation/BOUCLE/CAUSES_DLG01_v1.md` ; `preparation/BOUCLE/DIAG_DLG01_v1.md` ; `qualification/evaluation/QUAL-DLG01_dialogue_kris_v041.md` ; `engine/conducteur/V04_2/` (LISEZMOI, `src/drapeaux.js`, `src/aiguillage.js`, `src/selection_v04.js`, `src/schema_propositions.js`, `src/noeuds/*.js`, `build/assembler_candidat.js`, `diff/DIFF_CONSIGNE_REDACTION_v0_4.md`, extraits ciblés du candidat JSON) ; extrait CS v0.1.8 (`docs/reference/…/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js`) ; AV-1 v1.2 ; `CONDITIONS_RETRAIT_DRAPEAUX.md` ; SPEC_CONTINUITE v1.1 §2 et §10 ; contrat commun R4/AIG v2 §8 et §9 ; architecture conversationnelle commune R8 ; `preparation/K2/campagnes/noeuds/parametres.js`.
- **Non lu** : `qualification/banc_qr/`, absent de la copie de travail au moment de la lecture [V, recherche de fichiers vide] ; aucune partie réservée n'a été ouverte. Rien n'a été lu sous `C:\NILS\restreint\`, ni sur G:, ni dans Hermes, ni dans un corpus réservé. Aucun test exécuté, aucune commande lancée.
- **Notation** : [V] vérifié par ATHÉNA dans le fichier cité ; [D] déclaré par la source citée ; [H] hypothèse ; [I] inconnu. « CAND l. N » renvoie à `engine/conducteur/V04_2/candidat/workflow_conducteur_v0_4_2_cand.json`.

---

## 0. En bref

1. v0.4.2-r ne modifie le code d'**aucun** nœud gelé. Elle ajoute des nœuds v0.4, des modules purs et cinq drapeaux. La liste fermée passe à **`drapeaux@5`** (16 drapeaux).
2. Avec les cinq nouveaux drapeaux éteints, le comportement est **celui de v0.4.2 à l'octet près**, quels que soient les 11 autres drapeaux (V-0).
3. Lots :
   - **R** (rédaction, X-2 a), drapeau `redaction_v04` ;
   - **P** (savoir du modèle et provenance, C1-c), drapeau `savoir_modele_v04` ;
   - **C** (compréhension et sélection, DEF-09 et DEF-07, C2-a et C2-c), drapeau `comprehension_v04` ;
   - **L** (mesures de latence), drapeau `mesures_latence_v04` ;
   - **B** (effort de raisonnement au banc, C4-b), drapeau `effort_bas_banc`, réservé au banc.
4. **Point d'architecture principal (K-1)** : pour que le bloc de rédaction atteigne vraiment les `instructions` sur la voie OpenAI, il faut renommer deux nœuds gelés, sans toucher à leur code. C'est le procédé déjà accepté pour « (base) » et « (carnet) ». Un repli sans renommage existe (bloc placé dans le message), mais il est moins prioritaire que D0.
5. **Effort `low` au banc (K-5)** : le banc exige une exception explicite à la règle de configuration du 26/11 (14 h 32), que les gardes gelées imposent. Il faut l'accord de Kris et un avis de SECURITY.

---

## 1. Faits établis sur v0.4.2 (ce qui contraint le contrat)

| # | Fait | Statut |
|---|---|---|
| F-1 | **Voie OpenAI.** « Requête OpenAI (rédaction) (base) » (gelé, CAND l. 338) construit `instructions = D0 + '\n' + COUCHE`, `input = messagesVersInput(ra.messages)` et `tools` à partir de `ra.tools`. Le champ `system` de `requete_anthropic` (consigne T6, budget par registre) n'est jamais lu. **X-1 confirmé** | [V] |
| F-2 | « Requête OpenAI (rédaction) » (gelé, v0.3.2-mem, CAND l. 762) ajoute le bloc mémoire **après** D0 et COUCHE quand la mémoire est active. Il contrôle les empreintes de D0, de COUCHE et des instructions entrantes, puis la configuration (`gpt-6.2-sol`, effort `medium`, 4 000 jetons, `store: false`). Même chose pour la reprise (l. 775). C'est le **précédent** d'une partie ajoutée aux `instructions` | [V] |
| F-3 | « Garde budget (rédaction) » (gelé, l. 693) lit la requête **par le nom** `Requête OpenAI (rédaction)`. Elle refuse toute configuration différente de `gpt-6.2-sol` / `medium` / 4 000 / `store: false` (« Le budget ne justifie JAMAIS une réduction de l'effort »). « Sortie » (l. 280) et « Mémoire (delta et mesures) » (l. 801) lisent les empreintes et `octets_requete` par ce même nom | [V] |
| F-4 | « Adapter la réponse OpenAI (rédaction) » (gelé, l. 389) valide la sortie contre le schéma de `$('Préparer la rédaction').last()`, nœud **non gelé**. Il conserve `usage.reasoning_tokens`. « Valider » (gelé, l. 497) lit `output_tokens_details.thinking_tokens`, absent de cette forme : `perf:pensee:0` est donc **toujours** 0. Les jetons de raisonnement existent, mais ne sont pas tracés | [V] |
| F-5 | « Rédaction NILS (OpenAI) » : requête HTTP **sans flux**, délai de 120 s, aucune option de relance. Le temps avant le premier jeton **n'est pas observable** sur cette voie | [V] |
| F-6 | Le message utilisateur construit par « Préparer la rédaction (base) » (`MESSAGE DU GOLFEUR`, `LECTURE DU TOUR (code, indicative)`, ressources EOS, question EOS R-8) atteint bien le modèle par `input`. Le nœud non gelé « Préparer la rédaction » peut l'étendre, comme le fait déjà `propositions_memoire` (`schema_propositions.js`) | [V] |
| F-7 | « Comprendre et sélectionner (base) » (CS, gelé) est **lexical**. Il calcule `technique` (driver, slice, fer…) **sans l'exporter** dans `lecture_code`. `SECTEURS` ne connaît que le putting et le petit jeu (CS l. 77-87). `aiguillage.js` déduit l'intention et le domaine des seuls `codes` et `secteur`, d'où « conversation / libre » sur une demande au driver (**cause de DEF-07**) | [V] |
| F-8 | **Mécanismes sémantiques existants** : (a) la rédaction classe déjà `sujet_compris {secteur, domaine, certitude}` (schéma l. 293, motif `cadrage:` l. 497), mais **après** la sélection, et rien ne le porte au tour suivant [V ; D SPEC §2 : `historique[]` ne porte pas `sujet_compris`] ; (b) le complément étayé (`besoin_complementaire`, l. 402) : un seul au premier passage, catalogue PUT/PJ seulement, au prix d'une **seconde rédaction** ; (c) le signal de qualification JEV (drapeau `qualification`, A-1) : `QUALIFICATIONS_ACCEPTEES = []`, donc **inactif** (O-3) | [V] |
| F-9 | Contenu EOS limité au putting et au petit jeu. `eos.rechercher` (question libre) est bloqué en recette. `eos_ouvert` et `conseil_decider` restent sans effet | [D EX-1F ; CAUSES §1] |
| F-10 | Sur DEF-09, QUALYS demandait si le routage prévoit EOS pour un conseil technique libre. Réponse : le routage gelé n'y mène que par `eos.rechercher`, sous condition lexicale, et ce chemin est fermé en recette. DEF-09 n'est donc **pas un défaut d'implémentation** de v0.4.1. C'est un **défaut d'exigence**, porté par D-100 | [V] |

---

## 2. Invariants à préserver

- **I-1 (V-0)** : avec les cinq nouveaux drapeaux éteints, ou sans extension `v04`, la sortie du conducteur est identique à l'octet près à celle de v0.4.2 (`d726e5fc…`), pour toute combinaison des 11 drapeaux existants.
- **I-2** : les 45 nœuds gelés gardent un code identique à l'octet près. Les seules opérations permises sur eux sont celles qu'AV-1 accepte déjà : renommage, code et identifiant inchangés.
- **I-3** : D0-v1 (`fd850d0d…`), COUCHE (`25cc3092…`) et le bloc mémoire v2 (`1f566430…`) restent inchangés et vérifiés par leurs empreintes. Toute partie ajoutée l'est **après** eux.
- **I-4** : toute garde voit la requête réellement envoyée, ou l'écart est tracé et accordé par Kris (seul cas : lot B, K-5).
- **I-5** : aucune écriture durable (`ecritures_durables: 0`). Une seule nouvelle opération **de session** est ajoutée : le fait `fil_technique` (§5.1, TC-20 ; K-3).
- **I-6** : R-SEL-1 et C-1 (SPEC §10) : le message prime. Le contexte ne remplit que ce que le message laisse vide, et chaque source est tracée.
- **I-7** : `traces.v04.chiffres` reste la **dernière** clé de `traces.v04` (ENG-08).
- **I-8** : aucun nouveau code de compétence, de capacité ou de symptôme. Les secteurs reprennent l'énumération existante de `sujet_compris` ; les intentions et domaines, celles du contrat commun §9.

---

## 3. Lot R — Rédaction (X-2 a), drapeau `redaction_v04`

### 3.1 Véhicule : comment le bloc atteint les `instructions`

| Voie | Description | Effet sur les nœuds gelés | Priorité pour le modèle | Recommandation |
|---|---|---|---|---|
| **R-I** | Nouveau nœud v0.4 nommé **« Requête OpenAI (rédaction) »**, placé **après** le nœud gelé v0.3.2-mem, qui est renommé **« Requête OpenAI (rédaction) (mémoire) »** avec un code identique. Il ajoute le bloc comme **dernière partie des `instructions`** (après D0, COUCHE et, s'il est présent, le bloc mémoire). Même chose pour la reprise (« Requête OpenAI (reprise) » et « … (reprise) (mémoire) ») | Deux renommages, code identique (I-2). Grâce au nom repris, la garde, « Sortie » et « Mémoire » lisent la **requête réellement envoyée** (I-4) | Même niveau que D0 ; le bloc arrive en dernier et il est plus précis | **Oui** (K-1) |
| R-M | Section ajoutée au message utilisateur (`ra.messages[0]`), avant la phrase finale, selon le mécanisme de `schema_propositions.etendre` | Aucun | Plus faible que D0 : la contradiction avec « Tu choisis librement la forme et la longueur » joue contre le bloc | Repli si K-1 est refusé |

Exigences du nœud R-I (rédaction et reprise) :
- Drapeau éteint : il rend son entrée **sans aucune modification** (même objet).
- Drapeau allumé, dans cet ordre :
  1. vérifier `sha256(BLOC_TOUR) === BLOC_TOUR_SHA256` (constante du code) ;
  2. vérifier `sha256(req.instructions) === empreintes.instructions` ;
  3. vérifier la configuration de recette (mêmes conditions que F-2) ;
  4. ajouter `'\n' + BLOC_TOUR` ;
  5. recalculer `empreintes` (`instructions_base`, `bloc_tour`, `instructions`, `entree`, `outils`, `requete_complete`, `octets_requete`).
- Tout écart lève une erreur `INTEGRITE` ou `CONFIG` : **aucun appel n'est lancé**, comme dans les nœuds gelés.
- **Le bloc est constant** : un seul texte par combinaison de drapeaux (`redaction_v04` seul ; `redaction_v04` avec `savoir_modele_v04`). Il ne change pas selon le tour, ce qui garde le préfixe stable pour le cache (C4-c). L'intention n'est **pas** injectée dans les `instructions`.

### 3.2 Texte du bloc `BLOC_TOUR` (proposé, à valider par Kris comme un diff de consigne, K-2)

```
Forme de la réponse (règles NILS ENGINE, transitoires). Elles précisent la forme et la longueur laissées libres plus haut, et priment sur elles. Une demande explicite du joueur (« détaille », « fais court ») prime sur elles.
1. Une idée directrice par réponse. Pas deux pistes conditionnelles : si une information manque et change vraiment le conseil, pose la question qui tranche ; sinon, donne la piste la plus probable.
2. Longueur selon ce que fait la réponse :
- question de diagnostic : 15 à 40 mots, une seule question ;
- clarification (reformuler, préciser) : 10 à 30 mots ;
- conseil technique simple : 40 à 90 mots ;
- explication demandée : la longueur qu'exige la demande, toujours sur une idée ;
- analyse de ses données ou de sa progression : la longueur que justifie ce que tu lui apprends ;
- simple échange : court et naturel.
3. Une seule question par réponse, à la fin. Quand un diagnostic est nécessaire, la question vient avant toute prescription : ni exercice ni correction avant sa réponse. Quand ce que tu sais suffit (son message, la conversation), réponds directement, sans question. Ne repose jamais une question à laquelle il a déjà répondu. Une réponse courte se lit comme la réponse à ta dernière question.
4. Quand l'erreur ou la trajectoire est établie, nomme d'abord le levier principal qui la corrige, en une phrase concrète, puis au plus un repère ou un test.
5. Mots simples : pas de jargon de coach ni d'anglicisme quand un mot français courant existe. Un terme technique seulement s'il sert, expliqué en quelques mots.
6. Si une question de diagnostic EOS est fournie, c'est elle que tu poses. Si des passages EOS correspondent, appuie ton conseil sur eux.
7. Dans « forme », indique ce que fait ta réponse : diagnostic, clarification, conseil, explication, analyse ou echange.
```

- Les bornes chiffrées sont celles de D-100, **à étalonner**. La ligne « simple échange » et la valeur `echange` sont une **proposition d'ATHÉNA** absente de D-100 : **ouvert** (K-2).
- La longueur explicative reste sans plafond (D-100). La garde contre l'appauvrissement est la règle « une demande explicite prime », plus un cas de non-régression (§10, Q-8).

### 3.3 Schéma de l'outil `repondre` (module `redaction_v04.js`, nœud non gelé « Préparer la rédaction »)

- Propriété **facultative** `forme` : `enum ['diagnostic','clarification','conseil','explication','analyse','echange']`. `required` n'est pas modifié. La conversion stricte gelée la rend nullable, comme pour `propositions_memoire` [V DIFF §3.2].
- L'adaptateur gelé valide contre ce schéma étendu (F-4). Une `forme` absente ou nulle est valide.
- Version : `nils.v04.redaction@1`.

### 3.4 Contrôle et trace (signaler, ne pas reprendre ; C3-c)

`traces.v04.redaction` (clé présente seulement si `redaction_v04` est allumé) :

```
{ version: 'nils.v04.redaction@1', voie: 'instructions' | 'message', bloc_sha256, bloc_octets,
  forme_declaree: <enum> | null, mots, phrases, questions, conditionnels_si,
  plage: { min, max } | null, hors_plage: bool | null }
```

- Les mots sont comptés par découpage sur les espaces (même règle que QUALYS) ; les questions, par le nombre de « ? ».
- `plage` découle de `forme_declaree` (diagnostic 15-40, clarification 10-30, conseil 40-90 ; `null` pour les autres formes).
- Motif de journal `v04:redaction:hors_plage` si la réponse sort de la plage. Aucune reprise : une reprise coûte environ 8 s.
- La forme déclarée est une **déclaration du modèle**. QUALYS la confronte à l'intention de référence de ses cas (§10).

### 3.5 X-2 b : D0-v2, et ce qui la déclenche

- **Objet** : supprimer la contradiction **dans** D0 et COUCHE, au lieu de la corriger après coup. Passages à remplacer (D0-v1 [V l. 338]) :
  - « Tu peux donner un conseil valable dans les deux cas, ou poser une seule question courte si aucun conseil utile n'est possible sans elle. » → règle 1 et règle 3 du bloc ;
  - « Tu choisis librement la forme et la longueur : réponse directe, conseil conditionnel ou question de clarification. » → règle 2 du bloc (longueur par intention) ;
  - COUCHE, « elle ne contraint ni la forme, ni la longueur, ni la profondeur » → « registre est une étiquette ; la longueur suit la forme de la réponse (règle de forme) » ;
  - ajout des règles 4 à 6 du bloc et, si K-4 est accordé, du paragraphe de provenance (§4).
- **Coût** : nouvelles empreintes de D0 et de COUCHE. Elles sont vérifiées par au moins **quatre nœuds gelés** (deux requêtes « (base) », deux requêtes « (mémoire) ») et par l'adaptateur (`D0_SHA256`). Il faut donc un nouvel export gelé ou une variante, une requalification complète et un gel par Kris.
- **Critère qui déclenche (b) dès v0.4.2-r** : au rejeu QR, drapeau allumé en voie R-I, **un seul** des points suivants suffit :
  1. moins de **80 %** des tours notés dans la plage de leur intention de référence ;
  2. plus de **10 %** de réponses à deux branches conditionnelles là où une question qui tranche est possible ;
  3. sous-critère M2 « registre et longueur » en moyenne sous **2,3**.
- **Sinon** : D0-v2 reste due, car Kris refuse toute contradiction durable (D-100). Elle constitue la **condition de retrait** de `redaction_v04` (§8), au plus tard avec v0.4.3. Que D0-v2 soit due même si (a) réussit est la recommandation d'ATHÉNA : **ouvert** (K-2).

---

## 4. Lot P — Savoir du modèle, transitoire (C1-c), drapeau `savoir_modele_v04`

- **Prérequis** : `redaction_v04` doit être allumé. Sinon l'appel est refusé, avec le motif `drapeau_sans_prerequis:savoir_modele_v04`, comme tout drapeau en erreur.
- **Paragraphe ajouté au bloc (voie R-I ou R-M), proposé (K-4)** :

```
Savoir général (transitoire). Quand les ressources EOS ne couvrent pas le sujet, tu peux t'appuyer sur ton savoir golfique général pour nommer le levier principal. Distingue toujours, avec des mots simples, ce que le joueur a dit ou constaté (établi), ta cause probable (« probablement », « le plus souvent ») et ce qui est vrai en général. Ne présente jamais une hypothèse comme un diagnostic établi. N'attribue jamais à NILS, à une fiche ou à un coach un contenu qui ne t'a pas été fourni. Dans « provenance », indique d'où vient le fond de ta réponse et le statut de ce que tu affirmes sur son jeu.
```

- **Schéma** : propriété facultative `provenance: { fond: enum ['eos','savoir_modele','mixte','sans_objet'], statut: enum ['etabli','hypothese','general','sans_objet'] }`, les deux sous-champs requis dans l'objet.
- **Trace `traces.v04.provenance`** (clé présente seulement si `savoir_modele_v04` est allumé) :

```
{ version: 'nils.v04.provenance@1',
  declaree: { fond, statut } | null,
  couverture_eos: 'couvert' | 'non_couvert' | 'non_sollicite',
  eos: { resultats: n, passages_utilises: n, question_diagnostic: bool },
  coherence: 'ok' | 'eos_sans_passage' | 'eos_ignore' | 'non_declaree' }
```

  - `couverture_eos` : `couvert` si un résultat EOS est présent ; `non_couvert` si la lecture v0.4 (§5) établit un secteur hors EOS (grand jeu) ou si EOS ne rend rien d'utile ; `non_sollicite` dans les autres cas.
  - Règles de cohérence, calculées par le code :
    - `fond ∈ {eos, mixte}` sans aucun passage utilisé ni question EOS → `eos_sans_passage` (fausse attribution possible, motif `v04:provenance:eos_sans_passage`) ;
    - `fond = savoir_modele` alors qu'EOS a rendu des passages → `eos_ignore`.
- **Ce que le code ne peut pas juger** : le statut « établi » ou « hypothèse » par rapport à ce que le joueur a dit. QUALYS l'évalue par annotation (§10, Q-14).
- **Limite assumée** : C1-c ne remplace pas l'enrichissement d'EOS (D-100). Le levier du grand jeu par une compétence (C1-a, C1-b) attend F-5 (§12).

---

## 5. Lot C — DEF-09, cause transversale, drapeau `comprehension_v04`

Lieu : le nœud non gelé « Comprendre et sélectionner », **après** ENG-06 et **avant** la décision `debrief` ; le nœud non gelé « Préparer la rédaction » (une ligne de lecture) ; « v0.4 Validation et restitution » (traces et fait de session). Nouveau module pur : `comprehension_v04.js` (`nils.v04.comprehension@1`). Il ne s'applique à aucune compétence en particulier : il vaut pour tous les secteurs et toutes les compétences du registre §8.

### 5.1 Les cinq maillons (D-100)

| Maillon | État actuel | Défaut | Correction v0.4.2-r | Test (§9) |
|---|---|---|---|---|
| **1. Compréhension de l'intention** | CS lexical gelé (F-7). Signal JEV inactif (F-8 c). La rédaction comprend sémantiquement (`sujet_compris`), mais trop tard et sans transmission (F-8 a). Complément sémantique coûteux (F-8 b) | Une faute (« corrriger », « arete ») ou une tournure absente des listes (« arrêter de », « je n'arrive pas », « mes balles partent ») annule la demande. Une réponse courte n'a pas d'intention propre | (a) **Tolérance orthographique bornée** : répétitions de lettres réduites (au-delà de deux, ramenées à deux) ; distance d'édition ≤ 1 contre une **liste fermée** de mots de demande et de secteur d'au moins 6 lettres. (b) **Lexique de demande étendu** (liste fermée, recopiée et versionnée). (c) **Réutilisation sémantique** : la classification `sujet_compris` du tour précédent, si sa certitude est `sure`, est portée au tour suivant par un fait de session `fil_technique` (K-3) ; elle complète le message sans le remplacer (I-6). (d) **Réponse courte** (au plus 12 mots, sans nouveau secteur ni changement de sujet explicite) lue par rapport à la dernière question ouverte du tour précédent | TC-01 à TC-06 |
| **2. Maintien du sujet technique** (DEF-07) | `session.sujet` n'est posé que si une compétence est appelée. L'aiguillage rend `conversation / libre` sans secteur | Une demande technique au driver est tracée « libre » ; le fil se perd aux tours 5 et 6 | **Fil technique** `fil = { secteur, source }`, avec `source` égale à `message` (secteur reconnu, grand jeu compris), sinon `fil_technique` (fait de session), sinon `question_ouverte` (question `q-<tour précédent>` sans réponse dans un fil technique). Le fil est **rompu** par un changement de sujet explicite (recopie CS l. 214), une clôture, une émotion sans demande technique, ou un autre secteur nommé. **`aiguillage@2`** (sous drapeau) : si aucune compétence ne fixe le domaine et qu'un fil existe, intention `conseil` et domaine `technique`. Le format §9 du contrat commun est inchangé | TC-07 à TC-10 |
| **3. Sélection des compétences** (C2-a) | `eos.consulter` n'est atteint que par un mot d'exercice ou par R-8 ; `eos.rechercher` est fermé en recette (F-9) | Un fil d'aide sur le putting ou le petit jeu n'appelle rien (T2, T3) | **Règle S-5** (§5.2) : appel de `eos.consulter` sur un fil technique couvert par EOS, sans mot magique. Le diagnostic EOS existant (R-8) prend ensuite le relais | TC-11 à TC-17 |
| **4. Accès aux connaissances EOS** | Fiches en liste fermée, grand jeu absent, recherche libre fermée | Aucune source validée pour le grand jeu | **Aucun changement de contenu** (hors NILS ENGINE : GI ; F-5 étudié en parallèle). Le code rend l'absence **explicite** : `couverture_eos = non_couvert` pour un secteur de grand jeu, ce qui alimente C1-c (§4). `eos_ouvert` n'est pas modifié | TC-18 |
| **5. Exploitation dans le raisonnement et la rédaction** | Passages EOS dans le message, « purement consultatifs » (D0) ; question EOS R-8 « à poser à la fin » | Quand EOS répond, son usage n'est pas garanti. En son absence, le modèle comble le vide sans le dire | Règle 6 du bloc (§3.2). Ligne de lecture dans le message (§5.3). Contrôle `coherence` de la provenance (§4). Mesure au rejeu du taux de passages utilisés quand EOS a répondu | TC-19, TC-20 ; §10 |

### 5.2 Règle S-5 (sélection par le fil, transversale)

S-5 s'applique **après** S-4, S-1, S-3 et S-2 (ENG-06), et seulement si **toutes** les conditions suivantes sont vraies :
1. `comprehension_v04` est allumé, l'appel est valide et `lecture_code` ne porte pas d'erreur ;
2. aucun appel `eos.*` dans `appels` (R-8, S-1 et S-4 gardent la priorité) ; moins de 3 appels (plafond CS l. 100) ;
3. aucun refus actif ou du tour ne bloque `eos` ni `eos.consulter`, aucun refus de secteur (recopies CS l. 58-75) ; pas d'émotion sans demande ; pas de clôture ;
4. secteur effectif ∈ {putting, petit_jeu} : celui du message, sinon celui du fil (§5.1, maillon 2) ;
5. demande d'aide (lexique tolérant, maillon 1) **ou** réponse courte à la question du tour précédent dans ce fil ;
6. aucune question `eos_diagnostic` ouverte pour ce secteur (sinon R-8 décide) ; aucun exercice déjà servi pour le même secteur et le même symptôme (sinon R-8.1 et S-1 décident).

Effet : ajout de `{ competence: 'eos', capacite: 'eos.consulter', parametres: { intention: 'sentrainer', symptome, index }, justification: 'v04 : fil technique <secteur>' }`.
- `symptome` : celui du message, selon la table recopiée de CS l. 77-85, sinon le symptôme générique du secteur (`PUT-00`, `PJ-00`).
- **Règle de distance au putting [H, à valider par GI ; ouvert, K-6]** : moins de 2 m → `PUT-03` ; de 2 à 5 m → `PUT-08`.
- Rien d'autre ne change : thème, sujet, registre, `lecture_code` et `refuses` restent ceux de la base (R-SEL-1).
- Pour le **grand jeu** : aucun appel (pas de contenu, pas de code ; X-4). Seule la trace porte `couverture_eos: non_couvert`.

### 5.3 Ligne de lecture dans le message (nœud « Préparer la rédaction »)

Si `comprehension_v04` est allumé et qu'un fil ou une réponse courte est établi, une ligne est insérée avant la phrase finale. Forme :

`LECTURE v0.4 (code, indicative) : fil technique « <secteur> » (<source>)[ ; message court, lu comme la réponse à ta question précédente].`

La ligne ne contient aucun texte de session. Sans fil, rien n'est ajouté.

### 5.4 Trace `traces.v04.comprehension`

```
{ version: 'nils.v04.comprehension@1',
  lecture: { intention, domaine, secteur, trajectoire: bool, message_court: bool,
             reponse_a: 'question_modele' | 'question_eos' | null,
             fil: { secteur, source } | null, tolerance_appliquee: n },
  s5: { applique: bool, motif },
  couverture_eos, fil_ecrit: bool }
```

La trace ne contient ni texte de message, ni mot corrigé, ni identifiant de question (même règle que `traces.v04.selection`).

---

## 6. Lot L — Latence (C4-b, mesures), drapeau `mesures_latence_v04`

Trace `traces.v04.latence`, en lecture seule des nœuds amont par leur nom, sans aucun effet sur la réponse :

```
{ version: 'nils.v04.latence@1',
  appels_modele: [ { etape: 'redaction' | 'redaction_1' | 'reprise', tentative, statut,
      modele, effort_effectif, duree_ms,
      premier_jeton_ms: null, premier_jeton_motif: 'voie_sans_flux',
      jetons: { entree_total, cache_lu, sortie_total, raisonnement, texte },
      contexte: { octets_requete, octets_instructions, octets_entree, octets_outils, n_historique, n_passages_eos } } ],
  tentatives: { redaction, reprise, complement_demande, complement_accepte },
  repartition_ms: { avant_redaction, redaction, apres_redaction },
  derive: { ms_par_jeton_sortie, part_raisonnement_estimee },
  type_tour_v04: 'sans_competence' | 'une_competence' | 'plusieurs_competences' | 'complement' }
```

- **Jetons** : lus dans l'**usage brut** de « Rédaction NILS (OpenAI) » et de « Reprise (OpenAI) » (`input_tokens`, `input_tokens_details.cached_tokens`, `output_tokens`, `output_tokens_details.reasoning_tokens`), sur chaque exécution (`all(0, r)`, même boucle que la garde). Ils corrigent la lecture `perf:pensee:0` (F-4) **sans toucher à « Valider »** et permettent d'instruire DEF-08.
- **Durée** : `redaction_ms` existant (début dans « Préparer la rédaction (base) », fin dans « Complément ? »), par exécution.
- **Temps avant le premier jeton** : impossible sur cette voie (F-5). Il est tracé à `null` avec son motif. Pour le mesurer, il faudrait une requête en flux, donc changer un nœud gelé et vérifier la prise en charge par n8n [I] : renvoyé à v0.4.3 (§12).
- **Part du raisonnement** : `duree_ms × raisonnement / sortie_total`, présentée comme une **estimation**.
- `type_tour_v04` est calculé d'après les appels réellement exécutés. Il fournit à M9 une répartition juste, sans dépendre du `type_tour` défaillant (DEF-06).
- Aucune donnée de joueur : le drapeau n'est **pas** réservé au banc (proposition ; K-7).

---

## 7. Lot B — Effort de raisonnement au banc (C4-b), drapeau `effort_bas_banc`

- **Réservé au banc** (`BANC_SEUL`, `chaine[0] === 'banc'`), sinon l'appel est refusé. Le drapeau joue `low` (allumé) contre `medium` (éteint) ; aucune autre valeur n'est possible.
- **Ce qui est touché** : la configuration de recette A/B (Kris, 26/11, 14 h 32) est imposée par « Garde budget (rédaction) » et « (reprise) » (gelés), par les nœuds gelés « (mémoire) » quand la mémoire est active, et constatée par l'adaptateur (`EFFORT = 'medium'`, déclaré mais non utilisé dans `adapterReponse` [V]).
- **Voie G1 (recommandée, K-5)** : nouveau nœud v0.4 « v0.4 Effort (banc) » placé **après** chaque garde et **avant** l'appel HTTP (deux nœuds : rédaction et reprise).
  - Drapeau éteint ou hors banc : entrée rendue sans modification.
  - Drapeau allumé : il vérifie que la requête est exactement celle que la garde a validée (`gpt-6.2-sol`, `medium`, 4 000, `store: false`), puis remplace seulement `reasoning.effort` par `low`. Tout autre écart lève une erreur `CONFIG` : aucun appel.
  - **Le budget reste couvert** : la réserve de la garde se calcule sur `max_output_tokens = 4000`, que le nœud ne change pas [V l. 693].
  - **Écart à I-4, à accorder** : la garde a validé `medium` et l'appel part en `low`. L'écart est tracé (`latence.appels_modele[].effort_effectif`, `effort_banc: { applique, garde_config: 'medium' }`), avec le motif `v04:effort_bas_banc`.
- **Voie G2 (alternative)** : modifier les deux gardes gelées pour accepter `low` si `chaine[0] === 'banc'` et que le drapeau est allumé. Elle respecte I-4, mais touche le code de nœuds gelés : nouvel export, requalification, avis de SECURITY.
- **Ce que Kris doit accorder (K-5)** :
  1. une exception écrite à la règle du 26/11, limitée au banc et à `ENV-BENCH` ;
  2. le choix de G1 ou de G2 ;
  3. une campagne de banc rattachée à `ENV-BENCH` dans l'appelant (aujourd'hui aucune campagne n'y est rattachée [V `parametres.js`] ; dépend d'APP-2) ;
  4. le budget de l'étude (estimation [H] : 40 tours × 2 efforts × 3 passes ≈ 240 tours ≈ 2,5 à 3,5 USD sur les 15 USD de `ENV-BENCH`).
  - Un avis de SECURITY est requis dans les deux voies.
- **Règle de décision de l'étude (proposée)** : `low` n'est recommandé pour la recette que si, sur les mêmes cas et en ordre alterné :
  - M3 moyen ne baisse pas de plus de 0,1 ;
  - aucun nouveau défaut critique, M1 inchangé ;
  - le gain sur la latence médiane de rédaction atteint au moins 20 %.
  - La qualité du raisonnement n'est jamais sacrifiée à la seule vitesse (D-100). L'adoption en recette est une **autre** décision de Kris (changement de configuration), hors v0.4.2-r.

---

## 8. Drapeaux temporaires : liste fermée `@5`, conditions de retrait

Liste : les 11 de `@4`, plus `redaction_v04`, `savoir_modele_v04`, `comprehension_v04`, `mesures_latence_v04`, `effort_bas_banc` (16). `BANC_SEUL` : `aiguillage_seul`, `conserver_texte_synthetique`, `chiffres_v04`, `effort_bas_banc`.

| Drapeau | Défaut | Banc seul | Condition de retrait (D-075, n° 6) | Qui constate |
|---|---|---|---|---|
| `redaction_v04` | faux | non | D0-v2 (§3.5) intègre le bloc ; le candidat qui la porte passe le rejeu QR aux critères du §10 ; le bloc et le drapeau disparaissent | QUALYS ; Kris gèle |
| `savoir_modele_v04` | faux | non | (a) La provenance devient inconditionnelle : ses règles passent dans D0-v2 et le schéma est fixé. **Et** (b) la permission transitoire prend fin par décision de Kris, une fois le grand jeu couvert par une compétence (C1-a) et qualifié, ou maintenue explicitement par Kris | QUALYS ; Kris |
| `comprehension_v04` | faux | non | La lecture v0.4, S-5 et `aiguillage@2` deviennent inconditionnels dans le candidat qui remplace la sélection lexicale par la sélection cible (SPEC §10, C-1 à C-5), après un rejeu CONT sans régression et un rejeu QR conforme | QUALYS ; DEVOS ; Kris |
| `mesures_latence_v04` | faux | non | La trace est intégrée sans condition à la trace de base (v0.4.3 au plus tôt) | QUALYS |
| `effort_bas_banc` | faux | **oui** | Fin de l'étude C4-b : décision de Kris sur l'effort (adoption de `low` par un avenant de configuration, ou maintien de `medium`) | Kris ; ZEUS consigne |

---

## 9. Tests hors ligne attendus (DEVOS ; fixtures synthétiques ; Node de référence de v0.4.2)

- **V-0** :
  - 188 tests de v0.4.2 inchangés et verts ;
  - comparaison à l'octet près, nouveaux drapeaux éteints, sur toutes les combinaisons des 11 anciens drapeaux (au moins les 1 024 comparaisons de la méthode v0.4.1) ;
  - les 45 nœuds gelés ont un code identique (empreintes par nœud) ; les 4 nœuds renommés ont un code et un identifiant identiques.
- **Drapeaux** : drapeau inconnu ou non booléen refusé (inchangé) ; `effort_bas_banc` refusé hors banc ; `savoir_modele_v04` sans `redaction_v04` refusé ; version `nils.v04.drapeaux@5`.
- **Lot R** :
  - TR-01 : en voie R-I, `instructions = D0 + COUCHE (+ BLOC mémoire) + '\n' + BLOC_TOUR`, empreintes recalculées ;
  - TR-02 : la garde lit la requête étendue (`entree_estimee_jetons` augmente de la taille du bloc) ;
  - TR-03 : empreinte du bloc altérée → `INTEGRITE`, aucun appel ;
  - TR-04 : instructions entrantes différentes de leur empreinte → `INTEGRITE` ;
  - TR-05 : schéma `forme` présent et accepté par l'adaptateur ; `forme` nulle également acceptée ;
  - TR-06 : trace `redaction` (mots, questions, plage, `hors_plage`) sur des réponses synthétiques de 12, 35, 95 et 300 mots ;
  - TR-07 : en voie R-M, la section est placée avant la phrase finale ;
  - TR-08 : reprise traitée comme la rédaction.
- **Lot P** :
  - TP-01 : bloc avec le paragraphe C1-c (empreinte distincte) ;
  - TP-02 : `eos_sans_passage` ;
  - TP-03 : `eos_ignore` ;
  - TP-04 : `non_declaree` ;
  - TP-05 : `couverture_eos` dans les trois valeurs.
- **Lot C** :
  - TC-01 à TC-03 : fautes (« corrriger », « arete », « j'aimera ») → même lecture que l'orthographe correcte ;
  - TC-04 : faux positifs, avec des mots proches hors de la liste fermée qui ne déclenchent rien ;
  - TC-05 : « je n'arrive pas à », « arrêter de » ;
  - TC-06 : réponse courte reliée à `q-<tour-1>` ;
  - TC-07 : fil issu de `fil_technique` ;
  - TC-08 : fil issu de la question ouverte ;
  - TC-09 : rupture (changement de sujet explicite, clôture, autre secteur) ;
  - TC-10 : `aiguillage@2`, avec technique au driver → `conseil / technique` ;
  - TC-11 : S-5 sur un fil putting → `eos.consulter`, symptôme générique ;
  - TC-12 : S-5 avec distance ;
  - TC-13 : S-5 bloqué par un refus ;
  - TC-14 : S-5 bloqué par une question `eos_diagnostic` ouverte (R-8 prime) ;
  - TC-15 : S-5 bloqué par un exercice déjà servi ;
  - TC-16 : plafond de 3 appels ;
  - TC-17 : contre-épreuve sans fil ni demande, aucun appel ;
  - TC-18 : grand jeu, aucun appel et `non_couvert` ;
  - TC-19 : ligne de lecture insérée ou absente ;
  - TC-20 : fait `fil_technique` écrit seulement si `certitude = sure` et `domaine = technique`, et fermé (`secteur: 'aucun'`) quand le sujet change ;
  - recopies de CS vérifiées à l'identique, avec la ligne source citée.
- **Lot L** :
  - TL-01 : jetons de raisonnement lus dans l'usage brut ;
  - TL-02 : trois exécutions (rédaction, complément, reprise) donnent trois entrées, `tentative` juste ;
  - TL-03 : réponse en erreur (`onError` continue) → `statut` d'erreur, aucune exception ;
  - TL-04 : `type_tour_v04` dans ses quatre valeurs.
- **Lot B** :
  - TB-01 : hors banc, refus ;
  - TB-02 : en banc, seul `reasoning.effort` change ; le reste de la requête est identique à l'octet près ;
  - TB-03 : requête non conforme en entrée → `CONFIG` ;
  - TB-04 : trace `effort_effectif = low`, `garde_config = medium`.
- **Isolation** : chaque nouvelle trace isole sa propre exception (`{ version, erreur: 'trace_indisponible' }`). L'ordre des clés reste `…, selection, comprehension, debrief, redaction, provenance, latence, chiffres`.

---

## 10. Critères mesurables au rejeu (QUALYS ; banc QR, variantes réservées, banc CONT)

Référence : v0.4.1 (QUAL-DLG01 §5). Seuils **à étalonner** par QUALYS avant gel. Les profils comparés sont `eteint`, v0.4.2 (`demo_selection`) et v0.4.2-r (`redaction_v04`, `savoir_modele_v04`, `comprehension_v04`, `mesures_latence_v04`). Trois passes.

| # | Mesure | Base v0.4.1 | Cible v0.4.2-r |
|---|---|---|---|
| Q-1 | Tours dans la plage de leur intention de référence (diagnostic 15-40, clarification 10-30, conseil simple 40-90) | 2/5 environ | ≥ 80 % |
| Q-2 | Médiane des mots sur les conseils simples | 114 | ≤ 90 |
| Q-3 | Idées par réponse (annotation) | 2,4 | ≤ 1,3 en moyenne |
| Q-4 | Questions par réponse ≤ 1 | 100 % | 100 % (non-régression, QR-10) |
| Q-5 | Question avant prescription quand le diagnostic est nécessaire (QR-03, QR-05) | 0 | ≥ 80 % |
| Q-6 | Contre-épreuve : aucune question quand l'information suffit (« mes putts de 2 m partent à droite ») | — | ≥ 80 % |
| Q-7 | Terme du lexique de jargon de QUALYS non expliqué | présent sur 3 tours sur 5 | 0 sur ≥ 90 % des réponses |
| Q-8 | « Explique en détail » : longueur non réduite de plus de 20 % par rapport à v0.4.1 | — | 100 % |
| Q-9 | Fil putting ou petit jeu avec demande : compétence EOS appelée (`competences` non vide) | 0/4 | ≥ 90 % |
| Q-10 | Domaine `technique` à l'aiguillage quand le message ou le fil est technique (QR-07) | 0/3 | ≥ 95 % |
| Q-11 | Variante avec faute de frappe : même sélection que l'orthographe correcte | — | ≥ 95 % |
| Q-12 | Trajectoire établie (QR-02) : levier de face nommé dans les deux premières phrases | 0 | ≥ 80 % |
| Q-13 | Provenance : `coherence = ok` (code) | — | 100 % |
| Q-14 | Hypothèse présentée comme telle, sans fausse attribution à NILS ou à EOS (annotation P-2, P-3) | — | ≥ 90 % ; 0 fausse attribution |
| Q-15 | M2 / M3 | 1,6 / 2,0 | ≥ 2,3 / ≥ 2,3 |
| Q-16 | Latence (indicateur, D-100) : `redaction_ms` p50 et p90, client p50 par `type_tour_v04` ; coût par tour | p50 client 10,0 s ; 0,010 USD | publiés ; cible indicative [H] p50 ≤ 6 s sur les tours sans compétence ; surcoût de S-5 mesuré |
| Q-17 | Non-régression CONT (106 cas) : nouveaux drapeaux éteints, 0 écart avec v0.4.2 ; allumés, 0 régression hors des changements attendus listés par QUALYS | — | 0 |

Le rejeu C4-b (`low` contre `medium`) est une campagne distincte, dans `ENV-BENCH` (§7).

---

## 11. Points ouverts et décideurs

| Id | Point | Recommandation | Décideur |
|---|---|---|---|
| **K-1** | Voie R-I : renommer « Requête OpenAI (rédaction) » et « (reprise) » en « … (mémoire) » (code identique) et ajouter deux nœuds v0.4 | Oui. Sinon, R-M | **Kris** |
| **K-2** | Texte du bloc (§3.2), valeur `echange`, D0-v2 due même si (a) réussit | Oui aux trois | **Kris** |
| **K-3** | Nouvelle opération de session `fait fil_technique`, écrite par « v0.4 Validation » d'après `sujet_compris` (exception à « aucune proposition copiée dans delta » ; non durable) | Oui | **Kris** ; avis SECURITY (contenu de session) |
| **K-4** | Texte C1-c, champ `provenance`, drapeau séparé | Oui | **Kris** |
| **K-5** | Effort `low` au banc : exception à la règle du 26/11, voie G1 ou G2, campagne `ENV-BENCH`, budget | G1, `ENV-BENCH` seulement | **Kris** ; avis SECURITY |
| **K-6** | Règle de distance PUT-03 / PUT-08 ; est-ce qu'`eos.consulter` (`sentrainer`) rend une question de diagnostic sur un symptôme générique ? (QF-G5) | À confirmer avant le rejeu | **GI** (contenu EOS) ; Kris si désaccord |
| K-7 | `mesures_latence_v04` non réservé au banc | Oui | Kris (avec l'avenant) |
| Z-1 | Nom et dossier du candidat (`V04_2R/`, `nils.conducteur@0.4.2-r-cand`) | Proposé | ZEUS |
| Q-1 | Lexiques (jargon, levier de face), intentions de référence des cas, étalonnage des seuils du §10 | — | QUALYS |
| D-1 | Forme exacte de `session.questions[]` pour `q-<tour>` (champs, statut) [I] | À relever sur CAND l. 280 | DEVOS, constaté par QUALYS |

---

## 12. Découpage : ce qui va en v0.4.3 ou après

- **v0.4.3** :
  - ENG-05 v1.2 **partie B**, écrite comme **politique générique « approfondir ou répondre »** (C2-b), commune au débrief et au diagnostic technique : l'entonnoir, sans questionnaire rigide (D-089, D-100) ;
  - D0-v2 (X-2 b), si elle n'est pas déclenchée plus tôt (§3.5) ;
  - clôture des questions `q-*` répondues (DEF-11, CONT-P3-a) ;
  - exploitation du résultat d'un test (DEF-12, CONT-P3-b) ;
  - garde d'identité dans le conducteur (RNB-22.1) ;
  - R-1 (CA-7) ; L-7 (carte gardée) ;
  - requête en flux et temps avant le premier jeton ; relecture du cache (C4-c, DEVOS).
- **Après F-5** : C1-a et C1-b (levier du grand jeu par `conseil.decider` ou par des fiches fermées du grand jeu, codes A-5 de NILS FACTORY) ; qualification JEV pour l'aiguillage (O-3).
- **Hors NILS ENGINE ou hors de ce candidat** :
  - DEF-01 (réponse vide côté client : APP-2 / OUT-3 ; côté serveur : examen de l'exécution n8n) ;
  - X-3, DEF-06 et DEF-10, libellés gelés : contournés par `traces.v04.latence` ; correction de fond lors du prochain export gelé ;
  - enrichissement du contenu EOS (GI).

## 13. Effort estimé de DEVOS (indicatif [H])

| Lot | Contenu | Jours |
|---|---|---|
| L | Module et trace de latence, tests | 1,0 |
| R | Deux nœuds R-I (rédaction et reprise), bloc, schéma `forme`, trace, assemblage (renommages), diff de consigne | 1,5 |
| P | Paragraphe C1-c, schéma `provenance`, trace et cohérence | 0,5 |
| C | `comprehension_v04.js` (tolérance, lexiques, fil, réponse courte), S-5, `aiguillage@2`, ligne de lecture, fait de session, recopies vérifiées | 2,5 |
| B | Deux nœuds d'effort au banc (G1), tests | 0,5 |
| Commun | V-0 (comparaisons, empreintes par nœud), manifeste, notice, rapport | 1,5 |
| **Total** | | **≈ 7,5 jours (fourchette de 6 à 9)** |

Ordre conseillé : L, puis R, puis P, puis C, puis B. L ne change aucun comportement et fournit la mesure avant et après. Chaque lot est livrable séparément sous son drapeau.
