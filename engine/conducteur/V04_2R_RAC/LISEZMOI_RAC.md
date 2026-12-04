# RAC-D puis RAC-D5b : raccordement hors ligne (Calendrier, Mérite, restitution des gabarits)

DEVOS, 04/12/2026. **Non qualifié, non chargé, non commité.** Contrats : `preparation\RACCORD\RAC-A1_contrat.md`, `RAC-A1b_complement.md`, `RAC-A1c.md` (§1, §2, §5 partie A), `RAC-A1d.md` (§3 à §5). Libellés : Product Owner (D-420). Relevé lisible : `preparation\RACCORD\D1\releve\RELEVE_RAC-D5b.md`.

## Contenu

| Fichier | Rôle |
|---|---|
| `src\raccord_v04.js` | module pur : pluriel, suite elliptique, boutons du Calendrier, Mérite « soi seul », garde du `texte_valide`, `restitution_gabarit`, repli Mérite |
| `src\cc1_calendrier.js` | fonction pure de construction du CC-1 du Calendrier et ses refus. **Aucun nœud ne l'appelle** |
| `src\noeuds\n_selection.js`, `n_preparer_redaction.js`, `n_validation.js` | les trois nœuds v0.4 permis |
| `build\assembler_noeuds.js` | assemble les trois codes ; compare le texte des sources de base à l'extraction. **N'assemble aucun workflow** |
| `candidat\noeuds\` | codes assemblés, constantes éteintes |
| `banc\`, `tests\run_tests.js`, `tests\PREUVES_TESTS_RAC.{txt,json}` | banc hors ligne, essais et résultats |
| `tests\reference_RAC-D\` | copies des codes de RAC-D : référence « identique à RAC-D » (comparaison des sorties) |

**Périmés, non régénérés (D-421)** : `MANIFESTE_SHA256_RAC.txt` et `CODES_E15_PROPOSES.txt` décrivent l'état RAC-D. Ne pas les utiliser pour la version présente. `build\manifeste.js` n'a pas été lancé.

## Interrupteurs

`PLURIEL_CALENDRIER`, `RELANCE_CALENDRIER`, `MERITE_SOI`, `MERITE_REPLI`, `RESTITUTION_GABARIT`, `BOUTONS_CALENDRIER` dans `src\raccord_v04.js`, **livrés `desactive`**. Ils n'agissent que sur `v04.v = 2` sans erreur de drapeau. `MERITE_SOI` n'agit que si `RESTITUTION_GABARIT` est `actif`. La garde du `texte_valide` (RAC-A1b §5, « garde B-1 ») n'a pas d'interrupteur : c'est le seul écart avec la base quand tout est éteint.

La restitution mot pour mot est **provisoire** : elle tient dans la seule fonction `restitutionMotPourMot` de `src\raccord_v04.js`.

## Reproduire (Node épinglé v22.22.3, chemins complets, un programme par commande)

    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\conducteur\V04_2R_RAC\build\assembler_noeuds.js
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\conducteur\V04_2R_RAC\tests\run_tests.js
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\conducteur\V04_2R_RAC\banc\rejouer.js

## Limites

- Banc : « Appels », lectures SQL et rédaction remplacés par des retours inventés (niveau N0). `new Function` n'isole pas du système.
- Suites héritées, mutations de QUALYS et B4 : non exécutés.
- Aucun candidat de workflow (D-394). Enveloppes et « Appels » absents.
- La garde, les ajouts de contexte, `restitution_gabarit` et la construction du CC-1 touchent la restitution et l'identité : **revue de SECURITY avant fusion**.
- Écarts : `banc\ecarts.txt`.
