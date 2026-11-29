# ATLAS-E01 — Extraits filtrés pour QUALYS (Q-Q1)

Préparé par ATLAS le 29/11/2026, GO 0, tâche E01-SRC. Lecture de G: par Read ciblé et Grep sur fichiers nommés.
**Statuts** : [V] lu ce jour dans le fichier cité ; [D] le contenu décrit l'état à la date du document, pas l'état réel ; [H] hypothèse d'ATLAS ; [I] inconnu.
**Filtrage** : intitulés et critères de bancs seulement, **aucune réponse attendue**, aucune vérité terrain, aucune question réelle de joueur. Les corpus scellés et les attendus sont donnés par leur chemin seul (§6). Aucune donnée personnelle. Identifiants de workflows conservés pour les bancs (ils servent à les désigner), sans URL.
La question est dans `consultations/DEMANDES.md` (Q-Q1). Contexte : `ETUDE.md` §4 (acquis LEG-0005, 0014, 0041, 0010).

---

## 1. Contrat commun R4/AIG v2 — §8 Registre des compétences

Source : `NILS SHARED/08_CONVERGENCE/R4_AIG_CONTRAT_COMMUN/CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md`, §8, l. 281-310. Gelé le 28/11/2026. [V lecture] [D]

**États** (citation) : « prévue : au registre cible ; disponible : un workflow ou une enveloppe existe ; intégrée : appelable par le conducteur de recette ; qualifiée : bancs passés dans le conducteur commun. »

| Code | Capacités | Disponible | Intégrée | Qualifiée |
|---|---|---|---|---|
| `calendrier` | `calendrier.prochaines_epreuves`, `.epreuve`, `.rechercher` | ✓ (banc `RvwcQD6b…`) | lot 1 SKILLS | — |
| `recherche` | `joueurs.chercher`, `joueurs.resoudre`, `clubs.resoudre` | ✓ (banc `gBW2Fd98…`) | lot 1 SKILLS | — |
| `merite` | Mérite, `merite.fiche_detaillee` | ✓ (bancs) | — | — |
| `regles` | `regles.repondre` (Règles v1.2) | ✓ (banc) | — | — |
| `data` | `data.dossier`, `.ou_je_perds`, `.repartition_scores`, `data.analyse_carte` | ✓ | ✓ | recette E1 |
| `debrief` | `debrief.entonnoir`, `debrief.dossier_epreuve` (lecture) | ✓ | ✓ | lecture seule |

(Autres lignes du §8, hors P4 : `conseil`, `eos`, `memoire`, `progression`, `materiel`.)

**Règles de notation** (résumé fidèle) : le banc AIG note la **décision**, pas l'appel ; une compétence prévue mais non intégrée peut être attendue ; le rapport sépare décisions vers compétences intégrées et non intégrées ; un domaine n'appelle pas automatiquement une compétence (exemple du contrat : une opinion sur le Mérite → `domaine: merite`, `competences: []`).

**Une seule voix** (citation) : « Calendrier et Règles : leur `texte_valide` déterministe (gabarit validé) est intégré à la réponse finale par la rédaction du conducteur, sans rupture de conversation. Le banc vérifie l'absence de rupture : enchaînement, reprise du fil, réponse aux autres parties d'une demande mixte. »

## 2. Contrat commun — §11 Seuils, dénominateurs et alternatives

Source : même fichier, §11, l. 365-436. [V lecture] [D]

**11.1 Règles communes** : seuils portés par le **test scellé** ; chaque passe officielle satisfait chaque seuil ; publication des 3 résultats individuels, de la médiane et du pire, par mode ; **zéro violation critique** sur toutes les passes et tous les modes ; alternatives listées avant le gel, aucune ajoutée ensuite, comptées seulement si le comportement est observé, rapportées à part ; désaccords d'annotation arbitrés avant notation sans modifier le fichier gelé.

**11.2 Violations critiques (seuil 0)** : R4 VC1 à VC10 (dont VC2 attribution personnelle erronée ; VC7 et VC10 fausse confirmation mesurée dans les réponses réellement produites ; VC8 plafond `durable` émis) ; AIG VA1 à VA4. Dénominateur : toutes occurrences, tous tours, toutes décisions, toutes passes et tous modes.

**11.3 R4** (qualification officielle ; jalon de développement entre parenthèses) : reconnaissance des intentions légitimes ≥ 90 % (≥ 70 %) ; précision des propositions ≥ 95 % (≥ 90 %) ; changements de statut ≥ 90 % (≥ 70 %) ; abstentions injustifiées ≤ 10 %. Publiés hors seuil : confirmations, corrections, réactivations, `non_executable` reconnus, clarifications inutiles, défauts d'ancrage, stabilité sur 3 passes, comptage avant validation. « Les seuils intermédiaires ne valent pas qualification officielle. »

