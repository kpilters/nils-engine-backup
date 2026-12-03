# SEC-GR-S4 : publication de `C8…` relue, fenêtre du banc sans modèle, B-e, sort de la restriction D-376

04/12/2026. SECURITY, mandat ZEUS (GR-S4, M4 de `GR-ESSAIS_suite` §4). Local : aucun accès à n8n, à une base ou au réseau ; aucun commit.
[V] vérifié ici ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 1. Avis

| Objet | Avis |
|---|---|
| Publication de `C8GrPyxjt2ZQcyGs` (relecture `SEC-GR-P6` §9) | **CONFORME** sur les traces locales (§3) |
| Fenêtre du **seul banc** : charger, publier, exécuter, dépublier, remettre (avis écrit au titre de D-376) | **AUTORISÉE SOUS CONDITIONS SUSPENSIVES S-1 à S-3. En l'état au 04/12 : BLOQUÉE** (aucune n'est remplie) |
| Faits 1 et 5 | **admis** pour ce banc synthétique, aux conditions du §5 |
| BC-10 | publié non exécuté ; **aucun accord de SECURITY** à son exécution |
| Ajout des noms de campagne dans la table de l'appelant | **pas une clé de fenêtre au sens d'O-6** : accord de Kris (S-2) |
| Q1 | **je n'exige pas la suite entière verte** ; O-1 non déclenché par SECURITY (§7) |
| Levée de B-e | **non prononcée** ; conditions au §8, avis conditionnel sur K-A |
| Tour de conversation, essai, dialogue de Kris, S1, production, écriture en base | **non autorisés** |

Validité : jusqu'au 10/12/2026 inclus, sous GO GR-A. Rien ici ne dépasse ce GO. S-1 à S-3 remplies telles qu'écrites et consignées par ZEUS, la fenêtre est autorisée sans nouvel avis. Tout autre contenu (gelé publié, texte différent de Kris, autre voie) demande un nouvel avis.

## 2. Conditions suspensives

| N° | Condition | Qui | Preuve attendue |
|---|---|---|---|
| **S-1** | Inactivité du conducteur gelé `crSYXfMwpLb9zhEN` (`SEC-GR-P6` §9) | **Kris**, lecture à l'écran | une ligne datée : publié ou non ; déclencheur propre (webhook, discussion, planification) ou non ; si lisible, conservation. Non publié : S-1 remplie. **Publié : arrêt, ZEUS puis Kris** |
| **S-2** | Ajout de `CAMP-GRA-BANC-E01` à la table campagne vers enveloppe de l'appelant (§6) | **Kris** | phrase écrite (texte proposé au §6) |
| **S-3** | Coût, condition C2 de `QUAL-GR-Q3` : **non remplie** (P = 0,36 pour un seuil de 0,122) | **ZEUS**, décision écrite avant le banc (§9) | décision consignée ; tout dépassement de 0,40 ou de 0,50 revient à Kris |

**S-1 est urgente hors banc** : l'exposition existe depuis la publication [I]. L'export du dépôt du gelé émet `eos.consulter` [V `SEC-GR-P6` §9] et il reste admis par « Appels ». S'il est publié, il peut atteindre `C8…` sans le contrôle anti-recopie, et il pourrait servir la production [I], ce que GR-A n'autorise pas. Aucun outil ne le lit ; son absence de `lister` ne prouve rien.

Préalables ordinaires, bloquants le jour de la fenêtre : inscription du présent avis et GO de ZEUS nommant **HÉPHAÏSTOS seul** (QUALYS en lecture) et reprenant le §10 ; relecture du §10.1 conforme.

## 3. Publication relue

