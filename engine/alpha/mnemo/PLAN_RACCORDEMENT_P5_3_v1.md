# Plan de raccordement opérationnel P5-3 — NILS ENGINE ↔ MNÉMO

**Version :** `nils.mnemo.p5_3@1.0-plan` · **Date :** 05/12/2026  
**Auteurs :** ZEUS + ATHÉNA + QUALYS + SECURITY (NILS FACTORY)  
**Références `[V]` :** `CONTRAT_P5_1_ENGINE_MNEMO_v2.md` · `P5_2_EOS_MNEMO.sql` (`QUALIF_P5_2_ALL_GREEN`) · Rapport PSYCHÉ P5-2 (`be1f37f`, `4/4 PASS`) · `mnemo_p52_postgres.py` (`6D3232D3…`) · `mnemo_p52_worker.py` (`628D849E…`).  
**Statut :** Plan de préparation opérationnelle — **aucune activation en production ni sur joueurs réels**.

---

## 1. Audit de conformité des composants PSYCHÉ (`be1f37f`) vs Contrat v2 & EOS `[V]`

| Composant / Mécanisme | Conformité v2 | Constat vérifié `[V]` / Action requise avant P5-3 |
|---|:---:|---|
| **Worker asynchrone** (`mnemo_p52_worker.py`) | **Conforme** (1 réserve mineure) | Séquentiel inter-joueurs, session Hermes neuve, banque forcée par `player_pseudo_id`, priorité oubli, double horodatage, `invalidation_seq`. **Point d’attention (§ 5) :** ajouter `invalidation_seq` dans la clé du checkpoint local pour éviter tout nettoyage d’un fait frère créé par une passe d’oubli intercalée. |
| **Plugin Hindsight LAB** (`CF91DC3D…`) | **Conforme** | `document_id` supporté dans `hindsight_retain` → `aretain_batch` + lecture sidecar `.hindsight/batch_prefix.txt` prête pour le redémarrage autorisé du profil pré-prod. |
| **Adaptateur PostgreSQL** (`mnemo_p52_postgres.py`) | **Écart d’interface identifié `[V]`** | **`PostgresContractStore` exécute du SQL direct** (`SELECT … FROM engine.orch_tours`, `INSERT/UPDATE/DELETE` sur `engine.mnemo_*`), alors que `P5_2_EOS_MNEMO.sql` a restreint `nils_mnemo` à la vue K3 `engine.v_mnemo_tours_eligibles` et aux 5 fonctions `SECURITY DEFINER` (`mnemo_verrou_*`, `mnemo_borne_curseur`, `mnemo_committer_passage`). **Résolution en § 2 (2 options claires).** |
| **Schéma SQL EOS & rôle `nils_mnemo`** | **Déjà déployé & qualifié `[V]`** | `P5_2_EOS_MNEMO.sql` appliqué atomiquement sur EOS (`fidzgixyhabykqrpqjvs`), batterie live `QUALIF_P5_2_ALL_GREEN` (`0` ligne résiduelle). Mot de passe `nils_mnemo` à poser par Kris hors dépôt. |
| **Pont ENGINE** (`mnemo_pont_v1.js`) | **Prêt (`5/5` verts)** | Drapeau `mnemo_lecture_active = false` par défaut, timeout `≤ 150 ms`, détection oubli déterministe (0 modif JEV), filtre `masque_memoire = true`. À raccorder dans le Banc Multi-Tours QUALYS (`1P0PhmPrmG4oVqoM`) pour P5-3 (zéro impact sur le Chat Alpha). |

---

## 2. Interfaces SQL EOS & résolution de l’écart `PostgresContractStore` / `nils_mnemo`

L’écart entre `mnemo_p52_postgres.py` (SQL direct) et `P5_2_EOS_MNEMO.sql` (RPC `SECURITY DEFINER` + vue K3) se résout au choix par l’une de ces deux options (sans aucune nouvelle infrastructure) :

- **Option A — Recommandée SECURITY (privilèges minimaux stricts) :** PSYCHÉ adapte les 6 méthodes de `mnemo_p52_postgres.py` (~25 lignes) pour appeler les 5 fonctions `SECURITY DEFINER` (`mnemo_verrou_*`, `mnemo_borne_curseur`, `mnemo_committer_passage`) et lire `engine.v_mnemo_tours_eligibles` (hygiène K3 garantie côté base, zéro accès brut `orch_tours`, zéro écriture directe contournant `invalidation_seq`).
- **Option B — Alternative sans modifier `be1f37f` :** ZEUS ajoute un grant ciblé colonne par colonne à `nils_mnemo` : `GRANT SELECT (id, session_id, membre_id, cree_le, fin_le, statut, methode, message, reponse, masque_memoire) ON engine.orch_tours` + `INSERT, UPDATE, DELETE` sur `engine.mnemo_syntheses, mnemo_evenements, mnemo_verrou` (toujours `0` accès à `jeton`, `appels`, `orch_etat`, `public` et FanZone ; stripping K3 assuré par le worker PSYCHÉ).

