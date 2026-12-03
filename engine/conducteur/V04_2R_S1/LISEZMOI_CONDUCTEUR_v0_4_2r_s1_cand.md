# Conducteur v0.4.2-r-s1-cand : version de comparaison avec relevé de situation (HYB-S1, lots L1 et L2)

Livré par DEVOS sous D-291 et D-293. **Non qualifié**, non importé, aucun appel réel. Aucun résultat d'ici n'est une mesure de S1.

## Identité
- Base : `V04_2R`, candidat `4ec00b871a04a27e7968b2a207d57c073fea34c3ae3ad6b65287e79585f5873c` (reproduite avant modification : 313/313).
- Candidat : `candidat/workflow_conducteur_v0_4_2r_cand.json` (noms de fichiers de la base conservés), workflow « NILS — Conducteur v0.4.2-r-s1-cand (RECETTE, inactif) », 55 nœuds, SHA-256 `7e546dcd5e277070dc9474e5eb8f9157cb83692945814b9551ebd9ccee7bdfd9`.
- Le libellé `traces.v04.version` (`nils.conducteur@0.4.2-r-cand`) est inchangé : le candidat se distingue par le nom du workflow, son empreinte et la liste des drapeaux.

## Différences avec la base
| Fichier | Nature |
|---|---|
| `src/releve_v04.js` | neuf, module pur |
| `src/drapeaux.js` | `nils.v04.drapeaux@6` ; 17e drapeau `releve_v04` ; banc seul ; prérequis `redaction_v04` et `comprehension_v04` (un prérequis peut être une liste) |
| `src/noeuds/n_preparer_redaction.js` | insertion : propriété `releve` en tête de l'outil `repondre`, après les autres extensions |
| `src/noeuds/n_requete_openai.js` | insertion : paragraphe et schéma strict, après le bloc de tour |
| `src/noeuds/n_validation.js` | insertion : `traces.v04.releve`, avant `chiffres` |
| `build/assembler_candidat.js` | module ajouté à quatre nœuds, nom du workflow |
| `mesure/`, `tests/` | voir plus bas |

Les autres `src/` sont des copies à l'octet. 47 nœuds sont identiques ; 8 codes de nœuds v0.4 changent (le module des drapeaux y est embarqué). `diff/` de la base non repris.

## Drapeaux
Témoin (bras T) : `redaction_v04`, `comprehension_v04`, plus ceux que fixera la mesure. Relevé (bras R) : T et `releve_v04`. `chaine[0] = banc` obligatoire. Aucun profil de l'appelant n'allume ces drapeaux (hors périmètre).

## Les trois ajouts, drapeau allumé
1. Propriété `releve`, facultative, première propriété de l'outil converti. Le schéma lu par l'adaptateur gelé porte `releve: {}` (aucune contrainte), pour qu'un relevé non conforme ne fasse pas refuser la réponse ; la requête envoyée porte le schéma strict de A.4 (identique à la conversion gelée du schéma A.4). Le plafond de 5 faits n'est pas dans le schéma : il est signalé.
2. Paragraphe ETAPE0 §D.3, mot pour mot, à la suite du bloc de tour dans les instructions ; SHA-256 `5782828fd59f691a6ffdd6bcdf2498809ee8032bba1e5108d8e5c56a24e15241`.
3. Trace `traces.v04.releve`.

## Format de `traces.v04.releve` (E-4, pour le gel)
Clé présente seulement si `releve_v04` est actif ; absente en terminal ou appel invalide.
```
{ version: "nils.v04.releve@1",
  paragraphe_sha256: "5782828f…",
  appels: [ {                      // un par appel au modèle ayant eu lieu, dans l'ordre ; vide sans appel (voie directe)
    appel: "premier" | "complement" | "reprise",
    statut: "rempli" | "absent" | "illisible",
    motif: null | "forme" | "champs" | "sans_outil" | "appel_en_erreur:<code de l'adaptateur>",
    valeurs: null | { etabli: [texte] | null, ensemble: texte | null,
                      piste: { etat, texte, statut } | null,
                      manque: { information, changerait } | null,
                      eos: { utile, attente, motif } | null, suite },
    n_etabli: entier | null,       // nombre reçu, avant borne
    incoherences: [code],          // etabli_plus_de_5, eos_utile_attente_discordants, piste_etat_texte_discordants,
                                   // champ_manquant:<chemin>, champ_illisible:<chemin>, champ_inconnu:<releve|piste|manque|eos>
    coupes: [chemin] } ] }         // 300 caractères par texte ; 10 faits au plus
```
Échec interne : `{ version, erreur: "trace_indisponible" }`.
- `absent` : pas de relevé (ou nul), pas d'outil, ou appel en erreur sans sortie du modèle. `illisible` : pas un objet, ou un champ requis manquant ou non conforme (les champs lisibles sont gardés dans `valeurs`), ou sortie entière refusée par l'adaptateur.
- Requis : `etabli`, `piste.etat`, `eos.utile`, `eos.motif`, `suite`, et `information` et `changerait` si `manque` est non nul. Un champ inconnu est signalé sans que son nom ni sa valeur soient recopiés.
- `piste_etat_texte_discordants` : `aucune` avec un texte, ou `premiere`, `maintenue`, `enrichie`, `revisee` sans texte ; `abandonnee` admet les deux.