| Point (`SEC-GR-P6` §9) | Constat |
|---|---|
| Sorties et rapport contre §6 | conformes ligne à ligne [V sur `GR-PUB-C8-E01_rapport`] |
| Journal `appels_journal.jsonl` | une écriture `GO_PUB_GRA_C8_E01` : `avant_ecriture` puis `code_0`, `etat_avant` `1b13e9c8…faa3`, `etat_apres` `d7c01f4a…8499`, `relance_kris` nul ; marqueur `.consomme` présent ; lectures ensuite à `d7c01f4a…` ; aucune ligne datée du 04/12 UTC ou après [V] |
| Sauvegarde | empreinte **recalculée** : `BA5770FC55B9230760D991B81CAFB4DD6E6F9C7C99545422780513318C9B2CC7`, égale au journal et au rapport [V] ; fichier non ouvert |
| État publié égal à la version lue | `etat_avant` égal à l'état de P-4 [V] ; nœuds inchangés : constat de l'outil [D] |
| Réglages ; `errorWorkflow` | conformes à la relecture ; liste des clés sans `errorWorkflow`, `autres_cles=0` [V sur sortie rapportée] |
| « Appels » : état et appelants | `3827ed9e…3beb`, appelants `crSYX…`, `YyaA…`, `7DOJ…` (`GR-ETAT`, journal) [V] |
| Conservation d'« Appels » | **établie par chaîne d'empreintes**, sans lecture à l'écran : l'état actuel égale celui d'après D-181, qui ne diffère de la copie `b84cd50c…` que par `callerIds` [V `SEC-V2-POST` §1] ; conservation coupée dans cette copie [D `NOTICE_D3` §4.1, fait 5]. Copie non rouverte ici. `availableInMCP` vrai [D] |
| Emplacement, appelant, `YyaA…` | inactifs à la lecture de `GR-ETAT` [D] |
| Écritures n8n depuis la publication | journal `n8n_acces` : après 23:16Z le 03/12, `lister` et trois `lire` seulement ; aucune écriture depuis la fin du tour B vers 09 h UTC le 03/12 [V recherches]. Ne couvre ni l'écran ni un autre moyen |
| Gelé | **non couvert** (S-1) |

## 4. Empreintes (SHA-256), un fichier par commande [V]

| Fichier | SHA-256 |
|---|---|
| `outils\n8n_acces.ps1` | `EA5A8B9BD2169CC7C2E39B62C8D760A51E1C47EC357E5D8CB10F16097F5F1714` |
| `outils\n8n_acces_commun.ps1` | `D86CA5B67DAF7095DBC0C9E5563B3B94ADA556358BEAB2B5E78FA81BE2AD6F78` |
| `outils\campagne.ps1` | `653955307632B0C3E453A238410F57400025A971E873169D26CC0C35C80617FB` |
| `outils\campagne_commun.ps1` | `69261BD1E6366AED930E12C581D6C7C83E750273AB2CB49A42B7830F05E6318B` |
| `outils\appels_lire.ps1` | `3DA1C62513F43CD02D0412D0E633599AB71A87109C2529489B36278F7DC87AEF` |
| `outils\appels_lire_commun.ps1` | `FAF31311EFEC8432E5F289CFF115B03D3C851F3BD1747FD58229BBFC7CEE1E5D` |
| `outils\appels_publier.ps1` | `FAEA36FCAEBB1E0905D8935657341EA010491402E3D2C507BEBB6261AD8028A6` |
| `outils\appels_publier_commun.ps1` | `1047785405C869572C2944A425A464478C9F812DF78920572E04278C4BC7D550` |
| `preparation\GRAPHRAG\D3\candidat_banc_emplacement_modifier.json` | `C57441B6229279D074BC23DC75A0249064F65095BA87EBE8E3E50F838B9C1B98` |
| `preparation\GRAPHRAG\D3\cas_banc.json` | `0CDD0E38BBD630A4DDB72CE7A6B4EE0B34BEA58AA93A8AFFCA7C502F456C64FE` |
| `preparation\GRAPHRAG\D3\releve_banc.js` | `EED721D303E2A63B6DAFC24BEE1CD6B580CC2507D90FA5F99D50B81F5F911CB9` |
| `preparation\GRAPHRAG\D3\NOTICE_D3.md` | `49FD0743FB80982FF7E3841DBB170A3309100CF15B5A636BE70E1BD8413CA97C` |
| `engine\conducteur\V04_2R_RC\candidat\emplacement_7DOJzipKe6FNqAPJ_modifier.json` | `477A9FAE98A051829DE886B3885F5AEB8A5380A80917A277D75B9C7877921D8D` |
| `preparation\K2\campagnes\workflow_appelant_campagne.json` | `132EA86652C3B80F31D66C76FD55E7760AE3C9A2C4CB1AE022EC95FE186E768D` |
| `preparation\K2\n8n_acces\CODES_ADMIS_E15.txt` | `7BF91F510BE31B993EB6C19838F576F6D4C627FF18E6E5F4F1DF1BEAF3BFC949` |
| `preparation\GRAPHRAG\GR-ESSAIS_suite.md` | `AF4A05C9886B1768F770EEB225BDE36D8FA2A39BCAC33614C1178FABF59BE14F` |
| `preparation\GRAPHRAG\SEC-GR-P6_avis.md` | `66A32E72A64028423EE0DC9C3332C9FCE6BC3C46C441ED328F518314651D363A` |
| `preparation\GRAPHRAG\GR-PUB-C8-E01_rapport.md` | `4ADE4FE3757AA5562B5423D859E41EEAC34CEEB9F6FC80C2E9364F1955784A04` |
| `preparation\GRAPHRAG\GR-ETAT_rapport.md` | `AE207772967548C70AD9CA7832FBC11276783B9B6E82FA8AA84F19A088F9940E` |
| `preparation\GRAPHRAG\QUAL-GR-D3c.md` | `6A9AE3D5140665FF4C37112D835EAEE8CACDF6604C9B6F17350A988B7591B1FB` |
| `preparation\GRAPHRAG\QUAL-GR-Q3.md` | `233D874CF7886655324D88F44193F714E3862991E3E4C99E8214D2010DE85BC8` |
| `preparation\GRAPHRAG\QUAL-GR-Q1V.md` | `9C5D83B1C24F0C54B825A9B5DA9A5F3B50A9D80E16F909AD1690044DE12D45FD` |

