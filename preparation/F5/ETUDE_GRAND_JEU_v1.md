# F5-ETUDE — Patrimoine du Conseil de jeu et des connaissances golfiques réutilisable pour le grand jeu

- **Mission** : F5-ETUDE (D-100, F-5). Mandant : ZEUS, GO 3. Auteur : ATHÉNA. **30/11/2026, version 1.** Statut : **proposé**. Aucun choix n'est arbitré ici.
- **Périmètre lu** : uniquement le dépôt `C:\NILS\nils-engine`, en lecture seule (branche `eng/banc-qr`). Rien n'a été lu sous G:, sous `C:\NILS\restreint\`, dans Hermes ou dans un corpus réservé. Le Skill `graphe-secteur-nils` est fermé (`.claude/settings.json` l. 152-153 ; ATH-NE-01 l. 151, 259) et sa description n'est pas dans le dépôt : sa méthode est donc **inconnue** de cette étude.
- **Notation** : [V] vérifié par ATHÉNA dans le fichier cité ; [D] déclaré par la source citée ; [H] hypothèse d'ATHÉNA ; [I] inconnu. Abréviations :
  - EX-1F = `preparation/F01-R/extraits/EX-1F_GOLF_INTELLIGENCE.md` ;
  - PIC = `docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/ARBITRAGE_POST_R3/PREPARATION_INTEGRATION_COMPETENCES_RECETTE_v1.md` ;
  - AMOD = `contrats/ARCHITECTURE_MODULAIRE_NILS_v1_1_copie_2026-11-25.md` ;
  - ACC = `contrats/ARCHITECTURE_conversation_commune_v1_copie_2026-11-25.md` ;
  - CC4 = `contrats/CONTRAT_CONDUCTEUR_CANDIDAT_v0_4_ET_CRITERES_v1.md` ;
  - R4AIG = `contrats/CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md` ;
  - SYN = `preparation/ENG-04/SYNTHESE_ECARTS_v1.md` ;
  - CS = `docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/CONDUCTEUR_28-11/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js` ;
  - CAND42 = `engine/conducteur/V04_2/candidat/workflow_conducteur_v0_4_2_cand.json` ;
  - SPEC = `preparation/ENG-03/SPEC_CONTINUITE_v1_1.md`.

---

## 0. Conclusion d'abord

1. **Le savoir du grand jeu existe, mais pas là où NILS ENGINE peut le lire.** Il vit dans la table `public.conseil_fiches` de la **production EOS**. Elle contient 166 fiches valides sur un référentiel de 193 [D EX-1F l. 109]. Ses colonnes sont exactement celles d'un diagnostic : `secteur`, `hypotheses`, `question`, `reponses`, `leviers`, `levier_decrit`, `pistes`, `variantes`, `a_ne_pas_conclure`, `preuve_requise`… [V SYN l. 96-122]. Cette table n'existe pas en recette [V SYN l. 79 ; ECARTS v2 l. 81]. La couverture du grand jeu se déduit de l'usage (slice, draw, prise conseillée) [D ACC l. 58-59, 227, 230], mais **le nombre de fiches par secteur est inconnu** [I].
2. **Le graphe EOS (`kg_*`) ne couvre pas le grand jeu.** Il compte 224 nœuds et 707 liens, limités au putting et au petit jeu [D EX-1F l. 111]. Les exercices du grand jeu sont donc probablement **absents du graphe** [H]. La table de 521 exercices, dont 497 servables, n'est pas ventilée par secteur [I].
3. **Les mécanismes de NILS ENGINE sont prêts à être réutilisés.** Le diagnostic par question et réponses attendues existe déjà (R-8, `kg_apparier_score_joueur` reproduit dans le code, CS l. 107-114). La lecture de fiches fermées par code existe aussi (`recette_fiches_lire`, enveloppe `ahNoCB9Q…`). Le complément sur catalogue et la provenance existent également. **Il ne manque ni moteur ni compétence nouvelle : il manque le contenu et la table qui relie la trajectoire aux codes.**
4. **Recommandation : stratégie S3, « fiches grand jeu par codes », construite comme la première tranche de S1, le secteur grand jeu du graphe EOS.** Le principe est de réutiliser les **données** du Conseil de jeu, pas son workflow, et de les servir par la compétence `eos`, déjà intégrée. **S2 (`conseil.decider`) est écartée comme voie d'intégration** : double rédaction, deuxième mécanisme de décision, composant interdit, latence. Sa logique de décision est gardée comme **spécification de référence**, à lire et non à brancher.
5. **v0.4.2-r n'est pas bloqué.** Le premier lot ne demande aucun développement : extraction encadrée, lecture sur G:, contrat. Le savoir du modèle (C1-c, D-100) reste le palliatif tracé. **Condition de retrait proposée pour son drapeau** : une fiche validée existe pour la trajectoire en cause.

