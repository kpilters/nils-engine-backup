# CAP-INV : fiches de raccordement Calendrier, Analystes de jeu, Mérite

- **Mission** : CAP-INV (D-395). ATHÉNA, mandat ZEUS. 04/12/2026, version 1. **Statut : proposé.** Aucun GO donné.
- **Sources : le dépôt seul.** `G:` n'a pas été lu (§0, point 5). Aucune exécution, aucun JSON de workflow ouvert, candidat `V04_2R_RC` non ouvert.
- **Notation** : [V] lu par moi ce jour dans un fichier du dépôt (prouve ce que le fichier dit, **pas** l'état en ligne) ; [D] déclaré par la source, à sa date ; [I] inconnu. Un choix marqué **OUVERT** attend un arbitrage.

## 0. Conclusion

1. **Rien à reconstruire.** Les trois ont des workflows existants [D]. Aucun ne se branche tel quel de bout en bout.
2. **Calendrier : premier à raccorder.** Enveloppe de banc existante, adaptation de deux nœuds ; manquent la recette (fonctions, données), le contrôle d'identité et la cible dans « Appels ».
3. **Analystes de jeu : le plus avancé.** `data` et `debrief` ont une cible dans « Appels » [D SECURITY 03/12]. Leur contenu actuel n'a pas été relu ; les objets de cartes manquent en recette (annexe).
4. **Mérite : le plus loin.** Interprétation hors enveloppe (LEG-0014, P0), écriture dans la fonction, blocage SECURITY. Ne doit pas retenir l'Alpha.
5. **Lecture de `G:` non faite.** SEC-RAC-S1 §5.2 et D-396 exigent le comptage A3 avant lecture ; il n'a pas été fait pour cette mission. Les faits qui en dépendent sont [I] et listés au §6.

## 1. Fiche Calendrier (code `calendrier`)

Capacités au §8 : `calendrier.prochaines_epreuves`, `.epreuve`, `.rechercher` ; disponible (banc), intégration « lot 1 SKILLS », non qualifiée [V contrat R4/AIG v2 §8].

| Workflow ou service (identifiant) | Environnement, état | Source, date | Statut |
|---|---|---|---|
| NILS — Compétence Calendrier v0.1 (banc) `RvwcQD6bSA8aaGms` | n8n, banc, inactif ; branché sur la production et sur Anthropic : **ne pas appeler** | catalogue LEGACY (date non indiquée) ; plan SKILLS lot 1, 28/11, via `SRC_Q-Q1`, `ATLAS-E01` | [D] |
| NILS — Banc T1 Calendrier `N4Lp8WaGiwurqiAc` (22 cas) ; Constructeur T1 `7nvXEuZZoLOEOohA` | n8n, bancs ; T1 contient des identifiants réels et des extraits de production | idem | [D] |
| Chaîne de production : Agent v1.9.79 (5 nœuds, Haiku puis RPC), relance dans l'orchestrateur v2.9.56 | production, référence de non-régression | baseline LEGACY 23/11 ; architecture 25/11 | [D] |
| Fonction `nils_calendrier(jsonb)` ; `compagnon.lieu_resoudre` | base sportive de production ; absente de FanZone Recette | export S-2 28/11 ; `U1_RELEVE_RESULTATS` l. 88-91 (origine à confirmer, ARBITRAGES_KRIS_02 B2) | [D] |
| Conducteur candidat : choisit `.prochaines_epreuves` et `.rechercher`, transmet `historique_calendrier` (6 échanges), règle `calendrier.absence_publiee` | candidat hors ligne | `ATLAS-E04\ETUDE.md` §2-3, 04/12 (non revérifié) | [D] |
| « Appels » : aucune cible (`null`) | recette | `SEC-APPELS_constat` §2, 03/12 | [D] |

- **Point d'entrée** : conducteur, puis « Appels », puis enveloppe (CC-1).
- **Entrées** : CC-1 ; message et `historique_calendrier` pour la lecture des filtres (lieu, formule, période), position facultative [D plan lot 1 via `SRC_Q-Q1` §4.4]. Liste exacte des paramètres : [I].
- **Sorties** : CC-2 avec `texte_valide` (gabarit validé), `limites`, `conclusions_interdites`, pagination « suivantes » [V contrat §8 pour `texte_valide` ; D pour le reste].
- **Identité du joueur** : membre passé en **paramètre libre** à `nils_calendrier`, appel de service [D]. Exigence : contrôle avant l'appel, six points de SEC-RAC-S1 §3 [V]. Droits : appelable par `service_role` seul en production [D U1] ; SEC-RAC-S1 les tient pour inconnus (écart à instruire par SECURITY).
- **Dépendances** : export S-2 (29 fonctions, 28 relations, Calendrier et Recherche) sur `G:` [D] ; tables et vues de calendrier ; tâches planifiées du W3 pour la fraîcheur (hypothèse ATLAS) [I].

| Réutilisable **tel quel** | Adaptation minimale | Manque |
|---|---|---|
| Codes de capacités, CC-1/CC-2 ; consignes de lecture des filtres, schéma, recoupement déterministe, gabarit, mise en forme [D] ; choix par le conducteur [D] ; T1 (22 cas) à rejouer sur copie, après classement (SEC-RAC-S1 §5.2.4) | **A-1** : nœud modèle, Anthropic vers OpenAI de recette (« 1 nœud HTTP + 3 lignes ») ; **A-2** : `trace.modele` (2 lignes) ; **A-3** : lecture REST de production vers Postgres de recette ; **A-4** : contrôle d'identité avant appel, sans valeur par défaut partagée ; **A-5** : `restitution_autorisee` explicite et sort de `texte_valide` (SEC-RAC-S1 §2.4) | Source de l'enveloppe hors dépôt ; fonctions, relations, rôle et données synthétiques en recette ; cible dans « Appels » (**bloquée** maintenant, G6) ; preuve que « et dans le 92 ? » choisit le Calendrier [I] ; fraîcheur des données |

Fournisseur de lecture des filtres (OpenAI de recette dans la compétence) : recommandé par SKILLS et ATLAS, **OUVERT** (Kris).

## 2. Fiche Analystes de jeu

### 2.1 Périmètre proposé (K4-2, **OUVERT**, Kris)

Le terme n'est défini dans aucune source lue [D `ATLAS-E04` §3.3 ; V `docs\` : 0 occurrence]. Aucun code nouveau n'est proposé.

| Ensemble | Code §8 | Proposition |
|---|---|---|
| `data.dossier`, `.ou_je_perds`, `.repartition_scores`, `data.analyse_carte` | `data` | **dans le raccordement** |
| `debrief.entonnoir`, `debrief.dossier_epreuve`, lecture seule | `debrief` | conservé, ne conditionne pas l'Alpha ; écritures exclues |
| Analyse du chat actuel (Edge `chat-analyse`, surtout des boutons) | aucun | laissée sur le chat actuel |
| Conseil de jeu par secteur (sous-workflow de production) | `conseil` | **hors périmètre**, sauf si Kris entend par « analystes » les analystes par secteur : plan à revoir |
| `data.lecture_index` | absent du §8 (K14) | hors périmètre tant que CORE n'a pas tranché |

### 2.2 Existant

| Workflow ou service (identifiant) | Environnement, état | Source, date | Statut |
|---|---|---|---|
| NILS — Compétence DATA v0.1 (banc) `wRuzDjpfpylqZNIz` | banc sur données réelles avec comptes de test ; porte le contrat M2 | contrat M2 24/11 [V] ; rapport L3B 24/11 via EX-1E | [D] |
| NILS — Compétence DATA v0.1 (RECETTE) `1SHVmSS8rM9r1AfZ` | **cible de `data` dans « Appels »** ; deux nœuds en lecture seule sur FanZone Recette | D-088 30/11 (Kris) ; SECURITY 03/12 : contenu **non lu** | [D] |
| Banc T2 DATA `ebQ1Xy14KXdWLs6d` | banc, inactif | catalogue LEGACY | [D] |
| NILS — Compétence Débrief v0.1 (banc) `h4pBQovD4tcNz3jc` | banc ; lecture seule, écritures refusées | SKILLS 25-26/11 via EX-1E, OPTA-SRC | [D] |
| Copie de recette Débrief `BaAmCopTnRFMWLun` | **cible de `debrief`** ; mêmes constats que `1SHVmSS8…` | D-088 ; SECURITY 03/12 : **non lu** | [D] |
| `public.nils_analyse_carte` puis `analytics.analyse_carte_niveau1` | production ; **absentes de la recette** | `TABLES_CARTES_FANZONE_v1` 30/11 [V résumé] ; OPTA-SRC 30/11 | [D] |
| Edge `chat-analyse` v235 | production ; source jamais lue | LEGACY 28/11 via EX-1H | [D] ; contenu [I] |
| Famille « Analyse de cartes de score » : 3 workflows inactifs, « historique de référence », P1 | n8n | inventaire LEGACY via EX-1H §5 | [D] ; noms et identifiants [I] |

- **Point d'entrée** : conducteur, « Appels », enveloppe `data` ou `debrief` (CC-1). Choix des quatre `data.*` câblé dans le conducteur ; débrief en lecture [D `ATLAS-E04`].
- **Entrées** : CC-1 ; `data` : saisons, dates, portée, index selon la capacité [V CC-1] ; `data.analyse_carte` : `date` facultative [V M2 §1]. Débrief : paramètres exacts [I].
- **Sorties** : CC-2 ; analyse de carte : `nils.m2.carte` 1.0.0, liste fermée `chiffres_citables`, interdits §7 ; 0 modèle, 0 écriture [V M2].
- **Identité** : analyse de carte, identifiant relu en base depuis `session_id`, refus si forgé [V M2 §1]. Autres voies : l'architecture du 25/11 dit que les fonctions `chat_*` identifient par le **jeton du joueur** [V document] ; ce que fait la copie de recette est [I]. Restitution de tiers par `data` et Débrief : non auditée [D SECURITY 29/11].
- **Dépendances** : objets de cartes et fermeture (dont type `analytics.acn_tj`) ; table de repères `analytics.repere_carte_palier`, version `v1_2026-11-24` à alimenter en synthétique [D OPTA-SRC] ; Débrief : `proto_entonnoir_reperes`, `proto_dossier_epreuve` [D].

| Réutilisable **tel quel** | Adaptation minimale | Manque |
|---|---|---|
| Contrat M2 ; CC-1/CC-2 ; choix par le conducteur ; cibles `data` et `debrief` d'« Appels » ; fonctions de calcul à copier sans réécriture | **B-1** : installer en recette les objets de cartes copiés (script DEVOS, revues, séance de Kris) avec cartes et repères synthétiques ; **B-2** : rattacher `data.analyse_carte` à la copie de recette, **seulement si** la lecture montre qu'elle ne la porte pas | Définitions (annexe) ; lien entre copies de recette et originaux (EX-1E AL-E3) ; preuve de « recette E1 » [I] ; capacité M2 présente dans `1SHVmSS8…` [I] ; parité avec `chat-analyse` [I] ; état actuel des copies |

## 3. Fiche Mérite (code `merite`)

§8 : « Mérite, `merite.fiche_detaillee` » ; disponible (bancs), non intégrée, non qualifiée [V].

| Workflow ou service (identifiant) | Environnement, état | Source, date | Statut |
|---|---|---|---|
| NILS — Compétence Mérite v0.1 (banc, greffée) `fWz91XXZS0W4rt09`, capacité `merite.interroger` | banc ; **écrit en production** (journal toujours, contexte) ; **BLOQUÉ** | lot G v2 25/11 ; avis 29/11 | [D] |
| NILS — Compétence Mérite fiche détaillée v0.1 (banc) `kZQ1Qde4850tASFL` | banc ; lecture ; R1 qualifiée 26/11 ; restreinte au banc | SKILLS 26/11 | [D] |
| Greffe G v2 Format mérite `6qGI9hb2wvTfa45k` | banc ; recopie du gabarit de production | lot G v2 25/11 | [D] |
| Bancs : G Compétences `eVwAdsnr8Oh22iRU` ; Mérite compréhension v1.3 `wMDq3mYIcrxv8t8g` | bancs ; G a des effets persistants | catalogue LEGACY ; G5 25/11 | [D] |
| Chaîne de production : orchestrateur v2.9.56, 9 nœuds (interprète Haiku `remplir_fiche_merite`, RPC, attente de fiche, Format) | production | fiche LEGACY 01 via `SRC_Q-D1` §7 ; architecture 25/11 | [D] |
| `public.nils_merite` (34 Ko, corps non lu) ; service des fiches (VPS) ; `chat_points_merite`, `chat_classements` | production ; tâches W3 « NILS_Merite » ×2 | G5 25/11 ; architecture 25/11 | [D] |
| « Appels » : aucune cible ; conducteur : aucun `merite.*` choisi | recette ; candidat | SECURITY 03/12 ; `ATLAS-E04` 04/12 | [D] |

- **Point d'entrée** : aujourd'hui l'orchestrateur de production. Dans NILS ENGINE : **absent**.
- **Entrées** (`merite.interroger`) : `fiche` déjà remplie et `question` [D lot G v2]. État conversationnel proposé par SKILLS : intention, sujet, liste, sexe, catégorie, zone, ligue, période, nombre, précision en attente ; 30 min ou 10 tours [D `SRC_Q-D1` §2]. Fiche détaillée : paramètres [I].
- **Sorties** : `ok`, `partiel` (précision), `vide`/`nc`, `refus`, `indisponible` ; 0 modèle ; gabarits et tableaux validés [D].
- **Identité** : contrôle `auth.uid()` dans la fonction, mais recherche d'un joueur par nom **sans filtre d'anonymat** [D G5 25/11, rapport 28/11].
- **Dépendances** : export étendu de `nils_merite` (production, GO distinct) ; script 61 v0.3 et Recherche pour tout tiers ; `calendrier.prochaines_epreuves` pour « où marquer des points » (architecture, 25/11).

| Réutilisable **tel quel** | Adaptation minimale | Manque |
|---|---|---|
| Calculs et chiffres de `nils_merite` (LEG-0015) ; gabarits et greffe Format ; capacités et statuts CC-2 ; fiche détaillée **au banc seulement** | **C-1** : copie de recette de la fonction **sans écriture**, membre dérivé côté serveur, sans résolveur de noms (SEC-RAC-S1 §4) ; **C-2** : reprendre l'interprétation (LEG-0014) ; **C-3** : choix de la compétence dans le conducteur ; « tiers ou classement nominatif » : refus sans appel | Corps et export ; avis SECURITY favorable ; données synthétiques ; sources des enveloppes ; fraîcheur des avis du 28-29/11 |

**OUVERT** : périmètre « soi seul » d'abord (Kris, recommandé) ; qui remplit la fiche (porter l'interprète existant avec un fournisseur de recette, ou le conducteur) : à instruire dans RAC-A1 puis CORE. Porter l'existant est ma préférence : l'acquis est P0.

