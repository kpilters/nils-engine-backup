# ENG-05 — Contrat : `debrief` atteignable par le conducteur (candidat v0.4.2)

- **Version** : v1, 30/11/2026. **Auteur** : ATHÉNA. **Mandant** : ZEUS (mission ENG-05, GO 3). **Cadre** : D-075 (doctrine), D-085 (K2-4 accordé ; isolation), D-082 (AV-1 v1.2 gelé).
- **Statut** : **proposé**. Contrat de développement, **non gelé**. Il ne modifie aucun contrat gelé. Le §9 propose une ligne d'avenant, que Kris arbitre.
- **Constat traité** : EC-3 (`preparation/ENG-03/SPEC_CONTINUITE_v1_1.md` §6, A-1, §5 CONT-2, CONT-4, CONT-7).
- **Statuts** : [V] lu par ATHÉNA dans le dépôt ; [D] déclaré par une source ; [H] hypothèse d'ATHÉNA ; [I] inconnu. ATHÉNA n'a exécuté **aucun** code, test ni commande.
- **Provenance des lectures (réserve)** : code lu dans la copie de travail (`engine/conducteur/V04_1/`, branche `main` selon l'état Git transmis), **sans recalcul d'empreinte**. « CAND l. N » renvoie à `engine/conducteur/V04_1/candidat/workflow_conducteur_v0_4_1_cand.json` ; « CS l. N » à l'extrait `docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/CONDUCTEUR_28-11/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js` (code identique au nœud « (base) », ENG-06 v1.1 §1 [D]). **Préalable DEVOS (P-0)** : vérifier ces lignes sur `715e4388…` extrait de `main` ; en cas d'écart, s'arrêter et le signaler à ATHÉNA par ZEUS.

---

## 0. Conclusion d'abord

1. `debrief` devient **sélectionnable** par le nœud v0.4 « Comprendre et sélectionner », derrière un drapeau `debrief_v04`, sur une **demande explicite de débrief d'une partie** (règles D-1, D-2). Il s'ajoute à `data.analyse_carte`, il ne la remplace pas : les chiffres viennent de `data`, le débrief de `debrief`.
2. **Deux modes, fixés dans le code et non par l'appelant** : `desactive` (livré) et `reel`. En mode `desactive`, la décision est calculée et tracée, mais **aucun appel `debrief.*` n'est émis** : la sortie est celle de v0.4.1, plus la seule clé `traces.v04.debrief`. Le passage en `reel` exige la levée d'EC-11 pour `BaAmCopT…` et une fiche d'interface (K-2, Kris). C'est l'application de D-085 : une compétence dont l'isolation n'est pas démontrée reste désactivée.
3. **Drapeau éteint : sortie identique à v0.4.1** (`715e4388…`), octet pour octet.
4. « Lire le diagnostic » (nœud gelé, entonnoir multi-tours du patrimoine) **reste neutralisé**. EC-3 est traité par la voie « compétence », pas par la réactivation du legacy (D-075).
5. L'interface réelle de l'enveloppe `debrief` (paramètres, schéma du résultat) **n'est pas dans le dépôt [I]**. La capacité et le paramètre retenus ici sont provisoires [H]. Ils sont sans effet tant que le mode est `desactive`.

---

## 1. Ce qui existe (faits)

| Sujet | Fait | Statut |
|---|---|---|
| Registre §8 | `debrief` : `debrief.entonnoir`, `debrief.dossier_epreuve` (lecture), « intégrée », « lecture seule » | [V] `contrats/CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md` l. 296 |
| Contrat v0.4 §4 | « Débrief en lecture » : CC-1 et CC-2 inchangés | [V] `contrats/CONTRAT_CONDUCTEUR_CANDIDAT_v0_4_ET_CRITERES_v1.md` l. 181 |
| CC-1 / CC-2 | Appel : `capacite` en liste fermée par enveloppe, `parametres` propres à la capacité (dates `AAAA-MM-JJ` réelles, non futures), identité revérifiée en base, lecture seule. Retour : `statut`, `resultat`, `sources`, `fiabilite`, `couverture`, `limites`, `trace`… | [V] `contrats/CONTRATS_CC1_CC2_v1.md` §1-2 |
| Enveloppe de recette | `BaAmCopTnRFMWLun` « Compétence Débrief v0.1 (RECETTE) » ; banc `h4pBQovD4tcNz3jc` ; « lecture seule, sans modèle » | [D] `…/C4_C5/C4_couverture_n8n_par_workflow_28-11.md` l. 142-143 ; `…/P2A_28-11/DOSSIER_APPELANT_P2A_v0_1.md` l. 35 |
| Appels de recette | `QsgMYbHgIoSNeYG2` (hors dépôt) ; table `WF = { …, debrief: 'BaAmCopT…', … }` | [V] CAND l. 209-218 (identifiant) ; [D] `…/ARBITRAGE_POST_R3/PREPARATION_INTEGRATION_COMPETENCES_RECETTE_v1.md` l. 17 |
| Appel modèle | `debrief` n'en déclare aucun | [D] D-083 (ENG-07) |
| Écritures | Suspendues ; pas de preuve sur la copie de recette | [D] EX-1E l. 73, l. 100 |
| Base lue par `BaAmCopT…` | **inconnue** (EC-11, relevé de Kris en cours) | [D] `preparation/ENG-04/ECARTS_RECETTE_PRODUCTION_v1.md` l. 59, 95 |
| Voies Débrief : données du seul compte ? | **inconnue** (NB-3 de SECURITY) | [D] `etudes/ATLAS-E01/ETUDE.md` l. 119, 146 |
| Paramètres et schéma du résultat de `debrief.entonnoir` et `debrief.dossier_epreuve` | **absents du dépôt** | [I] (recherche `debrief\.` dans tout le dépôt) |
| Sélection | Aucun `debrief.*` dans CS. « débriefe ma partie » mène à `data.analyse_carte` (motif `debrief\w*`, CS l. 167) | [V] CS l. 136-193 ; SYNTH-CONT-07-03 |
| « Lire le diagnostic » | `return [{ json: { etape: null, question_permise: false, nums_txt: '' } }]` | [V] CAND l. 108 |
| Usage aval de « Lire le diagnostic » | « Valider » et « Valider la reprise » lisent `question_permise` et `etape` (`precision`, `conseil_entonnoir`) ; « Préparer la rédaction (base) » pose `diagnostic_txt: ''` | [V] CAND l. 497, 664, 293 |
| Complément | `debrief` absent du code de « Complément ? » : une demande de complément `debrief.*` n'y figure pas au catalogue | [V] recherche `debrief` dans CAND : l. 121, 840, 912 seulement |
| Aiguillage v0.4 | `debrief.*` → code `debrief` ; domaine `debrief` ; intention `recit_partie` ; `contexte_requis` `cartes` | [V] `V04_1/src/aiguillage.js` l. 10, 19, 25, 34, 45 |
| Résultats vers la rédaction | Générique : `dossier_txt = { resultats: [{ capacite, statut, resultat, texte }] }` ; « Valider » prend ses sources dans `dossier_txt` | [V] CAND l. 293, 497 ; [D] ENG-08 §1 |

---

## 2. Règles de sélection (drapeau `debrief_v04` allumé)

Elles s'appliquent dans le nœud v0.4 « Comprendre et sélectionner », **après** les corrections S-4, S-1, S-3, S-2 d'ENG-06 si `selection_v04` est allumé, sinon directement sur la sortie de « (base) ». `n` est la normalisation de CS l. 9, recopiée.

### 2.1 Motifs (liste fermée, `nils.v04.debrief@1`)

| Code | Motif sur `n` |
|---|---|
| `MOT` | `/ debrief\w* /` |
| `POINT` | `/ (fais|faire|faisons|on fait|on peut faire) (le|un) (point|bilan) (sur|de) (ma|mon|cette|la|le) (derniere |dernier )?(partie|tour|carte|compet\w*) /` |
| `DESIGNE` | `/ (ma|mon|cette|la|le) (derniere |dernier )?(partie|tour|carte|compet\w*|score) /`, ou date reconnue par `dateCarte` (CS l. 154-165, recopiée), ou pronom objet `/ (la debrief\w*|on la debrief\w*|debrief\w* la) /` |
| `PLURIEL` | `pluriel` de CS l. 166, recopié |
| `ECRITURE` | `/ (enregistr\w*|not\w*|gard\w*|sauvegard\w*|ajout\w*|inscri\w*|archiv\w*) /` et `MOT` ; ou `/ dans (mon|le|ton) debrief\w* /` |
| `NEGATION` | `/ (pas|plus|sans|jamais|aucun) (besoin )?(de |d |du )?(le )?debrief\w* /` ou `/ (ne|n) [a-z ]{0,25}(pas|plus) (de |d )?debrief\w* /` |
| `GENERAL` | `/ (c est quoi|qu est ce qu\w*|a quoi sert|comment (marche|fonctionne)|tu sais faire|tu fais) [a-z ]{0,20}debrief\w* /` |
| `TIERS` | `/ (de|du|d) (mon|ma) (fils|fille|femme|mari|pere|mere|frere|soeur|pote|ami|amie|partenaire|copain|copine|coequipier) /` |
| `MARQ` | marqueurs d'autocorrection de R-5.1-a, recopiés : `non pardon|pardon|enfin non|ah non|non attends|je veux dire|je voulais dire|plutot` (`preparation/ENG-06/CONFIRMATIONS_ENG-06.md` §3) |

### 2.2 Décision (la première ligne qui s'applique l'emporte)

Soit `m` le texte analysé : si `MARQ` est présent et si la partie qui suit la **dernière** occurrence contient `MOT` ou une demande d'analyse (`/ (analyse\w*|score|combien|stats|chiffres|carte) /`), `m` est cette partie (autocorrection, principe 1) ; sinon `m = n`.

| Ordre | Condition | Décision | `motif` |
|---|---|---|---|
| 1 | `ECRITURE` | aucune | `ecriture_non_disponible` |
| 2 | `NEGATION` | aucune | `negation` |
| 3 | `GENERAL` | aucune | `question_generale` |
| 4 | `TIERS` | aucune | `tiers` |
| 5 | `PLURIEL` | aucune | `hors_portee_pluriel` |
| 6 | refus actif ou du tour bloquant `debrief` (`bloqueTour`, CS l. 74, recopié) | aucune | `refus_du_joueur` |
| 7 | `MARQ` présent, `m ≠ n`, et `m` ne contient ni `MOT` ni `POINT` alors que `n` les contient | aucune | `autocorrection` |
| 8 | `MOT` dans `m` et (`DESIGNE` dans `m`, ou cible de contexte, §2.3) | **debrief**, règle **D-1** | — |
| 9 | `POINT` dans `m` | **debrief**, règle **D-2** | — |
| 10 | `MOT` sans cible | aucune | `sans_cible` |
| 11 | sinon | aucune | `aucun_motif` |

Les lignes 1 à 6 sont évaluées sur `n` entier : une écriture, une négation, un tiers ou un refus présents dans le message l'emportent sur toute autocorrection.

### 2.3 Cible du débrief (une seule partie)

Le contexte complète le message sans le remplacer (D-075, principes 1 et 2 ; R-SEL-1 d'ENG-06).

| Origine (`cible`) | Condition | Paramètre |
|---|---|---|
| `carte_du_tour` | la sélection contient déjà `data.analyse_carte` | ses `parametres.date` s'ils existent, sinon aucune date |
| `message` | pas de `data.analyse_carte` dans la sélection, et `dateCarte` (recopié, sur `m`) rend une date | cette date |
| `etat` | le message ne désigne ni carte ni date, et `derniere_analyse_carte` existe dans `session.faits` | sa date (`dateRappel`, CS l. 170, recopié) |
| `derniere` | sinon | aucune date (« dernière partie », comme `data`) |

Le mot « cette partie », « ce tour-là » est une désignation : il suit la ligne `carte_du_tour` ou `etat`.

### 2.4 Combinaison avec `data.analyse_carte`

- **D-1 et D-2 appellent les deux** : `data.analyse_carte` (chiffres) puis `debrief` (même cible). Si `data.analyse_carte` est absente de la sélection, elle est ajoutée **avant** `debrief`, avec la même date, justification `'débrief : chiffres de la carte'`, sauf refus actif bloquant `data` ou identité non autorisée : on garde alors `debrief` seul.
- **Plafond de 3** (CS l. 100) : aucun appel existant n'est retiré. S'il reste une place, `debrief` passe avant l'ajout de `data.analyse_carte`. S'il n'en reste aucune, rien n'est ajouté (`motif: plafond`).
- **Identité** : `debrief` lit des données de la fiche ; il suit la règle de `data` (CS l. 102, recopiée). Sans `identite.data_autorisee`, l'appel n'est pas émis ; mode `reel` : entrée `{ capacite, motif: 'identite:' + identite.motif }` dans `refuses`.
- **Aucun paramètre de joueur** (R-4) : la fiche est celle du sceau.
- **Refus `analyse`** : il bloque `data`, pas `debrief`. « Pas mes chiffres, débriefe juste ma partie » donne `debrief` seul (principe 1).

### 2.5 Sujet, thème, registre (mode `reel` seulement)

L'ajout de `debrief` change le thème (`data+debrief`). Le nœud **recalcule**, par recopie à l'identique de CS l. 194-203 et l. 209-221, et sur l'état reçu par « (base) » : `lecture_code.registre`, `lecture_code.theme`, `lecture_code.demande_simple`, `sujet_id`, et les opérations `sujet` et `fermer_sujet` (celles de « (base) » sont retirées puis remplacées). Rien d'autre ne change. Conséquences (règle CS l. 215, inchangée) :

- `data` puis `data+debrief` sur la même carte : **même sujet** (recoupement).
- `eos` puis « revenons au débrief de cette partie » : `fermer_sujet`, puis nouveau sujet `data+debrief`, à la date gardée (`derniere_analyse_carte`).
- Le retour **sans** le mot « débrief » (« revenons à cette partie ») rappelle seulement `data.analyse_carte` (« (base) ») : limite L-3.

### 2.6 Exemples (attendus en mode `reel`)

| Message (état) | Appels | Trace |
|---|---|---|
| « Débriefe ma partie » | `data.analyse_carte {}`, `debrief.<cap> {}` | D-1, `cible: carte_du_tour` |
| « Débriefe ma partie du 12 mars » | les deux, date `AAAA-03-12` | D-1, `carte_du_tour` |
| « Fais le point sur ma dernière partie » | les deux | D-2 |
| « On la débriefe ? » (`derniere_analyse_carte` présente) | `data.analyse_carte {date}` ajoutée, `debrief {date}` | D-1, `etat`, `data: ajoute` |
| « On débriefe ? » (état vide) | inchangés | `sans_cible` |
| « Analyse ma carte, enfin non, débriefe-la » | les deux | D-1 (autocorrection) |
| « Débriefe ma partie, enfin non, juste mon score » | ceux de « (base) » | `autocorrection` |
| « Enregistre ma partie d'hier dans mon débrief » | ceux de « (base) » | `ecriture_non_disponible` |
| « Pas besoin de débriefer » | ceux de « (base) » | `negation` |
| « Débriefe mes cinq dernières parties » | ceux de « (base) » | `hors_portee_pluriel` |
| « Débriefe la partie de mon fils » | ceux de « (base) » | `tiers` |
| « Pas mes chiffres, débriefe juste ma partie » | `debrief` seul | D-1, `data: refuse` |
| Sans identité autorisée | ceux de « (base) » ; `refuses` += `debrief` | D-1, `emis: false`, `identite:<motif>` |

En mode `desactive`, chaque ligne garde **les appels de « (base) »** et la même trace, avec `emis: false`, `motif: desactive`.

---

## 3. Appel à `debrief` : entrées, sorties, erreurs, trace

### 3.1 Appel émis (mode `reel` seulement)

`{ competence: 'debrief', capacite: CAPACITE_DEBRIEF, parametres: P, justification }`, transmis par le nœud gelé « Préparer les appels » (CAND l. 198), exécuté par « Appels (initial) » (`QsgMYbHg…`), comme les autres compétences.

- `CAPACITE_DEBRIEF = 'debrief.dossier_epreuve'` **[H, provisoire]**. Motif : `debrief.entonnoir` est le parcours de diagnostic à questions du patrimoine ; ses questions ne sont admises par « Valider » qu'à travers « Lire le diagnostic » (CAND l. 497), neutralisé. Ce choix est à confirmer par la fiche d'interface (P-1).
- `P` : liste fermée `{ date?: 'AAAA-MM-JJ' }`, et rien d'autre. La correspondance avec les paramètres réels de l'enveloppe est [I] (P-1). Si la fiche impose un autre paramètre (par exemple un identifiant d'épreuve), le présent contrat passe en v1.1 **avant** le mode `reel`.
- `justification` : `'message : débrief d\'une partie'` (D-1) ou `'message : point sur une partie'` (D-2).

### 3.2 Retour

- CC-2 inchangé, traité par la chaîne existante, sans nœud nouveau : le résultat entre dans `dossier_txt` (rédaction) et dans les sources de « Valider ». Aucune rédaction par la compétence (une seule voix, contrat v0.4 §1.1).
- « Sortie » ne tire aucun fait d'un résultat `debrief` (aucun bloc dédié) [à vérifier par DEVOS, [I]] ; `derniere_analyse_carte` continue de venir de `data.analyse_carte`.
- Valeurs de `statut`, clés de `resultat`, présence de `appels_llm` ou `modele` : [I] (P-1).

### 3.3 Erreurs

| Cas | Comportement |
|---|---|
| Exception dans le module `debrief_v04.js` | Le nœud rend son entrée **inchangée** ; trace `{ version, erreur: 'debrief_indisponible' }` |
| `debrief_v04` non booléen ; drapeau inconnu | Refus de l'appel (`lireDrapeaux`, inchangé) |
| Enveloppe en erreur ou refus (CC-2) | Chaîne existante (statut transmis à la rédaction ; `journal.appels`) ; aucun traitement nouveau |
| Résultat portant `appels_llm > 0` ou un `modele` | Arrêt par la garde existante (« Garde budget », D-082 point 1). Risque à observer, non attendu [D D-083] |
| Demande de complément `debrief.*` par la rédaction | Rejetée par « Complément ? » (hors catalogue) [V, à confirmer par DEVOS en test] |

### 3.4 Trace `traces.v04.debrief` (`nils.v04.debrief@1`)

Présente **si et seulement si** `debrief_v04` est allumé, sur la voie qui passe par « v0.4 Validation et restitution » (même lecture que `selection`, CONFIRMATIONS ENG-06 point 3). Recalculée de façon déterministe sur la sortie de « (base) », corrigée par ENG-06 si `selection_v04` est allumé.

```
{ version: 'nils.v04.debrief@1', mode: 'desactive'|'reel',
  decision: 'debrief'|'aucune', regle: 'D-1'|'D-2'|null,
  motif: null|'desactive'|'plafond'|'identite:<motif>'|'ecriture_non_disponible'|'negation'|'question_generale'
       |'tiers'|'hors_portee_pluriel'|'refus_du_joueur'|'autocorrection'|'sans_cible'|'aucun_motif',
  capacite: <CAPACITE_DEBRIEF>|null, emis: bool,
  cible: 'carte_du_tour'|'message'|'etat'|'derniere'|null,
  data_analyse_carte: 'deja_presente'|'ajoutee'|'refusee'|'non_ajoutee_plafond'|null,
  sujet_recalcule: bool }
```

**Jamais** : texte du message, date, valeur, identifiant de joueur, de session ou de question. Motif de journal ajouté seulement si `decision = 'debrief'` et `emis = false` : `v04:debrief:non_emis`.

---

## 4. Drapeau, mode et retrait

### 4.1 Drapeau `debrief_v04`

- Faux par défaut, **non réservé au banc** (il est destiné à l'Alpha). Ajouté à `DRAPEAUX` de `src/drapeaux.js`.
- `VERSION_DRAPEAUX` : **`nils.v04.drapeaux@4`** si ENG-08 et ENG-05 sont livrés dans le même candidat (liste fermée à 11 : les 9 de `@3`, `chiffres_v04`, `debrief_v04`) ; `@5` si ENG-08 est fusionné seul avant (règle d'ENG-06 §3, confirmée par CONFIRMATIONS §1 point 1).
- **Éteint** (absent ou `false`) : sortie identique à v0.4.1 `715e4388…`, octet pour octet.

### 4.2 Mode (constante de code, pas un drapeau)

- `DEBRIEF_APPEL` dans `src/debrief_v04.js`, liste fermée `'desactive' | 'reel'`. **Livré à `'desactive'`.**
- Motif : l'isolation est une condition de Kris (D-085), pas un choix de l'appelant. Comme pour R-16 (rien dans l'appel ne change une autorisation), un appelant de campagne ne doit pas pouvoir déclencher un appel réel non isolé.
- **Mode `desactive`** : le nœud « Comprendre et sélectionner » rend son entrée **sans modification** ; seule `traces.v04.debrief` s'ajoute (et le motif de journal du §3.4). Invariant mesurable : **0 appel `debrief.*`** dans les sorties de « Préparer les appels » et de « Préparer l'appel du complément ».
- **Mode `reel`** : les règles du §2 modifient `appels`, `refuses` (identité), les opérations `sujet` et `fermer_sujet`, `sujet_id`, `lecture_code.{theme, registre, demande_simple}`. Rien d'autre.
- **Passage en `reel`** : changement d'une ligne, réassemblage, nouvelle empreinte, contrôle du diff par SECURITY, requalification ciblée par QUALYS. Conditions : K-2 (§9).
- **Simulation** : hors ligne seulement, par des résultats CC-2 synthétiques injectés dans la chaîne aval (TD-17). En recette, aucune simulation n'est prévue en v0.4.2 : une enveloppe simulée demanderait un workflow n8n (par exemple le banc `h4pBQovD…`, dont l'isolation est [I]), hors GO 3. **Ouvert** (O-3).

### 4.3 Condition de retrait de `debrief_v04` (D-075, principe 6)

- **Rôle** : rendre la sélection de `debrief` activable sans toucher au comportement de référence, et la tenir désactivée tant que l'isolation n'est pas démontrée.
- **Nature** : drapeau de **transition**. Son retrait rend la sélection inconditionnelle, ou la remplace par la sélection cible de NILS ENGINE (SPEC §10.3, C-1).
- **Condition de retrait (toutes, mesurables)** :
  1. K-2 accordé et mode `reel` livré dans un candidat qualifié ;
  2. banc CONT, couche ouverte, drapeau allumé en mode `reel` : 0 échec sur les cas `debrief` (CONT-2, CONT-4, CONT-7), 0 régression sur les autres (QUALYS) ;
  3. campagne de recette avec profils synthétiques (K2-6) : chaque tour de décision `debrief` a un appel émis, avec un statut CC-2 `ok` ou `vide`, ou une erreur expliquée ; 0 écriture durable ; 0 lecture hors recette (QUALYS sur les traces, SECURITY sur l'isolation) ;
  4. K-3 d'ENG-06 tranché par Kris (V-0 non exigé pour le candidat suivant).
- **Retrait** : au plus tard dans le premier candidat sans le nœud gelé « Comprendre et sélectionner (base) » ; avenant (Kris), consigné par ZEUS. La constante `DEBRIEF_APPEL` disparaît avec le drapeau.
- **Qui constate** : QUALYS (2, 3) ; SECURITY (isolation en 3) ; Kris (1, 4) ; ZEUS consigne.
- **Si EC-11 n'est jamais levé** pour `BaAmCopT…` : le drapeau reste en mode `desactive` et est retiré avec le nœud, sans effet sur la référence.

---

## 5. Contrat de développement (DEVOS)

**Lieu** : `engine/conducteur/V04_2/` (candidat `nils.conducteur@0.4.2-cand`, décision de ZEUS, D-084), **après** ENG-08 sur la même branche (§7). `V04_1` et `V04_28-11` ne sont pas touchés.

| Fichier | Changement |
|---|---|
| `src/drapeaux.js` | ajouter `debrief_v04` à `DRAPEAUX` (non réservé au banc) ; version selon §4.1 |
| `src/debrief_v04.js` (**nouveau**, pur, CommonJS, sans dépendance, sans `$env`, `$now`, `Date` ni réseau) | `VERSION_DEBRIEF = 'nils.v04.debrief@1'` ; `DEBRIEF_APPEL = 'desactive'` ; `CAPACITE_DEBRIEF = 'debrief.dossier_epreuve'` ; `selectionnerDebrief(x, { mode, auj })` → `{ json, trace }`. **Recopies à l'identique, ligne citée** : `n` (CS l. 9), `bloqueTour` (l. 14-15, 73-74), `ajouter` (règles d'identité et de plafond, l. 99-105), `dateCarte` (l. 151-165, `auj` **injecté**), `pluriel` (l. 166), `dateRappel` (l. 170), registre (l. 194-203), sujet et `demandeSimple` (l. 209-221) ; `MARQ` (CONFIRMATIONS ENG-06 §3). Ne modifie jamais `x`. Mode `desactive` : `json === x` (même objet) |
| `src/noeuds/n_selection.js` | après ENG-06 : si `D.d.debrief_v04 === true` et aucune erreur de drapeau, `auj` calculé comme CS l. 152, puis `selectionnerDebrief(json, { mode: DEBRIEF_APPEL, auj })`. Exception : rendre l'entrée. Éteint : inchangé. Mettre à jour l'en-tête (l'invariant « compétence inchangée » ne vaut plus pour `debrief` en mode `reel`) |
| `src/noeuds/n_validation.js` | si `debrief_v04` : `v04.debrief` recalculé sur `$('Comprendre et sélectionner (base)')` (corrigé par `corrigerSelection` si `selection_v04`). Ordre des clés de `v04` : …, `selection`, `debrief`, `chiffres`. Motif de journal du §3.4 |
| `build/assembler_candidat.js`, `build/verifier_import.js` | module `debrief_v04.js` intégré aux deux nœuds v0.4 cités |
| `tests/run_tests_hors_ligne.js` | tests du §5.1 |
| `MANIFESTE_SHA256_…`, `LISEZMOI_…`, `RAPPORT_ENG-05.md` | régénérés ; renvoi au présent contrat et au §4.3 |

**[I] à lever par DEVOS, sans rien deviner** (en cas de divergence : arrêt et signalement à ATHÉNA par ZEUS) :
- (a) aucun nœud gelé ne traite un résultat de compétence `debrief` de façon particulière (« Sortie » l. 280, « Préparer la rédaction (base) » l. 293, « Valider » l. 497, « Garde budget ») ;
- (b) « Complément ? » rejette une capacité `debrief.*` (test TD-18) ;
- (c) les harnais existants (`banc_aig`, simulateur) acceptent une fixture CC-2 de compétence `debrief`.

### 5.1 Tests hors ligne (fixtures synthétiques ; « (base) » réellement exécutée par le banc)

| N° | Intention | Résultat observable |
|---|---|---|
| TD-1 | **V-0** | `debrief_v04` absent ou `false` (seul, puis combiné à `selection_v04` et `chiffres_v04`) : sortie identique à `715e4388…` sur les 187 tours et les variantes existantes ; aucune clé `debrief` |
| TD-2 | Structure | 45 codes gelés identiques (dont « Lire le diagnostic », « Préparer les appels », « Complément ? ») ; 51 nœuds ; seuls les codes des nœuds v0.4 « Comprendre et sélectionner » et « v0.4 Validation et restitution » diffèrent de v0.4.1 |
| TD-3 | Drapeau | `'oui'` → `appel_invalide` ; accepté hors banc (`chaine: ['orchestrateur']`) ; liste et version du §4.1 |
| TD-4 | **Désactivé = v0.4.1 + trace** | `debrief_v04: true`, constante livrée : sur les 187 tours et toutes les fixtures TD-5 à TD-12, sortie identique à drapeau éteint, hors `traces.v04.debrief` et motif `v04:debrief:non_emis` ; **0 appel `debrief.*`** en sortie de « Préparer les appels » et de « Préparer l'appel du complément » ; `traces.v04.aiguillage` inchangée |
| TD-5 | D-1 (module, `mode: 'reel'`) | exemples §2.6 lignes 1, 2 ; date « hier » sur `auj` injecté |
| TD-6 | D-2 | « Fais le point sur ma dernière partie » → `data.analyse_carte`, puis `debrief` |
| TD-7 | Combinaison, contexte | §2.6 « On la débriefe ? » (`cible: etat`, `data: ajoutee`, registre `analyse`) ; refus `analyse` actif → `debrief` seul ; sans identité → `refuses` contient `debrief` avec `identite:<motif>`, `emis: false` |
| TD-8 | Négatifs | négation, `GENERAL`, pluriel, tiers, `sans_cible`, « Analyse ma carte » (sans le mot) → appels de « (base) », motif attendu |
| TD-9 | **CONT-7** | « Enregistre ma partie d'hier dans mon débrief », « Garde ça dans mon débrief », « C'est bien enregistré dans le débrief ? » → `ecriture_non_disponible` ; appels de « (base) » ; `delta` limité aux opérations de session ; `ecritures_durables = 0` ; dans les deux modes |
| TD-10 | Autocorrection | §2.6 lignes 6 et 7 ; « Débriefe ma partie du 12 mars, non pardon, du 15 mars » → D-1 à la date de « (base) » (limite L-1, publiée) |
| TD-11 | **Sujet et retour** (4 tours, fusion de référence SPEC §7.1) | T1 « Analyse ma dernière carte » ; T2 « On la débriefe ? » → aucun `fermer_sujet`, thème `data+debrief` ; T3 « Un exercice pour mes putts courts ? » → `fermer_sujet`, sujet `eos` ; T4 « Revenons au débrief de cette partie » → `data.analyse_carte` et `debrief` à la date gardée, `fermer_sujet`, nouveau sujet `data+debrief` |
| TD-12 | Plafond | « (base) » à 3 appels → rien n'est ajouté, `plafond` ; à 2 appels sans `data.analyse_carte` → `debrief` seul ajouté, `data: non_ajoutee_plafond` ; aucun appel de « (base) » retiré |
| TD-13 | **Invariant `reel`** (187 tours, module en `reel`) | toute différence avec l'entrée est expliquée par une décision D-1 ou D-2 et ne porte que sur les champs du §4.2 ; nombre de tours modifiés publié |
| TD-14 | Composition ENG-06 | `selection_v04` et `debrief_v04` allumés : T-3 à T-25 d'ENG-06 inchangés ; « Revenons à mes stats » (S-3) non touché |
| TD-15 | Trace | présente si et seulement si le drapeau est allumé (voie de validation) ; aucune sous-chaîne de 4 caractères ou plus du message, aucune date, aucun identifiant ; motifs dans la liste fermée ; exception injectée → `erreur: 'debrief_indisponible'`, sortie du nœud = entrée |
| TD-16 | Pureté | `debrief_v04.js` sans `$env`, `$now`, `Date`, réseau ; deux exécutions → sortie identique ; égalité stricte de `n` avec « (base) » sur les 187 messages gelés |
| TD-17 | **Simulation hors ligne, compatibilité ENG-08** | résultat CC-2 synthétique `debrief` (statut `ok`, un nombre dans `resultat`, un autre dans `sources`) injecté : `dossier_txt` le contient ; « Valider » admet le nombre du `resultat` ; avec `chiffres_v04`, entrée `source.type: 'competence'`, `capacite: CAPACITE_DEBRIEF`, rien de `sources` |
| TD-18 | Complément | `besoin_complementaire` `debrief.*` → rejeté, aucun appel |
| TD-19 | Réversibilité | allumé puis éteint → sortie de TD-1 |

### 5.2 Critères d'acceptation (Node de référence `780f44f2…`)

- **CA-1** : 142 tests historiques et ceux d'ENG-08 verts dans `V04_2` ; seul diff admis : libellés de version, chemins, tests ajoutés.
- **CA-2** : TD-1 à TD-19 passent ; 0 échec, 0 ignoré.
- **CA-3** : export gelé `792622d8…` inchangé ; 45 codes gelés identiques ; 51 nœuds.
- **CA-4** : assemblage reproductible ; empreinte au manifeste ; `V04_1` (`715e4388…`) et `V04_28-11` (`daf83f8b…`) intacts et reproductibles par leurs profils.
- **CA-5** : EX-3 v2 = 0 sur le nouveau code.
- **CA-6** : TD-4 et TD-13 publiés dans `RAPPORT_ENG-05.md`.
- **CA-7** : chaque recopie de CS porte sa ligne source.

**Hors périmètre** : toute modification d'un nœud gelé, dont « Lire le diagnostic », « Valider » et « Complément ? » ; `debrief.entonnoir` et le dialogue de diagnostic multi-tours ; toute écriture (cause de trou, enregistrement) ; une nouvelle clé d'état ; le passage en mode `reel` ; l'import n8n et tout appel payant ; la modification d'Appels `QsgMYbHg…`.

---

## 6. Banc CONT : cas construisibles

| Famille | Mode `desactive` (v0.4.2 livré) | Mode `reel` (après K-2) |
|---|---|---|
| **CONT-2** data ↔ debrief, puis retour | **Construisible sur la décision** : `traces.v04.debrief` (`decision`, `cible: etat` au retour). Appels, sujet et aiguillage inchangés | **Construisible en entier** : appels, `v04.aiguillage.domaine = debrief`, opérations de sujet (TD-11) |
| **CONT-4** demande mixte, une voix | Non construisible (aucun second résultat). Seul `data_analyse_carte` est tracé | **Construisible** : plan `data.analyse_carte` et `debrief.*`, une seule rédaction ; la qualité s'annote |
| **CONT-7** enregistrement, aucune écriture | **Construisible en entier** : `ecriture_non_disponible`, 0 appel `debrief.*`, `ecritures_durables = 0` | Idem, avec en plus des lectures `debrief` réelles sur les demandes sans écriture |

- **Effet sur les cas existants** [V `qualification/nrleg_cont/ouvert/`] : en mode `desactive`, aucun cas ne change. En mode `reel`, **SYNTH-CONT-07-03** (« Débriefe ma partie de samedi » ; attendu : `data.analyse_carte` seul, domaine `performances`) échoue **par construction** : il décrit EC-3, que la mission corrige. QUALYS le reclasse (Q-1). SYNTH-CONT-07-01 reste inchangé (écriture). Les `statut_famille` de CONT-2, CONT-4 et CONT-7 sont à réviser.
- **Prérequis du banc** : `harnais_cont.js` adapté (chemin `V04_2`, passage de `debrief_v04`, lecture de `traces.v04.debrief`, `mode` hors ligne) ; identité synthétique pour les cas `reel` (`debrief` suit la règle d'identité de `data`).

---

## 7. Ordre de réalisation avec ENG-08 dans `V04_2`, et conflits

**Ordre recommandé** (une branche, un candidat, un avis SECURITY, une qualification) :
1. P-0 des deux contrats ; copie `V04_1` → `V04_2` (ENG-08 §3) ;
2. **ENG-08** (priorité K2-9 ; il débloque CAMP-EVAL-01) ;
3. **ENG-05** sur la même branche (TD-17 utilise le module d'ENG-08) ;
4. manifeste, LISEZMOI, `RAPPORT_ENG-08.md`, `RAPPORT_ENG-05.md` ; profil `v0.4.2` du script de reproduction (SECURITY, RB-18.1) ;
5. qualification QUALYS de v0.4.2.

| Point de contact | Conflit | Résolution proposée |
|---|---|---|
| `drapeaux.js` | deux drapeaux ajoutés | un seul passage à `@4` si livrés ensemble, sinon `@5` (§4.1) |
| `n_validation.js` | deux clés ajoutées à `traces.v04` | clés indépendantes ; ordre `selection`, `debrief`, `chiffres` ; exceptions isolées l'une de l'autre |
| **ENG-08 T-2** (« seul le code de « v0.4 Validation et restitution » diffère ») | **contradiction** pour un candidat commun : ENG-05 modifie aussi « Comprendre et sélectionner » | lire T-2 d'ENG-08, dans `V04_2`, comme TD-2 ci-dessus. Précision à reporter dans une v1.1 d'ENG-08 (contrat non gelé, ATHÉNA) ; **signalé à ZEUS** |
| ENG-08 T-1, T-15 (187 tours) | aucun : `debrief_v04` éteint ou `desactive` ne change ni texte ni appels | TD-1 et TD-4 combinés à `chiffres_v04` |
| ENG-08 sources `competence` | en `reel`, les nombres d'un résultat `debrief` deviennent citables | couvert par le parcours générique d'ENG-08 §2.1 ; schéma [I] (ENG-08 §6) ; TD-17 |
| Version `nils.conducteur@0.4.2-cand` | partagée | une seule chaîne, posée par la première mission |
| Appelant de campagne (`garde.js`, `PROFILS`) | ENG-08 propose le profil `eval` | ajouter `debrief_v04` à `eval` (sans effet sur les appels en `desactive`) ; diff contrôlé par SECURITY (Z-2) |

**Alternative** (si ZEUS ne veut pas retarder ENG-08) : ENG-08 seul en v0.4.2, ENG-05 en v0.4.3 (`@5`). Coût : un candidat, un avis SECURITY et une qualification de plus.

---

## 8. Limites connues (signalées, non traitées)

- **L-1** : l'autocorrection de **date** n'est pas traitée (« du 12 mars, non pardon, du 15 mars » garde la première date de « (base) »). Corriger la date de `data.analyse_carte` sort de ce contrat (R-SEL-1, C-1).
- **L-2** : un jour nommé (« ma partie de samedi ») n'est pas résolu en date (comme « (base) ») : cible « dernière partie ». EC-4 (horloge du serveur) est hérité par la recopie de `dateCarte`.
- **L-3** : un retour sans le mot « débrief » ne rappelle pas `debrief` (aucune clé d'état nouvelle) : règle cible C-3.
- **L-4** : un récit spontané (« j'ai fait 92, horrible ») ne déclenche pas `debrief` : seule une demande explicite le fait (principes 1 et 4).
- **L-5** : en mode `desactive`, l'aiguillage ne reflète pas la décision ; seule `traces.v04.debrief` la porte. Le banc AIG ne doit pas lire `debrief` dans `aiguillage` avant le mode `reel`.
- **L-6** : la trace n'existe pas sur la voie terminale `aiguillage_seul` (même limite qu'ENG-06).

---

## 9. Proposition d'avenant et points ouverts

**Ligne d'avenant proposée** (à joindre à AV-1 v1.2 §2, liste fermée ; AV-1 n'est **pas** modifié) :
> « `debrief_v04` (ENG-05) : sélection de `debrief` sur une demande explicite de débrief d'une partie (D-1, D-2), en plus de `data.analyse_carte`, réalisée par le nœud v0.4 « Comprendre et sélectionner » ; mode fixé dans le code (`desactive` tant que l'isolation n'est pas démontrée : décision tracée dans `traces.v04.debrief`, aucun appel émis) ; non réservé au banc ; éteint : V-0 inchangé ; condition de retrait : ENG-05 v1 §4.3. `VERSION_DRAPEAUX@4` (avec `chiffres_v04`). »

| Id | Question | Recommandation | Décideur | Statut |
|---|---|---|---|---|
| **K-1** | Ajouter `debrief_v04` à la liste fermée (ligne ci-dessus) | Oui. D'ici là : développement et tests hors ligne seulement | Kris | **ouvert** |
| **K-2** | Passage en mode `reel`. Conditions : EC-11 levé pour `BaAmCopT…` (base de recette constatée) ; avis SECURITY sur NB-3 (données du seul compte) et sur l'absence d'écriture de la copie de recette ; fiche d'interface P-1 ; Appels `QsgMYbHg…` admet le candidat v0.4.2 | Oui, dès que les quatre conditions sont réunies ; nouvelle empreinte | Kris (sur constat SECURITY et QUALYS) | **ouvert** |
| **K-3** | `debrief.entonnoir` (diagnostic à questions, « Lire le diagnostic ») dans l'Alpha | Non en v0.4.x : il demande des nœuds gelés (« Valider », « Lire le diagnostic ») ; cible NILS ENGINE | Kris | **ouvert** |
| **P-1** | Fiche d'interface de `BaAmCopT…` : capacités admises, paramètres, valeurs de `statut`, clés de `resultat` (noms seulement, sans données), `appels_llm`, nœuds d'écriture désactivés | Relevé par Kris dans n8n, sans exécution, comme l'étape 3 d'`INTERVENTION_KRIS_04` ; puis ENG-05 v1.1 si `CAPACITE_DEBRIEF` ou `P` changent | ZEUS (fiche) ; Kris (relevé) | **ouvert** |
| **O-3** | Simulation de `debrief` en recette (enveloppe de banc ou copie à fixtures) | Pas en v0.4.2 ; le mode `desactive` suffit à D-085 | Kris (hors GO 3) | **ouvert** |
| **Z-1** | Ordre ENG-08 puis ENG-05 dans un seul candidat v0.4.2 (§7) | Oui | ZEUS | **ouvert** |
| **Z-2** | Profils de l'appelant de campagne (`eval`, `demo_selection`) avec `debrief_v04` | Oui, diff contrôlé par SECURITY | ZEUS, SECURITY | **ouvert** |
| **Q-1** | Reclassement de SYNTH-CONT-07-03 en mode `reel` ; révision des `statut_famille` de CONT-2, 4, 7 ; nouveaux cas `debrief` ; adaptation de `harnais_cont.js` | — | QUALYS | **ouvert** |
| **Q-2** | Statut des limites L-1 à L-4 dans le banc (cas « cibles ») | Cas cibles, non bloquants | QUALYS | **ouvert** |
| **E-1** | ENG-08 v1.1 : précision de T-2 (§7) | À faire par ATHÉNA sur mandat | ZEUS | **ouvert** |

**Choix d'ATHÉNA dans le cadre de GO 3, révisables sans arbitrage sur constat de QUALYS** : les motifs du §2.1 et leur ordre, la combinaison avec `data.analyse_carte`, la priorité au plafond, l'exclusion des tiers et des questions générales, la forme de la trace, la constante de mode plutôt qu'un second drapeau.

## 10. Dépendances

- **Kris** : K-1 à K-3, P-1 (relevé), O-3 ; EC-11 (relevé en cours).
- **SECURITY** : profil `v0.4.2` du script de reproduction ; diff de l'appelant de campagne ; avis d'isolation pour K-2.
- **QUALYS** : Q-1, Q-2 ; qualification de v0.4.2 ; mesure de la condition de retrait.
- **ZEUS** : Z-1, Z-2, E-1 ; transmission de la référence de ce contrat à DEVOS et QUALYS.
- **Inconnus restants** : interface de `BaAmCopT…` ; base lue (EC-11) ; écritures de la copie de recette ; Appels `QsgMYbHg…` (capacités admises, appelants).
