# appels_lire.ps1 et appels_ajouter_appelants.ps1 : « Appels » et ses trois enveloppes (V2-ACCES, D-160 à D-162)

Deux outils distincts (SEC-KRIS07 : « une autorisation, oui ; un seul outil, non »). Ils chargent `n8n_acces_commun.ps1` sans le modifier, pour lire la clé et l'adresse à leurs emplacements constants et pour le transport sans redirection. `n8n_acces` n'est pas élargi.

**Conditions avant tout lancement (règles de mandat, non imposées par le code)** : avis de SECURITY sur fichiers et empreintes ; fusion sur `main` ; HÉPHAÏSTOS seul ; empreintes affichées en tête de sortie comparées à celles du mandat, un écart : arrêt.

## 1. Lecteur : `appels_lire.ps1`

```powershell
& C:\NILS\nils-engine\outils\appels_lire.ps1
```

- Aucun paramètre. Quatre `GET` : `QsgMYbHgIoSNeYG2`, `C8GrPyxjt2ZQcyGs`, `ahNoCB9QJL9cEMRG`, `sTxAGrW9Zt5mpnQn`. Un seul lancement (mandat).
- Copies réduites dans un dossier neuf `C:\NILS\apports\APPELS\lecture_<horodatage UTC>\<id>.json`, jamais écrasées. Champs conservés (liste blanche) : `id`, `name`, `active`, `isArchived`, `versionId`, `activeVersionId`, `createdAt`, `updatedAt`, `nodes`, `connections`, `settings`, valeurs recopiées à l'octet ; `activeVersion` (sans auteurs) seulement si le publié diffère ou reste inconnu. Tout le reste (`pinData`, `staticData`, `shared`, `meta`, `tags`…) est retiré.
- Motifs de SEC-O1 §3, plus la clé en place, contrôlés avant écriture : un résultat, aucun fichier pour ce workflow ; seuls le code du motif et le nom du nœud sortent. Les motifs ne prouvent pas l'absence de secret : second contrôle par SECURITY avant lecture.
- Console : `publie`, `brouillon_differe`, `callerPolicy`, `callerIds`, `etat` (empreinte d'état), `fichier_sha256`. Journal : `C:\NILS\journaux\appels\appels_journal.jsonl`.
- Codes : 0 quatre copies ; 1 échec technique sur une cible au moins (les autres sont traitées) ; 2 refus (secret ou politique).
- Les copies contiennent les adresses et chemins présents dans les nœuds : lecture par SECURITY puis DEVOS seuls, rien dans le dépôt.

## 2. Écriture : `appels_ajouter_appelants.ps1`

| Fixé dans le code | Valeur |
|---|---|
| Cible unique | `QsgMYbHgIoSNeYG2` |
| Appelant attendu avant écriture (seul) | `crSYXfMwpLb9zhEN` |
| Ajouts | `YyaAmB39959DcXtH` et l'emplacement de recette |
| Emplacement | `A_COMPLETER_EMPLACEMENT` : **non fixé à la livraison, écriture refusée (D2)** |

### Fixer l'emplacement sans élargir

1. HÉPHAÏSTOS crée l'emplacement dans notre périmètre (`n8n_acces creer` : préfixe `NILS ENGINE`, tag, inactif).
2. Il le relit (`n8n_acces lire`) : nom, tag, `active` faux ; preuve jointe au mandat.
3. DEVOS remplace la seule constante `AppelsEmplacement` dans `appels_ajouter_appelants_commun.ps1`, par un commit d'une ligne.
4. SECURITY revoit ce diff et la nouvelle empreinte ; fusion.

L'outil ne reçoit aucun identifiant au lancement. Il refuse la constante non complétée, mal formée (16 lettres ou chiffres) ou égale à un identifiant connu. Il ne lit pas l'emplacement : il n'émet rien hors de la cible (SEC-O1 E3) ; périmètre et inactivité sont établis par les étapes 2 et 4.

### Appels

```powershell
& C:\NILS\nils-engine\outils\appels_ajouter_appelants.ps1                 # -Mode lire par défaut : GET seul
& C:\NILS\nils-engine\outils\appels_ajouter_appelants.ps1 -Mode ecrire -GoRef GO_APPELS_<réf> -EtatAttendu <etat relu par SECURITY>
& C:\NILS\nils-engine\outils\appels_ajouter_appelants.ps1 -Mode restaurer -GoRef GO_APPELS_<autre réf> -EtatAttendu <etat actuel> -Sauvegarde <nom de fichier> -EmpreinteSauvegarde <sha256>
```

### Déroulement de `ecrire`

1. `GET`. Refus avant écriture si : état différent de `-EtatAttendu` ; politique autre que `workflowsFromAList` ; appelants autres que `crSYXfMwpLb9zhEN` seul ; brouillon différent du publié ou publication illisible ; archivé ; données épinglées ou statiques ; motif de secret dans la définition.
2. Sauvegarde hors dépôt `C:\NILS\apports\APPELS\sauvegardes\sauvegarde_<horodatage>_<GoRef>_ecriture.json`, jamais écrasée ; ligne de journal ; puis `-GoRef` consommée (usage unique, `C:\NILS\journaux\appels\go\`).
3. Un `PUT` : `name`, `nodes`, `connections` et `settings` recopiés à l'octet de la lecture ; seule la valeur de `callerIds` change (ajout seul).
4. Relecture : nom, nœuds, connexions, réglages, politique, liste exacte, archivage, état et version publiés.
5. Si le seul écart est la publication (même définition, publication retirée ou en retard) : une republication (`POST …/activate`), puis relecture. Jamais sur un workflow qui n'était pas publié.
6. Tout autre écart : un `PUT` de restauration, relecture, et au besoin republication de la définition d'origine. `PUT` refusé ou sans réponse avec un état relu inchangé : arrêt sans second `PUT`.

Appels possibles : `GET`, `PUT` et ce `POST` d'activation, sur la seule cible. Aucune suppression, aucune dépublication.

| Code | Sens | Suite |
|---|---|---|
| 0 | confirmé (ou rien à restaurer) | tour de contrôle avant tout lot |
| 1 | échec technique, aucun changement constaté | arrêt, rapport |
| 2 | refus avant toute écriture | arrêt, rapport |
| 3 | écart après écriture, restauration confirmée | arrêt, rapport |
| 4 | **état non confirmé** | ne rien relancer ; ZEUS et Kris, avec le chemin de sauvegarde |

Si le processus est interrompu après la référence consommée : `-Mode lire`, puis `-Mode restaurer` sous un nouveau mandat si l'état diffère.

### Non vérifié sur l'instance réelle

Effet d'un `PUT` public sur un workflow publié ; réglages que le `PUT` refuserait (arrêt) ou ajouterait (restauration, et code 4 si l'ajout persiste) ; forme exacte de l'activation ; fidélité de `activeVersion`. Aucune campagne en cours et nos workflows inactifs au moment du lancement : règle de mandat, non contrôlée par l'outil.

## Tests

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File preparation\AGENTS\appels\tests_hors_ligne_appels.ps1
```

n8n simulé, clé et adresse fictives. `-ModeTest`, `-RacineTest`, `-SortieTest`, `-Transport` n'existent que sur les fonctions, pas sur les deux points d'entrée.

## Limites

Même compte Windows pour tous les agents : « cible unique » et « lecture seule » ne sont imposées que par le code ; « HÉPHAÏSTOS, une fois » est une règle de mandat. La clé a probablement une portée plus large que le besoin.
