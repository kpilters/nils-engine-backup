# QUAL-A1 — Qualification de l'annulation d'APP-4 (bis)

Qualificateur : QUALYS. Date : 2026-12-03. Décisions : D-248, D-259, D-261, D-262. Doctrine MAINT-01.
Périmètre : local ; aucun n8n, aucune base, aucun modèle ; aucun commit.

## Candidat

- Arbre : `C:\NILS\nils-engine\.worktrees\revert-app4`
- Commit : `835717596a03af44d455e840b6a343c0abb585ce`

## Contrôles

| # | Contrôle | Commande | Résultat |
|---|----------|----------|----------|
| 0a | Égalité des contenus avec `5128fd9` | `git diff --quiet` (première passe, D-262) | code 0 — acquis, non rejoué (exclu par mandat) |
| 0b | Périmètre du commit | `git show --name-status` (première passe) | acquis, non rejoué (exclu par mandat) |
| 1 | SHA-256 `preparation\K2\campagnes\workflow_appelant_campagne.json` | `(Get-FileHash -Algorithm SHA256 -LiteralPath '<fichier>').Hash` | `132EA86652C3B80F31D66C76FD55E7760AE3C9A2C4CB1AE022EC95FE186E768D` = référence `132ea866…` |
| 2 | `preparation\K2\campagnes\tests_hors_ligne_campagne.js` | `C:\NILS\outils-externes\node-v22.22.3\node.exe <script>` | 344 OK, 0 échec, code de sortie 0 |
| 3 | `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` | `& '<script>'` | TOTAL 1366 / 1366, 0 échec |
| 4 | `preparation\AGENTS\appels\tests_hors_ligne_appels_publier.ps1` | `& '<script>'` | 117 tests, 0 échec |
| 5 | `preparation\AGENTS\appels\tests_hors_ligne_appels_publier_c8.ps1` | `& '<script>'` | 77 tests, 0 échec |

## Écarts et observations

- Le mandat désignait le quatrième script par `..._c8.ps1` ; un premier appel sur le nom supposé `tests_hors_ligne_appels_c8.ps1` a échoué (fichier introuvable, rien exécuté). Le nom exact a été établi par une recherche ciblée sur `tests_hors_ligne_*c8*.ps1` dans le seul dossier `appels`, puis le script a été joué.
- Le script C8 affiche une famille `C : 0 tests` ; ce n'est pas un échec, mais la famille est vide.
- Pour les scripts PowerShell, le verdict repose sur le total affiché (`$LASTEXITCODE` non renseigné par un script sans `exit` explicite).
- Indépendance : fonctionnelle seulement (même compte Windows que DEVOS) ; les tests rejoués sont des tests livrés, pas un banc aveugle.

## Tests non exécutés

- Aucun contrôle hors ligne du mandat n'est resté non exécuté. Les contrôles 0a et 0b proviennent de la première passe et n'ont pas été rejoués, par exclusion explicite (D-262).

## Verdict (passe bis)

**ACCEPTÉ** — le commit `835717596a03af44d455e840b6a343c0abb585ce` annule APP-4 conformément au mandat : l'empreinte du workflow correspond à la référence et les quatre séries hors ligne passent sans échec (344 + 1366 + 117 + 77).

## C-1 — Test du carnet V2 après annulation (QUAL-A1 ter, D-264)

Condition C-1 de `preparation\MNEMO\SEC-A1_avis.md` : nommer l'échec attendu du test du carnet V2 ; tout autre échec bloque.

- HEAD de l'arbre vérifié : `835717596a03af44d455e840b6a343c0abb585ce` ; aucune modification locale sous `preparation/K2` ni `preparation/CONVERGENCE_V2` (`git status --porcelain`, sortie vide).
- Commande, jouée une seule fois depuis la racine de l'arbre :
  `C:\NILS\outils-externes\node-v22.22.3\node.exe preparation\CONVERGENCE_V2\carnet_v2\tests_hors_ligne_carnet_v2.js`
- Résultat : **30 OK, 2 échec(s)**, code de sortie 1. Sortie contrôlée : aucune chaîne de forme UUID ; aucune valeur de jeton reproduite ici.

| Échec | Ligne du test | Cause établie |
|-------|---------------|---------------|
| « table fermée de l'appelant = scripts : un profil par session lue (a-f1, a-f2)… » | l. 60-63 | Le test lit la table APP-4 des profils `s-e1-v2-*` dans `K2\campagnes\codes_noeuds_campagne.json` (nœud « Préparer l'appel »). Après annulation, aucune occurrence de `s-e1-v2-` sous `preparation\K2\campagnes` (recherche en comptes : 0) ; table vide, donc `table.length === 2` faux. |
| « hors scripts : les constantes ne sont que dans la table et l'appelant construit… » | l. 64-67 | Le test exige une occurrence de chaque constante dans `preparer.js`, `codes_noeuds_campagne.json` et `workflow_appelant_campagne.json` (table APP-4). Ces fichiers sont revenus à APP-3 et ne la portent plus ; la condition `AVEC_JETON` échoue en premier (évaluation court-circuitée, les deux tests APP-4 retirés listés en `SANS_JETON` ne sont donc pas lus — pas d'exception). |

- Les deux échecs relèvent de la seule cause prévue par SEC-A1 (« attend la table APP-4 dans l'appelant et lit les deux tests retirés ») : **échec attendu, nommé ici**. Ce n'est pas une régression de la garde.
- Les 30 autres contrôles (scripts SQL d'application, de retrait et de fumée V2, gardes, jetons non affichés, absence d'identifiants M2_01) passent.
- Aucun autre échec : condition C-1 satisfaite.
- Le test n'a été ni modifié, ni affaibli, ni déclaré vert. Son traitement (adaptation à `main` en APP-3 ou maintien en échec attendu) reste à décider (réserve non bloquante de SEC-A1) ; défaut de test remonté à ZEUS et ATHÉNA.

## Verdict final (QUAL-A1 ter)

**ACCEPTÉ** — commit `835717596a03af44d455e840b6a343c0abb585ce`. Séries 344 + 1366 + 117 + 77 sans échec ; test du carnet V2 : 30 OK, 2 échecs, tous deux dus à la seule absence attendue de la table APP-4 dans l'appelant (C-1 nommée, satisfaite). Aucun échec d'une autre cause.

Limites : indépendance fonctionnelle seulement ; 0a et 0b non rejoués (D-262) ; empreinte du test carnet V2 non relevée (état propre établi par `git status`). Conditions C-2 à C-4 de SEC-A1 hors du périmètre de cette qualification. Aucun refus d'outil.
