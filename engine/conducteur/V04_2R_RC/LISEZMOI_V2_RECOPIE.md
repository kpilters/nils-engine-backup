# V2-RECOPIE : contrôle de recopie des contenus non restituables (candidat hors ligne)

Contrat : `preparation/CONVERGENCE_V2/CONTRAT_RECOPIE.md`. Base : v0.4.2-r-cand `0da0d185…`. **Non qualifié, non chargé.** Empreintes : `MANIFESTE_SHA256_V2_RECOPIE.txt`.

## Ce que contient le lot

| Fichier | Rôle |
|---|---|
| `src/recopie_v04.js` | module pur ; seuil dans la seule constante `SEUIL = 8` |
| `src/noeuds/n_validation.js` | « v0.4 Validation et restitution » : contrôle avant tout retour, sans drapeau ; plus de repli sur la réponse brute |
| `build/assembler_candidat.js` | reconstruit le candidat, le fichier de `modifier` et les lignes E15 proposées |
| `candidat/` | candidat (53 nœuds, seul le code de ce nœud change), codes des nœuds v0.4, fichier de `modifier` pour `7DOJzipKe6FNqAPJ` |
| `CODES_E15_PROPOSES.txt` | proposition ; `CODES_ADMIS_E15.txt` non modifié. Une seule empreinte nouvelle |
| `tests/run_tests_recopie.js` | RC-01 à RC-16, D-190, graphe, candidat, explication des divergences |
| `tests/non_regression.js` | suite existante de V04_2R, sur `base` ou `rc`, écritures détournées vers `tests/non_regression/` |
| `build/manifeste.js` | écrit le manifeste des empreintes |

## Reproduire (un programme par commande ; Node épinglé v22.22.3, chemins complets)

    node.exe ...\V04_2R_RC\build\assembler_candidat.js
    node.exe ...\V04_2R_RC\tests\run_tests_recopie.js
    node.exe ...\V04_2R_RC\tests\non_regression.js base
    node.exe ...\V04_2R_RC\tests\non_regression.js rc      (sortie 1 attendue : 5 divergences)
    node.exe ...\V04_2R_RC\build\manifeste.js

## Compter les blocages sans texte (D-190)

Par tour, `traces.recopie` (présente seulement si un contenu non restituable est reçu, ou en repli technique) : `action` = `aucune`, `delta_traite`, `repli`, `repli_technique` ; `motif` ; comptes `suite_max`, `suites_6_7`, `suites_au_seuil`. Le journal porte `recopie:<action>` si une action a eu lieu. Dénominateur du §3 : tours avec `resultats_non_restituables > 0`. Un `repli_technique` se compte à part (ses comptes peuvent être nuls). Les replis ne sont pas des défauts golfiques ou conversationnels ; la qualification « justifié ou faux blocage » se fait sur les exécutions de banc, sans texte au dépôt.

## Terminaux en `throw`

« Voie Claude refusée (rédaction) » et « (reprise) », nœuds gelés, terminent le tour en erreur sans passer par le contrôle. Le test de graphe n'admet que ces deux noms, et prouve : code réduit à un `throw` au message littéral constant, identique au nœud gelé, sans poursuite sur erreur ni suite, sans workflow d'erreur. Non prouvé : ce que n8n joint à l'erreur rendue à l'appelant ; les exécutions enregistrées gardent les entrées (non « servies », §2.4).

## Limites

- Résidu du contrat §7 (paraphrase, suites de 7 mots ou moins, etc.).
- `codes` de la trace : tout identifiant en forme de code court (40 caractères, sans espace) est publié, `fiche_id` compris si `id` ne l'est pas ; un identifiant dérivé d'un texte et écrit avec des tirets passerait cette forme.
- Seuls `reponse_fanzone`, `delta` et la réponse brute sont comparés (§2.4) ; les autres clés de la sortie et les traces ne le sont pas.
- Un arrêt en erreur d'un autre nœud en amont n'est pas couvert par le test de graphe.
- Taux de faux blocages : non mesuré.
- n8n, appelant chargé, `modifier` réel : non vérifiés.
