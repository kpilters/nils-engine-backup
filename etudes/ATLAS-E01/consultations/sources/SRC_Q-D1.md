# ATLAS-E01 — Extraits filtrés pour DEVOS (Q-D1)

Préparé par ATLAS le 29/11/2026, GO 0, tâche E01-SRC. Lecture de G: par Read ciblé et Grep sur fichiers nommés.
**Statuts** : [V] lu ce jour dans le fichier cité ; [D] le contenu décrit l'état à la date du document, pas l'état réel ; [H] hypothèse d'ATLAS ; [I] inconnu.
**Filtrage** : noms de credentials retirés (`[nom de credential retiré]`, type conservé) ; URL d'hôtes et adresses internes retirées ; identifiants de workflows tronqués ; aucune donnée personnelle.
La question est dans `consultations/DEMANDES.md` (Q-D1 : (a) Règles sans Claude en recette ; (b) `merite.interroger` sans écriture de contexte).

---

## 1. Lot G v2 — §1 Transmission à CORE

Source : `NILS SHARED/05_SKILLS/NILS_lot_G_transmission_CORE_v2.md`, §1, l. 5-24. SKILLS, 25/11/2026. [V lecture] [D état au 25/11]

| Composant | Workflow | Capacités |
|---|---|---|
| Joueurs et clubs | `gBW2Fd98…` | `joueurs.chercher`, `joueurs.resoudre`, `clubs.resoudre` |
| Mérite | `fWz91XXZ…` | `merite.interroger` |
| Règles | `fs06y7Z7…` | `regles.repondre` |
| Débrief | `h4pBQovD…` | `debrief.entonnoir`, `debrief.dossier_epreuve` (écritures suspendues) |
| Banc G | `eVwAdsnr…` | 34 cas, manuel |
| Greffe Format mérite | `6qGI9hb2…` | recopie du gabarit de production |

| Capacité | Paramètres | Statuts | Coût | Latence | Écritures |
|---|---|---|---|---|---|
| `merite.interroger` | `fiche`, `question` | ok, partiel (précision), vide/nc, refus, indisponible | 0 LLM | 200-300 ms | `nils_q_journal` + `nils_m.contexte` |
| `regles.repondre` | `question` (3-1500 car.) | ok, partiel (clarif), vide (silence), refus | 1 Sonnet + 1 embedding si rédaction | 0,5 s sans LLM ; 7,6-9,7 s avec | EOS : question en attente si clarification |

« CORE reste seul responsable du branchement. » Contrats détaillés et `conclusions_interdites` : `NILS_lot_G_competences_recette_et_contrats_v1.md` §4 (non extrait ici).

## 2. Lot G v2 — §2 Audit de `nils_m.contexte` (point b)

Source : même fichier, §2, l. 26-44. [V lecture] [D état au 25/11]