## 4. Acquis LEG

| Acquis | Compétence | Où il vit | Sort proposé |
|---|---|---|---|
| LEG-0005 relance courte (P1) | Calendrier | orchestrateur | **à porter** ; en partie fait (`historique_calendrier`) ; vérifier le choix sans mot-clé |
| LEG-0006 aide à l'import d'une compétition de club (P2) | Calendrier | orchestrateur, texte fixe | porter ou abandonner : **OUVERT** (Kris) |
| LEG-0029 Haiku puis RPC (P1) | Calendrier | agent | porté par l'enveloppe ; dérive du fournisseur à mesurer |
| LEG-0014 interprétation Mérite (P0) | Mérite | orchestrateur | **à porter**, non porté |
| LEG-0015 chiffres toujours issus de la base (P0) | Mérite | RPC | porté ; à vérifier dans la rédaction |
| LEG-0010 menu de secteurs (P1) | Analystes | Edge du chat | **OUVERT** (CORE) |
| LEG-0027 diagnostic de partie (P1) | Analystes | agent et RPC | lecture de l'entonnoir portée ; diagnostic écrivant hors périmètre |
| LEG-0028 cause d'un trou (P1) | Analystes | écriture | hors périmètre |
| Candidats ATLAS B (attente de la fiche VPS) et C (`chat-analyse`), non inscrits au registre | Mérite, Analystes | orchestrateur, Edge | B : fiche absente rendue `partiel` ; C : laissé au chat actuel |

