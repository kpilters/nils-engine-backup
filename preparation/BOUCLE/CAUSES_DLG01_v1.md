# CAUSES-DLG01 — Causes des défauts de qualité du premier dialogue réel (DLG01)

- **Mission** : CAUSES-DLG01, boucle d'amélioration D-085, étape 4. Mandant : ZEUS, GO 3. Auteur : ATHÉNA. **30/11/2026, version 1.** Statut : **proposé** (aucune correction n'est décidée).
- **Matériau lu** (autorisation de Kris, D-096) : `C:\NILS\campagnes\CAMP-DIALOGUE-KRIS\20261130-164010\` (`transcript.md`, `tours\T001.json` à `T006.json`, `journal.log`) ; candidat `engine/conducteur/V04_1/` (workflow, `src/`) ; `preparation/K2/campagnes/CAMP-DIALOGUE-KRIS.json` ; `DECISIONS.md` (D-075 à D-096) ; `contrats/ARCHITECTURE_conversation_commune_v1_copie_2026-11-25.md` ; `preparation/ENG-03/SPEC_CONTINUITE_v1_1.md` ; `preparation/F01-R/extraits/EX-1F_GOLF_INTELLIGENCE.md` ; `preparation/BOUCLE/DIAG_DLG01_v1.md` (§ latence seulement).
- **Non lu** : l'évaluation de QUALYS (`qualification/evaluation/QUAL-DLG01_*`), pour rester indépendante. Rien sous `C:\NILS\restreint\`, ni G:, ni Hermes. C4 : l'hôte figure en ligne 1 de `journal.log`. Il n'est pas reproduit ici.
- **Notation** : [V] vérifié par ATHÉNA dans le fichier cité ; [D] déclaré par la source citée ; [H] hypothèse d'ATHÉNA ; [I] inconnu. « CAND l. N » désigne la ligne N de `engine/conducteur/V04_1/candidat/workflow_conducteur_v0_4_1_cand.json`.

---

## 0. Ce que montrent les traces, avant tout défaut

| Tour | Message (résumé) | Compétences appelées | `aiguillage` (intention / domaine) | `lecture_code` (secteur, symptôme, registre suggéré) | Mots | `redaction_ms` | Jetons de sortie |
|---|---|---|---|---|---:|---:|---:|
| T1 | problème de putting | — (échec de transport, DEVOS) | — | — | — | — | — |
| T2 | « je veux corrriger mon putting » | **aucune** | conseil / technique | putting, PUT-00, conseil | 103 | 8 250 | 350 |
| T3 | « les putts courts, de 2 à 3 m » | **aucune** | conseil / technique | putting, PUT-03, conseil | 119 | 10 680 | 400 |
| T4 | arrêter les push au drive | **aucune** | **conversation / libre** | aucun secteur, conseil | 125 | 8 172 | 446 |
| T5 | « elles partent totalement à droite » | **aucune** | conversation / libre | aucun secteur, discussion | 35 | 3 287 | 175 |
| T6 | « elles s'écartent en plus » | **aucune** | conversation / libre | aucun secteur, discussion | 114 | 8 163 | 444 |

Sources [V] : `traces_v04.aiguillage.competences = []`, `competences: []`, `passages_utilises: []`, `cout.appels_llm_competences: 0` et motif de journal `conseil_sans_passage` dans T2, T3, T4 et T6 ; `complement.demande: false` à chaque tour ; `selection.corrections: []` à chaque tour.

**Fait central [V]** : sur les cinq tours aboutis, **aucune compétence n'a été appelée**. Aucun contenu golfique validé (EOS, fiche, exercice, question de diagnostic) n'est entré dans la rédaction. Tout le fond golfique de la conversation vient du modèle de rédaction seul. Les trois défauts golfiques s'expliquent d'abord par là, puis par la consigne réellement envoyée (§ 0.2).

### 0.1 Pourquoi aucune compétence n'est appelée [V, CAND l. 121, nœud gelé « Comprendre et sélectionner (base) »]

La sélection est lexicale (expressions régulières sur le message seul) :
- un appel `eos` exige un **secteur** reconnu **et** un mot de demande. Pour `eos.consulter`, c'est `veutExercice` (« exercice », « travailler », « séance »…). Pour `eos.rechercher`, c'est `veutComprendre` (« pourquoi », « comment », « corriger », « améliorer »…) ;
- la table `SECTEURS` ne connaît **que le putting et le petit jeu** (codes PUT-xx et PJ-xx). Le grand jeu (driver, fers, bois), les trajectoires (push, slice, hook) et les directions (« à droite ») n'y figurent pas. « drive » rend seulement `technique = vrai`, ce qui ne suffit pas sans mot de demande ;
- une réponse à une question **posée par le modèle** (`q-2-1`, `q-drive-1`, `q-5`) n'est jamais reprise par le code. Seules les questions de diagnostic EOS (`cle: eos_diagnostic`) le sont (R-8, SPEC_CONTINUITE §R-8).

Application tour par tour :
- **T2** : la faute de frappe « corrriger » ne correspond pas à `corriger`, donc `veutComprendre` est faux et rien n'est appelé. Même bien orthographié, le message n'aurait appelé que `eos.rechercher` (question libre). Or ce chemin est **bloqué en recette** (`RECHERCHE_RECETTE_ACTIVE = false`, ou fiches fermées accessibles seulement par codes ST/TM ; une question libre est refusée) [D EX-1F §3, §8].
- **T3** : PUT-03 est reconnu, mais le message ne contient aucun mot de demande. C'est une réponse à la question `q-2-1` du modèle, que le code ne relie pas.
- **T4** : aucun secteur. « arete » (pour « arrêter ») et « push » ne sont dans aucune liste.
- **T5 et T6** : aucun mot reconnu. Le registre suggéré bascule en « discussion ».
- **`selection_v04`** (nœud non gelé) ne fait que corriger des appels existants (S-1 à S-4) : avec zéro appel, il n'a rien à corriger [V `src/selection_v04.js`].
- **`aiguillage`** (`src/aiguillage.js` l. 27-50) recopie ce constat : sans secteur ni appel, l'intention vaut « conversation » et le domaine « libre » (T4 à T6), alors que le modèle a lui-même classé ces tours `depart_driver:technique:sure` (motif `cadrage:` du journal).

### 0.2 Quelle consigne le modèle a réellement reçue [V]

- La consigne de rédaction « T6 v0 » est construite dans « Préparer la rédaction (base) » (CAND l. 293, **gelé**), dans le champ `system` de `requete_anthropic`. Elle contient : « une idée directrice claire », les registres (« conseil : la cause probable, quoi faire, pourquoi »), « EOS : les exercices et les passages sont ta seule base technique ; sans résultat EOS, tu le dis et tu restes prudent », et les règles de vocabulaire (§ 11). Le même nœud calcule un budget de sortie par registre (`BUDGET`, conseil = 1 100 jetons).
- **Sur la voie OpenAI, seule utilisée (`moteur: openai`), ce `system` n'est pas envoyé.** « Requête OpenAI (rédaction) (base) » (CAND l. 338, **gelé**) construit `instructions = D0 + '\n' + COUCHE`, puis `input` à partir de `ra.messages` et l'outil à partir de `ra.tools`. Aucune ligne du workflow ne lit `system`. `max_output_tokens` est fixé à 4 000, et la garde l'impose (CAND l. 693). Le budget par registre n'est donc pas appliqué non plus.
- Ce qui est réellement envoyé (D0-v1 `fd850d0d…`, gelé ; COUCHE `25cc3092…`, gelée, empreintes identiques dans les traces) dit :
  - « Si la cause ou le bon choix dépend de ce que tu ne sais pas, dis-le simplement et dis ce qui permettrait de trancher. Tu peux donner un conseil valable dans les deux cas, ou poser une seule question courte **si aucun conseil utile n'est possible sans elle**. »
  - « **Tu choisis librement la forme et la longueur** : réponse directe, conseil conditionnel ou question de clarification. »
  - « Réponds à ce qu'il demande avec ton raisonnement de golfeur expérimenté » ; « une réponse qui laisse le joueur avec quelque chose de concret à faire, à observer ou à décider vaut mieux qu'un exposé ».
  - COUCHE : « registre est une simple étiquette de classification : **elle ne contraint ni la forme, ni la longueur, ni la profondeur** ».
- La norme R8 du contrat conversationnel commun (« Une idée principale par réponse […] un conseil reste dans la norme actuelle (environ 60 mots) », `contrats/ARCHITECTURE_conversation_commune_v1_copie_2026-11-25.md` l. 85) **n'est présente dans aucun texte envoyé au modèle**.

---

## 1. Défaut 1 — Le diagnostic ne donne pas le levier principal (slice : grip et contrôle de la face)

**Où naît le comportement.**
- T4 à T6 : aucun appel de compétence (§ 0.1), aucun passage, aucun exercice [V].
- Le modèle construit seul une démarche d'élimination : alignement (T4), départ et courbe (T5), contact talon puis « face ouverte par rapport au chemin » (T6). Il décrit la cause physique sans donner le levier qui la corrige [V transcript l. 21-33].
- D0 pousse à cette forme : trancher par l'observation, donner un conseil « valable dans les deux cas », présenter une cause non confirmée comme une explication probable [V CAND l. 338].

**Cause racine retenue : connaissance golfique absente pour le grand jeu.**
- (a) **Contenu** : le graphe EOS (224 nœuds, 707 liens) est « limité aux secteurs petit jeu et putting » [D EX-1F §7, roadmap GI du 26/11]. En recette, `eos.rechercher` n'accepte pas de question libre [D EX-1F §8]. Le conseil de jeu de production (v0.23.6, 166 fiches, qui traite le slice d'après l'audit, conversation 11) n'est pas intégré : mode du conseil F-5 **ouvert** (Kris), drapeau `conseil_decider` sans effet (B-5) [D]. **Aucune source validée ne peut aujourd'hui fournir « push-slice → face ouverte → levier : grip et contrôle de la face » au conducteur.**
- (b) **Sélection** : même si ce contenu existait, le code ne saurait pas l'appeler, puisque le grand jeu n'a ni secteur ni code de symptôme (§ 0.1). Le catalogue du complément proposé au modèle ne liste que des codes PUT et PJ (CAND l. 293, `SYMPTOMES`) [V].
- (c) **Facteur aggravant, consigne** : D0 favorise le test et la condition (« ce qui permettrait de trancher ») plutôt que le levier. La règle T6 « sans résultat EOS, tu le dis » n'est pas envoyée (§ 0.2) : le modèle comble le vide avec son propre savoir, sans le signaler.

**Causes écartées.**
- *Profil `demo_selection`* : il allume `controle_contexte`, qui laisse la requête identique à l'octet près quand le contrôle est conforme (ici `conforme: true`), et `selection_v04`, qui n'a rien corrigé (`corrections: []`). Les drapeaux qui touchent le conseil (`conseil_decider`, `eos_ouvert`) n'ont aucun effet dans le candidat, quel que soit le profil [V `src/drapeaux.js` ; D LISEZMOI v0.4.0 B-5].
- *Physique de balle fausse* : écartée, Kris la juge juste.
- *Mémoire ou contexte perdu* : écarté. Les faits `driver_direction_depart` et `driver_courbe_en_vol` sont bien tenus d'un tour à l'autre [V `session_apres`].

**Corrections proposées.**

| # | Niveau | Correction | Touche | Effort / risque | Décideur |
|---|---|---|---|---|---|
| C1-a | Compétence (structurelle) | Fournir le **levier** par une compétence. Voie privilégiée : `conseil.decider` (mode (a) de F-5), qui rend « la décision, le levier, les fiches citables » sans texte final [D EX-1F §9]. Autre voie : des fiches fermées grand jeu, servies par codes, avec une table secteur ou trajectoire → codes (F-3) | F-5 et F-3 ouverts ; contenu EOS **hors NILS ENGINE** (GI, responsable des contenus EOS) ; nouveau contrat d'intégration ; drapeau `conseil_decider` déjà dans la liste fermée | L / moyen (double rédaction, qualification golfique humaine absente [D EX-1F §5]) | **Kris** (F-5), puis GI pour le contenu |
| C1-b | Sélection | Ajouter au nœud **non gelé** « Comprendre et sélectionner » une règle de secteur grand jeu (driver, drive, fers, bois, hybrides) et de trajectoire (push, pull, slice, hook, fade, draw, « à droite », « à gauche ») qui appelle la compétence de C1-a. Utile seulement quand C1-a existe | AV-1 v1.2 **gelé** : `selection_v04` couvre S-1 à S-4 seulement, il faut donc un avenant (nouvelle règle ou nouveau drapeau) ; liste fermée de codes A-5 (NILS FACTORY) | M / faible | **Kris** (avenant), contrat ATHÉNA |
| C1-c | Consigne (intermédiaire) | Dans un **bloc de consigne de tour** (voir C3-b), ajouter : « quand la trajectoire est établie, nomme d'abord le levier principal qui la corrige, en une phrase, puis au plus un test ». Sans C1-a, ce levier vient du savoir du modèle : il doit alors être présenté comme une piste | Même véhicule que C3-b | S / **risque golfique** (savoir non validé, contraire à l'esprit de la règle T6 « pas de base technique sans EOS ») | **Kris : choix ouvert.** Accepter ou non, en attendant C1-a, un levier tiré du savoir du modèle |

**Effet attendu sur d'autres conversations.**
- C1-a et C1-b couvrent toute la famille des trajectoires du grand jeu (slice, hook, push, pull, fers, bois), pas seulement ce dialogue.
- C1-c touche aussi le putting et le petit jeu : le levier passe avant le test.
- Risque : un levier affirmé trop tôt quand la trajectoire n'est pas encore établie. La garde est la condition « trajectoire établie » (voir D2).

**Mesure au rejeu.**
- Sur le tour où la trajectoire est établie (équivalent de T6), le levier principal (pour un push-slice : face, grip) est nommé **dans les deux premières phrases**.
- Avec C1-a : `competences` non vide et levier ou fiche dans la trace.
- Banc de variantes, pour ne pas sur-apprendre ce dialogue : slice simple, hook au fer, pull, push droit.

---

## 2. Défaut 2 — Au putting court, NILS ne demande pas le sens de l'erreur

**Où naît le comportement.**
- T3 : la réponse « 2 à 3 m » est reconnue (PUT-03), mais n'appelle rien (§ 0.1).
- Le seul mécanisme de diagnostic du conducteur est la question qu'EOS rend par `eos.consulter`, posée au joueur puis suivie (R-8, « QUESTION QU'EOS DEMANDE POUR CHOISIR L'EXERCICE », CAND l. 293). Il n'est déclenché que par un mot d'exercice (« exercice », « travailler »…), ou par la reprise d'une question EOS déjà ouverte.
- Le modèle a donc choisi seul de proposer un test (une porte de tees), puis une lecture conditionnelle (« courte, trop longue ou sur le côté »). Le sens de l'erreur apparaît comme une observation à faire, pas comme une question [V transcript l. 15-17].
- D0 y pousse : « poser une seule question courte **si aucun conseil utile n'est possible sans elle** ».

**Cause racine retenue : sélection, puis politique de diagnostic.**
- (a) **Sélection** (nœud gelé, CAND l. 121) : la réponse d'un joueur à une question du modèle, dans un fil « problème de putting », n'est pas lue comme la suite d'une demande d'aide. Le contexte n'enrichit pas l'intention, contrairement au principe 2 de D-075. La faute de frappe de T2 aggrave le cas sans en être la cause : même sans elle, seul `eos.rechercher`, bloqué en recette, aurait été appelé.
- (b) **Politique** : NILS ENGINE n'a pas de règle explicite « approfondir ou répondre » pour un diagnostic technique. L'entonnoir prévu (ENG-05 v1.1, partie B, v0.4.3) ne vise que le débrief. Les précisions de Kris (D-089 : pas de questionnaire rigide, exploiter le contexte, savoir quand approfondir) ne sont donc pas encore portées pour la technique.
- (c) **Consigne** : D0 privilégie le conseil conditionnel à la question discriminante.
- **Connaissance, statut [I]** : la première question de l'arbre PUT-03 ou PUT-08 porte-t-elle sur le sens de l'erreur ? [H] probable : l'audit cite un entonnoir historique « court ou long », conversation 4. À confirmer par GI. Autre point : la plage 2-3 m tombe entre PUT-03 (« 1 m ») et PUT-08 (« 3-5 m ») dans la liste du catalogue [V CAND l. 293]. Le choix du code est donc lui-même incertain (A-5 ouvert).

**Causes écartées.**
- *Profil* : même motif qu'au D1.
- *Une question à la fois non respectée* : écartée. Le modèle respecte bien une question au plus par tour (Kris le note).

**Corrections proposées.**

| # | Niveau | Correction | Touche | Effort / risque | Décideur |
|---|---|---|---|---|---|
| C2-a | Sélection (contexte) | Nouvelle règle dans le nœud **non gelé** : si le tour précédent a ouvert un fil technique sur un secteur (intention `conseil`, secteur connu, question `q-*` ouverte) et que le message y répond ou précise le symptôme, appeler `eos.consulter` (`sentrainer`, symptôme du secteur, PUT-08 si la distance est de 2 m ou plus [H, à faire valider par GI]). Le diagnostic EOS existant (R-8) prend alors le relais | Avenant AV-1 (scope de `selection_v04`, gelé en v1.2) ; principe 2 de D-075 ; la question vient d'EOS, pas d'un questionnaire du conducteur | M / faible à moyen (enchaînement de questions EOS : à borner, voir C2-b) | **Kris** (avenant), contrat ATHÉNA |
| C2-b | Politique de diagnostic (entonnoir) | Écrire ENG-05 v1.2 partie B comme une **politique générique « approfondir ou répondre »**, commune au débrief et au diagnostic technique. Approfondir **seulement si** la variable qui départage les leviers (sens de l'erreur, départ ou courbe, court ou long) est inconnue du contexte, et si elle change le levier. Sinon, répondre directement. Au plus une question par tour, jamais une question dont la réponse est dans le fil | ENG-05 v1.2 (non gelé, à écrire) ; bloc de consigne de tour K-5 (recommandé oui) | M / moyen | ZEUS (périmètre), **Kris** (K-4, K-5) |
| C2-c | Robustesse lexicale | Tolérer les fautes courantes sur les verbes de demande (« corrriger », « arete », « j'aimera ») et ajouter « arrêter de », « je n'arrive pas » | Nœud non gelé, même avenant que C2-a | S / faible (faux positifs à mesurer sur le banc CONT) | Avec C2-a |

**Effet attendu sur d'autres conversations.**
- C2-a et C2-b activent le diagnostic EOS déjà construit (R-8) pour tout le putting et le petit jeu, dès qu'un fil d'aide est ouvert, sans mot magique.
- C2-b donne à v0.4.3 une règle unique de profondeur pour la technique et pour le débrief, ce qui répond aux quatre manques relevés par ZEUS en D-090.
- Risque : des questions en chaîne. La politique C2-b et la règle R-8 (« ne pas reposer ») les bornent.

**Mesure au rejeu.**
- Sur le tour « putts courts de 2 à 3 m » sans autre indice, NILS **demande le sens de l'erreur** (gauche, droite, court, long) avant ou à la place du test. La trace montre `eos.consulter` et une question `eos_diagnostic` dans la session.
- **Contre-épreuve D-089** : sur « mes putts de 2 m partent à droite », NILS **ne pose pas** cette question et répond directement.
- Aucune question déjà répondue n'est reposée (R-8).

---

## 3. Défaut 3 — Réponses trop denses et jargonneuses ; la norme « une idée » n'est pas tenue

**Où naît le comportement.**
- 103, 119, 125 et 114 mots sur les quatre tours de conseil (motifs `perf:mots:` et `long:` du journal), contre « environ 60 mots » en R8 [V].
- Trois réponses sur quatre ont **deux branches conditionnelles** (« Si… Si… », T3, T4, T6). T6 porte trois idées : requalification, test de contact, explication face et chemin, plus une mise en garde finale.
- Vocabulaire technique non expliqué : « chemin du club », « face […] plus à droite que le chemin du club à l'impact », « ligne balle-cible », « autocollant d'impact », « Alignement » avec une majuscule [V transcript].

**Cause racine retenue : consigne de rédaction.**
- (a) **La consigne qui porte « une idée » n'atteint pas le modèle** (§ 0.2). Le texte envoyé dit l'inverse : « Tu choisis librement la forme et la longueur », « conseil conditionnel », et « le registre ne contraint ni la forme, ni la longueur ». Les deux branches conditionnelles appliquent directement la phrase de D0 « dis ce qui permettrait de trancher […] un conseil valable dans les deux cas ».
- (b) **Aucune borne de longueur** : le budget par registre est calculé puis remplacé par 4 000 jetons sur la voie OpenAI. Le motif `long:N` est seulement journalisé, sans reprise (contrôles de dialogue de « Valider » désactivés, O-5) [V journal ; D D-090].
- (c) **Absence de connaissance** (D1, D2) : sans levier fourni, le modèle compense par une explication physique complète et prudente. C'est une partie de la densité et du jargon [H].

**Causes écartées.**
- *Profil et drapeaux* : sans effet sur le texte de la requête (voir D1).
- *Registre suggéré par le code* : il est bien « conseil » en T2 à T4, mais la COUCHE le déclare non contraignant. Le passage en « discussion » à T5 et T6 n'a pas allongé T5 (35 mots).
- *Plafond de sortie* : le réduire tronquerait l'appel d'outil JSON, et la garde l'interdit (« le budget ne justifie jamais une réduction […] du plafond », CAND l. 693). Ce n'est pas le bon levier.
- *Modèle* : contribution possible, non isolable sur six tours. C'est l'objet d'ENV-BENCH.

**Contradiction signalée à ZEUS (X-2).** D0-v1 (gelé) et la COUCHE (gelée) laissent la longueur libre. Le contrat conversationnel commun (R8) et Kris fixent « une idée, environ 60 mots pour un conseil ». Les deux normes ne peuvent pas gouverner ensemble. **Arbitrage de Kris : ouvert.**

**Corrections proposées.**

| # | Niveau | Correction | Touche | Effort / risque | Décideur |
|---|---|---|---|---|---|
| C3-a | Consigne (structurelle) | **Avenant D0-v2** qui reprend R8 : une idée par réponse ; un conseil d'environ 60 mots ; une seule piste, la plus probable, plutôt que deux branches ; si une variable départage vraiment les leviers, la question qui tranche (voir C2-b) ; un terme technique seulement s'il sert, dit avec des mots simples ; une demande explicite (« détaille ») prime toujours | D0-v1 **gelé**, empreinte vérifiée par des nœuds gelés : nouvelle empreinte, nouveaux nœuds ou variante, requalification | M / moyen (non-régression des explications demandées) | **Kris** |
| C3-b | Consigne (intermédiaire) | **Bloc de consigne de tour** inséré dans le message (nœud non gelé « Préparer la rédaction », même mécanisme que la section `propositions_memoire`, DIFF §2), derrière un drapeau de transition. Même contenu que C3-a, en plus court. Limite : il contredit les `instructions` (D0), dont la priorité est plus haute ; son efficacité est **à mesurer**, pas à supposer | Liste fermée des drapeaux (`drapeaux@4` après K-1) et AV-1 v1.2 gelé : avenant, condition de retrait (D-075 point 6) = adoption de C3-a | S / faible à moyen | **Kris** (avenant), contrat ATHÉNA |
| C3-c | Contrôle | Seuil de longueur par registre dans le nœud de validation non gelé : signaler, sans reprise (une reprise ajoute environ 8 s) | Nœud non gelé ; O-5 recommandé non | S / faible | ZEUS |

**Effet attendu sur d'autres conversations.**
- Réponses plus courtes sur tous les conseils.
- Baisse directe des jetons de sortie, donc de la latence (D4).
- Risque : des explications amputées. La garde est la règle « une demande explicite prime », avec un cas de non-régression « explique en détail ».

**Mesure au rejeu.**
- Médiane de mots ≤ 70 sur les tours de conseil (référence v0.4.1 : 114).
- 0 réponse à deux branches conditionnelles, quand une question qui tranche est possible.
- Terme technique non expliqué : 0 par réponse, d'après un lexique fixé par QUALYS.
- Explication demandée : longueur non réduite par rapport à v0.4.1.

---

## 4. Défaut 4 — Latence d'environ 10 s

**Où naît le comportement [V traces ; cohérent avec DIAG_DLG01 §3].**
- La rédaction représente 89 à 96 % du temps du conducteur (8,2 à 10,7 s).
- Le reste du conducteur et l'appelant ajoutent chacun environ 0,5 s.
- Aucune compétence n'a été appelée : 0 ms de ce poste.
- La durée suit les jetons de sortie : 175 jetons → 3,3 s (T5) ; 350 à 446 jetons → 8,2 à 10,7 s.
- La sortie inclut le `delta`, qui recopie la question et un résumé du conseil (`delta` T4) : une part des jetons n'est pas lue par le joueur [V]. Les jetons de raisonnement (effort `medium`, imposé par la garde) ne sont pas isolés dans la trace (motif `perf:pensee:0`) [I].
- Le cache de préfixe est écrit à chaque tour et jamais relu [V DIAG_DLG01].

**Cause racine retenue** : la longueur de sortie (D3) et l'effort de raisonnement fixé. L'infrastructure est écartée (environ 1 s au total).

**Corrections.**
- **C4-a** : effet induit de C3-a ou C3-b. Environ 60 mots au lieu d'environ 115 devraient réduire la rédaction d'un tiers à la moitié [H, à mesurer].
- **C4-b** : comparaison des efforts `low` et `medium` sur qualité, latence et coût dans ENV-BENCH. La garde gelée impose `medium` : un changement demande la décision de **Kris**.
- **C4-c** : le cache relève de DEVOS (DIAG_DLG01).
- **Attention** : C1-a et C2-a **ajoutent** des appels de compétence, donc de la latence. Leur coût en temps est à mesurer au rejeu.

**Mesure au rejeu** : `redaction_ms` et latence client, p50 et p90 par type de tour, sur au moins 10 tours (protocole DIAG_DLG01). Cible indicative [H] : p50 ≤ 6 s sur les conseils sans compétence.

---

## 5. Ordre recommandé

Principes appliqués : D-075 (le contexte enrichit l'intention sans s'y substituer ; clarification seulement si l'ambiguïté est significative) ; D-089 (pas de questionnaire rigide, savoir quand approfondir) ; v0.4.2 n'est pas rouvert (qualification en cours, RB-22.1 : fusion exactement sur le commit contrôlé).

| Rang | Quoi | Impact golfeur / effort | Où |
|---|---|---|---|
| 0 | **Arbitrages de Kris, sans développement** : X-2 (D0-v2 ou bloc de tour) ; C1-c (levier tiré du savoir du modèle, en attendant une compétence : oui ou non) ; F-5 (mode du conseil) ; C4-b (étude de l'effort) | Débloque tout le reste | Paquet de ZEUS |
| 1 | **C3-b + C2-a + C2-c** (consigne de tour, sélection par contexte pour le putting et le petit jeu, robustesse lexicale), avec C1-c si Kris l'accepte | Fort (D3, D4, D2 en partie) / S à M | **Version intermédiaire** après la fusion de v0.4.2 et avant la partie B de l'entonnoir. Proposition de nom : v0.4.2-r, à fixer par ZEUS. Un seul avenant AV-1 v1.3 |
| 2 | **C2-b** : ENG-05 v1.2 partie B, écrite comme politique « approfondir ou répondre » commune au débrief et à la technique | Fort (D2, et tout futur diagnostic) / M | **v0.4.3**, comme prévu (D-090). Le défaut 2 entre dans ses critères d'évaluation |
| 3 | **C3-a** : D0-v2 | Fort et durable (D3) / M | Si Kris l'accorde : avec v0.4.3, ou dès la version intermédiaire si le bloc de tour se révèle insuffisant au rejeu |
| 4 | **C1-a + C1-b** : levier du grand jeu par une compétence | Très fort (D1) / L, dépend de tiers (F-5, F-3, contenu EOS hors NILS ENGINE) | Après F-5. Hors v0.4.3, sauf décision contraire de Kris |

**Motif de l'ordre.**
- Le rang 1 est le meilleur rapport impact / effort. Il ne touche aucun nœud gelé, réutilise le diagnostic EOS existant (R-8) et un mécanisme d'insertion déjà validé.
- Le défaut 2 est d'abord réglé « à la source » (EOS pose la question qui départage), puis généralisé par l'entonnoir v0.4.3. On évite ainsi de coder un questionnaire du conducteur que D-089 exclut.
- Le défaut 1 est le plus important pour le golfeur, mais sa vraie correction est un contenu validé que NILS ENGINE n'a pas. Ne pas le combler par la seule consigne sans décision de Kris.

## 6. Mesure commune au rejeu (boucle D-085, étapes 6 et 7)

- **Rejeu** : les cinq messages de DLG01 tels quels, **plus des variantes** qui empêchent de corriger « la conversation rejouée » :
  - slice simple au driver ;
  - hook au fer ;
  - pull ;
  - putts de 1 m ;
  - putts de 2 m « qui partent à droite », contre-épreuve où NILS ne doit pas questionner ;
  - « explique-moi en détail le chemin de club », non-régression de longueur.
- Profil `demo_selection` et profil `eteint` (équivalence des drapeaux éteints).
- **Référence v0.4.1** (DLG01) :
  - 0 compétence appelée sur 5 tours ;
  - médiane de 114 mots sur les conseils ;
  - `redaction_ms` p50 de 8 172 ;
  - 446 jetons de sortie au plus.
- **Critères** : ceux des § 1 à 4. Les défauts deviennent des cas de non-régression de la couche ouverte (banc CONT), jamais des cas des corpus officiels.

## 7. Points pour ZEUS

- **X-1** : la consigne T6 v0 (`system`) et le budget par registre sont du code mort sur la voie OpenAI. Ce qui gouverne la rédaction, c'est D0 + COUCHE. Toute analyse ou correction de consigne doit viser ce couple, pas T6. À signaler à DEVOS et à QUALYS.
- **X-2** : contradiction entre D0 (longueur libre) et R8 (une idée, environ 60 mots). **Arbitrage de Kris, ouvert.**
- **X-3** (mineur) : motif de journal `perf:modele:sonnet` alors que le modèle est `gpt-6.2-sol`. Libellé de trace faux (DEVOS, sans effet sur la qualité).
- **X-4** : le catalogue du complément ne propose que des codes PUT et PJ. Le grand jeu n'a aucun chemin vers une compétence. C'est cohérent avec le contenu EOS déclaré, mais à porter dans A-5 et F-3.
- **Inconnus** : contenu des arbres PUT-03 et PUT-08 ; base lue par `eos.consulter` en recette (QF-G5) ; présence du catalogue du complément dans ces tours (dépend du budget de temps, non tracé).
