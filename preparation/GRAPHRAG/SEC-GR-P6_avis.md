# SEC-GR-P6 : appréciation de P-3 et avis P-6, publication de `C8GrPyxjt2ZQcyGs` en recette (GO GR-A, O-5)

04/12/2026. SECURITY, mandat ZEUS (GR-P6), doctrine MAINT-01. Local seul : aucun accès à n8n, à une base ou au réseau ; aucun outil de publication lancé ; aucun commit.
[V] vérifié ici ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 1. Avis

| Objet | Avis |
|---|---|
| **P-3** (`SEC-PUB-C8` §5), sur `GR-L2c_rapport.md` | **SATISFAITE**, réserve permanente du §3 |
| **P-6** : publication de `C8…` en recette par HÉPHAÏSTOS, aux conditions des §5 à §7, jusqu'au 10/12/2026 inclus, **un** lancement `-Mode ecrire` | **AUTORISÉ** ; il faut encore l'inscription par ZEUS et son GO |
| Second lancement `-Mode ecrire` | **non autorisé par cet avis** (nouvel avis, `-RelanceKris`) |
| Premier appel, banc, fenêtre, tour, écriture en base, production | **non autorisés par cet avis** |
| `modifier` de l'appelant `4U4zWJNCNq1GNvk3` (question GR-ESS) | **couvert par O-6**, dans les seules limites du §10 ; n'ouvre aucune fenêtre aujourd'hui |

Réserve bloquante sur l'avis : **aucune**. Les conditions des §5 à §7 sont bloquantes pour le lancement.

## 2. Empreintes (SHA-256), un fichier par commande [V]

| Fichier | SHA-256 | Référence |
|---|---|---|
| `outils\appels_publier.ps1` | `FAEA36FCAEBB1E0905D8935657341EA010491402E3D2C507BEBB6261AD8028A6` | = `SEC-PUB-C8` §2 |
| `outils\appels_publier_commun.ps1` | `1047785405C869572C2944A425A464478C9F812DF78920572E04278C4BC7D550` | = |
| `outils\appels_lire_commun.ps1` | `FAF31311EFEC8432E5F289CFF115B03D3C851F3BD1747FD58229BBFC7CEE1E5D` | = |
| `outils\n8n_acces_commun.ps1` | `D86CA5B67DAF7095DBC0C9E5563B3B94ADA556358BEAB2B5E78FA81BE2AD6F78` | = |
| `outils\APPELS_PUBLIER_LISEZMOI.md` | `00C29B61D997FCFF17C102B7A85F26CF51E5EB812C06227EBE5D928A6F6B3F30` | = |
| `preparation\GRAPHRAG\C8\noeuds\lire_appel_cc1.js` | `275AD9E281FC133163681BB82BD119878A8761AD726B1FF6C64ED9B69D5A6676` | = `GR-ECR1` §2 |
| `preparation\GRAPHRAG\C8\noeuds\sortie_cc2.js` | `6444A4B24934364477A70A3B4FEB1FC01937896B5597C2D4E15E7D2048F75314` | = |
| `preparation\GRAPHRAG\GR-L2c_rapport.md` | `3D1E1F15ED3AF9E0239CB9888925A93CE24EBC001D97E036B8C65EAE696493AD` | = D-372 |
| `preparation\GRAPHRAG\QUAL-GR-FID2.md` | `C29BE3105B6A9AFC3229402502808B2DF818C38BEFB3A3322680793DD2C1D156` | = `SEC-GR-FID2` §3 |
| `preparation\GRAPHRAG\QUAL-GR.md` | `B19FE07C28567AB22B3BC87D79DBD8DD46F8DE4D853B303C1E82CB3D98E4D3B3` | = |
| `preparation\GRAPHRAG\FID2\GR_FID2_fonctions.sql` | `9CDE1E896DFA454275A7C988580BA1A3DA25D253F77E0DA778D5EDA8B1A395BE` | = |
| `preparation\GRAPHRAG\scripts\GR_A_fidelite.sql` | `52F8FC25D6D5696C6D9B225F85C280772B93B4E03EA85F7498F894FD5B75E3A2` | = |
| `preparation\GRAPHRAG\scripts\GR_A_retrait.sql` | `8DAD0083B89605238F3FD6D2B24A55E477B048285C7396DBB5F6D4C29710552A` | = |
| `preparation\GRAPHRAG\SEC-GR-FID2_avis.md` | `70D6F0C6B651A2061C5F66E4674A2E8A915959F1A0885DA041515C6240676405` | = |
| `preparation\GRAPHRAG\SEC-PUB-C8.md` | `4B5B1F3C6C6E6C1713DB399111E0B62EE95FF1E7A416BB6189ED1F4ABBAA2D7F` | constatée |
| `preparation\GRAPHRAG\SEC-GR-P4_avis.md` | `BE23E21540944D10C132E6E96BB6979554AD5C4AF4D3D50FDE283846EBAEC6BC` | constatée |
| `preparation\GRAPHRAG\SEC-GR-CHANTIER_avis.md` | `B528867DB1FE42D4828A17AD209A77B31A592981A84BE23B39CDABD962D4231A` | constatée |

