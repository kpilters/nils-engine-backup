# 01 — Socle du graphe de connaissance NILS (proposition v3, 16/11/2026)

Statut : **proposition à valider par Kris**. Rien n'est appliqué en base. Le SQL est dans `01_SOCLE_migration_PROPOSITION_v3.sql`, qui remplace la v2.

**v3 (relecture du 16/11) :** quatre signaux séparés, suivi des essais, maîtrise par levier, classement déterministe, apprentissage coupé, causes hors secteur : voir section 9.

**v2 :** six garde-fous pour que le graphe reste juste et fiable dans le temps (section 7), les variantes d'exercice, et `exercice_offert` qui devient une liste.

## 1. Une seule taxonomie de secteurs

On garde comme référence les **10 secteurs de `conseil_secteurs`**, ceux que voit le joueur. Les deux autres découpages deviennent de simples correspondances.

| Secteur de référence | Branches vidéo (v7) | Secteurs actuels du lexique |
|---|---|---|
| depart | driving, bois_hybrides | depart, swing* |
| fers | jeu_de_fers, bois_hybrides | fers, swing*, bois_hybrides |
| petit_jeu | chipping, pitching, bunker_de_green, bunker_de_fairway | petit_jeu, bunker |
| putting | putting | putting |
| strategie | strategie_mental | strategie |
| mental | strategie_mental | mental |
| conditions | (strategie_mental, jeu_de_fers) | conditions |
| entrainement | — | entrainement, radar* |
| materiel_physique | physique_echauffement | physique, materiel, radar* |
| regles | — (agent Règles) | regles, formules |

\* Trois valeurs du lexique ne sont pas des secteurs mais des **dimensions transversales** :
- `swing` : le geste, qui concerne le départ et les fers ;
- `radar` : les données de trajectoire ;
- `formules` : les formules de jeu.

Proposition : le lexique garde `secteur` dans la liste des 10 ou vaut `transversal`, et la nature `geste`, `radar` ou `formule` porte la dimension. Les 7 entrées du lexique sans secteur sont à classer.

Les tables `v7_branch_sector` (qui contient grand_jeu, bunker_de_green…) et `conseil_secteurs.branches_video` sont remplacées par une seule table de correspondance `kg_secteur_branche`.

## 2. Leviers sur deux niveaux

- **Niveau 1, la famille** : les 10 familles L01 à L10, inchangées (Décision, Intention, Attention, Routine, Contact, Trajectoire, Calibration, Adaptation, Gestion du risque, Entraînement). Elles servent aux statistiques et au carnet du joueur.
- **Niveau 2, le levier de secteur** : `LV_<SECTEUR>_<NOM>`. C'est lui qui porte les exercices. Il appartient à 1 ou 2 familles. Les 8 leviers LV_* actuels sont repris tels quels.

Les fiches qui citent aujourd'hui une famille (`leviers = {L07}`) pointeront vers un levier de secteur. Pour le putting, la proposition est dans `02_PUTTING_squelette_v1.md`.

## 3. Le graphe : trois tables

**`kg_noeud`** : tout ce qui est une notion de golf validée.

| type | Exemple | Remarque |
|---|---|---|
| symptome | « Je rate toujours à droite » | une fiche conseil = un symptôme ; l'id reprend le code de la fiche |
| cause | « Face non carrée à l'impact » | partagée entre symptômes, voire entre secteurs |
| question | « Ta balle part-elle sur ta ligne ? » | sert à départager des causes |
| levier | LV_PUT_LIGNE | niveau 2 |
| famille | L06 | niveau 1 |
| exercice | « La porte de tees » | ses détails sont dans `kg_exercice` |

**`kg_lien`** : les relations typées, avec un statut et la personne qui les a validées.

| type de lien | de → vers | Sens |
|---|---|---|
| revele | symptome → cause | ce symptôme peut venir de cette cause (poids = fréquence estimée) |
| departage | question → cause | la réponse « X » garde cette cause (condition en JSON) |
| se_corrige_par | cause → levier | |
| appartient_a | levier → famille | |
| s_entraine_par | levier (ou cause) → exercice | |
| appuye_sur | cause, levier ou exercice → passage | vers vidéo, référentiel, claim, livre (cible externe) |
| exprime_par | symptome → entrée du lexique | reprend `lexique_ids` |
| voir_aussi | nœud → nœud d'un autre secteur | par exemple « peu de GIR » → secteur fers |

Les passages restent dans leurs tables actuelles. Le lien pointe vers eux par `(cible_type, cible_ref)`, par exemple `video_chunk` + uuid, ou `referentiel` + `ST72`. Rien n'est dupliqué.