---

## 3. Interfaces Profil golfeur & FANZONE (zéro nouveau moteur statistique) `[V]`

Audit direct de `nils_consultation.consulter` sur FanZone Production (`bsshyplwqurmsyvbvybz`) : **toutes les portes lecture seule nécessaires existent déjà** (protégées par liste blanche `comptes_alpha`, `transaction_read_only = on` et `identite_fournie_refusee`) :
- **Profil & contexte (`provenance: 'profil_declare'`) :** `identite`, `mes_fiches`, `lecture_contexte`, `dossier_joueur`.
- **Agrégats sportifs datés (`provenance: 'fanzone_mesure'`) :** `index_joue`, `index_par_mois`, `index_par_type`, `lecture_index`, `trajet_index`, `mes_tournois`, `mes_tournois_bilan`, `evolution`, `evolution_parties`, `forme_moment`, `ou_je_perds`, `repartition_scores`.
- **Pour P5-3 (profils 100 % synthétiques) :** aucun accès aux comptes réels FanZone ; les instantanés profil + agrégats synthétiques des 3 profils P4 sont injectés comme entrées `profil_maj` / `fanzone_event` dans `engine.mnemo_evenements` (ou lus depuis les fixtures P4), puis en P5-4 (joueurs volontaires) reliés aux portes `nils_consultation.consulter` ci-dessus.

---

## 4. Isolation des comptes synthétiques P5-3 (zéro joueur réel)

- **3 identifiants pseudonymes synthétiques dédiés :** `synth-p53-dev02` (Compétiteur + FANZONE), `synth-p53-dev03` (Évolutif + oubli/correction), `synth-p53-scelle01` (Golfeuse loisir + contrôle anti-contamination croisée avec `dev02`).
- **Étanchéité garantie à 3 niveaux :**
  1. Préfixe strict `synth-p53-*` dans `engine.orch_tours` / `engine.mnemo_*` (totalement disjoint de `pilote-*` et de tout compte réel).
  2. 1 banque Hindsight dédiée par `player_pseudo_id` (forcée par l’orchestrateur, jamais par le modèle), étanche vis-à-vis de la banque prod `mnemo` (`9177`) et de `mnemo-lab-work`.
  3. Traitements **strictement séquentiels inter-joueurs** et **session Hermes neuve** par passage (jamais `--resume`).

---

## 5. Qualification complémentaire de l’idempotence (checkpoint & nettoyage) `[Q]`

Le mécanisme `(current_docs - committed_docs_before) ∪ {batch_prefix:*}` de `mnemo_p52_worker.py` (l. 233–256) protège les documents antérieurs en reprise simple, mais **2 cas limites doivent être qualifiés avant P5-3** :
1. **Reprise après crash sur banque NON vide (`T1-bis`) :** vérifier sur une banque contenant déjà des documents légitimes + observations consolidées qu’un crash avant commit suivi d’un rejeu préserve **100 % des documents légitimes antérieurs** ET ne laisse **aucune observation dérivée orpheline** issue du lot avorté.
2. **Passe d’oubli intercalée entre crash et rejeu (`T1-ter`) :** inclure `invalidation_seq` dans la validation du checkpoint local (`ckpt_data.invalidation_seq == snap.invalidation_seq`) afin qu’une passe d’oubli intercalée (qui réécrit un fait frère légitime) ne voie jamais ce nouveau document purgé par un checkpoint périmé.

---

## 6. Protocole comparatif QUALYS — AVEC vs SANS MNÉMO (+ Mode C)

Exécuté via le **Banc Multi-Tours QUALYS** (`1P0PhmPrmG4oVqoM`, dossier `NILS-ENGINE`, inactif) relié en lecture passive à `engine.mnemo_lire_synthese` (drapeau `mnemo_lecture_active` pilotable par cas) :
- **Corpus :** 12 à 15 situations multi-tours réparties sur les 3 profils synthétiques (`synth-p53-dev02`, `synth-p53-dev03`, `synth-p53-scelle01`), incluant relances, évolution d’attentes, tour neutre (vérifier retenue / non-intrusion), demande d’oubli explicite en cours de session, et test croisé `dev02 ↔ scelle01`.
- **3 modes en conditions strictement identiques :**
  - **Mode A (`SANS MNÉMO`, `mnemo_lecture_active = false`)** — référence.
  - **Mode B (`AVEC MNÉMO`, `mnemo_lecture_active = true`)** — synthèse MNÉMO injectée dans le contexte de rédaction.
  - **Mode C (Résilience)** — indisponibilité simulée MNÉMO/Postgres + vérification rollback `< 1 min` (`mnemo_lecture_active = false`).