Source : `ATLAS-E01\ETUDE.md` §4 et §9 [D 29/11]. Registre LEGACY : validation par Kris encore ouverte [D].

## 5. Table de raccordement

| | Calendrier | Analystes de jeu | Mérite |
|---|---|---|---|
| Enveloppe de départ | `RvwcQD6b…` (à copier) | `1SHVmSS8…` (`data`), `BaAmCopT…` (`debrief`) | `fWz91XXZ…`, `kZQ1Qde4…` |
| Choisie par le conducteur | oui, deux capacités | oui | non |
| Cible dans « Appels » | non | oui | non |
| Données de recette | à créer | partielles ; cartes absentes | à créer, après export |
| Tel quel | gabarit, recoupement, consignes, CC | M2, CC, cibles, calculs copiés | calculs, gabarits, Format |
| Adaptation minimale | A-1 à A-5 | B-1, B-2 | C-1 à C-3 |
| Acquis à porter | LEG-0005 ; LEG-0006 ouvert | LEG-0010 ouvert | LEG-0014 |
| Blocage | « Appels » (G6) ; recette sous GO | définitions de cartes ; D-376 pour toute conversation | SECURITY (G11, G14) ; export |
| Possible maintenant, local | contrat, adaptation sur pièces une fois la source obtenue | envoi à CORE ; parcours synthétiques d'après M2 | contrat « soi seul », retours inventés |
| GO nécessaire ensuite | GO-RAC-G puis GO-RAC-R | GO de recette | export, puis GO de recette |
| Rang proposé | 1 | 2 (graphe de données dès que les copies sont relues) | 3, hors Alpha initiale |