**`kg_exercice`** : la fiche typée d'un exercice.
- `consigne` : 2 à 4 phrases, au plus 60 mots (norme exercice du 15/11) ;
- `dispositif` ;
- `materiel[]` : tees, pièce, club, serviette, seau, miroir, ficelle, métronome ;
- `lieu[]` : green, practice, maison, parcours ;
- `niveau[]` : debutant, intermediaire, confirme ;
- `duree_min` ;
- `critere_reussite` : chiffré quand c'est possible ;
- `variante_facile` et `variante_difficile`.

## 4. L'état de conversation

On ajoute à `nils_orch_etat` :
- `noeud_courant` (text) : le symptôme ou la cause sur lequel on est ;
- `causes_restantes` (text[]) : les causes encore possibles ;
- `question_posee` (text) : l'id du nœud question en attente de réponse ;
- `exercice_offert` (text[]) : les exercices déjà offerts dans la session, pour ne pas les reproposer ;
- `graphe_maj_le` (timestamptz).

C'est ce qui permet de traiter « tout le temps » ou « à droite dès le départ » comme une réponse sur le sujet en cours, sans repasser par le lexique.

## 5. Validation et apprentissage

- Tout nœud ou lien naît avec le statut `propose` (`propose_par` = claude, maat ou kris). Seuls les éléments `valide` sont servis.
- Les propositions passent par la table existante `amelioration_propositions` (type `kg_noeud` ou `kg_lien`).
- Une vue `kg_v_couverture` donne, par secteur, les symptômes sans cause, les causes sans levier, les leviers sans exercice et les exercices sans passage. C'est le tableau de bord du remplissage, et Maât le lit.

## 6. Ce qui ne change pas (dans les tables existantes)

- `conseil_fiches`, `lexique_recherche`, `referentiel_nils_fiches` et les tables vidéo restent en place. Le graphe s'y raccroche.
- Le circuit proto_conseil continue de tourner tel quel. Le graphe sera branché derrière un interrupteur (`nils_reglages`), secteur par secteur.

## 7. Les six garde-fous

Principe : le graphe ne s'effondre pas comme un graphe généré librement. L'IA ne peut se rattacher qu'à des catégories posées d'avance, et toute croissance passe par un chemin contrôlé.

| # | Garde-fou | Mise en œuvre | Ce que ça évite |
|---|---|---|---|
| G1 | **Ontologie fermée et versionnée** | 6 types de nœuds et 8 types de liens figés par des contraintes ; table `kg_ontologie` qui garde chaque version (types, plafonds, qui a décidé) | L'IA qui invente « astuce », « conseil », « truc »… et une carte illisible en 3 semaines |
| G2 | **Anti-doublon à la proposition** | À l'arrivée d'un nœud proposé, recherche du nœud validé le plus proche par le sens (même type, même secteur) ; au-delà de 0,88 de similarité, il est marqué `doublon_de` et la validation le montre | 307 hypothèses pour 14 causes |
| G3 | **Plafonds de structure** | Au plus 5 causes par symptôme, 2 leviers par cause, 2 familles par levier, 4 réponses par question. La **validation** au-delà est refusée ; la **proposition** reste possible et remonte comme signal de mauvais découpage | Des notions fourre-tout qui ne départagent plus rien |
| G4 | **Traçabilité et historique** | `propose_par`, `origine` (tour, passage, document), `valide_par` obligatoire pour valider ; table `kg_historique` alimentée automatiquement à chaque modification | Ne plus savoir d'où vient un lien ni le remettre en arrière |
| G5 | **L'usage règle les poids, jamais la structure** (revu en v3) | Quatre signaux séparés ; seuls la réalisation et le résultat comptent ; apprentissage coupé par défaut, poids versionnés et activés par Kris (section 9) | Un graphe qui « apprend » tout seul de travers, ou qui préfère les exercices populaires aux exercices efficaces |
| G6 | **Bilan de santé** | Vue `kg_v_sante` lue chaque semaine par Maât : trous, orphelins, liens jamais traversés depuis 90 jours, contradictions entre réponses, doublons probables, propositions de plus de 14 jours ; vue `kg_v_couverture_messages` : part des messages qui arrivent sur un nœud | Une dégradation lente et silencieuse, vue trop tard |

### Les chemins de croissance (les seuls)

1. **Maât** propose, depuis les messages arrivés sur aucun nœud : une entrée de lexique, un lien, ou un nouveau symptôme.
2. **NILS** peut donner une **idée en conversation** quand aucun exercice validé ne convient (à partir des passages de la base). Cette idée n'est jamais servie à un autre joueur. Elle ne devient une notion du graphe (`propose`) que si Maât la retient, et elle n'est servie qu'après validation.
3. **Claude** propose, lors de la construction d'un secteur, depuis les fiches, les vidéos et les livres.
4. **Kris** valide, corrige ou retire. Seul ce qui est `valide` est servi au joueur.