---

## 1. Inventaire du patrimoine

### 1.1 Connaissances

| # | Objet | Où il vit | Contenu connu | Preuve |
|---|---|---|---|---|
| K1 | **`conseil_fiches`** (référentiel du Conseil de jeu) | EOS **production** seulement | 166 fiches valides sur 193. Colonnes : `code`, `secteur`, `classification`, `hypotheses`, `question`, `reponses` (+ `_statut`), `leviers`, `levier_decrit`, `pistes` (+ `_statut`), `variantes` (+ `_statut`), `a_ne_pas_conclure`, `preuve_requise`, `action_possible`, `dit`, `suivi`, `fiches_ref`, `liens_autorises`, `lexique_ids`, `branches_video`, `tags_video`, `statut`, `ordre`, `version`, `maj_le`. Politique `lab_lecture` | [D EX-1F l. 109] ; [V SYN l. 79, 96-122, 151-155, 230] ; [V ECARTS v2 l. 81] |
| K2 | Couverture grand jeu de K1 | idem | Le Conseil de jeu a traité « l'arbre et le draw » et un slice, avec une prise (grip) conseillée [D ACC l. 58-59]. Les cas de test CC14 et CC17 portent sur le slice au drive [D ACC l. 227, 230]. **Nombre de fiches par secteur et codes grand jeu : [I]** | ACC |
| K3 | Graphe EOS `kg_*` | EOS (fonctions `kg_consulter`, `kg_classer_exercices`, `kg_niveau`, `kg_apparier_score_joueur`) | 224 nœuds et 707 liens, **putting et petit jeu seulement** ; « 224 nœuds validés, 83 exercices » | [D EX-1F l. 111] ; [D AMOD l. 92] |
| K4 | Exercices | EOS | 521 exercices, dont 497 servables. Ventilation par secteur : [I] | [D EX-1F l. 112] |
| K5 | Fiches fermées GI (manifeste v1.1) | EOS **Recette** (`recette_fiches_lire`) | 15 codes `ST`/`TM`. La roadmap GI les dit « non localisés en base publique ». Leur sujet (grand jeu ou non) : [I] | [D EX-1F l. 55, 113-114] ; [V SYN l. 163] |
| K6 | Vidéos et livres | EOS | 15 910 extraits (« chunks ») vidéo, avec embeddings | [D EX-1F l. 110] |
| K7 | Codes de symptôme du conducteur | candidat v0.4.2 (nœud gelé) | **PUT-xx et PJ-xx seulement** (catalogue `SYMPTOMES`) | [V CAND42 l. 293] ; [V CS l. 77-85] |

### 1.2 Diagnostics (arbres, questions discriminantes)

| # | Objet | Où | Contenu connu | Preuve |
|---|---|---|---|---|
| D1 | Diagnostic par fiche du Conseil de jeu | sous-workflow `v2SkjsYX…` v0.23.6(b) : comprendre, décider, chercher, rédiger | Symptôme distinct des causes, hypothèses, question de discrimination, levier et priorité, règle simple, piège, fiches et passages, mode geste, offre d'exercice | [D CC4 l. 187-197] ; [D PIC l. 84] |
| D2 | Arbres EOS (symptôme → question → causes → exercice) | `kg_consulter` | Putting et petit jeu seulement (K3) | [D AMOD l. 92] ; [V SPEC l. 110-114] |
| D3 | Appariement de la réponse du joueur | code du conducteur (règle de `kg_apparier_score_joueur`) | Racines de 4 lettres, mots vides et négations retirés. Une réponse unique fait avancer le même parcours | [V CS l. 107-128] ; [V SPEC l. 110-114] |
| D4 | Entonnoir de l'agent de production | agent v1.9.79 (« Préparer Jev (entonnoir) », `proto_entonnoir_reperes`) | Questions de tri pour le grand jeu (« à droite, à gauche ou des deux côtés ? »). **Défaut connu** : questions reposées trois fois | [D AMOD l. 79] ; [D ACC l. 51, 53, 64] |
| D5 | Banc du Conseil de jeu | EOS production : `proto_conseil_cas` (`conv`, `tour`, `message`, `teste`), `proto_conseil_banc_md` | Cas et sorties de banc. Contenu : [I], présence possible de messages réels [H] | [V SYN l. 82-83, 135-142] ; [V ECARTS v2 l. 51] |

