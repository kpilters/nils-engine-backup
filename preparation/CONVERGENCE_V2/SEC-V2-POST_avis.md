# SEC-V2-POST : contrôle après coup de l'étape 1 et avis sur la reprise

03/12/2026, 07:10 UTC et après. SECURITY, mandat ZEUS, GO 3 ; D-180, D-181 ; `SEC-V2-PUB_avis.md` §5. Branche `main`, tête `190579f`. Aucun accès à n8n ni à une base, rien commité, aucune configuration modifiée. [V] vérifié ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

**Connecteurs** : aucun outil `mcp__` dans mes fonctions. Notices injectées (`claude-artifacts` : publier sans demande ; `computer-use` : contrôler le poste), hors mandat, non suivies.

## 0. Avis

| Objet | Avis |
|---|---|
| Étape 1, écriture sur « Appels » | **CONFORME** à l'autorisation, aucun écart relevé |
| Reprise des étapes 2 à 5 | **BLOQUÉE** tant que Kris ne l'a pas autorisée lui-même (§2) |
| « Appels » élargi, publications non faites | **aucune action** : laisser en l'état (§4) |
| Tours | non autorisés à cette heure (`SEC-V2-PUB_avis.md` §6, condition 1 : étape 3 non faite) |

## 1. Contrôle après coup de l'étape 1

**Empreintes** [V recalculées], égales au rapport : journal `3efd01db…f337212` ; sauvegarde `b65c7db5…d35bfc874`, égale aussi à la ligne `avant_ecriture` du journal. Les sept outils du §5.1 : sept égaux ; `git diff --quiet main -- outils` : code 0.

**Une seule écriture** [V traces locales] : journal de six lignes, dont une seule `avant_ecriture` (07:08:18.464 UTC) et sa conclusion `code_0` (07:08:19.229), référence `GO_APPELS_D162_E01`, sans refus ; une sauvegarde, de genre `ecriture`, aucune de restauration ; un marqueur `GO_APPELS_D162_E01.consomme` (07:08:18.480, entre les deux lignes). Le journal ne compte pas les requêtes : `PUT` unique en HTTP 200 et `republication=non` restent [D console].

**Seule la liste a changé** [V recalcul hors ligne]. Après contrôle des empreintes, j'ai chargé les fonctions des modules de l'outil, sans contexte réseau ni clé :

| Calcul à partir de la sauvegarde | Résultat | Égal à |
|---|---|---|
| état de la sauvegarde | `1c7130ff…ca11cef7` | `-EtatAttendu`, journal, et copie lue à 01:05 UTC (fichier `b84cd50c…`, égal au journal) |
| corps du `PUT` reconstruit avec la liste attendue | `9d73b771…1f8c3bbd` | `corps_sha256` du journal |
| état avec le seul `callerIds` remplacé | `3827ed9e…ef93beb` | `etat_apres` du journal et console |

La troisième égalité couvre nom, nœuds, connexions, réglages, `active`, `isArchived`, `versionId` et `activeVersionId`. La liste est donc `crSYXfMwpLb9zhEN`, `YyaAmB39959DcXtH`, `7DOJzipKe6FNqAPJ`.

**Activation** : [V] « Appels » était publié avant ; l'état relu par l'outil porte la même publication et la même version. Aucune activation non voulue sur « Appels ». Autres workflows : tous inactifs au `lister` d'avant l'étape [D], non relus ensuite.

**Marqueur de référence** : présent et consommé. Aucun nouveau lancement de l'outil « Appels » sans Kris (§5.4).

**Secrets** [V lecture de la sauvegarde et du journal] : aucune clé, jeton, mot de passe ou hôte aperçu. La sauvegarde contient la définition complète (code, identifiants internes) : elle reste hors dépôt.

**Limite** : tout part de la relecture faite par l'outil. L'état de l'instance à cette heure est [NV].

## 2. Reprise des étapes 2 à 5

Le refus du contrôle automatique ne se contourne pas. Mon §5.2 le prévoit : arrêt, aucune relance. Ni un GO de ZEUS seul, ni le présent avis ne suffisent. L'autorisation doit être un message de Kris lui-même ; un message d'agent qui la résume ne la remplace pas. Elle ne garantit pas que le contrôle acceptera [NV] : **nouveau refus : arrêt et retour à Kris**.

### 2.1 Références [V marqueurs, 07:10 UTC]

Le dossier des marqueurs ne contient que `GO_APPELS_D162_E01.consomme`. `GO_PUB_R1_E01`, `GO_PUB_R2_E01`, `GO_PUB_R1_R01` et `GO_PUB_R2_R01` sont **non consommées** ; aucun marqueur de publication ni de relance ; aucune ligne `appels_publier` au journal, alors que l'outil journalise aussi ses lectures [V code] ; aucune sauvegarde de publication. Elles restent utilisables : il n'y a eu ni refus de l'outil ni écriture, donc ni nouvelle référence ni `-RelanceKris`.

### 2.2 Ce que l'autorisation de Kris doit nommer

Le fait (commande de **lecture** des fiches refusée, motif « Destructive or Unwanted Actions ») ; l'agent (HÉPHAÏSTOS seul) ; l'instance de recette ; l'outil `C:\NILS\nils-engine\outils\appels_publier.ps1` ; les effets (publication de `ahNoCB9QJL9cEMRG` avec écriture préalable de ses réglages, publication de `sTxAGrW9Zt5mpnQn`) ; les quatre commandes, inchangées :

