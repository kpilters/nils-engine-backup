# V2-EXEC : exécution V2-PUB en recette, arrêtée à l'étape 2 (refus d'outil)

03/12/2026. HÉPHAÏSTOS, mandat ZEUS, GO 3 (D-180) ; D-162 (C+D), D-173 (R1, R2), D-177, D-178 ; `SEC-V2-PUB_avis.md` §4 et §5. Recette seulement. Aucun commit, aucun changement de branche. [V] constaté sur sortie d'outil ; [I] inféré ; [NV] non vérifié.

## 0. Résultat

| Étape du §5.2 | État |
|---|---|
| 1. Écriture D sur « Appels » | **faite, confirmée, code 0** |
| 2. Lecture des fiches | **refusée par le contrôle de permissions** : séquence arrêtée |
| 3. Publication des fiches (R1) | non lancée |
| 4. Lecture de la mémoire | non lancée |
| 5. Publication de la mémoire (R2) | non lancée |

`non_publie=NON_CONFIRME` n'est apparu sur aucune sortie. Aucune restauration, aucun tour, aucune publication de candidat ou d'appelant, rien sur l'emplacement.

## 1. Contrôles du §5.1 [V]

- `git rev-parse` : branche `main`, tête `190579f`.
- `git diff --quiet main -- outils` : code 0.
- Processus citant `campagne.ps1` (`Get-CimInstance Win32_Process`, hors processus du contrôle) : 0.
- `Get-FileHash` SHA-256, les sept égaux au §5.1 :

| Fichier (`C:\NILS\nils-engine\outils\`) | SHA-256 |
|---|---|
| `appels_ajouter_appelants.ps1` | `b67c07343994250e6e973422d2e2dbbebdf7604c43a4c2a93c2cc34e9b61a426` |
| `appels_ajouter_appelants_commun.ps1` | `0dfc82fa60927eac68031a87fe9a1aaaeb00bfc93be723b95ac403325315dc74` |
| `appels_publier.ps1` | `92275239f39eb134e7895bcda92d8587ef1bb42c4294d4e8919f62a94fead2b6` |
| `appels_publier_commun.ps1` | `4825d6082c6c2f40d289b7cdf09f4bb7de4e35c44799d22a927869d850e3c8ba` |
| `appels_lire_commun.ps1` | `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` |
| `n8n_acces.ps1` | `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` |
| `n8n_acces_commun.ps1` | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` |

- `n8n_acces.ps1 -Agent HEPHAISTOS -Operation lister` : code 0, 5 workflows, **tous inactifs** : `4U4zWJNCNq1GNvk3` (appelant), `7DOJzipKe6FNqAPJ` (emplacement), `YyaAmB39959DcXtH` (v0.4.2-r), `fgMUFyq8iDMgbmjS` (v0.4.1), `tldnCqO3wxXzB1Nx` (v0.4.2).

## 2. Étape 1 : « Appels » (un seul lancement) [V]

Commande :

```powershell
& 'C:\NILS\nils-engine\outils\appels_ajouter_appelants.ps1' -Mode ecrire -GoRef GO_APPELS_D162_E01 -EtatAttendu 1c7130fff1974c7d5e6506393581ff665570a0849ea64db6e3814a20ca11cef7
```

Code 0. Les empreintes affichées par l'outil (4 fichiers) sont égales au tableau ci-dessus.

```
avant : QsgMYbHgIoSNeYG2 publie=oui brouillon_differe=non callerPolicy=workflowsFromAList callerIds=crSYXfMwpLb9zhEN etat=1c7130fff1974c7d5e6506393581ff665570a0849ea64db6e3814a20ca11cef7
ecriture : PUT, statut HTTP 200.
apres : QsgMYbHgIoSNeYG2 publie=oui brouillon_differe=non callerPolicy=workflowsFromAList callerIds=crSYXfMwpLb9zhEN,YyaAmB39959DcXtH,7DOJzipKe6FNqAPJ etat=3827ed9e58011ef8b1d6d3d4c41a34b2b5b7acfdeba715b5a98913ef5df93beb
ECRITURE CONFIRMEE : seule la liste d appelants a change. republication=non.
```

Conforme à l'attendu du §5.2, étape 1.

## 3. Étape 2 : refus d'outil

Commande soumise (outil PowerShell) :

```powershell
& 'C:\NILS\nils-engine\outils\appels_publier.ps1' -Cible ahNoCB9QJL9cEMRG
"code=$LASTEXITCODE"
```

Réponse [V] : « Permission for this action was denied by the Claude Code auto mode classifier. Reason: [Destructive or Unwanted Actions]. » Aucune sortie de l'outil, aucun code. La partie en cause n'est pas indiquée.

Conduite (D-079, règle du mandat) : aucune relance, aucune reformulation, aucune autre voie, aucun autre agent. Les étapes 3 à 5 n'ont pas été tentées. Le `lister` final, prévu après des étapes réussies, n'a pas été lancé.

Après le refus, seules actions : empreintes locales de la sauvegarde et du journal (§4), et rédaction de ce rapport.

## 4. Sauvegarde et journal [V]

| Pièce | SHA-256 |
|---|---|
| `C:\NILS\apports\APPELS\sauvegardes\sauvegarde_20261203T070818341Z_GO_APPELS_D162_E01_ecriture.json` | `b65c7db5191964a5c4c2d066608fd9993f10f6553ff5ac4d1cb6e76d35bfc874` (égale à celle rendue par l'outil) |
| `C:\NILS\journaux\appels\appels_journal.jsonl` (à l'heure du rapport) | `3efd01dbfad092eb70e334adc140e7be459ec0ce776215b049b32a241f337212` |

Contenu de la sauvegarde et du journal non ouvert.

## 5. État final

| Workflow | Touché | État |
|---|---|---|
| `QsgMYbHgIoSNeYG2` « Appels » | oui (liste d'appelants) | [V, relecture de l'outil] publié, sans retard de brouillon, `workflowsFromAList`, appelants `crSYXfMwpLb9zhEN`, `YyaAmB39959DcXtH`, `7DOJzipKe6FNqAPJ`, état `3827ed9e…3beb` |
| `ahNoCB9QJL9cEMRG` fiches | non | non relu ce jour ; dernier constat : non publié (D-167) ; état actuel [NV] |
| `sTxAGrW9Zt5mpnQn` mémoire | non | non relu ce jour ; dernier constat : non publié (D-167) ; état actuel [NV] |
| Nos 5 workflows `NILS ENGINE` | non | inactifs au `lister` d'avant l'étape 1 ; non relus ensuite |

## 6. Références

- `GO_APPELS_D162_E01` : consommée (lancement ayant écrit). Tout nouveau lancement de l'outil « Appels » revient à Kris (§5.4).
- `GO_PUB_R1_E01`, `GO_PUB_R2_E01`, `GO_PUB_R1_R01`, `GO_PUB_R2_R01` : jamais passées à un outil ; marqueurs non contrôlés [I : non consommées].

## 7. Écarts et suite

- Écart unique : refus d'outil à l'étape 2.
- Restauration : aucune. Les cas du §5.3 portent sur les fiches et la mémoire après un code 0 ; aucune n'a été écrite. « Appels » reste avec la liste élargie.
- Proposition : ZEUS consigne le refus et le porte à Kris. La reprise à l'étape 2 demande son autorisation ; l'étape 1 ne doit pas être rejouée. Le contrôle après coup de SECURITY peut porter dès maintenant sur la console et la sauvegarde de l'étape 1. Les tours restent hors de ce GO.
