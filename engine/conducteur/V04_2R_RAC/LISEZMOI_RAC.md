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

## INT-D6 : candidat conducteur (voie G, D-458)

Complète ce qui précède : un candidat de workflow est désormais assemblé. **Non qualifié, non chargé, sans avis de SECURITY.**

| Fichier | Rôle |
|---|---|
| `build\assembler_candidat_rac.js` | export gelé (empreinte du gel exigée) + sources ; transformation V04_2R reprise ; trois codes RAC au profil |
| `candidat\workflow_conducteur_v0_4_2r_rac_cand.json` | produit **local, jamais commité** (`candidat\.gitignore`) : il reprend les données de l'export gelé |
| `tests\run_tests_candidat.js`, `tests\PREUVES_TESTS_CANDIDAT.txt` | essais hors ligne et résultats |

Profil : `pluriel_calendrier`, `relance_calendrier`, `boutons_calendrier`, `merite_repli`, `restitution_gabarit` actifs ; `merite_soi` éteint. Les sources restent éteintes. Réglages : inactif, appelants vides, aucune conservation d'exécution, `availableInMCP: false` (l'export gelé le laisse ouvert ; coupé selon INT-CONV §5 point 4). Modèle et configuration de rédaction inchangés.

    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\conducteur\V04_2R_RAC\build\assembler_candidat_rac.js
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\conducteur\V04_2R_RAC\tests\run_tests_candidat.js

Limites : n8n, bases, modèle et « Appels » non exercés ; `compte_pilote` non essayé (INT-D7) ; les cibles d'appel et les références de connexion des nœuds gelés sont celles de l'export (recette) ; trois références à des nœuds absents, déjà présentes dans l'export gelé.

## AV-DEV : avenant aux deux gardes (D-466, D-468) et K3 (D-450)

**Non qualifié, non chargé, sans avis de SECURITY.** Le candidat change d'empreinte : les mentions liées au précédent (`8b00b568…`) ne valent pas pour lui.

| Fichier | Rôle |
|---|---|
| `src\avenant_gardes.js` | fragment unique appliqué à l'assemblage au seul corps d'une branche des deux gardes ; ancre ou corps inattendu : refus sans écriture. Export gelé intact |
| `src\noeuds\n_preparer_redaction.js` | K3 : le `texte_valide` du Calendrier est retiré du message envoyé au modèle de rédaction, sans constante ni drapeau ; échec fermé. `dossier_txt` (interne au contrôle) inchangé ; texte restitué au joueur par le code |
| `tests\essais_avenant.js` | G-1 (transformation) à G-7, E-1, K3 |
| `tests\run_tests_candidat.js` | « 45 gelés identiques » remplacé par G-1 ; option `--sans-banc` |

Comparé au candidat précédent : trois nœuds diffèrent (les deux gardes, « Préparer la rédaction » v0.4) ; connexions et réglages identiques. AV-GARDES §5 prévoyait huit nœuds v0.4 identiques : le septième écart (K3) vient de la mission.

    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\conducteur\V04_2R_RAC\tests\essais_avenant.js
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\conducteur\V04_2R_RAC\tests\run_tests_candidat.js --sans-banc

**Non exécutés dans AV-DEV** : `tests\run_tests.js`, `banc\`, le groupe « chaîne » de `run_tests_candidat.js`. `PREUVES_TESTS_RAC.*` ne couvre pas K3 : une comparaison « identique à la base » sur une rédaction portant un texte du Calendrier peut désormais différer.

**Limites de l'avenant (AV-GARDES §4)** : voie directe sans garde ni plafond avant l'appel ; tour libéré : aucun coût écrit, le tour suivant n'est pas refusé ; compétence payée avant lecture par la garde ; erreur d'exécution de la copie : `appels_llm = 0` sans modèle, la garde passe (l'entrée déclare le coût inconnu) ; la garde ne lit pas la lecture mémoire ; tarif déclaré et jetons rendus ne valent pas la facture ; l'entrée ne déclare qu'un modèle de compétence (et son nom rendu).

## ID-DEV : avenant aux lectures d'identité (D-483, D-485) et masquage O-2

**Non qualifié, non chargé, sans avis de SECURITY.** Candidat : `8b9b4b8f…` ; le précédent (`973d1ae0…`) ne vaut plus. Notice : `engine\identite\NOTICE.md`.

| Fichier | Rôle |
|---|---|
| `src\avenant_identite.js` | deux nœuds gelés (`Comptes de test (lecture seule)`, `Sceller l'identité (lecture seule)`) : seuls `parameters.query` et `credentials` ; ancres exigées ; identifiants en emplacements |
| `src\noeuds\n_preparer_redaction.js` | O-2 : compte et fiche masqués dans la requête au modèle, après K3, sans drapeau ; échec fermé |
| `tests\run_tests_candidat.js` | G-1 : 41 gelés identiques, 2 gardes, 2 lectures d'identité (19/19 avec `--sans-banc`) |

Compte des nœuds gelés : 41 identiques (renommages seuls), 4 changés (2 gardes, 2 identité). La limite « références de connexion des nœuds gelés en recette » (INT-D6 ci-dessus) ne vaut plus pour les deux lectures de base. Essais : `engine\identite\tests\essais_identite.js`.

## Limites

- Banc : « Appels », lectures SQL et rédaction remplacés par des retours inventés (niveau N0). `new Function` n'isole pas du système.
- Suites héritées, mutations de QUALYS et B4 : non exécutés.
- Aucun candidat de workflow à la date de RAC-D5b (D-394) ; voir INT-D6 ci-dessus. Enveloppes et « Appels » absents.
- La garde, les ajouts de contexte, `restitution_gabarit` et la construction du CC-1 touchent la restitution et l'identité : **revue de SECURITY avant fusion**.
- Écarts : `banc\ecarts.txt`.