Changer l'ontologie (ajouter un type) est une décision de Kris, rare, versionnée dans `kg_ontologie`.

## 8. Test sur une base locale (16/11/2026)

Le socle v2 et l'import putting ont été appliqués sur une base Postgres 16 locale avec pgvector, munie de copies minimales des tables existantes. **La base EOS n'a pas été touchée.**

| Test | Résultat |
|---|---|
| Migration v2 puis import putting | OK : 78 nœuds (dont 10 familles), 240 liens, 20 exercices |
| G3 : 6e cause validée sur PUT-03 | refusée : « Plafond revele atteint… découpage à revoir par Kris » |
| G3 : 6e cause en simple proposition | acceptée, et visible comme signal |
| G3 : 3e levier sur C-PUT-CONTACT | refusé |
| G2 : cause proposée identique à C-PUT-FACE | marquée `doublon_de = C-PUT-FACE` (similarité 1,0) |
| G4 : validation sans valideur | refusée |
| Consigne d'exercice de plus de 60 mots | refusée |
| G1 : type de nœud « astuce » | refusé |
| G6 : bilan de santé du putting validé | 0 trou, 0 orphelin, 0 contradiction |
| G5 (v2) | remplacé en v3 (section 9) |
| G4 : historique | toutes les insertions et validations sont journalisées |
| Parcours complet « 3 putts » → « le premier reste loin » | 3 causes, 4 leviers, 11 exercices avec leurs passages, en **2,3 ms** |

## 9. v3 — corrections après relecture (16/11/2026)

| Point de la relecture | Ce qui change |
|---|---|
| A. Variété ≠ pertinence | Fonction `kg_classer_exercices` : classement **déterministe**. Ordre : adéquation à la cause, niveau du joueur sur le levier, historique du joueur, puis départage par l'exercice le moins récemment offert. Plus de tirage au hasard. |
| B. L'index ne donne pas le niveau par secteur | Table `kg_maitrise` (joueur × levier), avec trois sources : index (point de départ), déclaré, résultat. Une source plus forte remplace une plus faible. |
| D. PUT-09 peut ne pas venir du putting | Les causes peuvent être **hors secteur** (`attributs.hors_secteur`). C-PUT-PROXIMITE n'a plus de levier putting : aucun exercice de putting, renvoi vers les fers et le petit jeu. Le bilan de santé ne la compte pas comme un trou. |
| E. Réalisé ≠ efficace | `kg_usage` sépare l'intérêt (offert, accepté, refusé), la réalisation et le résultat. La vue `kg_v_efficacite` les met côte à côte. Seuls les résultats alimentent les poids. |
| 4. Idée en conversation ≠ notion du graphe | Événement `idee_conversation`. Une idée n'entre dans le graphe que par Maât et ta validation. |
| Apprentissage prudent | Réglage `graphe_apprentissage` coupé ; seuil de 20 résultats par exercice ; poids bornés de 0,5 à 1,5 ; poids versionnés (`kg_poids_version`), activés seulement par Kris (`active_par` obligatoire) ; retour arrière en désactivant la version. |
| 3. Boucle de progression | Table `kg_essai` (offert, accepté, réalisé, réussites sur essais, critère atteint, ressenti, rappel). Le détail est dans `06_BOUCLE_PROGRESSION_v1.md`. |

### Tests v3 sur la base locale (EOS non touchée)

| Test | Résultat |
|---|---|
| Socle v3 puis import putting v3 | OK : 80 nœuds, 275 liens |
| Bilan de santé après validation | 0 trou, 0 orphelin, 0 contradiction (la cause hors secteur n'est pas un trou) |
| C-PUT-PROXIMITE | 0 exercice proposé |
| C-PUT-FACE, deux appels identiques | même classement : **déterministe** |
| Joueur avec historique | l'exercice essayé sans atteindre le critère remonte en 1er (variante facile) ; celui réussi deux fois passe en dernier (variante difficile) ; celui refusé il y a un jour disparaît |
| Lieu « maison » | 3 exercices seulement, tous faisables à la maison |
| Index 4 mais débutant déclaré sur la ligne | la maîtrise déclarée l'emporte sur l'index : l'exercice réservé aux joueurs confirmés passe en dernier |
| « 12 réussites sur 10 » | refusé |
| 25 résultats réussis sur EX-PUT-04 | version de poids calculée (1,5, borné) **mais non active** : classement inchangé |
| Activation sans nom | refusée |
| Activation par Kris et réglage actif | EX-PUT-04 passe en tête |
| Classement complet d'une cause | 1,7 ms |
