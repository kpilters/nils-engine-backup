# GR-02 : plan d'installation du graphe EOS en EOS Recette

POSÉIDON, 03/12/2026, mandat ZEUS (D-216, D-217). **Statut : proposé.** Hors ligne : aucun accès à une base, aucun SQL exécuté, aucun commit. La migration bloquée `20261116203031` n'a pas été ouverte.

Notation : **[V]** vérifié ici sur pièce (fichier local, calcul local) ; **[D]** déclaré par une pièce ; **[H]** hypothèse ; **[NV]** non vérifié. Dépôt : `C:\NILS\depot_cartes\graphrag\`.

## 0. À retenir

1. **Ne pas rejouer les 26 migrations : charger les JSON validés et les définitions de fonctions exportées.** Le rejeu ne rend pas l'état déployé : les validations du petit jeu n'y sont pas [V], celles du lot élite non plus [D `02`], un lien du 19/11 a été créé hors migration [V], et l'import putting exige `videos_chunks_coach` [V].
2. **707 liens = 704 valides + 3 retirés** [V `kg_lien.json`]. La passation et le mandat disent « 707 valides (+3 retirés) » : inexact au vu de l'export.
3. Le chemin vers `kg_consulter` tient en **trois fonctions**, sans aucun `SECURITY DEFINER`, sans embedding, sans toucher `kg_reglage` ni les tables du joueur.
4. Aucun rôle d'agent ne peut installer : **un seul geste de Kris**.

## 1. Patrimoine déployé

### 1.1 Objets, ordre, dépendances

| Ensemble | Objets | Lot (§4) |
|---|---|---|
| Socle de service | `kg_ontologie`, `kg_noeud`, `kg_lien`, `kg_exercice` ; `nils_reglages` (`graphe_apprentissage`, `graphe_dialogue`) | A |
| Lus par le classement, vides | `kg_essai`, `kg_declaration`, `kg_poids_version`, `kg_poids` | A |
| Service | `kg_consulter` (8 paramètres) vers `kg_classer_exercices` vers `kg_niveau` | A |
| Structure | `kg_historique` ; déclencheurs `kg_journaliser`, `kg_controle_plafond`, `kg_marquer_doublon` (ce dernier exige `embedding vector(1536)`) | A |
| Appariement des réponses | `kg_norm`, `kg_cles`, `kg_cles_texte`, `kg_apparier`, `kg_apparier_score`, `kg_apparier_score_joueur` | B |
| Interrupteur | `kg_reglage` (colonnes à compléter), `kg_graphe_actif` (DEFINER), `kg_secteur_branche` | B |
| Poids | `kg_calculer_poids`, `kg_activer_poids`, `kg_desactiver_poids` (DEFINER), vues `kg_v_*`, `kg_usage` | C, différé |
| Intention | `kg_intention`, `kg_intention_journaliser` et `kg_intention_trg` (DEFINER), `kg_intention_journal`, déclencheur sur `nils_comprehension_obs` | C, différé (HYB-01) |
| Banque `exercices_golf` | dépend de `books_metadata`, `v7_branch_code` et de trois fonctions de déclencheur non exportées [V] | hors chemin |
| Banc de conversation (`supervision`) | vues sans `security_invoker` [D SEC-DEPOT] | ne pas installer |

Ordre réel en production [D `02`] : socle, putting, deltas et validations, intention, réglage de branchement, banque, petit jeu, appariement, ouverture, élite, appariement avec négation.

### 1.2 Contenu de l'export [V]

- 224 nœuds, tous `valide` : 10 familles, 17 leviers, 39 causes, 34 questions, 41 symptômes (putting 18, petit jeu 23), 83 exercices (putting 33, petit jeu 50).
- 707 liens, identifiants 1 à 711 sauf 47, 60, 68, 74 (quatre `delete` des deltas). Par type, valides : `appartient_a` 28, `se_corrige_par` 54, `departage` 131 (+3 retirés), `revele` 144, `s_entraine_par` 157, `voir_aussi` 11, `appuye_sur` 153, `exprime_par` 26.
- Intégrité : aucune source, cible ni fiche d'exercice orpheline ; aucun doublon de lien ; plafonds respectés (`revele` 5, `se_corrige_par` 2, `appartient_a` 2, réponses de départage 4) ; consignes de 59 mots au plus ; les 41 symptômes ont une question d'entrée ; identifiants des causes, symptômes et questions conformes aux motifs de `C8…` [D `EOS-P0`].
- Références externes pendantes en recette, sans effet sur `kg_consulter` : `video_chunk` (98 liens), `livre_golf` (54), `lexique` (26), `referentiel` (1).

### 1.3 Écarts qui comptent

| Écart | Conséquence |
|---|---|
| Graphe dit « débranché » (docs 00, 08, 14) ; actif et ouvert en production [D `05`] | ne pas s'y fier ; en recette rien n'est ouvert |
| 85 nœuds, 292 liens (doc 14) contre 224 et 707 [V] ; empreintes md5 du 14 non rejouables [D `00`] | remplacées par les contrôles du §4.5 |
| « 707 valides » contre 704 [V] | corriger l'attendu ; à signaler à l'auteur. Le décompte par date de création concorde avec les insertions des migrations (petit jeu 383, élite 25), plus le lien 686 hors migration |
| Socle `01` du dépôt : `kg_consulter` à 4e paramètre booléen | périmé ; la signature exportée est celle que `C8…` appelle [V export ; D `EOS-P0`] |
| `nils_reglages.graphe_secteurs_actifs=[]` présent mais inutilisé [D `05`] | l'interrupteur réel est `kg_reglage` |
| Définitions de `fonctions\` sans droits ; politiques `lab_lecture` absentes du SQL [D SEC-DEPOT] | droits à écrire, non à recopier |
| Retour arrière historique incomplet [D `05` n°11] | à écrire (§4.4) |
| `EOS_SOURCES` et `EOS_RECETTE_PLAN` : « petit jeu sans source », export de production (R3), dépôt à faire (K-A) | **périmés** : la passation fournit tout ; aucune lecture de production requise |

## 2. Deux mécanismes distincts

| | `kg_consulter` | `match_coach_chunks_hybrid` |
|---|---|---|
| Nature | diagnostic structuré, SQL sans modèle ni vecteur [V] | recherche documentaire hybride d'extraits vidéo [V requête du nœud « Contenus » ; D `03`] |
| Entrée | intention, symptôme, causes, questions posées, membre, lieu, index, matériel | question en texte, vecteur de la question, nombre, branche |
| Sortie | `silence`, `sans_cause`, `question`, `explication`, `exercice`, `renvoi_secteur`, `rien_a_proposer` | `videos_metadata_id, title, branch_code, matched_chunk_type, fiche, score` [V colonnes consommées] |
| État en recette | absent [V `PG-A1`, 03/12] | présence non vérifiée [D `05`] |

Ce qu'il faudrait à la recherche documentaire (**hors de ce chantier**) :
- la **définition** de la fonction : non exportée [D `06`] ;
- `videos_chunks_coach` (au moins `video_chunk_id`, `videos_metadata_id`, `chunk_type`, `branch_code`, `is_active`, `content_coach` [V requête]) et `videos_metadata` (`videos_metadata_id`, `title`), avec leurs données ;
- pour les fiches du même nœud, `referentiel_nils_fiches` (`code, titre, texte, nature, statut, embedding`) [V requête] ;
- les **embeddings, exclus de la passation** : export par Kris, ou recalcul payant avec un modèle et une dimension à établir [NV] ; plus un vecteur par question à l'exécution ;
- un avis sur les droits des contenus vidéo (N2 de SEC-DEPOT).

## 3. Existant en EOS Recette et conflits

Source : `PG-A1` [V par catalogue le 03/12, non relu ici] et `05` [D].

| Objet | Constat | Conflit et traitement |
|---|---|---|
| `kg_noeud` | présente, RLS sans politique ; 0 ligne [D `05`] (non établi par `PG-A1`, RLS) | `05` dit « colonnes de la prod avec embedding » ; la liste de `PG-A1` (17) ne montre pas `embedding`. **À relire** (L-1). Compléter, jamais recréer ; arrêt si non vide |
| `kg_ontologie` | présente ; une colonne vue (`version`) ; 1 ligne [D] | ajouter les colonnes, compléter la ligne 1 ; arrêt si contenu différent |
| `kg_reglage` | 1 ligne ; `id`, `conducteur_comptes` lus par le nœud d'identité [D ENG-04] | **lot A : ne pas toucher**. Lot B : ajout de colonnes seulement, valeurs vides |
| `conseil_secteurs` | présente, RLS sans politique ; contenu inconnu | n'insérer que `putting`, `petit_jeu` s'ils manquent ; arrêt si d'autres colonnes obligatoires |
| `nils_orch_etat` | porte déjà les cinq colonnes du graphe [V `PG-A1`] | aucune modification. `TRUNCATE` ouvert à `anon` et `authenticated` : sujet distinct, déjà signalé |
| `nils_comprehension_obs` | présente [D] | lot A : aucun déclencheur |
| `nils_reglages`, `kg_lien`, `kg_exercice`, autres `kg_*`, fonctions | absents [V `PG-A1` ; D `05`] | à créer ; structure de `nils_reglages` déduite des insertions (`cle, valeur, note, maj_le`) [H] |
| Rôles NILS | pas de `BYPASSRLS` ; `nils_m` absent, donc aucun schéma de création en EOS [V absence ; H conséquence] ; ni `CREATE` sur `public` (D-112) | installation par Kris ; sans politique, le rôle de lecture voit des tables vides |
| Rôle du credential de `C8…` | **non vérifié** ; `n8n_recette_eos` supposé [H] | à établir par DEVOS ou HÉPHAÏSTOS avant gel du script |
| `executer`, `synthetique` en EOS | garde stricte, fermée tant que `PUBLIC` porte `EXECUTE` sur `net` ou `cron` [D `V2-ACCES` §2 ; état actuel NV] | le chantier n'en a pas besoin : POSÉIDON n'utilise que `lire` |

## 4. Plan d'installation (chemin le plus court)

### 4.1 À assembler (DEVOS), sans réécriture

`GR_A_install.sql`, `GR_A_essai.sql` (identique, terminé par `ROLLBACK`), `GR_A_retrait.sql`, plus un générateur déterministe qui relit les empreintes des sources. Une seule transaction, dans cet ordre :

1. **Gardes** : marqueur `nils_environnement_recette` non vide ; objet d'identité d'EOS présent et celui de FanZone absent (mêmes constantes que la garde G1, G3, sans les recopier ailleurs) ; état initial exact relevé en L-1 (sinon exception).
2. **Tables** : compléter `kg_ontologie` et `kg_noeud` ; créer les autres d'après `20261116115723`, avec la contrainte `materiel` de `20261116182145` (`marqueur_face`) et les index.
3. **Droits fermés d'abord** (§4.2).
4. **Données**, depuis les JSON, en littéraux délimités : ontologie, secteurs, nœuds, exercices, liens avec leurs `id` (puis calage de la séquence), `nils_reglages` (les trois clés de `kg_nils_reglages.json`, apprentissage `actif=false`). Statuts, auteurs et dates repris tels quels : aucune validation nouvelle.
5. **Fonctions** : texte exact des fichiers `kg_niveau`, `kg_classer_exercices`, `kg_consulter` et des trois fonctions de déclencheur.
6. **Déclencheurs après le chargement**, pour ne pas fabriquer un historique attribué à Kris.
7. **Contrôles en transaction** (§4.5) : tout écart lève une exception, rien n'est conservé.

Lot B (appariement, interrupteur) : seulement si un consommateur l'appelle. `C8…` n'appelle ni `kg_apparier` ni `kg_graphe_actif` [D `EOS-P0`, `EOS_SOURCES`] : **non requis** pour `consulter` et `exercices`. Sa structure de `kg_reglage` se déduit de `20261119105112`, de la fonction et du réglage expurgé, jamais du fichier bloqué.

### 4.2 Protections (SEC-DEPOT §5)

| Sujet | Mesure |
|---|---|
| `SECURITY DEFINER` | lot A : **aucun** des six installé ; contrôle `prosecdef=false` sur tout `kg_*`. Lot B : `kg_graphe_actif` seul, `search_path` avec `pg_temp` (écart d'empreinte à déclarer) |
| `PUBLIC` | `REVOKE ALL` à `PUBLIC`, `anon`, `authenticated` sur chaque table, séquence et fonction créée ou complétée (les droits par défaut les ouvrent probablement [H]) ; `service_role` : rien d'ajouté ; ses droits préexistants ne sont pas modifiés |
| RLS | activée sur toutes les tables créées. Politiques `SELECT` nommées pour le rôle de `C8…` et `nils_poseidon_lecture` (nœuds et liens : `statut='valide'` pour `C8…`) ; aucune écriture |
| Exécution | `EXECUTE` des trois fonctions et `SELECT` sur les tables lues, à ces deux rôles seulement |
| Vues | aucune au lot A ; plus tard `security_invoker`, `anon` et `authenticated` retirés ; jamais les vues `supervision` |
| Déclencheurs | aucun sur `nils_comprehension_obs` ni `exercices_golf` |
| Ouverture du graphe | `20261119105112` **non repris** ; aucun secteur ouvert, aucun compte réel ou de production. Comme `kg_consulter` ignore l'interrupteur, la fermeture repose sur les droits et sur la liste d'appelants de `C8…` (« Appels » seul) |
| Données de joueur | `kg_essai`, `kg_declaration` vides ; membres d'essai `banc-…` seulement |
| Réseau, planification | rien dans le SQL [D SEC-DEPOT] ; n8n non importé |

### 4.3 Ce qu'aucun rôle d'agent ne peut faire, et le geste unique de Kris

Impossible aux agents : créer des objets dans `public`, modifier les tables préexistantes (propriétaire `postgres` supposé [H], L-1), créer politiques et droits, écrire les données, retirer l'installation.

**Un seul rendez-vous**, après qualification, avis SECURITY et fusion des empreintes sur `main` :
1. une phrase unique : GO de chantier (§5), application du script qualifié en EOS Recette, publication conditionnelle de `C8…` (ex-R4 et R5) ;
2. un seul passage dans l'éditeur SQL d'EOS Recette : `GR_A_essai.sql`, puis, s'il ne rend aucune erreur, `GR_A_install.sql`, aux empreintes annoncées. Taille attendue de quelques centaines de Ko : acceptation par l'éditeur [NV], repli à prévoir par DEVOS.

Le retrait, s'il est nécessaire, reste un geste de Kris (script prêt avant l'application) ; l'inclure dans la même phrase.

### 4.4 Retour arrière

`GR_A_retrait.sql`, transactionnel et gardé : retirer déclencheurs et fonctions (par signature), puis les tables créées dans l'ordre des dépendances ; vider `kg_noeud` (exigée vide au départ) ; retirer colonnes, contraintes, index, politiques et droits ajoutés ; rétablir la ligne d'ontologie ; supprimer les seuls secteurs insérés. Refus si une table à retirer contient des lignes inattendues. Jamais `DROP ... CASCADE`. `kg_reglage`, `nils_orch_etat` intacts. Repli immédiat sans retrait : dépublier `C8…`, retirer `EXECUTE`.

### 4.5 Contrôles de fidélité

**Sources** (SHA-256 [V]) :

| Fichier | SHA-256 |
|---|---|
| `kg_noeud.json` | `b177d6d3bda43d644af603958c0619c96a84109ac4662f6534183a753c82cbe9` |
| `kg_lien.json` | `9fec50015699ac9b0344e7dfd097df93620f875d350cc9f1a1e4dfd9d9044134` |
| `kg_exercice.json` | `213ac22afe88a0f924806473529a837559f60b4c3cd2699932c05149286af582` |
| `kg_ontologie.json` | `12a82a3dc5b65622cbdc465c0acac55e68e10e19e74977fed65745053e929b9e` |
| `kg_nils_reglages.json` | `fbe834536e011f349d736b0cc4d132e9623db96616c586ee60f2fe66e0af2450` |

**Comptes** : 224 nœuds `valide` ; 707 liens dont 704 `valide`, 3 `retire` ; 83 exercices (33 et 50) ; 0 ligne dans essais, déclarations, poids, historique.

**Empreintes de données** (md5 calculés ici depuis les JSON [V] ; formule SQL **non exécutée**) : champs joints par `chr(31)`, vides pour les nuls, lignes jointes par `chr(10)`.

| Table | Champs, dans l'ordre ; tri | md5 attendu |
|---|---|---|
| nœuds | `id, type, secteur, libelle, statut` ; `id collate "C"` | `f09a4723edd1ec30a8452d1d43a9e245` |
| liens | `id, source, type, cible, cible_type, cible_ref, trim_scale(poids), condition->>'reponse', statut` ; `id` | `05ae0ed9e58a8fc9351898dcf2597558` |
| exercices | `noeud_id, consigne, dispositif, materiel_texte, difficulte, duree_min, critere_reussite, variante_facile, variante_difficile`, puis `lieu`, `niveau`, `materiel` joints par `,` ; `noeud_id collate "C"` | `34432b3ccd9aff6030138cb532fcafe6` |

`attributs`, `origine`, `condition` complète et ontologie : égalité `jsonb` dans le script contre les données embarquées (`EXCEPT` dans les deux sens).

**Fonctions** : `md5(pg_get_functiondef(oid))` égal à la ligne 1 du fichier. Les 19 md5 déclarés se **recalculent à l'identique** depuis les fichiers (fins de ligne LF, sans le `;` final) [V]. Égalité en recette [H : même rendu selon la version de PostgreSQL ; sinon comparer `prosrc`].

**Santé** : la requête de `kg_v_sante` (version `20261116184543`) attendue à 0 ligne [D `03`] ; partiellement recoupée ici : les quatre exercices sans appui (`EX-PUT-21` à `24`) portent `auteur`, donc exclus ; aucun orphelin, symptôme, cause ou levier découvert [V].

**Comportement** (jeu figé par QUALYS avant installation) : intention `raconter` rend `silence` ; intention inconnue lève une exception ; liste de causes vide rend `sans_cause` ; un symptôme putting et un petit jeu rendent `question`, puis avec causes et question posée `exercice` ; deux réponses différentes changent la suite ; seuls des nœuds `valide` sortent ; le banc historique (42 contrôles) n'est pas dans le dépôt [D `01`, `04`].

**Droits** : `anon`, `authenticated`, `PUBLIC` sans `EXECUTE` ni `SELECT` ; le rôle de `C8…` exécute et lit sans écrire ; `kg_reglage` inchangé.

## 5. Besoins pour le GO de chantier

**Objet** : installer le lot A en EOS Recette, le vérifier, puis une première recherche contextualisée (`eos.consulter`, `eos.exercices`) sur données synthétiques.

**Périmètre** : EOS Recette seule ; putting et petit jeu, statuts conservés. Hors : production, FanZone, recherche documentaire, embeddings, intention, poids, banque `exercices_golf`, vues `supervision`, nouveau contenu golfique.

**Opérations réversibles sous le GO**

| N° | Opération | Qui | Retour |
|---|---|---|---|
| O-1 | assembler les scripts et le générateur ; qualification, avis SECURITY de début, fusion | DEVOS, QUALYS, SECURITY, ZEUS | local |
| O-2 | lectures L-1 puis L-2 | POSÉIDON (QUALYS en lecture) | sans objet |
| O-3 | essai puis application | **Kris** | `GR_A_retrait.sql` |
| O-4 | publier `C8…`, appelants limités à « Appels », conservation coupée | HÉPHAÏSTOS | dépublication, restauration |
| O-5 | tours synthétiques, au plus le lot figé | HÉPHAÏSTOS, QUALYS | fermeture des fenêtres |

**Lectures de recette**
- **L-1, avant gel** : catalogue seul : colonnes, types, contraintes, index, propriétaires, politiques et droits de `kg_noeud`, `kg_ontologie`, `kg_reglage`, `conseil_secteurs` ; schéma de `vector` ; version de PostgreSQL ; absence des objets à créer ; existence des rôles. Contenu de `kg_ontologie` et `conseil_secteurs`, compte de `kg_noeud` : la RLS les masque, donc assertions dans le script, ou constat de Kris. Aucune lecture de ligne de `kg_reglage` ni de table de joueur.
- **L-2, après** : comptes, empreintes, droits, cas de comportement avec membre `banc-…`. Un appel de fonction par `lire` est à admettre explicitement par SECURITY.

**Arrêts** : refus d'outil ou de garde ; marqueur ou identité inattendus ; état initial différent de L-1 ; `kg_noeud` non vide ; compte, empreinte ou droit non conforme ; donnée réelle rencontrée ; nœud d'identité du conducteur affecté ; opération non listée ; réponse d'une base inattendue au premier tour.

**Retour arrière** : §4.4, essayé en essai annulé (installation puis retrait dans la même transaction) avant l'application.

**Enveloppe** [H] : DEVOS 1,5 à 2 jours-agent, QUALYS 1, SECURITY 0,5, POSÉIDON 0,5, HÉPHAÏSTOS 0,5. Installation sans appel de modèle. Tours conversationnels : 0,25 à 0,5 USD [D `STRATEGIE_REFORMULATION_EOS`, H], à fixer par ZEUS.

## 6. Dépendances

| Dépendance | État | À faire |
|---|---|---|
| **CORE** | consolidation « à coordonner » [D mandat de reprise] ; aucune réponse CORE sur le graphe trouvée dans `REPONSES_CORE_JEV_2026-11-30` [V recherche par mots] | passation courte par Kris : signature figée, écart 704 et 707, lien 686 et validations hors migration, déclaration d'expurgation inexacte (D-217), propriétaire des évolutions, définition de la recherche documentaire. Non bloquante pour O-1 et O-2 [H] |
| **ENGINE, `C8GrPyxjt2ZQcyGs`** | non publié ; `outils\appels_publier.ps1` n'a que deux cibles fixes, sans `C8…` [D `V2-ACCES` §13.2] | étendre l'outil (DEVOS, QUALYS, SECURITY) ; autorisation de Kris ; rôle de son credential [NV] |
| ENGINE, usage | `eos.exercices` sans émetteur de base ; `C8…` refuse un membre `pilote-…` ; report des causes et questions posées d'un tour à l'autre [D plan EOS, `EOS-P0` ; NV] | `exercices` par banc ; vérifier le report avant les tours |
| **Anti-recopie** | candidat inactif [D `ETAT`] ; seuil non définitif ; la consigne fidèle sera probablement bloquée par le défaut fermé [H `STRATEGIE` §3] | avant le premier tour d'exercice : avenant, `C8…` rendant champs typés et `restitution_autorisee` |
| **A-1** (validé, D-214 : restitution fidèle de ce dont NILS détient les droits et qui est validé) | **le graphe ne porte aucun droit par notion** [V colonnes] ; « validé » n'établit pas les droits | relevé par notion et champ, avis SECURITY ; défaut : non restituable. Provenance des 83 exercices [V `origine`] : source `pelz` 43 (11 « texte », 32 « adaptation »), `devore` 8 (4 et 4), `creation_nils` 7, sans source déclarée 25 (dont 5 avec `auteur`) ; une source absente ne vaut pas droit |
| **A-2** | aucune modification des quinze fiches | sans effet sur l'installation |
| **A-3** | une seule tentative de réécriture, si les mesures le justifient | après les premiers tours, sur comptes |
| D-218 (copie expurgée GR-01) | arrêtée sur un refus | sans effet sur ce plan ; ne rien tirer du fichier bloqué. À trancher avant tout commit du dépôt source |

## 7. Limites

- Aucun SQL exécuté ; ni syntaxe, ni droits, ni comportement prouvés. Recette non relue : le §3 reprend des constats antérieurs.
- Migrations lues par extraits et recherches, pas toutes ligne à ligne ; contenu golfique non jugé.
- Non lus : migration bloquée, copie de `C8…`, bancs historiques (hors dépôt).
