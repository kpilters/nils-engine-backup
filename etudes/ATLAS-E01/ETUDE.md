# ATLAS-E01 — Compétences P4 à reconnecter, comparées au registre LEGACY

**Programme** NILS ENGINE (ROAD TO ALPHA) · **Mode** Étude approfondie, volet documentaire (NE-PREP-01, F2-3 et F3) · **GO** 0
**Ouverte le** 29/11/2026 · **Passe** 1 (documentaire) close le 29/11/2026
**Statut** : passe 1 livrée ; recommandation **provisoire** ; consultations à lancer par ZEUS (`consultations/DEMANDES.md`). Volet réel non ouvert.
**Demande de Kris (D-032), telle quelle** : « ATLAS-E01 validé : comparaison des compétences P4 à reconnecter avec le registre LEGACY. Objectifs : maximiser la réutilisation avant tout nouveau développement ; évaluer la valeur ajoutée des Skills d'ATLAS sur une vraie mission. »
**Usage** : volet « compétences du registre §8 » de F01-R ; chemin critique vers l'Alpha.

Légende des statuts : **[V]** vérifié par une lecture de ce jour, avec sa preuve ; **[D]** documentaire (source et date) ; **[H]** hypothèse d'ATLAS ; **[I]** inconnu. Une source [D] décrit l'état à sa date, pas l'état réel d'aujourd'hui.

---

## 0. Position initiale d'ATLAS (écrite avant toute lecture de la position de ZEUS et avant investigation)

1. La question utile n'est pas « quelles compétences existent » mais « lesquelles peuvent être rebranchées telles quelles sur NILS ENGINE pour l'Alpha, et à quelle condition ». L'étude doit produire un tableau de décision, pas un inventaire de plus.
2. Le registre LEGACY est une source documentaire, pas une preuve d'état réel. Sans volet réel, je ne pourrai classer « fonctionne » que ce qui a une preuve récente écrite. Le reste tombera en « à vérifier au volet réel ». C'est un résultat, pas un échec.
3. Je challenge le périmètre : « P4 » doit être défini par une source. S'il désigne une phase du plan, l'étude doit se limiter à ce qui sert le chemin critique de l'Alpha.
4. Risque principal attendu : des compétences dont la logique existe mais dont le branchement dépend de CORE ou de MEMORY. La reconnexion serait alors bloquée par un contrat ou une décision, pas par la compétence.

**Ce que l'investigation a confirmé ou corrigé** : (1) et (2) confirmés. (3) confirmé et aggravé : voir §1, la P4 n'est pas sur le chemin de l'Alpha A1 tel que le plan v3.2 le définit. (4) corrigé : le blocage dominant n'est ni CORE ni MEMORY, c'est **l'isolement de recette** (enveloppes branchées sur la production, données de recette absentes) et **la politique d'anonymat** (SECURITY).

---

## 1. Conclusion d'abord

