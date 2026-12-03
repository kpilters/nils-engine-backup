# c8_noeuds.ps1 : écrire le seul code de deux nœuds de `C8GrPyxjt2ZQcyGs` (GR-D4 ; GO GR-A, D-230, D-275)

**Conditions avant tout lancement (règles de mandat, non imposées par le code)** : verdict QUALYS ; avis SECURITY nommant les empreintes affichées en tête de sortie et `-EtatAttendu` ; fusion sur `main` ; GO de ZEUS ; HÉPHAÏSTOS seul.

## Ce qui est fixé dans le code

| Nœud (nom) | Identifiant de nœud | Code livré (`preparation\GRAPHRAG\C8\noeuds\`) | SHA-256 avant (en ligne) | SHA-256 après (fichier) |
|---|---|---|---|---|
| `Lire l'appel (CC-1)` | `7f952eff-c0c8-4c5b-b9ea-c33484e426c9` | `lire_appel_cc1.js` | `dfd8259d…8448` | `275ad9e2…6676` |
| `Sortie (CC-2)` | `db6be3d8-9e66-4fd0-b507-028f59ce30f8` | `sortie_cc2.js` | `048ee8c4…57be` | `6444a4b2…5314` |

Les identifiants sont ceux de la copie de lecture revue (`41540bbc…50c6`). Chacun doit être porté par le nœud de ce nom et par lui seul, à la casse près : en simulation, avant écriture, avant restauration (en ligne et dans la sauvegarde) et à la relecture.

Appels possibles : `GET` et `PUT` sur ce seul workflow. Ni activation, ni publication, ni dépublication, ni suppression.

## Commandes

```powershell
$o = 'C:\NILS\nils-engine\outils\c8_noeuds.ps1'
& $o                                                  # simuler (défaut) : un GET, aucune écriture
& $o -Mode ecrire -GoRef GO_C8N_<réf> -EtatAttendu <etat rendu par simuler>
& $o -Mode restaurer -GoRef GO_C8N_<autre réf> -EtatAttendu <etat actuel> -Sauvegarde <nom de fichier> -EmpreinteSauvegarde <sha256>
```

- `simuler` affiche la publication, la politique, les appelants, l'empreinte d'état, et l'empreinte de chacun des deux codes en ligne (`avant`, `livre` ou `autre`). Aucun contenu.
- Sauvegarde (dossier désigné par ZEUS, W-5) : `C:\NILS\apports\APPELS\sauvegardes\c8_noeuds_<horodatage>_<GoRef>_<genre>.json`, jamais écrasée. Journal : `C:\NILS\journaux\appels\appels_journal.jsonl`.
- `-GoRef` à usage unique, consommée juste avant le `PUT`.

## Conditions avant écriture

- État égal à `-EtatAttendu` ; inactif et non publié ; non archivé ; sans données épinglées ni statiques.
- Chacun des deux nœuds : présent une seule fois, à son identifiant, type `code`, JavaScript, `jsCode` à l'empreinte « avant ». Les deux, sinon rien.
- Fichiers livrés à l'empreinte « après ».
- Aucun motif de secret dans la définition lue ni dans le corps construit.

`restaurer` remet uniquement les deux codes « avant », pris dans la sauvegarde. Il exige : sauvegarde de l'outil à l'empreinte donnée, portant les deux codes « avant » aux deux identifiants ; cible inactive à l'état attendu ; nom, autres nœuds, liaisons et réglages en direct égaux à ceux de la sauvegarde (sinon refus C10) ; **les deux codes en ligne à l'empreinte « après »** (sinon refus C6 `CODE_APRES_DIFFERENT_…`, y compris si un seul diffère). Seule exception, sans écriture : si les deux codes en ligne sont déjà ceux d'avant, l'outil répond « RIEN A RESTAURER » (code 0).

## Codes de sortie

| Code | Sens | Suite |
|---|---|---|
| 0 | confirmé, simulation sans défaut, ou rien à restaurer | |
| 1 | échec technique, aucun changement constaté (jamais rendu après une écriture confirmée) | arrêt, rapport |
| 2 | refus avant toute écriture (C1 paramètres, C3 référence, C4 fichier livré, C5 état, C6 conditions, C7 secret, C8 et C9 sauvegarde, C10 écart à la sauvegarde) | arrêt, rapport |
| 4 | **écart ou état non confirmé après le `PUT`** | arrêt : aucune autre écriture automatique ; ZEUS et Kris ; relire par `simuler` |
| 5 | **écriture ou restauration faite et confirmée par relecture, mais ligne finale du journal non écrite** | arrêt : ne rien relancer ni publier ; ZEUS ; conserver la sortie console (le journal porte la ligne `avant_ecriture` et le marqueur de la référence consommée, pas le résultat). L'écriture compte dans W-10 |

## Limites

- Aucun retour automatique : après un code 4, la cible reste telle quelle. `restaurer` refuse si l'écart dépasse les deux codes, ou si un code en ligne n'est pas exactement celui d'après (par exemple altéré par l'instance à l'écriture) ; la reprise se décide alors hors outil, avec la sauvegarde.
- Après un code 4 ou 5, `simuler` refuse (C6) puisque les codes ne sont plus ceux d'avant, mais affiche d'abord la publication, l'état et les empreintes en ligne.
- Une cible trouvée active après le `PUT` est signalée, jamais dépubliée par cet outil.
- Une modification faite par un tiers entre la lecture et le `PUT` serait écrasée : aucun autre travail sur la cible pendant le lancement.
- Non vérifié sur l'instance : acceptation du `PUT` (réglages et credentials recopiés), conservation à l'octet des codes, réglages qu'elle ajouterait.
- Journal, marqueurs et sauvegardes sont des fichiers du même compte Windows.

## Tests (n8n simulé)

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\preparation\AGENTS\appels\tests_hors_ligne_c8_noeuds.ps1 [-Travail <dossier hors dépôt>] [-CopieLue <copie de lecture de C8…>]
```