`git status` borné à `outils` : aucune modification ; dernier commit des quatre scripts : `4f94563` [V].

## 3. P-3

| Exigence (`SEC-GR-FID2` §7.3) | Constat |
|---|---|
| Grille F ligne à ligne | 32 lignes distinctes, 26 `t` avec obtenu égal à l'attendu, 6 `f` aux six valeurs exigées [V sur le rapport] |
| Grille C entière | 40 lignes ; `BILAN` faux, 39 et 33 ; 33 contrôles `t` ; surcharges et arguments exigés ; 6 corps, obtenu et diagnostic exacts, concordants avec la grille F [V] |
| L-2 | 17 cas égaux à la grille de `QUAL-GR` §6, B03 absent ; fichier reconstruit depuis `QUAL-GR` : `195090bd…48af` [V] |
| Ni troncature, ni `[psql]`, ni `[expurgé]` | aucune marque dans les trois sorties [V] |
| Code 0 partout | [D] : codes non imprimés ; aucun non nul signalé |
| Trois sorties, formule exacte, réserve | présentes ; « fidélité conforme par substitution avec dérogation CRLF (avenant GR-FID2) ; L-2 conforme (17 cas) ; B03 non passé » [V] |
| Essai puis installation par Kris | [D Kris, D-323] ; préalables de la séance : D-354, D-360, D-361, D-363, D-370 [D] |

**P-3 : SATISFAITE.** Réserve : texte des six fonctions en CRLF (cause hypothétique), octets exécutés différents du fichier qualifié ; les six écarts ne sont pas une tolérance ; trois fonctions de déclencheur sans épreuve, rattachement non recontrôlé ; B03 non passé. Vaut pour EOS Recette, cette installation, à l'instant de la lecture. **Caduque** après tout geste SQL, chargement ou retrait sur le graphe.

Limites : je n'ai comparé les sorties qu'aux grilles ; leur recopie fidèle depuis la capture est [D] (reprise par une instruction PowerShell, D-372, écart de forme non bloquant) ; ni capture ni journal de `pg_acces` lus ; stabilité entre transactions : mandat.

## 4. P-1 à P-8

| N° | État au 04/12 |
|---|---|
| P-1 | satisfaite ; fichiers égaux [V] ; à revoir sur les quatre lignes de tête de la sortie de publication |
| P-2 | satisfaite : outil inchangé [V] |
| P-3 | satisfaite (§3) |
| P-4 | satisfaite pour `1b13e9c83697b0a56751c7b353d00da6cb1f45de92a0cf4404182b60ee00faa3` seulement [D `SEC-GR-P4`] ; état actuel de l'instance [NV], contrôlé au lancement. La mention « …aaa3 » de `GR-LIRE-C8-2` §1 est une coquille : seule la valeur ci-dessus vaut |
| P-5 | satisfaite [D `SEC-GR-P4`] |
| P-6 | présent avis |
| P-7 | à tenir ; aucun lancement de publication de `C8…` relevé (recherche de références `GO_PUB_` ; `lancement_ayant_ecrit=non` au 03/12 [D]) ; marqueurs hors dépôt non lus |
| P-8 | à tenir |

## 5. Préalables au lancement (bloquants)

1. Avis et P-3 inscrits par ZEUS ; GO de ZEUS nommant **HÉPHAÏSTOS seul**, citant les empreintes des quatre scripts, `-GoRef`, `-EtatAttendu`.
2. Copie principale, `main`. Les quatre empreintes des scripts constatées, une par commande, égales au §2.
3. Aucune campagne, fenêtre, écriture ou autre mission n8n en cours sur `C8…`, « Appels » ou leurs appelants ; aucune modification à l'écran n8n ; aucun geste SQL ni chargement sur le graphe depuis `GR-L2c`.
4. Au plus tard le 10/12/2026.

