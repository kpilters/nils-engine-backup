# GR-D3-LEC : lecture de BC-04 (clés des prescriptions) et mandat DEVOS sur le relevé

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS. **Statut** : proposé. Document seul ; aucune exécution, aucun appel, aucun commit ; aucun contrat ni attendu modifié.
- **Notation** : [V] lu sur pièce ; [D] déclaré ; [NV] non vérifié.
- **Lu** : `QUAL-GR-D3`, `D3\NOTICE_D3`, `D3\releve_banc.js`, `D3\tests\run_tests_d3.js`, `C8\noeuds\sortie_cc2.js` et `lire_appel_cc1.js`, `QUAL-GR-D1`, `GR-Q1_epreuves`, `GR-06`, `recopie_v04.js`, `kg_consulter` et `kg_classer_exercices` et la table `kg_exercice` dans `scripts\GR_A_install.sql` ; recherches ciblées dans `GR-ESSAIS_chemin`, `SEC-GR-S2_avis`, `C8\GR-D1_rapport`.
- **Non ouvert** : le fichier figé `GR-Q2` et toute pièce d'attendus hors dépôt. Le texte exact de BC-04 et du contrôle C-d ne m'est connu que par `QUAL-GR-D3` §3 [D].
- Aucun tour n'a été exécuté [D `QUAL-GR-D3` §5]. La liste du §1.2 est tirée du code accepté et des définitions SQL, pas d'une sortie observée en ligne.

## 1. Clés d'une prescription et lecture de BC-04

### 1.1 Constats

- `GR-06` §1 est un **contrat minimal**. Il nomme les huit champs « lus par Préparer la rédaction », admet qu'un champ vide soit omis ou nul, et n'écrit aucune exclusivité [V]. L'interdiction de `nom` et `url` y vise `sources`, pas `prescriptions`.
- « Sortie » (`presc`, l. 28 à 31) écrit seize clés **littérales**, sans recopie d'objet : aucune donnée du graphe ne peut devenir un nom de clé de prescription [V]. Les prescriptions à fiche complète sont identiques à la copie antérieure et le code est accepté [V `QUAL-GR-D1`, Q-N03].
- `recopie_v04.js` compare **toutes les valeurs** de `prescriptions`, quelle que soit la clé (l. 71 à 77). Il ne compare pas les **noms de clés** des contenus [V]. Un texte porté par un nom de clé échapperait donc au module et au relevé actuel : c'est le risque à fermer.

### 1.2 Liste fermée admise : seize clés

| Clé | Origine | Forme attendue (absent ou nul toujours admis, sauf `liberte` et `source`) |
|---|---|---|
| `nom`, `consigne`, `dispositif`, `critere_reussite`, `variante_facile`, `variante_difficile` | `GR-06` §1 | chaîne |
| `lieu` | `GR-06` §1 | liste prise dans `green`, `practice`, `maison`, `parcours` |
| `duree_min` | `GR-06` §1 | entier |
| `id` | ajout de `C8…` | identifiant (forme `ID` du relevé) |
| `rang` | ajout | entier |
| `variante_choisie` | ajout | `facile`, `standard`, `difficile` |
| `historique` | ajout, calculé par la fonction | une des cinq chaînes constantes de `kg_classer_exercices` |
| `materiel` | ajout, **texte du graphe possible** (`materiel_texte`) | chaîne, ou liste prise dans `tees`, `club`, `miroir`, `metronome`, `plusieurs_balles`, `marqueur_face` |
| `niveau` | ajout | liste prise dans `debutant`, `intermediaire`, `confirme` |
| `liberte` | ajout, constante | exactement `fond_garde` |
| `source` | ajout, constante | exactement `kg_exercice` |

`materiel` reste dans un conteneur comparé : la protection anti-recopie le couvre. Il n'est pas ajouté aux champs que lit la rédaction.

### 1.3 Lecture proposée

« Les clés des prescriptions, au regard de `GR-06` §1 » se lit : les huit champs de `GR-06` §1 suivent l'attendu figé, inchangé ; les huit ajouts du §1.2 sont admis ; **rien d'autre**. BC-04 est conforme sur ce point seulement si, pour chaque prescription :

