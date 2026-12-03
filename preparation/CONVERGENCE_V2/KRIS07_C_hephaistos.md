# KRIS07-C : export d'« Appels » et des trois enveloppes par HÉPHAÏSTOS

- **Auteur** : HÉPHAÏSTOS. **Mandant** : ZEUS, GO 3 ; D-112, D-160. **Date** : 03/12/2026, vers 01:05 (+01:00).
- **Notation** : [V] vérifié par moi ; [D] déclaré par un document ; [I] inféré ; [NV] non vérifié.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé parmi les fonctions appelables (des notices de serveurs MCP sont dans le contexte ; aucune utilisée).
- Branche `main` non changée, rien commité. `git status` sur `outils` : vide [V].

## 0. Réponse

**Avec les accès existants, aucun des quatre workflows ne peut être exporté, et leur état de publication au 03/12 ne peut pas être relevé.** La partie C de la fiche n° 7 reste à faire, par Kris ou par un moyen nouveau explicitement autorisé (§3).

## 1. Ce que l'accès autorisé permet [V]

| Essai (`n8n_acces.ps1 -Agent HEPHAISTOS`, 03/12 00:04 UTC) | Résultat |
|---|---|
| `lister` | code 0 ; 4 workflows, tous inactifs : `4U4zWJNCNq1GNvk3`, `YyaAmB39959DcXtH`, `fgMUFyq8iDMgbmjS`, `tldnCqO3wxXzB1Nx`. Aucun des quatre demandés |
| `lire -Id QsgMYbHgIoSNeYG2` (essai unique) | **code 2, `REFUS E8 : workflow QsgMYbHgIoSNeYG2 hors perimetre (nom ou tag).`** Aucun contenu affiché ni écrit ; ligne au journal (`refus`, `E8`, sans nom) |

- Arrêt sur ce point. Aucun `lire` sur `C8GrPyxjt2ZQcyGs`, `ahNoCB9QJL9cEMRG`, `sTxAGrW9Zt5mpnQn` ; leur absence de `lister` indique le même refus [I].
- Précision de portée : le script fait un `GET` du workflow **avant** de juger le périmètre (`n8n_acces_commun.ps1`, l. 1473-1474). Un refus E8, et non une erreur de statut, indique que la clé en place peut lire « Appels » et que seul le script l'interdit [I, lecture du code]. Le contenu a transité en mémoire du processus, sans sortie. Cette capacité n'autorise rien.
- Rien d'autre tenté : ni autre script, ni appel direct, ni clé, ni tag, ni renommage, ni connecteur.

## 2. Ce que les sorties de nos propres workflows disent déjà

