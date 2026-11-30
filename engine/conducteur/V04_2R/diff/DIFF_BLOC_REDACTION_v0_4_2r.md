# Diff exact de la consigne de rédaction — candidat v0.4.2-r (lots R et P)

**Statut : SOUMIS À VALIDATION (K3-2 et K3-3 accordés par Kris, D-103 ; ce document est le diff exact à contrôler).** Aucune exécution payante ne doit l'utiliser avant le rejeu de QUALYS.
Généré par `build/generer_diff_bloc.js` à partir de `src/redaction_v04.js` et de la fonction `strictNode` du nœud gelé « Requête OpenAI (rédaction) (base) ». Le texte du bloc est transcrit à l'identique du CONTRAT ENG-09 v1 §3.2 et §4 (`src/blocs_v04.js`, généré par `build/generer_blocs.js`).

## 1. Ce qui ne change pas

- D0-v1 (`fd850d0d…`), la couche CORE (`25cc3092…`) et le bloc mémoire v2 (`1f566430…`) : **inchangés** ; leurs nœuds gelés les vérifient par empreinte.
- Le champ `system` de la requête du conducteur, le message utilisateur, le modèle, l'effort (`medium`), le plafond de sortie (4 000) et `store: false` : inchangés (la garde budgétaire gelée refuse tout autre réglage).
- Drapeaux éteints : la requête est celle de v0.4.2, octet pour octet.

## 2. Ajout n° 1 — dernière partie des instructions (voie R-I, K3-1)

Nœuds v0.4 « Requête OpenAI (rédaction) » et « Requête OpenAI (reprise) », placés après les nœuds gelés renommés « (mémoire) » et avant la garde budgétaire :
`instructions = D0 + "\n" + COUCHE [+ "\n" + BLOC mémoire v2] + "\n" + BLOC_TOUR`.

| Combinaison de drapeaux | Texte ajouté | Octets | SHA-256 | Jetons estimés (÷ 3,5) |
|---|---|---|---|---|
| `redaction_v04` seul | `BLOC_TOUR` (7 règles) | 1857 | `1d608351ef621b5bcdbf8822a7d43c9ded8c173dd2a4df220a2908320d1120f5` | 531 |
| `redaction_v04` + `savoir_modele_v04` | `BLOC_TOUR` + "\n" + paragraphe « Savoir général (transitoire) » | 2483 | `9a04b40252fe6a767e38bc31ef4cacd1ef539e42a81c8cc2d156a342b2b0d6ba` | 710 |

Le bloc est **constant** par combinaison de drapeaux (même suffixe quel que soit le tour) : le préfixe des instructions reste stable pour le cache. L'intention n'est pas injectée.

### 2.1 Texte ajouté, `redaction_v04` seul

```diff
 …(D0 + COUCHE + bloc mémoire v2 s'il est présent)…
+Forme de la réponse (règles NILS ENGINE, transitoires). Elles précisent la forme et la longueur laissées libres plus haut, et priment sur elles. Une demande explicite du joueur (« détaille », « fais court ») prime sur elles.
+1. Une idée directrice par réponse. Pas deux pistes conditionnelles : si une information manque et change vraiment le conseil, pose la question qui tranche ; sinon, donne la piste la plus probable.
+2. Longueur selon ce que fait la réponse :
+- question de diagnostic : 15 à 40 mots, une seule question ;
+- clarification (reformuler, préciser) : 10 à 30 mots ;
+- conseil technique simple : 40 à 90 mots ;
+- explication demandée : la longueur qu'exige la demande, toujours sur une idée ;
+- analyse de ses données ou de sa progression : la longueur que justifie ce que tu lui apprends ;
+- simple échange : court et naturel.
+3. Une seule question par réponse, à la fin. Quand un diagnostic est nécessaire, la question vient avant toute prescription : ni exercice ni correction avant sa réponse. Quand ce que tu sais suffit (son message, la conversation), réponds directement, sans question. Ne repose jamais une question à laquelle il a déjà répondu. Une réponse courte se lit comme la réponse à ta dernière question.
+4. Quand l'erreur ou la trajectoire est établie, nomme d'abord le levier principal qui la corrige, en une phrase concrète, puis au plus un repère ou un test.
+5. Mots simples : pas de jargon de coach ni d'anglicisme quand un mot français courant existe. Un terme technique seulement s'il sert, expliqué en quelques mots.
+6. Si une question de diagnostic EOS est fournie, c'est elle que tu poses. Si des passages EOS correspondent, appuie ton conseil sur eux.
+7. Dans « forme », indique ce que fait ta réponse : diagnostic, clarification, conseil, explication, analyse ou echange.
```

### 2.2 Texte ajouté en plus, `savoir_modele_v04`

```diff
+Savoir général (transitoire). Quand les ressources EOS ne couvrent pas le sujet, tu peux t'appuyer sur ton savoir golfique général pour nommer le levier principal. Distingue toujours, avec des mots simples, ce que le joueur a dit ou constaté (établi), ta cause probable (« probablement », « le plus souvent ») et ce qui est vrai en général. Ne présente jamais une hypothèse comme un diagnostic établi. N'attribue jamais à NILS, à une fiche ou à un coach un contenu qui ne t'a pas été fourni. Dans « provenance », indique d'où vient le fond de ta réponse et le statut de ce que tu affirmes sur son jeu.
```

## 3. Ajout n° 2 — schéma de l'outil « repondre »

Propriétés **facultatives** (`required` inchangé ; la conversion stricte gelée les rend nullables) :
- `forme` (`redaction_v04`) : `{"type":"string","enum":["diagnostic","clarification","conseil","explication","analyse","echange"]}` ; converti : `{"type":["string","null"],"enum":["diagnostic","clarification","conseil","explication","analyse","echange",null]}` (113 caractères).
- `provenance` (`savoir_modele_v04`) : `{"type":"object","additionalProperties":false,"required":["fond","statut"],"properties":{"fond":{"type":"string","enum":["eos","savoir_modele","mixte","sans_objet"]},"statut":{"type":"string","enum":["etabli","hypothese","general","sans_objet"]}}}` ; converti : `{"type":["object","null"],"properties":{"fond":{"type":"string","enum":["eos","savoir_modele","mixte","sans_objet"]},"statut":{"type":"string","enum":["etabli","hypothese","general","sans_objet"]}},"required":["fond","statut"],"additionalProperties":false}` (256 caractères).

## 4. Contradictions résiduelles avec D0-v1 et la couche CORE (à ne pas masquer)

Le bloc dit qu'il « précise la forme et la longueur laissées libres plus haut, et prime sur elles ». D0-v1 contient encore « Tu choisis librement la forme et la longueur : réponse directe, conseil conditionnel ou question de clarification » et « Tu peux donner un conseil valable dans les deux cas, ou poser une seule question courte… » ; la couche CORE contient « elle ne contraint ni la forme, ni la longueur, ni la profondeur ». Ces passages ne sont **pas** modifiés (I-3) : leur remplacement est D0-v2 (CONTRAT §3.5, K3-2 : due même si le bloc suffit ; critères de déclenchement §3.5).
