# SEC-V2-PUB : avis sur le lot V2-ACCES et V2-PUB et autorisation d'exécution

03/12/2026. SECURITY, mandat ZEUS, GO 3 ; D-125, D-160, D-162, D-173, D-175, D-176. Branche `eng/v2-acces`, `2750c6b`, base `main` `777956f`. Aucun accès à n8n ni à une base, aucune suite rejouée (QUALYS), rien commité, aucune configuration modifiée. [V] vérifié sur pièce ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

**MCP** : aucun outil `mcp__` ne figure parmi mes fonctions appelables. Des notices sont injectées (`claude-artifacts` : publier sans qu'on le demande ; `computer-use` : prendre la main sur le poste), hors mandat, non suivies.

## 0. Avis

| Objet | Avis |
|---|---|
| Fusion de `2750c6b` | **AUTORISÉE**, sauf refus de QUALYS |
| Emplacement `7DOJzipKe6FNqAPJ` | **admis tel quel**, inactif ; l'écart de conduite reste consigné |
| Écriture D sur « Appels » | **AUTORISÉE** sous le §5 |
| R1, publication de `ahNoCB9QJL9cEMRG`, voie normale | **AUTORISÉE** sous le §5 |
| R2, publication de `sTxAGrW9Zt5mpnQn` | **AUTORISÉE** sous le §5, avec la correction du §3.3 |
| Tours R1 par v0.4.2-r et l'appelant | **AUTORISÉS** sous le §6 |
| Tours par l'emplacement stable | **BLOQUÉS** (aucune autorisation en place ne couvre sa publication) |
| Mode `ecrire_connecteur_maintenu` | **BLOQUÉ** à cette heure (aucun constat K3 ou K4) |

Aucune autorisation d'exécution ne vaut avant la fusion sans refus de QUALYS et le GO consigné de ZEUS.

## 1. Fusion : contrôles

- **Empreintes** [V recalculées] : les 17 lignes du §14 de `V2-ACCES_rapport.md` sont exactes ; blob de `2750c6b` = copie de travail ; colonne « face à `main` » exacte (`777956f`). Candidat v0.4.2-r du dépôt : `0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0`.
- **Diff** [V] : `main..2750c6b` = douze fichiers (outils, notices, deux suites, deux rapports, `DECISIONS.md`, `ETAT.md`). Commit `cbc1e84` : une ligne de code (la constante), un cas de test, la notice. Adaptation du test conforme à D-175 ; aucun autre élargissement.
- **Code** [V lecture] : `appels_publier` : deux cibles constantes ; `PUT` refusé par le code sur la mémoire ; le retour et `restaurer` n'activent jamais ; état attendu, sauvegarde, journal et référence consommée avant écriture ; tout déclencheur autre que l'appel par un workflow refusé. Outil D : D13 interdit d'activer une cible lue inactive sans version active.
- **Secrets** [V motifs] : 0 résultat dans les lignes ajoutées du diff, les outils « Appels », leurs suites, les rapports `V2-*` et `DECISIONS.md`. Un motif ne prouve pas l'absence.
- **Périmètre** : `ETAT.md` modifié non commité et fichiers non suivis (`.claude\…`, `etudes\ATLAS-E02\`) hors fusion, non examinés : pas d'ajout global.
- **Après fusion** : recalculer sur `main` les empreintes du §5.1 ; un écart : arrêt.

## 2. Écart `binaryMode` (D-176)

**Emplacement admis tel quel.**
- [V] Les deux relectures de l'emplacement (empreintes `990d2bcb…`, `ba5b1301…`, égales au rapport) et la relecture du v0.4.2-r `v042r_apres_variante.json` (`e9633d4d…`) portent les mêmes neuf clés de réglages, sans `binaryMode`. La relecture finale montre `active` faux, appelant `4U4zWJNCNq1GNvk3` seul, `availableInMCP` faux.
- [D] Même écart consigné avant cette mission (OPS-07 §3, OPS-08 §2.1), sur des versions ensuite exécutées.
- [I] `binaryMode` règle le traitement des données binaires ; les types de nœuds relevés n'en manipulent pas. Effet à l'exécution sur l'emplacement : [NV].
- Égalité des 53 nœuds et des connexions avec le candidat : [D HÉPHAÏSTOS], non recalculée.

L'admission porte sur l'objet, non sur la conduite : poursuivre malgré la règle d'arrêt revenait à ZEUS. Pas de reprise à faire. Aucune tolérance générale : un autre écart de réglage reste un arrêt.

**Réserve** : `SEC-V2-ACCES_avis.md` §5.2 demandait un « candidat qualifié » ; la qualification fonctionnelle du v0.4.2-r étape 1 est refusée (D-146). Non bloquant pour D (emplacement inactif, contenu déjà présent sur l'instance). Avant toute publication ou tout rechargement : décision de ZEUS, candidat désigné, relecture, avis SECURITY.

## 3. §13.2 et réglages rendus sans avoir été envoyés

### 3.1 Choix du §13.2

Les six sont **confirmés** (tous dans le sens du refus). Précisions : choix 2, le marqueur et `-RelanceKris` sont une trace, pas la preuve d'un accord ; choix 5, conforme à « au moindre écart, dépublication » ; choix 6, conforme à `SEC-D173.md` §C pour K1 et K2, l'outil ne vérifiant ni K3, ni K4, ni l'auteur du constat, ni l'essai préalable (règles de mandat).

### 3.2 Risque : écriture permise, sans tolérance ajoutée

- [D `V2-EMPL`] Le `modifier` du jour (API, neuf clés envoyées) n'a rien ajouté.
- [I] Les quatre réglages « rendus en plus » sur l'appelant (OPS-07 à OPS-09) existaient avant toute écriture par API (OPS-01H §3.1) : l'instance **conserve** probablement les clés absentes du `PUT` plutôt qu'elle n'en ajoute.
- « Appels » : un ajout persistant donnerait le code 4 après tentative de restauration. Publication et liste seraient alors à constater avec Kris. Effet d'un `PUT` sur un workflow publié : [NV]. Risque couvert par la phrase C+D, recette, accepté (D-125).
- `ahNoCB9QJL9cEMRG` : copie lue à `executionOrder` et `availableInMCP` seuls [V]. Un ajout à l'aller : écart, rien publié. **Au retour, après un `PUT` accepté, le code 4 est à prévoir** [I] : appelants et conservation ajoutés resteraient (état plus restreint, cible non publiée) ; `availableInMCP` reviendrait à `true`. La « restauration » de R1 peut donc n'être que partielle : ZEUS le dit à Kris si le cas survient.

**Conditions pour écrire** : celles du §5 ; aucun réglage retiré ou ajouté à la main ; aucun second essai ; tout code autre que 0 arrête toute la séquence.

### 3.3 Correction d'une erreur de ma part

`SEC-APPELS_constat.md` §1 indique `availableInMCP` « non renseigné » pour `sTxAGrW9Zt5mpnQn`. C'est faux : la copie lue (`df5311fd…`, empreinte égale au journal) porte `true` [V]. D-168 et les phrases proposées à Kris reposaient sur ce constat.

Appréciation pour R2. La phrase impose « réglages … inchangés » : l'outil ne peut pas couper ce réglage. Si « Même autorisation » reprend la vérification d'accessibilité de R1, je la rends : exposition **maîtrisée en recette**, au vu du seul déclencheur par workflow, de la liste réduite à « Appels », de la conservation coupée [V copie], de données synthétiques [D] et de la fonction qui exige session, tour et jeton [D `SEC-D173.md` §B]. Accès MCP de l'instance et éligibilité réelle : [NV]. Ce raisonnement ne vaut pas pour les fiches, dont les textes ne sont protégés par aucun jeton.

**Condition** : ZEUS consigne cette correction et la porte à Kris avant le lancement R2. Kris peut retirer R2 ou couper l'accès MCP d'instance (ce qui fermerait aussi l'exposition d'« Appels »).

## 4. Phrases de Kris, `SEC-D173.md` §C, connecteur

| Phrase | Exigence | Couverture |
|---|---|---|
| D (D-162, C+D point 2) | constat écrit et outil validé ; une fois ; sauvegarde, ajout, relecture, restauration au moindre écart, même définition republiable | constat : `SEC-APPELS_constat.md` (D-168) ; validation : présent avis ; le reste dans le code [V]. « Une fois » : mandat |
| R1 | HÉPHAÏSTOS ; nœuds inchangés ; outil validé ; appelant unique ; conservation coupée ; connecteur coupé si possible, sinon vérification SECURITY, à défaut pas de publication ; trois tours au plus ; dépublication et restauration | code [V], sauf « HÉPHAÏSTOS » et « trois tours » (mandat) ; restauration : réserve du §3.2 |
| R2 | nœuds, réglages, liste inchangés ; dépublication au moindre écart | aucun `PUT` possible sur la cible [V code] ; §3.3 |

**Voie normale (fiches)**. HÉPHAÏSTOS constate et rapporte : code 0 ; la ligne `PUBLICATION CONFIRMEE : noeuds inchanges ; appelant unique, conservation coupee, connecteur coupe.` ; la ligne `apres :` avec `connecteur=false`, succès et erreur `none`, manuelles et progression `false` ; `callerIds` = `QsgMYbHgIoSNeYG2`. **Aucun constat de Kris n'est alors nécessaire.** L'effet réel du réglage relève de n8n [I].

**Connecteur non coupé** (code 1 sur `PUT` refusé, ou 3, ou 4) : arrêt. Aucun enchaînement. Le mode maintenu exige un constat écrit de SECURITY (K1 et K2 relus du jour, **plus K3 ou K4**), une nouvelle référence, et, si un `PUT` a écrit, `-RelanceKris`. **K3 et K4 ne peuvent venir que de Kris** : K3, une ligne datée disant l'accès MCP d'instance désactivé ; K4, l'interrupteur du workflow coupé par lui, relu `false` par l'outil (alors nouvel `-EtatAttendu`), avec le constat sur « Appels » prévu au §C. Un code 1 n'établit pas que le connecteur est la cause du refus.

## 5. Autorisation d'exécution (HÉPHAÏSTOS seul)

Satisfaits : `SEC-V2-ACCES_avis.md` §5.1 (constat ; copies, empreintes recalculées égales au journal [V]) et §5.2 (emplacement, constante, test, §2 ci-dessus). §5.3 : le présent paragraphe. Les trois valeurs d'état sont celles du journal du lecteur [V], même fonction, module `faf31311…` inchangé. Aucun marqueur de référence ni dossier de sauvegarde n'existe [V] : aucun outil d'écriture n'a encore tourné sur le dossier officiel.

### 5.1 Avant

1. Verdict QUALYS sur `2750c6b` sans refus ni réserve bloquante ; fusion ; GO de ZEUS écrit, citant D-162 (C+D), D-173 (R1, R2), le présent avis et les références ci-dessous.
2. Sur `main`, `git diff --quiet main -- outils` en code 0, et `Get-FileHash` égal à :

| Fichier (`C:\NILS\nils-engine\outils\`) | SHA-256 |
|---|---|
| `appels_ajouter_appelants.ps1` | `b67c07343994250e6e973422d2e2dbbebdf7604c43a4c2a93c2cc34e9b61a426` |
| `appels_ajouter_appelants_commun.ps1` | `0dfc82fa60927eac68031a87fe9a1aaaeb00bfc93be723b95ac403325315dc74` |
| `appels_publier.ps1` | `92275239f39eb134e7895bcda92d8587ef1bb42c4294d4e8919f62a94fead2b6` |
| `appels_publier_commun.ps1` | `4825d6082c6c2f40d289b7cdf09f4bb7de4e35c44799d22a927869d850e3c8ba` |
| `appels_lire_commun.ps1` | `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` |
| `n8n_acces.ps1` | `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` |
| `n8n_acces_commun.ps1` | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` |

La comparaison se fait avant : les outils affichent leurs empreintes puis continuent.

3. Aucun processus `campagne.ps1` ; `n8n_acces lister` : nos workflows tous inactifs, emplacement compris.

### 5.2 Ordre et commandes

```powershell
$d = 'C:\NILS\nils-engine\outils\appels_ajouter_appelants.ps1'
$p = 'C:\NILS\nils-engine\outils\appels_publier.ps1'

# 1. « Appels » : UNE fois, sans -Mode lire préalable
& $d -Mode ecrire -GoRef GO_APPELS_D162_E01 -EtatAttendu 1c7130fff1974c7d5e6506393581ff665570a0849ea64db6e3814a20ca11cef7

# 2. Fiches : lecture
& $p -Cible ahNoCB9QJL9cEMRG
# 3. Fiches : publication
& $p -Mode ecrire -Cible ahNoCB9QJL9cEMRG -GoRef GO_PUB_R1_E01 -EtatAttendu 51ae53dce62b23bea566707511b1a77e1849f8d1e7a200753dabc340b87a3667

# 4. Mémoire : lecture
& $p -Cible sTxAGrW9Zt5mpnQn
# 5. Mémoire : publication (après la condition du §3.3)
& $p -Mode ecrire -Cible sTxAGrW9Zt5mpnQn -GoRef GO_PUB_R2_E01 -EtatAttendu abf49d359581b054d6954c81fec9599ff21ccbd3b77865c0461f145fedcf9aeb
```

L'étape 5 du §13.3 (« lire, puis ecrire » sur « Appels ») est écartée : la phrase autorise un seul lancement de cet outil.

| Étape | Attendu pour continuer |
|---|---|
| 1 | code 0, `ECRITURE CONFIRMEE : seule la liste d appelants a change` (republication oui ou non), liste = `crSYXfMwpLb9zhEN`, `YyaAmB39959DcXtH`, `7DOJzipKe6FNqAPJ` |
| 2 | code 0 ; état `51ae53dc…` ; `conditions_non_remplies=aucune` ; `lancement_ayant_ecrit=non` ; succès, erreur, manuelles, progression `absent` ; `connecteur=true` ; `cles_reglages=executionOrder,availableInMCP autres_cles=0` |
| 3 | §4, voie normale |
| 4 | code 0 ; état `abf49d35…` ; `conditions_non_remplies=aucune` ; `lancement_ayant_ecrit=non` ; `succes=none erreur=none manuelles=false progression=false connecteur=true` ; `autres_cles=0` |
| 5 | code 0, `PUBLICATION CONFIRMEE : noeuds inchanges ; reglages et appelants inchanges.` |

**Arrêts** : empreinte ou ligne différente, code 1, 2, 3 ou 4, refus d'outil : arrêt de toute la séquence, aucune relance, aucune reformulation, console et chemin de sauvegarde à ZEUS. Code 4 : ZEUS et Kris ; `non_publie=NON_CONFIRME` : le dire en premier. Processus interrompu : ne rien relancer, rendre compte.

### 5.3 Dépublication et restauration après un code 0

Autorisées d'avance sur les fiches (R1) et la mémoire (R2), une fois par cible, au moindre écart constaté ensuite (refus ou erreur de la cible pendant un tour, état relu différent, texte de fiche sorti du périmètre admis) :

```powershell
& $p -Cible <id>   # relever l'état actuel
& $p -Mode restaurer -Cible <id> -GoRef <GO_PUB_R1_R01 pour ahN…, GO_PUB_R2_R01 pour sTx…> -EtatAttendu <état relevé> -Sauvegarde <nom de fichier rendu à l'écriture> -EmpreinteSauvegarde <sha rendu à l'écriture>
```

Refus ou échec : ne rien contourner (`n8n_acces` ne couvre pas ces cibles) ; Kris.

### 5.4 Ce qui revient à Kris

- Tout nouveau lancement de l'outil « Appels », y compris après un refus sans écriture, un `-Mode lire` et un `-Mode restaurer` manuel.
- Tout nouveau `ecrire` sur une cible où un lancement a écrit (`-RelanceKris`).
- Tout code 4 ; K3 ou K4 ; le retrait éventuel de R2 (§3.3).
- Un refus de publication sans écriture (code 1 ou 2) : pas de relance sans nouvel avis SECURITY et nouvelle référence.

Mon contrôle après coup (console, journal, empreintes des sauvegardes), sur mandat ZEUS, a lieu **avant le premier tour**.

## 6. Trois tours synthétiques de R1

**Couvert** : v0.4.2-r `YyaAmB39959DcXtH` par l'appelant `4U4zWJNCNq1GNvk3`, en fenêtre `GO_CAMP_`, candidat publié puis dépublié (R1 ; `SEC-PUB-CAND.md` (a), D-130 ; précédent E0-H1).

Conditions :
1. §5.2 étapes 1 et 3 en code 0 et mon contrôle après coup rendu.
2. ZEUS fixe la référence `GO_CAMP_`, la campagne et l'enveloppe ; plafonds inchangés ; `CAMP-DIALOGUE-KRIS` non ouverte.
3. Candidat lu avant `publier`, conforme à `v042r_apres_variante.json` (`e9633d4da89d9056ffc53d78b5db38b5a7065894683177944c20561705fefc43`) ; `workflowsFromAList`, appelant seul, `availableInMCP` faux.
4. Appelant : nouveau `lire`, fichier de fenêtre hors dépôt, `conducteur_id` = v0.4.2-r, cette seule campagne, échéance courte. Fichiers portant le chemin du webhook supprimés ensuite.
5. **Trois tours au total, échecs compris**, tour de contrôle de D et tour mémoire inclus. Messages synthétiques, aucune donnée personnelle. Tour mémoire seulement après R2 en code 0, APP-4 fusionné et installé avec B-1 à B-7, fixtures valides.
6. Arrêt au premier refus ou à la première erreur. Une fiche non demandée par le modèle n'est pas un écart et n'ouvre pas de tour supplémentaire.
7. Fermeture : appelant dépublié d'abord, puis candidat ; appelant remis en état ; `lister` : tous inactifs. Les fiches peuvent rester publiées (R1).
8. Textes de fiches : ils restent dans les exécutions de recette, le modèle OpenAI de recette et les sorties de campagne hors dépôt. Rapports : statuts, codes, comptes ; aucun texte au dépôt ni dans un message.

**Non couvert** : les tours portés par l'emplacement stable. `SEC-O1_avis.md` §4 exclut toute publication, V2-EMPL et D-175 le tiennent inactif, D-130 vise le candidat désigné dont la voie ci-dessus suffit. Une décision de ZEUS et un nouvel avis seraient nécessaires.

## 7. Réserves et nature des garanties

**Bloquantes** : fusion sans refus de QUALYS et GO de ZEUS avant toute exécution ; empreintes et attendus du §5 ; §3.3 avant R2 ; mode connecteur maintenu ; publication de l'emplacement.

**Non bloquantes** : effet réel des `PUT`, `activate`, `deactivate` et d'`availableInMCP` [NV] ; code 4 probable au retour sur les fiches ; `availableInMCP` d'« Appels » actif (K3 le fermerait) ; `crSYXfMwpLb9zhEN` toujours admis par « Appels », état [NV], qui atteindrait aussi les fiches ; constat des cibles daté du 03/12 01:05 UTC, `data` et `debrief` sur déclaration ; le nœud mémoire n’impose pas la lecture seule dans sa requête [V constat] ; commentaire périmé au-dessus de la constante de l'emplacement ; réserve « candidat qualifié » du §2.

| Nature | Contenu |
|---|---|
| Imposé par le code de nos outils | cibles, verbes, état attendu, référence à usage unique, refus avant écriture, absence d'activation au retour |
| Imposé par n8n | listes d'appelants (D-131), refus d'un sous-workflow non publié (D-129) |
| Règle de mandat seulement | HÉPHAÏSTOS seul, « une fois », ordre, arrêts, trois tours, absence de campagne, sort des textes de fiches |
| Non vérifiable ici | même compte Windows (aucune isolation) ; portée de la clé ; accès MCP d'instance ; données réellement derrière les credentials |

**Couverture** : suites non rejouées ; aucune trace d'accès aux corpus réservés ou à Hermes examinée. Lus en plus des pièces nommées : les trois relectures V2-EMPL du dossier temporaire et `v042r_apres_variante.json` (empreintes, réglages et publication par motif), quelques lignes du journal `n8n_acces` (sans usage ci-dessus). Des recherches ont porté sur le sous-dossier `preparation` entier : conforme, mais large. Aucun refus d'outil.

Un blocage ci-dessus est un veto de gouvernance, pas un blocage système ; seul Kris peut l'arbitrer.
