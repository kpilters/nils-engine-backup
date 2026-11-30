# ENG-06 — Contrat de correction de la sélection (principes D-075 1 et 5), candidat v0.4.1

- **Version** : v1.1, 30/11/2026. **Auteur** : ATHÉNA. **Cadre** : GO 3 (D-070), constats de D-073, **doctrine D-075**, mandat de ZEUS D075-PRINCIPES du 30/11/2026.
- **Remplace** : `CONTRAT_CORRECTION_SELECTION_v1.md` (v1, inchangée). Aucune ligne de la v1 n'a été implémentée à la date de rédaction [D ZEUS : ENG-02 en cours, ENG-06 ensuite].
- **Changements par rapport à la v1** :
  1. **R-SEL-1** (principe 1) généralise R-8.1 : l'héritage par le contexte est écarté quand le message nomme une autre cible **de la même compétence**. Trois points d'application : S-1 (exercice servi, inchangé), **S-3** (retour à la carte, compétence `data`, nouveau), **S-4** (diagnostic EOS ouvert, nouveau).
  2. **R-5.1 réécrite** (principe 5) : disponibilité, habitude, engagement et contrainte sont distingués ; ce qui est posé, où, et ce qui ne l'est pas.
  3. Tests T-9 et T-10 réécrits, T-16 à T-23 ajoutés ; invariant de T-11 révisé ; CA-8 ajouté.
  4. **§7 : condition de retrait de `selection_v04`** (principe 6).
  5. **§8 : ce qui dépasse ENG-06**, signalé pour une mission suivante, non ajouté.
- **Statut** : contrat de développement, **non gelé**. Il ne modifie aucun contrat gelé. Le §6 propose une ligne d'avenant, que Kris arbitre.
- **Statuts** : [V] lu par ATHÉNA dans le dépôt (lignes citées) ; [D] déclaré par une source ; [I] inconnu. ATHÉNA n'a exécuté **aucun** code ni test.
- **Abréviations** : **CS** = extrait `docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/CONDUCTEUR_28-11/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js` ; **GEL** = `engine/conducteur/CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json` (`792622d8…`) ; **CAND** = `engine/conducteur/V04_28-11/candidat/workflow_conducteur_v0_4_0_cand.json` ; **V04_1** = `engine/conducteur/V04_1/` ; **SPEC** = `preparation/ENG-03/SPEC_CONTINUITE_v1_1.md`.

---

## 1. Défauts confirmés sur le code [V]

Les lignes citées sont **identiques** dans CS, dans GEL (l. 625, `jsCode` du nœud) et dans CAND (l. 121).