## Mesure (`mesure/`)
`entree_cas.convertir(cas, { bras, passe, drapeaux, date_ref, garde_budget? })` rend `{ id, bras, passe, appel, ecarts_contexte }`. Forme d'entrée **déclarée** (entrée fermée ; toute autre clé refuse le cas) :
`{ id, message, contexte?: { echanges_precedents?: [{ golfeur?, nils? }], question_en_attente?: texte | { texte, id?, cle?: "eos_diagnostic", reponses?, symptome?, intention?, secteur? }, offre_exercice_en_attente?, piste_en_cours? } }`.
Les échanges vont à l'historique, la question à `session.questions` (`q-<tour précédent>`). `offre_exercice_en_attente` et `piste_en_cours` n'ont pas de structure d'accueil : publiées en écart.

`sortie_s1.extraire({ entree, sortie, candidat, origine: "reelle" | "hors_ligne", cout_usd?, erreur? })` rend une ligne (A.5). Hors ligne : jetons, latence et coût `non_mesure`. La base ne tient aucune offre en session : `offre_en_session_apres` vaut toujours `non_mesure`. `nombre_appels.modele` compte les requêtes construites.

## Tests (Node `C:\NILS\outils-externes\node-v22.22.3\node.exe`, depuis ce dossier)
| Commande | Résultat |
|---|---|
| `node ..\V04_2R\tests\run_tests_hors_ligne.js` (base, avant modification) | 313/313 ; les deux preuves réécrites (date seule) ont été remises à l'état commité |
| `node tests\tests_releve.js` (S1-2 à S1-7, structure) | 15/15 |
| `node tests\tests_mesure.js` (S1-8) | 7/7 |
| `node tests\mutations.js` (S1-9) | 12/12 détectées |
| `node tests\run_tests_hors_ligne.js` (suites héritées non modifiées) | 294/313 ; 19 divergences nommées : `tests/DIFF_TESTS_S1.txt` ; sortie en code 1 |
| `node tests\preparer_projection.js <dossier neuf hors dépôt>` puis les suites de la projection | 312/313 ; reste le n° 19 |
| `node build\assembler_candidat.js ..\CONDUCTEUR_28-11\GEL_C5_v0_1_1\export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json` | candidat ci-dessus |

## Harnais
`tests/harnais_multitours.js` reprend de `eng/v043` la fusion T3 et l'enchaînement des tours, mais **exécute les nœuds du candidat** avec des bouchons (l'original enchaînait le module exclu `approfondir_v04`). Horloge figée, postgres, « Appels » et modèle simulés : il n'imite pas le moteur n8n au-delà de ce que lisent les nœuds.

## Limites et points à examiner
- **Reprise** : comme dans la base, la requête de reprise renvoie au modèle sa propre sortie précédente (arguments de l'outil), relevé compris. Il n'entre ni dans la réponse, la session, le delta, l'historique ni la mémoire. SECURITY ou ATHÉNA peut demander son retrait de cet écho.
- Le texte du relevé reste présent dans les données d'exécution des nœuds (réponse du modèle) : banc et cas synthétiques seulement.
- Le relevé consomme des jetons de sortie dans le plafond inchangé de 4 000 ; risque de réponse incomplète non mesuré.
- Schéma accepté par le fournisseur, ordre relevé puis texte, taux de remplissage : inconnus (distant, hors GO).
- Contrôle E15, `build/verifier_import.js`, script de reproduction (`outils/`), suites `V04_2`, `V04_1`, `V04_28-11`, banc CONT, S0 sur les 54 cas : non exécutés. Le script de reproduction n'a pas de profil pour ce candidat.
- Anti-recopie, `approfondir_v04`, S-5, RK-9, A-1 : hors périmètre, inchangés.
