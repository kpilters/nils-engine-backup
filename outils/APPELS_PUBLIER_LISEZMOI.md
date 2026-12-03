# appels_publier.ps1 : publication de trois enveloppes en recette (V2-PUB : D-169, D-171, D-173, phrases R1 et R2 ; GR-PUB-C8 : GO GR-A, O-5, D-230, D-250)

Outil distinct, même famille que `appels_lire` et `appels_ajouter_appelants`. Il charge `appels_lire_commun.ps1` et `n8n_acces_commun.ps1` sans les modifier (clé et adresse aux emplacements constants, jamais affichées). Il ne charge pas l'outil d'écriture sur « Appels ».

**Conditions avant tout lancement (règles de mandat, non imposées par le code)** : verdict QUALYS ; avis SECURITY nommant empreintes, références et `-EtatAttendu` ; fusion sur `main` ; HÉPHAÏSTOS seul ; empreintes affichées en tête de sortie égales à celles du mandat ; aucune campagne en cours ; écriture D faite et contrôlée.

## 1. Cibles et effet

| Cible (`-Cible`, fixée dans le code) | Phrase | Ce que `ecrire` fait |
|---|---|---|
| `ahNoCB9QJL9cEMRG` (fiches) | R1 | un `PUT` des réglages ci-dessous, relecture, publication, relecture ; nom, nœuds et connexions recopiés à l'octet |
| `sTxAGrW9Zt5mpnQn` (mémoire) | R2 | publication et relecture ; **aucun `PUT`**, jamais |
| `C8GrPyxjt2ZQcyGs` (compétence EOS) | GR-A, O-5 | comme les fiches, avec les contrôles propres du §1 bis ; **jamais** de connecteur maintenu |

Réglages posés sur les fiches et sur la compétence : `callerPolicy` = `workflowsFromAList` ; `callerIds` = `QsgMYbHgIoSNeYG2` ; `saveDataSuccessExecution` et `saveDataErrorExecution` = `none` ; `saveManualExecutions` et `saveExecutionProgress` = `false` ; `availableInMCP` = `false`. Les autres réglages sont recopiés à l'octet.

