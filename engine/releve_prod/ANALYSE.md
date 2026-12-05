# REL-AN (D-489) : analyse des sept relevés de production

DEVOS, 04/12/2026. Hors ligne : aucune base, aucun n8n, aucun modèle, aucun commit. Aucun SQL exécuté. Ce document n'est ni une recette ni un avis.
Marques : **[V]** constaté dans un fichier (CSV ou source locale) ; **[D]** déclaré par une pièce ; **[I]** inféré, ou non établi. Un attendu négatif (« aucun … ») ne se lit que par l'absence de ligne : il est marqué comme tel.

## 0. Verdict

| Base | Verdict | Raison |
|---|---|---|
| **FanZone** | **BLOQUÉ** (AVIS-UNIQUE §3, ligne Q1 ; SRC-PROC §1, arrêt Q1) | 12 fonctions d'envoi `pg_net` exécutables par `PUBLIC`, donc par le futur rôle `nils_passerelle`. Q2 et Q3 sont conformes |
| **EOS** | pas de blocage constaté | Q1 conforme, sans `pg_cron` ; Q2 donne 8 fonctions écrivantes : `02d` écrite ; Q3 conforme sur les points contrôlés |
| **Mise en service** | **ne peut pas commencer** | la première conversation exige FanZone ; CB-2 exige un relevé conforme avant tout mot de passe |

Rien n'a été arrangé pour contourner le blocage FanZone : ni migration sur `net`, ni reclassement. La décision relève de SECURITY (avis) et de Kris.

## 1. Q1 FanZone (`FZ_Q1.csv`)

| Attendu | Constaté | Verdict |
|---|---|---|
| `lecture_seule` = `on` | `on` [V] ; PostgreSQL 17.6 ; exécutant `postgres` | conforme |
| aucun schéma homonyme | branche sans ligne ; ni `engine` ni `nils_consultation` dans la liste complète des 29 schémas [V] | conforme |
| aucun rôle homonyme | aucune ligne `role_homonyme` (attendu négatif) ; les autres branches de la même requête sont rendues [I] | conforme, par absence |
| aucun `public_create=true` sur `public` ou `extensions` | `false` sur les deux, et sur les 29 schémas [V] | conforme |
| aucune table métier en `relation_public` | 2 lignes, tables techniques de `pg_net` : `net._http_response` et `net.http_request_queue`, **lecture et écriture** vraies [V] | pas une table métier [I] ; mais la tolérance écrite ne vise que des **vues en lecture** : à juger avec la ligne suivante |
| aucune ligne `envoi_public` | **12 lignes** `pg_net` 0.19.5 : `net._await_response`, `net._encode_url_with_params_array`, `net._http_collect_response`, `net._urlencode_string`, `net.check_worker_is_up`, `net.http_collect_response`, `net.http_delete`, `net.http_get`, `net.http_post`, `net.wait_until_running`, `net.wake`, `net.worker_restart` ; `PUBLIC` a l'usage du schéma `net` [V] | **ÉCART : BLOQUÉ** |
| `pg_cron` (choix de purge) | présent sur FanZone (1.6.4) [V] ; la purge porte sur EOS, voir §2 | sans effet |
| rôles à connexion (à noter) | 16, dont `iris_lecture`, `kaypee_lecture`, `maat_lecture`, `merite_import`, `partner_api_reader`, `cli_login_postgres` [V] | noté |

**Portée du blocage [I], non essayée.** Un détenteur du mot de passe `nils_passerelle` disposant d'un SQL libre pourrait, par `net.http_post` ou en écrivant dans la file, faire émettre par la base FanZone une requête HTTP portant ce que `PUBLIC` peut lire. La porte `consulter` n'y change rien : Q3 ne montre aucun appel sortant dans le catalogue ; le risque est hors de la porte. Le contrôle C ne le verrait pas (il écarte le schéma `net`).

