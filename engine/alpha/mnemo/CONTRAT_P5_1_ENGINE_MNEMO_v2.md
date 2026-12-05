# Contrat de convergence P5-1 v2 — NILS ENGINE ↔ MNÉMO (Hermes + Hindsight)

**Version :** `nils.mnemo.p5_1@2.0-convergence` · **Date :** 04/12/2026  
**Auteurs :** ZEUS & ATHÉNA (NILS FACTORY) · **Alignement :** PSYCHÉ (`P5_1_AVIS_PSYCHE_CONTRAT_ENGINE_MNEMO_v1.md`) · **Arbitrage :** Kris  
**Statut :** Proposition révisée v2 soumise à validation finale PSYCHÉ puis GO Kris avant toute intégration (**P5-2 reste suspendu**).

**Légende épistémique stricte :**
- **`[V]`** Vérifié sur preuve directe (code/SQL ENGINE inspecté).
- **`[D]`** Acquis démontré en laboratoire (PSYCHÉ P3/P4/P4 bis) ou déclaré sur source citée.
- **`[O]`** Orientation fonctionnelle validée par Kris.
- **`[Q]`** Garantie technique ou comportementale **non encore démontrée — à qualifier** avant P5-3/P5-4.
- **`[I]`** Élément inconnu / à confirmer avant implémentation.

---

## 1. Objectif, principes validés et périmètre `[O]`

- **Unicité & asynchronisme strict :** **MNÉMO (Hermes + Hindsight)** est l’unique intelligence mémorielle individuelle du joueur et opère **100 % en asynchrone**. **NILS ENGINE** n’effectue **aucun appel synchrone** à MNÉMO ou Hindsight et ne reconstruit aucun moteur mémoriel concurrent (`Mnémo v0.1` / `carnet_lire_pour_tour` / `propositions_memoire` restent patrimoine de référence uniquement).
- **Répartition des rôles :** **ENGINE** assure la protection des données (pseudonymisation, retrait PII/UUID, hygiène K3) ; **MNÉMO** assure le discernement mémoriel (sélection, contextualisation, distinction des provenances, consolidation, temporalité, curation).
- **Zéro nouvelle infrastructure :** réutilisation stricte des briques existantes — Postgres schéma `engine` (EOS Production `[V]`), porte lecture seule `nils_consultation.consulter` (FanZone `[V]`), Hermes + Hindsight pg0/local + OpenRouter (PSYCHÉ `[D]`). **Aucune modification de JEV** dans ce lot.
- **Exclus :** toute écriture dans MNÉMO/Hermes/Hindsight depuis ENGINE ; toute donnée de santé, trait psychologique ou diagnostic ; tout accès aux données réelles joueurs avant validation explicite des critères Go/No-Go `P5-4` par Kris.

---

## 2. Interfaces d’échange (schéma existant `engine`)

### 2.1 Identifiant pseudonyme unique (`player_pseudo_id`)
- Identifiant stable non nominatif dérivé côté serveur (`membre_id` de type `pilote-<8hex>` en Alpha `[V]`, dérivation cryptographique stable en bêta), sans nom civil, e-mail, licence ni UUID brut exposé.
- **Invariant d’isolation `[Q]` :** 1 `player_pseudo_id` = 1 banque Hindsight dédiée (identifiant forcé par l’orchestrateur à partir du seul `player_pseudo_id`, jamais par le modèle) = 1 ligne unique dans `engine.mnemo_syntheses`, étanche vis-à-vis de la banque propre `mnemo` / `carnet/`.

### 2.2 Flux sortant asynchrone `ENGINE → MNÉMO` (3 sources)
1. **Échanges conversationnels (`engine.orch_tours` `[V]` existant) :**
   - Colonnes vérifiées `[V]` : `id` (`bigint`), `session_id`, `membre_id`, `cree_le`, `fin_le`, `statut`, `methode`, `message`, `reponse`, `masque_memoire` (`boolean NOT NULL DEFAULT false`).
   - Vérifications préalables ENGINE levées `[V]` :
     - `masque_memoire` n’applique **aucun** tri mémoriel hérité (`0` occurrence dans le code/SQL ENGINE `[V]`).
     - `texteConserve` (`adaptateur_etat.js` l. 89 `[V]`) retire uniquement `[compte, fiche, membre]` et les UUID (`[identifiant]`) sans altérer ni les nuances ni le vocabulaire golfique.
   - **Hygiène K3 corrigée :** sur les réponses portant contacts/URLs (notamment `methode = 'calendrier_direct'`), le stripping des contacts/e-mails/URLs s’applique **uniquement sur `reponse`** ; **le tour n’est jamais exclu** afin de préserver intégralement `message` et les intentions du joueur.
