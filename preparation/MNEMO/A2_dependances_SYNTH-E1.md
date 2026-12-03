# A2-DEP : dépendances des 7 sessions SYNTH-E1 à bail 2099

- **v1, 03/12/2026. Auteur** POSÉIDON. **Mandant** ZEUS (D-248, E-8 de `CLARIFICATION_PERIMETRE.md`). **Lecture seule** : rien n'est modifié en base ni dans les scripts.
- **Notation** : [V] vu (fichier ou catalogue) ; [D] déclaré par une pièce ; [I] inféré ; [?] inconnu.
- Sessions visées : `s-e1-a-f1`, `-a-f2`, `-a-nofiche`, `-a-compte`, `-a-maj`, `-b-f1`, `s-e1-mism`.

## Verdict

**Échéance sans dépendance connue, dans le périmètre vérifié (dépôt et catalogue EOS Recette)** : aucun traitement automatique, planifié ou de nuit n'y lit le bail de ces sessions. Les seuls usages trouvés sont des dispositifs de test lancés à la main.

**E-8 n'est pas entièrement levée** : Hermes, PSYCHÉ et l'instance n8n n'ont pas été examinés (§4).

## 1. Dépôt

| Élément | Lien avec les 7 sessions | Effet de l'échéance |
|---|---|---|
| APP-4, profil `memoire` (`preparation\K2\campagnes`) [V] | réserve `s-e1-a-f1` ; non installé [D D-240] | lecture refusée (E-7) |
| Chemin mémoire du conducteur (`engine\conducteur`, mention `s-e1` dans 7 exports) [V comptage ; garde de préfixe D ETAPE0] | lit à la demande si session `s-e1-*`, tour et jeton fournis | refus sur ces 7 sessions |
| Contrôles `M1_02` v1 et v2 (`docs\reference\patrimoine\integration_mnemo_e1`) [V noms de sessions] | contrôles manuels d'isolation sur ces sessions | cas à lecture réussie probablement en échec s'ils sont rejoués [I] |
| `E1-13` (empreintes état et jeton), protocole `LOT2e` (cite `s-e1-a-maj` et un tour) [V noms] | contrôles manuels de lots du 27 et 28/11 | une empreinte de référence antérieure ne concorderait plus [I] |
| Pilote Mnémo v2.4 (`memory_progression\pilote_v2_4`) [V] | **exclut** `s-e1-` et `synth-e1` ; vérifie qu'aucun tour SYNTH-E1 n'est visible ; aucune mention de `nils_orch_etat` ni `bail_jusqua` dans `memory_progression` | aucun |
| `NOTE_CORE_MEMORY_sessions_fenetre_nuit` [V extrait] | « `s-e2-` visible, `s-e1-` exclu » | aucun |
| `qualification\nrleg_cont` (CONT-05, CONT-07, PRIN-P6) | sessions `s-e1-synth-cont-*` ; aucun des 7 noms [V] | aucun trouvé |
| Scripts GR-A [V extrait], carnet V2 [D LISEZMOI échéance] | GR-A : présence et empreinte avant et après de la table, dans la transaction ; V2 : indépendants du bail | aucun [I] ; V2 non relu en entier |
| `outils\eng04\comparer.mjs`, requêtes ENG-04, tests `pg_acces` | nom de table dans des comparaisons ou des tests [V pour `comparer.mjs`] | aucun [I] |
| Planification | aucun nœud de planification n8n ni création de tâche planifiée trouvé dans `outils` et `preparation` par les motifs cherchés ; les 4 fichiers de `preparation` qui les citent sont des tests ou des pièces d'accès [V noms, non relus] | aucun trouvé |

`etudes` et `docs`, `contrats` : aucune occurrence dans `etudes` ; ailleurs, pièces documentaires et patrimoine [V comptage, non relues une à une].

## 2. EOS Recette, catalogue seul [V]