**Ce que SECURITY a à trancher** (aucune voie n'est préparée ici) : maintenir le blocage ; ou réviser l'avis en acceptant le résiduel, avec la phrase de Kris ; ou demander un retrait de droits sur `net`, qui serait un fichier neuf d'une autre nature (avis neuf), dont la faisabilité par `postgres` sur des objets d'extension et l'effet sur les usages actuels de `pg_net` sont **non établis**.

## 2. Q1 EOS (`EOS_Q1.csv`)

| Attendu | Constaté | Verdict |
|---|---|---|
| `lecture_seule` = `on` | `on` [V] ; PostgreSQL 17.6 ; `postgres` | conforme |
| aucun schéma homonyme | ni `engine` ni `nils_consultation` dans la liste complète des 15 schémas [V] | conforme |
| aucun rôle homonyme | aucune ligne (attendu négatif) [I] | conforme, par absence |
| aucun `public_create=true` | `false` sur les 15 schémas, dont `public` et `extensions` [V] | conforme |
| aucune table métier en `relation_public` | aucune ligne (attendu négatif) [I] | conforme, par absence |
| aucune `envoi_public` | aucune ligne ; aucune des extensions `http`, `dblink`, `pg_net` rendue [I] | conforme, par absence |
| choix de purge | seule extension rendue : `vector` 0.8.0 ; **`pg_cron` absent** [I, par absence dans la branche `extension`, rendue] | **petit workflow n8n planifié** (fiche §5, seconde voie) |
| rôles à connexion | 13, dont `kaypee_lecture`, `maat_lecture`, `lab_dev`, `lab_eval_rw` [V] | noté |

## 3. Q2 FanZone (`FZ_Q2.csv`) : `01c`, son retour, INC-DROITS

| Attendu | Constaté | Verdict |
|---|---|---|
| 44 lignes `ecrit_m1` vraies dont 6 déclencheurs | 44, dont 6 (174 lignes au total) [V] | conforme |
| les 38 autres = liste de `01c` | ensembles égaux ; les trois listes internes de `01c` (38) sont identiques [V] | conforme |
| mêmes rôles nommés qu'au relevé M1 | 0 écart, tous rôles hors propriétaire comparés ; `comparerFanzone` (commande 3.1 d'`APRES_Q1_Q3.md`, même fonction) : conforme [V] | conforme |
| précontrôle de `01c` (`PUBLIC` encore présent) | `PUBLIC` présent dans les 38 ACL (explicite ou par défaut) [V] | passerait à l'état du relevé [I] |
| retour de `01c` fidèle aux ACL actuelles | pour les 38 : un réaccord à `PUBLIC` et le retrait des seuls accès nommés absents de l'ACL de Q2 ; 45 instructions ; 0 écart [V] | conforme. Après retour, une ACL « par défaut » devient explicite : mêmes droits, texte différent [I] |