Contraintes communes : en ligne, D-376 bloque toute conversation par un conducteur admis, et le futur candidat demandera un avis neuf en plus de la levée de B-e [V SEC-RAC-S1 §0]. Le banc hors ligne RAC-D1 n'est pas construit (D-394) : **aucune preuve de bout en bout n'existe à ce jour**. Compétence absente : « indisponible », sans invention.

## 6. Manques, écarts et questions

### 6.1 Faits restés [I] et lecture qui les lèverait (après A3 et liste arrêtée par ZEUS)

| Fait | Fichier nommé (`L` = NILS LEGACY ; `S` = NILS SHARED) |
|---|---|
| Noms, identifiants et dates des 3 workflows « Analyse de cartes de score » ; états et dates des enveloppes | `L\01_INVENTAIRE\LEGACY_INVENTAIRE_WORKFLOWS_ET_VERSIONS_v1.md` |
| Acquis LEG de l'analyse non cités ci-dessus | `L\08_REFERENTIEL_ACQUIS\LEGACY_REGISTRE_PATRIMOINE_FONCTIONNEL_v1.md` |
| Entrées et sorties détaillées, côté production | `L\03_REVERSE_ENGINEERING\`, fiches 01 et 02 |
| Sources des enveloppes, paramètres exacts, bancs | `S\05_SKILLS\` : **GO-RAC-G**, conditions SEC-RAC-S1 §5 |

La première ligne suffit à clore le périmètre « Analystes de jeu » ; elle ne retient pas le reste.

### 6.2 Questions à Kris

1. **K4-2** : le périmètre du §2.1 convient-il ? Entendez-vous aussi les analystes par secteur ou le conseil de jeu ?
2. Les trois compétences peuvent-elles rejoindre l'Alpha une à une, aucune ne la retenant ?
3. Mérite : « votre propre situation » seulement, pour commencer ?
4. LEG-0006 : porter ou abandonner ?
5. Envoyez-vous à CORE la demande de l'annexe ?
6. GO-RAC-G (K4-4), avec le comptage A3 ; autorisez-vous les fichiers `L` du §6.1 sous les mêmes conditions ?

### 6.3 Questions à CORE (transmises par Kris)

1. `1SHVmSS8…` et `BaAmCopT…` : de quels originaux, quelle version, quelle base ? `data.analyse_carte` y est-elle ?
2. Quel document prouve « recette E1 » pour `data` ?
3. Qui remplit la fiche Mérite, avec quel schéma (Q-C1, LEG-0014) ?
4. LEG-0010 : rapatrié, documenté ou abandonné ?
5. K14 (`data.lecture_index`, CC-1 contre §8) : état ?

### 6.4 Signalements à ZEUS

- **SECURITY** : `U1_RELEVE_RESULTATS.md` déclare les droits de `nils_calendrier` en production, que SEC-RAC-S1 §3 tient pour inconnus. Origine à confirmer avant de s'y appuyer.
- **Incohérence documentaire** : identifiants des enveloppes du §8 différents des cibles d'« Appels » (EX-1E AL-E3). Le §8 gelé n'est pas touché.
- **Contenu sensible dans le dépôt** : `contrats\ARCHITECTURE_MODULAIRE_NILS_v1_1_copie_2026-11-25.md` porte une référence de projet de production (l. 36), un port de service interne (l. 91) et un identifiant de compte tronqué (l. 105). Affichés par mes lectures, non reproduits.

---

## Annexe (RAC-K1) : demande à CORE, prête à envoyer

Reprise de `preparation\ENG-04\PROMPT_CORE_DEFINITIONS_CARTES_v1.md` (30/11). Ajouts de cette version 2 : `ref_ordre_trous_club_manuel` ; deux fonctions présentes en recette, pour comparaison ; tables à alimenter ; cas d'un dépôt déjà fait. Envoi et réception antérieurs de la v1 : [I] (backlog : « en attente »). Kris copie le bloc tel quel.

```
CORE,

