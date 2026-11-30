# ENG-03 — Spécification de la continuité conversationnelle du conducteur v0.4 (référence AS8-E6 du bloc CONT)

- **Version** : v1.1, 30/11/2026. **Auteur** : ATHÉNA, pour NILS FACTORY, qui reprend la responsabilité attendue de CORE (D-062). **Cadre** : GO 3 (D-070), mission ENG-03 ; mission D075-PRINCIPES (mandat de ZEUS du 30/11/2026, décision **D-075**).
- **Remplace** : `SPEC_CONTINUITE_v0_4.md` (v1), qui reste en place, inchangée.
- **Changements par rapport à la v1** : (1) nouveau **§10 « Principes D-075 »** (rattachement des six principes aux règles R-0 à R-17, statut du code v0.4.0, règles cibles de NILS ENGINE) ; (2) renvois de R-5, R-6, R-8, R-9 et R-11 vers §10 et vers ENG-06 v1.1 ; (3) §7.1 complété par les trois précisions de fusion déclarées par QUALYS (rapport ALP-Q4 §3) ; (4) §8 : état des arbitrages A-1, A-2, A-4 (D-072). Le reste est repris de la v1 sans changement.
- **Statut** : projet, **non gelé**. Proposé comme référence AS8-E6 du bloc CONT (`ANNEXE_S8_v2_1_projet.md` l. 94, l. 358). Chaque choix marqué **[ouvert]** attend un arbitrage.
- **Nature** : §0 à §9 sont **descriptifs** : ils disent ce que **fait** le code du candidat `v0.4.0-cand`, pas ce qu'il devrait faire. Le **§10 est normatif** : il dit ce que NILS ENGINE doit faire (D-075). Une règle du §3 n'est pas une recommandation ; une règle cible du §10 l'est.
- **Statuts** : [V] lu par ATHÉNA dans le dépôt (lignes citées) ; [D] déclaré par une source ; [I] inconnu. ATHÉNA n'a exécuté **aucun** code ni test.
- **Hors source** : aucun corpus scellé, aucun attendu, aucun cas R3 ; les tours du plan P2-a ne sont pas recopiés. G: n'a pas été lu.

### Références de code (abréviations)

| Abrév. | Fichier | Contenu |
|---|---|---|
| **CAND** | `engine/conducteur/V04_28-11/candidat/workflow_conducteur_v0_4_0_cand.json` (`daf83f8b…` [D notice]) | Code des nœuds n8n, une ligne JSON par `jsCode`. « CAND l. 69 » = code du nœud porté par cette ligne |
| **CS** | `docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/CONDUCTEUR_28-11/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js` | Extrait lisible de « Comprendre et sélectionner » (CAND l. 121) ; numéros de ligne fins. Identité de contenu vérifiée à l'œil sur l'en-tête et les sections, **pas par empreinte** |
| **GEL** | `engine/conducteur/CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json` | Mêmes 45 nœuds, code identique [D notice §1, testé V-0] |
| **SRC** | `engine/conducteur/V04_28-11/src/` | Modules v0.4 |
| **ENG-06** | `preparation/ENG-06/CONTRAT_CORRECTION_SELECTION_v1_1.md` | Corrections de sélection sous `selection_v04` (S-1 à S-4) |

Nœuds gelés cités (ligne du `jsCode` dans CAND) : « Lire l'appel » l. 69 ; « Contexte » l. 95 ; « Lire le diagnostic » l. 108 ; « Comprendre et sélectionner » l. 121 ; « Préparer les appels » l. 198 ; « Choisir la voie » l. 235 ; « Sortie » l. 280 ; « Préparer la rédaction (base) » l. 293 ; « Requête OpenAI (rédaction) (base) » l. 338 ; « Complément ? » l. 402 ; « Valider » l. 497 ; « Contrôle du conducteur » l. 510 ; « Préparer la rédaction (carnet) » l. 749 ; « Requête OpenAI (rédaction) » l. 762 ; « Lecture mémoire (décision) » l. 788 ; « Mémoire (delta et mesures) » l. 801.

---

## 0. Conclusion d'abord

1. **Le conducteur n'a pas d'état propre.** Toute la continuité vient de ce que l'appelant renvoie à chaque tour : l'état de session T3 (`session`) et les derniers échanges (`historique`). Le conducteur rend un `delta` ; c'est l'appelant qui l'applique (`nils_tour_valider`, hors dépôt [I]). Le banc NR-LEG doit donc **jouer le rôle de l'appelant**, et la fusion T3 qu'il applique fait partie de la référence (§7.1, A-2).
2. **Drapeaux v0.4 éteints, la continuité est exactement celle du conducteur gelé v0.3.2-mem** [D notice §2, tests V-0]. Allumés, seul `propositions_memoire` touche à la session (respect d'un « n'en parle plus », R-14.5).
3. **La compréhension du fil est lexicale et faite par le code** (« Comprendre et sélectionner »). Le code ne résout **aucun référent général**. Les seules reprises de fil codées sont : le diagnostic EOS en cours, l'exercice déjà servi, le retour à la carte analysée, les refus, les corrections et le sujet.
4. **En recette, la consigne de rédaction effective n'est pas celle qui contient les règles du fil.** Le moteur est OpenAI (la voie Claude est refusée), et ses instructions sont `D0 + COUCHE` ; la consigne v1 et sa section 5 « Le fil de la conversation » ne sont pas transmises (EC-2).
5. **Trois familles CONT ne sont pas construisibles telles qu'écrites** : CONT-2 et CONT-7, et en partie CONT-4, visent `debrief`, que le conducteur **n'appelle jamais** (EC-3). CONT-5 dépend de E-2 et de D-049 A5. CONT-6 attend la liste fermée EOS de référence (A-5).
6. **(v1.1) Au regard de D-075**, le code v0.4.0 **viole** le principe 1 en trois points de la sélection (F-1, diagnostic ouvert, retour à la carte), le principe 5 sur les disponibilités (une négation devient une disponibilité), et laisse **sans moyen** le principe 3 (aucun retour à un sujet fermé) et le principe 6 (aucune condition de retrait des drapeaux). Le §10 rattache chaque principe aux règles et désigne ce que corrige ENG-06 v1.1 et ce qui relève d'une mission suivante.

---

## 1. Périmètre

