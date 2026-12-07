# NILS ENGINE — Sauvegarde R1 (`kpilters/nils-engine-backup`)

1. **Code et exports** : `git clone https://github.com/kpilters/nils-engine-backup.git nils-engine` (inclut l'historique complet `main`, les exports `engine/alpha/backups/sprint1_ref_2026-12-06/`, les candidats `eos_lot2a/` et `greffe_l4/`, et `zeus-lab-expertise/`).
2. **Branches L1/L2 Compétitions** : disponibles sur `kpilters/NILS-V2` (`feat/l1-extraction-comprendre`, `feat/l2-route-interne` @ `8bd1bc8`).
3. **Workflows n8n** : ré-importer les 9 JSON de `engine/alpha/backups/sprint1_ref_2026-12-06/` sur l'instance n8n cible.
4. **Credentials n8n** : aucun secret n'est stocké ici ; recréer manuellement les 4 credentials listées dans `engine/alpha/backup_r1/INVENTAIRE_CREDENTIALS_N8N.md` (`EOS — nils_engine`, `FanZone — nils_passerelle`, `OpenAI NILS recette`, `Header JEV`).
5. **Base EOS (`engine`)** : ré-appliquer `engine/alpha/bases/ALPHA_EOS.sql` ; les tables métier `public.*` relèvent des sauvegardes natives Supabase.