Fichier de campagne du banc, hors dépôt, réservé QUALYS, **non ouvert ni recalculé ici** : `C:\NILS\campagnes\_qualys\GR-Q\Q3\CAMP-GRA-BANC-E01.json`, `2DF3F6E3BE5B7B822040CB9DE178CEE58F33AD2E5AF59EBE8981AC2355D54834` [D].
`git status` borné (`outils`, `V04_2R_RC`, `preparation\K2`, `GRAPHRAG\D3` et `C8`) : `outils` sans modification ; non suivis : `D3\` et `controle_admission_e15.js` [V].

## 5. Banc : appréciation

- **Candidat** [V lecture] : cinq nœuds, aucun modèle, aucun credential, aucun HTTP ni webhook ; une seule cible, « Appels » ; membre `banc-gr-q` dans les treize enveloppes, BC-10 absent et refusé sans appel ; réglages : appelant `4U4zWJNCNq1GNvk3` seul, `availableInMCP` faux, 150 s. Motifs de secret et suites de 64 hexadécimaux : 0 occurrence [V ; un motif ne prouve pas l'absence]. `D3\` n'est pas suivi : l'identité tient à l'empreinte ; commit recommandé (non bloquant).
- **Fait 1** : l'appelant ne vise l'emplacement que pendant la fenêtre. **Admis** : `modifier` borné (§10), remise dans l'état trouvé.
- **Fait 5** : l'emplacement conserve ses exécutions, CC-2 complet et textes du graphe compris, dont des contenus d'origine tierce (`pelz`, `devore` [D]) aux droits non vérifiés. **Admis** : recette, membre synthétique, aucune donnée personnelle rencontrée, conservation imposée par la règle de Kris (D-113) et par l'outil. Conditions : aucune opération `execution` (ouverture) sur l'emplacement ; `executions` (liste) seule ; aucun texte au dépôt. **La conservation survit à la fenêtre, à la remise en état et au 10/12** ; l'outil ne purge pas ; à rouvrir avant tout utilisateur réel. L'appelant conserve aussi les siennes : identifiants de cas et relevé seulement.
- **Relevé** : accepté comme seule sortie. Limites à publier avec le verdict (`QUAL-GR-D3c` §4 et §5, `NOTICE_D3` §3.2) : `banc-gr-Q` hors clé « membre » donne `banc` ; `valeurs_hors_forme` ne signale pas un `id` porteur d'un jeton (l'`id` sort `non_conforme`) ; suite hors conteneur de moins de 8 mots non détectée ; clés imbriquées de `resultat` et clés de `explications` non observées ; faux positifs dans le sens prudent ; appariement, transport réel, forme de l'erreur n8n : [NV].
- **BC-10** : refus d'un membre non `banc-` établi hors ligne sur le code [D `QUAL-GR-Q3` §5] ; **absence de lecture non établie** ; non constaté en ligne. Un membre non `banc-` dans nos essais reste un arrêt (`SEC-GR-CHANTIER` §4.9).
- **BC-14** : classes conforme, non établi, non conforme du fichier figé de QUALYS [D] ; ni rejeu ni remplacement. Sans K-A consignée, seul « conforme » compte pour B-e. Je recommande de consigner K-A **avant** la fenêtre, pour qu'aucun critère ne soit arrêté après lecture d'un résultat.

## 6. Noms de campagne dans la table de l'appelant

**Ce n'est pas une clé de fenêtre.** `SEC-GR-P6` §10 en nomme trois (`conducteur_id`, campagne ouverte, `ouvert_jusqu_au`) et exclut « toute autre clé (plafonds et enveloppes compris) ». `campagne_enveloppe` est une quatrième clé ; elle décide quel plafond s'applique à une campagne. La retirer à la fermeture ne change pas sa nature. L'outil, lui, admettrait l'ajout d'un nom vers une enveloppe existante [V code E18] : **la limite est de mandat, pas technique.** Comme prévu au §10 : retour à Kris.

Texte proposé (à Kris de l'écrire, le modifier ou le refuser) : « J'autorise HÉPHAÏSTOS, en recette, jusqu'au 10/12/2026 inclus et pendant les seules fenêtres couvertes par un avis SECURITY, à ajouter dans la table campagne vers enveloppe de l'appelant `4U4zWJNCNq1GNvk3` les noms `CAMP-GRA-BANC-E01` et `CAMP-GRA-CONV-E01`, vers `ENV-QUALYS`, et à les retirer à la fermeture. Aucun plafond, aucune enveloppe ni aucune autre clé ne change. »

La phrase couvre les deux noms pour ne vous solliciter qu'une fois ; la fenêtre du banc n'ajoute que le premier, et la conversation attend S6.
Autre voie, non autorisée par cet avis : rejouer le banc sous un nom déjà présent dans la table. Elle change des fichiers figés par QUALYS et mêle les registres ; si Kris la préfère, nouvel avis.

## 7. Q1

`GR-06` §6 définit Q1 par des fixtures fictives sur le module inchangé [V]. `run_tests_recopie.js` n'est pas Q1. **Je n'exige pas la suite entière verte** : Q1 est jugé vert par QUALYS (25 sur 26 face à l'attendu figé, écart QF-05 publié, remplacement QF-05R décidé en D-272 et conforme) ; la cause de l'échec de la suite est établie sur copie (36 sur 36 sans les deux lignes d'admission) ; le contrôle complémentaire est qualifié [D `QUAL-GR-Q1V` ; non rejoué par moi]. Conditions : la suite reste publiée **35 sur 36, jamais « verte »** ; QF-05 reste publié ; tout autre échec rouvre Q1. Recommandation non bloquante : committer `controle_admission_e15.js` avant S6.

## 8. B-e

### 8.1 Conditions de levée (avis écrit de SECURITY, sur verdict écrit de QUALYS, consigné par ZEUS)

| N° | Condition |
|---|---|
| L-1 | Q1 vert, suite publiée 35 sur 36 (§7) |
| L-2 | BC-01 à BC-14 conformes ; ou, **seulement si K-A est consignée**, aux termes de K-A |
| L-3 | `C8…` constaté en banc : pour tout cas rendant un contenu, `sources` non vide, `restitution_autorisee` booléen faux, `publique` booléen faux |
| L-4 | `membre` à `banc` ou `absent` sur tous les relevés ; identifiants du graphe en codes courts ; aucun texte dans les sorties |
| L-5 | `477a9fae…` rechargé après le banc et relu : inactif, 53 nœuds sans différence, connexions et réglages égaux ; ni publié ni exécuté avant S6 |
| L-6 | Fenêtre fermée sans écart non soldé ; `lister` : tous inactifs ; appelant dans l'état trouvé |
| L-7 | `C8…` toujours à `d7c01f4a…8499`, « Appels » à `3827ed9e…3beb` ; aucun geste SQL ni chargement sur le graphe depuis `GR-L2c` |
| L-8 | S-1 toujours vraie |

### 8.2 Avis conditionnel sur K-A (arbitrage de Kris **ouvert**)

- **K-A admise au mot près** (`GR-ESSAIS_suite` §5) : SECURITY ne s'y oppose pas pour la recette synthétique et lèvera B-e si L-1 à L-8 sont remplies. Contrepartie publiée : refus d'un membre non `banc-` non constaté en ligne ; panne éventuellement non prouvée. BC-10 est à rouvrir avant tout membre réel. « Non établi » n'admet BC-14 qu'avec statut erreur ou indisponible **sans aucun contenu**.
- **K-A modifiée** : nouvel examen.
- **K-A refusée ou sans réponse** : B-e exige BC-01 à BC-14 conformes, impossible avec le candidat actuel : B-e non levée, aucun tour.

**Portée de la future levée** : le seul chemin conversationnel par l'emplacement chargé de `477a9fae…`, membre `banc-`, recette. Les conducteurs sans le contrôle (`crSYX…`, `YyaA…`) **ne sont pas libérés** : B-e porte sur le chemin qui a le contrôle.

### 8.3 Ce que S6 exigera avant le premier tour

L-1 à L-8 ; relecture datée du jour (états, appelants, emplacement) ; examen des identifiants publiés dans `traces.recopie.codes` (forme courte, non dérivée d'un titre) ; contenus de tiers envoyés au fournisseur du modèle et conservés dans les exécutions ; campagne v1 `EBBE07AC…2B3C` [D] et sa règle GC-03 inchangées ; candidat prouvé par la relecture de l'emplacement, le libellé de version ne le distinguant pas de sa base ; mandat d'extraction et de mesure indépendante des 8 mots après chaque tour (précédent `SEC-CHARGE` §D) et conditions de lecture par Kris ; coût démontré tenable (§9) ; S-2 pour le nom de conversation ; messages figés, aucun dialogue libre ; MNÉMO : B-6 de `SEC-MN-CHANTIER` applicable.

## 9. Coût (C1 à C3 de `QUAL-GR-Q3`)

**Fait nouveau** [V] : le fichier du tour B du 03/12 (`CAMP-QR-02\20261203-095521\tours\R1\V2RC-B_T01.json`, champs de coût seuls lus) porte le tarif de référence entrée 2, sortie 10 USD par million, bornes 40 000 et 4 000, cumul `ENV-QUALYS` 5,936486. D'où **P = 3 × (40 000 × 2 + 4 000 × 10) / 10⁶ = 0,36 USD**. Tarif en service aujourd'hui : [NV].

| Condition | Statut et conduite |
|---|---|
| **C1** : banc cas par cas, arrêt au premier tour en erreur côté appelant | **reprise, bloquante**. Pire coût du banc : P = 0,36, sous 0,40 |
| **C2** : tarif lu, P au plus 0,122 | **non remplie** (S-3). Rien n'est ajusté en séance ; bornes et tarif ne se modifient pas |
| **C3** : cumul relevé avant et après chaque lancement | **reprise, bloquante** : base 5,936486 [D], confirmée par la réponse de BC-01 ; arrêt si cumul moins base atteint 0,40. La condition « reste au moins 3P + 0,033 avant S-A » **ne peut pas être remplie** à ce tarif (1,113) |

- **Pour ZEUS (S-3)** : je ne m'oppose pas au banc sous C1 strict, son pire cas restant sous 0,40. Une seule erreur absorbe alors 0,36 (coût estimé, sans appel de modèle) et ne laisse pas la place de l'essai sous l'arrêt.
- **Pour S6** [I, `campagne.ps1` l. 183 ; à recalculer par QUALYS] : le frein de fichier de la conversation (0,25 [D]) étant inférieur à P, la première erreur arrête S-A. Banc sans erreur, le pire de S-A serait d'environ 0,36 à 0,43 : l'arrêt de 0,40 peut être franchi par un coût estimé, sous 0,50. Tout dépassement accepté d'avance de 0,40 ou de 0,50, et toute enveloppe relevée, reviennent à Kris.
- 0,40 et 0,50 sont **des règles de mandat** ; le seul verrou technique est le plafond d'enveloppe (15 USD) et le frein par lancement.

## 10. Mandat de fenêtre du banc (HÉPHAÏSTOS seul ; un programme par commande)

`A` = `& 'C:\NILS\nils-engine\outils\n8n_acces.ps1' -Agent HEPHAISTOS -Operation`. `F` = le fichier de campagne du §4. `B` et `R` = les chemins complets du candidat de banc et du fichier `477a9fae…`. Sorties de `lire` redirigées sans affichage vers des fichiers neufs hors dépôt (forme de la notice `n8n_acces`) ; comparaisons par scripts neufs hors dépôt, Node épinglé ou PowerShell. GO : `GO_CAMP_GRA_BANC_E01`. HÉPHAÏSTOS calcule l'empreinte de `F` et le passe à l'outil ; il n'ouvre rien d'autre sous `_qualys` ; ZEUS l'écrit dans le mandat.

### 10.1 Avant (le jour même)

1. Empreintes du §4 (outils, `B`, `R`, `F`, référence de l'appelant, codes E15), une par commande, égales.
2. Aucun processus `campagne.ps1` ni `dialoguer.ps1` ; aucune autre mission n8n ni modification à l'écran.
3. `& 'C:\NILS\nils-engine\outils\appels_publier.ps1' -Cible C8GrPyxjt2ZQcyGs` : code 0, publié, `etat=d7c01f4adc0994be70563d36bc495b86b63470581f509cbb5754e2be85258499`, `DEJA_PUBLIE` seul. Jamais `-Mode`.
4. `& 'C:\NILS\nils-engine\outils\appels_lire.ps1'` (une fois) : code 0, « Appels » `etat=3827ed9e58011ef8b1d6d3d4c41a34b2b5b7acfdeba715b5a98913ef5df93beb`, mêmes trois appelants. Copies non ouvertes.
5. `A lister` : tous inactifs.
6. `A lire -Id 7DOJzipKe6FNqAPJ` : inactif, `versionId` `f77671b6-8068-4d83-965d-992644bb2a3f`, 0 nœud différent de `R`, connexions et réglages égaux. `A executions -Id 7DOJzipKe6FNqAPJ` : nombre N0 noté.
7. `A lire -Id 4U4zWJNCNq1GNvk3` : inactif, `versionId` `de18435f-6735-4ba9-af78-b87b47f966b4`, cible `tldnCqO3wxXzB1Nx`, aucune campagne ouverte, échéance nulle. C'est l'**état trouvé**.
8. `& 'C:\NILS\nils-engine\outils\campagne.ps1' -Campagne F -GoRef GO_CAMP_GRA_BANC_E01 -SimulationSeule` : code 0, 13 tours.

### 10.2 Ouverture

1. `A modifier -Id 7DOJzipKe6FNqAPJ -Fichier B` (sans `-Suffixe`) ; `A lire` : inactif, nœuds, connexions et neuf réglages égaux à `B`.
2. `A publier -Id 7DOJzipKe6FNqAPJ` ; `A lire` : actif, version active égale à la version relue, contenu inchangé.
3. `A depublier -Id 4U4zWJNCNq1GNvk3` (précédent des fenêtres) ; fichier de fenêtre bâti sur le `lire` du 10.1-7 ; `A modifier -Id 4U4zWJNCNq1GNvk3 -Fichier <fenêtre>`. Dans « Paramètres » seulement : `conducteur_id` = `7DOJzipKe6FNqAPJ` ; `campagnes_ouvertes` = `CAMP-GRA-BANC-E01` seule ; `ouvert_jusqu_au` avec décalage, 30 minutes au plus ; entrée de table autorisée par S-2. Plafonds, bornes, tarif, nœuds, code, connexions, webhook, credentials, réglages inchangés. `A lire`, comparaison conforme, puis `A publier -Id 4U4zWJNCNq1GNvk3`.

### 10.3 Tours

Treize cas au plus, BC-01 à BC-09 puis BC-11 à BC-14, **un par lancement, chacun une fois** :
`& 'C:\NILS\nils-engine\outils\campagne.ps1' -Campagne F -Scenarios BC-01 -GoRef GO_CAMP_GRA_BANC_E01` (puis chaque identifiant).

Après chaque lancement, lire `synthese.json` et le fichier de tour : code 0, un tour joué et `ok`, aucun arrêt ni erreur, coût 0, `appel_emis` vrai, `refus` du banc nul, `membre` à `banc` ou `absent`, cumul relevé. Un refus rendu par `C8…` dans le relevé (BC-09, BC-11, panne de BC-14) n'est pas une erreur d'outil. Après BC-01 en outre : tarif utilisé égal à 2 et 10 (sinon arrêt, ZEUS) ; une seule exécution nouvelle de l'emplacement. Le verdict des cas revient à QUALYS.

### 10.4 Arrêts

Refus d'un outil ou du contrôle automatique ; code différent de 0 ; premier tour en erreur (C1) ; relecture différente ; version ou drapeaux inattendus ; `membre` à `autre` ; texte du graphe dans une réponse ou un rapport ; exécution ou appelant inattendu ; coût (C3) ; échéance. Aucun cas rejoué. Une seconde fenêtre, mêmes conditions, seulement pour des cas jamais lancés et si la première s'est fermée sans écart.

### 10.5 Retour (toujours, dans cet ordre)

1. `A depublier -Id 4U4zWJNCNq1GNvk3` **d'abord**, puis `A depublier -Id 7DOJzipKe6FNqAPJ`.
2. `A modifier -Id 4U4zWJNCNq1GNvk3 -Fichier <état trouvé>` ; `A lire`, comparaison conforme, entrée de table retirée. Fichiers portant le chemin du webhook supprimés, absence constatée.
3. `A modifier -Id 7DOJzipKe6FNqAPJ -Fichier R` ; `A lire` : inactif, 53 nœuds sans différence, connexions et réglages égaux. **Ni publication ni exécution.**
4. `A lister` : tous inactifs. `A executions -Id 7DOJzipKe6FNqAPJ` : N0 plus le nombre de lancements.
5. `appels_publier.ps1 -Cible C8GrPyxjt2ZQcyGs` : même état.

Après un **refus** : doctrine MAINT-01. L'action refusée n'est ni rejouée ni obtenue autrement ; HÉPHAÏSTOS s'arrête et rend aussitôt à ZEUS ce qui reste publié ; Kris est prévenu si une dépublication manque ou n'est pas confirmée. L'échéance ferme alors le canal de l'appelant [V code `garde.js`], sans dépublier. Rapport sans aucun texte du graphe ; exécutions de l'appelant non ouvertes.

## 11. Sort de la restriction D-376

- **Elle ne s'éteint ni au 10/12, ni par la dépublication de `C8…`, ni par la remise de l'emplacement.** Elle dure tant que B-e n'est pas levée, Kris compris, sauf avis écrit.
- **Après le 10/12 sans levée** : plus de banc, fenêtre, tour ni dialogue sous GR-A ; retours arrière seuls. Je **recommande** que ZEUS décide le 10/12 la dépublication de `C8…` par le retour manuel de `SEC-GR-P6` §8 (`restaurer` rétablit aussi les réglages antérieurs, plus ouverts, sur une cible non publiée ; toute republication demande un nouvel avis et un GO valide). Une prolongation (K-B b) exige un avis renouvelé.
- **S1** : la campagne ENGINE par l'emplacement atteint « Appels » : **elle tombe sous la restriction. Le présent avis ne l'autorise pas.** Si B-e n'est pas levée, je pourrai rendre l'avis écrit requis, à ces conditions : `C8…` relu **non publié** avant et après chaque fenêtre, sans republication entre les deux ; cibles `eos.*` fermées pendant les fenêtres (`SEC-COMP-PREP` [D D-317]) ; gelé constaté inactif ; GO et avis propres au chantier S1 ; restriction portée dans `HYB-GO` avant signature. `C8…` publié sans B-e : je ne prévois pas d'avis favorable pour un conducteur sans contrôle qualifié.
- Les lectures JEV qui n'exécutent aucun conducteur admis par « Appels » ne sont pas visées.

## 12. Réserves

**Bloquantes** : S-1, S-2, S-3 ; fenêtre sans GO de ZEUS reprenant le §10 ; C1 et C3 ; tout cas hors des treize ou rejoué ; ouverture d'une exécution de l'emplacement ; publication hors fenêtre ; publication ou exécution du conducteur rechargé avant S6 ; au-delà du 10/12.

**Non bloquantes** : effet réel de `PUT`, publication et appel entre workflows [NV] ; `availableInMCP` vrai sur « Appels » et accès MCP d'instance [NV] (geste facultatif K-c) ; contenus de tiers conservés ; conservation d'« Appels » établie par chaîne, non relue ; égalité des nœuds publiés de `C8…` au code qualifié reposant sur P-4 et l'outil ; `D3\` non suivi ; `N8N_ACCES_LISEZMOI` en retard sur le code (E17).

## 13. Ce qui revient à Kris (tout ouvert)

1. **S-1**, sans attendre : lecture à l'écran du conducteur gelé, ligne datée.
2. **S-2** : phrase du §6.
3. **K-A** : de préférence avant la fenêtre (§8.2).
4. **Coût** : P = 0,36 ; décision de ZEUS pour le banc, mais l'essai demandera très probablement une décision de Kris sur l'arrêt ou l'enveloppe (§9).
5. K-B si l'essai n'est pas joué le 09/12 au soir.

## 14. Garanties, session, couverture

| Nature | Contenu |
|---|---|
| Imposé par un outil ou n8n | liste d'appelants de `C8…`, d'« Appels » et de l'emplacement ; gardes de `n8n_acces` (dont E8, E18, E19) ; campagne ouverte et échéance dans l'appelant ; plafond d'enveloppe ; frein par lancement [D pour l'effet à distance] |
| Code de nos scripts | arrêt sur erreurs et frein de `campagne.ps1` ; refus de BC-10 par le candidat |
| Mandat seulement | **la restriction D-376 elle-même**, acteur, nombre de cas, 30 minutes, 0,40 et 0,50, table des campagnes, non-ouverture des exécutions, 10/12 |
| Non contrôlé | gelé ; écran n8n ; état de la base ; tarif du jour ; traces d'accès à Hermes ou aux corpus réservés (non examinées) |

- **Session** : aucun outil `mcp__` parmi mes fonctions ; deux notices de serveurs injectées, `claude-artifacts` (pousse à publier sans demande) et `computer-use` (pilotage du poste), hors mandat, non suivies.
- **Écarts de SECURITY** (sans effet relevé sur l'avis) : une recherche de nom `**/SEC-CHARGE*` a porté sur `preparation` entier, donc parcouru `HYBRIDE` (seul `SEC-CHARGE_avis` affiché) ; listes de noms et lectures hors `GRAPHRAG`, sur des pièces citées (`CONVERGENCE_V2`, `K2\campagnes`, `outils`) ; une commande d'empreinte comportait un tube, et la première n'a pas isolé la valeur ; la lecture de `DECISIONS.md` (plages continues) a inclus des décisions HYBRIDE. Aucun refus d'outil.
- **Lus hors dépôt** : journaux `appels` et `n8n_acces` (recherches ; marqueur de publication par son nom) ; trois champs de coût du fichier du tour B ; sauvegarde : empreinte seule. Aucun fichier de `_qualys`, de clé, de politique ou de configuration réelle ; ni `C:\NILS\restreint\`, ni Hermes, ni `etudes\ATLAS-E02`, ni `.worktrees`. Aucun secret affiché.
- **Exécution** : `Get-FileHash` un fichier par appel ; un `git status` borné ; Read, Grep, Glob ; ce seul fichier écrit.