**F-1 : la reprise d'exercice ignore le secteur nommé** (v1 §1, inchangé).
- CS l. 133-135 : `exSuivi = exServis.find(f => sect && f.cle === 'eos_exercice_' + sect[1]) || exServis[exServis.length - 1]`. Un secteur nommé sans exercice servi reprend le **dernier** exercice servi. CS l. 139 appelle `eos.consulter` avec ses paramètres ; CS l. 181 saute la branche normale.
- Trace : SYNTH-CONT-08-04 (putting servi, « Montre moi l'exercice de bunker » → `PUT-00`).
- Variante : la clé est le secteur, pas le symptôme (`PJ-17` servi, « l'exercice de bunker » reprend `PJ-17`).

**F-2 (nouveau) : une correspondance à une question de diagnostic l'emporte sur un autre secteur nommé.**
- CS l. 119 : la question ouverte est appariée au message, sans regarder le secteur nommé. CS l. 128 pose `repondre`, l. 137 poursuit le parcours de la question, l. 181 interdit tout autre appel EOS.
- Effet : diagnostic putting ouvert ; « donne-moi un exercice de bunker » qui partage une racine avec une réponse attendue poursuit le diagnostic putting et ferme la question avec une réponse que le joueur n'a pas donnée.

**F-3 (nouveau) : « revenons » ou « reviens » rappelle la carte, même quand le message nomme une autre cible `data`.**
- CS l. 169 : `retourCarte` est vrai sur « revenons » ou « reviens » dès qu'une carte a été analysée. CS l. 171-172 : `if (… retourCarte) … else if (besoinsData || mObj)`. La demande explicite (« revenons à mes stats », « reviens sur où je perds des coups ») n'est jamais servie.

**F-4 (élargit `L.dispos`) : disponibilités confondues avec habitudes, engagements et contraintes.**
- CS l. 31 : alternatives `le ` et `les ` mortes (double espace impossible, CS l. 9).
- CS l. 31, 54 : « je **peux** pas le mardi » et « je suis pas **dispo** le mardi » posent `disponibilites: ['mardi']` (sens inversé) ; « dispo le mardi mais pas le jeudi » pose `['mardi','jeudi']` (tous les jours du message) ; « je joue le samedi » (habitude) pose une disponibilité.
- CAND l. 510 : une clé `disponibilites` présente fait signaler toute nouvelle question sur les disponibilités (« ne les redemande pas »). Une confusion se propage donc au contrôle.

---

## 2. Règles attendues (complètent R-5, R-8 et R-9 de la SPEC)

Elles s'appliquent **seulement** si le drapeau `selection_v04` est allumé (§3). Drapeau éteint, R-5, R-8 et R-9 restent ceux de la v0.3.2.

### R-SEL-1 (principe 1). Le contexte complète le message, il ne le remplace pas

**Règle.** Un paramètre ou un appel **hérité du contexte** (exercice servi, diagnostic ouvert, carte analysée) n'est employé que si le message du tour ne nomme pas **explicitement une autre cible de la même compétence**. Quand il en nomme une, l'appel hérité est remplacé, **à la même position**, par l'appel que le message demande. Le contexte reste employé pour ce que le message ne dit pas (principe 2).

**Points d'application dans « Comprendre et sélectionner »** :

| Héritage (CS) | Compétence | Statut v0.4.0 | Règle v1.1 |
|---|---|---|---|
| Exercice servi, l. 133-139 | `eos` | Viole P1 (F-1) | **R-8.1 (S-1)**, inchangée |
| Diagnostic ouvert apparié, l. 116-119, 137 | `eos` | Viole P1 (F-2) | **R-8.2 (S-4)** |
| Relance de diagnostic, l. 120-125, 138 | `eos` | Respecte P1 (`memeSecteur`, l. 123) | — |
| Retour à la carte, l. 169-171 | `data` | Viole P1 (F-3) | **R-9.1 (S-3)** |
| Index corrigé et sujet de préparation, l. 178 | `data` | Respecte P1 et P2 (ajout, pas substitution) | — |
| Secteur prioritaire, l. 187-191 | `eos` | Respecte P2 (seulement sans secteur, ni technique, ni demande de compréhension) | — |
| Calendrier, l. 141-142 | `calendrier` | Respecte P1 (paramètres = message) | — |
| `memoire.lire` | `memoire` | Sans objet (décidée par l'appel, R-14.2) | — |
| Refus actifs, l. 14-15, 74 | toutes | **Viole P1** (aucune levée) | **Hors ENG-06** (§8) |

**Invariant commun à S-1, S-3 et S-4** : la compétence des appels est inchangée. Le thème, le sujet (`sujet`, `fermer_sujet`, `sujet_id`), le registre, `lecture_code` et `refuses` sont donc **identiques** à ceux de « (base) ». Toute correction qui changerait de compétence est hors périmètre (§8).

### R-8.1 (S-1). Reprise d'un exercice servi quand le message nomme un secteur ou un exercice

Inchangée par rapport à la v1 (§2 de la v1, tableau a-d et précisions), rappelée ici :
- **Champ** : seulement si la reprise de CS l. 135 a eu lieu (appel `eos.consulter` dont la justification commence par `'suite : exercice '`, produite seulement par CS l. 139). Pas de S-1 si un diagnostic a été poursuivi ou relancé, ni pour une suite, une clôture ou un refus.
- `sec`, `sym` = `lecture_code.secteur`, `lecture_code.symptome` ; `gen(sec)` = `PUT-00` ou `PJ-00`.
- (a) `sec = null` : reprise du dernier exercice (inchangé). (b) `eos_exercice_<sec>` existe avec `parametres.symptome` nul, égal à `sym`, ou `sym = gen(sec)` : reprise de cet exercice (inchangé). (c) aucun `eos_exercice_<sec>` : **pas de reprise**, `eos.consulter { intention: 'sentrainer', symptome: sym, index }`. (d) `sym ≠ gen(sec)` et exercice du secteur avec un autre symptôme non nul : comme (c).
- `index` = `fait('index') ?? null` ; justification `'message : exercice ' + sec`. Même position ; rien d'autre ne change.

### R-8.2 (S-4). Diagnostic ouvert face à un autre secteur nommé avec une demande

**Champ.** « (base) » contient un appel `eos.consulter` dont la justification commence par `'réponse à la question EOS '` (CS l. 137), et `ops_code` contient l'opération `repondre` correspondante (CS l. 128). Soit `q` cette question (retrouvée par son `id` dans `session.questions`) et `sq = (q.secteur && q.secteur !== 'autre') ? q.secteur : secteurDe(q.symptome)` (CS l. 115, 122).

**Conditions (toutes)** : `sq` non nul ; `sec` non nul et `sec ≠ sq` ; le message porte une demande : `veutExercice || L.programme || veutComprendre` (CS l. 88-89, `L` lu dans `lecture_code.L`) ; `!L.emotion` ; `lecture_code.refus_ce_tour` vide ; `mSecteurRefus` (CS l. 67) nul.

**Décision.**
1. L'opération `repondre` de `q` est **retirée** de `ops_code` : la question **reste ouverte**, ce qui permet d'y revenir (principe 3 ; R-8, relance au tour suivant).
2. L'appel est remplacé, à la même position, par :
   - si `surExercice` (CS l. 134) et un `eos_exercice_<sec>` existe et satisfait R-8.1 (b) : la reprise de cet exercice (forme de CS l. 139) ;
   - sinon, si `veutExercice || L.programme` : `eos.consulter { intention: 'sentrainer', symptome: sym, index }`, justification `'message : exercice ' + sec` (CS l. 183) ;
   - sinon : `eos.rechercher { question: message, theme: sec }`, justification `'message : question technique ' + sec` (CS l. 184).
3. S-1 ne s'applique jamais à l'appel produit par S-4.

**Hors règle** : un domaine hors secteurs EOS (driver, fers : pas de `sec`) ne déclenche pas S-4 ; le diagnostic garde sa priorité.

### R-9.1 (S-3). Retour à la carte face à une autre cible `data`

**Champ.** « (base) » contient un appel `data.analyse_carte` dont la justification vaut exactement `'retour à la carte analysée'` (CS l. 171).

**Conditions (toutes)** :
- le retour n'a été déclenché que par « revenons » ou « reviens » : `n` ne contient aucun de `/ (ma carte|cette carte|sur la carte|de la carte|ce tour la|cette partie) /` (CS l. 169). Une désignation de la carte est explicite et prime ;
- le message porte une autre cible `data` : `besoinsData || mObj` (CS l. 96 et l. 38, recopiés).

**Décision.** L'appel est remplacé, à la même position, par les appels que CS l. 173-177 auraient produits, dans leur ordre (`data.repartition_scores` ; ou `data.dossier` puis `data.ou_je_perds`), avec les paramètres et justifications de ces lignes (`indexCorrige` lu dans `ops_code` de « (base) », `fait` dans `session.faits`). Le plafond de 3 appels (CS l. 100) s'applique **sans retirer aucun autre appel** de « (base) » : les nouveaux appels `data` sont insérés dans l'ordre jusqu'au plafond, les suivants sont abandonnés (comme `ajouter`, sans entrée dans `refuses`). Un doublon de capacité est ignoré (CS l. 103).

**Hors règle** : « revenons au putting », « reviens sur le calendrier » (autre compétence) : la carte reste rappelée par « (base) ». Correction hors périmètre (§8, changement de thème).

### R-5.1 (S-2, principe 5). Disponibilité, habitude, engagement, contrainte

**Ce que distingue la règle**

| Nature | Exemples | Posé ? | Où | Clé |
|---|---|---|---|---|
| **Disponibilité** : quand il peut | « je suis dispo le mardi », « je peux le jeudi », « le samedi ça me va » | **Oui** | `ops_code`, op `preference` (état de session) | `disponibilites` (clé existante, liste de jours) |
| **Contrainte** : ce qui l'empêche | « je suis pas dispo le mardi », « je peux pas le mardi », « pas le jeudi », « je travaille le samedi », « le samedi je bosse » | **Oui** | `ops_code`, op `preference` | **`indisponibilites`** (nouvelle, liste de jours) |
| **Habitude** : ce qu'il fait d'ordinaire | « je travaille le putting le mardi », « les samedis je m'entraîne au practice », « je joue le dimanche » | **Oui** | `ops_code`, op `preference` | **`habitudes_entrainement`** (nouvelle, liste de jours) |
| **Engagement** : ce à quoi il s'est engagé | « ma compète est le samedi », « j'ai cours le mardi », « je suis inscrit samedi », « le samedi 12 » | **Non** (par le code) | — | — |

**Ce qui n'est jamais posé par S-2** : un engagement (il est daté, a un statut et relève du calendrier ou du carnet, en lecture seule dans l'Alpha ; R-14.6, R-17) ; une heure ou une partie de journée (« le mardi soir » donne `mardi`) ; « le week-end » (pas un jour) ; la distinction ponctuel / récurrent (« ce samedi » et « le samedi » donnent la même liste) ; aucune écriture durable ; **aucune question** (principe 4 : une phrase non classée ne pose rien et ne déclenche rien).

**Classement, par jour.** Pour chaque jour `j` présent (`n.includes(' ' + j)`, comme CS l. 54), avec `ART = '(?:le |les |tous les |chaque |ce |du )?'`, la **première** classe qui correspond l'emporte :

1. **Contrainte** si l'un des motifs suivants correspond sur `n` :
   - `' (?:pas|sauf|jamais|plus|ni|indispo|indisponible|impossible) (?:dispo |disponible |libre |possible )?' + ART + j` ;
   - `' (?:je ne peux pas|je peux pas|je ne pourrai pas|je pourrai pas|je ne pourrais pas|je pourrais pas)(?: [a-z]+){0,2} ' + ART + j` ;
   - `' (?:je travaille|je bosse|je taffe|j ai boulot|je suis au (?:boulot|travail)|je suis pris|je suis occupe) ' + ART + j` (le jour suit **directement** le verbe : « je travaille le putting le mardi » n'y correspond pas) ;
   - `' ' + j + 's? (?:je (?:ne )?(?:peux|pourrai|suis) pas|je bosse|je taffe|je suis au (?:boulot|travail)|je suis pris|je suis occupe|c est (?:pas possible|impossible|mort|complique)|pas possible|impossible|je travaille (?!(?:mon|ma|mes|le|la|les|au|sur|un|une|du|des) ))'`.
2. **Disponibilité** si :
   - `' (?:je peux|je pourrai|dispo|disponible|libre|j ai le temps|j ai du temps|je suis la)(?: [a-z]+){0,4} ' + ART + j` ;
   - ou `' ' + j + 's? (?:je peux|je suis dispo|je suis disponible|je suis libre|c est bon|ca me va|oui) '`.
3. **Engagement** si le message contient `/ (compet\w*|tournoi|grand prix| gp |epreuve|inscri\w*|cours|lecon|rendez vous|rdv|stage|match|interclubs?|prevu|reserve\w*|depart a) /`, ou si `' ' + j + 's? \d'`, `' ' + j + ' prochain'` ou `' ce ' + j` correspond. (Les deux derniers ne jouent qu'après les classes 1 et 2 : « ce samedi je suis dispo » est une disponibilité.)
4. **Habitude** si le message contient `/ (je joue|on joue|je m entraine|on s entraine|je travaille|je fais|je pratique|je vais au (?:practice|golf|club)|d habitude|habituellement|en general|souvent|toujours) /` **et** si `' (?:le|les|tous les|chaque) ' + j` correspond.
5. Sinon : **aucune** classe, rien n'est posé pour ce jour.

Soit `D`, `C`, `H` les listes de jours classés disponibilité, contrainte, habitude (ordre lundi → dimanche) ; `Detat`, `Cetat` les valeurs des préférences `disponibilites` et `indisponibilites` de `session.preferences` (listes vides si absentes).

**Valeurs posées** (op `{ op: 'preference', cle, valeur }`, sémantique de remplacement par clé, comme la fusion de référence, SPEC §7.1) :
- `disponibilites` : `D` si `D` non vide ; sinon, si `C ∩ Detat` non vide, `Detat − C` (une contrainte nouvelle retire le jour des disponibilités connues, principe 1) ; sinon rien.
- `indisponibilites` : `C` si `C` non vide ; sinon, si `D ∩ Cetat` non vide, `Cetat − D` ; sinon rien.
- `habitudes_entrainement` : `H` si `H` non vide ; sinon rien.

**Application à `ops_code`.** Soit `B` l'opération `preference disponibilites` de « (base) », si elle existe (CS l. 54).
- Si l'ensemble des opérations calculées est **exactement** `{ disponibilites: B.valeur }`, rien ne change et aucune correction n'est rapportée.
- Sinon, `B` est **retirée**, puis les opérations calculées sont ajoutées **en fin** d'`ops_code`, dans l'ordre `disponibilites`, `indisponibilites`, `habitudes_entrainement`. Aucune autre opération ne change.
- Une liste vide est posée telle quelle (`Detat − C = []`) : elle dit qu'aucune disponibilité n'est connue. **Limite connue** [V CAND l. 510] : `connu('disponibilites')` est vrai même pour `[]`.

**Portée volontairement limitée (inchangée).** S-2 ne modifie ni `lecture_code.L.dispos`, ni le registre (CS l. 201), ni la branche EOS du secteur prioritaire (CS l. 187).

---

## 3. Où corriger : voie retenue (inchangée)

**Rejeté : modifier « Comprendre et sélectionner »** (nœud gelé, V-0, empreinte `792622d8…`). **Rejeté : corriger en aval** : les nœuds gelés relisent la sélection **par son nom** (`$('Comprendre et sélectionner').first().json`, CAND l. 198, 235, 280, 293, 402, 447, 484, 497, 510, 664, 749, 801, 814, 899 [V]).

**Retenu : renommage, puis nœud v0.4 qui prend le nom, derrière `selection_v04`, éteint par défaut.**
1. Le nœud gelé devient **« Comprendre et sélectionner (base) »**, code, `id` et paramètres identiques.
2. Un nouveau nœud Code **« Comprendre et sélectionner »** est inséré entre « (base) » et « v0.4 Aiguillage ».
3. Il rend `items` **tel quel** si : `v04` absent, `v04.v ≠ 2`, drapeaux en erreur, ou `selection_v04 !== true`. Sinon il applique, dans l'ordre, **S-4, S-1, S-3, S-2**.

**Effet sur V-0** : hors ligne, drapeau éteint, sortie identique à l'entrée sur les 187 tours ; en ligne, aucun appel de modèle ajouté. 50 → **51** nœuds ; deux renommages.

**Effet sur l'empreinte** : nouvelle empreinte v0.4.1, au manifeste ; `V04_28-11` et `daf83f8b…` intacts ; même variante de script que ENG-02 (un seul avis SECURITY, D-069).

**Compatibilité avec ENG-02** : inchangée par rapport à la v1 (même dossier, même version, nœuds et drapeaux distincts ; ENG-02 d'abord, puis ENG-06 sur la même branche ; ENG-02 CA-3 passe de 5 à **6** nœuds ajoutés ; `VERSION_DRAPEAUX` à `@2` une seule fois si les deux missions sont livrées ensemble, sinon au numéro suivant).

---

## 4. Contrat de développement (DEVOS)

**Lieu** : `engine/conducteur/V04_1/`, sur une branche. `V04_28-11` n'est pas touché.

| Fichier | Changement |
|---|---|
| `src/drapeaux.js` | ajouter `selection_v04` à `DRAPEAUX` (non réservé au banc) |
| `src/selection_v04.js` (**nouveau**, pur, CommonJS, sans dépendance) | `VERSION_SELECTION = 'nils.v04.selection@1'` (contrat v1.1). `corrigerSelection(x)` prend la sortie de « (base) » et rend `{ json, corrections }`. **Recopies à l'identique, citées par ligne** : normalisation `n` (CS l. 9), `mObj` (l. 38), `mSecteurRefus` (l. 67), `secteurDe` (l. 115), `exServis` (l. 133), `surExercice` (l. 134), `veutExercice` (l. 88), `veutComprendre` (l. 89, avec `L.detail` lu dans `lecture_code.L`), `besoinsData` (l. 96), branche `data` (l. 173-177). `corrections` : `{ regle: 'S-1', avant: { capacite, symptome }, apres: { capacite, symptome } }` ; `{ regle: 'S-4', avant: { capacite, symptome }, apres: { capacite, symptome } , question_ouverte: true }` ; `{ regle: 'S-3', avant: { capacite }, apres: [capacite…] }` ; `{ regle: 'S-2', cles: [cle…], retire_base: bool }`. `x.lecture_code.erreur` ou `x.valide === false` : rien. Ne modifie jamais `x` en place |
| `src/noeuds/n_selection.js` (**nouveau**) | lit `$('Appel du conducteur')` et `lireDrapeaux`. Rend `$input.all()` tel quel dans les cas du §3, point 3. Sinon, `[{ json: corrigerSelection(x).json }]`. **N'ajoute aucune clé** au json |
| `src/noeuds/n_validation.js` | si `selection_v04` est actif : `traces.v04.selection = { version, corrections }`, recalculé sur `$('Comprendre et sélectionner (base)')`. **Aucun texte de message, aucun nom de jour, aucune valeur de préférence, aucun identifiant de question.** Absent sinon |
| `build/assembler_candidat.js` | renommer le nœud gelé en « (base) » ; insérer « Comprendre et sélectionner » (module `selection_v04.js`) entre « (base) » et « v0.4 Aiguillage » |
| `tests/run_tests_hors_ligne.js` | `AJOUTS`, `RENOMME`, court-circuit des connexions, tests du §4.1 |
| `MANIFESTE_SHA256_v0_4_1_cand.txt`, `LISEZMOI` | régénérés ; le LISEZMOI renvoie au présent contrat et au §7 (condition de retrait) |

**[I] à lever par DEVOS, sans rien deviner** :
- aucun code gelé ne lit « Comprendre et sélectionner » **avant** le nouveau nœud (liste à établir sur CAND) ;
- `banc_aig.js` et les tests V-0 exécutent la chaîne **du GEL** ; vérifier qu'aucun test ne lit la chaîne du candidat par l'ancien nom ;
- la forme exacte d'une question `eos_diagnostic` dans `session.questions` (`id`, `secteur`, `symptome`) telle que posée par « Sortie » (CAND l. 280), pour S-4 ;
- qu'aucun nœud gelé ne rejette une `preference` de clé inconnue du code (`indisponibilites`, `habitudes_entrainement`) : « Sortie » recopie `ops_code` (`const delta = [...x.ops_code]`, CAND l. 280 [V]) ; la fusion T3 réelle est [I] (SPEC §7.1).

En cas de divergence, DEVOS s'arrête et le signale à ATHÉNA par ZEUS.

### 4.1 Tests (hors ligne, fixtures synthétiques, sortie réelle du code de « (base) » exécuté par `banc_aig`)

**V-0 et structure** (inchangés)

| N° | Test |
|---|---|
| T-1 | **V-0** : sortie du nouveau nœud = entrée sur les 187 tours gelés, pour les 4 variantes existantes et `selection_v04: false` explicite |
| T-2 | **Structure** : 45 codes gelés identiques, renommage compris ; exactement les nœuds ajoutés attendus ; connexions gelées retrouvées après court-circuit et annulation des 2 renommages |

**S-1, R-8.1** (inchangés) : **T-3** SYNTH-CONT-08-04 éteint (`PUT-00`, défaut reproduit) et allumé (`PJ-11`, aucun `PUT-00`) ; **T-4** (b) putting → putting = « (base) » ; **T-5** (a) sans secteur = « (base) » ; **T-6** (d) et (b) `PJ-17`/`PJ-11`/`PJ-00` ; **T-7** priorité du diagnostic **même secteur** = « (base) » ; **T-8** refus (« pas d'exercice de bunker », `refus-exercice` actif) = « (base) », **y compris pour S-4**.

**S-4, R-8.2**

| N° | Test |
|---|---|
| T-16 | Question `eos_diagnostic` ouverte, secteur putting, dont une réponse partage une racine avec le message ; message « Donne-moi un exercice de bunker » contenant cette racine. Éteint : poursuite du diagnostic putting et `repondre` (défaut F-2 reproduit). Allumé : un seul `eos.consulter { intention: 'sentrainer', symptome: 'PJ-11', index }`, **aucun** `repondre` pour cette question, `ops_code` sinon identique |
| T-17 | Même état, message nommant **putting** : sortie = « (base) ». Même état, message sans demande (`veutExercice`, `L.programme`, `veutComprendre` faux) : sortie = « (base) » |
| T-18 | Composition : exercice `PJ-11` servi et diagnostic putting ouvert ; « l'exercice de bunker » apparié : reprise de l'exercice `PJ-11` (forme CS l. 139), question laissée ouverte |

**S-3, R-9.1**

| N° | Test |
|---|---|
| T-19 | `derniere_analyse_carte` présente. « Revenons à mes stats, où je perds des coups ? » : `data.analyse_carte` remplacé par `data.ou_je_perds` à la même position. « Revenons sur ma carte » et « reviens sur cette partie » : = « (base) ». « Revenons au putting » : = « (base) » (hors règle) |
| T-20 | Plafond : « (base) » à 3 appels dont le retour carte ; la cible `data` en produirait 2 : un seul est inséré, **aucun** autre appel retiré ; thème, sujet et registre identiques à « (base) » |

**S-2, R-5.1** (remplacent les T-9 et T-10 de la v1)

| N° | Message (état vide sauf mention) | Attendu allumé |
|---|---|---|
| T-9a | « je suis dispo le mardi » | identique à « (base) », aucune correction |
| T-9b | « je suis pas dispo le mardi » ; « je peux pas le mardi » ; « pas le mardi » | `indisponibilites: ['mardi']`, **pas** de `disponibilites` (`B` retirée là où « (base) » l'avait posée) |
| T-9c | « je suis dispo le mardi mais pas le jeudi » | `disponibilites: ['mardi']`, `indisponibilites: ['jeudi']` |
| T-9d | « je travaille le samedi » ; « le samedi je bosse » | `indisponibilites: ['samedi']` |
| T-9e | « je travaille le putting le mardi » ; « les samedis je m'entraîne au practice » ; « je joue le dimanche » | `habitudes_entrainement` = `['mardi']`, `['samedi']`, `['dimanche']` ; aucune `disponibilites` |
| T-10 | « ma compète est le samedi » ; « j'ai cours le mardi » ; « le samedi 12 » ; message sans jour | aucune opération de préférence ajoutée ; si « (base) » en avait posé une, elle est retirée |
| T-21 | État `disponibilites: ['mardi','samedi']` ; « je ne peux plus le mardi » | `indisponibilites: ['mardi']` **et** `disponibilites: ['samedi']` |
| T-22 | État `indisponibilites: ['jeudi']` ; « finalement je suis libre le jeudi » | `disponibilites: ['jeudi']` **et** `indisponibilites: []` |

**Non-régression, drapeaux, traces**

| N° | Test |
|---|---|
| T-11 | **Non-régression, drapeau allumé, 187 tours** : toute différence avec « (base) » est expliquée par une correction rapportée, et ne porte que sur `appels` (S-1, S-3, S-4) ou `ops_code` (S-2 : retrait de `B` et ajouts de préférences ; S-4 : retrait d'un `repondre`). `lecture_code`, `refuses`, `sujet_id`, opérations `sujet` et `fermer_sujet`, registre et les autres opérations sont identiques. Nombre de tours modifiés **publié par règle** |
| T-12 | `selection_v04: 'oui'` → `appel_invalide`. Drapeau inconnu avec `selection_v04: true` : aucune correction, refus terminal inchangé |
| T-13 | `traces.v04.selection` présente si et seulement si le drapeau est allumé ; aucun extrait du message, nom de jour, valeur de préférence ni identifiant de question (recherche sur les fixtures) |
| T-14 | Réversibilité : allumé puis éteint, sortie de « (base) » |
| T-15 | `selection_v04.js` et `n_selection.js` n'utilisent ni `$env`, ni `$now`, ni données statiques, ni réseau |
| T-23 | **Principe 4** : aucune correction n'ajoute d'opération `question`, ni ne change le registre ou `lecture_code` (sur toutes les fixtures S-1 à S-4) |

### 4.2 Critères d'acceptation (hors ligne, Node de référence `780f44f2…`)

- **CA-1** : tests historiques verts dans `V04_1` (97, plus ceux d'ENG-02 s'il est livré). Seul diff admis sur les tests existants : libellés de version, `AJOUTS`, `RENOMME`, court-circuit. Diff fourni.
- **CA-2** : T-1 à T-23 passent. Total = historique + n, 0 échec, 0 ignoré.
- **CA-3** : export gelé `792622d8…` inchangé ; 45 codes gelés identiques ; 51 nœuds.
- **CA-4** : assemblage reproductible ; empreinte v0.4.1 consignée au manifeste.
- **CA-5** : `V04_28-11` non modifié ; le script en vigueur rend 97/97 et `daf83f8b…`.
- **CA-6** : EX-3 v2 = 0 sur le nouveau code.
- **CA-7** : T-11 publié, avec la liste des tours modifiés et la règle de chacun.
- **CA-8** : chaque recopie de CS dans `selection_v04.js` porte la ligne source ; un test compare la normalisation `n` de `selection_v04.js` à celle de « (base) » sur les 187 messages gelés (égalité stricte).

**Acceptation fonctionnelle (QUALYS, hors CA de DEVOS)** : rejeu **complet** de la couche ouverte CONT sur v0.4.1, drapeau allumé et drapeau éteint ; SYNTH-CONT-08-04 passe allumé ; aucune régression des 48 cas passés ; cas par principe ajoutés au banc (consigne transmise par ZEUS). Prérequis inchangé : adaptation de `harnais_cont.js` (chemin v0.4.1, renommage, passage de `v04`).

**Hors périmètre** : toute modification d'un nœud gelé ou de l'export gelé ; l'élargissement de `L.dispos` au registre et à EOS ; les domaines hors EOS ; EC-3 et EC-4 ; l'import n8n et tout appel payant ; tout ce qui est listé au §8.

---

## 5. Dépendances

- **ENG-02** : même candidat ; ordre et fusion décidés par ZEUS (§3).
- **SECURITY** : variante du script de reproduction v0.4.1, commune avec ENG-02 (D-069).
- **QUALYS** : adaptation du harnais CONT, rejeu complet, cas par principe ; mesure de la condition de retrait (§7).
- **Kris** : K-1 à K-3 (§6).

---

## 6. Proposition d'avenant et points à trancher par Kris

**Ligne d'avenant proposée**, à joindre à AV-1, R1, ligne `drapeaux` (contrat v0.4 §2 l. 45) : ajouter **`selection_v04`** à la liste fermée :

> « corrections de sélection S-1 à S-4 (R-SEL-1 : le contexte complète le message sans le remplacer) et S-2 (R-5.1 : disponibilité, contrainte et habitude distinguées ; engagements non posés), réalisées par un nœud v0.4 qui prend le nom de « Comprendre et sélectionner », le nœud gelé étant renommé « (base) » avec un code identique ; éteint : V-0 inchangé ; condition de retrait : ENG-06 v1.1 §7 ».

**Points à trancher** :
- **K-1** : adopter `selection_v04` dans la liste fermée, avec la ligne ci-dessus. *Recommandé : oui.* **Ouvert.** D'ici là : développement et banc hors ligne seulement.
- **K-2** : allumer `selection_v04` par défaut dans les appels de l'Alpha en recette et pour la démonstration v0.4.1, une fois le rejeu QUALYS conforme. *Recommandé : oui* (défauts visibles par un joueur, D-075). **Ouvert.**
- **K-3** : admettre que V-0 (identité avec v0.3.2) cesse d'être exigé pour le **prochain** candidat qui intègre ces corrections sans drapeau, conformément à la conséquence de pilotage de D-075 (abandon des passes de comparaison au conducteur historique). *Recommandé : oui.* **Ouvert.** C'est la seule partie de la condition de retrait (§7) qui demande Kris.

Les choix de R-SEL-1 (périmètre « même compétence »), de R-8.1, R-8.2, R-9.1 (conditions) et de R-5.1 (motifs, ordre des classes, valeurs) sont des choix d'ATHÉNA dans le cadre de GO 3. Ils sont révisables sans arbitrage, sur constat de QUALYS.

---

## 7. Condition de retrait de `selection_v04` (principe 6)

- **Rôle** : rendre S-1 à S-4 activables sans toucher au nœud gelé, pour tenir V-0 tant qu'il est exigé.
- **Nature** : drapeau de **transition**. Son retrait ne supprime pas les corrections : il les rend **inconditionnelles** dans le candidat suivant, ou les remplace par la sélection cible de NILS ENGINE (SPEC §10.3, C-1).
- **Condition de retrait (toutes, mesurables)** :
  1. rejeu complet du banc CONT, couche ouverte, sur le candidat v0.4.1 drapeau allumé : **0 échec** sur les cas S-1 à S-4 et R-5.1, **0 régression** sur les autres cas passés (QUALYS) ;
  2. T-11 publié et **chaque** tour modifié expliqué par une règle (DEVOS, vérifié par QUALYS) ;
  3. démonstration v0.4.1 en recette, drapeau allumé, **sans aucun défaut** de la famille S-1 à S-4 ou R-5.1 constaté (QUALYS sur les traces `traces.v04.selection` ; ZEUS consigne) ;
  4. K-3 tranché par Kris (V-0 non exigé pour le candidat suivant).
- **Retrait** : au plus tard dans le premier candidat qui ne contient plus le nœud gelé « Comprendre et sélectionner » ; le drapeau sort alors de la liste fermée (avenant, Kris).
- **Qui constate** : QUALYS (1, 2, 3) ; Kris (4) ; ZEUS consigne le retrait dans `DECISIONS.md`.
- **Si la condition n'est jamais remplie** (corrections refusées sur constat) : le drapeau reste éteint et est retiré avec le nœud de correction, sans effet sur V-0.

---

## 8. Au-delà d'ENG-06 (signalé pour une mission suivante, **non ajouté**)

| Sujet | Principe | Pourquoi hors ENG-06 |
|---|---|---|
| Levée d'un refus par une intention explicite plus récente (« finalement, donne-moi un exercice », ALP-Q4 08-05) | P1 | Demande une opération d'état nouvelle (levée), un comportement de fusion T3 [I], et touche des nœuds gelés qui relisent les refus (« Complément ? » CAND l. 402, « Contrôle du conducteur » l. 510 A4) |
| Retour vers une **autre** compétence (« revenons au putting » après une carte) | P1, P3 | Change le thème, donc le sujet et le registre : rompt l'invariant de R-SEL-1 |
| « Et … » dans le même domaine qui ouvre un sujet neuf ; réouverture d'un sujet fermé | P3 | Opérations `sujet` et fusion T3 ; règle cible C-3 |
| Profondeur ponctuelle devenue préférence (« fais court » puis « en détail ») | P1, P5 | Autre extraction de préférence ; à traiter avec C-5 |
| Attribution du locuteur (tiers, refus rapporté, ALP-Q4 10-04 et 11-03) | P1 | Règle cible C-6 |
| Engagements typés et statut (`reporte`, `abandonne`) ; ponctuel / récurrent ; heures, « le week-end » | P5 | Modèle d'état cible C-5 ; carnet en lecture seule |
| `L.dispos` dans le registre et la branche EOS (CS l. 187, 201) | P5 | Change la sélection et la rédaction au-delà du défaut |
| `connu('disponibilites')` vrai pour une liste vide (CAND l. 510) | P4 | Nœud gelé en aval |
| `date_ref` (EC-4) | P2, P5 | A-4 ; rompt V-0 |
| Conditions de retrait des 6 autres drapeaux v0.4 | P6 | Hors de ce contrat (voir `preparation/ENG-01/CONDITIONS_RETRAIT_DRAPEAUX.md`) |