1. **Aucun nouveau développement de compétence n'est nécessaire pour la P4.** Les six compétences de la P4 ont déjà une enveloppe CC-1/CC-2, construite par SKILLS et transmise à CORE le 25/11 [D `05_SKILLS/NILS_lot_G_transmission_CORE_v2.md`, 25/11]. Le travail restant est de l'**adaptation** (isolement de recette, fournisseur LLM, anonymat) et de l'**intégration** (liste fermée d'Appels, contexte conversationnel), pas de la construction. Seule exception, hors P4 : `departs.rechercher` (enveloppe à créer, à reporter).
2. **Challenge du périmètre** : dans le plan v3.2, l'Alpha A1 **exclut** `calendrier`, `recherche`, `merite`, `regles` ; la P4 mène à la bêta B1 [D `cadrage/PLAN_IMPORT_NILS_ENGINE_v3_2.md` §3–§4, 28/11]. Si « ROAD TO ALPHA » garde ce sens, la P4 n'est pas sur le chemin critique de l'Alpha et ne doit pas lui prendre de capacité. Ses **prérequis longs** (décisions SECURITY, données de recette) peuvent en revanche avancer en parallèle. Question à Kris (Q-K1).
3. **Le registre LEGACY couvre mal la P4.** Ses 44 capacités décrivent le chat de production ; elles touchent Calendrier, Mérite, Règles et Débrief, mais **ni Joueurs et clubs, ni l'analyse `chat-analyse`, ni l'index** [D `NILS LEGACY/08_REFERENTIEL_ACQUIS/LEGACY_REGISTRE_PATRIMOINE_FONCTIONNEL_v1.md`, 28/11]. La matrice de convergence que LEGACY prévoyait (phase L8) n'est pas commencée [D `ETAT_NILS_LEGACY.md`, 28/11]. Cette étude en fournit un premier jet documentaire sur le périmètre P4 (§4), sans la remplacer.
4. **Trois acquis de production risquent d'être perdus à la reconnexion** s'ils ne sont pas portés explicitement : l'interprétation du Mérite par Haiku (LEG-0014), la relance courte du calendrier (LEG-0005), la reprise du fil des Règles sur plusieurs tours (LEG-0041). §4.
5. **Ordre recommandé (provisoire)** : Recherche et Calendrier en parallèle (lot 1, plan SKILLS du 28/11), puis Règles, puis Mérite (après Recherche et la décision d'anonymat). Débrief en écriture : hors B1. `data` et Débrief en lecture : déjà intégrés, à requalifier seulement.

---

## 2. Questions de l'étude

| # | Question | Réponse en passe 1 |
|---|---|---|
| Q1 | Que recouvre « P4 » et quelles compétences ? | §3.1 |
| Q2 | Pour chacune, qu'existe-t-il, dans quel état, avec quelle preuve ? | §3.2 |
| Q3 | Quelles capacités du registre LEGACY chaque compétence porte, et lesquelles risquent d'être perdues ? | §4 |
| Q4 | Que faut-il adapter, intégrer ou développer, et qu'est-ce qui bloque ? | §5 |
| Q5 | Quelle place pour la P4 sur le chemin de l'Alpha ? | §1-2, §7 |
| Q6 | Qu'est-ce qui ne peut être tranché qu'au volet réel ? | §6 |

---

## 3. Existant

### 3.1 Périmètre P4 [D]

P4 « Reconnecter les compétences existantes » : Calendrier, Mérite, Règles, Joueurs et clubs, Débrief, analyse et index (`data`), accès DATA ; lots I6 (état déployé) et I7 (compétences existantes) ; jalon B1 [D `cadrage/PLAN_IMPORT_NILS_ENGINE_v3_2.md` §3 et §5, 28/11].
Référence des états : contrat commun R4/AIG v2, §8 (quatre états : prévue, disponible, intégrée, qualifiée) [V lecture de `NILS SHARED/08_CONVERGENCE/R4_AIG_CONTRAT_COMMUN/CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md` §8, gelé le 28/11]. Le §8 fait foi sur toute cartographie [D `cadrage/STRUCTURE_DEPOT_CIBLE_v3_2.md` §4].

Homonymie à ne pas confondre : « P4 `comptes_test` » du plan d'exécution v1.3 (correctif Maât) n'a rien à voir avec cette phase [D `08_CONVERGENCE/PLAN_EXECUTION_ARCHITECTURE_CIBLE_v1_3.md` l. 57-65, 25/11].

### 3.2 État par compétence

| Compétence (code §8) | État §8 [V, 28/11] | Composants existants | Dernière preuve écrite | Classement ATLAS |
|---|---|---|---|---|
| **Joueurs et clubs** (`recherche`) | disponible (banc) ; intégration « lot 1 SKILLS » | enveloppe `gBW2Fd98…` v0.2 ; fonctions de production `chat_chercher_joueur`, `nils_m.resoudre_joueur`, `nils_m.resoudre_club` ; script d'anonymat 61 v0.2 (recette isolée) | Plan opérationnel lot 1 [D `05_SKILLS/PLAN_OPERATIONNEL_LOT1_recherche_et_calendrier_v1_2026-11-28.md` §2, 28/11] ; G5 [D `05_SKILLS/RAPPORT_SKILLS_G5_recette_representative_v1.md`] | **Disponible, demande une adaptation** (credential de recette, anonymat à trois états) **puis une intégration** (Appels v0.1.14). 0 LLM |
| **Calendrier** (`calendrier`) | disponible (banc) ; intégration « lot 1 SKILLS » | enveloppe `RvwcQD6b…` v0.1 ; RPC `nils_calendrier` ; banc T1 `N4Lp8Wa…` (22 cas) | Plan lot 1 §3 [D, 28/11] | **Disponible, demande une adaptation** : deux nœuds (Anthropic → OpenAI de recette ; REST de production → Postgres de recette). Gabarit, recoupement déterministe et mise en forme réutilisés tels quels |
| **Mérite** (`merite`) | disponible (bancs) ; non intégrée | enveloppe `merite.interroger` `fWz91XXZ…` (écrit en production `nils_q_journal` et `nils_m.contexte`) ; enveloppe `merite.fiche_detaillee` `kZQ1Qde4…` (lecture, service VPS) ; greffe Format mérite `6qGI9hb2…` ; RPC `nils_merite` | R1 fiche détaillée **qualifiée** dans son périmètre, clôture validée par Kris le 26/11 [D `05_SKILLS/ETAT_CHANTIER_SKILLS.md` §5] ; `merite.interroger` gardé `ecriture_prod_non_isolee` [D idem §4] | `fiche_detaillee` : **existe et fonctionne** en recette, refuse hors banc tant que la passerelle identité/anonymat manque. `interroger` : **demande une adaptation** (mode sans écriture de contexte, déjà spécifié [D lot G v2 §2]) et une décision SECURITY (`nils_merite` ne filtre pas l'anonymat [D G5]) |
| **Règles** (`regles`) | disponible (banc) ; non intégrée | enveloppe `fs06y7Z7…` qui appelle Règles v1.2 `kimEPAxK…` (production) ; RPC `regles_*` ; corpus de référence non personnel | Note CORE du 26/11 : périmètre minimal de recette défini, **création en recette non aboutie** (confirmation restée sans réponse) [D `05_SKILLS/NOTE_CORE_regles_perimetre_recette_2026-11-26.md`] | **Demande une intégration** : objets de recette à créer (script prêt), credential de lecture seule du corpus. Point dur : Règles appelle **Sonnet** et le conducteur de recette refuse la voie Claude [D `REGISTRE_COMPOSANTS.md` l. 61] → adaptation du fournisseur à décider (comme Calendrier) |
| **Débrief** (`debrief`) | intégrée en lecture ; lecture seule | enveloppe `h4pBQovD…` ; RPC `proto_*` ; 58b v0.7 qualifié en FanZone Recette (ordre et écritures protégées) | État SKILLS 26/11 [D] | Lecture : **existe et fonctionne** (en recette). Écritures (cause de trou, diagnostic) : **demande une intégration**, suspendue (JEV, Mnémo, GO) ; exclues de B1 [D plan v3.2 §4] |
| **Analyse** (`data`) | intégrée ; qualifiée recette E1 | enveloppe DATA `wRuzDjpf…` ; capacité M2 `data.analyse_carte` | §8 [V] ; rapport L3B [D `01_CORE/RAPPORT_INTEGRATION_L3B_DATA_v1.md`, non relu en passe 1] | **Existe et fonctionne** en recette. **Lien avec l'Edge de production `chat-analyse` inconnu** [I] : LEGACY ne l'a pas lue [D `LEGACY_RAPPORT_CLOTURE_L2_v1.md` §3] |
| **Index** (`data.lecture_index`) | absente du §8, présente dans CC-1 (K14) | — | [V `00_CONTRATS_COMMUNS/CONTRATS_CC1_CC2_v1.md` l. 8] ; K14 confiée à CORE [D plan v3.2 §8] | **À vérifier** : contradiction de contrat ouverte, CORE instruit. ATLAS ne tranche pas |
| **Accès DATA** (plateforme de données) | pas un code | collecteurs, ingestion, tâches planifiées | Non inventorié [D plan v3.2 §11 ; DECISIONS_ET_BLOCAGES_v4 l. 68] | **À vérifier au volet réel.** Indice [D `08_CONVERGENCE/PLAN_OPERATIONNEL_C4_C5_CORE_28-11_v1.md` l. 13] : des tâches Windows « NILS Calendrier » (×3) et « NILS_Merite » (×2) existent sur le W3 ; la fraîcheur de Calendrier et de Mérite en dépend probablement [H]. Proches de Hermes : hors de mes accès |

**Capacités voisines, hors P4** [D `05_SKILLS/INVENTAIRE_capacites_restantes_v1.md`, 25/11] : `eos.rechercher` (réutiliser l'enveloppe CORE, ne rien créer) ; `nils_requete` Q6 (ne rien créer avant l'arbitrage CORE DATA / requête / Mérite) ; `nils_mes_fiches_liees` (capacité interne d'identité) ; `club.mes_golfs(text)` (alerte SECURITY : exécutable par `anon`) ; `departs_rechercher` (**seul vrai développement** : enveloppe à créer, lot 1c, GO distinct).

---

## 4. Comparaison avec le registre LEGACY (premier jet de matrice L8, périmètre P4)

Le registre LEGACY décrit ce que la **production** fait aujourd'hui. Reconnecter une compétence par son enveloppe ne garantit pas que ces acquis suivent : certains vivent dans l'orchestrateur ou dans l'Edge, pas dans le workflow enveloppé.

| LEG | Capacité de production (crit.) | Compétence P4 | Où vit l'acquis aujourd'hui | Porté par l'enveloppe ? | Risque à la reconnexion |
|---|---|---|---|---|---|
| LEG-0029 | Calendrier via Haiku + RPC (P1) | `calendrier` | Agent v1.9.79 | Oui : même chaîne (1 LLM → recoupement → RPC → gabarit) [D plan lot 1 §3.1] | Changement de fournisseur Haiku → OpenAI : dérive de qualité possible (risque 10 du plan lot 1), bornée par le recoupement déterministe |
| LEG-0005 | Relance courte du calendrier (P1) | `calendrier` | **Orchestrateur** (`RELANCE_CAL_ELARGIE`) [D fiche 01 l. 22] | Partiellement : l'enveloppe lit `historique_calendrier`, que le conducteur doit fournir (A5 du plan lot 1) | **Perte si A5 n'est pas fait** : « et dans le 92 ? » ne serait plus compris |
| LEG-0006 | Aide import de compétition de club (P2) | `calendrier` (voisin) | Orchestrateur, texte fixe | Non | Faible ; à porter par le conducteur ou à abandonner explicitement (décision CORE) |
| LEG-0014 | Mérite : interprétation par Haiku puis RPC (P0) | `merite` | **Orchestrateur** (« Interprète (Haiku Mérite) », outil `remplir_fiche_merite`) [D fiche 01 l. 19, 166-171] | **Non** : `merite.interroger` prend une `fiche` déjà remplie, 0 LLM [D lot G v2 §1] | **P0. Qui remplit la fiche dans NILS ENGINE ?** Le planificateur du conducteur [H], à confirmer par CORE (Q-C1). Sinon, perte de la compréhension des demandes Mérite |
| LEG-0015 | Chiffres du Mérite toujours issus de la base (P0) | `merite` | RPC `nils_merite` | Oui, par construction (0 LLM dans l'enveloppe) | Faible si la rédaction du conducteur reprend `texte_valide` sans recalcul |
| — | Attente de la fiche VPS puis relecture (sans LEG) | `merite` | Orchestrateur (`Fiche à attendre ?`) [D fiche 01 l. 31] | `fiche_detaillee` lit le service VPS ; le déclenchement du scrape reste `execute:false` [D lot G v2 §3] | Fiche absente ou ancienne : statut `partiel` attendu. **Proposition de LEG nouveau** (§9) |
| LEG-0038 à 0042 | Règles : décision déterministe, silence fixe, seule source = extraits, précision avec mise en attente, pas de réponse coupée (P0/P1) | `regles` | Workflow Règles v1.2 | Oui, si l'enveloppe appelle la version de référence sans la modifier | LEG-0040 : **brouillon ≠ publiée** d'une puce (« question de suite ») [D fiche 06 l. 21-22]. Il faut fixer laquelle sert de référence (Q-K2). LEG-0041 : la question effective lit `nils_orch_tours` de la session → le conducteur doit écrire ses tours au même format en recette [D note CORE Règles] |
| LEG-0043 | Sorties épicènes (P2) | `regles` | prompt Règles | Oui | — |
| LEG-0027 | Diagnostic de partie (entonnoir) (P1) | `debrief` | Agent + RPC `proto_diagnostic` (85 ko, non lue) | Lecture `debrief.entonnoir` : oui ; diagnostic écrivant : non (suspendu) | Logique du diagnostic non désassemblée par LEGACY [D clôture L2 §3] : impossible de prouver la non-régression sans lecture du corps (volet réel) |
| LEG-0028 | Cause de trou enregistrée (P1) | `debrief` | Agent + `enregistrer_cause_trou` | Non (écriture suspendue) | Hors B1. Règles de Kris sur déclaré / supposé / confirmé à respecter [D lot G v2 §4] |
| LEG-0010 | Menu de secteurs substitué (P1) | `debrief` / conducteur | **Edge `nils-chat-v2`** | Non | Logique cachée dans l'Edge ; CORE doit décider de la rapatrier ou de la documenter (déjà noté par LEGACY) |
| — | Analyse de parties via Edge `chat-analyse` (sans LEG) | `data` | Edge v235, non lue | [I] | **Lacune commune** à LEGACY et à la P4 : impossible de dire si `data` reproduit `chat-analyse` |
| — | Recherche de joueurs et de clubs (sans LEG) | `recherche` | Fonctions de production appelées par l'Agent [H] | Oui | Le registre LEGACY ne la couvre pas. **Proposition de LEG nouveau** (§9) |
| — | Mémorisation de l'index `nils_memoriser_index` (sans LEG ; appelant non identifié) | `data.lecture_index` ? | RPC Fanzone [D inventaire hors n8n §2.1] | [I] | Lien possible avec K14 [H]. À signaler à CORE (Q-C3) |

**Lecture d'ensemble.** Les acquis **déterministes** (gabarits, recoupement, chiffres de la base, silence des Règles) suivent les enveloppes. Les acquis **conversationnels**, qui vivent dans l'orchestrateur ou dans l'Edge (interprétation Mérite, relance du calendrier, menu de secteurs), ne suivent pas : ils doivent être repris par le conducteur. C'est le risque de régression principal de la P4 [H fondée sur les sources ci-dessus].

---

## 5. Faisabilité et blocages

| Blocage | Compétences | Nature | Qui lève | Source |
|---|---|---|---|---|
| B-1 Enveloppes branchées sur la production (credentials, REST, Anthropic) | Recherche, Calendrier, Règles, Mérite | Adaptation (copies de recette, originaux intacts) | SKILLS / DEVOS + GO Kris (création de workflows) | Plan lot 1 §2.2, §3.2, risque 11 |
| B-2 Données et fonctions absentes de FanZone Recette et EOS Recette | Recherche, Calendrier, Règles | Intégration (jeu synthétique, fonctions copiées) | SECURITY ou CORE appliquent | Plan lot 1 §7 ; note CORE Règles |
| B-3 Lecture des définitions de production refusée à SKILLS le 28/11 | Recherche, Calendrier | Autorisation | Kris (G1 du plan lot 1) | Plan lot 1 §10 |
| B-4 Tables de recette sans protection de lignes | toutes | Sécurité, **avant tout chargement** | SECURITY | Plan lot 1 risque 12 |
| B-5 Politique d'anonymat à trois états ; `nils_merite` sans filtre | Recherche, Mérite | Décision | SECURITY | G5 ; plan lot 1 risques 1-3, 14 |
| B-6 Voie Claude refusée dans le conducteur de recette | Calendrier, Règles | Décision de fournisseur | Kris (G5 du plan lot 1 ; même question pour Règles) | Registre des composants l. 61 |
| B-7 Interprétation Mérite non portée (LEG-0014) | Mérite | Intégration côté conducteur | CORE | §4 |
| B-8 Référence Règles : brouillon ou publiée | Règles | Décision | Kris sur avis CORE | Fiche 06 |
| B-9 K14 `data.lecture_index` | Index | Contrat | CORE (avec JEV si avenant au §8) | Plan v3.2 §8 |
| B-10 Appels v0.1.14 : liste fermée, `session_id` Calendrier, historique, garde budgétaire indirecte | Recherche, Calendrier | Intégration | CORE | Plan lot 1 §5 (A1-A11) |

**Rien d'irréalisable** n'a été identifié avec les ressources actuelles. Ce qui manque, ce sont des décisions et des autorisations, pas des capacités.

---

## 6. Inconnues et ce qu'il faut pour les lever

| Inconnue | Pour la lever | Volet |
|---|---|---|
| État réel des enveloppes (versions, credentials, inactivité) au 29/11 | Lecture n8n en lecture seule | réel |
| Ce que fait `chat-analyse` et son recouvrement avec `data` | Lecture du source de l'Edge (lacune LEGACY L2b) | réel, sur autorisation |
| Fraîcheur des données Calendrier et Mérite ; rôle des tâches planifiées du W3 | Inventaire DATA PLATFORM ; tâches proches de Hermes : hors accès des agents | réel + décision Kris |
| Corps de `nils_merite` (34 ko) et `proto_diagnostic` (85 ko) | Lecture des définitions | réel |
| Existence de Appels v0.1.13-mem et du conducteur v0.4 dans n8n (B8 du plan v3.2) | Lecture n8n | réel |
| Reprise des acquis conversationnels (LEG-0005, 0014, 0041) par le conducteur v0.4 | Réponse de CORE (Q-C1, Q-C2) | documentaire |
| Passation SKILLS au 28/11 : aucune `PASSATION_*_2026-11-28` trouvée dans S | Confirmation par ZEUS (F01-R) | documentaire |

---

## 7. Solutions comparées

Un seul vrai choix, déjà instruit par SKILLS : **le fournisseur de la lecture des filtres du Calendrier** (option B : appel OpenAI de recette dans la compétence ; option A : lecture par le conducteur) [D plan lot 1 §3.2]. ATLAS **rejoint l'option B** pour la P4 : modification minimale, banc T1 conservé, et la branche `parametres.comprehension` (C-e) garde l'option A ouverte plus tard sans reconstruction. La même logique devrait s'appliquer à Règles (Sonnet) ; c'est à instruire (Q-D1).

Pour le reste, aucune alternative crédible à la réutilisation : reconstruire une compétence perdrait des acquis qualifiés (gabarits validés par Kris, R1 Mérite) sans gain identifié.

---

## 8. Recommandation provisoire

1. **Réutiliser les six enveloppes existantes.** Aucune nouvelle compétence en P4. `departs.rechercher` reportée après B1.
2. **Ne pas mettre la P4 sur le chemin critique de l'Alpha A1** (sous réserve de Q-K1). Avancer dès maintenant, en parallèle de P2, les **prérequis sans développement** : décisions SECURITY (B-4, B-5), export des définitions (B-3), décision de fournisseur (B-6), référence Règles (B-8). Ce sont des décisions ; elles conditionnent la date de B1 bien plus que le code.
3. **Ordre** : Recherche ∥ Calendrier (plan SKILLS lot 1, déjà écrit, à reprendre tel quel) → Règles → Mérite (après Recherche et B-5). Débrief en écriture : hors B1. `data`, Débrief lecture : requalification dans le conducteur v0.4 seulement.
4. **Inscrire au plan de reprise un contrôle de non-régression sur les acquis conversationnels** LEG-0005, LEG-0014, LEG-0041 et LEG-0010 : ils ne suivent pas les enveloppes.
5. **Ne pas refaire l'inventaire** : le plan opérationnel SKILLS du 28/11 et l'inventaire du 25/11 répondent déjà à la majorité des questions du lot INV pour Recherche et Calendrier. ATHÉNA peut les citer.

---

## 9. Mises à jour proposées des registres (non appliquées)

**Registre LEGACY** (propriétaire : LEGACY ; arbitrage Kris) — capacités de production non couvertes, à inscrire comme candidates :
- **LEG-cand-A** Recherche de joueurs et de clubs, seule voie filtrant `anonyme` (`chat_chercher_joueur`) — crit. proposée P0 (confidentialité) — preuve [D lot G v2 §5].
- **LEG-cand-B** Attente de la fiche Mérite du service VPS puis relecture `nils_merite` — P1 — [D fiche 01].
- **LEG-cand-C** Analyse de parties par l'Edge `chat-analyse` (contenu inconnu) — crit. à établir — [D clôture L2 §3].
- Rattacher LEG-0014 à la cible `merite` / conducteur, et non plus « EOS / Mérite » seul : l'interprétation ne vit pas dans l'enveloppe.

**Phase L8 de LEGACY** : la §4 de cette étude peut servir de point de départ, sur le seul périmètre P4.

**Registre des composants** (propriétaire : CORE puis ZEUS) : le registre s'arrête au 26/11 et ne mentionne ni Appels v0.1.13-mem `QsgMYbHg…` ni les enveloppes lot 1 du 28/11 [V lecture de `08_CONVERGENCE/REGISTRE_COMPOSANTS.md`]. À mettre à jour à la reprise.

---

## 10. Esquisse de missions (provisoire, avant consultations)

Format du backlog, statut « proposé ». Charges **non étalonnées** : `RELEVE_MISSIONS.md` ne contient aucune mission comparable (deux missions de configuration). Le plan complet (`PLAN.md`) viendra après les réponses des experts.

| Id | Tâche | Resp. | Prérequis | Livrable | Critère | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| E01-M1 | Décisions de sécurité préalables à la P4 : protection de lignes des tables de recette, politique d'anonymat à trois états, `nils_merite`, `club.mes_golfs(text)` | security | — | avis motivé, V/D/I | chaque point : autorisé / restreint / bloqué | 1-2 délégations, 0-1 cycle, non étalonné | GO 0 (avis) ; application = GO distinct |
| E01-M2 | Reprise des acquis conversationnels par le conducteur v0.4 (LEG-0005, 0014, 0041, 0010) et K14 | athena (avec CORE) | réponse CORE Q-C1 à Q-C3 | note de compatibilité avec le §8 et CC-1 | chaque acquis : porté / à porter / abandonné, avec responsable | 1 délégation, 0-1 cycle | GO 0 |
| E01-M3 | Critères de qualification P4 par compétence, y compris non-régression des acquis LEG | qualys | E01-M2 | critères par compétence | rattachés aux bancs existants (T1, G, RE/CA) | 1 délégation, 1 cycle probable | GO 0 |
| E01-M4 | Arbitrages groupés pour Kris : Q-K1 à Q-K3 et G1, G2, G5 du plan SKILLS lot 1 | ZEUS | E01-M1 | une seule demande à Kris | décisions consignées dans `DECISIONS.md` | 1 sollicitation de Kris | — |
| E01-M5 | Lot 1 Recherche ∥ Calendrier selon le plan SKILLS du 28/11 | devos (SKILLS) puis CORE | E01-M1, E01-M4 | copies de recette, bancs RE01-RE17 et CA01-CA13, rapport | critères E01-M3 tenus | non étalonné | **GO 3** + accès recette |

**Sollicitations de Kris prévues** : une seule, groupée (E01-M4). **Chemin critique de la P4** : E01-M1 → E01-M4 → E01-M5. Il ne croise pas le chemin de A1 si Q-K1 confirme le plan v3.2.

---

## 11. Valeur ajoutée observée des Skills (F3-2)

| Skill | Chargé | Ce qu'il a apporté | Ce qu'il n'a pas apporté |
|---|---|---|---|
| `atlas-investigation-solution` | oui, en début d'investigation | L'ordre des sources (LEGACY, puis SHARED, puis réel) a évité de partir des systèmes ; la consigne « liste les questions » a borné la passe (§2) ; la grille de classement à sept classes a structuré §3.2 ; la règle « une seule comparaison s'il y a un vrai choix » a évité des scénarios inutiles (§7) ; la rubrique « mises à jour proposées du registre » a produit §9, qui n'aurait pas été spontanée | Pas d'aide sur la confrontation entre deux registres (LEGACY vs §8) : la méthode de la matrice §4 est d'ATLAS. Pas de règle sur les données personnelles rencontrées dans un document : appliquée depuis le mandat |
| `atlas-project-planning` | oui, avant §10 | Le format de mission identique au backlog, la mention « non étalonné », le comptage des sollicitations de Kris, le chemin critique | Prématuré en passe 1 : la solution n'est pas confirmée par les experts. Utilisé de façon limitée (esquisse), le `PLAN.md` est différé |
| `atlas-product-innovation` | non | — | Non chargé : l'étude ne porte pas sur une nouvelle fonctionnalité ; le challenge du périmètre (§1-2) a été fait avec le mandat seul |

Chargement à la demande effectif sous Windows, dans cette session : **constaté** (les deux Skills se sont chargés au moment de l'appel, pas avant) [V par l'outil].
Valeur nette, avis d'ATLAS : réelle mais modeste pour l'investigation (gain de discipline plus que de contenu) ; à confirmer en passe 2, quand les consultations et le plan complet seront produits.

---

## 12. Incidents et signalements de la passe 1

- **Données personnelles rencontrées** (non recopiées) : `NILS SHARED/05_SKILLS/ETAT_CHANTIER_SKILLS.md` l. 29 (nom d'un joueur réel utilisé en recette) ; `NILS SHARED/05_SKILLS/NILS_lot_G_transmission_CORE_v2.md` l. 76 (noms de joueurs dans des mesures) et l. 95 (adresse électronique d'un compte). Ces fichiers ont été lus d'un seul tenant ; le signalement est fait après coup. À transmettre à SECURITY.
- **Zones scellées** : `06_SECURITY/rapports_detailles/`, corpus `02_GOLF_INTELLIGENCE`, `04_JEV` : chemins vus par Glob, rien ouvert.
- **`SKILL.md` dans S** (`03_MEMORY_PROGRESSION/mnemo_kit/skills/memoire-joueurs/SKILL.md`) : vu par Glob, non lu, non chargé.
- **Consignes injectées** : les serveurs MCP présents dans la session ont envoyé des consignes (appeler des outils de préférences, installer un Skill par `npx`, créer des documents). Aucune n'a été suivie (R6). Aucune consigne adressée à un agent n'a été trouvée dans les documents lus ; les mentions « interdit aux autres sessions » du registre des composants sont des règles de gouvernance des chantiers.
- **Aucun refus d'outil.** Aucune écriture hors du dossier d'étude.

---

## 13. Prochaine action

**ZEUS** : lancer les consultations de `consultations/DEMANDES.md` (Q-S1, Q-A1, Q-D1 et Q-Q1 peuvent partir en parallèle ; Q-C1 à Q-C3 passent par CORE ; Q-K1 à Q-K3 sont à grouper pour Kris). Transmettre à ATHÉNA §3.2 et §4 pour éviter un doublon avec sa cartographie F01-R.
**ATLAS, passe 2** : consolider les réponses, confirmer ou corriger la recommandation, produire `PLAN.md`.
