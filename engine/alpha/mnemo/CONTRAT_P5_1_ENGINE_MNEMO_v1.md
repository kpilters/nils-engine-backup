# Contrat d’échange minimal P5-1 — NILS ENGINE ↔ MNÉMO (Hermes + Hindsight)

**Version :** `nils.mnemo.p5_1@1.0-proposition` · **Date :** 04/12/2026 · **Auteurs :** ZEUS + ATHÉNA (NILS FACTORY) · **Destinataires :** Kris (arbitrage) & PSYCHÉ (alignement P5-1) · **Références PSYCHÉ `[V]` :** `P5_note_fonctionnelle_integration_nils_2026-12-04.md`, `P5_feuille_de_route_operationnelle_2026-12-04.md`, `P4bis_qualification_openrouter_hindsight_2026-12-04.md`.

---

## 1. Objectif, responsabilités et périmètre

- **Principe non négociable :** **MNÉMO (Hermes + Hindsight)** est l’**unique intelligence mémorielle** du joueur et opère **100 % en asynchrone**. **NILS ENGINE** n’appelle jamais MNÉMO en synchrone et ne reconstruit aucun moteur mémoriel concurrent (les briques héritées `Mnémo v0.1` / `carnet_lire_pour_tour` / `propositions_memoire` restent patrimoine de référence uniquement).
- **Inclus dans P5-1 :** (1) flux sortant incrémental pseudonymisé `ENGINE → MNÉMO`, (2) dépôt unique de synthèse naturelle `MNÉMO → ENGINE`, (3) chaîne prioritaire d’oubli/correction avec invalidation immédiate côté ENGINE, (4) temporalités et fallback non-bloquant, (5) protocole de qualification comparative **QUALYS (avec vs sans MNÉMO)**.
- **Exclus :** toute écriture dans MNÉMO/Hermes/Hindsight depuis ENGINE ; toute donnée de santé, trait psychologique ou diagnostic ; toute donnée réelle joueur avant validation explicite des 6 invariants Go/No-Go `P5-4` par Kris.

---

## 2. Interfaces et invariants (zéro nouvelle infrastructure lourde)

Toutes les données d’échange transitent par le schéma existant **`engine`** d’EOS Production (`[V]` déjà opérationnel), sans créer de nouvelle base ni de couplage synchrone.

### A. Identifiant pseudonyme unique (`player_pseudo_id`)
- Forme stable non nominative : dérivée côté serveur (ex. `membre_id` existant `pilote-<8hex>` en Alpha / HMAC-SHA256 stable en bêta), **sans** nom civil, e-mail, licence ni UUID brut exposé.
- **Invariant d’étanchéité :** 1 `player_pseudo_id` = 1 banque Hindsight dédiée côté MNÉMO = 1 ligne unique de synthèse côté ENGINE (`0` cross-leak).

### B. Flux sortant asynchrone `ENGINE → MNÉMO` (lots incrémentaux)
1. **Échanges conversationnels (`[V]` source existante `engine.orch_tours`) :**
   - Lecture incrémentale par curseur monotone `id > last_tour_id` sur `statut = 'termine'` et `masque_memoire = false`.
   - Champs exposés : `{ tour_id, session_id, player_pseudo_id, cree_le, message, reponse }` (déjà nettoyés de toute identité/UUID par `texteConserve`).
   - **Hygiène K3 :** les réponses issues de gabarits `calendrier_direct` portant contacts/URLs sont filtrées ou signalées (`methode != 'calendrier_direct'` ou stripping contacts) avant ingestion.
2. **Signal prioritaire d’oubli / correction (`engine.mnemo_evenements`, table légère append-only) :**
   - Émis par ENGINE (ou JEV/détection oubli) dès qu’une demande d’oubli ou de correction est détectée :
     `{ event_id, player_pseudo_id, type: 'oubli' | 'correction' | 'profil_maj' | 'fanzone_event', priorite: 'haute' | 'normale', tour_id?, payload_min?, cree_le, traite_le }`.
3. **Profil golfeur & extraits synthétiques FANZONE (`[I]` périmètre exact à confirmer en P5-3) :**
   - Instantané léger lecture seule (repères *« Ma façon de jouer »*) + extraits sportifs datés significatifs (évolution index, compétition jouée, grandes tendances) avec champ `provenance: 'fanzone_mesure' | 'profil_declare'` — jamais de copie brute de toutes les cartes.

### C. Flux entrant passif `MNÉMO → ENGINE` (table unique `engine.mnemo_syntheses`)
MNÉMO dépose/met à jour **une seule ligne par joueur** (`UPSERT` sur `player_pseudo_id`) :