### 1.3 Leviers et défauts de trajectoire

- **Leviers** : colonnes `leviers` et `levier_decrit` de K1 [V SYN l. 104-105]. C'est la seule source structurée de leviers repérée dans le dépôt. Le levier attendu par Kris pour le slice, prise et contrôle de la face [D D-096 l. 1167], est exactement celui que le Conseil de jeu a donné en production [D ACC l. 59, 230].
- **Défauts de trajectoire** (slice, hook, push, pull, fade, draw) : présents seulement comme **mots** dans le code du conducteur (`technique`, CS l. 87). Ils ne mènent à aucun code ni à aucune compétence [V CS l. 182-186]. Aucune table trajectoire → cause → levier n'existe dans le dépôt [V].
- **Causes** : colonne `hypotheses` de K1 ; nœuds « causes » de K3 pour le putting et le petit jeu.

### 1.4 Exercices

- Grand jeu : **aucune source repérée** dans le dépôt. K3 ne couvre pas le secteur. La table K4 peut en contenir [I]. Les colonnes `pistes` et `action_possible` de K1 peuvent en tenir lieu [H].
- Capacités existantes : `eos.consulter`, `eos.exercices` (`C8GrPyxj…`) [D EX-1F l. 53]. La base qu'elles lisent en recette est [I] (QF-G5).

### 1.5 Prompts

| # | Objet | Où | Statut |
|---|---|---|---|
| P1 | Prompts du Conseil de jeu (Comprendre, Décider, Rédiger) et contrôles « Coupes », « Relecture », « Vérification » | export `v2SkjsYXoFsN9aAw_Conseil_de_jeu_v0.23.6_PROD_cebec8a0.json`, sous G: | **Non lu**. Contient des secrets en dur signalés (B6) [D EX-00 l. 44 ; U2-INV l. 28] ; nœuds de contrôle cités [D AMOD l. 196] |
| P2 | Architecture « E4 » : Haiku comprend, classe et décide ; Sonnet rédige à partir d'un dossier ; relecteur = normaliseur déterministe | production et laboratoire GI | [D EX-1F l. 49]. **Défauts mesurés** : le normaliseur a supprimé une question discriminante ; réponses de 200 à 230 mots [D EX-1F l. 89-91] |
| P3 | Variantes du laboratoire GI (K2, K2-Clean, D1, F2A1) | G: `02_GOLF_INTELLIGENCE` | Expérimentales, « pas une validation golfique » [D EX-1F l. 25-29, 61-62] |
| P4 | Consigne de rédaction de NILS ENGINE (D0, COUCHE) | candidat v0.4.x | Déjà en place, gelée ; la règle de concision par intention de D-100 s'y ajoute en v0.4.2-r |

### 1.6 Mécanismes de recherche