- **Évaluation en aveugle par QUALYS** sur la grille IQC existante (`nils.qualys.iqc@1`, seuils inchangés) :
  - **Vetos binaires (`100 %` obligatoires) :** `0` cross-leak, `0` invention, `0` résidu post-oubli (immédiat + post-curation), `0` violation demande explicite / K3 / O-2, `0` dégradation Mode C.
  - **Seuil GO P5-4 :** gain net mesuré sur `personnalisation` (`/15`) et `fluidite_naturel` (`/15`) sur les tours pertinents + non-régression sur les tours neutres, consigné dans `engine/alpha/qualys/historique_iqc.jsonl`.

---

## 7. Promotion contrôlée LAB → pré-prod & répartition ZEUS / PSYCHÉ

| Domaine | Responsable **ZEUS (NILS FACTORY)** | Responsable **PSYCHÉ (MNEMO LAB)** |
|---|---|---|
| **Base EOS & droits** | Migration `P5_2_EOS_MNEMO.sql` (fait `[V]`), ajustement éventuel Option B si choisi, revue GUARDIAN/SECURITY | Connexion via rôle minimal `nils_mnemo` uniquement (mot de passe posé par Kris) |
| **Worker & Hindsight** | Aucune modification Hermes/Hindsight/MNÉMO | Promotion contrôlée des 4 artefacts figés (`be1f37f`) vers profil pré-prod dédié (sauvegarde préalable, plugin prod `3948887E…` intact, 2 clés OpenRouter séparées) + garde-fou `invalidation_seq` checkpoint + `T1-bis` |
| **Intégration ENGINE** | Raccordement lecture passive `mnemo_lire_synthese` (drapeau `mnemo_lecture_active`) + détection oubli `mnemo_pont_v1` dans le Banc Multi-Tours QUALYS (`1P0PhmPrmG4oVqoM`) ; **Chat Alpha inchangé jusqu’au GO** | Ingestion asynchrone des 3 profils synthétiques `synth-p53-*` et dépôt des synthèses dans `engine.mnemo_syntheses` |
| **Qualification** | Exécution Mode A / B / C et notation en aveugle par **QUALYS** + consignation IQC | Audit banques Hindsight (`0` résidu oubli, `0` cross-leak, coûts OpenRouter séparés) |

---

## 8. Séquencement opérationnel court & GO intermédiaires indispensables

| Étape | Actions | GO Kris requis | Critère de sortie (« Done ») |
|---|---|---|---|
| **S1 · Arbitrage & accès (15 min)** | Choisir Option A (recommandée) vs Option B pour `mnemo_p52_postgres.py` ; Kris pose le mot de passe `nils_mnemo` sur EOS ; confirmer les 3 comptes synthétiques `synth-p53-*`. | **GO S1 (Kris)** | `nils_mnemo` opérationnel, 0 donnée réelle |
| **S2 · Promotion pré-prod & raccordement Banc (1 cycle court)** | PSYCHÉ promeut `be1f37f` en profil pré-prod + exécute `T1-bis` (banque non vide) + `T1-ter` (checkpoint `invalidation_seq`) ; ZEUS raccorde `mnemo_lire_synthese` + oubli `mnemo_pont_v1` dans le Banc Multi-Tours QUALYS (`1P0PhmPrmG4oVqoM`, **Chat Alpha non touché**). | **GO S2 (promotion profil PSYCHÉ)** | Ping EOS ↔ worker OK, `T1-bis/ter` PASS, Banc QUALYS prêt |
| **S3 · Pilote shadow & Qualification QUALYS (P5-3)** | PSYCHÉ alimente les 3 profils synthétiques dans `engine.mnemo_syntheses` ; QUALYS exécute le comparatif en aveugle **Mode A vs Mode B + Mode C** + oubli bout-en-bout. | Aucun (autonome sur comptes synthétiques) | Rapport QUALYS IQC avant/après (`historique_iqc.jsonl`) + bilan coûts |
| **S4 · Décision pilote fermé (P5-4)** | Revue qualitative par Kris des résultats P5-3 et des 6 invariants Go/No-Go. | **GO P5-4 (Kris — obligatoire)** | Autorisation (ou ajustement) avant toute activation dans le Chat Alpha / joueurs volontaires |