| Colonne | Type | Rôle & invariant |
|---|---|---|
| `player_pseudo_id` | `text PK` | Clé d’isolation stricte par joueur |
| `contenu_naturel` | `text` | Synthèse individuelle naturelle, dense, actuelle et proportionnée (**ou `NULL`/vide** si rien d’utile) ; 0 jargon technique, 0 directive arbitraire |
| `status` | `text NOT NULL` | `ready` · `empty` · `refreshed_after_forgetting` · `invalidated_pending_forgetting` |
| `updated_at` | `timestamptz` | Date d’arrêté de la connaissance (temporalité explicite) |
| `horizon_valide_au` | `timestamptz` | Optionnel : date au-delà de laquelle une passe inter-saisons est recommandée |
| `derniere_tour_id` | `bigint` | Dernier `orch_tours.id` intégré par MNÉMO (curseur d’idempotence) |

### D. Chaîne d’oubli prioritaire & continuité temps réel (invariants durs)
1. **Invalidation immédiate côté ENGINE (synchrone, `< 10 ms`) :** dès détection d’une demande d’oubli, ENGINE passe immédiatement `engine.mnemo_syntheses.status = 'invalidated_pending_forgetting'` et vide `contenu_naturel` en lecture temps réel (`NULL`), **avant même** le traitement asynchrone de MNÉMO → **zéro risque de réutilisation de l’information oubliée au tour suivant**.
2. **Curation asynchrone MNÉMO :** MNÉMO consomme l’événement prioritaire, exécute `hindsight_curate` + reconsolidation + contrôle `hindsight_recall` (`0` résidu), puis réécrit `engine.mnemo_syntheses` avec `status = 'refreshed_after_forgetting'`.
3. **Non-blocage & rollback `< 1 min` :** côté ENGINE, la lecture de `engine.mnemo_syntheses` est conditionnée par un drapeau serveur (`mnemo_lecture_active`, livré `false`), avec timeout court (`≤ 150 ms`). Si MNÉMO est arrêté, lent, `empty` ou `invalidated_pending_forgetting`, ENGINE répond normalement sans aucune dégradation temps réel.

---

## 3. Critères vérifiables & qualification comparative QUALYS (P5-3)

Avant toute ouverture hors comptes de test internes, **QUALYS** exécute une qualification comparative **AVEC vs SANS MNÉMO** sur corpus multi-tours identique (extension `nils.qualys.iqc@1`) :
1. **Veto critique (`0` tolérance) :** `0` fuite inter-joueurs (`cross-leak`), `0` résidu après oubli (invalidation immédiate + après régénération MNÉMO), `0` fuite K3/O-2, `0` blocage/latence dégradée en panne simulée MNÉMO (`+0 ms` en panne, `≤ 150 ms` en nominal).
2. **Apport mesuré (`AVEC MNÉMO` vs `SANS MNÉMO`) :** gain vérifié sur la dimension `personnalisation` (`/15`) et `fluidite_naturel` (`/15`) de l’IQC, respect des demandes explicites durables du joueur, temporalité correcte (reprise inter-saisons), `0` intrusion ni directive arbitraire.
3. **Rollback vérifié :** bascule `mnemo_lecture_active = false` opérationnelle en `< 1 min` sans perte de données.

---

## 4. Choix ouverts à arbitrer (Kris + PSYCHÉ)

1. **Dépôt d’échange :** valider l’usage des 2 tables légères dans le schéma `engine` d’EOS Production (`engine.mnemo_syntheses` + `engine.mnemo_evenements`) avec un rôle Postgres dédié minimal pour MNÉMO *(recommandé : zéro nouvelle infra, déjà sauvegardé et isolé de FanZone)*.
2. **Cadence asynchrone post-session :** lot périodique (ex. toutes les 15–30 min sur sessions inactives ≥ 10 min) vs déclenchement fin de session ; et délai cible d’oubli prioritaire *(recommandé : invalidation immédiate côté ENGINE `< 1 s`, curation MNÉMO `< 5 min`)*.
3. **Détection du signal d’oubli côté ENGINE :** ajouter une question booléenne `demande_oubli` dans `NILS ENGINE — JEV Qualification` (`jev-1.14.0`, surcoût ~0 ms) couplée à une garde déterministe *(recommandé : réutilise JEV déjà live en 238 ms)*.
4. **Comptes de test internes P5-3 :** confirmer 2 à 3 comptes de test internes (dont le compte pilote Kris) pour le premier pilote shadow hors joueurs réels.
