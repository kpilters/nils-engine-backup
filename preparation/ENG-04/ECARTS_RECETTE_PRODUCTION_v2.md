# ENG-04 — Écarts entre la recette et la production pertinents pour l'Alpha — v2 (critère C-5)

- **Mission** : ENG-04 v2. Mandant : ZEUS. GO 3. **Auteur** : ATHÉNA. **Date** : 30/11/2026. **Version** : 2. **Statut** : proposition. La v1 (`ECARTS_RECETTE_PRODUCTION_v1.md`) reste en vigueur pour l'inventaire (§2), la méthode (§4) et les critères (§4.5).
- **Entrée** : `preparation/ENG-04/SYNTHESE_ECARTS_v1.md` et `RAPPORT_ENG-04b.md` (DEVOS, branche `eng/eng04b`, commit `893b860`). **Non qualifiés** : QUALYS est en cours. Si la qualification change un compte ou une ligne, cette v2 est à revoir.
- **Autres sources** : `DECISIONS.md` D-074, D-085, D-088 à D-094 ; `preparation/K2/PROFILS_TEST_RECETTE_v1.md` ; `preparation/ENG-05/CONTRAT_DEBRIEF_v1_1.md` et `CONFIRMATIONS_ENG-05A.md` ; `preparation/F01-R/extraits/EX-1E_SKILLS_ANALYTICS.md` ; `preparation/K2/campagnes/construire_appelant_campagne.js` et `NOTE_APPELANT_CAMPAGNE.md`.
- **Non lu** : les sorties détaillées de DEVOS (`C:\NILS\restreint\`), G: et Hermes. Tout ce que la synthèse ne dit pas est **[I]**.
- **Notation** : [V] vu par ATHÉNA dans le dépôt ; [D] déclaré par la source citée ; [H] hypothèse d'ATHÉNA ; [I] inconnu.
- **Classement** (v1 §3, élargi de C6 à l'Alpha entière, puisque P2-a et V-0 sont abandonnés, K2-2) : **B** bloquant pour un test de l'Alpha nommé ; **R** limite de représentativité, à citer dans les rapports ; **A** attendu ou accepté, sans effet ; **H** hors Alpha.

---

## 0. Ce que cela change pour l'Alpha (10 lignes)

1. **`data.analyse_carte` ne peut pas fonctionner en recette avec identité** : `public.nils_analyse_carte(uuid, date)` et `analytics.analyse_carte_niveau1(uuid, date)` n'existent qu'en production, et `1SHVmSS8…` lit FanZone Recette (D-088). Sans identité, aucun effet : `data` est refusé avant l'appel.
2. **Débrief** : aucun effet en v0.4.2 (mode `desactive`, aucun appel). En mode `reel` (v0.4.3, K-2), il est bloqué. L'ouverture passe par `data.analyse_carte` (TD-22), et les `proto_*` que `BaAmCopT…` lit probablement n'existent pas en recette (`proto_diagnostic`, `proto_dossier_epreuve`, `proto_entonnoir_reperes`, etc.). Ce rattachement est une hypothèse fondée sur les noms [H].
3. **L'isolation tient** : EC-11 reste levé. La recette ne lit pas la production ; il lui manque des objets. Le défaut est fonctionnel, pas un défaut de sécurité.
4. **Les profils K2-6 avec cartes sont impossibles en l'état** (B-1). Le contrôle de fumée de PROFILS §4.2, point 3, échouerait. Les profils sans cartes restent possibles : carnet, `memoire`, identité, `eos`.
5. **Pour les rendre possibles** : (a) Kris relève, par leurs noms seulement, les objets SQL appelés par `1SHVmSS8…` et `BaAmCopT…` ; (b) DEVOS liste, par leurs noms, les tables de cartes de FanZone Recette, avant l'application de K5 ; (c) SKILLS prépare l'installation en recette des fonctions de lecture manquantes, à partir de ses sources existantes et sans nouvelle lecture de la production ; (d) CORE en fait un bloc de transport, SECURITY le relit, Kris l'autorise et l'applique ; (e) DEVOS refait le relevé et produit les scripts de profils.
6. **Autre voie, sans écriture** : pour les tests avec identité, `data` et le débrief restent simulés (fixture M2 v1.2) ou désactivés, selon la règle de D-085. Cette voie perd M6 et M8 sur les données de jeu. Le choix revient à Kris (O-5).
7. **`memoire` E1 n'existe qu'en recette** : `carnet_joueur`, `mnemo_v_tours` et `nils_orch_tours.fiche_id` sont absents de la production. Classement R : aucune gêne pour l'Alpha, mais une migration sera nécessaire avant toute production.
8. **Identité** : le corps de `_nils_fiche_active_compte` diffère entre recette et production, et `n8n_recette_fz` n'a le droit d'exécution qu'en recette. Le sceau fonctionne en recette, mais il n'est pas transposable à la production (R ; EC-08 mesuré).
9. **O-4 répondu** : les droits de `n8n_recette_eos` sont exactement I-01, I-02 et I-10 (A). Reste un point à constater (V-1) : la synthèse ne montre aucun droit de `n8n_recette_eos` sur `supervision.ia_tarifs`, que l'appelant de campagne lit avec ce credential. En cas d'échec, l'arrêt se fait à coût nul (`tarif_illisible`).
10. **Pour SECURITY** : en EOS Recette, `anon` et `authenticated` ont tous les privilèges sur `nils_orch_etat` (jeton de tour, bail), `proto_tours` et `proto_conseil_journal` (§5). Ce point est à instruire avant tout test `memoire` avec jeton.

---

## 1. Liste des B

| # | Objet (projet) | Lignes | Ce qui est bloqué | Ce qui ne l'est pas | Levée |
|---|---|---|---|---|---|
| **B-1** | `public.nils_analyse_carte(uuid, date)`, `analytics.analyse_carte_niveau1(uuid, date)` : production seule (FanZone) | 8 | `data.analyse_carte` avec identité ; profils K2-6 avec cartes (G01, G02, G03, G05, G06, G07, G08 : M6, M8 sur données de jeu) ; contrôle de fumée PROFILS §4.2 ; débrief en mode `reel` (E-0, TD-22, CONT-4) ; scénarios de niveau 3 d'ENG-05 | Campagnes sans identité (refus avant appel) ; v0.4.2 (débrief `desactive`) ; `eos`, `memoire` | Actions AC-1 à AC-6 (§6), ou voie simulée (O-5) |
| **B-2** | `proto_diagnostic`, `proto_dossier_epreuve`, `proto_dossier_joueur`, `proto_entonnoir_reperes`, `proto_lecture_contexte` : production seule (FanZone) | 16 | Débrief en mode `reel` (lecture et entonnoir, v0.4.3), **si** `BaAmCopT…` les appelle. Rattachement [H] par les noms (`debrief.dossier_epreuve` ↔ `proto_dossier_epreuve` ; entonnoir ↔ `proto_diagnostic`, `proto_entonnoir_reperes`, ENG-05 v1.1 §B1.1) | v0.4.2 ; tout test sans débrief `reel` | AC-1 (P-1 complété), puis même voie que B-1 ou K-6 (ENG-05) |

**Point à constater, hors liste B tant qu'il n'est pas établi (V-1)** :
- l'appelant de campagne lit `supervision.ia_tarifs` avec le credential « NILS EOS Recette - n8n » [V `construire_appelant_campagne.js` l. 23], donc avec le rôle `n8n_recette_eos` (D-088) ;
- la synthèse ne liste aucun droit de ce rôle sur `ia_tarifs`, alors qu'elle liste ses autres droits propres à la recette ;
- la table a en recette une RLS différente et une politique `ia_tarifs_lecture_maat` absente de la production ;
- un accès par appartenance de rôle (section 13, classée `hors_alpha`) est **[I]** ;
- si la lecture rend zéro ligne, la campagne s'arrête sur `tarif_illisible`, sans aucun appel payant [D `NOTE_APPELANT_CAMPAGNE.md` l. 28]. Le risque est donc un arrêt, pas une dépense. La première exécution réelle le révèle (AC-8).

---

## 2. Classement des écarts `nouveau` — EOS (184 lignes)

| # | Objet et écart | Lignes | Classe | Effet écrit |
|---|---|---|---|---|
| G-E1 | `public.carnet_joueur` : table, 11 colonnes, 5 contraintes, 1 index, droits de `mnemo_carnet_proprietaire`, `mnemo_ecriture`, `mnemo_lecture`, `nils_ordre_proprietaire`, `postgres` et `service_role` ; `UPDATE` de `nils_ordre_proprietaire` sur 4 colonnes ; 6 politiques `carnet_*` (mnemo, engagement) ; section 17. **Recette seule** | 47 | **R** | Prolonge EC-06 : le carnet lu par `memoire` (I-07, C-4 = oui) n'existe qu'en EOS Recette. Les tests `memoire` de l'Alpha ne valent que pour la recette. Une production NILS ENGINE avec `memoire` exige d'abord une migration (avenant, Kris). Aucun effet sur les tests en recette. Les droits d'écriture des rôles `mnemo_*` et `nils_ordre_*` ne sont pas utilisés par le conducteur, qui n'écrit rien (I-05) |
| G-E2 | `public.mnemo_v_tours` : relation, 8 colonnes, droits `mnemo_*`, `postgres`, `service_role` ; section 17. **Recette seule** | 28 | **A** | Objet Mnémo de recette, déjà cité par EC-13 (« 1 bis vide `mnemo_v_tours` »). Il ne figure pas parmi les objets lus par `carnet_lire_pour_tour` (v1 I-07) [H : corps non lu]. Aucun effet sur l'Alpha |
| G-E3 | `public.nils_orch_tours.fiche_id` : colonne en **recette seule** (et section 17) ; `SELECT` de `nils_ordre_proprietaire` et `nils_regles_proprietaire` ; politiques `nils_orch_tours_lecture_ordre` et `_lecture_regles` en recette seule | 6 | **R** | Aggrave EC-07 : il ne s'agit pas d'un format de `fiche_id` non mesuré en production, **la colonne y est absente**. `carnet_lire_pour_tour` exige un `fiche_id` canonique. Les tours de la production ne peuvent donc pas servir `memoire` E1 sans migration. Aucun effet en recette |
| G-E4 | `supervision.ia_tarifs` : RLS différente ; défauts de `cache_lecture` et `cache_ecriture` différents ; `cache_ecriture_12h` en recette seule ; politique `ia_tarifs_lecture_maat` en recette seule | 5 | **A**, sous V-1 | Les colonnes lues par l'appelant de campagne existent des deux côtés (C-2 = oui) ; il lit des colonnes nommées, sans `cache_ecriture_12h`. Les défauts ne jouent qu'à l'insertion. La ligne `gpt-6.2-sol` est présente (D-088). Reste V-1 (§1) : lecture effective par `n8n_recette_eos` sous RLS [I] |
| G-E5 | `public.proto_conseil_banc_md`, `public.proto_conseil_cas` : tables, colonnes, clé, index, droits. **Production seule** | 44 | **H** | Banc du conseil de jeu de production (famille EC-10, conseil complet hors Alpha). En recette, `eos` passe par `recette_fiches_lire` (I-10). Retenus par le seul préfixe `proto_` |
| G-E6 | `anon` et `authenticated` : tous les privilèges (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES`, `TRIGGER`, `MAINTAIN`) sur `public.nils_orch_etat`, `public.proto_tours` et `public.proto_conseil_journal`. **Recette seule** | 48 | **A** pour le fonctionnement ; **signalé à SECURITY** (§5) | Le conducteur n'utilise ni `anon` ni `authenticated` (EC-04). C'est l'état « S-1 suspendu en EOS Recette » de la v1 EC-04 [H] : la liste fermée de DEVOS bornait EC-04 à FanZone, d'où le classement `nouveau`. Risque pour l'intégrité des tests `memoire` (état de tour et jeton), voir §5 |
| G-E7 | `n8n_recette_eos` : `SELECT` sur `supervision.comptes_test` et sur `kg_reglage (id, conducteur_comptes)` ; politiques `comptes_test_lecture_n8n` et `kg_reglage_lecture_n8n`. **Recette seule** | 5 | **A** | Réponse à O-4 : ce sont exactement les lectures du nœud d'identité (I-01, I-02), en droits de colonnes minimaux, plus `recette_fiches_lire` (EC-10, connu). Rôle de recette, absent de la production par construction |
| G-E8 | Politique `public.kg_reglage.lab_lecture`. **Production seule** | 1 | **H** | Politique du laboratoire de production. Le conducteur de recette ne lit pas la production |

