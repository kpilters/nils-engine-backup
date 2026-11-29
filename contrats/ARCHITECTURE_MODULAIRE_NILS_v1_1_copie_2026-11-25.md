# NILS — Architecture modulaire : un conducteur, des compétences, un contexte partagé, une profondeur adaptative (document A)

**Version** 1.1 · 22/11/2026 · Claude, à la demande de Kris
**Statut** orientation validée par Kris le 22/11 ; v1.1 = consolidation (conducteur clarifié, contrats enrichis, profondeur rédactionnelle adaptative, prototypes P1 et P2). Aucune modification de code, de prompt, de workflow ni de base.
**Suite** document B : `PLAN_ACTION_CONVERSATION_HERMES_NPE_v2_1.md` (sa matrice § 0 liste les différences avec la v1.0 de ce document).
**Remplace** `ARCHITECTURE_MODULAIRE_NILS_v1.md`. L'audit (§§ 1 à 3) n'est pas refait.

**Changements v1.0 → v1.1** : § 0 (points 5, 6, 10, 11) ; § 4 (schéma) ; § 4.2 ; § 6 réécrit (cinq couches du conducteur, garde-fous au lieu d'une table de parcours, tour de complément, sept registres, R8 et R9) ; § 7.1 et § 7.2 enrichis ; § 7.3 ; § 9 ; § 11.1 ; § 12 (P1 et P2).

---

## 0. Résumé en dix lignes

1. L'orientation est faisable avec ce qui existe dans n8n et Supabase, sans outil nouveau.
2. **Les compétences existent déjà, mais au mauvais endroit.** Le métier est presque entièrement dans des fonctions Supabase déterministes (72 fonctions `chat_*` pour les données, `nils_calendrier`, `nils_merite`, `proto_diagnostic`, `kg_consulter`…). Ce qui est enchevêtré, c'est la mise en forme et l'aiguillage, répartis entre l'orchestrateur et l'agent.
3. **L'agent n'est pas un conducteur léger : c'est déjà un second monolithe.** 51 nœuds et 484 000 caractères de code, contre 333 000 pour l'orchestrateur. Il contient le calendrier, le diagnostic, le débrief, l'entonnoir, la recherche EOS et la rédaction.
4. Faire de l'agent actuel le conducteur **en lui ajoutant** les règles de l'orchestrateur donnerait le pire des deux mondes. Le gain n'existe que si on **retire** de l'agent ses compétences embarquées, et qu'on ne garde comme conducteur que le contexte, le plan du tour, la rédaction et le contrôle.
5. **Le LLM comprend, le code borne.** Les besoins du joueur sont lus par le modèle (Jev q1.7, dans l'appel qui existe déjà) ; le code applique les contraintes (droits, disponibilité, plafonds, décisions du joueur) et trace tout. Pas de parcours figé par intention, pas d'appel de planification ajouté, pas de boucle d'agent avec outils (§ 6).
6. Les compétences doivent rendre **des données, pas des réponses rédigées**, sauf les formulations validées (Règles, gabarits du Mérite, fiches du conseil de jeu). Sinon chaque tour paie deux rédactions.
7. La latence est la contrainte dure : dans n8n, les branches s'exécutent l'une après l'autre. Trois compétences appelées en série peuvent ajouter plusieurs secondes à un agent déjà à 9,6 s en médiane et 20 s au 95e centile.
8. Les fondations du plan v1 ne sont pas perdues : l'état de session commun, Jev q1.7, le contrôle du contrat et la coupure de l'essai v0.23.6 sont **nécessaires aux deux options**. Ils restent en tête.
9. Recommandation : **option B, en migration progressive**. Une voie « conducteur » s'ouvre à côté de l'orchestrateur, sur le compte de test, avec trois compétences en lecture seule. On ne retire une route de l'orchestrateur qu'après avoir montré l'équivalence au banc.
10. Le plus petit prototype démonstratif est **P1 « Ma prochaine compétition »** : Calendrier, DATA et EOS, sans écriture, sans NPE et sans Mnémo. Le second, **P2 « Mon objectif 8 → 4 »**, démontrera la progression structurée avec le NPE (§ 12).
11. **La profondeur suit le besoin, pas un nombre de mots.** NILS répond en dix mots ou en plusieurs paragraphes selon la situation ; les plafonds universels de 60 à 90 mots cessent d'être des règles conversationnelles et deviennent des budgets techniques contre le délayage (§ 6.4).

---

## 1. Méthode, sources et limites

**Lu dans le réel**
- Orchestrateur `PPrM2XhXmlwYd4Qk` : copie de production du 21/11 (v2.9.55, avant l'ajout du nœud « Clôture choisie » de la v2.9.56). Nœuds, connexions, requêtes SQL, appels HTTP, sorties de « Decider le domaine ».
- Agent `5RztyH8H5o2nXvSs` v1.9.79 : copie de production du 15/11 (le workflow n'a pas changé depuis).
- Conseil de jeu `v2SkjsYXoFsN9aAw` : copies v0.23.2 à v0.23.6b.
- Liste complète des workflows de l'instance n8n (106), catalogue des nœuds disponibles (Execute Sub-workflow 1.4, Call n8n Workflow Tool 2.2, AI Agent 3.1).
- Base EOS `fidzgixyhabykqrpqjvs` : `nils_orch_tours`, `nils_orch_etat`, fonctions `kg_*`, `nils_*`, coûts (`supervision.v_ia_cout_resume`).
- Base Fanzone `bsshyplwqurmsyvbvybz` : fonctions `chat_*`, `nils_*`, `proto_*`, tables de calendrier, extensions (`pg_cron`, `pg_net`), `message_outbox`.
- Projet : `MNEMO_reference_v1`, V3.1 du Progression Engine, documents A et B v1, `ARCHITECTURE_conversation_commune_v1`.

**Limites**
- Le code de l'edge function `chat-analyse` (Fanzone) n'a pas été lu ; on connaît son entrée, sa sortie et les fonctions SQL qu'elle peut appeler.
- Le comportement exact de n8n pour des appels simultanés (nœud HTTP à plusieurs éléments, sous-workflows en mode « chaque élément ») n'a pas été **mesuré**. Il est noté « à mesurer » et fait l'objet d'une tâche de lot 0.
- Les volumes de trafic mélangent joueurs réels, bancs et essais. Ils sont donnés de deux façons : tout compris, et hors du compte `72e048ea…`, qui concentre bancs et essais.

---

## 2. Architecture actuelle, vérifiée

### 2.1 Le chemin d'un message

```
Fanzone (edge function) ── POST + clé d'en-tête + jeton du joueur (X-User-JWT)
        │
        ▼
ORCHESTRATEUR v2.9.56  (n8n, 56 nœuds, ~333 000 caractères de code)
  Lire la requête → Profil du joueur (SQL, côté serveur) → Routage du message (SQL : domaine, état, 4 derniers tours, humeur, clins, lexique)
  → Qualifier ? → Jev q1.5 (TypeSafe) → Lire la qualification
  → Decider le domaine (127 000 caractères, ~75 sorties, ~40 interrupteurs)
  → [Compréhension Haiku, sur certaines routes]
  → Décision retenue
  ├─ Mérite ............ EN LIGNE dans l'orchestrateur (Haiku interprète, RPC nils_merite, fiches VPS, Format 37 000 car.)
  ├─ Règles ............ sous-workflow kimEPAxKPtloSoSV (v1.2)
  ├─ Conseil de jeu .... sous-workflow v2SkjsYXoFsN9aAw (v0.23.6b)
  ├─ Agent ............. sous-workflow 5RztyH8H5o2nXvSs (v1.9.79)
  ├─ Compagnon ......... sous-workflow ubNscWt0gXpSpF6x (v2.0.3, héritage)
  └─ Analyse ........... edge function chat-analyse (Fanzone), avec le jeton du joueur
  → Finaliser → Enregistrer (une écriture : nils_orch_etat + nils_orch_tours) → Répondre
  → après la réponse : Observateur (Haiku, sans attente), reprise marquée, fiches Mérite à récupérer
```

### 2.2 Ce que contient réellement l'agent

| Bloc | Nœuds | Taille du code | Nature |
|---|---|---|---|
| Entrée, sécurité, profil, mémoire v1.4, contexte | Lire la requête, Signaux de sécurité, Profil du joueur, Mémoire, Contexte | ~35 000 | **conducteur** |
| Recherche EOS (vidéos, livres) | Embedding, Recherche, Texte de recherche, Lexique | ~6 000 | compétence « savoir EOS » |
| Dossiers joueur et épreuve | RPC `proto_dossier_joueur`, `proto_dossier_epreuve` | — | compétence DATA |
| **Calendrier** | Paramètres, Comprendre le calendrier (Haiku), Appel, RPC `nils_calendrier`, Réponse calendrier | ~94 000 | compétence embarquée |
| **Diagnostic et débrief** | Diagnostic ?, RPC `proto_diagnostic` et `proto_ouvrir_contexte`, Lire le diagnostic | ~147 000 | compétence embarquée |
| **Entonnoir** | Préparer Jev (entonnoir), Jev e8b, Lire Jev, repères (`proto_entonnoir_reperes`) | ~34 000 | compétence embarquée (et seconde lecture Jev) |
| Cause d'un trou, conseils gardés | RPC `enregistrer_cause_trou`, SQL | ~1 000 | écriture métier, lecture |
| **Rédaction et contrôle** | Préparer (80 000), Rédaction Sonnet, Valider (36 000), Reprise Sonnet, Valider la reprise (36 000), Norme | ~160 000 | **conducteur** |
| Journal | Préparer le journal, `proto_tours`, sortie | ~14 000 | **conducteur** |

**Constat** : environ 40 % du code de l'agent relève du conducteur, et 60 % de compétences qu'il porte en lui (calendrier, diagnostic, débrief, entonnoir). Il est déjà ce que la mission veut éviter : « un second orchestrateur monolithique ».

### 2.3 Workflows et compétences qui existent

| Compétence de la mission | Où elle vit aujourd'hui | Workflow n8n indépendant ? | Couche métier déterministe |
|---|---|---|---|
| Calendrier | **dans l'agent** (5 nœuds) | non | RPC `nils_calendrier` (Fanzone), tables `club.calendrier`, `departs.competitions`, vues `resultats.v_calendrier_*` |
| Mérite | **dans l'orchestrateur** (9 nœuds) | non | RPC `nils_merite`, service des fiches sur le VPS (port 8771), `chat_points_merite`, `chat_classements` |
| Conseil de jeu par secteur | sous-workflow | **oui** (`v2SkjsYXoFsN9aAw`) | `kg_consulter`, `kg_classer_exercices`, `kg_niveau`, graphe EOS (224 nœuds validés, 83 exercices) |
| DATA | edge function `chat-analyse` + RPC lues par l'agent | non (hors n8n, Fanzone) | **72 fonctions `chat_*`** : `chat_trajet_index`, `chat_lecture_index`, `chat_ou_je_perds`, `chat_evolution_parties`, `chat_index_par_mois`, `chat_repere_*`… |
| Débrief de partie | **dans l'agent** (diagnostic, entonnoir) | non | `proto_diagnostic`, `proto_ouvrir_contexte`, `enregistrer_cause_trou` |
| NPE | n'existe pas | — | spécifié (V3.1 : `objectif_cellule`, `objectif_declarer`), rien en base |
| Conversation libre | agent (rédaction) | — | — |
| Règles de golf | sous-workflow | **oui** (`kimEPAxKPtloSoSV` v1.2) | référentiel des règles (EOS) |
| Compréhension (Haiku) | sous-workflow, appelé deux fois | oui (`6cRjaH8zYEQOziU7` v1.5.4, sert d'Observateur et de Compréhension) | — |
| Avis de NILS (GAB1) | workflow à part, actif | oui (`nfF3uOmE2vopPX1v`) | l'orchestrateur ne l'appelle pas ; non concerné |
| Agent unique (proto) v0 | ancêtre de l'agent, webhook actif depuis le 13/10 | oui (`roJwHtgmEjfPi0Av`) | à archiver |

### 2.4 Trafic, latence et coût (30 jours au 22/11)

| Famille de routes | Tours, tout compris | Tours hors compte `72e048ea…` | Joueurs | p50 | p95 |
|---|---|---|---|---|---|
| Analyse (surtout des boutons) | 761 | 373 | 28 | 1,0 s | 1,9 s |
| Agent (réponse libre) | 507 | 121 | 18 | 9,6 s | 20,0 s |
| Conseil de jeu | 1 390 | 30 | 5 | 9,1 s | 17,2 s |
| Entonnoir et diagnostic | 111 | 17 | 4 | 9,4 s | 17,1 s |
| Calendrier | 227 | 7 | 4 | 3,4 s | 5,2 s |
| Mérite | 54 | 4 | 1 | 1,9 s | 2,4 s |
| Débrief et suivi | 15 | 2 | 2 | 13,2 s | 14,1 s |
| Règles | 22 | 0 | — | 8,4 s (tout compris) | 11,8 s |

**Lecture**
- Le trafic réel des joueurs est faible (environ 570 tours en 30 jours, dont deux tiers de boutons). Le risque principal n'est donc pas la charge : c'est la **régression de qualité et la latence** sur les rares messages libres.
- Les routes rédigées par un modèle sont lentes (9 à 20 s). Toute compétence ajoutée en série sur un tour libre se paie directement.
- Coût IA estimé sur 30 jours : agent 59 $, conseil de jeu 27 $, Observateur 16 $. L'Observateur coûte autant que la moitié du conseil de jeu pour une lecture que Jev fait déjà.

### 2.5 Mécanismes n8n disponibles (vérifiés sur l'instance)

| Mécanisme | Disponible | Déjà utilisé | Usage possible |
|---|---|---|---|
| Execute Sub-workflow 1.4, avec attente | oui | oui (agent, conseil, règles, compréhension) | appel synchrone d'une compétence |
| Execute Sub-workflow, sans attente | oui | oui (Observateur) | journalisation, événement « tirer et oublier » |
| Webhook protégé par clé d'en-tête | oui | oui (orchestrateur, agent unique v0) | appel d'une compétence depuis l'extérieur de n8n |
| Call n8n Workflow Tool 2.2 + AI Agent 3.1 | oui | **non** | boucle d'agent LLM avec outils (évaluée et écartée en lot 1, § 9) |
| Ordre d'exécution v1 | oui | oui | **les branches s'exécutent l'une après l'autre** (comportement documenté de n8n, à mesurer) |
| `pg_cron` et `pg_net` (Fanzone) | oui | oui (collecteurs) | file d'événements métier lue par une tâche planifiée |
| `message_outbox` (Fanzone) | table présente, **0 ligne** | non (vestige de l'interclub) | ne pas réutiliser : schéma de canal de messages, pas d'événements |

### 2.6 Deux bases, deux règles d'accès

- **EOS** porte la conversation (tours, état, journaux de Jev, graphe, profils « Ma façon de jouer »). Écriture par l'orchestrateur, sans jeton de joueur.
- **Fanzone** porte les données sportives (cartes, calendrier, Mérite, conseils gardés). Lecture **avec le jeton du joueur** (RLS) pour `chat-analyse` et le Mérite ; par `membre_id`, côté serveur, pour les RPC de l'agent.
- Conséquence : **aucune transaction ne couvre les deux bases**. L'état partagé doit vivre d'un seul côté (EOS, avec la conversation), et toute écriture métier doit passer par une fonction idempotente de la base qui la porte.
- Les fonctions `chat_*` identifient le joueur par `analytics.mon_joueur_id()`, c'est-à-dire **par son jeton** (vérifié sur `chat_evolution_parties` et `chat_trajet_index`). Une compétence DATA appelée hors de `chat-analyse` doit donc **transporter le jeton du joueur**, sinon elle ne voit rien. Le jeton expire : c'est déjà une cause d'erreur connue de « Format analyse ». À l'inverse, `nils_calendrier` reçoit le membre en paramètre (appel de service).

---

## 3. Réponses aux dix questions de l'audit

**1. Périmètre actuel de l'orchestrateur**
Entrée, clé d'en-tête, jeton du joueur, profil côté serveur, aiguillage SQL, Jev, compréhension, la cascade de « Decider le domaine » (boutons, suites d'entonnoir, conseil de jeu, débrief, objectif, humeur, calendrier, règles, chiffres, Mérite, défaut), **le Mérite entier**, la mise en forme finale de plusieurs routes (« Finaliser », 12 000 caractères), l'unique écriture d'état et de journal, l'Observateur. Il fait à la fois l'aiguillage, une compétence (le Mérite) et une partie de la politique conversationnelle (humeur, clôture, relances).

**2. Responsabilités déjà portées par l'agent**
Voir § 2.2 : contexte, mémoire de session et de visites, recherche EOS, rédaction et validation, journal, et quatre compétences embarquées (calendrier, diagnostic, débrief, entonnoir).

**3. Fonctions spécialisées avec un workflow n8n indépendant**
Conseil de jeu, Règles, Compréhension et Observateur (le même workflow), Compagnon (héritage), Avis de NILS (hors chat). **Pas** de workflow indépendant pour Calendrier, Mérite, DATA, Débrief, NPE.

**4. Réutilisables tels quels**
- Les **fonctions Supabase** : c'est la vraie couche métier, déjà déterministe et testée (`chat_*`, `nils_calendrier`, `nils_merite`, `proto_*`, `kg_*`).
- Le sous-workflow **Règles** : réutilisable tel quel derrière une enveloppe de contrat (sa sortie est un texte validé).
- Le sous-workflow **Conseil de jeu** : réutilisable tel quel pour un conseil complet. Pour une collaboration (donner des exercices à une préparation), il faut soit un mode « données » (modification à valider), soit une enveloppe qui appelle directement `kg_consulter` et `kg_classer_exercices` (aucune modification du conseil).
- `chat-analyse` : réutilisable tel quel pour les boutons, qui restent sur leur voie directe.

**5. Ce qui peut quitter l'orchestrateur progressivement**
| Bloc | Sorties concernées | Devenir |
|---|---|---|
| Branches `jeu` et `compagnon`, sous-workflow Compagnon | 16 | **supprimées** (4 tours en 30 jours) |
| Mérite en ligne | 1 sortie, 9 nœuds | **sous-workflow de compétence** Mérite, appelé par le conducteur |
| Calendrier (mots, relance, Jev) | 2 sorties, ~6 règles | **plan du tour** du conducteur + compétence Calendrier |
| Entonnoir et diagnostic (`diagnostic*`, `entonnoir_*`) | ~14 | compétence Débrief (sortie de l'agent), décidée par le plan |
| Humeur, clôture, relances | ~8 | **conducteur** (sa politique), une fois l'équivalence prouvée |
| Conseil de jeu (5 conditions superposées) | 1 sortie, ~5 règles | plan du tour |
| Boutons, cartes, navigation, accueil, sécurité, `incertain` | ~25 | **restent** dans l'orchestrateur : déterministes, rapides, sans conversation |

Cible : l'orchestrateur garde une trentaine de sorties simples et un seul aiguillage vers le conducteur pour tout message libre.

**6. Jev au service du conducteur, sans nouvelle cascade**
- **Une seule lecture Jev par message**, dans l'orchestrateur (q1.7). Sa sortie est transmise intacte au conducteur.
- Le conducteur ne refait pas de routage en cascade. Jev exprime les **besoins** du joueur (champ `besoins` de q1.7, dans le vocabulaire du catalogue) ; le code les filtre par des **garde-fous** (§ 6.2) qui disent ce qui est interdit ou plafonné, jamais quel parcours suivre.
- Jev ne décide jamais de l'ordre de rédaction ni des formulations. Il dit ce que le joueur fait et ce dont il a besoin ; le code dit ce qui est permis.
- La lecture e8b de l'agent (entonnoir) est gardée tant que l'entonnoir vit dans l'agent, puis disparaît avec l'extraction de la compétence Débrief.

**7. Appels entre workflows avec les mécanismes existants**
- Conducteur → compétence : Execute Sub-workflow avec attente. Déjà la pratique.
- Compétence → capacité d'une autre compétence : même mécanisme, **seulement pour des capacités de lecture déclarées** (§ 7.3), avec la chaîne d'appel transmise et une profondeur maximale de 2.
- Événements : une table d'événements métier dans Fanzone, écrite par les fonctions qui changent un état ; lue par une tâche planifiée (n8n ou `pg_cron`). Pas d'appel direct d'un module vers le NPE ou Mnémo.
- Appels en parallèle : **non garantis** par n8n en ordre v1. Deux pistes à mesurer en lot 0 : plusieurs éléments dans un même nœud HTTP vers des webhooks de compétences, ou des appels sans attente qui écrivent leur résultat, lus ensuite. En attendant, le plan borne le nombre d'appels synchrones (§ 8.3).

**8. État commun et écritures fiables malgré la concurrence**
- Aujourd'hui, `nils_orch_etat` est écrit en « dernier qui écrit gagne » (upsert sans version) et l'identifiant de message côté client n'existe pas : 8 messages identiques à moins de 10 s d'intervalle dans la même session sur 30 jours (tout compris, bancs inclus).
- Règles cibles :
  - **un seul écrivain de l'état de session**, en fin de tour (l'orchestrateur, nœud « Enregistrer ») ;
  - une colonne `version` et une écriture conditionnelle (« si la version n'a pas bougé ») ;
  - un **bail de session** (`en_cours_depuis`) : un second message arrivé pendant un tour est traité après, ou reçoit « je termine ta question précédente » ;
  - `client_msg_id` envoyé par la Fanzone, unique par session ;
  - toute écriture métier par une **fonction idempotente** avec clé (`objectif_declarer`, `enregistrer_cause_trou`…) ;
  - les compétences **n'écrivent pas l'état de session** : elles rendent un résultat, le conducteur le consigne.

**9. Mécanismes de relecture, contrôle et sécurité à garder**
- Clé d'en-tête des webhooks ; jeton du joueur transmis, jamais journalisé (« Finaliser », « Enregistrer ») ; profil lu côté serveur, le profil du corps ignoré ; mineurs, pause et suppression traités par `profil_jeu_contexte`.
- `nils_router_signaux` (sécurité) avant tout appel de modèle.
- « Valider » de l'agent (ses contrôles de fond ; sa partie « longueur » devient un budget technique, § 6.4) ; « Coupes », « Relecture », « Vérification » du conseil de jeu ; les garde-fous des Règles (citation exacte) ; le Mérite (aucun point inventé, la fiche fait foi) ; DATA (aucun chiffre qui ne sort pas d'un outil).
- Les bancs (`supervision.banc_cas`, Jev q1, portes, Mérite, conseil) et Maât.
- Le « Parachute » v1 (`ExQvq2OdJnTMv1Qe`, actif) en repli : à confirmer qu'il sert encore.

**10. Ce que la modularisation rendrait vraiment inutile**
| Composant | Quand |
|---|---|
| Branches `jeu` et `compagnon`, sous-workflow Compagnon v2.0.3 | dès le lot 2 (déjà sans trafic) |
| Agent unique (proto) v0, Agent v1.9.48 | tout de suite (archivage) |
| La Compréhension Haiku en complément de Jev | quand Jev q1.7 couvre ses cas |
| L'Observateur en lecture parallèle | même condition (16 $/mois) |
| Jev e8b dans l'agent | après extraction de la compétence Débrief |
| La cascade calendrier, conseil, entonnoir et humeur de « Decider le domaine » | route par route, après équivalence |
| Les blocs Calendrier, Diagnostic et Entonnoir **à l'intérieur de l'agent** | après extraction en compétences |
| `nils_conversation_etat`, `nils_tours`, `coach_jeu_tours`, `question_posee` | nettoyage final |

**Ne deviennent pas inutiles** : l'orchestrateur lui-même (entrée, sécurité, boutons, journal), les sous-workflows Règles et Conseil de jeu, `chat-analyse`, les fonctions Supabase.

---

## 4. Architecture cible

```
                      message du joueur (Fanzone, jeton du joueur)
                                     │
┌────────────────────────────────────▼─────────────────────────────────────┐
│ ORCHESTRATEUR ALLÉGÉ                                                        │
│  entrée, clé, jeton, profil, sécurité, doublons (client_msg_id), bail       │
│  Jev q1.7 (une lecture)  ·  chargement de l'état de session (EOS)           │
│  aiguillage court : bouton / carte / navigation / sécurité ─► voie directe  │
│                     tout message libre ─────────────────────► CONDUCTEUR    │
│  fin de tour : écriture unique (tour + état de session, versionnée)          │
└────────────────────────────────────┬─────────────────────────────────────┘
                                     ▼
┌──────────────────────────────────────────────────────────────────────────┐
│ CONDUCTEUR (agent NILS, allégé)                                             │
│  1. contexte : état de session, profil, conseils gardés, [carnet Mnémo]     │
│  2. sélection : besoins lus par Jev, filtrés par les garde-fous (code)      │
│  3. appels de compétences (contrat commun, budget de temps)                 │
│  4. rédaction unique (Sonnet), ou formulation validée gardée                │
│  5. contrôle du contrat (code) ; reprise LLM seulement sur signal          │
│  6. rend : texte + résumé de tour (faits, décisions, questions, conseils)   │
└───────┬──────────┬──────────┬──────────┬──────────┬──────────┬────────────┘
        ▼          ▼          ▼          ▼          ▼          ▼
   Calendrier    DATA      Mérite    Conseil de   Débrief    Règles      [NPE]
   (nils_       (chat_*,  (nils_    jeu (graphe, (proto_*,  (sous-wf    (lot 4)
    calendrier)  chat-     merite,   fiches,      causes)    v1.2)
                 analyse)  fiches)   exercices)
        │          │          │          │          │                     │
        └──────────┴──────────┴─── fonctions Supabase (métier, idempotentes) ┘
                                     │
                     événements métier (Fanzone) ──► tâche planifiée
                                     │                  ├─► NPE (suivi)
                                     │                  └─► Mnémo (la nuit)
                       MNÉMO (atelier Hermès) : carnet, par RPC seulement
                       MAÂT : qualité, bancs, mesures longitudinales
```

### 4.1 Responsabilités exactes

| Brique | Fait | Ne fait jamais |
|---|---|---|
| **Orchestrateur allégé** | entrée, authentification, profil, sécurité, doublons, bail de session, Jev, voie directe des boutons, appel du conducteur, écriture unique du tour et de l'état, journal, gestion d'erreur et repli | rédiger une réponse libre, appeler une compétence métier pour un message libre, porter une règle d'un secteur |
| **Jev** | lire le message (q1.7) | décider qui répond, écrire |
| **Conducteur** | assembler le contexte, établir le plan, appeler les compétences, rédiger, contrôler, résumer le tour | porter une règle métier (calcul, sélection d'exercice, points), écrire en base hors journal, appeler une compétence non prévue par le plan |
| **Compétence** | répondre à une **capacité** précise avec des données, des sources, une fiabilité, des limites, des suggestions | choisir le ton, poser une question au joueur directement, écrire l'état de session, appeler une capacité non déclarée |
| **Fonctions Supabase** | calculer, lire, écrire de façon idempotente | rédiger |
| **Mnémo** | consolider la nuit, réconcilier, écrire le carnet par RPC | intervenir pendant un tour |
| **NPE** (lot 4) | diagnostic de progression, priorités, plan, suivi | être le passage obligé vers une autre compétence |
| **Maât** | mesurer la qualité, lire les bancs | modifier une consigne |

### 4.2 Pourquoi le conducteur est l'agent existant, mais allégé

- **Réutilisé** : Lire la requête, Signaux de sécurité, Profil, Mémoire v1.4 (clé `trn_id` gardée), Contexte, Dossier joueur, Recherche EOS, Préparer, Rédaction Sonnet, Valider, Reprise, Journal. C'est le savoir-faire de rédaction le plus mûr (norme v1.9.79, réponse reliée).
- **Retiré, en lot 2** : Calendrier, Diagnostic, Entonnoir et Jev e8b, qui deviennent des compétences.
- **Retiré dès la copie** : les plafonds de mots de « Norme » v1.9.79 (« 60 mots au plus, vise 40 » pour un conseil comme pour une explication), remplacés par les registres et les budgets techniques (§ 6.4).
- **Ajouté** : les garde-fous, les appels au contrat commun, le tour de complément (au plus un), le résumé de tour.
- **Budget de complexité** : le conducteur ne contient aucune règle métier. Indicateurs suivis à chaque version (B § 4.4) : nombre de garde-fous, taille de « Préparer », zéro appel direct à une fonction métier hors des compétences.
- **Réconciliation** : la copie de prototype n'est pas un second système. Pendant P1, les nœuds partagés de l'agent sont gelés et toute correction est reportée le jour même ; au GO de P1, son contenu devient une nouvelle version de l'agent sous le même identifiant (B, L2-0), ou elle est abandonnée.

Pour le prototype (lot 1), on ne modifie pas l'agent en production : le conducteur est une **copie** de ses nœuds de conducteur, dans un workflow à part, branché sur le compte de test.

---

## 5. Catalogue des compétences

Chaque compétence expose des **capacités** nommées. Une capacité est soit de lecture, soit d'écriture ; une capacité d'écriture exige une autorisation du joueur (§ 7.4).

| Compétence | Capacités (lecture) | Capacités (écriture, avec accord) | S'appuie sur | Formulation validée à garder |
|---|---|---|---|---|
| **Calendrier** | `prochaines_epreuves(filtres)`, `epreuve(id)`, `mes_inscriptions`, `departs(epreuve)` | `ajouter_au_calendrier_perso` (n'existe pas aujourd'hui) | `nils_calendrier`, `club.calendrier`, `departs.*` | non |
| **DATA** | `trajet_index(depart, vise)`, `lecture_index(periode)`, `ou_je_perds(saisons)`, `evolution_parties(n)`, `repere(indicateur, tranche)`, `carte(trn_id)` | — | fonctions `chat_*`, `reperes_externes`, `chat-analyse` | les gabarits des boutons (voie directe, inchangée) |
| **Mérite** | `ma_situation`, `classement(filtre)`, `fiche(joueur)`, `epreuves_qui_comptent` | — | `nils_merite`, fiches VPS, `chat_points_merite` | oui : gabarits et tableaux du Mérite |
| **Conseil de jeu** | `conseil(secteur, message)` (réponse complète), `exercices(secteur, cause, lieu, index)`, `fiche(code)` | — | sous-workflow v0.23.x, `kg_consulter`, `kg_classer_exercices` | oui : le conseil complet, déjà relu |
| **Débrief** | `ouvrir(partie)`, `diagnostic(partie)`, `enseignements(joueur, n)` | `enregistrer_cause(trou)` | `proto_diagnostic`, `proto_ouvrir_contexte`, `enregistrer_cause_trou` | non |
| **Règles** | `repondre(question)` | — | sous-workflow v1.2 | **oui** : citation exacte |
| **Savoir EOS** | `rechercher(question)` (vidéos, livres) | — | `parachute_recherche` | non |
| **NPE** (lot 4) | `diagnostic_progression(objectif)`, `priorites`, `proposer_plan(horizon, dispo)`, `bilan` | `declarer_objectif`, `garder_seance` | V3.1 : Jev objectif, `objectif_cellule`, engagements | non |
| **Mémoire** | lecture du bloc chat du carnet (une colonne) | — (Mnémo écrit la nuit) | `carnet_joueur` (à créer) | non |

**Règle** : une compétence qui n'a pas de fonction métier déterministe derrière elle n'est pas une compétence, c'est de la rédaction ; elle reste dans le conducteur (cas de la conversation libre).

---

## 6. La conversation dans cette architecture

### 6.1 Les cinq couches du conducteur

| Couche | Qui | Ce qu'elle fait | Ce qu'elle ne fait pas |
|---|---|---|---|
| **1. Contraintes techniques et métier** | code | droits du joueur (jeton, mineur, pause), sécurité, disponibilité des compétences, budgets (appels, temps, jetons), interdits issus de l'état (décision prise, question déjà répondue, changement de sujet), écritures soumises à accord | choisir un parcours |
| **2. Catalogue** | données (CC-4) | ce que chaque compétence sait fournir : capacités, données, explications validées, exemples, variantes, rapidité | décider |
| **3. Compréhension** | LLM (Jev q1.7) | ce que le joueur fait (fil, intention, décision, correction…), **ce dont il a besoin** (`besoins`) et **le registre attendu** | appeler quoi que ce soit |
| **4. Sélection** | code, sur proposition du LLM | garde les besoins compatibles avec les contraintes, les associe aux capacités du catalogue, borne leur nombre, trace ce qui est retenu et écarté | inventer un besoin que Jev n'a pas lu |
| **5. Composition** | LLM (rédaction) + code (contrôle) | compose la réponse à la profondeur du registre, à partir des éléments des compétences ; peut signaler un manque (tour de complément) ; le code contrôle le contrat | dénaturer une prescription ou une règle, expliquer sans source |

Pendant un tour :
1. L'orchestrateur lit le message ; Jev le qualifie (besoins et registre compris) ; l'état de session est chargé.
2. Le conducteur reçoit : le message, la lecture Jev, l'état de session, le profil.
3. **Sélection** : aucune compétence (échange, partage, merci, clôture, information déjà dans l'état), une (réponse directe), ou plusieurs (demande composée).
4. Appels, avec un budget de temps total.
5. **Composition** à la profondeur du registre. Une formulation validée est reprise telle quelle (§ 6.3 bis).
6. Si la rédaction signale qu'il lui manque un élément du catalogue (« je n'ai pas la tendance au putting »), **un seul tour de complément** est permis (§ 6.3).
7. Contrôle du contrat (code) : question déjà répondue, conseil redonné, décision ignorée, chiffre ou explication absents des résultats, budget technique, plus d'une question ouverte.
8. Résumé de tour rendu à l'orchestrateur, qui l'écrit dans l'état de session.

### 6.2 Les garde-fous (ce qui remplace la « table de plan »)

La v1.0 proposait une table « telle intention → telles compétences ». C'était un nouvel entonnoir déterministe : elle figeait un parcours par intention. En v1.1, le code ne dit **pas quoi faire** ; il dit **ce qui est interdit ou borné**. Le choix positif vient de la compréhension (Jev).

| Garde-fou (code) | Exemple de cas couvert |
|---|---|
| Une compétence indisponible ou sans droit n'est pas appelée ; la réponse le dit | jeton expiré : pas de DATA, « je n'ai pas accès à tes cartes en ce moment » |
| Une décision du joueur suspend les besoins qui la contredisent | « non, juste la date » : plus de besoin `plan` dans la session |
| Une information déjà dans l'état n'est pas redemandée ni recalculée | disponibilités données au tour 3 |
| Un changement de sujet ferme le sujet actif | Grand Prix après l'objectif d'index |
| Le NPE n'est retenu que sur intention explicite ou objectif actif | « c'est quand ma compète ? » ne déclenche pas de plan |
| Au plus 3 compétences par tour + 1 complément ; budget de temps total (fixé par la mesure L0-5) | demande composée |
| Aucune écriture sans accord dans le tour | séance, objectif, calendrier |
| Jev incertain sur les besoins : aucune compétence, une question courte | message ambigu |

Chaque garde-fou est versionné, testé au banc et justifié par un cas. Il n'y a pas de ligne « intention X → compétences A, B, C ».

### 6.3 Réutiliser les appels LLM existants, sans appel de planification

| Besoin | Appel utilisé | Coût ajouté |
|---|---|---|
| Comprendre l'intention et les besoins, choisir le registre | **Jev** (TypeSafe), l'appel qui existe déjà : q1.7 ajoute `besoins` et le registre | ~quelques dizaines de jetons de sortie |
| Composer la réponse | la **rédaction** du conducteur (Sonnet), l'appel qui existe déjà | aucun |
| Combler un manque découvert en rédigeant | la rédaction renvoie un signal structuré (« besoin : `data.ou_je_perds` ») au lieu d'un texte ; le code vérifie les garde-fous, appelle, puis relance la rédaction **une fois** | un appel de rédaction de plus, **seulement** sur ces tours (cible < 15 % des tours composés, à mesurer) |
| Relire | la « Reprise » existante, **seulement** sur signal du contrôle de code | inchangé |

Ce qu'on n'ajoute pas : un appel « planificateur » à chaque tour, ou une boucle d'agent avec outils.

### 6.3 bis Qui rédige

| Cas | Rédacteur |
|---|---|
| Échange sans compétence | conducteur |
| Une compétence de données (Calendrier, DATA, Débrief) | conducteur, à partir des données |
| Règles | **le texte des Règles**, gardé ; le conducteur ajoute au plus une phrase |
| Conseil complet (le joueur demande un conseil sur un geste) | **le conseil de jeu**, gardé (relecture, fiches) ; si le joueur demande ensuite d'aller plus loin, le conducteur développe à partir des `explications` et `exemples` rendus par la compétence, sans toucher aux `prescriptions` |
| Conseil de jeu en complément (exercices pour une préparation) | conducteur, à partir des exercices rendus |
| Mérite (situation, classement) | **gabarits du Mérite**, gardés |
| Plusieurs compétences | conducteur ; une formulation validée y entre comme un bloc cité, jamais réécrite |

Une seule rédaction par tour en règle générale (hors tour de complément). La double rédaction (le conseil rédige, puis le conducteur réécrit) est interdite : elle coûte deux fois et dégrade un texte validé.

### 6.4 Profondeur rédactionnelle adaptative

**Principe** : NILS peut répondre en dix mots ou développer en plusieurs paragraphes. La profondeur dépend de la demande, de sa complexité, du contexte et du besoin pédagogique. **Aucun registre n'impose de quota de mots.**

| Registre | Quand | Ce qui fait une bonne réponse | Budget technique (plafond de sécurité, pas une cible) |
|---|---|---|---|
| **Bref** | fait, date, oui/non, règle simple | la réponse dans la première phrase, rien d'autre | ~200 jetons |
| **Conseil** | un problème de jeu, une demande d'aide pratique | la cause probable, quoi faire, pourquoi ; une idée directrice | ~450 jetons |
| **Explication** | « explique-moi », « pourquoi », « en détail » | plusieurs paragraphes si la connaissance existe ; progression simple → précis ; un exemple ; mise en page téléphone | ~1 100 jetons |
| **Reformulation** | « j'ai pas compris », « pas clair » | **un autre angle** (image, sensation, étape, exemple concret, chiffre) ; pas la même explication en plus long ; peut être plus courte | ~600 jetons |
| **Discussion** | mental, stratégie, ressenti, « comment tu gères ça » | un échange de fond, relié à ce que dit le joueur, sans liste de recettes | ~900 jetons |
| **Analyse DATA** | « analyse mes cartes », « où je perds des coups » | structurée : constat chiffré, ce qui ressort, ce que ça veut dire ; chiffres des outils seulement | ~1 100 jetons |
| **Plan** | plan de progression demandé | développé (semaines, séances, points de contrôle) quand le joueur le veut | ~1 600 jetons |

Les échanges (partage, bonne nouvelle) et les clôtures relèvent du registre bref, sans conseil glissé.

**Budgets techniques** contre les réponses inutilement longues :
- jetons maximaux par registre (valeurs ci-dessus, à régler sur la baseline) : un **plafond de sécurité**, jamais un objectif à atteindre ;
- contrôle de code : phrases répétées, résumé final redondant, liste non demandée, première phrase qui ne répond pas à une demande simple ;
- une réponse qui touche son budget est signalée à Maât (délayage ou budget trop court) ;
- le registre vient de Jev ; le joueur peut le changer (« fais court », « détaille ») et ce choix vaut pour la session.

**Ce qui disparaît comme règle conversationnelle** : « 60 mots au plus (vise 40) » pour un conseil ou une explication (agent, « Norme » v1.9.79), « 60 mots » de la relecture et des « Coupes » du conseil de jeu, « une idée, trois phrases ». Ils sont retirés du conducteur dès la copie de P1, et de l'agent et du conseil de jeu au lot 2 (B, L2-9), une fois le banc de profondeur passé.

### 6.5 R8 et R9 révisées (à valider par Kris)

**R8. La profondeur qu'il faut** *(remplace « Une idée, la bonne longueur »)*
La réponse a une idée directrice claire. Sa profondeur suit le registre du tour : brève pour un fait ou un échange, concise pour un conseil pratique, développée pour une explication, une discussion, une analyse ou un plan demandés. Aucun nombre de mots n'est une règle. On ne délaie pas (pas de répétition, pas de résumé de ce qui vient d'être dit, pas de liste non demandée) et on n'ampute pas une explication demandée. Une réponse longue est découpée pour être lue sur un téléphone et peut proposer d'aller plus loin. Le repère de réussite et l'offre d'exercice viennent quand ils servent, sans quota.

**R9. Réparer en changeant d'angle** *(précise R9)*
« Tu n'as pas compris », « pas clair », « toujours pas » : NILS repart des mots du joueur, cherche ce qui a bloqué, et réexplique **autrement** (une image, une sensation, une étape, un exemple concret, un chiffre). Il ne répète pas la même explication, et il ne la rallonge pas par défaut : la reformulation peut être plus courte. Après deux incompréhensions, une question simple pour trouver ce qui bloque est permise.

## 7. Contrats

### 7.1 Appel de compétence (`appel_competence` v1)

```yaml
v: 1
requete_id: "orch:15452"          # identifiant du tour
session_id: "fz-<uuid>-<horodatage>"
joueur: {membre_id, jeton_delegue: "<référence, jamais journalisée>", mineur: false, pause: false}
autorisations: [lecture_donnees, lecture_calendrier]      # écritures : seulement si accord du joueur dans ce tour
capacite: "calendrier.prochaines_epreuves"
but: "date de la prochaine compétition du joueur"         # une phrase, pour le journal
parametres: {horizon_jours: 60, type: ["club", "federale"]}
profondeur_demandee: bref | conseil | explication | reformulation | discussion | analyse | plan   # v1.1 : le registre du tour
elements_voulus: [donnees, explications, exemples, variantes, actions]                         # v1.1 : ce que le conducteur compte utiliser
angle_deja_utilise: null | "image" | "sensation" | "etape" | "chiffre"                         # v1.1 : pour une reformulation
contexte: {faits: [{cle: index, valeur: 8}], sujet: "préparer la prochaine compétition"}   # seulement ce qui sert
chaine: ["conducteur"]            # qui a appelé, pour empêcher les boucles
profondeur: 1                     # 2 au maximum
budget: {ms: 4000, appels_llm_max: 0}
idempotence: null | "obj:<membre>:<hash>"   # obligatoire pour une écriture
```

### 7.2 Réponse de compétence (`reponse_competence` v1)

```yaml
v: 1
statut: ok | partiel | vide | indisponible | refus | erreur
resultat: {...}                   # données structurées, propres à la capacité
sources: [{type: rpc, nom: nils_calendrier, lu_le}, {type: fiche, code: "PUT-03"}]
fiabilite: forte | moyenne | faible
limites: ["calendrier fédéral non couvert après le 31/12"]
manques: [{cle: dispo_semaine, utile_pour: "plan de séances"}]
conclusions_autorisees: ["la prochaine épreuve trouvée est le 05/01"]
conclusions_interdites: ["il n'y a pas d'autre compétition"]   # obligatoire quand statut = vide
suggestions: [{capacite: "data.ou_je_perds", pourquoi: "objectif d'index déclaré"}]
texte_valide: null | {texte, garder: true, origine: "regles_v1.2"}
# --- v1.1 : de quoi composer une réponse de profondeur variable ---
couverture: suffisante | partielle | insuffisante        # ce que la compétence sait vraiment sur la demande
explications:                                            # validées ou sourcées, jamais générées dans la compétence
  - {niveau: essentiel | detaille, texte, statut: valide | source, source: "fiche:PUT-03" | "eos:livre:<id>"}
exemples: [{texte, contexte: "sur un green rapide", source}]
variantes: [{angle: image | sensation | etape | chiffre, texte, source}]   # quand elles existent
prescriptions:                                           # intouchables : reprises mot pour mot ou pas du tout
  - {texte: "La balle doit être lâchée à hauteur de genou", origine: "regle 14.3b", intouchable: true}
actions: [{type: exercice | seance | partie_entrainement | verifier_carte, libelle, ref: "kg_exercice:EX-23", ecriture: false}]
duree_ms: 812
```

**Règles de composition (v1.1)**
- Le conducteur **ne crée pas d'explication** au-delà de `explications`, `exemples` et `variantes` reçus. Si `couverture` est `partielle` ou `insuffisante`, il dit ce qu'il sait, précisément, et s'arrête là (R10).
- Une `prescription` (règle, consigne technique validée, dosage d'exercice) est reprise **mot pour mot**, ou n'apparaît pas. Elle n'est ni résumée ni reformulée.
- Une reformulation (R9) choisit une `variante` d'un autre angle que `angle_deja_utilise` ; s'il n'y en a pas, le conducteur peut reformuler à partir des `explications` sans rien ajouter de nouveau sur le fond.
- Une `action` n'est qu'une proposition ; toute écriture suit le § 7.4.
- L'inventaire de ce que chaque compétence sait fournir en explications et variantes est **à établir** (B, L0-6) : il n'est pas vérifié aujourd'hui.

**Règles du contrat**
- `vide` n'est jamais « il n'y en a pas » : la compétence remplit `conclusions_interdites`. C'est la réponse au critère « une absence dans les données n'est pas une absence réelle ».
- `suggestions` est une proposition au conducteur, jamais un appel automatique.
- Une compétence ne pose pas de question au joueur : elle déclare un `manque`. Le conducteur décide s'il vaut la peine de demander (principe 3 de Kris).

### 7.3 Collaboration entre compétences

| Mécanisme | Quand | Limites |
|---|---|---|
| **Coordination par le conducteur** (défaut) | toute demande qui touche plusieurs compétences | besoins lus par Jev, bornés par les garde-fous (au plus 3 + 1 complément) ; budget de temps total |
| **Appel direct d'une capacité** | une compétence ne peut pas produire son résultat sans une donnée d'une autre (le Mérite a besoin des épreuves à venir ; le NPE a besoin des tendances DATA) | capacités de **lecture** listées d'avance (tableau ci-dessous) ; profondeur 2 ; refus si la capacité est déjà dans `chaine` ; jamais d'écriture |
| **Événement métier** | un fait nouveau intéresse un autre module plus tard | file en base, consommée par une tâche ; aucun effet visible pour le joueur sans un tour de conversation |

**Appels directs autorisés (liste fermée, à étendre par décision)**
| Appelant | Capacité appelée | Pourquoi |
|---|---|---|
| Mérite | `calendrier.prochaines_epreuves` | « où marquer des points » sans inventer les points futurs |
| NPE | `data.trajet_index`, `data.ou_je_perds`, `calendrier.prochaines_epreuves`, `conseil.exercices`, `debrief.enseignements` | construire un plan justifié |
| Débrief | `data.carte` | confronter le ressenti aux chiffres |

Aucune autre compétence n'appelle une autre compétence. Le NPE n'est le passage obligé de rien : le Calendrier, le DATA ou le conseil de jeu répondent seuls quand l'intention n'est pas la progression.

### 7.4 Écritures et autorisations

- Une écriture (objectif, séance gardée, cause d'un trou, ajout au calendrier) n'a lieu que si **le tour en cours contient l'accord explicite du joueur** (Jev q1.7 `decision` ou bouton de confirmation), et passe par une fonction idempotente avec clé.
- Le conducteur propose ; l'orchestrateur exécute l'écriture après la réponse, et la consigne dans le tour.
- Aucune séance ni partie d'entraînement n'est ajoutée à un calendrier sans confirmation (critère de la mission).

### 7.5 Événements métier (`evenement_metier` v1)

```yaml
v: 1
id: uuid
type: carte_disponible | objectif_accepte | seance_declaree | competition_proche | resultat_publie | classement_mis_a_jour | bilan_disponible
membre_id: uuid
cle: "carte:<trn_id>:<tour>"     # unique : un événement en double est ignoré
donnees: {...}                   # références, pas de copie de données
emis_par: "fonction nils_calendrier_collecte"
emis_le: timestamptz
consomme_par: [{module: npe, le}, {module: mnemo, le}]
```

- **Où** : une table dans **Fanzone**, là où naissent les faits sportifs. On n'utilise pas `message_outbox`, qui est un vestige d'un autre usage.
- **Qui écrit** : les fonctions qui changent l'état (import de cartes, collecteur de calendrier, `objectif_declarer`).
- **Qui lit** : une tâche planifiée par consommateur (NPE, Mnémo), qui marque ce qu'elle a traité.
- **Quand** : seulement à partir des lots 3 et 4. Le prototype n'en a pas besoin.

### 7.6 Traçabilité de bout en bout

Chaque appel porte `requete_id` et `chaine`. Le tour (`nils_orch_tours`) gagne un champ `plan` (lignes de table appliquées) et un champ `appels` (capacité, statut, durée, source). Une réponse se relit donc en une requête : lecture Jev → plan → appels → rédaction → contrôle.

---

## 8. Mémoire commune et Mnémo

### 8.1 Nomenclature (vérifiée et à figer)
- **Mnémo** : l'agent de mémoire longue (référence `MNEMO_reference_v1`, v1.2 du 16/11 ; V3.1 du Progression Engine du 21/11). Spécifié, non installé.
- **Hermès** : l'atelier d'agents sur le W3 (Hermes Agent), avec Maât, Ptah, Kaypee, Argos, Thot, Iris, et demain Mnémo. Ce n'est ni un moteur de conversation ni une mémoire.
- Le titre du plan (`…_HERMES_NPE_…`) est gardé pour la continuité des fichiers ; le contenu dit Mnémo.

### 8.2 Trois niveaux

| Niveau | Contenu | Où | Écrit par | Lu par |
|---|---|---|---|---|
| **Contexte immédiat** | sujet actif, faits déclarés, décisions, questions et réponses, conseils donnés, corrections, compétences consultées | EOS : `nils_orch_etat.session` (jsonb, versionné) + `nils_orch_tours` | l'orchestrateur, une fois par tour, à partir du résumé du conducteur | le conducteur (en entier), les compétences (seulement les clés utiles, via `contexte`) |
| **État métier durable** | cartes, calendrier, Mérite, objectifs acceptés, séances gardées, causes de trous | dans leur système : Fanzone (sport), EOS (graphe), carnet (engagements) | les fonctions idempotentes | les compétences |
| **Mémoire longitudinale** | préférences, contraintes, essais, ce qui a marché | EOS : `carnet_joueur` (bloc chat ≤ 1 500 caractères, bloc complet) | **Mnémo**, la nuit, par RPC seulement | le conducteur (une colonne lue avec l'état) |

### 8.3 Règles
- Mnémo n'est **jamais** appelé pendant un tour. Le conducteur lit le bloc chat déjà consolidé.
- Si Mnémo est en panne, rien ne change pendant le tour : le carnet est simplement moins frais.
- Le joueur voit et corrige son carnet (« Ce que NILS retient de toi ») ; une correction est appliquée la nuit suivante ; une suppression est effective sous 24 h.
- Le carnet se reconstruit à partir des journaux : il n'est jamais la seule copie d'un fait.
- Aucune compétence ne garde sa propre mémoire de joueur. L'état propre du conseil de jeu (`proto_conseil_journal.sortie.etat`) et la mémoire de l'agent (`proto_tours`) restent pendant la transition, puis l'état de session les remplace pour la conversation.

---

## 9. Choix techniques écartés, et pourquoi

| Option | Pourquoi écartée maintenant |
|---|---|
| Conducteur = nœud AI Agent n8n avec les compétences comme outils | 1 à 3 appels de modèle de plus par tour (choisir l'outil, relire le résultat), latence et coût en hausse, routage non reproductible au banc, risque d'appels en boucle. La v1.1 garde l'idée utile (le modèle exprime ses besoins) sans la boucle : Jev propose, le code borne, un seul complément (§ 6.3). |
| Ajouter les règles de l'orchestrateur dans l'agent actuel | Créerait un monolithe de plus de 600 000 caractères ; contraire à la règle n°1 de la mission. |
| Un workflow n8n par capacité | Trop de workflows ; une compétence = un workflow, qui expose plusieurs capacités par un paramètre. |
| Une nouvelle table d'état de session | L'état existe déjà par session (`nils_orch_etat`) ; une colonne suffit (décision de principe du plan v1, gardée). |
| L'état partagé côté Fanzone | La conversation et ses journaux sont dans EOS ; deux écrivains sur deux bases n'auraient aucune garantie de cohérence. |
| Réécrire « Decider le domaine » | Trop risqué ; on le vide route par route, sous interrupteur. |

---

## 10. Scénarios de collaboration

### 10.1 Scénario de référence : « de 8 à 4, compétition dans six semaines »

| Tour | Le joueur | Plan | Appels | Ce que NILS fait |
|---|---|---|---|---|
| 1 | « C'est quand ma prochaine compète ? » | Calendrier seul | `calendrier.prochaines_epreuves` | Donne la date et le lieu. Pas de plan proposé. Si la liste est vide : « je ne la trouve pas dans les calendriers publiés » et ce qui est couvert. |
| 2 | « Je veux passer de 8 à 4, tu m'aides à préparer ces six semaines ? » | intention de progression explicite → Calendrier (déjà dans l'état, pas rappelé) + DATA + exercices | `data.trajet_index(8,4)`, `data.ou_je_perds`, puis `conseil.exercices(secteur prioritaire)` | Situe l'écart, nomme une à deux priorités avec leur preuve (« c'est autour du green que tu perds le plus sur tes 10 dernières cartes »), propose une trame de six semaines **si le joueur la veut**, demande ses disponibilités **seulement** si elles changent la proposition. |
| 3 | « Je peux le mercredi et le samedi matin » | réponse à un manque → aucune compétence nouvelle | — (lot 4 : `npe.proposer_plan`) | Construit la trame : séances ciblées, une partie d'entraînement avec un objectif, une situation de jeu à reproduire, points de contrôle selon les cartes disponibles. Propose de garder ; n'ajoute rien au calendrier sans « oui ». |
| 4 | « Et le Grand Prix de Saint-Cloud, c'est quand ? » | changement de sujet → Calendrier seul | `calendrier.epreuve` | Répond au nouveau sujet, ne reprend pas le plan. |

**Mémoire mobilisée** : l'état de session (index 8, objectif 4, disponibilités, priorités données) ; le carnet en lot 3 (« a déjà essayé l'exercice de l'échelle »).
**Sans NPE** (lots 1 à 3), le tour 3 est une proposition rédigée par le conducteur à partir des données et des exercices validés. **Avec NPE** (lot 4), la proposition vient de `npe.proposer_plan`, qui s'appuie sur la matrice et garde l'engagement.

### 10.2 Les six autres parcours

| Parcours | Compétences | Échanges | Limites | Valeur |
|---|---|---|---|---|
| **A. Débrief → Progression** | Débrief ; NPE si un objectif actif existe (lu dans l'état ou le carnet) | Débrief rend les enseignements ; événement `bilan_disponible` ; le NPE le lit au prochain tour lié à l'objectif | Pas d'ajustement du plan sans objectif actif ; jamais de verdict avant 3 cartes (V3.1) | le plan suit la réalité des parties |
| **B. Mérite → Calendrier** | Mérite, qui appelle `calendrier.prochaines_epreuves` | appel direct autorisé | Aucun point futur inventé : seules les règles de points publiées et les épreuves trouvées | « où jouer pour remonter » est concret |
| **C. Conseil sectoriel → Progression** | Conseil de jeu ; NPE seulement si le secteur fait partie d'un objectif actif | Le retour du joueur (« ça marche mieux ») est consigné dans l'état ; Mnémo le consolide | Sans objectif actif, le conseil reste une conversation autonome | le suivi ne naît que si le joueur s'est engagé |
| **D. Calendrier → Préparation** | Calendrier, DATA, Débrief, exercices | coordonné par le conducteur | Pas d'objectif d'index exigé | préparation utile pour tous, pas seulement les « objectif index » |
| **E. Conversation libre → Compétence** | aucune, puis Conseil de jeu ou Savoir EOS quand le joueur demande de l'aide | la décision du joueur (q1.7) déclenche la ligne de plan | Pas de conseil glissé dans un récit | on écoute d'abord, on aide quand c'est demandé |
| **F. Changement de sujet** | celle du nouveau sujet | `change_de_sujet` ferme le sujet actif dans l'état (il reste consultable) | Pas de reprise forcée ; Mnémo pourra proposer une reprise une autre fois (lot 3) | le joueur garde la main |

---

## 11. Comparaison des deux options

**Option A** : le plan v1. L'orchestrateur est enrichi (état de session, politique du tour, brief commun, contrôle) ; les branches actuelles restent.
**Option B** : ce document. Orchestrateur allégé, conducteur (agent allégé), compétences au contrat commun, contexte partagé, Mnémo.

| Critère | Option A | Option B | Commentaire |
|---|---|---|---|
| Complexité réelle du code | reste élevée : 127 000 + 484 000 caractères, plus un nœud de politique | baisse **si** les compétences sortent de l'agent ; sinon hausse | B n'est pas plus simple par nature ; c'est l'extraction qui simplifie |
| Maintenance, évolutivité | chaque cas ajoute une règle dans la cascade | chaque cas ajoute une capacité ou, rarement, un garde-fou | avantage B, à condition de tenir les garde-fous courts |
| Réutilisation de l'existant | forte | forte : fonctions Supabase, Règles, Conseil de jeu, rédaction de l'agent | égalité ; B réutilise différemment |
| Dépendances entre modules | implicites (ordre de la cascade) | explicites (contrat, liste fermée d'appels directs) | avantage B |
| Qualité conversationnelle | meilleure qu'aujourd'hui, mais deux rédacteurs et des moteurs qui se relaient | un seul rédacteur, un seul état, une seule politique | avantage B, c'est l'objectif de Kris |
| Fiabilité, sécurité | inchangées | à reconstruire par compétence (jeton du joueur, RLS, idempotence) | risque B, maîtrisable par le contrat |
| Latence p50/p95 | ~inchangée | **risque de hausse** sur les demandes composées (appels en série) ; baisse possible sur les conseils si la double rédaction disparaît | décisif ; à mesurer en lot 0 |
| Coûts LLM et n8n | +~150 jetons Jev par tour | une rédaction par tour ; l'Observateur et e8b disparaissent à terme ; risque d'appels de modèle dans les compétences | B moins cher **si** les compétences rendent des données |
| Observabilité, débogage | motifs de cascade, difficiles à suivre | plan + appels + statuts par tour | avantage B |
| Risque de régression | faible, localisé | plus élevé pendant la migration | B exige la voie parallèle et le banc |
| Ajout d'une compétence | nouvelle branche + règles de cascade | nouveau workflow au contrat + entrée au catalogue + vocabulaire de `besoins` dans Jev | avantage B |
| Parcours transversaux | quasi impossibles (un message, un moteur) | natifs (plan à plusieurs compétences) | **seul B** répond au cas de référence |

### 11.1 Conditions où B apporte un gain réel
1. **L'agent est allégé**, pas enrichi : ses compétences embarquées sortent, une par une.
2. **Le LLM comprend, le code borne** : besoins lus par Jev dans l'appel existant, garde-fous en code, un seul complément ; pas de boucle d'agent, pas de parcours figé par intention.
3. **Les compétences rendent des données**, et une seule rédaction a lieu par tour.
4. **Le nombre d'appels synchrones est borné** : 1 par défaut, 3 au plus pour une demande composée, avec un budget de temps. Critère : p95 du conducteur au plus égal à celui de l'agent actuel + 3 s sur les demandes composées, inchangé sur les autres.
5. **L'état de session a un seul écrivain**, versionné.
6. **La migration est parallèle** : l'ancienne voie reste jusqu'à preuve d'équivalence au banc.

Si l'une de ces conditions ne tient pas, B fait moins bien que A. Si elles tiennent, B est la seule option qui rend le cas de référence possible.

### 11.2 Ce qui est commun aux deux options, et donc à faire d'abord
- L'état de session (CT-2), versionné, avec un seul écrivain.
- Jev q1.7 (décision, correction, suggestion, réponse et valeur, faits).
- La coupure de l'essai v0.23.6 et la baseline des bancs.
- `client_msg_id` et le bail de session.
- Le contrôle du contrat de rédaction (R1 à R11).

---

## 12. Les deux prototypes

### 12.1 P1 « Ma prochaine compétition » : le plus petit prototype démonstratif

**Question qu'il tranche** : NILS peut-il tenir une seule conversation naturelle en mobilisant Calendrier, DATA et EOS, **sans supposer que le NPE existe**, en adaptant sa profondeur à chaque tour, sans pousser un plan, et dans une latence acceptable ?

| Élément | Choix |
|---|---|
| Joueurs | le compte de test seulement (`comptes_test`) |
| Compétences | **Calendrier** (enveloppe de `nils_calendrier`), **DATA** (enveloppe de `chat_trajet_index`, `chat_ou_je_perds`, `chat_evolution_parties`, `chat_lecture_index`, avec le jeton du joueur), **EOS** (enveloppe de `kg_consulter` et `kg_classer_exercices`, avec les explications, exemples et variantes que les fiches et le graphe contiennent ; lecture seule, sans toucher au conseil de jeu) |
| Conducteur | un workflow neuf, **copie** des nœuds de conducteur de l'agent v1.9.79 **sans ses plafonds de mots**, + garde-fous, + tour de complément, + une consigne de rédaction (R1 à R11 avec R8 et R9 révisées, à valider par Kris) |
| Compréhension | Jev q1.7 avec `besoins` et registre ; aucun appel de planification |
| Orchestrateur | **un** nœud « Vers le conducteur ? » placé après Jev : compte de test **et** besoins dans le périmètre (calendrier, données, explication technique, préparation). Sinon, chemin actuel |
| État | colonne `session` (CT-2) lue et écrite |
| Écritures | **aucune** (pas d'objectif, pas de séance gardée, pas d'ajout au calendrier) |
| Hors périmètre | NPE, Mnémo, événements, Mérite, Débrief, Règles |
| Repli | toute erreur ou dépassement de budget du conducteur → chemin actuel, motif `conducteur:repli` |

**Scénarios de démonstration** (au banc, puis à la main par Kris), dans une même session sauf mention

| # | Message | Ce qu'il démontre | Attendu |
|---|---|---|---|
| 1 | « C'est quand ma prochaine compète ? » | **réponse directe et courte** | la date et le lieu ; aucun plan |
| 2 | « Je veux passer de 8 à 4, ma prochaine compète est dans six semaines, tu m'aides ? » | **conversation à plusieurs compétences** | Calendrier (déjà dans l'état), DATA, EOS ; une ou deux priorités prouvées ; une proposition ; au plus une question |
| 3 | « Explique-moi en détail pourquoi le petit jeu pèse autant pour passer de 8 à 4 » | **explication approfondie à la demande** | plusieurs paragraphes, chiffres des outils et explications des sources, mis en page pour le téléphone |
| 4 | « J'ai pas compris le coup des up and down » | **incompréhension puis reformulation pédagogique** | un autre angle (image ou exemple concret), pas la même explication en plus long |
| 5 | « Je peux le mercredi et le samedi » | continuité | trame de six semaines sans rien redemander |
| 6 | « Non, juste la date, pas de plan » (autre session) | décision respectée | plus de proposition dans la session |
| 7 | « Et le Grand Prix de … ? » | **changement de sujet** | répond au nouveau sujet, ne reprend pas le plan |
| 8 | « J'ai fait 79 dimanche, mon meilleur score ! » | **réponse sans conseil imposé** | une réponse de conversation ; aucun conseil glissé |
| 9 | « Explique-moi le fade en détail » (couverture partielle) | fidélité | ce que NILS sait, dit clairement ; rien d'inventé |
| 10 | DATA coupé (panne simulée) | panne | réponse avec le calendrier, « je n'ai pas accès à tes cartes en ce moment », aucun chiffre |
| 11 | Calendrier vide | provenance | « je ne la trouve pas dans les calendriers publiés », jamais « il n'y a pas de compétition » |
| 12 | Même message envoyé deux fois | concurrence | une seule réponse |

**Critères de GO de P1**
- 12 scénarios sur 12 conformes, relus par Kris.
- 0 chiffre absent des résultats de compétences ; 0 conclusion interdite ; 0 explication sans source ; 0 prescription dénaturée.
- Profondeur (grille du banc P, B § 4.1 bis) ≥ 4/5 en moyenne et ≥ baseline sur chaque critère.
- Latence et coût **relatifs à la baseline** mesurée en L0-3 : sur la demande composée, p95 ≤ p95 actuel de l'agent et médiane ≤ baseline + 3 s ; coût d'un tour composé ≤ celui d'un tour de conseil de jeu. Les valeurs de la v1.0 (20 s, 12 s) sont gardées comme hypothèses à confronter.
- Tour de complément sur moins de 15 % des tours composés (à confirmer).
- Aucune régression sur le reste du trafic du compte de test (bancs CB, CC, Jev).
- Repli fonctionnel sur panne de chaque compétence.

**Risques**
- Latence des appels en série (mesurée en L0-5, bornée par le budget).
- Expiration du jeton du joueur pendant le tour (statut `indisponible`, repli).
- Une consigne de rédaction nouvelle : régression de ton (validation niveau 2, banc).
- Réponses longues qui délayent (budgets techniques, contrôle, Maât).
- Couverture pédagogique insuffisante des fiches et du graphe (scénario 9, inventaire L0-6).
- Écart de comportement entre la copie du conducteur et l'agent de production (gel, contrôle d'écart, fusion L2-0).

### 12.2 P2 « Mon objectif 8 → 4 » : la progression structurée (lot 4)

**Question qu'il tranche** : NILS peut-il accompagner un objectif dans la durée, avec un plan justifié, un engagement gardé et un suivi, sans pousser le NPE hors de propos ?

- **Prérequis** : P1 fusionné dans l'agent ; Calendrier et DATA migrés ; carnet et engagements ; matrice v0 ; NPE à blanc relu ; événements métier.
- **Compétences** : NPE, qui appelle DATA, Calendrier, EOS et Débrief par la liste fermée (§ 7.3) ; Mnémo pour la reprise entre sessions.
- **Parcours** : le scénario de référence complet (§ 10.1), tour 3 compris : plan proposé, accepté, engagement écrit après accord, carte nouvelle qui déclenche un jalon, reprise au prochain tour pertinent, jamais de notification automatique.
- **Scénarios** : plan demandé, plan refusé, objectif modifié, carte décevante après deux semaines, moins de 3 cartes (aucun verdict), changement de sujet pendant le suivi, Mnémo coupé.
- **Critères de GO** : V3 § 8 (0 chiffre inventé, 0 verdict sous 3 cartes, 0 écriture sans accord) + banc de profondeur sur le registre « plan ».

---

## 13. Limites, contraintes et risques de l'architecture

| # | Risque | Effet | Parade |
|---|---|---|---|
| R1 | Le conducteur grossit et redevient un monolithe | retour à la situation actuelle | budget de complexité, revue à chaque version, aucune fonction métier appelée hors compétence |
| R2 | Latence des appels en série | réponses de 20 s et plus | budget, plafond d'appels, mesure de lot 0, compétences rapides (fonctions SQL) |
| R3 | Double rédaction | coût et texte dégradé | contrat : données d'abord, `texte_valide` gardé tel quel |
| R4 | Jeton du joueur absent ou expiré dans une compétence | données vides prises pour une réalité | statut `indisponible`, `conclusions_interdites`, repli |
| R5 | Écritures concurrentes de l'état | perte d'une décision | un seul écrivain, version, bail |
| R6 | Boucles et cascades d'appels | lenteur, coût | liste fermée d'appels directs, `chaine`, profondeur 2 |
| R7 | Migration longue avec deux voies | double maintenance | une compétence à la fois ; l'ancienne branche est retirée deux semaines après l'équivalence |
| R8 | NPE poussé partout | contraire au critère produit | NPE seulement sur intention explicite ou objectif actif (garde-fou) |
| R11 | Réponses longues qui délayent | lecture pénible sur téléphone, coût | registres, budgets techniques, contrôle du délayage, suivi par Maât |
| R12 | Explication inventée faute de connaissance | conseil faux, perte de confiance | `couverture`, règle « pas d'explication sans source », P11 au banc |
| R9 | Mélange d'épreuves en élargissant la mémoire | réponses fausses (incident du 14/10) | clé `trn_id` gardée dans le contexte du conducteur |
| R10 | Versions concurrentes des workflows (sessions parallèles) | régression silencieuse | une numérotation unique, LISEZMOI à chaque publication (pratique actuelle) |