2. **Profil golfeur initial & agrégats FANZONE existants :**
   - **Instantané initial du profil golfeur (*« Ma façon de jouer »*) :** accessible dès la première ingestion d’un nouveau `player_pseudo_id` (`provenance: 'profil_declare'`), sans attendre un événement `profil_maj` ultérieur (`[I]` porte exacte dans `nils_consultation.consulter` à confirmer avant P5-3).
   - **Agrégats factuels FANZONE existants :** transmis datés avec `provenance: 'fanzone_mesure'` (index, compétitions/sorties datées, tendances déjà calculées dans FANZONE), **sans nouveau moteur statistique ni sur-filtrage éditorial amont** — MNÉMO juge ce qui est significatif. L’absence de données FANZONE est un cas nominal non bloquant.
   - MNÉMO distingue explicitement les 3 provenances : déclarations du joueur, faits mesurés FANZONE et conseils formulés par NILS.
3. **Événements asynchrones (`engine.mnemo_evenements`, table légère append-only) :**
   - Schéma minimal : `event_id bigserial PK`, `player_pseudo_id text NOT NULL`, `type text NOT NULL` (`'oubli' | 'correction_sensible' | 'correction_factuelle' | 'profil_maj' | 'fanzone_event'`), `priorite text NOT NULL` (`'haute' | 'normale'`), `tour_id bigint`, `payload_min jsonb`, `cree_le timestamptz NOT NULL DEFAULT now()`, `traite_le timestamptz`.
   - **Auto-suffisance des oublis/corrections :** tout événement `oubli` / `correction_*` porte dans `payload_min` la demande nettoyée du joueur (via `texteConserve`) et/ou un `tour_id` garanti lisible par MNÉMO, indépendamment du curseur courant ou de `masque_memoire`.

### 2.3 Flux entrant passif `MNÉMO → ENGINE` (dépôt unique `engine.mnemo_syntheses`)
Projection régénérée depuis Hindsight (unique source de vérité) — **une seule ligne par joueur** (`UPSERT` sur `player_pseudo_id`) :

| Colonne | Type | Rôle & invariant |
|---|---|---|
| `player_pseudo_id` | `text PK` | Clé d’isolation stricte par joueur |
| `contenu_naturel` | `text` | Connaissance individuelle en langage naturel, dense, actuelle et proportionnée (distinction fonctionnelle durable / vivant, sans gabarit figé ni limite mécanique) ; `NULL` si vide ou invalidé |
| `status` | `text NOT NULL` | `'ready' \| 'empty' \| 'refreshed_after_forgetting' \| 'invalidated_pending_forgetting'` |
| `invalidation_seq` | `bigint NOT NULL DEFAULT 0` | **Compteur monotone anti-écrasement** incrémenté par ENGINE à chaque invalidation d’oubli |
| `updated_at` | `timestamptz` | Date de **dernière modification effective** de `contenu_naturel` (ou `status`) — découplée du traitement courant |
| `dernier_traitement_le` | `timestamptz` | Date du **dernier passage** MNÉMO (avancée avec `derniere_tour_id` même si `contenu_naturel` est inchangé) |
| `horizon_valide_au` | `timestamptz` | Optionnel : repère temporel indicatif (reprise inter-saisons) |
| `derniere_tour_id` | `bigint NOT NULL DEFAULT 0` | Curseur monotone strict sur `engine.orch_tours.id` |

---

## 3. Temporalités, oubli prioritaire et protections contre la concurrence

### 3.1 Cycle asynchrone à deux vitesses (séquentiel inter-joueurs pour le pilote)
- **Voie prioritaire (`oubli` / `correction_sensible`) :** dépilement prioritaire devant tout lot courant (objectif cible `< 5 min` **`[Q]`**), ENGINE ayant déjà invalidé la synthèse.
- **Voie courante :** traitement **strictement séquentiel inter-joueurs** (1 joueur à la fois, **session Hermes neuve** par joueur et par passage, jamais `--resume`), par lots périodiques (hypothèse pilote : toutes les 15–30 min sur sessions inactives ≥ 10–15 min, **avec lots intermédiaires autorisés** sur les longues sessions, plafonnés à `N = 10–15` tours par passage).
- **Économie & discernement :** `profil_maj` et `fanzone_event` regroupés au passage courant suivant ; inactivité = coût nul (rafraîchissement au retour du joueur `[D]`) ; découplage Hindsight / synthèse (`dernier_traitement_le` avance sans réécrire `contenu_naturel` ni `updated_at` si la connaissance utile n’a pas changé).