**`01c` ajusté : sans objet.** Les relevés n'imposent aucune différence ; les fichiers de CORE restent ceux à jouer (une fois le blocage Q1 levé). Aucun `01c` n'est écrit sous `engine\releve_prod\`.

**INC-DROITS, d'après le relevé : geste B non fait** [V, à l'instant de Q2].

| Fonction | `ecrit_m1` | usage `PUBLIC` du schéma | `anon` | `PUBLIC` dans l'ACL |
|---|---|---|---|---|
| `public.supprimer_competition(text, text)` | vrai | vrai | vrai (nommé et par `PUBLIC`) | oui |
| `public.maj_hole_stats_licences(text[], integer)` | vrai | vrai | vrai (idem) | oui |

- L'état **actuel** (après Q2) est non établi. Si B est fait avant `01c` : `01c` s'arrête (« PUBLIC déjà retiré ») ; il faut un nouveau Q2, puis `01c` et son retour ajustés. Le `01c_RETOUR` actuel réaccorderait `PUBLIC` : sans nouvelle fermeture, il rouvrirait ces fonctions aux visiteurs.
- `01c` conserve `anon` : il ne ferme pas ces deux fonctions. Aucune n'a été appelée.
- **À signaler à SECURITY** : `club.supprimer_competition(text, text)` existe aussi (non écrivante au critère textuel ; `anon` et `PUBLIC` ont EXECUTE ; `PUBLIC` n'a pas l'usage de `club`) [V]. Son lien avec la fonction de `public` et l'usage de `club` par `anon` sont non établis. Hors `01c`, comme prévu par son critère.

**Limites** : aucune ligne `ecrit_probable` seule hors déclencheurs [V]. Trois déclencheurs en `ecrit_probable` seul (`club.trg_demande_liaison_historique`, `fanzone.trg_ulp_verification`, `public.notify_brevo_sync`) : non appelables directement [I]. Le critère reste textuel : des fonctions ouvertes à `PUBLIC` et classées non écrivantes dont le nom évoque une écriture (par exemple `public.maj_hole_stats_epreuve`, `public.refresh_fanzone_player_hole_stats`, `public.ingerer_leaderboard_rapidapi`, `public.resoudre_clubs`, `public.fanzone_generate_result_notifications`) peuvent écrire par une fonction appelée : **non établi** (corps non lus, aucune appelée). Résiduel déjà déclaré par SRC-PROC §2.

## 4. Q2 EOS et appelants (`EOS_Q2.csv`, `EOS_APPELANTS.csv`) : matière de `02d`

24 lignes [V]. Écrivantes non déclencheurs : **8**, toutes dans `lab_eval`, ACL par défaut, `PUBLIC` sans usage du schéma, `anon` avec EXECUTE (par `PUBLIC`) :
`creer_unites_b(text[])`, `d0_enregistrer(jsonb)`, `d0_prendre()`, `p4_enregistrer(jsonb)`, `p4_prendre(text)`, `p4q_ecrire_entree(jsonb)`, `p4q_enregistrer(jsonb)`, `p4q_prendre(text)`.
Déclencheur : `public.sourcing_sync_statut()` (`ecrit_probable` seul), non traité. Aucune autre ligne `ecrit_probable` seule.

| Appelant (partie 1) | Requêtes / appels [V] | Traitement dans `02d` |
|---|---|---|
| `postgres` | 956 / 17481 | propriétaire présumé [I] : rien |
| `supabase_admin` | 1 / 1 | superutilisateur de la plateforme [I] : rien |
| `lab_eval_rw` | 5 / 3739 | **accès nommé ajouté** sur les 8 fonctions |
| `lab_dev` | 5 / 64 | **accès nommé ajouté** sur les 8 fonctions |

**Ce que la partie appelants n'établit pas.** Son filtre (`kg_|conseil_|referentiel_|videos_|match_`) ne vise aucun des 8 noms : il n'est **pas établi** que `lab_dev` ou `lab_eval_rw` appellent ces fonctions. Ils les exécutent aujourd'hui par `PUBLIC` (sous réserve de l'usage du schéma, non rendu par Q2) ; l'ajout conserve cet accès et n'élargit rien. SECURITY peut le retirer pour l'un ou les deux (admis, non exigé, par AVIS-UNIQUE §3). Les autres rôles à connexion (`kaypee_lecture`, `maat_lecture`, `authenticator`…) perdent l'accès tenu de `PUBLIC`, comme voulu par la règle de `01c`.

### `02d` produite
| Étape | Fait |
|---|---|
| génération | `generer_02d.js eos` sur le CSV : sorties brutes dans `engine\releve_prod\genere_brut\` (**ne pas jouer**) |
| ajustement | `build\ajuster_02d_appelants.js` : seules différences = en-tête, `lab_dev` et `lab_eval_rw` dans les 8 accords, 2 lignes de contrôle, mêmes rôles dans les 8 retraits du retour |
| relecture ligne à ligne [V] | précontrôle (présence, `SECURITY DEFINER`, fonction, ACL « (defaut) ») ; 8 accords nommés puis 8 retraits à `PUBLIC` ; contrôle ; une transaction ; aucune autre instruction ; aucun corps modifié. Retour : 8 réaccords à `PUBLIC`, 8 retraits des seuls accès absents avant, une transaction |
| essai | **jamais essayée sur PostgreSQL** |

À savoir [I] : si le propriétaire d'une de ces fonctions n'était pas `postgres` (Q2 ne le rend pas), les accords pourraient ne rien faire ; le contrôle annulerait alors la transaction. Après un retour, l'ACL n'est plus « (defaut) » en texte : rejouer `02d` exigerait un nouveau Q2.

Après `02d`, `ecrivantes` = 0 est attendu pour `nils_engine` [I] : les quatre fonctions `kg_*` écrivantes `SECURITY DEFINER` vues en Q3 ne figurent pas en Q2 (donc fermées à `PUBLIC`), et les fonctions de `02` et `03` ne sont pas `SECURITY DEFINER` [V]. Seul le contrôle C le constatera.

## 5. Q3 FanZone (`FZ_Q3.csv`) : P1

| Attendu | Constaté | Verdict |
|---|---|---|
| 35 signatures du précontrôle de `01` v1.2 | 35 présentes sur 35 (159 lignes) [V] | conforme |
| `definer` vrai, propriétaire `postgres` pour le catalogue | vrai et `postgres` sur les 35 [V] | conforme |
| `sql_dyn`, `sortant` faux (sauf `nils_requete`) | seul `sql_dyn` vrai de tout le relevé : `public.nils_requete`, hors catalogue ; aucun `sortant` vrai [V] | conforme |
| `nils_calendrier` et dépendances identiques aux définitions relues | 23 fonctions (22 de `core\calendrier\01`, plus `compagnon.rafraichir_calendrier_federal` de `02`) : `md5(prosrc)` **et** `md5(pg_get_functiondef)` égaux à ceux calculés sur les fichiers, tels quels (fins de ligne LF) ; empreintes des deux fichiers conformes à `SHA256_CALENDRIER.txt` ; aucune ligne `compagnon` ou `nils_calendrier` de Q3 non couverte [V] | conforme |
| ligne `analytics.mon_joueur_id()` | présente ; `definer` vrai, `postgres`, `sql_dyn` et `sortant` faux [V] | conforme |
| `empreinte_corps` = md5 du corps lu dans `core\02` | calculé `fda4b27ab76c61e03990df424abe92a7`, relevé identique ; définition complète `56ce82fa97639813a97adca2f9acfd91`, identique ; fins de ligne LF, **aucun écart de corps ni de fins de ligne** [V] | conforme |

Lecture de `core\02` : octet par octet, de la ligne 1 à la fin de la ligne 6384, arrêt ensuite ; seules les lignes 6373-6384 sont conservées (plage autorisée). Une lecture à l'écran des lignes 6355-6394, dans la même plage, a précédé.
Non établi : le reste de P1 (porte installée) n'existe qu'après `01` ; les vues et tables lues par le Calendrier ne sont pas dans Q3 ; la justesse du lien compte-fiche (étape bloquante de la procédure).

## 6. Q3 EOS (`EOS_Q3.csv`) : pour mémoire, `02a` hors fenêtre

| Attendu | Constaté | Verdict |
|---|---|---|
| empreintes `kg_consulter`, `kg_apparier`, `kg_graphe_actif` | égales aux trois valeurs de SRC-PROC [V] | conforme |
| `match_coach_chunks_hybrid` présente, texte rendu | présente (`56e80c14f3bc86a05c00cd1be23b297f`), texte rendu ; c'est une requête de lecture `language sql` [V] | présente ; **pas de rapprochement** avec une version de référence (non établi) ; son avis reste à SECURITY |
| `sql_dyn`, `sortant` faux | faux sur les 20 lignes [V] | conforme |
| les quatre fonctions de la porte sans écriture | `ecrit_m1` faux sur les quatre (critère textuel) [V] | conforme au critère |
| autres `kg_*` comparées | **non comparées** (hors de cette mission) | non établi |

À noter : `kg_activer_poids`, `kg_calculer_poids`, `kg_desactiver_poids`, `kg_intention_journaliser` sont `SECURITY DEFINER` écrivantes, absentes de Q2 [V].

## 7. Reproduire

Depuis tout dossier, Node 22.22.3, un programme par commande :

    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\releve_prod\build\analyser_releve.js
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\mise_en_service\build\generer_02d.js eos "C:\NILS\depot_cartes\releve\EOS_Q2.csv" "<dossier neuf>"
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\releve_prod\build\ajuster_02d_appelants.js
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\releve_prod\build\empreintes_releve.js --verif

`ajuster_02d_appelants.js` n'écrase rien : il échoue si les deux `02d` existent. Il n'y a pas de test dédié des deux scripts de cette mission ; leurs sorties sont celles reportées ci-dessus.

## 8. Limites
- Les CSV sont tenus pour complets et fidèles (limite de lignes désactivée) : non vérifiable d'ici.
- Les bases ont pu changer depuis le relevé ; les précontrôles de `01`, `01c`, `02d` ne couvrent qu'une partie des écarts.
- Aucun SQL (migrations, `02d`, fichiers `sql\`) n'a été exécuté.
- Droits touchés (`02d`, accès aux rôles de laboratoire) : **revue de SECURITY avant fusion et avant application**.
- Aucun secret vu dans les sept CSV à la lecture ; aucun reproduit.