Total EOS : 47 + 28 + 6 + 5 + 44 + 48 + 5 + 1 = **184** [V : compté sur la synthèse, une ligne par privilège pour les sections 08 et 09].

## 3. Classement des écarts `nouveau` — FanZone (45 lignes)

| # | Objet et écart | Lignes | Classe | Effet écrit |
|---|---|---|---|---|
| G-F1 | `public.nils_analyse_carte(uuid, date)` et `analytics.analyse_carte_niveau1(uuid, date)` : fonctions et `EXECUTE` de `postgres` et `service_role`, section 17. **Production seule** | 8 | **B-1** | Voir §1. Si les nœuds de `1SHVmSS8…` appellent ces fonctions [H, d'après EX-1E §3 et L3B], `data.analyse_carte` rend une erreur de compétence en recette dès qu'une identité est fournie. Les capacités `data.dossier`, `.ou_je_perds` et `.repartition_scores` lisent des objets non inventoriés : leur présence en recette est **[I]**. Éclairage : le banc L3B du 24/11 portait sur l'enveloppe de banc et des « données réelles avec comptes de test » [D EX-1E §3, §6]. La mention « recette E1 » de `data` reste sans preuve (EX-1E E-3) |
| G-F2 | `proto_diagnostic`, `proto_dossier_epreuve`, `proto_dossier_joueur`, `proto_entonnoir_reperes`, `proto_lecture_contexte` : fonctions, `EXECUTE`, section 17 (`proto_diagnostic`). **Production seule** | 16 | **B-2** | Voir §1. Aucun effet en v0.4.2. Bloque le passage de la lecture et de l'entonnoir en `reel` (K-2, v0.4.3) si `BaAmCopT…` en dépend [H]. ENG-05 v1.1 §B1.1 cite `proto_diagnostic`, `proto_entonnoir_reperes` et `proto_ouvrir_contexte` comme composants du legacy de l'entonnoir [D] |
| G-F3 | `public.proto_ouvrir_contexte(…)` : présente des deux côtés, **corps différent** | 1 | **R** | Si le débrief de recette l'appelle, son comportement diffère de la production : non transposable. Le nom évoque une ouverture, donc peut-être une écriture (ENG-05 v1.1 §B1.2) : à inclure dans l'avis NB-3 de SECURITY [I] |
| G-F4 | `proto_enregistrer_lecture_contexte` (écriture, d'après le nom [H]), `proto_c4b_reponse` (usage [I]), `proto_ouvrir_contexte_sauv_20261124` (copie de sauvegarde) : fonctions et `EXECUTE`. **Production seule** | 9 | **H** | Écritures et copies du legacy, hors du périmètre en lecture seule de l'Alpha (I-05, NB-3). Si P-1 montre que `BaAmCopT…` appelle `proto_c4b_reponse`, celle-ci passe en B-2 |
| G-F5 | `public.nils_lecture_contexte` : `id` (défaut et identité) différent ; `lecture_membre_fk` en recette seule ; deux index en production seule | 4 | **R** | La table de contexte de lecture n'a pas la même structure : la recette porte une clé étrangère vers le membre, la production des index de lecture. Elle est utile seulement si le débrief `reel` la lit, ce qui est [I]. Elle est liée à l'option 56 de SKILLS (cascade), hors Alpha [D EX-1E §9] |
| G-F6 | `public._nils_fiche_active_compte(uuid)` : **corps différent** ; `EXECUTE` de `n8n_recette_fz` en **recette seule** | 2 | **R** (corps) ; **A** (droit) | EC-08 mesuré. Le sceau d'identité du conducteur fonctionne en recette : C-3 est à oui, et le rôle de connexion a le droit d'exécution. Les tests d'identité de l'Alpha ne sont pas transposables à la production sans comparaison des corps, que ENG-04 ne lit pas (empreinte seulement). À citer dans les rapports |
| G-F7 | `supervision.comptes_test` (FanZone) : RLS différente ; clé primaire et index en production seule | 3 | **A** [H] | Le conducteur lit `comptes_test` dans **EOS** Recette (I-01 [V WF l. 31]). L'usage de la table FanZone par les nœuds « Vérifier la fiche » de `data` et de `debrief` est **[I]** : AC-1 le dit. Si l'un d'eux la lit, l'objet passe en R |
| G-F8 | Rôles `n8n_recette_fz` et `skills_recette_fz` (section 17). **Recette seule** | 2 | **A** | Rôles de connexion de recette (D-088). Leur absence en production est voulue |

Total FanZone : 8 + 16 + 1 + 9 + 4 + 2 + 3 + 2 = **45** [V].

---

## 4. Écarts connus (134 lignes) : classement de la v1 confirmé ou révisé

| Référence | Lignes (EOS / FZ) | Classe v1 | Classe v2 | Motif |
|---|---|---|---|---|
| EC-05 table témoin | 32 / 16 | A | **A** | Inchangé. En EOS Recette, la table témoin est ouverte à `anon` et `authenticated` (déjà dit en v1) |
| EC-06 objets E1 nommés | 29 / 0 | R | **R** | Confirmé, et étendu par G-E1 et G-E3 |
| EC-10 `conseil_fiches` / `recette_fiches_lire` | 57 / 0 | R | **R** | Confirmé |
| EC-07 `nils_orch_tours` | — | R | **R, aggravé** | La colonne `fiche_id` est absente en production (G-E3) |
| EC-08 identité FanZone | — | R | **R, mesuré** | G-F6 |
| EC-11 base lue par `data` et `debrief` | — | R, levé (D-088) | **Levé pour l'isolation ; B-1 et B-2 pour le fonctionnement** | La recette est isolée, mais il lui manque les objets lus |
| EC-14 version du serveur | — | R | **R** | Les versions diffèrent dans les deux projets [D synthèse] |
| EC-04 droits `anon` et `authenticated` | 0 / 0 | A | **A** ; extension EOS (G-E6) signalée à SECURITY | Aucune ligne pertinente côté FanZone |

Total des lignes connues : EOS 32 + 29 + 57 = **118** ; FanZone **16**, toutes EC-05 [V, compté sur la synthèse].

**Proposition pour la liste fermée `ECARTS-CONNUS-v2`** (DEVOS, après qualification) : EC-04 étendu à EOS ; EC-06 étendu aux familles `carnet_*`, `mnemo_*` et `nils_ordre_*`, et à `nils_orch_tours.fiche_id` ; nouvelles entrées **EC-16** (G-F1), **EC-17** (G-F2 à G-F4), **EC-18** (G-F5), **EC-19** (G-E4) et **EC-20** (G-E5). Chaque entrée est bornée par projet et par sens.

---

## 5. Signalement à SECURITY : exposition `anon` / `authenticated` en EOS Recette

- **Fait** [D synthèse, l. 180-191] : en EOS Recette, `anon` et `authenticated` ont tous les privilèges sur trois tables. En EOS Production, aucun de ces droits n'existe :
  - `public.nils_orch_etat` : colonnes `session_id`, `membre_id`, `tour_en_cours`, `jeton_tour`, `bail_jusqua` (sous-ensemble accordé aux rôles E1, l. 206-210) ;
  - `public.proto_tours` ;
  - `public.proto_conseil_journal`.
- **Pourquoi c'est sensible** : `nils_orch_etat` porte le jeton et le bail exigés par `carnet_lire_pour_tour` (I-07). Si l'API publique d'EOS Recette expose ces tables, un porteur de la clé `anon` pourrait lire un jeton ou fausser l'état d'un tour pendant un test `memoire` :
  - `INSERT`, `UPDATE` et `DELETE` sont soumis à la RLS ;
  - `TRUNCATE` ne l'est pas.
- **[I]**, à instruire :
  - état de la RLS et des politiques sur ces trois tables (non listées comme différentes, donc identiques des deux côtés) ;
  - exposition de `public` par l'API de recette ;
  - présence de données réelles dans ces tables ;
  - lien avec « S-1 suspendu en EOS Recette » (EC-04, D-049).
- **Proposition d'ATHÉNA** : avant tout test `memoire` avec jeton (profils K2-6 avec `memoire`, M5), SECURITY dit si l'application de S-1 en EOS Recette, ou un retrait ciblé de ces droits, est une condition. Ce serait une écriture en recette, donc une décision de Kris. **Ouvert.**
- Point voisin, pour information : en EOS Recette, `nils_ordre_proprietaire` a `UPDATE` sur quatre colonnes de `carnet_joueur`, et les rôles `mnemo_*` ont des droits d'écriture (G-E1). Ces droits ne sont pas utilisés par le conducteur.

---

## 6. Actions proposées

Contraintes communes :
- aucune action en production, y compris aucune lecture de corps de fonction en production ;
- toute écriture en recette demande l'autorisation de Kris ;
- les agents ne se connectent pas (R6) ;
- la recette ne lit jamais la production : D-049 A6 et D-085 excluent toute voie qui ferait pointer `data` ou `debrief` vers la production.

| # | Action | Porteur | Préalable | Lève |
|---|---|---|---|---|
| AC-1 | Relevé sans exécution, par les noms seulement, des objets SQL appelés par les nœuds de `1SHVmSS8…` (`data`) et de `BaAmCopT…` (« Vérifier la fiche », « Lire le debrief »). À ajouter à P-1 (P1-12, P1-13), séance 2a, bloc D | **Kris** (relevé) ; ZEUS (ajout à la fiche) | aucun | [H] de B-1, B-2, G-F7 |
| AC-2 | Extraction, par les noms seulement, des relations et colonnes des schémas `resultats`, `analytics` et `fanzone` de FanZone Recette, et de leur pendant en production (lignes `hors_alpha` des CSV existants). Mandat ciblé de ZEUS, à faire **avant** l'application de K5, sinon par Kris | **DEVOS** | mandat de ZEUS ; ordre de K5 (D-089) | D-1 de PROFILS (tables de cartes) ; périmètre d'installation |
| AC-3 | Choix de la voie pour les tests avec identité : (i) installation en recette des objets de lecture manquants ; (ii) `data` et débrief simulés ou désactivés (D-085), avec profils réduits au carnet ; (iii) report | **Kris** | AC-1, AC-2 | B-1, B-2 (O-5) |
| AC-4 | Si (i) : script d'installation dans FanZone Recette des fonctions de lecture manquantes, et des tables de cartes si AC-2 les montre absentes. Les définitions viennent des sources existantes de SKILLS (dont l'export de définitions S-2 déposé par SECURITY le 28/11 [D EX-1E §2], dont le contenu est [I]), sans nouvelle lecture de la production. Données synthétiques seulement. `EXECUTE` limité à `n8n_recette_fz`, jamais à `anon` ni `authenticated`. SKILLS est en mode support (Kris, 26/11) : il faut un mandat de Kris | **SKILLS** (propriétaire de `data` et `debrief`) ; mandat de **Kris** | AC-3 = (i) | B-1 (et B-2 si AC-1 le confirme) |
| AC-5 | Bloc de transport de AC-4 (garde du marqueur de recette, essai annulé `v_test`, empreinte, retour arrière), sur le modèle de M1_01 et M2_01 | **CORE** | AC-4 | — |
| AC-6 | Relecture du script (droits, `SECURITY DEFINER`, absence d'écriture), puis application et contrôle de fumée : `nils_analyse_carte` rend une carte synthétique | **SECURITY** (relecture) ; **Kris** (autorisation, application) | AC-5 | B-1 |
| AC-7 | Nouveau relevé ENG-04 des deux recettes, puis comparaison (C-6) ; scripts de profils (PROFILS §6) mis à jour sur les tables réelles | **Kris** (relevé) ; **DEVOS** | AC-6 | contrôle de non-régression |
| AC-8 | V-1 : constater que la lecture de `supervision.ia_tarifs` par `n8n_recette_eos` rend la ligne `gpt-6.2-sol`. Par constat à la première exécution de l'appelant de campagne, ou par une requête en lecture seule de Kris avec ce rôle. En cas d'échec, l'ajout d'un droit ou d'une politique est une écriture en recette, donc une décision de Kris | **Kris** ; avis **SECURITY** en cas d'échec | aucun | V-1 |
| AC-9 | Instruction du §5 (S-1 en EOS Recette) | **SECURITY** ; décision de **Kris** | aucun | §5 |
| AC-10 | ENG-05 v1.2 : ajouter aux conditions du mode `reel` (v1.1 §4.2, §B8) « objets lus par `debrief` et `data.analyse_carte` présents en FanZone Recette (B-1, B-2) ». PROFILS v1.1 : remplacer le prérequis EC-11 par B-1 | **ATHÉNA** | AC-1 | cohérence des contrats |
| AC-11 | Liste `ECARTS-CONNUS-v2` (§4) dans le script, après la qualification d'ENG-04b | **DEVOS** ; qualification **QUALYS** | qualification d'ENG-04b | lisibilité des relevés suivants |

---

## 7. Choix ouverts (arbitrage de Kris)

| # | Choix | Proposition d'ATHÉNA | Statut |
|---|---|---|---|
| O-5 | Voie pour `data.analyse_carte` et le débrief avec identité en recette (AC-3) | (i), l'installation en recette, **si** AC-1 et AC-2 montrent un périmètre limité à des fonctions de lecture et à des tables de cartes synthétiques. Sinon (ii), et les profils K2-6 avec cartes attendent | **ouvert** |
| O-6 | Mandat ciblé de SKILLS, hors mode support, pour AC-4 | Oui, borné à AC-4 | **ouvert** |
| O-7 | Condition S-1 en EOS Recette avant les tests `memoire` avec jeton (§5) | Selon l'avis de SECURITY | **ouvert** |

---

## 8. Contradictions et dépendances signalées à ZEUS

- **PROFILS v1 §4.1, point 2** attendait du relevé ENG-04 la levée des [I] sur les tables de cartes. La synthèse ne les traite pas : elles sont `hors_alpha`, et le détail est hors dépôt. Il faut AC-2. Ce n'est pas un défaut d'implémentation de DEVOS : l'inventaire de la v1 ne citait pas ces tables.
- **D-088** (« condition EC-11 de K2-6 levée ») reste exact. Mais K2-6 avec cartes est désormais conditionné par B-1. Aucun contrat gelé n'est touché.
- **EX-1E** : la qualification « recette E1 » de `data` (registre §8) est encore plus fragile. Les fonctions qu'elle suppose ne sont pas en recette. À signaler à CORE (QE-C1), sans modifier le §8.
- Cette v2 repose sur une synthèse **non qualifiée**. Les classements sont à confirmer après le verdict de QUALYS.
- La synthèse, versée au dépôt, contient des noms d'objets de production (rapport ENG-04b §9). La confirmation au regard de O-1 et D-074 revient à ZEUS. Cette v2 ne reprend que des noms déjà présents dans cette synthèse.
