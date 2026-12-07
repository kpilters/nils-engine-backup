# Index — État de référence NILS ENGINE (Clôture Sprint 1 — 2026-12-06)

Export complet des 9 workflows NILS ENGINE capturés en lecture seule après clôture du Sprint 1 (banc NIC court : `0` défaut critique, `0` défaut structurel sur 30 cas neufs / 46 tours, oubli `3/3` vérifié jusque dans le contenu envoyé au rédacteur).

## 1. Workflows n8n exportés

| Fichier | Workflow | ID | État | Version active / courante | Retour arrière | Nœuds | Taille | SHA-256 |
|---|---|---|---|---|---|---:|---:|---|
| `01_chat_1kzt2G4HmUhRO21p.json` | NILS ENGINE — Chat | `1kzt2G4HmUhRO21p` | actif | `ca8e68ac-597f-4a7d-b5ab-f7d9db31b66f` | `f596b86f` | 26 | 169569 o | `2527facf630cb6c60b70374832d7edc4738a1396c51544ea25b50419a2186cec` |
| `02_conducteur_rac_MY2fCy2AQSrpmdli.json` | NILS ENGINE — Conducteur RAC | `MY2fCy2AQSrpmdli` | actif | `60c116d2-7d3e-462d-b081-4c74e1defae5` | `7abbaa32` (Sprint 1 ter) · `ae592b25` (Sprint 1 bis) | 62 | 963967 o | `883af869a64ba5cb9fb406bc84bda4da0a56635e4913c99e659f7f5c7c69a462` |
| `03_calendrier_YruyAHdECJrL0ir5.json` | NILS ENGINE — Calendrier | `YruyAHdECJrL0ir5` | actif | `e7244917-de18-4779-be74-62b167bc94da` | `6f69aaf1` (Lot Saisons) · `f2f9e583` (Sprint 1 bis) | 22 | 195370 o | `802eef7002dfa977b35cbb93ef2ac4b41fcfe755bc0f1244394d86b45c2573f7` |
| `04_appels_o0MVV1XOixXN3S18.json` | NILS ENGINE — Appels | `o0MVV1XOixXN3S18` | actif | `67765e66-9579-4095-81b3-414132b67579` *(code identique à `6c551bba`)* | `6c551bba` (sauvegarde 06/12) | 12 | 23621 o | `5cdb9d2476189a569bc3af5c570ffe5f462f39699fdf037a3022317ef1429936` |
| `05_jev_FM44CT2p6mnDTv8g.json` | NILS ENGINE — JEV Qualification | `FM44CT2p6mnDTv8g` | actif | `d0b8f2ae-49ae-470b-aadb-f3ef25263454` | gelé (`d0b8f2ae`) | 4 | 8003 o | `fd830cd631b577545160010e19e7c44f091ecb2cc929cc066f59cd4370e0682a` |
| `06_banc_qualys_1P0PhmPrmG4oVqoM.json` | NILS ENGINE — Banc Multi-Tours QUALYS | `1P0PhmPrmG4oVqoM` | inactif (manuel) | `5734b8f9-3042-4c89-bf79-a46710de031b` | `c389b86b` (manuel) | 12 | 18804 o | `41716fd42ba2e0aa50dcfe3ace237ed074b8286e9ef1bec258cdf3df9898dfec` |
| `07_passerelle_TQj1bKR4fn6kao6t.json` | NILS ENGINE — Passerelle | `TQj1bKR4fn6kao6t` | actif | `4d14030e-b033-4437-b252-81b239dc4c85` | gelé (`4d14030e`) | 7 | 7354 o | `acf902d192ab6c17eca9bf76b75e2acbf606841a9070c0ae860b31a26e16d8f7` |
| `08_purge_X9Y7yvIS6DdjnMi1.json` | NILS ENGINE — Purge | `X9Y7yvIS6DdjnMi1` | actif | `dee738e6-4438-4dd3-b07f-4d9006b570c0` | initial (`dee738e6`) | 2 | 1552 o | `f98d221d91cd8977c013ae613fa4f559b3ce91ae69ec2ad684addbfcf8b6b9bf` |
| `09_banc_refus_WcoVpIX7S5ZWtOcS.json` | NILS ENGINE — Banc refus | `WcoVpIX7S5ZWtOcS` | inactif (manuel) | `ad6fc711-eb21-4c47-a51f-6aa912d9bf69` | initial (`ad6fc711`) | 8 | 5036 o | `3308b7e5adef101e2b72a96ac75ea1a55d5562a26d80a31e4b1b73d2e59cbdf2` |