| Workflow | Établi | Publication au 03/12 |
|---|---|---|
| « Appels » `QsgMYbHgIoSNeYG2` | refuse v0.4.2-r (exécution 252631) et v0.4.1 (251911, 251949) : `The sub-workflow (QsgMYbHgIoSNeYG2) cannot be called by this workflow` [D E0-H1, mes lectures antérieures ; non rouvertes ici]. Sous-exécutions citées 252632, 251912, 251950 : hors périmètre, non ouvertes. v0.4.2 : refus [I] | [NV]. [I] publié, car le message porte sur la liste et non sur « not active » (ordre des contrôles de l'instance [NV]). Déclaré inactif les 27 et 28/11 [D] |
| `C8GrPyxjt2ZQcyGs`, `ahNoCB9QJL9cEMRG` | jamais atteints par nos versions : rien | [NV] |
| `sTxAGrW9Zt5mpnQn` | rien dans nos sorties | [NV] ; déclaré inactif au 27/11 [D] |

- `executions` sur nos quatre workflows (métadonnées seules) [V] : aucune exécution postérieure à 252631 (conducteur) et 252630 (appelant). Aucune donnée d'exécution ouverte dans cette mission.
- Un `lire` sur notre v0.4.2-r `YyaAmB39959DcXtH`, noms de champs seuls [V] : l'instance rend `active`, `versionId`, `activeVersionId`, `activeVersion`, `isArchived`, `shared`, `settings.callerPolicy`, `settings.callerIds`. Un `GET` suffirait donc probablement à relever publication et modifications non publiées. Valeurs sur un workflow publié : [NV] (le nôtre est inactif, `activeVersionId` vide).

## 3. Plus petit moyen autorisable pour supprimer le geste de Kris

### 3.1 À écrire : un lecteur seul, distinct

`outils\appels_lire.ps1`, nouveau fichier (le mode « lire » de l'outil SEC-O1, livré à part et **sans aucun code d'écriture**, donc plus court à contrôler). `n8n_acces.ps1`, son module et la politique restent inchangés.

| Exigence | Contenu |
|---|---|
| Cibles | les quatre identifiants en constantes ; aucun paramètre d'identifiant, d'URL, de méthode, de chemin de clé ou de sortie |
| Réseau | `GET` d'un workflow, quatre fois ; aucune redirection ; aucune liste, aucune exécution, aucun credential |
| Clé et adresse | lues aux emplacements constants de l'accès existant, en réutilisant les fonctions du module (chargé, non modifié) ; jamais affichées ni journalisées |
| Sortie | dossier horodaté neuf sous `C:\NILS\apports\APPELS\`, hors dépôt, jamais écrasé |
| Réduction avant écriture | retirer `pinData`, `staticData`, `shared`, `meta` (données ou identités possibles) ; conserver nœuds, connexions, réglages, champs de publication et version publiée si elle diffère |
| Contrôle de secret | motifs de SEC-O1 §3 appliqués en mémoire ; un seul résultat : **aucun** fichier pour ce workflow, code du motif et nom de nœud seulement |
| Console et journal | identifiant, publié ou non, brouillon différent du publié ou non, `callerPolicy`, identifiants de `callerIds`, SHA-256 du fichier ; jamais de paramètre de nœud, d'URL ni d'hôte |
| Échec | statut inattendu, identifiant différent, JSON invalide : code 1, rien d'écrit pour la cible |

### 3.2 À tester hors ligne (clé fictive, transport simulé)

Seul `GET` émis, sur les quatre identifiants exactement ; aucun verbe d'écriture dans le fichier ; clé réelle refusée en mode test ; clé et adresse absentes de toute sortie, y compris les exceptions ; 301, 401, 404, JSON invalide, identifiant différent ; secret simulé : rien d'écrit ; champs retirés ; pas d'écrasement ; sortie dans le dépôt impossible ; cas publié, inactif, brouillon différent. Effort : environ 0,5 jour-agent (hypothèse), puis avis court de SECURITY, fusion sur `main`, empreinte citée au mandat.

### 3.3 Autorisation à obtenir (nouvelle)

D-160 vise l'ouverture (écriture) et interdit d'élargir un droit ; D-112 borne mon accès au périmètre. Lire ces quatre workflows avec la clé existante élargit la lecture : ni D-160 ni SEC-O1 ne le couvrent (SEC-O1 prévoit un export par Kris). Texte proposé à Kris :

> J'autorise HÉPHAÏSTOS à lancer le lecteur relu par SECURITY, empreinte indiquée, qui lit par `GET`, avec la clé en place, les seuls workflows `QsgMYbHgIoSNeYG2`, `C8GrPyxjt2ZQcyGs`, `ahNoCB9QJL9cEMRG` et `sTxAGrW9Zt5mpnQn` et dépose des copies réduites hors dépôt, lisibles par SECURITY puis DEVOS. Aucune écriture, aucun autre workflow.

Sans cette phrase : le geste minimal de Kris est la partie C telle qu'écrite. La phrase, jointe à la partie D, la remplacerait.

## 4. Écriture ultérieure sur « Appels » par HÉPHAÏSTOS

**Avis d'opérateur : oui, je peux l'exécuter, sous autorisation explicite.** SEC-O1 §2 n'a pas retenu un lancement par un agent (perte du seul contrôle humain) : D-160 le met « à étudier », et SECURITY doit réviser ou maintenir ce point. Je ne le ferais pas avec `n8n_acces` élargi.

Sécurités qui le rendraient acceptable, en plus des exigences E3 de SEC-O1 :

1. **Lecture préalable séparée**, relue par SECURITY : copie de recette confirmée, destinations des appels vérifiées (les trois conditions de D-160).
2. **Empreinte liée** : outil fusionné sur `main`, SHA-256 cité dans l'avis et le mandat, vérifié avant lancement ; au moindre écart, rien.
3. **État attendu** : l'écriture exige l'empreinte de l'état relu par SECURITY ; refus si « Appels » a changé, si la politique n'est pas `workflowsFromAList`, si `callerIds` n'est pas exactement `crSYXfMwpLb9zhEN`, ou si un brouillon diffère du publié.
4. **Delta figé dans le code** : ajout de `YyaAmB39959DcXtH` et d'un emplacement stable, ce dernier créé avant et inscrit dans le code avant la revue ; seuls `GET` et `PUT` sur la seule cible.
5. **Usage unique** : référence `-GoRef` consommée au premier `PUT`, un seul essai, aucune relance automatique.
6. **Sauvegarde, relecture, restauration** automatiques ; la restauration est le seul second `PUT` admis ; si elle échoue ou si la publication a changé : arrêt, Kris prévenu avec l'emplacement de la sauvegarde. L'autorisation doit couvrir la restauration.
7. **Instant contrôlé** : aucune campagne en cours, nos workflows inactifs ; ensuite un tour unique de contrôle avant tout lot.
8. **Contrôle après coup** par SECURITY : journal, sauvegarde et relecture.

**Risques restants, à dire à Kris** : « HÉPHAÏSTOS seul, une fois » est une règle de mandat, pas une isolation (même compte Windows, même clé). Comportement d'un `PUT` sur un workflow publié [NV]. Réglages que le `PUT` refuse ou réinitialise : [NV] ; pendant E0-H1, quatre réglages ajoutés par l'instance ont dû être retirés avant `modifier`, et `callerPolicy` valait ensuite `workflowsFromSameOwner` sur l'appelant [D E0-H1 §5]. Les tests hors ligne ne lèvent pas ces deux inconnues : une répétition sur un de nos workflows publiés, par l'accès existant et sous mandat, réduirait le risque avant la cible.

Texte d'autorisation proposé, en remplacement de la deuxième ligne de la partie D :

> HÉPHAÏSTOS lance une fois l'outil relu par SECURITY (empreinte indiquée), avec la clé en place : sauvegarde, ajout à la liste, relecture, restauration au moindre écart.

## 5. Opérations faites

`lister` (1) ; `lire` `QsgMYbHgIoSNeYG2` (1, refusé E8) ; `executions` sur nos quatre workflows (4) ; `lire` `YyaAmB39959DcXtH` (1, noms de champs seuls). Aucune écriture, aucune campagne, 0 USD. Journal : `C:\NILS\journaux\n8n_acces\n8n_acces_journal.jsonl`. Seul fichier écrit : ce document. Ni jeton, ni clé, ni URL lus ou recopiés.