Kris te demande une extraction ciblée de définitions SQL, sans aucune donnée, pour permettre à NILS FACTORY d'installer en RECETTE FanZone les objets de cartes et de débrief qui n'y existent pas (installation faite plus tard par Kris lui-même, après revue de sécurité et de qualité). Aucune action en production, aucune écriture sur une base.
Si tu as déjà déposé ce lot à la suite d'une demande du 30/11, ne le refais pas : donne les empreintes et complète seulement ce qui manque.

1. SOURCE
Utilise d'abord ton extraction du 25/11/2026 du catalogue de FanZone production (rapport INFRA_RECETTE_PHASE1_FanZone : 01_tables.sql, objs.json, 02b_colonnes_generees.sql). Ne relis pas la production. Un objet absent de ces fichiers est listé comme manquant.

2. OBJETS DEMANDÉS (avec leur fermeture de dépendances : fonctions, vues, types, tables, séquences, colonnes générées)
Tables et vues : resultats.cartes ; resultats.parcours ; resultats.statuts_carte ; public.ref_parcours_trous ; public.ref_ordre_trous ; public.ref_ordre_trous_club_manuel ; analytics.parcours_analytics ; analytics.cg_trou (toutes colonnes) ; analytics.repere_carte_palier ; vue analytics.cg_trou_joues.
Fonctions : public.nils_analyse_carte(uuid, date) ; analytics.analyse_carte_niveau1(uuid, date) ; analytics.calcul_carte(uuid, text, integer) ; analytics.carte_valeurs(uuid, text, text) ; analytics._sg et analytics._fr (toutes signatures) ; public.proto_entonnoir_reperes et public.proto_dossier_epreuve (toutes signatures).
Facultatives, si elles existent : public.proto_dossier_joueur, public.proto_diagnostic, public.proto_lecture_contexte.
Pour comparaison avec la recette : analytics.carte_du_jour(uuid, date), analytics.habitudes_joueur(uuid, date).
Types : analytics.acn_tj (absent de ton extraction du 25/11 d'après le rapport de chargement) et tout autre type d'analytics ou de resultats utilisé.
Tables : colonnes, types, non nul, défauts, clés, contraintes, index ; RLS et droits en annexe séparée. Fonctions : signature, retour, langage, volatilité, SECURITY DEFINER ou non, search_path, corps complet.

3. RÈGLES
Aucune donnée de table, aucun exemple de ligne. Aucun secret, mot de passe, clé, jeton ni chaîne de connexion. Masque par <MASQUE:type> toute référence de projet, tout hôte, toute URL interne, tout identifiant de compte ou de joueur, et tout littéral ressemblant à une donnée personnelle ; liste les masquages (objet, ligne, type) sans la valeur. N'invente rien.

4. LIVRABLE
Dossier C:\NILS\depot_cartes\core\ (hors de tout dépôt Git, hors de C:\NILS\restreint) :
- 00_LISEZMOI.md : source (fichiers, date, requêtes d'extraction d'alors), objets fournis, MANQUANTS avec raison, masquages, ordre de création conseillé, et la liste des tables qui doivent contenir des lignes pour que public.nils_analyse_carte réponde, avec les colonnes qui sélectionnent la version (sans aucune valeur de ligne) ;
- 01_tables_cartes.sql ; 02_fonctions_vues_cartes.sql ; 03_types_cartes.sql ; 04_annexe_rls_droits.sql ;
- SHA256_DEFINITIONS_CARTES.txt.
UTF-8 sans BOM.

5. NE PAS FAIRE
Rien exécuter sur une base, rien installer, rien copier ailleurs, pas de script d'installation.

Réponds à Kris en 10 lignes : objets fournis, manquants (dont analytics.acn_tj), masquages, empreintes.
```

Suite (non transmise) : confirmation du dépôt par Kris ; revue SECURITY avant toute lecture par DEVOS ; manquants par export ciblé (nouvelle lecture de production : **OUVERT**, Kris) ; script de recette relu par SECURITY et QUALYS, présenté à Kris (D-103). Critères de réception : `ENG-04\SOURCES_OPTION_A_v1.md` §4.
