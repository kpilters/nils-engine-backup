# c8_noeuds.ps1 : écrire le seul code de deux nœuds de `C8GrPyxjt2ZQcyGs` (GR-D4 ; GO GR-A, D-230, D-275)

**Conditions avant tout lancement (règles de mandat, non imposées par le code)** : verdict QUALYS ; avis SECURITY nommant les empreintes affichées en tête de sortie et `-EtatAttendu` ; fusion sur `main` ; GO de ZEUS ; HÉPHAÏSTOS seul.

## Ce qui est fixé dans le code

| Nœud | Code livré (`preparation\GRAPHRAG\C8\noeuds\`) | SHA-256 avant (en ligne) | SHA-256 après (fichier) |
|---|---|---|---|
| `Lire l'appel (CC-1)` | `lire_appel_cc1.js` | `dfd8259d…8448` | `275ad9e2…6676` |
| `Sortie (CC-2)` | `sortie_cc2.js` | `048ee8c4…57be` | `6444a4b2…5314` |

Appels possibles : `GET` et `PUT` sur ce seul workflow. Ni activation, ni publication, ni dépublication, ni suppression.

## Commandes

```powershell
$o = 'C:\NILS\nils-engine\outils\c8_noeuds.ps1'
& $o                                                  # simuler (défaut) : un GET, aucune écriture
& $o -Mode ecrire -GoRef GO_C8N_<réf> -EtatAttendu <etat rendu par simuler>
& $o -Mode restaurer -GoRef GO_C8N_<autre réf> -EtatAttendu <etat actuel> -Sauvegarde <nom de fichier> -EmpreinteSauvegarde <sha256>
```

- `simuler` affiche la publication, la politique, les appelants, l'empreinte d'état, et l'empreinte de chacun des deux codes en ligne (`avant`, `livre` ou `autre`). Aucun contenu.
- Sauvegarde : `C:\NILS\apports\APPELS\sauvegardes\c8_noeuds_<horodatage>_<GoRef>_<genre>.json`, jamais écrasée. Journal : `C:\NILS\journaux\appels\appels_journal.jsonl`.
- `-GoRef` à usage unique, consommée juste avant le `PUT`.

## Conditions avant écriture

- État égal à `-EtatAttendu` ; inactif et non publié ; non archivé ; sans données épinglées ni statiques.
- Chacun des deux nœuds : présent une seule fois, type `code`, JavaScript, `jsCode` à l'empreinte « avant ». Les deux, sinon rien.
- Fichiers livrés à l'empreinte « après ».
- Aucun motif de secret dans la définition lue ni dans le corps construit.

`restaurer` remet uniquement les deux codes « avant », pris dans la sauvegarde. Il exige : sauvegarde de l'outil à l'empreinte donnée, portant les deux codes « avant » ; cible inactive à l'état attendu ; nom, autres nœuds, liaisons et réglages en direct égaux à ceux de la sauvegarde (sinon refus C10). Le code en ligne des deux nœuds peut être quelconque.

## Codes de sortie

| Code | Sens | Suite |
|---|---|---|
| 0 | confirmé, simulation sans défaut, ou rien à restaurer | |
| 1 | échec technique, aucun changement constaté | arrêt, rapport |
| 2 | refus avant toute écriture (C1 paramètres, C3 référence, C4 fichier livré, C5 état, C6 conditions, C7 secret, C8 et C9 sauvegarde, C10 écart à la sauvegarde) | arrêt, rapport |
| 4 | **écart ou état non confirmé après le `PUT`** | arrêt : aucune autre écriture automatique ; ZEUS et Kris ; relire par `simuler` |

## Limites

- Aucun retour automatique : après un code 4, la cible reste telle quelle. Si l'écart dépasse les deux codes, `restaurer` refuse ; la reprise se décide hors outil, avec la sauvegarde.
- Une cible trouvée active après le `PUT` est signalée, jamais dépubliée par cet outil.
- Une modification faite par un tiers entre la lecture et le `PUT` serait écrasée : aucun autre travail sur la cible pendant le lancement.
- Non vérifié sur l'instance : acceptation du `PUT` (réglages et credentials recopiés), conservation à l'octet des codes, réglages qu'elle ajouterait.
- Journal, marqueurs et sauvegardes sont des fichiers du même compte Windows.

## Tests (n8n simulé)

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\preparation\AGENTS\appels\tests_hors_ligne_c8_noeuds.ps1 [-Travail <dossier hors dépôt>] [-CopieLue <copie de lecture de C8…>]
```