## 6. Opérations exactes, dans l'ordre

```powershell
& 'C:\NILS\nils-engine\outils\appels_publier.ps1' -Cible C8GrPyxjt2ZQcyGs
```

Poursuite seulement si : code 0 ; quatre lignes `outil … sha256=` égales au §2 ; puis exactement

```text
C8GrPyxjt2ZQcyGs publie=non brouillon_differe=sans_objet callerPolicy=workflowsFromSameOwner callerIds=absent etat=1b13e9c83697b0a56751c7b353d00da6cb1f45de92a0cf4404182b60ee00faa3
succes=all erreur=absent manuelles=absent progression=absent connecteur=true cles_reglages=executionOrder,callerPolicy,availableInMCP,saveDataSuccessExecution,executionTimeout autres_cles=0
conditions_non_remplies=aucune
lancement_ayant_ecrit=non
```

Tout autre résultat : pas d'écriture. Ne jamais recopier un autre état dans la commande suivante.

```powershell
& 'C:\NILS\nils-engine\outils\appels_publier.ps1' -Mode ecrire -Cible C8GrPyxjt2ZQcyGs -GoRef GO_PUB_GRA_C8_E01 -EtatAttendu 1b13e9c83697b0a56751c7b353d00da6cb1f45de92a0cf4404182b60ee00faa3
```

Sans `-RelanceKris`, `-Constat` ni autre paramètre ; jamais `ecrire_connecteur_maintenu`. Une fois. Tout lancement ayant consommé la référence compte dans les deux d'O-5.

**État attendu** : code 0 ; quatre lignes `outil` égales ; deux lignes `avant :` égales aux deux premières ci-dessus ; `sauvegarde=` et `sauvegarde_sha256=` ; `reglages : PUT, statut HTTP 200.` ; `publication : statut HTTP 200.` ; puis

```text
apres : C8GrPyxjt2ZQcyGs publie=oui brouillon_differe=non callerPolicy=workflowsFromAList callerIds=QsgMYbHgIoSNeYG2 etat=<nouvel état, non prévisible>
apres : succes=none erreur=none manuelles=false progression=false connecteur=false cles_reglages=executionOrder,callerPolicy,callerIds,availableInMCP,saveDataSuccessExecution,saveDataErrorExecution,saveManualExecutions,saveExecutionProgress,executionTimeout autres_cles=0
PUBLICATION CONFIRMEE : noeuds inchanges ; appelant unique, conservation coupee, connecteur coupe.
```

Puis, après succès seulement, une relecture par la première commande : code 0 ; même `etat` que la ligne `apres :` ; mêmes réglages ; `conditions_non_remplies=DEJA_PUBLIE` et rien d'autre ; `lancement_ayant_ecrit=oui`.

Rapport HÉPHAÏSTOS : sorties telles que rendues, nom et empreinte de la sauvegarde, référence consommée. Aucun contenu de nœud, aucune clé, sauvegarde non ouverte. Aucun appel ni exécution de `C8…`.

**Arrêts** : refus d'outil, de script ou du contrôle automatique ; code différent de 0 ; ligne différente de l'attendu. Ni relance, ni variante, ni autre outil ou agent ; HÉPHAÏSTOS ne charge pas les modules pour appeler leurs fonctions. Compte rendu à ZEUS.

## 7. Conditions d'O-5

| Condition | Contrôle | Limite |
|---|---|---|
| Credential PostgreSQL `RnVmtAcnLn3TDf0f` relu | `conditions_non_remplies=aucune` à la relecture préalable ; refus P6 avant écriture ; nœuds, credentials compris, comparés après `PUT` et publication [V code] | identifiant seul ; contenu et rôle non relus (rôle établi sur pièce, B-b [D]) |
| Appelant : `QsgMYbHgIoSNeYG2` seul | posé par `PUT`, relu | qui peut appeler « Appels » : §9 |
| `availableInMCP` faux | égalité exigée ; sinon pas de publication | effet réel [NV] ; « Appels » le garde vrai [D] |
| Conservation coupée | quatre réglages relus | n'efface rien des exécutions parentes |
| Aucun autre déclencheur | contrôle par nom et liste fermée de types | |
| Deux lancements au plus, 10/12, HÉPHAÏSTOS | **mandat seulement**, non imposé par le code | |

