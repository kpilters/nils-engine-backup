# HYB-S1 — forme de `ecarts_contexte` dans la ligne A.5 (déclaration DEVOS)

Mission HYB-S1-FORME. Établi par lecture du code ; aucune exécution, aucun appel. Référence : `HYB-S1_contrat.md` §A.5.

Fichiers lus, sous `C:\NILS\nils-engine\.worktrees\v2-releve\engine\conducteur\V04_2R_S1\mesure\` :

| Fichier | SHA-256 | Version déclarée |
|---|---|---|
| `entree_cas.js` | `ED41B6F175E694AE068E019798D8427CF5EEC01732445EE1FB8217D70E61776C` | `nils.s1.entree@1` |
| `sortie_s1.js` | `5DD1BF6FA9AF6AFA29C1C188E2A2F0245DDCE0A1A915A28A0D660F5D953924EA` | `nils.s1.sortie@1` |

## Forme

- **Type** : tableau JSON de chaînes. Aucun élément objet, donc **aucun nom de clé** à l'intérieur ; aucune valeur du cas, seulement des codes.
- **Élément** : `<emplacement>:<motif>`. Seule partie variable : `<i>`, rang de l'échange, compté à partir de 0.
- **Vide** : `[]` quand `contexte` est absent, nul ou `{}`, ou quand aucune règle ci-dessous ne se déclenche. Jamais `null` ni `non_mesure`.
- **Remplissage** : `convertir` construit la liste (`lireContexte`) et la rend dans `ecarts_contexte`. `extraire` recopie `entree.ecarts_contexte` tel quel (même référence, ni contrôle, ni tri, ni ajout), avec ou sans sortie du conducteur, quelle que soit `origine`. La liste ne dépend ni du bras, ni de la passe, ni de la réponse obtenue.

## Valeurs possibles, dans l'ordre d'émission

| Code | Condition |
|---|---|
| `echanges_precedents.<i>:incomplet` | `golfeur` ou `nils` absent, nul ou `""` |
| `echanges_precedents.<i>:coupe_par_la_base` | `golfeur` > 1500 ou `nils` > 3000 caractères (unités UTF-16) ; un seul code même si les deux |
| `echanges_precedents:au_dela_de_10_non_lus_par_la_base` | plus de 10 échanges ; un seul code |
| `question_en_attente:sans_echange_precedent` | question présente, aucun échange |
| `question_en_attente:reponses_absentes` | `cle = "eos_diagnostic"`, clé `reponses` absente |
| `question_en_attente:symptome_absent`, `…:intention_absent`, `…:secteur_absent` | `cle = "eos_diagnostic"`, clé correspondante absente |
| `question_en_attente:parcours_eos_sans_causes_ni_questions_posees` | **toujours** si `cle = "eos_diagnostic"` |
| `question_en_attente:reponses_sans_structure_d_accueil`, `…:symptome_sans_structure_d_accueil`, `…:intention_sans_structure_d_accueil`, `…:secteur_sans_structure_d_accueil` | question sans `cle`, clé correspondante fournie (même nulle ou vide) |
| `offre_exercice_en_attente:sans_structure_d_accueil` | valeur présente |
| `piste_en_cours:sans_structure_d_accueil` | valeur présente |

Les codes des échanges viennent par rang croissant (`incomplet` avant `coupe` pour un même rang). L'ordre ne dépend pas de l'ordre des clés reçues. `convertir` ne produit pas de doublon.

« Présente » : tout sauf absente, `null`, `false`, `""`, `[]` (`{}` et `0` comptent comme présents). Vaut pour `echanges_precedents`, `question_en_attente`, l'offre et la piste ; pour les deux premiers, une valeur présente de mauvais type entraîne un refus.

## Ce qui n'apparaît pas dans la liste

- Identifiant de question absent : `q-<tour_id - 1>` est fabriqué, sans code.
- En question `eos_diagnostic` : `reponses: []`, ou `symptome`, `intention`, `secteur` à `null`, sont recopiés sans code `_absent`. Le contenu des éléments de `reponses` n'est pas contrôlé. `reponses: null` est refusé.
- La liste ne coupe ni ne retire rien : `coupe_par_la_base` et `au_dela_de_10…` annoncent un comportement de la base (non vérifié ici).

## Champ absent

- **Refus du cas** (`convertir` lève une erreur : clé inconnue, `contexte` non objet, `cle` autre que `eos_diagnostic`, question sans `texte`, etc.) : aucune entrée convertie, `extraire` ne peut rien produire. La ligne éventuellement écrite par l'exécuteur dans ce cas : **inconnue** (hors des deux fichiers).
- Une entrée non issue de `convertir`, sans la propriété : `extraire` pose la clé à `undefined`, que `JSON.stringify` omet.

## Exemples sur entrées inventées (déduits du code, non exécutés)

1. `contexte`: `{"echanges_precedents":[{"golfeur":"bonjour"}],"question_en_attente":{"texte":"Quel club ?","symptome":"x"},"piste_en_cours":"y"}`
   `"ecarts_contexte":["echanges_precedents.0:incomplet","question_en_attente:symptome_sans_structure_d_accueil","piste_en_cours:sans_structure_d_accueil"]`
2. `contexte`: `{"question_en_attente":{"texte":"Depuis quand ?","cle":"eos_diagnostic"}}`
   `"ecarts_contexte":["question_en_attente:sans_echange_precedent","question_en_attente:reponses_absentes","question_en_attente:symptome_absent","question_en_attente:intention_absent","question_en_attente:secteur_absent","question_en_attente:parcours_eos_sans_causes_ni_questions_posees"]`
3. Sans `contexte` : `"ecarts_contexte":[]`

## Limites

La notice du dossier et les tests n'ont pas été lus : le nom exact de la notice n'était pas fourni et le listage était interdit.
