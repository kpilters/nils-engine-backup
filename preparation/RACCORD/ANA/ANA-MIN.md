# ANA-MIN : chemin minimal pour les analystes de jeu et le Calendrier, avec des données synthétiques

v1, 04/12/2026, ATHÉNA, mandat ZEUS (demande D-434, suite D-438 à D-440). **Statut : proposé.** Rédaction seule : aucune exécution, aucune base consultée, aucun script SQL, aucun GO.

Marques : [V] lu au dépôt ou au lot ce jour, non exécuté ; [D x] déclaré par la source x ; [H] hypothèse ; [I] inconnu. Sources : lot `core\` (`02` dans les seules plages de SEC-ANA-S0 ; `00`, `01`, `05` à `08` ; `calendrier\00`, `01` en partie, `02`, `05`, recherches sur `03`), avis SEC-ANA-S0 et S1, D-088, D-434 à D-440, contrat M2, `RAC-A1`, `RAC-A1c`, `L1\`, `CAP-INV`, `ENG-04`, `K2\PROFILS_TEST_RECETTE_v1`. « CORE » : `07` pour les cartes, `calendrier\00` et `05` pour le Calendrier.

## 0. Décision proposée

1. **Analyse de carte d'abord, dans FanZone Recette, voie « club seule »** : 3 schémas, 2 types, **6 fonctions de CORE sans réécriture**, 1 vue vide de remplacement, **5 tables à créer**, **15 colonnes à ajouter** à des tables existantes, aucune extension.
2. **EOS Recette n'est pas la bonne cible.** Elle n'a rien à réutiliser, et `data` lit FanZone Recette [D D-088]. La demande nomme EOS : **arbitrage du Product Owner (A-1)**.
3. **Calendrier en seconde tranche** : il n'a pas de réduction utile (21 fonctions, 4 vues, 9 tables à créer) et son raccordement au conducteur dépend d'une version d'« Appels ».
4. **FanZone Recette n'a pas été comparée par nous : [I].** Tout ce qui suit sur son contenu vient de CORE (relevé du 04/12) ou d'ENG-04 (plus ancien). Aucune installation avant cette comparaison.

### 0.1 Comparaison avec EOS Recette

| Constat | Statut |
|---|---|
| Schémas `analytics`, `resultats`, `club` absents ; 31 relations et 20 fonctions visées absentes | [D POSÉIDON, D-439], constat partiel, mission interrompue sur refus |
| Aucun objet du périmètre ; pas d'extension `unaccent` | [D CORE] |
| Fonction d'identité, tables de comptes et de liaisons dans EOS | [I] |
| Objets du Calendrier dans EOS | non comparés par nous (SEC-ANA-S1 B3) ; absents [D CORE] |

## 1. Analyse de carte : plus petit ensemble (cible FanZone Recette)

### 1.1 À installer

| Nature | Objets | Source |
|---|---|---|
| Schémas | `analytics`, `club`, `resultats` : présents [D CORE], rien à créer | |
| Extension | **aucune** dans cette voie | |
| Types (2) | `analytics.acn_tj`, `analytics.acn_th` | `05` |
| Fonctions (6) | `public.nils_analyse_carte(uuid,date)`, `analytics.analyse_carte_niveau1(uuid,date)`, `analytics.habitudes_joueur(uuid,date,text)`, `analytics._sg`, `analytics._fr`, `club.decoder_carte(text)` | `02`, plages autorisées [V] |
| Vue (1, **neuve**) | `analytics.v_tour_repere` **vide** : colonnes `trn_id`, `tour_num`, `sexe_serie`, `repere`, `origine`, aucune ligne | à écrire par DEVOS ; **ce n'est pas la définition de CORE** (A-2) |
| Tables à créer et **à remplir** (2) | `analytics.repere_carte_palier`, `club.epreuves` | `01` |
| Tables à créer et **laisser vides** (3) | `analytics.tours_valides`, `analytics.tour_differentiel`, `public.ref_slope_ffgolf` | `01` |
| Colonnes à ajouter à `club.analyse_tour` (13) | `date_epreuve`, `par_carte`, `index_jour`, `repere`, `sss`, `slope`, `coups_recus`, `score_brut`, `score_ajuste`, `index_joue`, `index_joue_statut`, `ordre_source`, `coups_stats` | [V code] contre liste CORE |
| Autres colonnes (2) | `club.cartes.score_brut`, `club.parcours.nb_trous` | idem |
| Table existante inchangée | `resultats.epreuves` (seuls `trn_id`, `date_debut` sont lus) ; reste vide pour nos données | [V code] ; présence des colonnes [D CORE, par déduction] |

La vue vide rend le chemin fédéral inatteignable sans toucher au code. Elle évite : `v_parcours_ordre`, `resultats.immutable_unaccent`, `resultats.lieu_norm`, `unaccent`, `public.ref_ordre_trous`, `resultats.cartes`, `parcours`, `correspondance_serie`, `regle_repere`, `repere_exception`, et toute modification de `resultats.joueurs` (table d'identité) et `resultats.resultats`. Les relations lues par les fonctions doivent toutes exister, même vides.

**Variante complète** (périmètre CORE, si la vue vide est refusée) : 8 fonctions, 2 vues réelles, 17 tables dont 11 à créer, colonnes à compléter aussi sur `resultats.epreuves`, `joueurs`, `resultats` ; `unaccent`.

**Simplifications** : colonnes ajoutées **sans** `NOT NULL` ; sur les tables créées, clés primaires et contraintes de colonne seulement ; **aucune** clé étrangère, aucun déclencheur, aucun index secondaire, aucune colonne générée ajoutée ; `04_annexe` (politiques) non repris. `club.parcours.pars` en `integer[]` en recette [D CORE] : alignement non requis à la lecture du code [H], à éprouver.

**Hors lot minimal** : tout le reste de la fermeture annoncée (57 tables et 86 fonctions dépendantes), dont `calcul_carte`, `carte_du_jour`, `carte_valeurs`, `cg_trou*`, `parcours_analytics`, `proto_*`, les trois fonctions réseau.

### 1.2 Collision à trancher (A-3)

Le bouchon `analytics.habitudes_joueur(uuid,date)` de FanZone Recette rend l'appel ambigu avec la version à trois arguments [D CORE, éprouvé par CORE hors ligne]. Proposition : le supprimer. Préalables : définition sauvegardée pour le retour arrière ; recherche d'appelants dans les corps de fonctions et les workflows de recette (« aucun objet n'en dépend » [D CORE] ne couvre pas, à mon sens, un appel écrit dans un corps PL/pgSQL [H]). Différence de comportement : le bouchon rend `'{}'`, la version de CORE rend `NULL` sous 6 parties [V].

### 1.3 Données synthétiques minimales

Aucune valeur de production, aucun repère réel. Un parcours et un club fictifs. Convention d'identifiants de `K2-6` (R-1 à R-10, proposition non gelée) réutilisée, pas de second jeu concurrent.

| Donnée | Contenu minimal |
|---|---|
| `repere_carte_palier` | une `version` marquée synthétique, `categorie='ALL'`, `nb_trous=18`, au moins 3 paliers contigus autour de l'index du joueur A (celui du joueur, un dessous, un dessus) ; renseigner `centre`, `ecart_par3/4/5`, `birdies_moy`, `pars_moy`, `bogeys_moy`, `doubles_moy`, `gros_trous_moy` et les colonnes obligatoires |
| Joueur A (nominal) | 7 cartes de 18 trous à des dates distinctes (6 d'historique, 1 cible) ; chacune : `club.epreuves` (`date_epreuve`), `club.cartes` (36 caractères, `conservee` vrai, sans trou relevé), `club.parcours` (`pars`, `nb_trous=18`), `club.analyse_tour` |
| Valeurs de `analyse_tour` | dates entre le 03/10/2026 et la veille de l'essai ; `index_joue_statut='fiable'`, `ordre_source='officiel'` ; scores, index et coups cohérents trou par trou |
| Joueur B | 2 cartes : fiabilité `faible`, donc `partiel` attendu ; une date sans carte : `vide` ; sert aussi à l'isolation A contre B |
| Facultatif | 6 cartes de plus pour A (fiabilité `forte` possible) ; une carte de 9 trous (`missing_9_holes_reference`) |

Les « niveaux » restitués se rapportent à des repères inventés : ils prouvent le fonctionnement, pas la justesse sportive.

### 1.4 Identité : `_nils_fiche_active_compte`

- La fonction n'est **pas dans le lot** [V : absente de `01` ; non citée au périmètre CORE]. Dans FanZone Recette elle **existe**, son corps **diffère** de la production, et `n8n_recette_fz` peut l'exécuter [D ENG-04b, antérieur au 04/12].
- **Ne pas l'installer, ne pas la remplacer.** À reconfirmer par la comparaison : présence, signature `(uuid)`, droit d'exécution, empreinte.
- Il faut, pour A et B : compte (créé à la console par le Product Owner), `public.profiles`, `public.fanzone_user_linked_players` (`relation='self'`, vérification confirmée), `resultats.joueurs` (licence fictive, nom `SYNTH-*`). Le `joueur_id` des cartes est celui que la fonction rend. Colonnes obligatoires de ces tables en recette : [I].
- Contrôle de fumée : la fonction rend le bon joueur avec `est_moi` vrai ; B n'obtient jamais les cartes de A.
- **Dans EOS Recette** il faudrait aussi cette fonction et toute sa chaîne de comptes, non fournies : demande neuve à CORE.
- L'admission des comptes synthétiques par le conducteur reste **ouverte** (`K2-6`, O-1) ; elle ne retient pas l'essai en base.

### 1.5 Droits à NE PAS recopier

- Tout `GRANT` de `06` à `anon`, `authenticated` ou `merite_import` : en particulier INSERT, UPDATE, DELETE, **TRUNCATE** sur `resultats.epreuves`, `joueurs`, `resultats`, et le SELECT par colonne (nom, prénom, `user_id`) ; `USAGE` des schémas à `anon` et `authenticated` ; privilèges par défaut.
- Les « tous droits » de `service_role` sur les tables.
- L'**EXECUTE à PUBLIC par défaut** de `habitudes_joueur`, `_sg`, `_fr` : `habitudes_joueur` est `SECURITY DEFINER` et prend n'importe quel `joueur_id` [V]. À retirer.

**Cible proposée, sous avis SECURITY** : sur les 6 fonctions, retrait explicite à `PUBLIC`, `anon`, `authenticated` (la plateforme peut les accorder par défaut [H]) ; `EXECUTE` de `public.nils_analyse_carte` au seul rôle de l'enveloppe (`n8n_recette_fz` [H d'après D-088]) ; aucune écriture pour ce rôle ; tables créées : sécurité par lignes activée sans politique, aucun droit à `anon` ni `authenticated`. Propriétaire : le rôle d'installation. Tables existantes : leurs droits ne sont ni élargis ni modifiés ; une sécurité par lignes désactivée y a été signalée au 28/11 [D D-410], à vérifier avant chargement.

### 1.6 Critères de recette

| N° | Cas | Attendu |
|---|---|---|
| C-1 | A, date cible | `statut='ok'`, fiabilité `moyenne`, K1 à K4 calculées, K5 indisponible (un seul tour) ; K6 calculée si un palier existe sous celui de A |
| C-2 | A, sans date | dernière carte, `date_resolue` vrai |
| C-3 | B | fiabilité `faible` ; K3a et K6 indisponibles |
| C-4 | date sans carte ; date future | `vide` ; `date_hors_plage` |
| C-5 | `anon`, `authenticated` appellent une des 6 fonctions | refus |
| C-6 | par l'enveloppe : identifiant forgé, fiche différente | `refus`, aucune lecture |
| C-7 | avant et après : objets, droits et lignes préexistants | inchangés, hors écarts déclarés (bouchon, 15 colonnes) ; retour arrière rejoué en essai annulé |

**Contradiction signalée à ZEUS (X-1)** : M2 §5 dit que la fonction rend tous les tours de l'épreuve jusqu'à la date. Le code ne le fait que sur le chemin fédéral ; le chemin club ne lit que les cartes **de la date** [V `02`, lecture statique]. K5 sur deux jours n'est donc pas démontrable en voie club. Contrat M2 non modifié ; proposition : écart publié, avenant seulement si CORE le confirme (A-4).

## 2. Calendrier : plus petit ensemble (cible FanZone Recette)

| Nature | À installer | Remarque |
|---|---|---|
| Schéma, extension | `compagnon` présent (il porte déjà 6 tables) ; `unaccent` présente | [D CORE] |
| Fonctions (21) | les 22 de `calendrier\01` moins `public.normalize_name`, déjà présente | corps de `normalize_name` en recette à comparer [I] ; sans réécriture |
| Vues (4) | `v_calendrier_federal`, `mv_golfs_geo`, `mv_calendrier_federal`, `mv_editions_federales` | les 3 matérialisées sont créées vides : **un rafraîchissement manuel** après chargement, dans l'ordre fédéral, éditions, golfs [V `02`, dépendances] |
| Non installés | `rafraichir_calendrier_federal`, tâche pg_cron, index trigrammes, `resultats.immutable_unaccent`, import et supervision, mémoire `proto_tours` d'EOS | ENGINE porte l'historique (`L1` précisions §3) |
| Tables à créer (9) | `club.calendrier`, `calendrier_lots`, `golfs`, `golfs_contacts_ffgolf`, `public.golf_courses`, `resultats.categories_calculees`, `clubs`, `epreuves_cal`, `epreuves_type_force` | clés primaires seulement |
| Tables à compléter | `resultats.epreuves` : au moins `nom`, `saison`, `calendrier_id`, `type_gp`, `golf_nom` ; `resultats.joueurs` : au moins `club_id`, `ligue` | [V code] contre [D CORE] ; les autres colonnes des 10 tables présentes sont [I] : DEVOS dresse la liste après comparaison |
| Peuvent rester vides | `calendrier_lots`, `golfs_contacts_ffgolf`, `golfs_geo_manuel`, `geo_alias`, `categories_calculees`, `epreuves_type_force`, `resultats.epreuves` | effet sur le champ de couverture : à éprouver [I] |

**Données synthétiques minimales** : 2 ligues et leurs alias ; 2 départements et 3 communes fictifs avec coordonnées ; 2 golfs (`club.golfs`, `golf_courses`) ; 1 club lié (`resultats.clubs`) ; 6 compétitions de club et 6 épreuves fédérales **futures**, dont une hors de la ligue du joueur (« ailleurs en France ») ; une recherche sans résultat ; deux golfs homonymes ; 11 compétitions sur une même recherche si la pagination est éprouvée. Joueurs A et B du §1.3, avec `linked_player_licence` renseignée.

**Identité** : `nils_calendrier` accepte le compte fourni sans vérifier l'appelant ; `contexte_fiche` rapproche par le nom si la licence manque et ne filtre pas la vérification [V `01` l. 21-30, 279-286 ; SEC-ANA-S1 §3]. L'enveloppe vérifie avec `_nils_fiche_active_compte` **avant** l'appel (`RAC-A1` §3) ; `membre` et `fiche` viennent de cette seule vérification. En recette : licences synthétiques toujours renseignées, liaisons confirmées, aucun compte réel. Négatif obligatoire : fiche d'un autre compte, homonyme sans licence. Corriger la fonction avant des comptes réels : demande à CORE, non traitée ici.

**Droits à ne pas recopier** : tous droits de `anon`, `authenticated`, `service_role` sur les tables `public` et `resultats` (`calendrier\05`) ; SELECT de `anon` et `authenticated` sur `club.calendrier` et `club.golfs` ; `merite_import` ; EXECUTE par défaut à PUBLIC ; droits larges de `normalize_name` non reproduits ni modifiés sur l'existant. Cible : `EXECUTE` de `public.nils_calendrier` au seul rôle de l'enveloppe, tout le reste au propriétaire. La production le réserve à `service_role` : un rôle de recette plus étroit est proposé (A-5).

**Au-delà de la base** : enveloppe à copier (export non déposé [D `L1`, D-410]), fournisseur du modèle (`RAC-A1` A-7), cible dans une version d'« Appels » (aucune écriture avant clôture de S1, `RAC-A1` §9). Le lot `calendrier\` fournit les définitions SQL ; CORE le présente comme référence de maintenance « à ne pas réinstaller » : son installation en recette est une décision du Product Owner (A-6).

## 3. Base cible : FanZone Recette (recommandée)

| Critère | FanZone Recette | EOS Recette |
|---|---|---|
| Lecture par `data` et `debrief` actuels | oui [D D-088] | non : changement d'accès des enveloppes |
| Identité | existante [D ENG-04b] | à construire, hors lot |
| Cartes | 6 tables réduites [D CORE] | tout à créer (variante complète ou voie club avec schémas, `resultats.epreuves`, tables club) |
| Calendrier | 10 tables et 1 fonction [D CORE] | rien |
| Risque propre | modifie une recette partagée ; bouchon à supprimer | isolée, mais plus de travail et un second lieu d'identité |

**Conditions** (toutes bloquantes) : A-1 accordé ; comparaison de catalogue faite aux conditions de SEC-ANA-S0 §5 ; marqueur de recette vérifié, jamais la production ; sauvegarde des définitions et droits touchés ; contrôle qu'aucun déclencheur existant des tables écrites n'émet d'appel réseau ; nouvel avis SECURITY avant toute exécution (SEC-ANA-S1 B2) ; essai annulé conforme avant application ; **fenêtre hors campagne S1** : rien entre sa sauvegarde et son retour arrière (`RAC-A1` §10, dates déclarées, à reconfirmer par ZEUS), car l'analyse de carte peut changer de réponse dès l'installation.

## 4. Ordre, rôles, GO

| N° | Geste | Qui | Sortie |
|---|---|---|---|
| 1 | Comparaison de catalogue FanZone Recette, cartes et Calendrier (colonnes, types, obligatoires, fonctions, droits, RLS, déclencheurs, bouchon et appelants sous forme oui ou non) | POSÉIDON ; à défaut le Product Owner à la console avec les requêtes relues | relevé ; liste d'écarts |
| 2 | Scripts cartes : garde recette, essai annulé, installation, droits, données, fumée, retour arrière ; extraits de `02` pris dans les seules plages autorisées | DEVOS | fichiers sous `RACCORD\ANA\` ; leur commit à confirmer par SECURITY (`02` hors Git) |
| 3 | Épreuve hors ligne sur PostgreSQL local, critères C-1 à C-5 et C-7, si un moteur est disponible ; sinon [I] dit | DEVOS puis QUALYS | verdict |
| 4 | Revue des scripts | SECURITY | avis écrit |
| 5 | Comptes synthétiques, puis séance SQL unique : essai annulé, application, fumée | Product Owner (recommandé) ou POSÉIDON sous GO, si son accès permet l'écriture [I] | relevé de séance |
| 6 | Branchement `data.analyse_carte` : lire l'enveloppe de recette `1SHVmSS8…` ; si la capacité manque, copie adaptée de l'enveloppe M2 | export nommé, DEVOS ; publication par le Product Owner | **GO distinct** |
| 7 | Calendrier : mêmes étapes 2 à 5, puis RAC-D3 | idem | seconde séance |
| 8 | Conversation avec le conducteur | | hors de ce GO : D-376 et version d'« Appels » [D `RAC-A1` §10] |

**GO à demander en une fois** (texte proposé, nommé GO-ANA-REC) :

> « Pour FanZone Recette seulement, avec des données synthétiques : j'autorise POSÉIDON à comparer en lecture de catalogue seule les objets des cartes et du Calendrier ; DEVOS à préparer les scripts, QUALYS à les éprouver hors ligne, SECURITY à les revoir ; puis, seulement après avis favorable de SECURITY et verdict de QUALYS, une séance SQL par objet (cartes, puis Calendrier), exécutée par moi, ou par POSÉIDON si je le désigne, avec essai annulé et retour arrière. J'accepte la vue vide `analytics.v_tour_repere`, les colonnes ajoutées aux tables réduites, la suppression du bouchon `analytics.habitudes_joueur(uuid,date)` après sauvegarde et recherche d'appelants, et la création de deux comptes synthétiques. Au premier refus : arrêt. Ce GO ne couvre ni la production, ni n8n, ni « Appels », ni une conversation, ni un appel de modèle. »

La comparaison FanZone revient au Product Owner depuis le refus de D-439 : elle n'est pas demandée sur EOS et l'action refusée n'est pas à rejouer. Si la comparaison révèle un écart au §1 ou §2, retour avant la séance.

## 5. Ce qui manque

| N° | Manque | Effet | Qui |
|---|---|---|---|
| Q-1 | Comparaison FanZone Recette | aucune liste de colonnes définitive | GO, POSÉIDON |
| Q-2 | Export de l'enveloppe `data` de recette ; présence de `data.analyse_carte` [I] | pas de restitution `nils.m2.carte` | Product Owner |
| Q-3 | Lieu de la mise en forme entre la sortie de la fonction (`index_joue_whs`, `niveau_observe_par`) et celle de M2 (`index_joue`, `niveau_au_par`, `chiffres_citables`) : aucune fonction de ce rôle au périmètre CORE [I] ; droits de lecture éventuels de l'enveloppe [I] | un appel SQL réussi ne vaut pas M2 | CORE ; lecture de Q-2 |
| Q-4 | Corps actuel de `_nils_fiche_active_compte` et colonnes d'identité obligatoires | données d'identité à ajuster | Q-1, CORE |
| Q-5 | Admission des comptes par le conducteur (O-1) | pas de conversation | Product Owner, SECURITY |
| Q-6 | Débrief (`proto_*`, interface incompatible, `RAC-A1c` §3.2) ; `data.dossier`, `ou_je_perds`, `repartition_scores` : objets et état en recette [I] | « analystes opérationnels » se limite ici à l'analyse de carte | ZEUS, CORE |
| Q-7 | Chemin fédéral : non servi en voie club | à ouvrir ensuite avec la variante complète | après essai |
| Q-8 | Export de l'enveloppe Calendrier ; liste de ses boutons | pas de RAC-D3 complet | Product Owner |
| Q-9 | Conformité aux manifestes du lot : non vérifiée pour le complément et le Calendrier (SEC-ANA-S1 §2) | à faire avant les scripts, par un moyen autorisé | ZEUS |

## 6. Arbitrages (tous **ouverts**)

| N° | Question | Recommandation | Qui |
|---|---|---|---|
| A-1 | Cible : FanZone Recette au lieu d'EOS Recette | accepter | Product Owner |
| A-2 | Vue vide neuve (voie club) ou variante complète | voie club, écart déclaré | Product Owner, ZEUS |
| A-3 | Suppression du bouchon `habitudes_joueur` ; autre voie : modifier l'appel dans la fonction de CORE | supprimer, sans réécriture | Product Owner |
| A-4 | X-1 : M2 §5 contre chemin club | écart publié ; question à CORE | ZEUS, puis Product Owner si avenant |
| A-5 | Rôle d'exécution des enveloppes en recette | rôle étroit, pas `service_role` | SECURITY |
| A-6 | Installer le Calendrier en recette malgré la mention « référence de maintenance » | oui, en seconde tranche | Product Owner |

Hors périmètre : production, données réelles, constats de droits de production (D-440, à porter à part), INC-BREVO, plages exclues de `02`, Mérite, écritures de débrief.