### 3.2 Régimes d’oubli et de correction
- **Oubli explicite & correction sensible :**
  1. Détection côté ENGINE **sans modification de JEV** (garde déterministe réutilisant les motifs d’oubli éprouvés de `C5` `nils.c5.comprendre@0.1.1-proto`, + signal explicite éventuel).
  2. **Invalidation immédiate côté ENGINE** (objectif `< 10 ms` **`[Q]`**) : `UPDATE engine.mnemo_syntheses SET status = 'invalidated_pending_forgetting', contenu_naturel = NULL, invalidation_seq = invalidation_seq + 1, updated_at = now() WHERE player_pseudo_id = $1` (ou `INSERT` à `seq = 1`) + insertion événement prioritaire dans `engine.mnemo_evenements`.
  3. **Fenêtre conversationnelle immédiate d’ENGINE (`[Q]`) :** marquage `masque_memoire = true` sur le tour porteur si identifié dans la session courante, et filtrage `masque_memoire = false` dans la lecture de l’historique court (`ETAT.REQUETES.lire`, 6 tours) afin d’éviter la réinjection immédiate avant curation.
  4. **Curation asynchrone MNÉMO :** traite **tous** les oublis ouverts jusqu’au `invalidation_seq` courant (`hindsight_curate` + nettoyage des faits frères contaminés + double contrôle `hindsight_recall` ciblé et `hindsight_reflect` : `0` résidu, `0` allusion à l’oubli), puis republie `status = 'refreshed_after_forgetting'`.
- **Correction factuelle bénigne :** mise à jour Hindsight et synthèse **sans** vider `contenu_naturel`.
- **Obsolescence naturelle :** gérée au fil du cycle courant.
- **Distinction juridique/technique explicite :** ce flux garantit l’**oubli fonctionnel** (mémoire active Hindsight, rappels et synthèse ENGINE **`[D]`/`[Q]`**), distinct de l’**effacement définitif** des journaux/archives/sauvegardes (périmètre distinct).

### 3.3 Mécanismes de fiabilité asynchrone (zéro nouvelle infra — tous **`[Q]` à qualifier**)
1. **Protection anti-écrasement (`invalidation_seq`) & transaction SQL atomique :**
   - Photo d’entrée figée au début du passage (`seq_initial`, `derniere_tour_id`, `batch_max_tour_id`, `event_ids`).
   - **Commit unique à la fin** : `UPDATE engine.mnemo_syntheses SET ... WHERE player_pseudo_id = $1 AND invalidation_seq = $seq_initial` (et `AND status != 'invalidated_pending_forgetting'` sur passe courante) + `UPDATE engine.mnemo_evenements SET traite_le = now() WHERE event_id = ANY($event_ids)`. Si `0` ligne mise à jour → **`ROLLBACK` complet** et reprise au cycle suivant.
2. **Absence de perte des tours terminés hors ordre :**
   - La borne haute du curseur `batch_max_tour_id` est calculée par joueur comme :
     `LEAST(MAX(id terminés), COALESCE(MIN(id non terminés) - 1, MAX(id terminés)))` (où « non terminé » = `statut NOT IN ('termine', 'abandonne', 'libere')` et récent `< bail`). Ainsi, `derniere_tour_id` ne saute **jamais** un tour encore en cours d’exécution.
3. **Priorité effective des oublis malgré lots longs :**
   - Lots courants bornés (`≤ 15` tours/passage) et **re-vérification systématique** de `engine.mnemo_evenements` (`type IN ('oubli','correction_sensible') AND traite_le IS NULL`) **entre chaque joueur/passage** avant de traiter le joueur courant suivant.
4. **Verrou mono-instance résistant aux coupures Postgres :**
   - Table légère `engine.mnemo_verrou` (1 ligne `cle = 'worker_mnemo'`, `holder_id`, `expire_le = now() + interval '10 min'`, renouvellement heartbeat toutes les 60 s), vérifiée au démarrage **et** re-vérifiée dans la transaction SQL finale (`WHERE holder_id = $me AND expire_le > now()`).
5. **Idempotence des écritures Hindsight après interruption :**
   - Passage d’une clé déterministe par lot/tour (`document_id` / `external_id = <player_pseudo_id>:tour:<id>` ou lot borné) à `hindsight_retain` pour éviter la duplication en cas de reprise après crash avant commit SQL (`[I]`/`[Q]` paramètre exact Hindsight 1.3.1 à confirmer avec PSYCHÉ en P5-2).