Journal : `pg_acces.ps1 -Agent POSEIDON -Cible EOS` ; 1 `verifier` (garde G1 à G4 satisfaite, `nils_poseidon_lecture`) et 6 `lire`, tous aboutis. Aucune ligne de table applicative demandée.

### 2.1 Fonctions citant `nils_orch_etat` (recherche sur le texte des définitions, hors schémas système)

| Fonction | `EXECUTE` | Rapport au bail | Atteint les 7 sessions ? |
|---|---|---|---|
| `carnet_lire_pour_tour` (`SECURITY DEFINER`, lecture) | propriétaire, `nils_lecture_appel` | **exige** bail non échu, tour et jeton | oui, sur appel : seul lecteur dont le résultat change |
| `nils_tour_reserver`, `nils_tour_tenter` (via `_nils_tour_menage`, `_nils_tour_attribuer`) | `postgres`, `service_role` | ménage si bail échu | seulement si l'appel nomme la session (§3) |
| `nils_tour_valider`, `nils_tour_liberer` | idem | écrivent l'état et le bail | sur appel nommant session et tour |
| `nils_tour_abandonner` | idem | ne cite pas `bail_jusqua` | sur appel |
| `s_core.reinitialiser` (appelants : `s_npe.charger_synthetique` cite un `reinitialiser`) | `postgres` | supprime des sessions | non : deux comptes de test nommés et `SYNTH-CORE-%` |

- `s_memory.reinitialiser` (`SYNTH-MEM-%`) ne cite pas `nils_orch_etat`.
- Aucune des fonctions accordées aux rôles `mnemo_*` ne figure dans la liste ci-dessus.

### 2.2 Vues, déclencheurs, règles, publications

- Aucune vue ne cite `nils_orch_etat` ni `bail_jusqua`.
- `mnemo_v_tours` lit `nils_orch_tours` et `carnet_joueur`, et **exclut** les sessions `s-e1-`, les membres et fiches `synth-e1-` et la plage de tours 9100001 à 9100099.
- `supervision.v_ia_appels` lit `nils_orch_tours`, pas le bail.
- `nils_orch_etat` : **aucun déclencheur**, aucune règle, aucune clé étrangère rendue, aucune publication. `nils_orch_tours` et `carnet_joueur` : déclencheurs internes de clés étrangères seulement. Les déclencheurs d'événement sont ceux de la plateforme (DDL).
- L'hypothèse E-6 « aucun déclencheur » est confirmée ce jour. Les autres (fixtures présentes, bail exactement 2099) restent non vérifiées.

### 2.3 Droits et rôles

- `nils_orch_etat` : RLS active, non forcée ; une politique, lecture par `nils_lecture_proprietaire` ; droits de table : `postgres`, `anon`, `authenticated`, `service_role` (tous), rôles POSÉIDON ; lecture de cinq colonnes (dont bail et jeton) à `nils_lecture_proprietaire`.
- Membres avec connexion de `nils_lecture_appel` : `postgres` et **`nils_conducteur_lecture`, valable jusqu'au 15/12/2026 22:59:59 UTC**. C'est le seul rôle de service trouvé qui puisse faire lire une session au bail.
- **`mnemo_nuit` est un rôle avec connexion, sans échéance**, membre de `mnemo_lecture` et `mnemo_nuit_appel`. Aucun droit trouvé pour ces rôles sur `nils_orch_etat`, ni d'appartenance à `nils_lecture_appel` ou `service_role` : **le traitement de nuit, avec ce rôle, ne dépend pas du bail**.
- Hors bail, à connaître : la politique `carnet_lecture_mnemo` vaut `true` et `mnemo_lecture` a `SELECT` sur `carnet_joueur` ; `mnemo_nuit_appel` peut exécuter notamment `carnet_consolider`. Les carnets SYNTH-E1 ne sont donc pas exclus par les droits (corps de `carnet_consolider` non relu ; héritage des appartenances non vérifié). L'échéance n'y change rien.

### 2.4 `cron`