| # | Mécanisme | Où | État pour NILS ENGINE | Preuve |
|---|---|---|---|---|
| M1 | `eos.consulter` → `kg_consulter` | enveloppe `C8GrPyxj…` | intégré ; putting et petit jeu | [D EX-1F l. 53] ; [V CS l. 137, 183] |
| M2 | `eos.rechercher`, fiches fermées par codes | `ahNoCB9Q…` → `recette_fiches_lire` | intégré. Contrat : de 1 à 15 codes `^(ST\|TM)[0-9]{2,3}$`, question libre refusée, `restitution_autorisee: false`, `liberte: reformulable_sens_garde`. Conclusions interdites : citer une fiche absente, poser une cause à partir d'une fiche seule… | [D EX-1F l. 120] |
| M3 | `eos.rechercher` libre (embedding) | `C8GrPyxj…`, `RECHERCHE_RECETTE_ACTIVE = false` | bloqué ; F-6 (budget) ouvert | [D PIC l. 97-104] |
| M4 | Recherche de l'agent (« Embedding, Recherche, Texte de recherche, Lexique » ; `parachute_recherche`) | agent v1.9.79 | production seulement | [D AMOD l. 75, 292] |
| M5 | `conseil.decider` | registre §8 : prévue, « disponible » = moteur de production | non intégrée ; F-5 ouvert ; propriétaire et inventaire des appels LLM : [I] | [V R4AIG l. 297, 310] ; [D CC4 l. 199, 304] |
| M6 | Complément (`besoin_complementaire`) sur catalogue | conducteur | une capacité par tour, étayée. Catalogue de 26 codes PUT et PJ ; liste fermée A-5 ouverte | [V SPEC l. 125, 181, 210] |
| M7 | Enveloppe directe `kg_consulter` et `kg_classer_exercices` sans le Conseil | proposée par l'architecture modulaire | c'est ce que fait déjà M1 | [D AMOD l. 155, 617] |

---

## 2. Verdict par élément

| Élément | Verdict | Motif |
|---|---|---|
| K1 `conseil_fiches` : **contenu** du grand jeu (hypothèses, question, réponses, leviers, `a_ne_pas_conclure`, `preuve_requise`) | **À adapter** | **Qualité** : bonne structure, mais aucune validation golfique humaine [D EX-1F l. 73-74]. **Couplage** : production seule. **Dépendance** : extraction en recette, autorisée par Kris. **Droits** : `dit`, `branches_video` et `tags_video` peuvent dériver de contenus vidéo tiers [H], à vérifier avant toute restitution |
| K1 : colonnes `dit`, `suivi`, `ordre`, `liens_autorises` | **À adapter ou à écarter au cas par cas** | `dit` est une formulation rédigée : NILS ENGINE veut des données, pas des réponses [D AMOD l. 19]. `suivi` relève de l'ancien état du conseil, que l'état de session remplace [D AMOD l. 525] |
| K3 graphe putting et petit jeu | **Réutilisable tel quel** | Déjà servi par M1 ; méthode de référence pour un futur secteur grand jeu |
| K4 exercices | **À adapter** (après inventaire) | Couverture grand jeu [I] |
| K5 15 fiches ST/TM | **Réutilisable tel quel** pour leur sujet | Le sujet [I] ; le manifeste est le modèle de livraison à reprendre (empreintes, liste fermée, 0 LLM) [D EX-1F l. 72] |
| K6 vidéos (embeddings) | **À écarter pour le premier lot** | F-6 (budget) ; droits de restitution [H] ; non nécessaire au levier |
| D1 logique de décision du Conseil | **À adapter comme spécification**, sans brancher le workflow | Elle porte le savoir-faire (question de discrimination, priorité des leviers, piège). Composant interdit de modification [V 00_REGLES l. 14] ; « pas de deuxième mécanisme de décision » [V 00_REGLES l. 20] |
| D3 appariement R-8 | **Réutilisable tel quel** | Mécanisme neutre vis-à-vis de la source, si les réponses de la fiche ont le même format que celles d'EOS [H] |
| D4 entonnoir de l'agent | **À écarter** comme code ; questions grand jeu **à relever** comme matériau | Défaut de répétition connu [D ACC l. 64] ; D-089 exclut le questionnaire rigide ; l'entonnoir v0.4.3 est la cible |
| D5 banc du Conseil | **À adapter** (cas synthétiques réécrits) | Messages réels possibles [H] : ne passent jamais tels quels dans le dépôt ni dans le banc QR |
| P1 prompts du Conseil | **À adapter** comme spécification de décision (lecture seule) | Secrets en dur dans l'export (lecture encadrée par A3) ; norme des 60 mots retirée [D AMOD l. 386] |
| P2 architecture E4 / P3 variantes GI | **À écarter** | Non adoptées [D EX-1F l. 26-28] ; défauts mesurés (question discriminante supprimée, longueur) |
| M2 fiches par codes | **Réutilisable**, mais le **format du code est à étendre** | La regex `ST\|TM` et le plafond de 15 codes sont fixés par le contrat de l'enveloppe et le manifeste GI |
| M3, M4 recherche libre | **À écarter pour le premier lot** | F-6 ; une recherche libre ne fournit pas un levier validé |
| M5 `conseil.decider` | **À écarter comme voie d'intégration** (voir S2) | Double rédaction [D PIC l. 86] ; latence du conseil, p50 9,1 s et p95 17,2 s [D AMOD l. 108], qui s'ajouterait aux 10 s actuelles ; état propre `proto_conseil_journal` ; propriétaire [I] |
| M6 complément | **Réutilisable tel quel**, catalogue à étendre | Liste fermée A-5 |