6. **Isolement des pannes & continuité temps réel ENGINE :**
   - Lecture `engine.mnemo_syntheses` derrière le drapeau serveur `mnemo_lecture_active` (livré `false`), timeout court (objectif `≤ 150 ms` **`[Q]`**), fallback neutre transparent (panne MNÉMO/Hermes/Hindsight/OpenRouter = `+0 ms` d’erreur côté ENGINE, rollback `< 1 min` **`[Q]`**).
   - Erreurs répétées sur un joueur (`≥ 3` essais) : mise en quarantaine/alerte + passage au joueur suivant sans avancer les curseurs ; sur oubli en échec, `status` reste verrouillé à `invalidated_pending_forgetting`.

---

## 4. Protocole de qualification technique, SECURITY et QUALYS (P5-3) `[Q]`

### 4.1 Qualification technique & SECURITY (avant P5-3)
- **4 tests de fiabilité asynchrone :** (1) reprise après crash entre `hindsight_retain` et commit SQL (idempotence), (2) tour lent terminé hors ordre (0 perte curseur), (3) oubli injecté pendant un lot courant long (invalidation immédiate + `invalidation_seq` bloque l’écrasement + priorité au tour suivant), (4) coupure réseau Postgres pendant exécution (verrou à bail `engine.mnemo_verrou`).
- **Revue GUARDIAN / SECURITY (`D-491`) :** rôle Postgres minimal dédié MNÉMO (lecture `orch_tours` filtrée + lecture/écriture `mnemo_syntheses`, `mnemo_evenements`, `mnemo_verrou` uniquement ; 0 accès aux tables métier FanZone), isolation multi-banques (`0` cross-leak), hygiène K3/O-2.

### 4.2 Qualification comparative QUALYS (capitalisation IQC `nils.qualys.iqc@1`, seuils inchangés)
- **Banc comparatif initial (12 à 15 situations multi-tours sur 3 profils synthétiques P4 existants) :** `P4-DEV-02` (Compétiteur + FANZONE), `P4-DEV-03` (Évolutif + oubli/correction), `P4-SCELLE-01` (Golfeuse loisir + contrôle anti-contamination croisée avec `P4-DEV-02`).
- **3 précautions obligatoires :** (1) **évaluation en aveugle** par QUALYS, (2) **conditions strictement identiques** Mode A (`mnemo_lecture_active = false`) vs Mode B (`mnemo_lecture_active = true`), (3) **véritables séquences multi-tours** + gestion de la variabilité naturelle des modèles (rejeu des cas ambigus).
- **Mode C (résilience) :** panne simulée MNÉMO/Hindsight + vérification rollback `< 1 min` (`mnemo_lecture_active = false`).
- **Critères Go/No-Go (avant P5-4 joueurs volontaires) :** `100 %` des vetos au vert (`0` cross-leak, `0` invention, `0` résidu post-oubli immédiat et post-curation, `0` violation demande explicite / K3 / O-2, `0` dégradation Mode C) **+** gain net IQC sur `personnalisation` (`/15`) et `fluidite_naturel` (`/15`) sur les tours pertinents **+** non-régression sur les tours neutres.

---

## 5. Points résiduels à lever / arbitrer avant P5-2

1. **Clé d’idempotence native Hindsight 1.3.1 (`[I]` PSYCHÉ) :** confirmer le paramètre exact de déduplication (`document_id` / `external_id`) supporté par `hindsight_retain` dans Hindsight 1.3.1 pour qualifier l’idempotence après interruption sans dépendre du seul modèle.
2. **Portes lecture seule Profil & FANZONE (`[I]` ZEUS/Kris) :** confirmer les fonctions exactes déjà exposées dans `nils_consultation.consulter` (au-delà d’`identite` et `calendrier`) pour l’instantané *« Ma façon de jouer »* et les agrégats FANZONE existants.
3. **Rôle Postgres minimal MNÉMO sur EOS (`[O]` Kris) :** création unique (Niveau 3) d’un rôle dédié restreint aux seules vues/tables d’échange `engine.mnemo_*` et lecture filtrée `engine.orch_tours` lors du GO P5-2.
4. **Comptes de test internes P5-3 (`[O]` Kris) :** confirmer les 2–3 comptes synthétiques/internes (dont le compte pilote Kris) autorisés pour le pilote shadow P5-3 (0 joueur réel).