Constats (lecture seule) :
- `nils_m.contexte` : une ligne par `user_id` ; colonnes `fiche` (jsonb), `intention`, `n_tours`, `cree_le`. 3 lignes en tout.
- Lecture : `public.nils_merite_contexte()` rend `fiche`, `intention`, `age_s` si la ligne a moins de 30 min et `n_tours ≤ 10`. **Écriture : uniquement par `nils_merite`** (upsert pour les résultats ok et nc).
- La fiche conservée comporte au moins `intention`, `sujet`, `liste`, `sexe`.
- Le banc a fait monter `n_tours` à 7 sur la ligne du compte pilote (écritures de l'enveloppe) ; rien supprimé.

Représentation proposée dans l'état commun CORE (`session.etat.merite`, pas de nouvelle mémoire) : `intention, sujet{type,nom|club|noms}, liste, sexe, categorie, zone, ligue, periode, nombre, mois_resolu, precision_en_attente{quoi,options[]}, maj_le, tours_depuis` ; durée de vie 30 min / 10 tours, portée par CORE.

Mode visé, citation : « l'enveloppe continue d'écrire `nils_m.contexte` tant que CORE ne fournit pas l'état. Prochaine étape côté enveloppe : accepter `contexte.merite` dans CC-1 et le renvoyer en `resultat.suivi.merite` (déjà présent dans la sortie), avec un mode « sans écriture de contexte ». Tables historiques inchangées. » Point à trancher avec CORE : « qui fusionne `suivi.merite` dans l'état après chaque tour ».

Complément, plan lot 1 §9, l. 199 (`05_SKILLS/PLAN_OPERATIONNEL_LOT1_recherche_et_calendrier_v1_2026-11-28.md`, 28/11) [V lecture] [D] : écritures de Mérite = `fanzone.nils_q_journal` (**toujours**) et `nils_m.contexte`. « Le circuit historique ne peut pas tourner en lecture seule » ; la récupération des fiches VPS reste `execute:false` dans l'enveloppe.

[H d'ATLAS] Comme l'écriture de `nils_m.contexte` se fait **dans la RPC `nils_merite`**, et non dans un nœud de l'enveloppe, un mode « sans écriture » côté enveloppe pourrait demander un paramètre ou une variante de la RPC. L'écriture du journal `nils_q_journal` resterait de toute façon. À confirmer : corps de `nils_merite` non lu (34 Ko).

## 3. Lot G v2 — §7 Règles de golf

Source : même fichier, §7, l. 81-83. [V lecture] [D état au 25/11]
- Texte validé rendu tel quel (`texte_valide.garder:true`) avec les références.
- Les `conclusions_interdites` empêchent d'ajouter une règle, un numéro, une pénalité ou une distance absents du texte, et de répondre de mémoire quand l'ancrage est insuffisant (cas G02 : silence).
- « Test de continuité sur plusieurs tours : non réalisé. »

Complément, plan lot 1 §9, l. 200 [V lecture] [D 28/11] : `regles_mettre_en_attente` écrit `regles_conversation` ; `regles_question_effective` lit puis supprime cette ligne et lit `nils_orch_tours` ; `regles_contexte` est une lecture pure. « En plus d'un appel Sonnet, la décision `rediger` consomme **un embedding**. »

## 4. Note CORE Règles du 26/11

Source : `NILS SHARED/05_SKILLS/NOTE_CORE_regles_perimetre_recette_2026-11-26.md`, l. 1-18. CORE, 26/11/2026. Lecture seule des définitions, aucune donnée de conversation. [V lecture] [D état au 26/11]

Fonctions :
- `regles_contexte(question, embedding, nb)` : **lecture pure** (STABLE). Dépend du corpus de référence non personnel (`regles_chunks` 835 lignes, 22 Mo avec embeddings ; `regles_index` 354 ; `regles_editions`, `regles_faits_lexique`, `regles_questions_clarif`, `regles_synonymes`, `nils_reglages` pour le seuil) et de fonctions `regles_recherche`, `regles_faits`, `regles_completer_famille`, etc.
- `regles_mettre_en_attente(session, question, fait)` : **écrit** dans `regles_conversation`.
- `regles_question_effective(session, message)` : lit puis **supprime** la ligne `regles_conversation` (fenêtre 15 min) et **lit `nils_orch_tours`** de la session (domaine « regles », 30 min) pour reconstituer le fil.

Périmètre minimal proposé (sans charger le corpus) :
1. EOS Recette : `regles_conversation` + `regles_question_effective`, `regles_mettre_en_attente`, `regles_message_situe`, `regles_message_vague`, `nils_normaliser` copiés tels quels ; `nils_orch_tours` de recette existe déjà.
2. Corpus **non copié** : la copie de recette lit `regles_contexte` en production sous `set transaction read only`, avec la seule question effective calculée en recette.
3. Credentials : deux (EOS Recette ; production en lecture seule pour le contexte).
4. Les demandes de précision fonctionnent : le fil se reconstitue sur les tours de recette.
Réserve SECURITY : rôle de lecture seule dédié pour le contexte en production (aujourd'hui un rôle général).

État : création en EOS Recette **non aboutie** (confirmation du connecteur restée sans réponse, délai 120 s) ; « Rien n'a été créé. Le script est prêt. »

[H d'ATLAS] Le point 2 suppose que l'**embedding** de la question est compatible avec celui du corpus de production (même modèle). Changer de fournisseur d'embedding imposerait de recalculer le corpus. La question (a) porte surtout sur la **rédaction Sonnet**.

## 5. Fiche LEGACY 06 Règles v1.2 (publiée)

Source : `NILS LEGACY/03_REVERSE_ENGINEERING/LEGACY_FICHE_06_REGLES_v1.2.md`, l. 1-45. LEGACY, reverse engineering L2 sur l'export `02_EXPORTS_JSON/23aa54fe_Regles_v1.2_PUBLIEE_RECONSTITUE_23aa54fe.json` (13 nœuds). Date de la fiche non indiquée dans les lignes lues. [V lecture] [D]

- **Responsabilité** : question effective (RPC, gère les relances) → embedding OpenAI `text-embedding-3-small` → contexte (`regles_contexte`, 6 extraits) → décision **100 % déterministe** par code → rédaction Sonnet **seulement si la base a ancré la réponse** [Code].
- **Décision** (nœud « Aiguillage ») : `relance` → silence ; `ancre_suffisante` faux → silence ; `question_clarif` → précision (question + choix ; question d'origine mise en attente) ; sinon rédiger.
- **Prompt** : Sonnet, `max_tokens` 2000, trois blocs obligatoires (Décision / Ce que tu fais / Référence), 200 mots, texte brut ; règles épicènes ; vocabulaire officiel ; rappel d'une règle en stroke play ; « dépend du club » → vérifier les Règles locales.
- **Protections** : seule source = extraits ; rien hors extraits ; ne jamais parler des « extraits » ; cœur non couvert → 2 phrases maximum + renvoi ; erreur sur `max_tokens` (« une règle n'est jamais servie à moitié ») ; silence = texte fixe sans LLM.
- **Accès** : trois RPC Postgres EOS ; credentials de types Postgres, OpenAI, Anthropic (noms retirés).
- **Écart brouillon / publiée** : brouillon `3b42059f` ≠ publiée `23aa54fe` (une puce de prompt) ; **brouillon non exporté**.
- **Comportements implicites** : les relances ne déclenchent aucune recherche ; `max_tokens` provoque une erreur du sous-workflow que l'orchestrateur doit absorber [Hypothèse LEGACY].
- Interrupteurs figés : aucun.

### 5.1 Nœuds de Règles v1.2 (noms et types seulement)

Source : même fiche, table l. 30-45 (extraction automatique de l'export). [V lecture] [D]

| Nœud | Type | Suite |
|---|---|---|
| Entrée (appelé par l'orchestrateur) | executeWorkflowTrigger | Lire la requête |
| Lire la requête | code | Question effective |
| Question effective | postgres (RPC `regles_question_effective`) | Embedding de la question |
| Embedding de la question | httpRequest (OpenAI embeddings) | Contexte règles |
| Contexte règles | postgres (RPC `regles_contexte`, 6) | Aiguillage |
| Aiguillage | code | Selon la décision |
| Selon la décision | switch | Construire le prompt / Mettre la question en attente / Sortie règles (repli) |
| Construire le prompt | code (4 142 car.) | Rédaction (Sonnet) |
| **Rédaction (Sonnet)** | httpRequest (API Anthropic Messages) | Sortie règles (réponse) |
| Sortie règles (réponse) | code | — |
| Mettre la question en attente | postgres (RPC `regles_mettre_en_attente`) | Sortie règles (précision) |
| Sortie règles (précision) | code | — |
| Sortie règles (repli) | code | — |

[H d'ATLAS] Nœuds directement liés au fournisseur : « Rédaction (Sonnet) », et la lecture de sa sortie dans « Sortie règles (réponse) » ; peut-être « Construire le prompt » si le format de requête change. L'enveloppe `fs06y7Z7…` appelle ce sous-workflow de production ; son export n'est **pas** dans LEGACY.

## 6. Modèle d'adaptation : C-a du Calendrier

Source : plan lot 1, §3.2, l. 94-110. SKILLS, 28/11/2026. [V lecture] [D]
- **C-a** : l'appel HTTP Anthropic devient un appel HTTP OpenAI de recette (Responses, fonction imposée, **mêmes** consignes, **même** schéma) ; seule la lecture de l'argument change (`content[tool_use].input` → `output[function_call].arguments`). Taille annoncée : « 1 nœud HTTP + 3 lignes ». Raison : « Anthropic est exclu de la recette ».
- **C-c** : `trace.modele` renseigné avec le modèle réellement appelé (2 lignes).
- Inchangés : consignes, recoupement déterministe, gabarit, sortie CC-2.
Différence avec Règles [H d'ATLAS] : le Calendrier utilise son LLM pour lire des filtres (sortie structurée, bornée par un recoupement) ; Règles l'utilise pour **rédiger** le texte rendu au joueur. Une dérive de fournisseur touche donc directement le texte (LEG-0042 sorties coupées, LEG-0043 épicène).

## 7. Nœuds Mérite de l'orchestrateur de production (point b, contexte)

L'export de l'enveloppe `merite.interroger` (`fWz91XXZ…`) **n'est pas dans LEGACY** (`02_EXPORTS_JSON` ne contient que l'Agent, l'Observateur, le Compagnon, le Conseil de jeu, l'Orchestrateur et Règles) [V Glob du 29/11]. Pour situer ce que l'enveloppe ne porte pas, voici les nœuds Mérite de l'orchestrateur v2.9.56.

Source : `NILS LEGACY/03_REVERSE_ENGINEERING/LEGACY_FICHE_01_ORCHESTRATEUR_v2.9.56.md`, table l. 155-178 (lignes contenant « Mérite »). [V lecture] [D]

| Nœud | Type |
|---|---|
| Décision retenue | code |
| Vers le Mérite ? | if |
| Entree merite | code |
| Interpréter (Mérite) ? | if |
| Interprète (Haiku Mérite) | httpRequest (API Anthropic) |
| Lire la fiche (Mérite) | code |
| Fiche Mérite ? | if |
| nils_merite (Fanzone) | httpRequest (RPC REST) |
| Fiche à attendre ? | if |
| Fiche Mérite (VPS, attente) | httpRequest (service VPS) |
| nils_merite (relecture) | httpRequest (RPC REST) |
| Format merite | code |
| Repli après Mérite ? | if |
| Fiches Mérite à récupérer | code |
| Fiches Mérite (VPS) | httpRequest (service VPS) |

Fiche 01, l. 19 : « Un seul prompt LLM dans le nœud : l'interprète Mérite (Claude Haiku) qui remplit une fiche via un outil `remplir_fiche_merite` (sortie forcée par outil). » [V lecture] [D]

## 8. Ce qui manque
- Export n8n de l'enveloppe Règles `fs06y7Z7…` et de l'enveloppe Mérite `fWz91XXZ…` : absents de LEGACY ; état réel [I].
- Corps des RPC `nils_merite` et `regles_*` : non lus.
- Brouillon Règles `3b42059f` : non exporté (fiche 06).
- Registre des composants l. 61 (voie Claude refusée dans le conducteur de recette) : cité par l'étude, non extrait ici.