## 2. Sécurité & Commits locaux (`main`, non poussés)

- **GUARDIAN** : gelé sur `39bed56`
- **JEV Qualification** : gelé sur `d0b8f2ae-49ae-470b-aadb-f3ef25263454` (`jev_q18_alpha@1.14.0`)
- **HEAD local** : `c0c5e11`
  - `c0c5e11` — Lot Saisons Calendrier (mois pleins + nettoyage lieu `S1B-003`)
  - `2b6a402` — Sprint 1 ter RAC (`CAL-10` dernier lieu + `S1B-054` `hors_golf` sans signal golf)
  - `2f94e09` — Sprint 1 bis complément (trace filtres + historique suites calendrier)
  - `18c227c` — Sprint 1 bis (`P43-021`, `P43-081`, `P43-051`, `OUBLI-1`, fidélité gabarit)
  - `945025a` — Sprint 1 (budget cumulé informatif partout `10 $` + verrous reprise/clarification/vide)

## 3. Journal des essais retirés

### 2026-12-07 — Retrait de l'essai Lot 2A restreint (`conseil_fiches` seul)
- **Décision MOA (Kris)** : classé « non concluant » après comparaison aveugle NIC (`40` paires) + cahier golfeur Kris (`8` paires) → **RETRAIT complet** de l'essai en Alpha.
- **Actions exécutées `[V]`** :
  1. **Passerelle** (`TQj1bKR4fn6kao6t`) : retrait de `JqIpFI3U1VUKSAih` des `callerIds` → retour à `YruyAHdECJrL0ir5,WcoVpIX7S5ZWtOcS` (`activeVersionId: 4d14030e-b033-4437-b252-81b239dc4c85`).
  2. **Appels** (`o0MVV1XOixXN3S18`) : code restauré octet pour octet depuis `04_appels_o0MVV1XOixXN3S18.json` (`6c551bba`, `WF.eos = null`, `eos_fiches = false`), republié en `67765e66-9579-4095-81b3-414132b67579` *(l'ancien ID `6c551bba` n'étant plus conservé dans l'historique n8n)*.
  3. **EOS Fiches** (`JqIpFI3U1VUKSAih`) : désactivé (`active: false`, non supprimé).
  4. **Base EOS** (`fidzgixyhabykqrpqjvs`) : script `01b_nils_consultation_eos_lot2a_RETOUR.sql` (`DROP SCHEMA IF EXISTS nils_consultation CASCADE;`) exécuté avec GO explicite de Kris (`schema_nils_consultation`: `1 → 0`, `schema_engine`: `1 → 1`, `public.conseil_fiches`: `166 → 166` lignes intactes).
- **Artéfacts conservés dans le dépôt pour reprise éventuelle** : `engine/alpha/eos_lot2a/` (SQL `01`, `01b`, `02`, candidats, protocole aveugle) et rapports ZEUS/NIC.

## 4. Sauvegarde hors site R1
- **Date** : `2026-12-07`
- **Dépôt GitHub de sauvegarde** : `https://github.com/kpilters/nils-engine-backup` (remote `backup`, à maintenir **Private** ; inclut `nils-engine` complet, `zeus-lab-expertise/` et `LISEZMOI.md`).
- **Branches L1/L2 Compétitions** : poussées sur `kpilters/NILS-V2` (`feat/l1-extraction-comprendre`, `feat/l2-route-interne` @ `8bd1bc8`).
- **Scan secrets préalable** : `0` secret réel (`559` commits `nils-engine`, `18` fichiers `zeus-lab/expertise`, `133` Ko diff L1/L2).