- `pg_cron`, `pg_net`, `http` : **non installés**. `cron.job` et `cron.schedule` existent hors de toute extension ; `net.http_post` est un bouchon neutralisé ; `cron.schedule` est une fonction SQL d'une ligne, vraisemblablement un bouchon [I].
- `cron.job` **non lisible** par mon rôle (ni `USAGE` ni `SELECT`) : contenu non lu. Sans extension, aucun planificateur interne n'est attendu [I].

## 3. Point à porter avec l'échéance (réversibilité)

Après passage à 2020, un appel à `nils_tour_reserver` ou `nils_tour_tenter` **nommant** l'une des 7 sessions déclenche `_nils_tour_menage` : si un tour y est en cours, il passe à `expire`, et tour, jeton et bail sont vidés [V définition]. `ECH_E1_02`, qui exige la valeur posée, s'arrêterait alors [D LISEZMOI], et la fixture ne reviendrait pas par ce script. Rien ne le déclenche sans appel (ni déclencheur, ni planificateur trouvé). Proposition : le dire dans la fiche du geste ; ne réserver aucun tour sur ces sessions.

## 4. Non vérifiable par nous : à demander

| N° | Objet [?] | À qui | Question exacte |
|---|---|---|---|
| Q-1 | Hermes, traitement de nuit Mnémo | Kris (PSYCHÉ) | « Un traitement de nuit, manuel ou planifié, se connecte-t-il à EOS Recette, sous quel rôle, et lit-il les sessions `s-e1-*`, les membres `SYNTH-E1-A` ou `-B`, leurs carnets, ou la table `nils_orch_etat` ? » |
| Q-2 | PSYCHÉ, `mnemo-lab`, Hindsight | Kris (PSYCHÉ) | « Une évaluation, un jeu de référence ou un pilote de PSYCHÉ appelle-t-il `carnet_lire_pour_tour`, ou emploie-t-il les 7 sessions ci-dessus, leurs jetons de fixture ou leur contenu ? Faut-il les conserver lisibles après aujourd'hui, et jusqu'à quelle date ? » |
| Q-3 | n8n recette (instance, hors périmètre) | HÉPHAÏSTOS sur mandat, ou Kris | « Un workflow actif, planifié ou à webhook ouvert envoie-t-il `memoire_e1` avec une session `s-e1-*`, ou utilise-t-il l'identifiant de connexion de `nils_conducteur_lecture` ou la clé `service_role` pour réserver un tour sur ces sessions ? » |
| Q-4 | Éditeur SQL, tâches du poste, supervision (Maât, Ptah, Kaypee) | Kris | « Une requête enregistrée, une tâche planifiée ou un contrôle de supervision attend-il encore une lecture réussie sur SYNTH-E1 ? » |

## 5. Limites et écarts

- Recherche textuelle : un nom de table composé dynamiquement échapperait ; `pg_stat_statements` non consulté ; connexions actives non consultées. Un résultat négatif ne prouve pas l'absence d'usage externe.
- Présence des fixtures et valeur des baux non lues (RLS, et mandat « catalogue seulement »).
- FanZone Recette et toute production : non examinées. `C:\NILS\mnemo-lab`, `MNEMO_CONVERGENCE`, G:, Hermes, n8n : non ouverts. `M2_01` : non ouvert ni affiché (compté et listé par des recherches).
- Définitions lues au catalogue (UUID masqués par la requête) : fonctions du §2.1 en partie, `s_memory.reinitialiser`, vues `mnemo_v_tours` et `mnemo_v_carnets`.
- **Écart 1** : un listage de noms de fichiers a été lancé depuis la racine du dépôt (motif `*`, récursif, sortie limitée à 100 noms), contre la consigne des sous-dossiers nommés. Aucun contenu.
- **Écart 2** : une recherche dans `qualification\nrleg_cont\ouvert\CONT-05_rappel_memoire_sans_ecriture.json` a affiché le début tronqué d'une valeur constante de champ `jeton` d'un cas de test. Non recopié.
