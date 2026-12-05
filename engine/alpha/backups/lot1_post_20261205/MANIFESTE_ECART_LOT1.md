# Exports n8n post-Lot 1 (P1 + P2 + P3) — Avertissement d'écart sources/n8n

- **Date d'export** : 2026-12-05 (lecture seule sur n8n, aucune publication).
- **Sauvegardes pré-Lot 1 intactes** : `engine/alpha/backups/lot1_ref_20261205/`.

## Versions exportées
- `NILS ENGINE — Conducteur RAC` (`MY2fCy2AQSrpmdli`) : `versionId=d855d0c4-c7de-435e-a79d-7d6559b9cba2` · `activeVersionId=d855d0c4-c7de-435e-a79d-7d6559b9cba2` · `nodes=61` · `pinData=false` → `MY2fCy2AQSrpmdli_Conducteur_RAC_post_lot1.json`
- `NILS ENGINE — Calendrier` (`YruyAHdECJrL0ir5`) : `versionId=eec6f90a-f98c-43cf-b44c-1d3de0254e15` · `activeVersionId=eec6f90a-f98c-43cf-b44c-1d3de0254e15` · `nodes=22` · `pinData=false` → `YruyAHdECJrL0ir5_Calendrier_post_lot1.json`
- `NILS ENGINE — Banc Multi-Tours QUALYS` (`1P0PhmPrmG4oVqoM`) : `versionId=15b850ed-01bb-44dc-8d29-ab1ec6558f98` · `activeVersionId=null (inactif/manuel)` · `nodes=11` · `pinData=false` → `1P0PhmPrmG4oVqoM_Banc_QUALYS_post_lot1.json`

## Écart connu avec les sources du dépôt (OBLIGATOIRE À RÉSORBER AVANT TOUTE RECONSTRUCTION)
Les optimisations du Lot 1 (**P1** : 5 adaptateurs `Code` → `Set` in-process, `If` `Appel calendrier ?`, désactivation passthrough E1/C5 ; **P2** : `Circuit court calendrier` déterministe + fast-path `Calendrier (direct)` dans RAC ; **P3** : `MNÉMO actif ?` + `Injecter MNÉMO`/`Injecter JEV` in-process dans le Banc QUALYS) ont été appliquées **directement dans n8n**.

> **ATTENTION** : Ne pas reconstruire ni republier `Conducteur RAC` (`MY2fCy2AQSrpmdli`) ou `Calendrier` (`YruyAHdECJrL0ir5`) depuis les sources `engine/conducteur/` tant que cet écart n'est pas résorbé.