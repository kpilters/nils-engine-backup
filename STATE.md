# STATE — État opérationnel NILS ENGINE & FACTORY (≤ 80 lignes)

**Date** : 05/12/2026 · **Mode** : ZEUS 2.0 natif Antigravity (`Z2-001` à `Z2-004`)

## 1. Environnement Alpha Live (`[V]`) — **QUALIFIÉ `ACCEPTE` PAR QUALYS**
- **Supabase Production** :
  - `FanZone` (`bsshyplwqurmsyvbvybz`, `nils_consultation` v1.2, toutes portes Profil/Agrégats déjà présentes `[V]`, 0 écriture métier).
  - `EOS` (`fidzgixyhabykqrpqjvs`, schéma `engine`) : socle + **Migration P5-2 MNÉMO déployée & qualifiée `[V]`** (`QUALIF_P5_2_ALL_GREEN`, rôle minimal `nils_mnemo` créé).
- **n8n Hostinger** (dossier `NILS-ENGINE`, `8DK6Rh33WtjUeNoj`) :
  - `NILS ENGINE — Chat` (`1kzt2G4HmUhRO21p`) : **Cycle 3 AVEC JEV publié** (`f596b86f`, 7 drapeaux v0.4, lecture MNÉMO non activée).
  - `NILS ENGINE — JEV Qualification` (`FM44CT2p6mnDTv8g`) : **Publié & consommé LIVE** (`jev_q17_alpha@1.14.0`).
  - `NILS ENGINE — Conducteur RAC` (`MY2fCy2AQSrpmdli`) : **v59bb53ad publiée** (`workflowsFromSameOwner`).
  - `NILS ENGINE — Banc Multi-Tours QUALYS` (`1P0PhmPrmG4oVqoM`) : **Opérationnel (inactif / manuel)**, prêt pour banc 50 tours et P5-3.

## 2. Progression IQC QUALYS (`engine/alpha/qualys/historique_iqc.jsonl`) `[V]`
- Cycle 0 : **`34/100`** (`BLOQUÉ`) → Cycle 2 sans JEV : **`85/100`** → Cycle 3 avec JEV : **`83/100`** (`ACCEPTE`).
- **FAC-Q2 Challenge Multi-Tours** : SANS JEV **`54/100`** → **AVEC JEV `88/100`** (`+34 pts IQC`).

## 3. Convergence MNÉMO — Plan P5-3 prêt
- **P5-2 clos** des deux côtés (PSYCHÉ `be1f37f` `4/4 PASS` + ZEUS `P5_2_EOS_MNEMO.sql` `QUALIF_P5_2_ALL_GREEN`).
- **Plan opérationnel P5-3 rédigé** : [PLAN_RACCORDEMENT_P5_3_v1.md](file:///c:/NILS/nils-engine/engine/alpha/mnemo/PLAN_RACCORDEMENT_P5_3_v1.md) (écart `PostgresContractStore` vs RPC `nils_mnemo` identifié avec Option A/B, portes FanZone vérifiées `[V]`, garde-fou `invalidation_seq` checkpoint, séquencement S1→S4).
- **MAÂT sous Hermes** : inscrit en roadmap future NILS FACTORY (`FAC-MAAT`, non lancé).