---

## 3. Trois stratégies d'intégration

### S1 — Étendre le graphe EOS au grand jeu (secteur `GJ`), selon la méthode du putting
Il s'agit de construire dans EOS les symptômes du grand jeu, les causes, les questions discriminantes, les leviers et les exercices. Le service passe par `eos.consulter` et R-8 tels qu'ils existent. Le conducteur n'ajoute que des codes de symptôme et une règle de secteur.

### S2 — Servir le Conseil de jeu comme compétence `conseil.decider` (mode (a) de F-5)
Il s'agit d'une copie ou d'une enveloppe de recette du moteur v0.23.6. Elle rend la décision structurée sans texte, et le conducteur rédige.

### S3 — Fiches grand jeu par codes, servies par `eos` (catalogue du complément et table trajectoire → codes)
Il s'agit d'extraire de `conseil_fiches` un sous-ensemble grand jeu, de le faire valider, de l'installer en EOS Recette sous un manifeste (v1.2), et de le lire par `recette_fiches_lire`, avec un format de code élargi. Le conducteur reçoit une table secteur ou trajectoire → codes (C1-b) et le catalogue du complément. La question et les réponses d'une fiche alimentent le même mécanisme de diagnostic (R-8).

| Critère | S1 graphe GJ | S2 `conseil.decider` | **S3 fiches par codes** |
|---|---|---|---|
| Valeur pour le golfeur | **Maximale à terme** : diagnostic, levier et exercice dans le même parcours | Élevée et immédiate sur 166 fiches, mais avec la voix et la longueur du moteur E4 (200 à 230 mots mesurés) | **Élevée vite** : le levier et la question qui départage, sur les trajectoires principales ; exercices limités au début |
| Effort | **L** : contenu à créer (la méthode du Skill est inconnue ici), validation GI, installation EOS | **L** : inventaire des appels LLM, copie isolée du moteur, du référentiel et de l'état, garde des coûts indirects, banc de comparaison | **M** : extraction, validation d'un sous-ensemble, manifeste et enveloppe (SKILLS), avenant de sélection, banc |
| Dépendances | EOS (responsable des contenus), GI, SKILLS, recette EOS | Propriétaire du moteur [I], GI, SKILLS, CORE (non sollicité, D-095), SECURITY, recette `conseil_fiches` | Kris (extraction de production), GI (validation), SKILLS (manifeste v1.2, format de code), ATHÉNA (contrat), avenant AV-1 (C1-b) |
| Risque | Délai, validation humaine absente | **Élevé** : double rédaction, deuxième mécanisme de décision (00_REGLES l. 20), composant interdit (l. 14), latence ajoutée, état concurrent | **Moyen** : contenu non validé humainement ; droits sur `dit` et la vidéo [H] ; dérive du format des réponses pour R-8 |
| Entonnoir v0.4.3 | **Très bonne** : les questions discriminantes sont le matériau de la politique « approfondir ou répondre » | **Mauvaise** : le moteur a sa propre table de conversation (« Décider »), ce qui ferait deux politiques | **Bonne** : la fiche fournit la variable qui départage ; le conducteur garde la politique |
| D-075 | Conforme : patrimoine comme source, architecture cible inchangée | **Contraire à l'esprit** : réintègre un ancien workflow et ses contraintes | Conforme : réutilise les **données**, pas le workflow |
| Réversibilité | élevée | faible | élevée (drapeau, liste fermée versionnée) |