Appels possibles, sur la seule cible demandée : `GET` ; `PUT` (fiches, compétence) ; `POST …/activate` (mode d'écriture seulement) ; `POST …/deactivate` (retour). Aucune suppression.

## 1 bis. Compétence `C8GrPyxjt2ZQcyGs`

Contrôlés par `lire` (`conditions_non_remplies`) et avant toute écriture (refus P6), en plus des préalables du §4 :

| Condition | Règle |
|---|---|
| `TYPE_DE_NOEUD_NON_ADMIS` | types admis, liste fermée (préfixe `n8n-nodes-base.`) : `executeWorkflowTrigger`, `code`, `if`, `httpRequest`, `postgres`, `stickyNote`. Tout autre type refuse, y compris un déclencheur dont le nom ne le dit pas (`emailReadImap`) ou une reprise par webhook (`wait`, `form`) |
| `CREDENTIAL_POSTGRES_NON_CONFORME` | un nœud PostgreSQL au moins ; chaque nœud PostgreSQL, et tout nœud portant un credential `postgres`, porte l'identifiant `RnVmtAcnLn3TDf0f` |

- Un candidat O-4 qui introduit un autre type de nœud sera refusé : la liste ne s'étend que par une modification qualifiée et relue de l'outil.
- Après le `PUT` et après la publication, nom, nœuds (credentials compris), connexions et réglages sont relus et comparés ; tout écart conduit au retour (§5).
- Le retour rétablit les réglages **d'avant** (dans la copie du 03/12 : connecteur ouvert, conservation des succès `all`, politique par propriétaire), sur une cible relue non publiée seulement. Aucune activation.
- GR-A : deux lancements au plus, le second après correction et nouvel avis, avec `-RelanceKris KRIS_<réf>`. L'outil n'impose ni ce nombre ni l'échéance du 10/12/2026 : règles de mandat.
- Après toute modification de `C8…` (O-4), relire (`lire`) : `-EtatAttendu` change.

## 2. Commandes

```powershell
$o = 'C:\NILS\nils-engine\outils\appels_publier.ps1'
& $o -Cible <id>                                   # lire (défaut) : un GET
& $o -Mode ecrire -Cible <id> -GoRef GO_PUB_<réf> -EtatAttendu <etat relu par SECURITY>
& $o -Mode restaurer -Cible <id> -GoRef GO_PUB_<autre réf> -EtatAttendu <etat actuel> -Sauvegarde <nom de fichier> -EmpreinteSauvegarde <sha256>
```

- Une cible par lancement. `-GoRef` à usage unique. Après un lancement qui a écrit sur une cible, un nouveau `ecrire` sur elle est refusé (P4) sauf `-RelanceKris KRIS_<réf de son accord>`, à usage unique. C'est une trace, pas une preuve de l'accord.
- `lire` affiche : publication, politique, appelants, empreinte d'état (même fonction que `appels_lire`), conservation et connecteur, noms de réglages connus, nombre d'autres, conditions non remplies. Aucun contenu de nœud.
- Sauvegarde : `C:\NILS\apports\APPELS\sauvegardes\publication_<horodatage>_<cible>_<GoRef>_<genre>.json`, jamais écrasée. Journal : `C:\NILS\journaux\appels\appels_journal.jsonl`.

## 3. Accès par connecteur

`ecrire` ne publie que si la relecture montre `availableInMCP` = `false` et tous les réglages attendus. Pour la compétence, c'est la seule voie : `ecrire_connecteur_maintenu` est refusé (P2) ; connecteur non coupé, pas de publication (voir K-e de `SEC-GR-CHANTIER` pour la suite, hors outil).

- `PUT` refusé, état relu inchangé : rien n'est écrit, non publié, code 1. La cause exacte du refus n'est pas établie par l'outil.
- `PUT` accepté mais connecteur non coupé : non publié, réglages rétablis, code 3 ou 4.

**Mode distinct, jamais implicite** : seulement si SECURITY a vérifié par écrit que l'accessibilité effective ne crée pas d'exposition supplémentaire non maîtrisée (R1).

```powershell
& $o -Mode ecrire_connecteur_maintenu -Cible ahNoCB9QJL9cEMRG -GoRef GO_PUB_<réf> -EtatAttendu <etat> -Constat SEC-CONNECTEUR-ahNoCB9QJL9cEMRG<suffixe>.md -EmpreinteConstat <sha256>
```

Le fichier doit être dans `preparation\CONVERGENCE_V2\`, avoir cette empreinte et porter, une seule fois, la ligne exacte (seule ligne contenant `CONSTAT_CONNECTEUR`) :

```
CONSTAT_CONNECTEUR cible=ahNoCB9QJL9cEMRG exposition=maitrisee etat=<la valeur de -EtatAttendu>
```

SECURITY ne l'écrit qu'aux conditions de `SEC-D173.md` §C (K1 et K2, plus K3 ou K4). L'outil contrôle lui-même le déclencheur (K1) et relit appelants et conservation avant de publier (K2) ; K3 et K4 sont des constats de Kris.

Dans ce mode, `availableInMCP` n'est pas envoyé ; la relecture doit le montrer inchangé ou `false`. Le reste est identique. L'outil ne vérifie ni l'auteur du fichier, ni sa fusion, ni qu'un essai de coupure a précédé : règles de mandat.

## 4. Préalables contrôlés avant écriture

Refus P6 si : cible déjà publiée ou publication illisible ; archivée ; données épinglées ou statiques ; déclencheur autre que l'appel par un workflow ; mémoire : politique autre qu'une liste, ou appelants autres que `QsgMYbHgIoSNeYG2` seul. Autres refus : P1 paramètres, P2 cible, P3 `-GoRef`, P4 relance, P5 état différent, P7 motif de secret, P8 à P11 sauvegarde, P13 constat.

## 5. Écart après écriture, et `restaurer`

1. Dépublication d'abord (toujours après une tentative de publication ; sinon dès que la cible n'est pas relue non publiée).
2. Fiches et compétence : définition et réglages d'origine rétablis par un `PUT`, **seulement sur une cible relue non publiée**. Dépublication non confirmée : aucun `PUT` (les réglages restreints restent en place), code 4.
3. Aucune activation dans le retour ni dans `restaurer`.

`restaurer` dépublie puis rétablit les réglages de la sauvegarde (mémoire : dépublication seule). Il n'accepte qu'une sauvegarde non publiée de la même cible, consignée au journal par une écriture, sans champ étranger. Si le nom, les nœuds, les connexions ou un réglage non géré par l'outil diffèrent en direct : **dépublication quand même, aucun `PUT`**, code 4.

| Code | Sens | Suite |
|---|---|---|
| 0 | confirmé (ou rien à restaurer) | tours d'essai (R1 : trois au plus) |
| 1 | échec technique, aucun changement constaté | arrêt, rapport |
| 2 | refus avant toute écriture | arrêt, rapport |
| 3 | écart après écriture, retour confirmé | arrêt, rapport |
| 4 | **non conforme ou non confirmé** (lire `non_publie=`) | ne rien relancer ; ZEUS et Kris. `non_publie=NON_CONFIRME` : la cible peut être publiée |

Processus interrompu après la référence consommée : `-Cible <id>` (lire), puis `restaurer` sous un nouveau mandat.

## 6. Tests

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\preparation\AGENTS\appels\tests_hors_ligne_appels_publier.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\preparation\AGENTS\appels\tests_hors_ligne_appels_publier_c8.ps1 [-CopieLue <copie de lecture de C8…>]
```

La première suite date de V2-PUB : trois de ses attendus ont été alignés sur les trois cibles (remplacements du §3 de `preparation\GRAPHRAG\QUAL-PUB-C8.md`).

n8n simulé, clé et adresse fictives. `-ModeTest`, `-RacineTest`, `-SortieTest`, `-Transport` n'existent que sur la fonction.

## 7. Non vérifié sur l'instance réelle, limites

- Effet réel de `activate` et `deactivate` sur ces cibles ; réglages que le `PUT` refuserait (rien d'écrit) ; réglages que l'instance **ajouterait** ou conserverait malgré leur retrait. Tout ajout est un écart : pas de publication ; au rétablissement, un `callerPolicy` conservé ou ajouté donne le code 4, cible non publiée.
- L'outil ne lit ni « Appels » ni un autre workflow : l'écriture D, l'absence de campagne et l'ordre sont des règles de mandat.
- Journal, sauvegardes, marqueurs et constat sont des fichiers du même compte Windows : cibles, verbes et refus ne sont imposés que par le code ; « HÉPHAÏSTOS, une fois » est une règle de mandat.
- Couper la conservation des fiches ne retire pas leurs textes des exécutions parentes (accepté par R1).