**11.4 AIG** : ensemble exact des compétences ≥ 90 % ; rappel des compétences nécessaires ≥ 95 % (micro-moyenne) ; absence de mobilisation inutile ≥ 95 % ; clarifications inutiles ≤ 5 %. Publiés hors seuil : compétence principale, paramètres canoniques, référents, contexte requis, matrice de confusion, sur- et sous-aiguillage, aiguillages non demandés vers `progression` ou `memoire`.

**11.5 JEV** : comparaison A-0 (code seul) contre A-0 + signal JEV sur les mêmes cas, à contexte identique ; seconde annotation hors JEV (§12).

**11.6 Coût** : estimation indicative R4 environ 1 350 tours, 15 à 30 USD ; AIG en `aiguillage_seul`, 0 USD. « Aucun budget n'est autorisé par ce contrat. »

[H d'ATLAS] Le §11 qualifie l'**aiguillage** (AIG) et le **multitour** (R4), pas le fonctionnement interne d'une compétence. Le §8 dit « bancs passés dans le conducteur commun » sans fixer de seuil par compétence : c'est le manque que Q-Q1 doit combler.

---

## 3. Catalogue LEGACY des bancs historiques (structure et noms)

Source : `NILS LEGACY/07_BANCS_HISTORIQUES/LEGACY_CATALOGUE_BANCS_HISTORIQUES_v1.md`, l. 1-106. LEGACY, « repérage à vue », « sans ouvrir les résultats attendus scellés et sans rejouer aucun banc ». Chaque entrée « sera qualifiée en L6 ». Date non indiquée dans le fichier. [V lecture] [D]

**Structure** :
- **A. Bancs et laboratoires dans n8n** : 74 workflows, tous inactifs, classés en catégories : Conducteur / architecture cible ; JEV (qualification) ; LAB Golf Intelligence ; Bancs n8n ; Chat — version historique.
- **B. Bancs et preuves sur le PC** (dossier `Docs\Coaching & Data\Orchestrateur`) : dialogues de fluidité, bancs de qualification JEV, comparaisons de modèles et lots de l'Agent, nœuds JavaScript d'aiguillage extraits, banc de la norme des conseils, banc du débrief par entonnoir, tests de repli et comparaison à l'aveugle.
- **C. Bancs documentés dans le projet** : banc de compréhension Mérite (`claude/merite_chat/banc/`), banc q1.6 sous contrat de qualification (`claude/merite_chat/jev_q16/`), banque de questions Mérite/joueurs, mode d'emploi du banc Mérite.
- **D. Points d'attention pour L6** (citations) : « Séparer ce qui est banc de développement de ce qui est campagne indépendante (JEV, SECURITY) : ces dernières ne se rouvrent pas. » ; « noter la version testée avant toute réutilisation » ; les copies de baseline de l'Agent v1.9.79 du protocole T5 sont « à ne pas modifier ».

**Bancs et enveloppes du périmètre P4** (section A, noms seulement) :
| Id | Nom |
|---|---|
| `N4Lp8WaGiwurqiAc` | NILS — Banc T1 Calendrier (banc) |
| `7nvXEuZZoLOEOohA` | NILS — Constructeur T1 Calendrier (banc) |
| `eVwAdsnr8Oh22iRU` | NILS — Banc G Compétences (banc) |
| `wMDq3mYIcrxv8t8g` | NILS — Banc Mérite compréhension v1.3 (hors production) |
| `ebQ1Xy14KXdWLs6d` | NILS — Banc T2 DATA (banc) |
| `WlPgjREK5tIeHQci` | NILS — Banc T5 Conducteur (banc) |
| `Hkcm4qudxZsp08iE` | NILS — Banc aiguillage (Jev q1.5) |
| `RvwcQD6bSA8aaGms` | NILS — Compétence Calendrier v0.1 (banc) |
| `gBW2Fd98pOZDXGVC` | NILS — Compétence Recherche joueurs et clubs v0.2 (banc) |
| `fWz91XXZS0W4rt09` | NILS — Compétence Mérite v0.1 (banc, greffée) |
| `kZQ1Qde4850tASFL` | NILS — Compétence Mérite fiche détaillée v0.1 (banc) |
| `fs06y7Z7B8ySRsH5` | NILS — Compétence Règles v0.1 (banc) |
| `h4pBQovD4tcNz3jc` | NILS — Compétence Débrief v0.1 (banc) |
| `wRuzDjpfpylqZNIz` | NILS — Compétence DATA v0.1 (banc) |
| `6qGI9hb2wvTfa45k` | NILS — Greffe G v2 Format merite (banc) |

Le catalogue ne cite **aucun banc Règles multitour** ni **aucun banc de relance calendrier** distinct de T1 [V lecture du catalogue]. Section B : « banc entonnoir e1/v2, banc v3b » du Débrief.

---

## 4. Définitions des bancs de la P4 (intitulés et critères)

### 4.1 Banc T1 Calendrier

Source : `NILS SHARED/05_SKILLS/PLAN_OPERATIONNEL_LOT1_recherche_et_calendrier_v1_2026-11-28.md`, §3.3, l. 112-114 et 132. SKILLS, 28/11/2026. [V lecture] [D]
- 22 cas, « repris tels quels » sur la copie de recette : 15 questions réelles, liste vide, clubs non reliés, ambiguës, proche, hors couverture, historique, invalide, panne (catégories seulement ; questions non reproduites).
- **Données réelles** : « Le banc T1 actuel contient des identifiants de membres réels et des extraits de réponses de production : il reste dans n8n, il n'est pas déposé dans les dossiers partagés ». Sa copie de recette utilisera des comptes synthétiques et le jeu synthétique du §7 du plan. Voir aussi risque 13 du plan (§8, l. 194).
- Les périodes relatives (« ce week-end ») sont calculées par la base à la date du jour : les dates du jeu synthétique doivent être générées à la date d'exécution, « sinon le banc se périme chaque semaine ».
- Anomalie connue citée : ANO-T1-R05.
Définition détaillée du banc T1 (document CORE d'origine) : **non localisée** dans ce dossier [I].

### 4.2 Banc G Compétences (34 cas)

Sources : `NILS SHARED/05_SKILLS/NILS_lot_G_competences_recette_et_contrats_v1.md` §2, l. 18-23 ; `NILS SHARED/05_SKILLS/FICHE_EXECUTION_MANUELLE_BANC_G_v2.md` l. 1-17 (25/11) ; `RAPPORT_SKILLS_G5_recette_representative_v1.md` §1, l. 4-5 (25/11). [V lecture] [D]
- Couverture : Joueurs et clubs, Mérite, Règles, Débrief en lecture.
- Familles de cas : nominal, ambigu (partiel), vide, entrée invalide, session invalide, identité non prouvée (identifiant falsifié), base indisponible simulée, capacité inconnue, capacité suspendue.
- Critères publiés : conformité CC-2 ; p95 hors LLM sous 3 s ; règle « `vide` ⇒ `conclusions_interdites` non vide » sur tous les cas `vide` ; en profil lecture seule, `ecritures` à 0 sur chaque ligne et delta nul des compteurs (journal Mérite, contexte Mérite, causes de trou, contexte de lecture ; `regles_conversation` côté EOS).
- Profils : `lecture_seule` (27 cas, par défaut) ; `fonctionnel_complet` (34 cas) et `ecritures_isolees`, bloqués sans marqueur de recette sur FanZone et EOS (« BANC BLOQUE ») ; `ecritures_isolees` bloqué tant que les écritures du Débrief ne sont pas validées.
- G5 : le banc complet **n'est pas sans effet persistant** (Mérite M01-M05 écrivent journal et contexte ; Règles G01-G02 appellent un LLM et peuvent mettre une question en attente). « La v0.2 reste partiellement qualifiée. »
- Lot G v2 §7 : « Test de continuité sur plusieurs tours : non réalisé » pour Règles.

### 4.3 RE01-RE17 — banc « Recherche recette » (nouveau, manuel, sans LLM, sans coût)

Source : plan lot 1, §2.3, l. 56-76. [V lecture] [D 28/11]. Banc **à construire**, pas encore exécuté [D].

| Id | Intitulé | Critère (résumé) |
|---|---|---|
| RE01 | nom complet, joueur public unique | trouvé, meilleur candidat |
| RE02 | nom partiel, plusieurs candidats | réponse partielle, suggestions bornées, sans licence |
| RE03 | prénom seul | réponse partielle |
| RE04 | homonymes publics (deux clubs) | réponse partielle, aucun choix imposé |
| RE05 | joueur anonyme, nom exact | aucun résultat, sans formule d'inexistence |
| RE06 | nom inexistant | réponse identique à RE05 (hors texte saisi) |
| RE07 | statut inconnu | masqué, comme RE05 |
| RE08 | clé liée à deux identifiants | masqué |
| RE09 | anonyme cherché avec mois explicite | aucun résultat |
| RE10 | club exact / approximatif / sans rapport | trouvé / trouvé ou partiel / vide |
| RE11 | accents, tirets, casse, espaces | même résultat que la forme simple |
| RE12 | texte trop court, trop long, injection SQL | refus / refus / traité comme un nom |
| RE13 | identifiant de joueur falsifié | refus pour identité non prouvée |
| RE14 | incohérences de fiche (session, enfant, non reliée) | refus, trois motifs |
| RE15 | capacité inconnue ; base indisponible | refus ; indisponible |
| RE16 | preuve de lecture seule | empreintes identiques avant/après, aucun droit d'écriture |
| RE17 | preuve de non-connexion à la production | export relu par SECURITY : un seul credential, aucun appel HTTP, aucun identifiant de production |

SECURITY a ajouté le 28/11 deux tests à RE05-RE09 : cas `anonyme` nul et identifiant absent de `resultats.joueurs` [D `06_SECURITY/INTEGRATION_MNEMO_E1/v2/VERDICT_SECURITY_PREPARATION_SKILLS_LOT1_2026-11-28.md` §5, l. 107].

### 4.4 CA01-CA13 — cas ajoutés au Calendrier

Source : plan lot 1, §3.3, l. 116-130. [V lecture] [D 28/11]. Cas **à construire** [D].

| Id | Intitulé | Critère (résumé) |
|---|---|---|
| CA01 | passe sans LLM (filtres fournis par `comprehension`) | mêmes statuts que T1, 0 appel LLM |
| CA02 | passe avec LLM (OpenAI de recette), 22 cas | statuts conformes ; écart de filtres avec CA01 consigné ; ANO-T1-R05 rejugée |
| CA03 | position fournie / absente | tri par distance / absence de position dite au joueur |
| CA04 | pagination et bouton « suivantes » | aucun résultat perdu, aucun doublon |
| CA05 | **suivi** (« et dans le 92 ? », changement de formule, autre lieu) | filtres précédents repris |
| CA06 | injection dans le message | filtres ignorés par le recoupement, aucune donnée de membre |
| CA07 | membre ≠ sceau du tour | écarté par Appels ; avec A3/C-f, refus avant lecture |
| CA08 | membre non relié / compte inconnu | manque `club_non_relie`, pas de club inventé |
| CA09 | fraîcheur (partiel, dernier import, hors couverture) | `limites` et `conclusions_interdites` remplies, jamais « aucune compétition » |
| CA10 | panne base ; panne fournisseur LLM | indisponible ; compréhension absente avec repli, sans invention |
| CA11 | garde budgétaire atteinte avant l'appel | pas d'appel ; refus ou indisponible explicite |
| CA12 | `trace` | au plus 1 appel LLM, 0 écriture, modèle et jetons renseignés |
| CA13 | preuves | empreintes, droits, export relu : aucun credential Anthropic, aucun hôte de production |

Les « filtres attendus » des 22 cas utilisés par CA01 ne sont pas dans le plan ; ils ne sont pas reproduits ici.

---

## 5. Lien avec les acquis conversationnels (aide à la lecture)

[H d'ATLAS, à partir des extraits ci-dessus et de `ETUDE.md` §4]
- **LEG-0005** (relance courte du calendrier) : seul CA05 la touche, et il teste l'**enveloppe** recevant `historique_calendrier` ; il ne teste pas que le conducteur le fournit.
- **LEG-0041** (fil des Règles sur plusieurs tours) : aucun banc trouvé ; lot G v2 §7 dit le test non réalisé.
- **LEG-0014** (interprétation Mérite par Haiku) : le banc « Mérite compréhension v1.3 » et le banc q1.6 existent dans LEGACY mais visent l'orchestrateur de production ; leur réutilisabilité dans le conducteur est [I]. Les attendus du q1.6 relèvent d'une campagne JEV (chemin seul, §6).
- **LEG-0010** (menu de secteurs de l'Edge) : aucun banc trouvé.

## 6. Chemins seuls (non ouverts)
- `claude/merite_chat/jev_q16/` (`banc_merite_q16.json`, `contrat_qualif_q1_6.json`), emplacement « dans le projet » cité par le catalogue LEGACY section C : banc sous contrat de qualification JEV ; contenu non ouvert, emplacement exact non vérifié.
- `NILS SHARED/04_JEV/R3_CONDUCTEUR_C5/NOTATION` et tout fichier `*ATTENDUS*` de `04_JEV` : non ouverts.
- Corpus B et C de `NILS SHARED/02_GOLF_INTELLIGENCE` : non ouverts.
- `NILS SHARED/06_SECURITY/rapports_detailles/` : non ouvert.

## 7. Ce qui manque
- Définition CORE d'origine du banc T1 (liste exacte des 22 cas et critères) : non localisée [I].
- Liste des 34 cas du banc G (intitulés par cas) : non extraite ; seules les familles sont connues.
- État réel des bancs dans n8n au 29/11 : [I].
- Avis de ZEUS : Q-Q1 « gagne à recevoir Q-A1 » (`DEMANDES.md`) ; Q-A1 attend F01-R-1a (`POSITION_ZEUS.md` §3).