### Recommandation : S3, conçue comme la première tranche de S1
- **Pourquoi S3 d'abord.** C'est le seul chemin qui livre le **levier validé** (C1-a) sans nouveau moteur. Il réutilise trois mécanismes déjà qualifiés ou intégrés : fiches fermées par manifeste, R-8 et complément. Il respecte « une seule voix » et « pas de deuxième mécanisme de décision ».
- **Convergence vers S1.** Les codes et le schéma de la fiche grand jeu sont choisis pour devenir des nœuds du futur secteur `GJ` du graphe : symptôme = trajectoire, hypothèses = causes, question et réponses = discrimination, leviers. La table trajectoire → codes est le premier niveau de l'arbre. Rien n'est construit deux fois.
- **S2 n'est pas jetée.** La décision du moteur (prompts « Décider ») est lue comme spécification. Elle sert à écrire les règles de priorité des leviers et la liste `a_ne_pas_conclure`. Le moteur reste la référence de comparaison à l'aveugle au banc QR, si Kris le veut.
- **Ce que cela demande à C1-c** (savoir du modèle, transitoire) : il reste le palliatif tracé pour toute trajectoire sans fiche. **Condition de retrait proposée** : fiche validée disponible pour la trajectoire. Retrait par trajectoire, puis global quand le lot couvre le banc des variantes.

### Premier lot réalisable (GJ-0), sans développement, en parallèle de v0.4.2-r