1. `prescriptions` est un tableau et chaque élément un objet ;
2. aucune clé hors des seize ;
3. aucune valeur hors de la forme du §1.2, aucun objet imbriqué ;
4. `id` n'est pas `non_conforme`.

La protection n'est pas assouplie : toute clé hors liste reste un échec, et les clés non textuelles reçoivent un contrôle de forme que `GR-06` ne demandait pas. La même lecture vaut pour tout contrôle commun sur `prescriptions`, BC-12 et BC-13 compris.

### 1.4 Attendu figé ou lecture ; admissions

- **`GR-06` n'est pas modifié.** La liste précise un contrat minimal.
- **Attendu figé** : je ne peux pas trancher, faute d'avoir son texte. Si ce texte exige les huit champs sans exclure d'autres clés, il s'agit d'une **lecture**. S'il limite les clés à ces huit (« exactement », « seules »), l'admission des huit ajouts **modifie l'attendu**.
- Dans les deux cas, `GR-Q2` reste intact. La lecture est écrite dans un fichier QUALYS **neuf, daté, avec empreinte, avant toute sortie** [D `QUAL-GR-D3` §3].

| Qui | Admet |
|---|---|
| QUALYS (requis) | dit si son texte est exclusif ; admet ou refuse la liste et les formes ; fige la lecture ; statue sur C-d (§1.5) |
| SECURITY (requis, avis du banc) | `materiel` en texte du graphe, relevé du §2, limites du §3 |
| Kris : **K-LEC, ouvert** | requis si QUALYS déclare le texte exclusif. Question : « Admettez-vous, avant tout tour, les huit clés que `C8…` ajoute déjà aux prescriptions, toute autre clé restant un échec ? » Recommandation : oui. Autre voie : retirer ces clés de `C8…` (candidat neuf, requalification, nouvelle écriture), non recommandée |
| ZEUS | consigne les décisions |

Si le texte n'est pas exclusif, ZEUS consigne et Kris est informé.

### 1.5 Point lié à É-1 : **ouvert, à QUALYS**

Le code accepté de `C8…` ne place aucun membre dans sa sortie ni dans sa trace [V]. La classe attendue est donc `absent`. QUALYS doit écrire dans le même fichier si C-d est rempli par `absent` (proposition : oui, C-d portant sur un membre « lu » ; le membre envoyé est établi par les enveloppes, tests T-08 et W-02). Si son texte exige un membre présent, C-d est impossible avec ce code : retour à ZEUS, et à Kris pour tout changement d'attendu.

## 2. Mandat DEVOS (à émettre par ZEUS) : GR-D3-REL

**Objet** : corriger le relevé seul (É-1, É-2). Local, hors ligne, données inventées, aucun appel, aucun commit.

### 2.1 Fichiers (sous `preparation\GRAPHRAG\D3\`)

| Fichier | Changement autorisé |
|---|---|
| `releve_banc.js` | §2.2 ; reste une fonction pure sans dépendance, signature `relever(cas, cc2)` |
| `candidat_banc_emplacement_modifier.json` | seule la copie du relevé dans le `jsCode` de « Rendre le releve » |
| `tests\run_tests_d3.js` | cas ajoutés ; aucune assertion existante retirée ni affaiblie |
| `NOTICE_D3.md` | §3 (champs, limites), §7 (résultats), mention de ce document |

Lectures nécessaires à la suite livrée, à nommer par ZEUS : celles de `run_tests_d3.js`, dont la copie d'« Appels » hors dépôt. Ne pas lancer `run_tests_recopie.js` (il réécrit des preuves suivies).

### 2.2 Sorties ajoutées (aucun champ existant retiré ni redéfini)

**É-1, champ `membre`** : `banc`, `autre` ou `absent`, jamais la valeur. Parcours récursif de tout `cc2`, trace comprise, valeurs et noms de clés. Priorité `autre`, puis `banc`, puis `absent`.
- `autre` : une clé dont le nom contient `membre` porte une valeur non nulle qui n'est pas exactement `^banc-[a-z0-9-]{1,40}$` ; ou une chaîne quelconque contient un jeton `pilote-…` ou 64 caractères hexadécimaux.
- `banc` : sinon, au moins une clé « membre » conforme ou un jeton `banc-…`.
- `absent` : sinon.

