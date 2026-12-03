# GR-ECR1 : écriture des deux `jsCode` de `C8GrPyxjt2ZQcyGs` en recette (GO GR-A, D-230, D-277, D-288)

03/12/2026. HÉPHAÏSTOS, mandat ZEUS, avis `SEC-GR-D4` (C-S, C-E). Copie principale, branche `main` (constatée).

## 1. Résultat

Écriture faite et confirmée par relecture (code 0). Observation après écriture : deux codes `livre`, `publie=non`. Aucune publication, activation, exécution ni restauration. Un seul lancement `-Mode ecrire`. Recette non prononcée.

## 2. Empreintes avant lancement (`Get-FileHash`, un fichier par appel)

Les six sont égales au mandat et au §2 de l'avis.

| Fichier | SHA-256 |
|---|---|
| `outils\c8_noeuds.ps1` | `453421104e8780eafa2cf4406297c184f392d7b93acd7d433623cacc60bd8f48` |
| `outils\c8_noeuds_commun.ps1` | `6e28182845abfedee5a2f75c6d85586bcb160bf7e03d6cb70969043dbfcac3c4` |
| `outils\appels_lire_commun.ps1` | `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` |
| `outils\n8n_acces_commun.ps1` | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` |
| `preparation\GRAPHRAG\C8\noeuds\lire_appel_cc1.js` | `275ad9e281fc133163681bb82bd119878a8761ad726b1ff6c64ed9b69d5a6676` |
| `preparation\GRAPHRAG\C8\noeuds\sortie_cc2.js` | `6444a4b24934364477a70a3b4feb1fc01937896b5597c2d4e15e7d2048f75314` |

Les quatre lignes `outil ... sha256=` affichées par chacun des trois lancements sont égales à ces valeurs.

## 3. Lancements de `c8_noeuds.ps1`

| N° | Mode | Code | État affiché | CC-1 / CC-2 en ligne |
|---|---|---|---|---|
| 1 | simuler | 0 | `6f677736bf76cb5a24a4b33713ffd864364d9b538e6041446a925ff9dc60f146` | `avant` (`dfd8259d85b87d72f7b66bf64e383fb27b08a0254809cc61b0964d4141e48448`) / `avant` (`048ee8c494dbbcc69b09e5c19e87b4a0f281b1056da6f147d6e8db2696c257be`) |
| 2 | ecrire, `GO_C8N_GRA_ECR1` | 0 | avant `6f677736...f146` ; après `1b13e9c83697b0a56751c7b353d00da6cb1f45de92a0cf4404182b60ee00faa3` | après : `livre` (`275ad9e2...6676`) / `livre` (`6444a4b2...5314`) |
| 3 | simuler (observation) | 2 (attendu) | `1b13e9c83697b0a56751c7b353d00da6cb1f45de92a0cf4404182b60ee00faa3` | `livre` / `livre`, mêmes empreintes |

Les trois lignes d'état portent : `publie=non brouillon_differe=sans_objet callerPolicy=workflowsFromSameOwner callerIds=absent`.

- Lancement 1 : `conditions_non_remplies=aucune` ; « SIMULATION : corps construit et verifie en memoire (seuls les deux jsCode changent) ; aucune ecriture, aucune sauvegarde. »
- Lancement 2 : « ecriture : PUT, statut HTTP 200. » ; « ECRITURE CONFIRMEE : seuls les deux jsCode ont change ; reste relu inchange ; inactif, non publie. »
- Lancement 3 : « REFUS C6 : conditions non remplies : CODE_AVANT_DIFFERENT_CC-1,CODE_AVANT_DIFFERENT_CC-2 ; aucune ecriture. » Comportement documenté dans la notice après une écriture (les codes ne sont plus ceux d'avant) ; l'état et les empreintes sont affichés avant le refus.

## 4. Sauvegarde (nom et empreinte affichés par le lancement 2, contenu non ouvert)

- `C:\NILS\apports\APPELS\sauvegardes\c8_noeuds_20261203T150418715Z_GO_C8N_GRA_ECR1_ecriture.json`
- SHA-256 : `889fa56d7438418682171eb48934fde5eb71d6a4f48563e6c2fefbe8f4f5c7c0`
- Empreinte non recalculée séparément.

## 5. Suite et limites

- Second lancement `ecrire` bloqué (`SEC-GR-D4`, W-10). `GO_C8N_GRA_ECR1` a servi au lancement 2.
- Retour par `restaurer` : seulement sur décision consignée de ZEUS (C-R).
- Non vérifié : préservation des champs non envoyés par le `PUT` autres que ceux que l'outil relit (description par exemple), à voir à P-4 ; comportement à l'exécution des codes écrits.
- Ordre de `SEC-GR-S2` §5 maintenu avant toute publication (`lire`, P-4, P-6).

## 6. Écarts

Aucun écart au mandat ; aucun refus d'outil ni du contrôle automatique. En plus des commandes mandatées : un `git branch --show-current` (lecture). Des notices de serveurs `claude-artifacts` et `computer-use` figurent dans la session, sans objet pour ce mandat et non suivies. Rapport non commité.
