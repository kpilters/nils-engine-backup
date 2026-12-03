# GR-04 : droits de restitution des contenus du graphe (arbitrage A-1)

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (D-220). **Statut** : proposé. Aucun droit ouvert, aucun code, aucun contrat modifié, aucun contenu changé. Ce document ne donne pas d'avis juridique.
- **Notation** : [V] lu dans la pièce ; [D] déclaré ; [H] hypothèse ; [NV] non vérifié. `D\` = `C:\NILS\depot_cartes\graphrag\`.
- **Règle arbitrée (D-214)** [V] : A-1 « restitution fidèle des contenus dont NILS détient les droits et qui ont été validés » ; A-2 quinze fiches inchangées ; A-3 « une seule tentative de réécriture exceptionnelle, dans le chantier GraphRAG, si les mesures le justifient » ; la restitution déterministe d'un exercice ne doit pas conduire à en proposer systématiquement.

## 0. En bref

1. La **validation** est établie par objet. Les **droits** ne le sont pour aucun contenu : le graphe ne porte aucun champ de droit [V].
2. « Source absente » ne vaut pas « écrit par NILS » : 20 exercices sans source déclarée sont appuyés sur des vidéos.
3. Défaut proposé : **non restituable** tant qu'une décision écrite, par champ, ne dit pas le contraire. Aujourd'hui : **zéro champ restituable**.

## 1. Ce que le patrimoine permet d'établir

### 1.1 Validation

| Constat [V exports] | Portée et manque |
|---|---|
| 224 nœuds `valide` avec `valide_par` : 214 « kris », 10 familles « kris (familles existantes…) » ; 704 liens valides, 3 retirés [V décompte dans GR-02] | validation par objet, pas par champ |
| `kg_exercice` n'a ni statut, ni version, ni validateur ; il hérite du nœud [V socle] | une modification d'un texte après validation ne se voit pas au statut ; `kg_historique` n'est pas exporté ; aucune écriture depuis le 19/11 [D `05`] |
| Petit jeu : nœuds créés à 09:31, validés à 09:36 le 19/11 [V dates] ; proposés par « claude » | ce que la relecture a couvert : [NV] |
| La validation porte un statut, aucune mention de droits [V] | « validé » ne vaut pas « droits détenus » |

### 1.2 Origine des 83 exercices

| Groupe | Nombre | Indices [V, sauf mention] | Lecture proposée |
|---|---|---|---|
| G1 `EX-PUT-01` à `20` | 20 | `origine.document` seul ; liens `appuye_sur` vers des passages vidéo ; « réécrits dans la voix de NILS » à partir de passages « drill » [D matrice putting v3.1, historique] | rédaction dérivée de tiers : **droits non établis** |
| G2 `EX-PUT-21`, `22`, `24` | 3 | `auteur: kris` ; aucun appui | meilleurs candidats à une décision |
| G3 `EX-PUT-23` | 1 | `auteur: kris` ; repère chiffré d'un tiers en attribut, et fréquences de même nature dans la consigne et la variante facile | **mixte par champ** |
| G4 `EX-PUT-25` | 1 | `auteur: kris` ; vidéo tierce déclarée pour l'idée ; distances et zone déclarées originales | **mixte** |
| G5 petit jeu `creation_nils` | 7 | source déclarée « création NILS » ; au moins `EX-PJ-03` porte des appuis vidéo | candidats, appuis à examiner |
| G6 `pelz`, `devore`, consigne « adaptation » | 36 | livre tiers, lien `livre_golf` ou clé de la banque | **tiers** |
| G7 `pelz`, `devore`, consigne « texte » | 15 | idem ; sens exact de « texte » non documenté dans la passation [H : le plus proche de la source] | **tiers**, priorité de vigilance |

Total 83. Parmi les 51 de G6 et G7, `critere_source` vaut « texte » pour 7 et « proposition » pour 44 [V] ; sens de « proposition » : [H] rédigé à la préparation et non repris du livre. Le droit peut donc différer **d'un champ à l'autre** d'un même exercice.

La banque `exercices_golf` d'EOS déclare le passage source « jamais servi » et ne sert qu'une ré-expression [V commentaires de la migration]. Cette règle technique ne tranche pas les droits sur la ré-expression.

### 1.3 Par champ

| Notion, champ | Où | Origine par champ | Validation | Droits |
|---|---|---|---|---|
| Exercice : consigne | `kg_exercice` | `consigne_source` pour 51 | héritée du nœud | non établis |
| critère de réussite | `kg_exercice` | `critere_source` pour 51 | héritée | non établis |
| dispositif, matériel (texte), variantes | `kg_exercice` | **aucune** | héritée | non établis |
| nom | `kg_noeud.libelle` | celle du nœud | nœud | non établis |
| durée, difficulté, lieu, niveau, matériel (listes) | `kg_exercice` | aucune ; valeurs codées | héritée | à décider avec les autres |
| Question : libellé (34) | `kg_noeud` | nom de document seul | nœud | non établis |
| Réponses proposées | `kg_lien.condition`, `attributs.reponses_sans_cause` | document, ou rien | liens ; nœud | non établis |
| Cause (39), symptôme (41), levier (17), famille (10) : libellé | `kg_noeud` | nom de document ; rien pour les familles ; une cause cite fiche et vidéos | nœud | non établis |
| Règles : `message`, `a_ne_pas_conclure`, `exercices_en_essais` | `attributs` | aucune propre | nœud | s'imposent ; restitution non requise |
| Repères chiffrés | `attributs.repere` | source tierce nommée | nœud | tiers |

Hors graphe et **jamais restituables** en l'état : prose de fiche, extraits vidéo, passages de livre (recommandation A-1 de V2-REFORM).

## 2. Ce qui manque

1. Une déclaration de **titularité** : qui écrit « NILS détient les droits », sur quels champs, à quelle date. La question 5 de `PASSATION_GRAPHRAG_demande.md` n'a pas de réponse dans les documents de la passation [V recherche par mots].
2. La valeur des contenus signés « kris » au regard de « NILS détient les droits ».
3. Le statut d'une réécriture ou d'une synthèse à partir de tiers (G1, G6) ; avis SECURITY (réserve N2 de SEC-DEPOT) et, si Kris le juge utile, avis juridique.
4. L'origine des champs sans indication, et le sens écrit de « texte », « adaptation », « proposition ».
5. Une empreinte liant la décision au texte exact.
6. La forme servie par l'enveloppe EOS : `cc2.sources` avec `restitution_autorisee` [NV].

## 3. Règle proposée : le droit porté par la source, champ par champ

| N° | Règle |
|---|---|
| D-1 | Restituable si **toutes** ces conditions : décision de droits `nils` écrite pour ce champ ; nœud `valide` avec validateur ; empreinte du texte servi égale à celle de la décision. Sinon non restituable. |
| D-2 | États d'instruction : `nils`, `tiers`, `mixte`, `non_etabli` (défaut). Seul `nils` ouvre. Un champ `mixte` reste fermé en entier : on ne découpe pas une phrase. |
| D-3 | Aucune déduction automatique : ni de l'absence de source, ni de `auteur`, `creation_nils`, `valide` ou `consigne_source`. |
| D-4 | La décision revient à Kris, sur relevé et avis SECURITY. Aucun agent n'ouvre un droit. |
| D-5 | La décision **accompagne la source** : le producteur l'émet dans `cc2.sources`. Aucun registre parallèle. Emplacement durable recommandé : l'`origine` existante du nœud, écrite par un lot distinct **après** les contrôles de fidélité de GR-02 (qui comparent `origine`). Emplacement : **ouvert**, avec CORE. |
| D-6 | Les droits ne changent **jamais** le choix du graphe : un exercice non restituable reste choisi, il est reformulé. |

### 3.1 Compatibilité avec le contrôle existant (`nils.recopie@1`)

- [V module] Un résultat `eos.*` n'est restituable que si `cc2.sources` est non vide et que **toutes** portent `restitution_autorisee === true`.
- Extension proposée, **avenant au contrat de recopie** (statut proposé) : chaque source liste en plus les `champs` qu'elle couvre. Le contrôle actuel ignore cette clé : le producteur doit donc, pour un résultat mêlé, émettre au moins une source à `false` (celle des champs fermés), ce qui le garde **entièrement fermé** jusqu'à l'avenant. Des sources toutes à `true` avec une couverture partielle ouvriraient tout le résultat : forme **interdite**, à éprouver (DR-07).
- Après avenant : les champs `nils` sont traités un à un ; tout champ non couvert est comparé.
- Conséquence à attendre [H] : fermé par défaut, une question du graphe de 8 mots ou plus, redite telle quelle, ou une consigne fidèle, provoquera un repli. Les droits des questions sont donc à instruire avec ceux des exercices.

### 3.2 Restitution par le code (C3)

1. Le modèle reçoit la notion retenue et rédige l'introduction ; il ne recompose pas le bloc.
2. Le **code** compose le bloc depuis les champs `nils`, sans conversion ni réécriture.
3. Le contrôle s'applique à tout texte du modèle, `delta` et choix compris, face aux contenus non restituables.
4. Seul le bloc inséré est exempté, et seulement si chacun de ses segments est identique à son champ autorisé. Tout écart : échec fermé.
5. Un champ non `nils` n'entre pas dans le bloc. Si la consigne n'est pas `nils`, pas de bloc : reformulation (C4), filet inchangé.

### 3.3 Intégration d'A-3 (une réécriture au plus)

| Point | Règle proposée |
|---|---|
| Activation | éteinte au départ ; décidée sur les comptes des premiers tours (seuil de réexamen existant) |
| Déclencheur | détection dans la **prose du modèle** seulement ; jamais le bloc du code ; `delta` et champs structurés : traitement sans modèle (C5) |
| Nombre | **une** par tour, toutes causes confondues ; si une reprise a déjà lieu, la demande s'y joint, sans appel de plus |
| Demande | réécrire le seul passage fautif ; aucun droit nouveau, aucun exercice ajouté |
| Après | contrôle complet à nouveau ; encore fautif, en erreur ou hors délai : **repli**, sans autre appel |
| Exclusions | `repli_technique` : pas de réécriture |
| Trace | comptes seuls : reprise demandée, issue ; aucun texte |
| Préalables | avenant (le v1 choisit le repli sans second appel) ; point d'insertion avant la décision de reprise [NV] ; aucun nœud gelé sans avenant |

Coût déclaré par V2-REFORM : 4 à 5,5 s sur le tour concerné, environ 0,01 USD [D, H].

## 4. Entrées, sorties, erreurs

| Cas | Attendu |
|---|---|
| Champ sans décision, état inconnu, décision illisible | fermé |
| Empreinte différente (texte modifié) | fermé, motif tracé par code |
| Nœud non `valide` ou retiré | non servi par le graphe ; fermé |
| `mixte` (G3, G4) | fermé tant que le champ n'est pas réécrit et revalidé par Kris |
| Champ vide (`dispositif`, variante) | omis du bloc, rien d'inventé |
| Source ou capacité non prévue | fermé ; signalement SECURITY avant branchement |

**Hors périmètre** : installation du graphe, recherche documentaire, quinze fiches, nouveau contenu golfique, conversion d'unités dans un bloc.

## 5. Exigence D-214 : l'exercice seulement s'il est demandé ou justifié

Être restituable ou disponible (`exercice_disponible`) **ne déclenche rien**. La décision d'exercice précède la composition du bloc et revient au code (forme : CORE).

| Situation | Intention transmise au graphe | Sortie permise |
|---|---|---|
| Demande explicite d'exercice ou d'entraînement, au tour présent | `sentrainer` | question du graphe si les causes restent à départager ; sinon l'exercice |
| Accord à une offre **d'exercice** encore en attente | `sentrainer` | l'exercice |
| Diagnostic abouti (cause retenue après réponse), sans demande | `comprendre` | explication ; **offre courte possible, non systématique** ; pas de bloc |
| Récit, émotion, chiffres, autre | `raconter`, `chiffres`, `autre` | silence du graphe |
| Refus ou report en vigueur ; doute sur la demande | `comprendre` au plus | ni bloc ni offre |

Un mot « exercice » seul, un « ok » sans offre d'exercice en attente, une lecture JEV seule ne suffisent pas. Les règles du workflow historique (porte par mot-clé, offre ajoutée par le code) ne sont pas reprises (HYB-02 §3).

### Critères d'acceptation (synthétiques, attendus écrits par QUALYS avant lecture)

| N° | Cas | Attendu |
|---|---|---|
| DR-01 | champ sans décision ; `auteur`, `creation_nils`, `valide` seuls | non restituable |
| DR-02 | champ `nils`, texte conforme | bloc identique au champ |
| DR-03 | même champ, un caractère modifié | fermé |
| DR-04 | exercice à consigne `nils` et variante `tiers` | variante hors bloc, comparée |
| DR-05 | prose non restituable de 8 mots à côté d'un bloc autorisé | détection ; bloc non exempteur |
| DR-06 | réécriture activée : réussie ; encore fautive ; reprise déjà consommée | servie ; repli ; aucun appel de plus |
| DR-07 | résultat mêlé : un champ non `nils`, sources émises par le producteur | au moins une source à `false` ; aucun champ non couvert ouvert |
| EX-01 | « pourquoi je rate ? » avec exercice disponible | aucun bloc |
| EX-02 | « pas d'exercice, explique » ; « ok » sans offre | aucun bloc, aucune offre forcée |
| EX-03 | demande explicite, causes multiples | question d'abord |
| EX-04 | série de tours de diagnostic sans demande | offre non répétée après refus ou silence ; part des offres publiée |

## 6. Arbitrages et suite

| N° | Question | Recommandation | Statut |
|---|---|---|---|
| A1-a | Les contenus signés Kris (G2) sont-ils « détenus par NILS » ? | décision écrite de Kris, champ par champ | **ouvert** |
| A1-b | G1 et G5 : une rédaction NILS appuyée sur des tiers est-elle restituable ? | fermé jusqu'au relevé et à l'avis SECURITY | **ouvert** |
| A1-c | G6, G7 | non restituables ; reformulation | **ouvert** (conforme à A-1, à confirmer sur le relevé) |
| A1-d | Après diagnostic sans demande : offrir, ou restituer directement ? | offrir, restituer après accord | **ouvert** |
| A1-e | Premier lot à instruire | G2 puis les questions de départage du putting | **ouvert** |
| A1-f | Emplacement durable de la décision (D-5) | `origine`, à arrêter avec CORE | **ouvert** |

**Missions suivantes** : relevé par notion et champ (local, depuis les JSON ; à mandater) ; avis SECURITY ; décision de Kris ; avenant au contrat de recopie (ATHÉNA) ; développement (DEVOS) ; attendus DR et EX (QUALYS). **Dépendances** : lot A (GR-02), forme de l'enveloppe EOS [NV], note CORE.
