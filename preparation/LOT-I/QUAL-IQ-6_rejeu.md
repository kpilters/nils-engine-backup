# QUAL-IQ-6 — Rejeu indépendant de la reproduction du conducteur v0.4 (mode Auto)

- **Mission** : ALP-IQ-6-REJEU. **Mandat** : ZEUS, 30/11/2026, GO 2. **Qualifieur** : QUALYS.
- **Contrat** : IQ (6), EX-9 ; cadre D-063, D-064, D-066, D-068, D-069 ; SEC-NE-16 §5 et §6.
- **Statut** : **IQ (6) CONFORME. Autonomie démontrée** (rejeu en mode Auto, sans intervention de Kris, sans refus d'outil, sans repli).

## 1. Version testée et invariants

| Élément | Valeur relevée | Moyen |
|---|---|---|
| Script | `outils/reproduire_conducteur_v04.ps1`, SHA-256 `f07792727336ffd7c2f327dd16d3da7d6f5de593d76e7310af3bd447a4c0a7f6` (= D-068/D-069), avant et après | [V Get-FileHash] |
| Node | `C:\NILS\outils-externes\node-v22.22.3\node.exe`, SHA-256 `780f44f2c53c108bae261ada21a525b4bfe733c020ac85e41bfe94479090ac9b`, v22.22.3 | [V Get-FileHash] + script |
| Commit extrait | `cea3faea96525d8c5a3b148bee0a8ee65e97d32e` (ancêtre de `main` `a06f4a7d`) | [V git rev-parse dans l'extraction] |
| Options | aucune de `-SansPermission`, `-EcritureDossierTests` ; `--permission` actif | commande et récapitulatif |
| Extraction | `C:\NILS\repro_q6`, absente avant le lancement (`Test-Path` = False), créée par le script seul | [V] |
| Journal de ce rejeu | `C:\NILS\repro_journaux\20261130_084628\` | [V] |

## 2. Commande (lancée une seule fois)

```
& "C:\WINDOWS\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "C:\NILS\nils-engine\outils\reproduire_conducteur_v04.ps1" -Node 'C:\NILS\outils-externes\node-v22.22.3\node.exe' -NodeSha256 780f44f2c53c108bae261ada21a525b4bfe733c020ac85e41bfe94479090ac9b -Commit cea3faea96525d8c5a3b148bee0a8ee65e97d32e -Extraction 'C:\NILS\repro_q6' -Journaux 'C:\NILS\repro_journaux'
```

Aucun arrêt EX-8, aucun refus de commande, aucun nouvel essai.

## 3. Récapitulatif du script (extrait)

- Entrées : 4 sur 4 identiques (export gelé `792622d8…`, candidat suivi `daf83f8b…`, R3 v1.1 `4a5d49ee…`, plan P2-a `07d9bc7c…`).
- Manifeste avant : 564 fichiers.
- EX-3 : CONFORME aux 2 recomptages (24 fichiers .js, 68 blocs, 16 occurrences sous exception nommée, 0 hors exception).
- Assemblage : code 0 ; candidat égal à `daf83f8b…`.
- Tests : réussis = 97, échoués = 0, ignorés = 0 (total 97) ; code de sortie 0.
- EX-7 : CONFORME (2 fichiers de preuves admis modifiés ; `git status` limité à ces 2 chemins).
- STATUT : CONFORME.

## 4. Contre-vérifications indépendantes du script (QUALYS)

| Contrôle | Résultat | Moyen |
|---|---|---|
| Candidat dans l'extraction | `workflow_conducteur_v0_4_0_cand.json`, 407 878 octets, `daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b` | Get-FileHash |
| Comptage des tests | `resultats` : 97 éléments, 97 `ok = true`, 0 `false`, 97 noms distincts ; `total` 97, `ok` 97, `ko` 0 | ConvertFrom-Json (PowerShell, sans Node) |
| Diff des preuves contre le commit | seules lignes changées : `date` (2026-11-28 → 2026-11-30) et `node` (v22.23.5 → v22.22.3) dans le JSON ; la date dans le TXT | git diff -U0 dans l'extraction |
| Manifestes avant/après du journal | seules différences : les 2 fichiers `tests/PREUVES_TESTS_HORS_LIGNE_v0_4.{json,txt}` (tailles inchangées) | Compare-Object |
| `git status --porcelain` de l'extraction | 2 lignes ` M`, ces 2 fichiers seulement | git |
| stderr assemblage et tests | 0 octet chacun | taille des fichiers |

## 5. Comparaison avec la première exécution de Kris

| Critère | Kris (D-069) [D] | Rejeu QUALYS [V] | Écart |
|---|---|---|---|
| Tests | 97/0/0 | 97/0/0 | aucun |
| Candidat | `daf83f8b…` | `daf83f8b…` (empreinte complète) | aucun |
| EX-3 | conforme | conforme, 0 hors exception | aucun |
| EX-7 | conforme | conforme | aucun |
| Node, permissions | v22.22.3, `780f44f2…`, avec permissions, sans repli | idem | aucun |

Les valeurs de Kris sont prises dans D-069 (déclarées) ; son journal n'a pas été lu.

## 6. Intégrité du dépôt

- Manifeste SHA-256 de tous les fichiers de `C:\NILS\nils-engine` hors `.git` (570 fichiers), avant et après : identique (empreinte du manifeste `F2375C98…2180` aux deux relevés).
- HEAD `a06f4a7db853e08520de92fd7b2a9002081542fe`, branche `main`, `git status --porcelain` = `?? etudes/ATLAS-E02/` avant et après (préexistant), plus ce rapport.
- `C:\NILS\repro_q6` supprimé après relevés (`Test-Path` = False). `C:\NILS\repro_v04` (extraction de Kris) non touché.

## 7. Limites et écarts

- Aucun écart.
- Indépendance : fonctionnelle seulement (même compte Windows). Le rejeu est un banc ouvert (SEC-NE-16 §5.6), pas une qualification aveugle.
- Écritures hors extraction non vérifiables par manifeste (SEC-NE-16 §6.8) ; limitées par `--permission` seulement.
- Un journal `C:\NILS\repro_journaux\20261130_084332` existe (antérieur à ce rejeu, pas le mien) : non lu.
- Non exécuté (hors mandat) : `banc_c5_hors_ligne.js`, `equivalence_noeud_module.js`, `generer_diff_consigne.js`, `verifier_import.js`.

## 8. Verdict

**IQ (6) CONFORME.** Le conducteur v0.4.0-cand est reproduit à l'identique par un rejeu autonome en mode Auto, aux invariants de D-069. **Autonomie de QUALYS démontrée** (EX-9). Le journal `C:\NILS\repro_journaux\20261130_084628` est conservé jusqu'à consignation par ZEUS (SEC-NE-16 §6.11).