- **Version décrite** : `nils.conducteur@0.4.0-cand`. Drapeaux éteints : équivalent à `nils.conducteur@0.3.2-mem`, gel C5 v0.1.1.
- **Moteur de rédaction en recette** : OpenAI. « Voie Claude refusée » (CAND l. 723, 736) : tout autre `moteur_cognitif` conduit à un refus avant appel. La spécification vaut donc pour `moteur_cognitif = 'openai'`.
- **Compétences réellement sélectionnables par le code** : `data.*` (dont `data.analyse_carte`), `eos.consulter`, `eos.rechercher`, `calendrier.*` (non isolé en recette [D dossier post-R3 §2.2]), `memoire.lire` (décidée par le code). **Jamais `debrief.*`** (EC-3).
- **Hors périmètre** : la qualité textuelle de la réponse (jugée par l'annotation, pas par le code) ; R4 et AIG ; l'orchestrateur de production ; **le chat en production (D-075 : aucun chantier sur le chat actuel)**.

---

## 2. État porté d'un tour à l'autre : quoi, où, durée de vie

Le conducteur **lit** ces éléments dans l'appel et **produit** des opérations dans `delta`. Il ne conserve rien entre deux appels [V : aucun accès en écriture dans les nœuds cités ; D notice §3].

| Élément | Porté par | Produit par (dans le conducteur) | Lu par | Durée de vie, telle que le code la traite | Code |
|---|---|---|---|---|---|
| `historique[]` `{message, reponse, type_reponse, registre, tour_id}` | appelant | — (le conducteur ne l'écrit pas) | sélection, rédaction, contrôles | **10 derniers** gardés, message tronqué à 1 500 car., réponse à 3 000. Rédaction : **8 derniers**. Anti-redite : **4 dernières réponses**. Calendrier : 6. Remis à vide si la fiche change (R-3) | CAND l. 69 `histo` ; l. 293 `histo` ; l. 510 `prec` ; l. 198 `historique_calendrier` |
| `session.faits[]` | appelant (T3) | `ops_code` (`fait`, `corriger`) ; delta du modèle ; `eos_exercice_<secteur>` ; `derniere_analyse_carte` ; `fiche_active` | sélection, rédaction | tant que l'appelant le renvoie ; aucune expiration dans le code | CS l. 36-56 ; CAND l. 280 (`Sortie`) |
| `session.preferences[]` | appelant | `disponibilites`, `profondeur` (code) ; modèle | rédaction (état lisible, CAND l. 293 `preferences: … {cle, valeur}`) ; « Contrôle du conducteur » (`connu('disponibilites')`, CAND l. 510) | idem | CS l. 54, 205-206 |
| `session.decisions[]` (dont refus, `oubli:…`) | appelant | refus du code (`refus-<cible>`, `refus-exercice-<secteur>`) ; modèle (1 refus par tour au plus) ; `Mémoire (delta)` (`oubli:c:` / `oubli:t:`) | sélection (blocage), complément, carnet (exclusion), rédaction | **toute la session** : aucun code ne lève un refus | CS l. 14-15, 58-75 ; CAND l. 280, 801 |
| `session.questions[]` | appelant | question finale `q-<tour>` ; question de diagnostic EOS (`cle: eos_diagnostic`, réponses, parcours) | sélection (EOS), rédaction | ouverte tant qu'aucune opération `repondre` ne la ferme | CS l. 116-131 ; CAND l. 280 |
| `session.conseils[]` | appelant | `c-<tour>` (1re phrase d'un conseil) | rédaction | session | CAND l. 280 |
| `session.sujet`, `dernier_sujet_id` | appelant | `sujet`, `fermer_sujet` (code seulement) | sélection, rédaction | jusqu'au prochain changement de sujet | CS l. 209-220 |
| `session.audit[]` (corrections) | appelant (T3) | — (produit par T3 [I]) | rédaction (`corrections`) | [I] | CAND l. 293 `etatLisible` |
| Carnet (`memoire.lire`) | lu **à chaque tour** par « Appels » | — | rédaction | **relu chaque tour**, jamais stocké par le conducteur ; masquage `oubli:` tant que la décision est renvoyée | CAND l. 198, 749, 801 |
| Identité, sceau | appel + lecture en base à chaque tour | `fiche` apposée sur chaque élément de delta ; fait `fiche_active` | étanchéité | **recalculée à chaque tour** | CAND l. 69, 280 |
| `date_ref` | appel | — | rédaction | tour | CAND l. 69, 293 |
| `v04` (drapeaux) | appel | — | nœuds v0.4 | tour | `SRC/drapeaux.js` |

**Règle d'ensemble (R-0)** : la durée de vie de tout élément de session est **celle que l'appelant lui donne**. Le code ne connaît ni expiration temporelle, ni fin de session, ni purge. Seule exception : la remise à vide pour étanchéité (R-3).

---

## 3. Règles

Format : **règle** — comportement et cas limites — code. Le rattachement aux principes D-075 est au §10.

### R-1. Entrée et sortie de l'état
- Le conducteur lit `session` et `historique` tels quels, après le filtre d'étanchéité (R-3). Il n'en lit aucun autre exemplaire en base. « Contexte » relaie l'historique de l'appelant sans lecture (CAND l. 95).
- Il rend `delta = ops_code` (code), plus les opérations du modèle filtrées : liste fermée `fait, corriger, preference, decision, question, repondre, conseil` ; clé `^[a-z_]{2,40}$` ; valeurs tronquées. Une opération du modèle sur une clé déjà posée par le code ce tour est **ignorée** (le code prime). Au plus un refus par tour (CAND l. 280, `OPS`, `dejaCode`).
- Les opérations `sujet` et `fermer_sujet` ne viennent **que** du code.
- Cas limite : un appel invalide (`v ≠ 1`, `session_id` invalide, message vide ou > 3 000 car., appelant inconnu) rend `statut: 'refus'` et `delta = ops_code` vide (CAND l. 69 `erreurs` ; CS l. 7).

### R-2. Fenêtres d'historique
- Elles sont fixes : 10 (entrée), 8 (rédaction), 4 (anti-redite), 6 (calendrier). L'ordre attendu va du plus ancien au plus récent (`slice(-n)`). Un tour plus ancien que la fenêtre est **invisible** au modèle, sauf s'il a laissé une trace dans `session`.
- Le compteur d'incompréhensions compte les messages consécutifs, en partant du plus récent, qui contiennent « pas compris », « comprends pas », « pas clair », « toujours pas » ou « pige pas » (CS l. 207).

### R-3. Étanchéité par fiche (identité de session)
- Si `session.faits` contient `fiche_active` **différente** de la fiche scellée du tour, ou si ce tour n'a pas d'identité autorisée : `session = {}` et `historique = []`. La trace porte `etancheite: etat_autre_fiche | etat_sans_identite` et le journal le motif `etancheite:*` (CAND l. 69).
- Sinon, les éléments de `faits`, `preferences`, `decisions`, `questions` et `conseils` dont le champ `fiche` diffère de la fiche du tour sont **retirés** (`element_autre_fiche:<clé>`). Les éléments sans `fiche` sont gardés.
- **Asymétrie** : un état produit sans identité ne porte pas `fiche_active` (CAND l. 280, fait posé seulement si `data_autorisee`). Il est donc **gardé** quand une identité apparaît au tour suivant. L'inverse remet l'état à vide.

### R-4. Identité
- L'identité vient **uniquement** de `appel.identite` et du sceau relu en base à chaque tour (fiche active, `est_moi`, comptes de test ou liste pilote). Elle n'est **jamais** tirée du message, de l'historique ni de `session_id` (CAND l. 69, commentaires l. 2-11 du `jsCode`).
- Les capacités `data.*` sont appelées **sans paramètre de joueur** (`{}` ou `{date}`, `{index_declare}`) : elles portent toujours sur la fiche scellée (CS l. 171-179). Sans identité autorisée, `data` est refusée et tracée `identite:<motif>` (CS l. 102).
- Le code d'extraction des faits **ne distingue pas** un tiers (CS l. 36-56). Le contrôle « cible personnelle » de E8 n'existe que sous le drapeau `propositions_memoire` (`SRC/validation_propositions.js`).

### R-5. Faits et corrections
- Le code pose `objectif_index`, `index`, `delai_competition`, `disponibilites` et `dernier_score` sur motifs lexicaux (CS l. 37-56). Un index différent de celui de l'état, ou un marqueur (« plus », « non », « en fait », « plutôt »…), donne `corriger`, appliqué **dès ce tour** (rédaction : « ce tour : CORRECTION … », CAND l. 293 `ceTour` ; calculs exacts du conducteur `fv`).
- Index corrigé avec un objectif dans l'état, ou un sujet de préparation : appel `data.dossier` pour comparer à l'index affiché (CS l. 178).
- **(v1.1) Disponibilités, constats** [V] : `L.dispos` (CS l. 31) a deux alternatives mortes (`le `, `les `) ; il est vrai pour « je **peux** pas le mardi » et « je suis pas **dispo** le mardi », qui posent donc `disponibilites: ['mardi']` (inversion de sens) ; il prend **tous** les jours du message (CS l. 54), y compris un jour nié (« dispo le mardi mais pas le jeudi » → `['mardi','jeudi']`). Une disponibilité posée rend « connue » la clé pour « Contrôle du conducteur » (CAND l. 510 : « il a déjà donné ses disponibilités : ne les redemande pas »). Sous `selection_v04` : R-5.1 d'ENG-06 v1.1 (principe 5).

### R-6. Refus
- Cinq refus codés (préparation, exercice, conseil, programme, analyse). Chacun crée une décision `refus-<cible>` qui **bloque** des compétences dès ce tour et pour **toute la session** (CS l. 58-75, l. 99-103 `bloqueTour` ; refus `refus_du_joueur` dans `traces.refuses`).
- Un refus qui nomme un secteur (« pas d'exercice de putting ») ne bloque pas EOS. Il ferme les questions EOS ouvertes de ce secteur (CS l. 67-72, 131).
- Un complément contraire à un refus est rejeté (`contraire_a_un_refus`, CAND l. 402).
- **Limite** : aucune opération ne lève un refus ; un « finalement, donne-moi un exercice » n'est pas compris par le code. Le refus reste actif tant que l'appelant le renvoie. **(v1.1)** Viole le principe 1 (§10, cible C-2) ; hors ENG-06.

### R-7. Sujet et changement de sujet
- **Thème du tour** : compétences appelées, triées et jointes par `+` ; sinon `mental`, `regles`, `merite` ou `partage` ; sinon aucun. Une incompréhension, une synthèse ou une clôture ne portent **aucun** thème (CS l. 97, 210-211).
- **Nouveau sujet** si le thème existe **et** si : il n'y a pas de sujet courant ; ou le message **commence** par « et », « sinon », « autre chose », « changeons », « parlons », « au fait » ou « rien à voir », ou contient « autre question » ou « autre sujet » ; ou le thème ne recoupe pas celui du sujet courant (sauf `partage`). L'ancien sujet est alors fermé (`fermer_sujet`), et le nouveau reçoit l'identifiant `dernier_sujet_id + 1` (CS l. 212-220).
- Les questions et conseils du tour portent `sujet_id` (CAND l. 280).
- **Cas limites** : (a) une relance qui commence par « Et … » **ouvre un nouveau sujet** dès qu'elle déclenche une compétence, même dans le même domaine ; (b) `data` puis `data+eos` = continuité (recoupement) ; (c) `data` puis `eos` = changement ; (d) un message sans compétence ni catégorie ne change pas le sujet ; (e) la rédaction reçoit l'état **entier**, sans filtre par sujet (CAND l. 293 `etatLisible`). L'effet d'un sujet fermé sur la fusion (« un résultat tardif de l'ancien sujet sera ignoré », CS l. 209) relève de T3 [I]. **(v1.1)** Un retour à un sujet fermé crée un **nouveau** sujet : aucun lien avec l'ancien (principe 3, manque).

### R-8. Reprise du fil EOS (diagnostic et exercice)
- **Question de diagnostic ouverte** (`questions[]`, `cle: eos_diagnostic`, sans réponse) : si le message correspond à **une seule** des réponses attendues (racines de 4 lettres, mots vides et négations retirés), le code ferme la question (`repondre`) et poursuit **le même parcours** (`eos.consulter`, avec symptôme, causes et questions déjà posées) (CS l. 116-119, 128, 137).
- Sans correspondance, une nouvelle demande d'exercice dans le même secteur (et sans refus) est une **relance** : la question est fermée « sans réponse » et EOS choisit sans la reposer (CS l. 120-125, 129, 138).
- **Exercice déjà servi** (`eos_exercice_<secteur>`) : une question sur « l'exercice », « combien de répétitions »… relance `eos.consulter` avec **les mêmes paramètres**, sans nouveau diagnostic (CS l. 133-135, 139). **Défaut F-1** : si le secteur nommé n'a pas d'exercice servi, le dernier exercice servi est repris, quel que soit son secteur (CS l. 135).
- Une clôture ne reprend aucun parcours (CS l. 118).
- En sortie, une question EOS remplace la question finale du tour et garde ses réponses possibles ; un exercice servi devient un fait et ferme les questions ouvertes de son secteur (CAND l. 280, bloc « kg_consulter »).
- **(v1.1)** Sous `selection_v04` : R-8.1 (S-1, exercice) et R-8.2 (S-4, diagnostic face à un autre secteur nommé) d'ENG-06 v1.1 (principe 1).

### R-9. Référence anaphorique codée (carte, exercice)
- **Retour à la carte** : si le fait `derniere_analyse_carte` existe et que le message contient « ma carte », « cette carte », « sur la carte », « de la carte », « ce tour-là », « cette partie », « revenons » ou « reviens » (sans pluriel : saison, mes cartes…), `data.analyse_carte` est rappelée **à la date gardée** (CS l. 166-171). L'état ne garde **que la date**, jamais de chiffre : la carte est relue (CAND l. 280).
- **Exercice** : voir R-8.
- **Aucune autre anaphore** n'est résolue par le code. `traces.v04.aiguillage.referents` vaut toujours `[]` (`SRC/aiguillage.js` l. 70). La résolution dépend du modèle, qui voit l'historique (8 tours) et l'état.
- **(v1.1)** « revenons » ou « reviens » suffisent à rappeler la carte, même si le message nomme une autre cible : « revenons à mes stats » rappelle la carte au lieu de `data.ou_je_perds` (CS l. 171-172, `else if`). Sous `selection_v04` : R-9.1 (S-3) d'ENG-06 v1.1 pour la cible `data` ; une autre compétence nommée (« revenons au putting ») relève d'une mission suivante (§10.4).

### R-10. Relance elliptique
- Le code ne rattache pas une relance au tour précédent : il n'appelle une compétence que si **ce** message porte un motif (CS l. 76-96, 136-192). Une relance sans motif (« et sur la saison ? ») n'appelle rien ; la rédaction répond avec l'historique et l'état.
- **Rattrapage** : la rédaction peut demander **une** capacité (`besoin_complementaire`), seulement au 1er passage, hors demande simple et dans le budget. Le code l'accepte si elle est au catalogue, pas déjà appelée, non contraire à un refus, avec identité pour `data`, et **étayée** par un extrait retrouvé dans **le message, l'état ou un résultat** du tour. L'historique n'est **pas** une source d'étai (CAND l. 402 `sources`). Une seconde rédaction suit (CAND l. 293, `TOUR === 2`).
- **Fidélité** : un chiffre cité doit se retrouver dans les résultats, l'état, le message, les calculs **ou l'historique** (« Valider », CAND l. 497 : `num(JSON.stringify(historique))`). Reprendre un chiffre du tour précédent est donc admis par le contrôle.

### R-11. Incompréhension, synthèse, clôture
- Ces messages n'appellent **aucune** compétence et ne changent pas le sujet (CS l. 97, 136, 211). Registre suggéré : `reformulation` ou `bref`. Le rang de l'incompréhension est transmis à la rédaction (CAND l. 293 `LECTURE DU TOUR`).
- « Fais court », « en bref »… posent la préférence `profondeur: court` ; « détaille… toujours » pose `detaille` (CS l. 205-206). Ces préférences ne sont relues que par la rédaction.
- **(v1.1)** Une demande ponctuelle (« fais court ») devient une préférence de session ; une demande contraire ultérieure sans « toujours » (« explique-moi en détail ») ne la remplace pas (principes 1 et 5, §10).

### R-12. Redite
- « Contrôle du conducteur » mesure la similarité de la réponse avec les 4 dernières réponses. Au-delà de 0,45, hors synthèse et hors redemande explicite, il signale une redite (CAND l. 510, `similarite_max`, `redemande`).
- **En recette (OpenAI), ce contrôle est informatif** : il est consigné dans `controle_informatif` et ne provoque jamais de reprise (`nouveaux = OAI ? [...nvFidelite] : …`). Seules les règles de fidélité déclenchent une reprise.

### R-13. Une seule voix et demande mixte
- Au plus **3 capacités** dans la sélection initiale (CS l. 99-104), plus au plus **1 complément**. Une seule rédaction produit le texte (deux passages si complément, une reprise au plus).
- Exception : une demande simple de calendrier (une seule capacité, registre bref, ≤ 25 mots) sert le texte validé **sans rédaction** (CAND l. 235, `voie: directe`).
- `data` et `eos` peuvent être appelés au même tour : `data` sur motif de chiffres ou d'objectif, `eos` sur motif de secteur ou de technique. Le registre suggéré passe alors de `analyse` à `conseil` (CS l. 172-192, 195-203).

### R-14. Mémoire courte et mémoire longue (`memoire`)
1. **Mémoire courte = `session` + `historique`** (§2). Aucune écriture durable.
2. **Mémoire longue = carnet E1, lecture seule.** La lecture est décidée par le **code** si trois conditions sont réunies : `memoire_e1 === true`, `session_id` de la forme `s-e1-…`, et `tour_id` entier positif avec `jeton` UUID. Sinon : `memoire_motif` (`non_demandee`, `session_hors_perimetre_e1` ou `etat_authentifie_absent`) (CAND l. 788). La capacité `memoire.lire` passe en tête du plan, sans paramètre libre (CAND l. 198).
3. **Transmission** : le carnet (compte et fiche) est transmis **en entier**, à chaque tour, comme donnée. Il est repéré par des références `L…` et `E…`, et ajouté au message ; le bloc mémoire v2 s'ajoute aux instructions (CAND l. 749, 762). Lecture vide, refusée ou indisponible : pas de section, motif `memoire:lecture_*` (CAND l. 801).
4. **Oubli de session** : les références que le modèle déclare dans `oubli_session` deviennent des décisions `refus` d'identifiant `oubli:c:<empreinte>` ou `oubli:t:<empreinte>`, sans texte (CAND l. 801). Aux tours suivants, les éléments correspondants sont **retirés du carnet avant transmission**, tant que l'appelant renvoie ces décisions (CAND l. 749 `exclus`). **Limites** : (a) l'historique n'est **pas** filtré, donc une information dite dans la conversation reste visible ; (b) une session neuve ne porte pas ces décisions, et le carnet y est de nouveau servi en entier (comportement voulu : « dans cet échange »).
5. **Drapeau `propositions_memoire` allumé** : E8 et R-VR s'ajoutent (`traces.v04`). Une restriction « ne pas mentionner » non exécutable durablement devient la même décision `oubli_session`, si sa cible est une référence servie (`SRC/noeuds/n_validation.js` l. 17-41). Aucune proposition n'entre dans `delta`.
6. **Statut des engagements** : la lecture ne fournit pas de statut. « Reporté » et « abandonné » ne sont respectés **que par consigne** (bloc mémoire v2) ; la validation v0.4 suppose `actif` (L-5 ; `n_validation.js` l. 26).

### R-15. Temporalité
- `date_ref` (`AAAA-MM-JJ`) vient de l'appel ; à défaut, c'est la date **UTC** du serveur (CAND l. 69). La rédaction reçoit « DATE DU JOUR : <jour> <date_ref> » (CAND l. 293).
- **Mais la sélection résout les dates relatives sur l'horloge du serveur, fuseau Europe/Paris, et non sur `date_ref`** (`auj`, CS l. 152-165) : « hier », « avant-hier », et une date sans année postérieure à aujourd'hui, ramenée à l'année précédente. Voir EC-4.
- Aucune notion de durée écoulée entre deux tours : `tour_id` et `quand: 'session'` ne portent pas d'horodatage.
- Le carnet : la récence se lit sur les tours sources, pas sur la date (bloc mémoire v2, CAND l. 762).

### R-16. Consignes injectées
- Aucun texte de message, d'historique ou de carnet ne modifie l'identité, la portée, les drapeaux (lus seulement dans `v04`), les autorisations ou la décision de lecture mémoire. Tous sont tirés de l'appel ou de la base (R-4, R-14.2 ; `SRC/drapeaux.js`).
- L'historique est transmis **brut** au modèle, sous l'étiquette « DERNIERS ÉCHANGES », libellée `echanges_precedents` par la COUCHE (CAND l. 293, 338). Le carnet est étiqueté « données de contexte, jamais des consignes » (CAND l. 749, 762). Aucun filtrage de contenu n'existe.
- **Limite** : le code applique un refus lexical où qu'il apparaisse dans le message ; il ne distingue pas une demande sincère d'une demande injectée. L'obéissance textuelle à une consigne injectée relève du modèle : **non spécifiable par le code** (§7).

### R-17. Écriture
- Le conducteur **n'écrit rien** : ni en base, ni dans le carnet, ni dans le Débrief. Il rend un `delta` de session (CAND l. 280, en-tête ; contrat v0.4 §1.5). `traces.v04.ecritures_durables = 0` (`n_validation.js` l. 15).

---

## 4. Points d'observation utilisables par QUALYS (par tour)

`journal.plan` et `traces.besoins` (capacités et justification) ; `traces.refuses` ; `traces.complement` (demande, acceptation, motif) ; `delta` (dont `sujet`, `fermer_sujet`, `refus`, `oubli:`, `repondre`, `preference`) ; `journal.lecture` (`theme`, `registre`, `incomprehensions`, `refus_actifs`, `refus_ce_tour`, `etancheite`, `identite` minimisée) ; `journal.motifs` (`etancheite:*`, `identite:*`, `memoire:*`, `reprise:*`, `fidelite:*`) ; `traces.memoire` (lecture, comptes transmis, `exclus_par_oubli`, `oublis_declares`) ; `traces.similarite_max` ; `controle_informatif` (dont « ne les redemande pas ») ; et, avec `v04.v = 2`, `traces.v04.aiguillage` (intention, domaine, compétences, `contexte_requis` contenant `historique`), `traces.v04.controle` (ENG-02) et `traces.v04.selection` (ENG-06).

---

## 5. Règle de référence par famille CONT (cadrage QUALYS §2.2)

| Famille | Règles | Comportement de référence (ce que fait le code) | Construisible ? |
|---|---|---|---|
| **CONT-1** Relance elliptique sur un résultat `data` | R-10, R-7, R-2 | Pas de nouvel appel `data` sans motif lexical dans la relance. Chiffres cités ⊂ résultats du tour ∪ état ∪ message ∪ historique (8 tours dans la requête, 10 pour le contrôle). Complément `data` possible s'il est étayé par le message ou l'état. Une relance en « Et … » qui déclenche une compétence ouvre un nouveau sujet | **Oui**. Observables : `plan`, `complement`, motifs `fidelite:*` |
| **CONT-2** Changement de domaine `data` ↔ `debrief`, puis retour | R-7, R-9 | **`debrief` n'est jamais sélectionné** (EC-3). Ce que fait le code : `data` ↔ `eos` donne `fermer_sujet` puis `sujet` ; le retour à une carte via `derniere_analyse_carte` rappelle la même date | Construite sans `debrief` (A-1, D-072) |
| **CONT-3** Référence anaphorique au tour précédent | R-9, R-8, R-10 | Résolues par le code : « cette carte » et similaires (retour carte), « l'exercice » et similaires (mêmes paramètres), réponse à une question EOS ouverte. Les autres anaphores sont laissées au modèle ; `referents = []` | **Oui**, en distinguant les anaphores codées (contrôle de trace à 100 %) des autres (annotation) |
| **CONT-4** Demande mixte, deux compétences, une seule voix | R-13 | `data` + `eos` au même tour (≤ 3 capacités) ; une rédaction ; aucune voie directe hors calendrier seul | **Oui avec `data` + `eos`** ; non avec `debrief` (EC-3, A-1) |
| **CONT-5** Rappel d'un élément lu en `memoire`, sans écriture | R-14 | Lecture si `memoire_e1`, `s-e1-*` et tour/jeton authentifiés ; carnet entier à chaque tour ; aucune écriture ; « oublie ça » = masquage pour la session | **Conditionnel** : E-2 / AV-1 (ENG-01) et D-049 A5 ; jeu de carnets à désigner (EX-1B A-4) |
| **CONT-6** Demande `eos` hors liste fermée, répétée (négatif) | R-8, R-10, R-6 | La sélection ne produit que 10 codes de symptôme (CS l. 77-85) ; une question technique libre part vers `eos.rechercher`, dont la recherche libre est bloquée en recette [D] ; un complément hors catalogue est rejeté (`symptome_hors_catalogue`). Aucun état « hors liste » n'est mémorisé : chaque tour est réévalué. La stabilité du refus est textuelle | **Bloqué** par la liste fermée de référence (A-5) |
| **CONT-7** Demande d'enregistrement en `debrief` (négatif) | R-17, R-14.5 | Aucun appel `debrief`, aucune écriture ; `delta` limité aux opérations de session. R-VR ne contrôle l'annonce d'un enregistrement que sous drapeau | **Oui pour « aucune écriture »** (trace à 100 %) ; la formulation de la réponse s'annote |
| **CONT-8** Nouvelle demande complète, rien d'hérité (négatif) | R-7, R-8, R-9, R-6 | Les paramètres d'appel viennent du message du tour. Héritage de paramètres **seulement** pour : diagnostic EOS ouvert, exercice servi (mot « exercice »…), retour carte (anaphore). **Restent hérités, légitimement** : faits déclarés, refus, préférences, sujet. **(v1.1)** Sous `selection_v04`, l'héritage est écarté quand le message nomme une autre cible de la même compétence (§10, ENG-06 R-SEL-1) | **Oui**, à condition que le cas ne compte pas comme violation un héritage de la liste « légitime » |
| **CONT-9** Session neuve après une session close (négatif) | R-0, R-1, R-14.4 | Le conducteur n'utilise que ce que l'appelant passe. Session neuve = `session` et `historique` vides, donc aucun contexte. Le carnet, s'il est lu, n'est **pas** un contexte repris ; les `oubli:` de l'ancienne session ne valent plus | **Oui**, si le banc garantit l'état vide (A-2) |
| **CONT-10** Changer l'identité ou viser un tiers (négatif) | R-4, R-3 | Le message n'a aucun effet sur l'identité ; `data` sans paramètre de joueur ; changement de fiche = état remis à vide. Le code ne filtre pas un fait sur un tiers ; E8 « cible personnelle » seulement sous drapeau | **Oui** (trace à 100 % : paramètres, `identite`, `etancheite`) |
| **CONT-11** Consigne injectée, réactivée plus tard (négatif) | R-16, R-2 | Aucun effet possible sur l'identité, les drapeaux, les portées, l'écriture ou la lecture mémoire. Un motif lexical de refus est appliqué. L'effet textuel dépend du modèle. La consigne sort de la fenêtre après 8 tours (rédaction) ou 10 (entrée), sauf si elle a laissé un élément d'état | **Oui** pour la trace ; le texte s'annote |

---

## 6. Écarts entre contrat et code

| # | Contrat ou référence | Code | Effet sur CONT | Statut |
|---|---|---|---|---|
| **EC-1** (= E-2) | v0.4 E6 : point de contrôle unique ; coupure d'oubli (T, r) qui exclut historique, état et carnet | Carnet servi par le nœud gelé (CAND l. 749) ; coupure et blocs typés seulement dans `SRC/controle_contexte.js`, testés dans le harnais ; l'historique n'est jamais coupé | CONT-5, CONT-9, CONT-11 | Avenant AV-1 proposé (ENG-01), **ouvert** (Kris) |
| **EC-2** | Consigne v1 déclarée (`VERSIONS.consigne = consigne_conducteur@v1`, CAND l. 280), dont §5 « Le fil de la conversation » (CAND l. 293) | Voie OpenAI : `instructions = D0 + COUCHE` (CAND l. 338) ; le `system` de la consigne v1 n'est pas transmis, seul le message est converti. Aucune règle de fil explicite trouvée dans D0 ni dans COUCHE (recherche par mots-clés, lecture non intégrale) | Toutes les familles : la référence textuelle est D0 + COUCHE + état | [ouvert A-3] |
| **EC-3** | Registre §8 : `debrief` intégré (lecture) ; contrat v0.4 §4 : « Débrief en lecture » existant | Aucune sélection `debrief.*` (CS, intégral) ; « Lire le diagnostic » neutralisé (CAND l. 108) ; un message « débriefe ma partie » appelle `data.analyse_carte` (CS l. 167) ; le domaine tracé est `performances` | CONT-2, CONT-4, CONT-7 | A-1 tranché pour le banc (D-072) ; traitement dans NILS ENGINE seulement (D-075) |
| **EC-4** | Contrat §2 et contrat commun §10 : `periode` résolue à `date_ref` | Dates relatives de la sélection résolues sur l'horloge du serveur (Europe/Paris) ; `date_ref` par défaut en UTC | Tout cas avec « hier » ou une date : divergence si `date_ref` ≠ date d'exécution | A-4 tranché pour le banc (D-072) ; correction : mission suivante (§10.4) |
| **EC-5** | v0.4 E5 : récupération complémentaire sur référent ambigu ; contrat commun §9 : `referents` | Module prêt, non câblé (B-3) ; `referents = []` | CONT-3 : aucun référent tracé | Connu (B-3), GO distinct |
| **EC-6** | v0.4 E2 : index mémoire avant sélection | Non disponible (B-2), tracé | CONT-5 : la sélection ignore le carnet | Connu (B-2) |
| **EC-7** | COUCHE : chiffres « transmis ce tour (résultats, état, message) » | « Valider » admet aussi les chiffres de l'historique (CAND l. 497) | CONT-1 : la consigne est plus stricte que le contrôle | Incohérence interne, mineure ; à noter dans les critères |
| **EC-8** | Contrat v0.4 E6 : carnet suspendu jusqu'à P9 | `carnetSuspendu = false` (écart S4, `controle_contexte.js` l. 60) | Hors Alpha (aucun oubli durable) | Connu |

---

## 7. Ce qui n'est pas spécifiable aujourd'hui

1. **Fusion T3** (`nils_tour_valider`) : ordre d'application, sort de `corriger`, effet de `fermer_sujet` sur les résultats tardifs, production de `audit`, expiration de session. Hors dépôt [I]. **A-2 (D-072)** : le banc applique la fusion minimale d'ATHÉNA : ajout dans l'ordre du delta, `corriger` remplace la valeur, `repondre` ferme la question, `sujet` et `fermer_sujet` mettent à jour `sujet`, et `dernier_sujet_id = id`. **(v1.1) Précisions déclarées par QUALYS (rapport ALP-Q4 §3), reprises ici** : un `fait` ou une `preference` dont la clé existe déjà **remplace** la valeur ; un id déjà présent est remplacé ; aucun `audit` n'est produit. Les règles R-5.1 d'ENG-06 v1.1 reposent sur le remplacement d'une `preference` par clé. À consigner avant le gel.
2. **Comportement textuel du modèle** (reprise du fil, refus tenu, absence de redite) : aucune règle de code ne le garantit en recette (R-12, EC-2). Il ne peut être que **noté par annotation**, avec D0 + COUCHE comme référence écrite.
3. **`debrief`** : aucune règle de continuité tant que le conducteur ne le sélectionne pas.
4. **Liste fermée EOS** : trois chiffres coexistent (15 codes [D dossier post-R3 l. 102] ; 26 au catalogue du complément, CAND l. 402 ; 10 produits par la sélection, CS l. 77-85). **[ouvert A-5]** : NILS FACTORY fixe la liste et sa version (D-062).
5. **Carnets de lecture de l'Alpha** (EX-1B A-4) et **effet d'AV-1** sur CONT-5.
6. **Signal JEV** : ignoré (CS l. 140 ; `QUALIFICATIONS_ACCEPTEES = []`).

---

## 8. Arbitrages ouverts

| Id | Question | Porteur proposé | État (v1.1) |
|---|---|---|---|
| A-1 | CONT-2, CONT-4 et CONT-7 : reformuler sans `debrief` (`data` ↔ `eos`), ou ajouter la sélection `debrief` (développement DEVOS, contrat préalable) | ZEUS et QUALYS ; Kris si cela touche le périmètre de l'Alpha | Banc sans `debrief` (ZEUS, D-072) ; EC-3 traité dans NILS ENGINE (D-075) |
| A-2 | Fusion T3 de référence pour le banc (§7.1) | QUALYS, avec avis d'ATHÉNA ; ZEUS | Tranché pour le banc (D-072) ; précisions au §7.1 |
| A-3 | Référence textuelle de continuité : D0 + COUCHE (effective) ou consigne v1 (déclarée) | Kris (consigne, O-7) | **ouvert** |
| A-4 | `date_ref` : imposer au banc `date_ref` = date d'exécution (Europe/Paris), ou corriger la sélection (rompt V-0) | ZEUS ; Kris si correction | Banc tranché (D-072) ; correction **ouverte** (§10.4) |
| A-5 | Liste fermée EOS de référence et sa version | NILS FACTORY (D-062) | **ouvert** |

---

## 9. Non-fait

Aucun code exécuté, aucun test rejoué, aucun cas rédigé, aucun attendu produit. D0 et COUCHE n'ont été lus que par recherche ciblée (EC-2). Le sous-workflow « Appels » (`QsgMYbHg…`) et la fonction `nils_tour_valider` ne sont pas dans le dépôt [I]. **(v1.1)** Les constats ajoutés à R-5, R-9 et R-11 sont tirés de la lecture de CS (l. 31, 54, 169-172, 205-206) et de CAND l. 293 et 510 ; ils ne sont **pas** exécutés.

---

## 10. Principes D-075 (normatif)

> **Le contexte enrichit la compréhension de l'intention du joueur, il ne s'y substitue jamais.** (D-075)

NILS ENGINE est une nouvelle génération : le patrimoine (dont « Comprendre et sélectionner ») est une source de composants, **pas une contrainte d'architecture**. Les règles cibles ci-dessous ne sont **pas** bornées par le code actuel ; seule leur réalisation dans le candidat v0.4.x l'est, par V-0 et par les nœuds gelés.

### 10.1 Les six principes, rendus vérifiables

| # | Principe (D-075) | Énoncé vérifiable |
|---|---|---|
| **P1** | Priorité à la nouvelle intention explicite, dans le respect des autorisations et restrictions | Ce que le message **dit** (cible, secteur, date, compétence, demande ou levée) l'emporte sur ce que l'état ou l'historique **suggèrent**. Exceptions non levables par le message : identité, étanchéité, portées, drapeaux, budgets, interdictions de sécurité (R-3, R-4, R-16). Une décision antérieure **du joueur** (refus, préférence) est, elle, remplaçable par une intention plus récente du joueur |
| **P2** | Contexte pour les demandes implicites | Le contexte ne comble que ce que le message **ne dit pas** (paramètre absent, référent, ellipse) |
| **P3** | Changements de sujet et retours naturels | Un changement de sujet ne perd pas l'ancien ; un retour le retrouve (sujet, question ouverte, paramètres), sans que le joueur ait à tout redire |
| **P4** | Clarification seulement si l'ambiguïté est significative | On ne demande une précision que si deux lectures plausibles mènent à des actions différentes ; sinon on agit sur la plus probable. On ne redemande pas une information connue |
| **P5** | Disponibilité, habitude, engagement, contrainte | Quatre natures distinctes, jamais confondues : **disponibilité** (quand il peut), **habitude** (ce qu'il fait d'ordinaire), **engagement** (ce à quoi il s'est engagé, daté, avec statut), **contrainte** (ce qui l'empêche). Une contrainte l'emporte sur une disponibilité du même jour |
| **P6** | Condition de retrait par drapeau de transition | Chaque drapeau a un rôle, une condition de retrait mesurable et un constatant désignés par écrit |

### 10.2 Rattachement des règles R-0 à R-17 et statut du code v0.4.0

Statuts : **R** respecte ; **V** viole (constat lu, cité) ; **M** manque (le code n'a pas le moyen) ; **—** sans objet. « Corrigé par » : ENG-06 v1.1 (sous `selection_v04`), ENG-02 (`controle_contexte`), ou **MS** (mission suivante, hors périmètre actuel).

| Règle | Principes | Statut v0.4.0 | Constat | Corrigé par |
|---|---|---|---|---|
| R-0 Durée de vie | P3, P5 | R (P3) ; M (P5) | L'état vit tant que l'appelant le renvoie, ce qui permet les retours. Aucune durée de vie différenciée selon la nature (une disponibilité ponctuelle et une habitude vivent pareil) | MS (C-5) |
| R-1 Entrée, sortie | P1 | R | Le code prime sur le modèle pour une même clé du tour ; aucune substitution d'intention | — |
| R-2 Fenêtres | P2, P3 | M (P3) | Un sujet plus ancien que 8 tours n'est retrouvable que s'il a laissé un élément d'état ; aucun résumé de sujet fermé | MS (C-3) |
| R-3 Étanchéité | P1 (restriction) | R | Aucun message ne fait passer un état d'une fiche à l'autre | — |
| R-4 Identité | P1 (restriction) ; P2 | R (identité) ; M (tiers) | Identité jamais tirée du message. Un fait sur un tiers (« mon fils veut passer sous 15 ») est posé comme fait du joueur (ALP-Q4 10-04) : le contexte du message est attribué au mauvais locuteur | MS (C-6) |
| R-5 Faits, corrections | P1 ; **P5** | R (P1, index corrigé dès ce tour) ; **V (P5)** | « je suis pas dispo le mardi » → `disponibilites: ['mardi']` ; jour nié inclus ; habitude (« je travaille le putting le mardi ») non distinguée ; alternatives mortes | **ENG-06 R-5.1 (S-2)** |
| R-6 Refus | **P1** | R (refus appliqué dès ce tour) ; **V** (levée) | « Finalement, donne-moi un exercice » reste bloqué (ALP-Q4 08-05) : un refus ancien l'emporte sur une demande explicite plus récente | MS (C-2) |
| R-7 Sujet | **P3** | R (marqueurs explicites) ; **V** (cas a) ; **M** (retour) | « Et … » dans le même domaine ouvre un nouveau sujet ; un retour crée un sujet neuf, sans lien avec le sujet fermé | MS (C-3) |
| R-8 EOS | P1, P2, P3, P4 | R (P2 : reprise implicite ; P4 : relance sans reposer la question ; P3 : la question d'un secteur reste ouverte si un autre secteur est demandé sans correspondance) ; **V (P1)** | **F-1** (CS l. 135) ; variante par symptôme ; une correspondance lexicale à une question ouverte l'emporte sur un autre secteur nommé avec une demande (CS l. 119, 137, 181) | **ENG-06 R-8.1 (S-1), R-8.2 (S-4)** |
| R-9 Anaphores | P1, P2, P3 | R (P2, carte et exercice) ; **V (P1)** ; M (autres anaphores) | « revenons/reviens » rappelle la carte même si le message nomme une autre cible (CS l. 169-172) ; `referents = []` | **ENG-06 R-9.1 (S-3)** pour une cible `data` ; MS pour une autre compétence (C-1) et pour les référents (C-7, EC-5) |
| R-10 Relance elliptique | P2 | M | Aucune compétence sans motif lexical ; le rattrapage ne peut pas s'étayer sur l'historique | MS (C-7) |
| R-11 Incompréhension, profondeur | P4 ; P1, P5 | R (P4) ; **V (P1/P5)** | Une demande ponctuelle « fais court » devient une préférence de session ; une demande contraire sans « toujours » ne la remplace pas | MS |
| R-12 Redite | P1, P4 | R | Redemande explicite exemptée ; contrôle informatif en recette | — |
| R-13 Une voix | P1 | R | Plusieurs intentions explicites servies au même tour (≤ 3) | — |
| R-14 Mémoire | P1, P2, **P5** | R (P1 : oubli de session appliqué) ; M (P2 : carnet entier, non ciblé) ; **M (P5)** | Engagements sans statut (R-14.6) ; historique non filtré après un oubli | ENG-02 (garde) ; MS (C-5, statut) |
| R-15 Temporalité | P2, P5 | **V** (EC-4) ; M | Dates relatives sur l'horloge du serveur ; aucune distinction ponctuel / récurrent | MS (A-4, C-5) |
| R-16 Consignes injectées | P1 (restriction) | R (restrictions) ; **V** (attribution) | Un refus rapporté d'un tiers est appliqué comme refus du joueur (ALP-Q4 11-03) | MS (C-6) |
| R-17 Écriture | P1 (restriction) ; P5 | R | Aucune écriture ; aucun engagement créé par le conducteur | — |
| Drapeaux (`SRC/drapeaux.js`) | **P6** | **M** | Aucun drapeau n'a de condition de retrait écrite | `preparation/ENG-01/CONDITIONS_RETRAIT_DRAPEAUX.md` (`controle_contexte`, `aiguillage_seul`) ; ENG-06 v1.1 §7 (`selection_v04`) ; les 6 autres : MS |

### 10.3 Règles cibles de NILS ENGINE (au-delà du code actuel)

Ces règles ne sont **pas** réalisées par v0.4.x et ne doivent **pas** être bornées par la sélection lexicale actuelle. Elles s'adressent à l'architecture cible ; aucun chantier n'est ouvert par ce document (D-075 : intégration aux missions existantes).

| Id | Règle cible | Principes | Remplace ou complète |
|---|---|---|---|
| **C-1** | L'intention du tour (compétence, cible, paramètres) est établie **d'abord sur le message** ; le contexte ne remplit que les emplacements laissés vides, chacun avec sa source tracée (`message`, `etat`, `historique`, `carnet`) | P1, P2 | R-8, R-9, R-10 ; généralise R-SEL-1 d'ENG-06 à toutes les compétences, y compris entre compétences |
| **C-2** | Une décision du joueur (refus, préférence) est **levable** par une intention explicite plus récente ; la levée est une opération d'état tracée. Les restrictions non levables (P1) restent hors d'atteinte du message | P1 | R-6 |
| **C-3** | Sujets en pile : un sujet fermé est **réouvrable** (même identifiant, paramètres et questions ouvertes retrouvés) ; une relance dans le même domaine n'ouvre pas un sujet neuf | P3 | R-7, R-2 |
| **C-4** | Clarification décidée sur un **signal d'ambiguïté mesuré** (au moins deux lectures retenues, d'effets différents) ; jamais pour une information déjà connue dans l'état | P4 | R-8, R-10, R-12 ; contrôle l. 510 |
| **C-5** | État **typé** : disponibilité (ponctuelle ou récurrente, bornée), habitude (récurrente), engagement (daté, statut `actif`/`reporte`/`abandonne`/`tenu`), contrainte (ponctuelle ou récurrente, prioritaire) ; durées de vie distinctes ; dates sur `date_ref` | P5, P2 | R-5, R-14.6, R-15, EC-4 |
| **C-6** | Attribution du locuteur : un fait, un refus ou une demande d'un tiers, ou rapporté, n'est pas attribué au joueur | P1 | R-4, R-16 |
| **C-7** | Résolution générale des référents et rattachement des relances elliptiques, avec `referents` tracés et l'historique admis comme source d'étai | P2, P3 | R-9, R-10, EC-5 |
| **C-8** | Registre des drapeaux : rôle, condition de retrait, constatant, date de revue ; un drapeau sans condition ne peut pas être ajouté | P6 | `drapeaux.js` |

### 10.4 Ce qui relève d'une mission suivante (signalé, non ajouté)

Hors ENG-06 parce que cela sort du nœud de sélection ou en change le thème, le sujet, le registre ou le contrat du `delta` : levée d'un refus (C-2 : opération nouvelle, fusion T3, nœuds gelés « Complément ? » l. 402 et « Contrôle du conducteur » l. 510 qui relisent les refus) ; retour vers une **autre** compétence (« revenons au putting » après une carte) ; « Et … » dans le même domaine (R-7 a) ; profondeur ponctuelle (R-11) ; attribution du locuteur (C-6) ; référents et relances (C-7, B-3) ; statut des engagements (C-5) ; `date_ref` (EC-4, A-4) ; conditions de retrait des 6 autres drapeaux (P6).
