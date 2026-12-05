# Matrice de prise en compte de l’avis PSYCHÉ & séquencement opérationnel (P5-1 v2)

**Date :** 04/12/2026 · **Auteurs :** ZEUS & ATHÉNA · **Source :** `P5_1_AVIS_PSYCHE_CONTRAT_ENGINE_MNEMO_v1.md` · **Contrat cible :** `CONTRAT_P5_1_ENGINE_MNEMO_v2.md` (`nils.mnemo.p5_1@2.0-convergence`)

---

## 1. Matrice de prise en compte des 7 corrections indispensables `[C]` et points `[V]`

| # | Recommandation PSYCHÉ | Prise en compte dans v2 | Mécanisme technique & statut |
|---|---|---|---|
| **C1** | Compteur monotone `invalidation_seq` + transaction SQL atomique pour toute écriture MNÉMO | **Intégré (§ 2.3 & § 3.3.1)** | `invalidation_seq bigint NOT NULL DEFAULT 0` ; `WHERE invalidation_seq = $seq_initial` sur passes courantes et republications ; commit atomique incluant `derniere_tour_id`, `dernier_traitement_le`, `traite_le` ; `ROLLBACK` sur écart. **`[Q]`** |
| **C2** | Double horodatage (`dernier_traitement_le` vs `updated_at`) | **Intégré (§ 2.3 & § 3.1)** | `dernier_traitement_le` avance à chaque passage ; `updated_at` ne change que lors d’une modification effective de `contenu_naturel` ou `status`. **`[O]`** |
| **C3** | Hygiène K3 (`calendrier_direct`) : stripping sur `reponse` seule, jamais exclusion du tour | **Intégré (§ 2.2.1)** | Stripping contacts/URLs sur `reponse` uniquement ; `message` toujours conservé. Vérifié `[V]` : `masque_memoire` sans tri hérité (`0` usage) et `texteConserve` ne retire que PII/UUID. |
| **C4** | `mnemo_evenements` auto-suffisant + distinction oubli explicite / correction factuelle / obsolescence | **Intégré (§ 2.2.3 & § 3.2)** | `payload_min` nettoyé + `tour_id` lisible ; invalidation immédiate (`NULL`) réservée à `oubli` et `correction_sensible` ; `correction_factuelle` sans vidage ; obsolescence en cycle courant. |
| **C5** | Instantané initial profil golfeur dès T1 + agrégats FANZONE existants sans sur-filtrage éditorial | **Intégré (§ 2.2.2)** | Accès initial *« Ma façon de jouer »* (`provenance: 'profil_declare'`) + agrégats FANZONE (`provenance: 'fanzone_mesure'`), absence FANZONE non bloquante. Portes `nils_consultation` exactes à confirmer **`[I]`**. |
| **C6** | Traitement séquentiel pilote + distinction oubli fonctionnel vs effacement définitif + 0 modif JEV | **Intégré (§ 1, § 3.1, § 3.2)** | 1 joueur à la fois, session Hermes neuve, banque forcée par `player_pseudo_id` ; distinction juridique explicitée ; détection d’oubli déterministe côté ENGINE (réutilisation motifs `C5` éprouvés), **0 modification de JEV**. |
| **C7** | Protocole QUALYS (aveugle, iso-conditions, multi-tours) + 4 garanties de fiabilité à qualifier | **Intégré (§ 3.3 & § 4)** | 3 précautions QUALYS + 3 profils P4 (`P4-DEV-02`, `P4-DEV-03`, `P4-SCELLE-01`) + Mode C ; 4 mécanismes techniques spécifiés (`document_id` Hindsight, watermark anti-hors-ordre, re-check oublis entre lots bornés, verrou à bail `engine.mnemo_verrou`), tous marqués **`[Q]`**. |
| **V-ENG** | Levée des points préalables ENGINE (`masque_memoire`, `texteConserve`, fenêtre immédiate) | **Vérifié / cadré (§ 2.2.1 & § 3.2)** | `masque_memoire` (`[V]` neutre, défaut `false`) et `texteConserve` (`[V]` PII/UUID uniquement) confirmés ; exclusion `masque_memoire = true` dans la fenêtre 6 tours (`ETAT.REQUETES.lire`) spécifiée **`[Q]`**. |

**Divergence résiduelle entre ZEUS et PSYCHÉ :** **aucune** (alignement 100 % sur l’architecture, la répartition des rôles, les 7 corrections et les limites de qualification).

---

## 2. Arbitrages résiduels (Kris + PSYCHÉ) avant GO P5-2

1. **PSYCHÉ — Clé d’idempotence Hindsight 1.3.1 :** confirmer si `hindsight_retain` accepte une clé de déduplication déterministe (`document_id` / `external_id`) pour garantir l’idempotence après crash sans dépendre du modèle.
2. **Kris — Portes FANZONE Profil & Agrégats :** confirmer les fonctions lecture seule existantes à exposer dans `nils_consultation.consulter` pour *« Ma façon de jouer »* et les agrégats FANZONE.
3. **Kris — Rôle Postgres minimal MNÉMO (Niveau 3) :** autoriser, au moment du GO P5-2, la création d’un rôle dédié sur EOS limité aux seules tables/vues `engine.mnemo_*` + lecture filtrée `engine.orch_tours`.
4. **Kris — Comptes de test internes P5-3 :** confirmer les 2 à 3 comptes de test internes autorisés pour le pilote shadow (zéro joueur réel).

---

## 3. Séquencement opérationnel proposé (zéro action engagée avant GO)

| Étape | Contenu | Prérequis | Sortie attendue |
|---|---|---|---|
| **1. Validation v2 (P5-1 clos)** | Relecture rapide par PSYCHÉ de `CONTRAT_P5_1_ENGINE_MNEMO_v2.md` + confirmation clé idempotence Hindsight + GO Kris | Dépôt v2 sur Drive partagé | Contrat P5-1 gelé + levée suspension P5-2 |
| **2. Socle & qualification technique (P5-2)** | Côté ENGINE : migration SQL `engine.mnemo_*` + rôle minimal + lecture sous drapeau `mnemo_lecture_active = false` + détection oubli déterministe + filtrage `masque_memoire` sur fenêtre 6 tours. Côté PSYCHÉ : promotion contrôlée profil pré-prod. | GO Kris P5-2 + revue GUARDIAN/SECURITY | Les **4 garanties techniques `[Q]`** qualifiées + `0` cross-leak + `0` régression `run_offline_tests.mjs` |
| **3. Pilote interne & QUALYS (P5-3)** | Exécution sur 2–3 comptes de test internes (0 joueur réel) + banc comparatif **QUALYS en aveugle** (`Mode A` sans vs `Mode B` avec MNÉMO + `Mode C` panne/rollback `< 1 min`) sur `P4-DEV-02`, `P4-DEV-03`, `P4-SCELLE-01`. | Étape 2 verte | Rapport QUALYS IQC avant/après consigné dans `historique_iqc.jsonl` + revue qualitative Kris |
| **4. Go / No-Go Pilote fermé (P5-4)** | Décision explicite de Kris sur la base des 6 invariants Go/No-Go et du verdict QUALYS. | Étape 3 `ACCEPTE` | Autorisation (ou ajustement) avant tout joueur volontaire |
