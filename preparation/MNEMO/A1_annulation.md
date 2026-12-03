# A1-REV-2 : annulation de la fusion d'APP-4 (D-248, D-258, D-259)

Statut : réalisée et commitée sur `eng/v2-revert-app4`. Non fusionnée, non recettée.

Commit : `835717596a03af44d455e840b6a343c0abb585ce` (parent `7817b143077a2b315024989301e7a029bad9ccd5`).
9 fichiers, 16 insertions, 416 suppressions. Ce rapport n'est pas commité.

## Fichiers (sous `preparation\K2\campagnes\`)

Restaurés à la version de `5128fd9`, SHA-256 des fichiers de l'arbre :

| Fichier | SHA-256 |
|---|---|
| `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` | `698fa5d20f168ff945fa233c4115931a3eff928042c6cebcbd886c0f2eebb1e8` |
| `NOTE_APPELANT_CAMPAGNE.md` | `23e50aa011952032f44636bb82ea7576744c618ca3ddbc4479a9e9db92f7e3db` |
| `codes_noeuds_campagne.json` | `360cc7f92a13b59a0599025772ba2bb19cff31e05510dc4d15d1a366b6a0859c` |
| `noeuds\garde.js` | `95cf1dbabfef939e36795e7499d53a1a71e8b4cd818998b499ad1d514141e2d4` |
| `noeuds\mesurer.js` | `cc5db6fb18e5527a52efaeaba9ee26b1036928ddfc79f9cb3291cf7ef9049945` |
| `noeuds\preparer.js` | `47c7c42b99fd046de4de5a4f999dda17b05f0536b717bf62b6646e22e9defaaf` |
| `workflow_appelant_campagne.json` | `132ea86652c3b80f31d66c76fd55e7760ae3c9a2c4cb1ae022ec95fe186e768d` (référence APP-3 `132ea866…` : début conforme) |

Retirés : `tests_hors_ligne_app4.js`, `tests_hors_ligne_app4_acces.ps1`.

Contrôle après commit : `git diff --quiet 5128fd9 HEAD -- <les 9 chemins>` sort en code 0.

## Tests (après restauration, avant commit)

| Commande | Résultat |
|---|---|
| `C:\NILS\outils-externes\node-v22.22.3\node.exe preparation\K2\campagnes\tests_hors_ligne_campagne.js` | 344 OK, 0 échec |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` | 1366 tests, 1366 verts, 0 rouge |

Non exécutés : tout autre test, tout contrôle sur n8n, base ou modèle.

## Conformité

- Aucun refus d'outil ni du contrôle automatique. La commande refusée n'a été ni rejouée ni reformulée. Aucun `git config`, `ls` ou `git ls-files`.
- Un `git status --short --branch` sur l'arbre en début de mission, pour vérifier la branche et la propreté.
- Aucun diff ni contenu de fichier porteur de jetons affiché (noms et nombres de lignes seulement).

## À faire

- `noeuds\garde.js` est une protection : revue de SECURITY à décider par ZEUS avant fusion.
- Recette par QUALYS ; fusion vers `main` hors de ce mandat.
- APP-4 reste à conserver sur `eng/v2-app4` (branche non touchée ; son état n'a pas été revérifié).