**É-2** :
- `prescriptions_type` : type de `cc2.prescriptions` (classe de `typeDe`) ;
- par prescription, en plus de `id` et `champs_remplis` : `element` (`objet` ou `non_conforme`) ; `cles` (noms présents **appartenant aux seize**, triés) ; `cles_hors_liste` (entier) ; `valeurs_hors_forme` (noms admis dont la valeur sort du §1.2, triés).

Un nom de clé hors liste n'est **jamais rendu**, même s'il a la forme d'un nom de champ : il est seulement compté. C'est plus strict que la formulation de `QUAL-GR-D3` §3 (« rendre les noms ») ; QUALYS doit l'accepter.

### 2.3 Critères vérifiables

| N° | Entrée inventée | Attendu |
|---|---|---|
| C-01 | sortie de « Sortie » (exercice, fiche complète) | `element: objet`, 16 `cles`, 0 hors liste, `valeurs_hors_forme: []`, `membre: absent` |
| C-02 | `eos.exercices`, deux fiches, dont `materiel` en liste et fiche partielle | idem, aucun faux écart |
| C-03 | clé ajoutée : phrase avec sentinelle ; mot unique en `[a-z_]` | `cles_hors_liste` = 1 chaque fois ; sentinelle absente du relevé |
| C-04 | texte à sentinelle sous `liberte`, `source`, `historique`, `variante_choisie`, `niveau`, `lieu`, `rang`, `duree_min` | la clé figure dans `valeurs_hors_forme` ; aucun texte rendu |
| C-05 | objet imbriqué à clé textuelle sous `consigne`, puis `materiel` | `valeurs_hors_forme` ; aucun texte |
| C-06 | élément chaîne ou tableau ; `prescriptions` objet ou chaîne | `element: non_conforme` ; `prescriptions_type` autre que `tableau` |
| C-07 | les cinq chaînes de `historique` | toutes admises ; une variante d'un caractère : hors forme |
| C-08 | membre `banc-…` en trace, en profondeur dans `resultat` | `banc` |
| C-09 | `membre_id` pilote, vide, objet ; 64 hexadécimaux dans `trace.erreur` ; jeton pilote en nom de clé ; mélange avec un `banc-` | `autre` ; valeur absente du relevé |
| C-10 | entrées hostiles de R-07 ; deux exécutions | aucun texte, aucune exception, entrée non modifiée, résultat identique |
| C-11 | candidat | W-02 à W-05 verts ; le nœud commence par `releve_banc.js` à l'identique ; diff limité à ce `jsCode` |
| C-12 | suite entière | 34 cas existants réussis, cas neufs réussis, 0 échec ; empreintes avant et après publiées |

### 2.4 Ce qui ne change pas

`cas_banc.json` ; les attendus ; `GR-Q2` ; `GR-06` ; les deux nœuds `C8…` ; `recopie_v04.js` ; les autres nœuds, connexions et réglages du candidat ; `comptage_*` ; `fuites()` et son seuil de 8 mots ; `champs_remplis` et les huit champs ; les champs `resultat`, `sources`, `trace` du relevé ; BC-10 non exécutable en ligne.

**Suite** : QUALYS requalifie tout le lot ; le relevé n'est utilisable pour BC-04 qu'après le fichier de lecture figé (§1.4).

## 3. Limites à publier avec le résultat

- **É-3** : une suite de moins de 8 mots du graphe hors des conteneurs n'est pas détectée.
- Hors de ce mandat, constaté à la lecture [V] : les noms de clés **imbriqués** de `resultat` et ceux de `explications` ne sont pas observés ; les noms de premier niveau de `resultat` et ceux de `sources` sont rendus sur leur seule forme (un mot unique sortirait). Ni le module ni le relevé ne comparent les noms de clés des contenus. À apprécier par QUALYS et SECURITY ; aucune correction incluse.
- `membre` ne reconnaît qu'une clé « membre » ou les formes `banc-`, `pilote-`, 64 hexadécimaux.
- Les formes du §1.2 viennent des définitions du dépôt ; leur égalité avec la base installée est [NV]. Un écart sortirait en `valeurs_hors_forme` et serait un constat, pas un motif d'élargir la forme après coup.
