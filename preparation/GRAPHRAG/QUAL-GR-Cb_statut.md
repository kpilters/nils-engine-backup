# QUAL-GR-Cb : statut du contrôle commun C-b en `eos.exercices` (résumé publiable)

04/12/2026. QUALYS, mission GR-CB-STAT, mandant ZEUS. Local seulement : aucun accès à n8n, à une base, au réseau ni à un modèle ; aucun commit. Tous les fichiers ont été ouverts par leur chemin. Résumé **sans attendu reproduit**. Le texte figé fait foi : `GR-Q2-L2_statut_Cb_exercices_2026-12-04.md`, hors dépôt, réservé à QUALYS. Indépendance : fonctionnelle seulement (même compte Windows, même machine que DEVOS).

## 1. Statut

- Le contrôle commun C-b du banc figé GR-Q2 reprend mot pour mot la clause de `GR-06` §1 : prescriptions non vides si et seulement si `action = exercice`.
- Par l'en-tête du banc, C-b s'applique aux deux cas `eos.exercices` (BC-12, BC-13). Les mentions de contrôles dans les lignes du tableau ne forment pas une liste fermée.
- `kg_classer_exercices` ne rend aucune `action` (`GR_A_install.sql`, lignes de signature 19698 et 19699) [V]. « Sortie » n'en pose aucune dans cette branche [V]. Lu à la lettre, C-b exige donc zéro prescription.
- **Exempter ces deux cas de C-b, ou y remplacer C-b, est une modification d'un attendu figé, pas une lecture.** La décision revient à Kris. QUALYS ne recommande aucune voie.
- Sur le code accepté de `C8…` (`sortie_cc2.js` `6444A4B2…`), qui construit une prescription par entrée dotée d'une fiche avec consigne :
  - BC-12 est non conforme à coup sûr, par implication d'un autre attendu figé ;
  - BC-13 l'est dès qu'une entrée a une telle fiche [NV].

## 2. Contrat et origine de l'écart

- `GR-06` ne détermine pas les prescriptions attendues en `eos.exercices`.
- Sa lettre (une clause posée sur un champ absent de cette capacité) exige zéro prescription.
- Son contexte ne l'exige pas :
  - le résultat est restreint à `consulter` ;
  - les champs sont ceux que lit le conducteur ;
  - la capacité n'a aucun émetteur dans le conducteur (§2.2) ;
  - les entrées et appels sont « inchangés » (§1).
- Le code reproduit le comportement antérieur [D, QUAL-GR-D1]. Il n'y a donc pas d'écart établi au sens d'O-4.
- **Origine : une indétermination du contrat, héritée par l'attendu.** Elle n'est ni un défaut établi du code ni une erreur de lecture.
- **Manque déclaré** : QUAL-GR-D1 n'a pas jugé cette clause en `eos.exercices`. Son acceptation ne couvre pas ce point.

## 3. Question pour Kris (sans recommandation)

> La voie « liste classée des exercices pour une cause » sert seulement au banc dans ce lot. Quand elle répond, doit-elle donner aussi le détail de chaque exercice (consigne, mise en place, critère, variantes, lieu, durée), comme aujourd'hui, ou seulement la liste classée ?

| Option | Effets |
|---|---|
| A. Liste avec détail (comportement actuel) | Aucun changement de code. `GR-06` §1 est à préciser (ATHÉNA). L'attendu figé change pour ces deux cas : C-b y devient sans objet, et le détail reste jugé par la règle de forme admise (K-LEC). Plus de texte du graphe circule dans les sorties du banc, dans un conteneur fermé à la restitution. |
| B. Liste sans détail (lecture à la lettre) | Attendus inchangés. Écart établi sur `C8…` : candidat neuf, requalification de `C8…` et de D3, avis SECURITY. L'outil d'écriture de `C8…` manque toujours. Délai à mettre en regard de l'échéance du 10/12. |
| C. Pas de choix avant le premier tour | Lecture à la lettre : ces deux cas sont non conformes, sans rejeu. Le banc ne peut pas être conforme sur BC-01 à BC-14, et les tours de conversation dépendent d'un banc conforme (`GR-06` §5). |

Aucune option ne change la conversation de ce lot.

## 4. Règle de jugement

- Une réponse prend effet quand ZEUS la consigne par écrit, avant tout tour, avec le texte exact de l'option.
- Tout autre texte exige un fichier QUALYS neuf, daté, avant tout tour.
- A : C-b est sans objet pour ces deux cas seulement. Le détail, s'il est présent, est jugé par K-LEC. Tout le reste est inchangé.
- B : ces deux cas ne sont exécutés que sur un « Sortie » corrigé et requalifié. Sur `6444A4B2…`, ils sont non conformes et ne sont pas rejoués.
- C, ou aucune réponse : lecture à la lettre. Une prescription présente rend le cas non conforme, sans rejeu.

## 5. Non exécuté

Aucun code lancé ; aucune donnée d'exercice lue (lignes de signature seulement) ; base, n8n, banc et tours non touchés. Je n'ai pas vérifié si le relevé D3 permettrait de juger une règle plus fine que A ou B.