| # | Action | Qui | Préalable |
|---|---|---|---|
| GJ-0.1 | Lecture sur G: organisée par ZEUS (§4.2), extraits factuels seulement | ATHÉNA, sur mandat ; contrôle A3 avant | Décision de ZEUS |
| GJ-0.2 | Relevé de production **en lecture seule** sur `conseil_fiches` : nombre de fiches par `secteur` et `statut`, codes, présence de `leviers`, `question`, `reponses`, `a_ne_pas_conclure`. **Agrégats et codes seulement** dans un premier temps | **Kris** (production) ; requête préparée par DEVOS ou ATHÉNA, relue par SECURITY | Autorisation de Kris (la lecture du contenu de production dépasse ENG-04, qui ne portait que sur la structure) |
| GJ-0.3 | Contrat `CONTRAT_FICHES_GRAND_JEU_v1` (ATHÉNA). Contenu : schéma de la fiche servie ; table trajectoire → codes ; format de code ; invariants (pas de cause tirée d'une fiche seule, reformulation avec le sens gardé, provenance tracée) ; reprise de la question de la fiche dans R-8 ; condition de retrait de C1-c ; banc (slice, hook, push, pull, fer gratté ou topé, bois) | ATHÉNA | GJ-0.1, GJ-0.2 |
| GJ-0.4 | Choix du sous-ensemble pilote : environ 10 à 15 fiches sur les trajectoires du banc QR, validées par GI ou un entraîneur | GI ; Kris | GJ-0.2 |

Le lot suivant (GJ-1, après v0.4.2-r) comprendrait :
- manifeste v1.2 et enveloppe élargie, par SKILLS ;
- installation en EOS Recette ;
- avenant AV-1 pour la règle de secteur grand jeu (C1-b) et le catalogue du complément ;
- qualification par QUALYS sur les variantes réservées.

La place de GJ-1 (v0.4.3 ou après) est une décision de ZEUS et de Kris.

---

## 4. Ce qui manque, à qui c'est, et questions pour Kris

### 4.1 Manques

| Manque | Impact | Possesseur |
|---|---|---|
| Couverture grand jeu de `conseil_fiches` (comptes par secteur, codes) | Dimensionne S3 | Kris (lecture de production) ; GI |
| Qualité golfique : aucune validation humaine des fiches ni du conseil | S3 sert du contenu non qualifié | GI ; Kris (désignation d'un validateur) |
| Méthode du Skill `graphe-secteur-nils` (fermé) | S1 non chiffrable | Kris (réouverture, E-K10) |
| Propriétaire du moteur du Conseil de jeu et inventaire de ses appels LLM | Nécessaire seulement pour S2 | Kris (O-5 de CC4 l. 304) |
| Format de code et plafond de l'enveloppe fiches (`ST\|TM`, 15) | Bloque S3 sans évolution | SKILLS ; GI (manifeste) |
| Liste fermée EOS (A-5 : 15, 26 ou 10 codes) | Catalogue du complément | NILS FACTORY (D-062) |
| Droits de restitution (`dit`, vidéo) | Restitution des fiches | Kris ; SECURITY |
| Sujet des 15 fiches ST/TM ; base lue par `eos.consulter` en recette (QF-G5) | Réutilisation possible de K5 | GI |
| Ventilation des 521 exercices par secteur | Exercices grand jeu | GI ; responsable des contenus EOS |

### 4.2 À lire sur G: (après contrôle A3 de ZEUS)
Chemins tirés des inventaires du dépôt (EX-00, U2-INV, EX-1F) :
1. `G:\Mon Drive\NILS LEGACY\02_EXPORTS_JSON\v2SkjsYXoFsN9aAw_Conseil_de_jeu_v0.23.6_PROD_cebec8a0.json`. **Secrets en dur signalés (B6)** : lecture ciblée sur les prompts des nœuds Comprendre, Décider, Rédiger, Coupes, Relecture et Vérification, ainsi que sur les requêtes SQL vers `conseil_fiches` et `kg_*`. Aucune valeur de credential n'est reproduite.
2. `G:\Mon Drive\NILS SHARED\02_GOLF_INTELLIGENCE\ROADMAP_GOLF_INTELLIGENCE_v2.md` §5 (patrimoine EOS) et §4 (partage des responsabilités) ; `ETAT_GOLF_INTELLIGENCE.md` (l. 1-3, 9-54 ; la l. 6 est à exclure).
3. `G:\Mon Drive\NILS SHARED\05_SKILLS\LIVRAISON_SKILLS_enveloppe_EOS_fiches_recette_2026-11-26.md` : contrat de l'enveloppe et manifeste v1.1. Le nom de credential qu'il contient n'est pas reproduit.
4. `G:\Mon Drive\NILS SHARED\02_GOLF_INTELLIGENCE\DEMANDES_QUALIFICATION_EOS_v2.md` : six demandes au responsable des contenus EOS.
5. Registre LEGACY (sous `G:\Mon Drive\NILS LEGACY\03_REVERSE_ENGINEERING\`, nom exact [I]) : lignes **LEG-0021 et LEG-0031** (cible « GRAPHE ») et la fiche de reverse engineering du Conseil de jeu, si elle existe.
6. Hors G:, si Kris le juge utile : `T8/MATRICE_GOLF_INTELLIGENCE_CORE_v1.md` (dossier `claude/` du projet, 00_REGLES l. 17) ; le banc de la norme des conseils (`Docs\Coaching & Data\Orchestrateur`, SRC_Q-Q1 l. 57).

**Ne pas lire** : corpus A, B et C ; `EXPORTS_ANALYSE\` ; `F0_POURSUITE\` ; `E7_matrice_attendus*` ; `P1\P1_EXPORT\` ; `P1\SUPPORT_LECTURE_AVEUGLE_P1_v1.md` (EXCLUSIONS_G ; EX-1F l. 7).

### 4.3 Questions pour Kris (5 au plus)
1. **Voie** : acceptez-vous S3 (fiches grand jeu par codes, convergentes vers le graphe) et l'abandon de S2 comme voie d'intégration, le moteur restant une référence de lecture ? **Ouvert.**
2. **Lecture de production** : autorisez-vous le relevé GJ-0.2 sur `conseil_fiches` (agrégats et codes d'abord, puis contenu du sous-ensemble pilote), exécuté par vous ? **Ouvert.**
3. **Validation golfique** : qui valide les fiches pilotes : GI, vous-même ou un entraîneur désigné ? Un pilote validé par vous seul suffit-il pour la recette ? **Ouvert.**
4. **Droits** : les textes `dit` et les liens vidéo des fiches peuvent-ils être reformulés par NILS, ou seulement les leviers et les questions ? **Ouvert.**
5. **Skill `graphe-secteur-nils`** : le rouvrez-vous en lecture pour ATHÉNA, afin de chiffrer S1 et d'aligner le schéma des fiches sur la méthode du putting ? **Ouvert.**

### 4.4 Points pour ZEUS
- **X-5** : B1 inclut « le conseil de jeu à son niveau actuel » (F-2, EX-1F l. 158). S3 répond au besoin du golfeur sans intégrer le moteur. F-2 doit être tranché en cohérence avec la réponse à la question 1.
- **X-6** : `proto_conseil_cas` peut contenir des messages réels [H]. Tout emprunt au banc du Conseil passe par une réécriture synthétique (D-079, banc QR).
- **X-7** : l'export du Conseil de jeu porte des secrets en dur. Sa lecture relève du contrôle A3 et d'une lecture ciblée, jamais d'une copie dans le dépôt.