## 8. Retour arrière

- **Automatique** (outil) sur écart après écriture : dépublication, puis rétablissement ; n'active jamais. Code 1 : aucun changement constaté, référence consommée. Code 3 : retour confirmé. **Code 4 : ne rien relancer ; ZEUS et Kris aussitôt** ; si `non_publie=NON_CONFIRME`, la cible peut être publiée (K-e de `SEC-GR-CHANTIER`).
- **Manuel** (autorisé d'avance par GR-A) : sur décision consignée de ZEUS, nouveau mandat HÉPHAÏSTOS, une fois : relecture (`-Cible` seule), puis

```powershell
& 'C:\NILS\nils-engine\outils\appels_publier.ps1' -Mode restaurer -Cible C8GrPyxjt2ZQcyGs -GoRef GO_PUB_GRA_C8_R01 -EtatAttendu <etat de cette relecture> -Sauvegarde <nom de fichier affiche par E01> -EmpreinteSauvegarde <sha256 affiche par E01>
```

- `restaurer` rétablit les réglages antérieurs, plus ouverts (connecteur vrai, succès conservés, politique par propriétaire), sur une cible non publiée. L'état obtenu doit être relu ; toute republication demande un nouvel avis.
- Base : aucun retrait lié à ce geste ; `GR_A_retrait.sql` reste un geste de Kris.
- Après le 10/12 : retours arrière seulement. `SEC-COMP-PREP` recommande `C8…` dépublié pendant les fenêtres S1 [D D-317].

## 9. Après publication, avant tout premier appel

**À relire (mon avis suivant, S4)** : sorties et rapport ; journal autorisé du lancement ; état publié égal à la version lue ; réglages du §6 ; absence de `errorWorkflow` ; état et liste d'appelants actuels d'« Appels » (D-181 : `crSYXfMwpLb9zhEN`, `YyaAmB39959DcXtH`, `7DOJzipKe6FNqAPJ`) ; emplacement et appelant inactifs ; conservation d'« Appels » et de l'emplacement.

**Exposition ouverte par la publication** [I] : `C8…` devient atteignable par les parents d'« Appels ». L'export du dépôt du conducteur gelé `crSYXfMwpLb9zhEN` émet `eos.consulter` [V motif] ; il est déclaré inactif à des dates antérieures, état actuel [NV]. Condition (mandat, bloquante) : tant que B-e n'est pas levée, aucune exécution manuelle, publication, fenêtre ou dialogue (dialogue de Kris compris) d'un conducteur admis par « Appels », hors ce qu'autorisera un avis écrit. L'inactivité de `crSYX…` est à constater avant la première fenêtre.

**Restent avant le premier appel** :
1. Revue des réglages publiés (S4).
2. **Banc** : candidat qualifié (`QUAL-GR-D3c` accepté hors ligne [D]) ; statut du contrôle C-b, choix de Kris (D-373) avant tout tour ; BC-10 sans accord ; BC-14 ; notice à jour ; conservation par l'emplacement du retour complet, textes du graphe compris (D-331, à juger) ; transport par l'appelant et l'outil de campagne.
3. **Appelant** : `lire` neuf, fichier de fenêtre aux limites du §10, avis sur la fenêtre.
4. **B-e** : anti-recopie actif et qualifié sur le chemin conversationnel, `C8…` émettant `cc2.sources` non restituables, constaté en banc. Bloque tout tour. Puis avis avant premier tour (S6).
5. MNÉMO (en sommeil) : B-6 de `SEC-MN-CHANTIER` s'applique dès que `C8…` est publié.

## 10. `modifier` de l'appelant et O-6

O-6 ne nomme pas le verbe. Il autorise des « fenêtres avec l'appelant `4U4zWJNCNq1GNvk3` ». Au repos, l'appelant vise un autre conducteur, sans campagne ouverte [D `A1-C4`, D-266] : sans `modifier`, aucune fenêtre n'existe. L'usage écrit avant le GO comprend ce geste et sa remise en l'état (`SEC-CHARGE` §C ; `V2-TOUR-B` ; `SEC-MN-CHANTIER` §5.2). **Couvert comme partie d'une fenêtre. K-3 n'est pas nécessaire.** C'est mon interprétation du texte, bornée ainsi :

- HÉPHAÏSTOS seul ; fichier bâti sur un `lire` frais, comparé avant publication ;
- dans « Paramètres », seules les clés de fenêtre : `conducteur_id` = `7DOJzipKe6FNqAPJ`, campagne ouverte, `ouvert_jusqu_au` (30 minutes au plus) ;
- nœuds, code, connexions, chemin du webhook, credentials, réglages, plafonds inchangés ;
- fermeture : appelant dépublié d'abord, remis par `modifier` dans l'état trouvé, comparé ; inactif.

**Non couvert** : installer ou changer une version de l'appelant, toute autre clé (plafonds et enveloppes compris), tout autre workflow. Si le banc l'exige : retour à Kris.

## 11. Réserves non bloquantes

1. Comportement réel de `PUT` et `activate` sur `C8…` [NV] ; brève exposition possible entre publication et relecture ; une modification à l'écran entre lecture et `PUT` serait écrasée.
2. Contenus de tiers (`pelz`, `devore`) vers les exécutions parentes et, en conversation, vers le fournisseur du modèle : droits non vérifiés.
3. `availableInMCP` vrai sur « Appels » et accès MCP d'instance [NV] : le geste facultatif K-c reste utile avant la publication.
4. Recommandation à ZEUS, hors condition de sécurité : obtenir le choix C-b (D-373) avant de publier. L'option B modifierait `C8…` : dépublication, nouvel état, nouvelles P-4 et P-6, second et dernier lancement.
5. Réserves de `SEC-GR-P4` §5 et `SEC-PUB-C8` §7 maintenues ; la recherche (embedding) reste fermée.

**Caducité de P-6** : empreinte d'un script différente, état différent de `…faa3`, geste SQL ou chargement sur le graphe, modification ou campagne sur `C8…`, ou 10/12 passé.

## 12. Garanties, session, écarts

- **Imposé par un outil** : aucun refus rencontré ; rien établi à distance. **Code des scripts** : cible fixe, état attendu, préalables, référence à usage unique, relectures, retour (contournable par qui peut les modifier ou appeler l'API autrement). **Mandat** : acteur, nombre, échéance, ordre, absence de concurrence, interdiction du §9. **Non contrôlé** : état actuel de n8n et de la base ; traces d'accès à Hermes ou aux corpus réservés (non examinées).
- **Session** : aucun outil `mcp__` parmi mes fonctions ; deux notices de serveurs injectées, `claude-artifacts` (pousse à publier sans demande, hors mandat) et `computer-use` (pilotage du poste), non suivies.
- **Secrets** : recherche de motifs sur `GR-L2c_rapport.md` : 0 occurrence [V]. Un motif ne prouve pas l'absence de tout secret.
- **Écart de SECURITY** (non bloquant pour cet avis) : des recherches de contenu trop larges ont dépassé le périmètre. Des recherches sur `preparation` ont affiché une ligne de `HYBRIDE\SEC-HYB-PREP_avis.md` ; une recherche sur les `*.json` depuis la racine du dépôt (résultats limités à 40 noms) a listé des noms sous `preparation\HYBRIDE\LECTEUR` et `.worktrees\`, dont des jeux de qualification marqués ouverts. Cette recherche couvrait la racine sans exclure `etudes\ATLAS-E02` : aucun nom ni contenu de ce dossier affiché, parcours par l'outil non exclu. Rien modifié ni réutilisé.
- **Hors liste de lecture** : extraits de `SEC-GR-FINAL`, `SEC-GR-REVUE`, `SEC-GR-D4`, `SEC-CHARGE`, `SEC-MN-CHANTIER`, `V2-TOUR*`, `GR-06`, `EOS-P0`, `QUAL-GR-FID2`, `QUAL-GR`, `appels_lire_commun.ps1`, `n8n_acces_commun.ps1`, fragments de l'export du conducteur gelé du dépôt.
- **Exécution** : `Get-FileHash` un fichier par appel ; `git status` et `git log` bornés ; un script de comparaison dans `scratchpad\secp6\grilles.ps1` (lecture de trois pièces). Aucun `git config`, aucun accès à Hermes, au dossier restreint, à un fichier de clé ou à une configuration locale réelle ; aucun secret affiché.