```powershell
$p = 'C:\NILS\nils-engine\outils\appels_publier.ps1'
& $p -Cible ahNoCB9QJL9cEMRG
& $p -Mode ecrire -Cible ahNoCB9QJL9cEMRG -GoRef GO_PUB_R1_E01 -EtatAttendu 51ae53dce62b23bea566707511b1a77e1849f8d1e7a200753dabc340b87a3667
& $p -Cible sTxAGrW9Zt5mpnQn
& $p -Mode ecrire -Cible sTxAGrW9Zt5mpnQn -GoRef GO_PUB_R2_E01 -EtatAttendu abf49d359581b054d6954c81fec9599ff21ccbd3b77865c0461f145fedcf9aeb
```

Et le retour du §5.3, une fois par cible, au moindre écart après un code 0 : lecture de la cible, puis

```powershell
& $p -Mode restaurer -Cible <id> -GoRef <GO_PUB_R1_R01 ou GO_PUB_R2_R01> -EtatAttendu <état relevé> -Sauvegarde <nom rendu à l'écriture> -EmpreinteSauvegarde <sha rendu à l'écriture>
```

Formulation proposée (à Kris de l'écrire, de la modifier ou de la refuser) : « Le contrôle automatique a refusé la lecture des fiches. J'autorise HÉPHAÏSTOS à lancer, en recette, `outils\appels_publier.ps1` pour lire puis publier `ahNoCB9QJL9cEMRG` (`GO_PUB_R1_E01`) et `sTxAGrW9Zt5mpnQn` (`GO_PUB_R2_E01`), et au besoin à les restaurer (`GO_PUB_R1_R01`, `GO_PUB_R2_R01`), dans les conditions de SEC-V2-PUB §4 et §5 et de SEC-V2-POST. Tout nouveau refus arrête la séquence. »

### 2.3 Validité de mon §5

Valable pour les **étapes 2 à 5**, avec ces adaptations :

- étape 1 retirée, jamais rejouée ;
- §5.1 refait au moment de la reprise (verdict QUALYS acquis ; nouveau GO écrit de ZEUS citant l'autorisation de Kris ; empreintes ; aucun `campagne.ps1` ; `lister` : tous inactifs) ;
- états attendus inchangés : ils datent de 01:05 UTC, les lectures 2 et 4 les contrôlent ; tout écart arrête ;
- arrêt supplémentaire de D-180 : `binaryMode` dans `cles_reglages` à la lecture des fiches ;
- condition du §3.3 (R2) satisfaite par D-177 et D-178 ;
- §4, §5.3 et §5.4 inchangés.

## 3. Risque propre à la reprise

Le contrôle automatique peut aussi refuser **après une écriture**, y compris une restauration du §5.3. Une cible resterait alors publiée alors que le retour est voulu. L'autorisation d'avance ne l'exclut pas [NV]. Conduite : arrêt, Kris prévenu aussitôt avec la cible, son dernier état connu et le chemin de la sauvegarde ; il décide. Kris doit être joignable pendant la séquence. Risque non bloquant s'il l'est.

## 4. État actuel d'« Appels »

**Laisser ainsi.** Écriture couverte et confirmée ; seule la liste est élargie, à deux workflows de notre périmètre, vus inactifs avant l'étape [D]. Fiches et mémoire non touchées, non publiées au dernier constat (D-167) ; un appel vers elles serait alors refusé par n8n (D-129) [I]. Restaurer serait une écriture de plus, avec un nouveau lancement et une nouvelle référence réservés à Kris, sans gain utile si la reprise suit.

Si Kris renonce à R1 et R2, ou diffère longuement : le retour à la liste d'origine est sa décision, sans urgence relevée. D'ici là : aucun tour, aucune publication du candidat, de l'appelant ou de l'emplacement.

## 5. Réserves et nature des garanties

**Bloquantes** : reprise sans autorisation de Kris ; sans nouveau GO écrit de ZEUS ; sans §5.1 refait ; tours.

**Non bloquantes** : état de l'instance non relu après l'outil ; `availableInMCP` d'« Appels » à `true`, inchangé (accepté, D-178) ; `crSYXfMwpLb9zhEN` toujours admis, état [NV] ; risque du §3 ; réserves non bloquantes de `SEC-V2-PUB_avis.md` §7.

| Nature | Contenu |
|---|---|
| Imposé par un outil | refus du contrôle automatique (constaté une fois, règle non connue) ; dans nos scripts : cibles, état attendu, référence à usage unique |
| Règle de mandat | arrêt après refus, attente de Kris, HÉPHAÏSTOS seul, ordre, absence de tour |
| Non vérifiable ici | console de l'étape 1 (reprise du rapport) ; nombre réel de requêtes ; comportement futur du contrôle ; marqueurs et journal modifiables par le même compte Windows |

**Couverture** : traces limitées au journal, à la sauvegarde, à la copie de 01:05 d'« Appels » et aux marqueurs. Aucune recherche d'accès aux corpus réservés ou à Hermes. Aucun refus d'outil rencontré. Un avis BLOQUÉ est un veto de gouvernance ; seul Kris l'arbitre.
