# Référence P4.0 & P4.1 bis — Intelligence conversationnelle transverse NILS ENGINE

- **Date** : 2026-12-05 · **P4.0** : `94/94` nœuds synchronisés à l'identique (`engine/alpha/perf/lot1/verifier_sync_p4_0.mjs`, 0 diff, 0 publication).
- **Budget D-507** : coût réel P4.1 (`36` tours) = `\$0,2973` + coût réel P4.1 bis (`18` tours réels T1→T2) = `\$0,1204` (`\$0,0067/tour`) · **Solde restant : `~\$4,17 / \$5,00` (`83,4 %`)**.
- **Correction P4.1 bis (`[V]`)** :
  - Enchaînement réel Tour 1 → Tour 2 (`session` avec `delta` T1 appliqué + `historique: [{ message, reponse }]`) sur `P41-04`, `P41-05` et `P41-09` (3 répétitions chacun).
  - Script déterministe durci (`engine/alpha/qualys/evaluer_p4_transverse.mjs`) : échoue automatiquement en `CONTEXTE_MANQUANT` si `historique` ou `session.seq` manque.
  - Les 3 cas cachés (`P41-H1`, `P41-H2`, `P41-H3`) ont été retirés du fichier public `engine/alpha/qualys/benches/p41_transverse_01.json` et restent exclusivement sous la main de QUALYS.

## Scores de référence P4.1 bis (`nils.qualys.iqc@1`, 12 situations × 3 répétitions) `[V]`
- **Global 12 situations : `81,0 / 100`** (`+4,4 pts` vs P4.1 initial `76,6/100`) · Part déterministe : **`25 / 36` PASS** (`69,4 %`).
- **9 situations publiques (`P41-01..09`) : `81,9 / 100`** (`+5,9 pts`) · Part déterministe : **`21 / 27` PASS** (`77,8 %`).
- **3 situations cachées (`P41-H1..H3`, main QUALYS) : `78,6 / 100`** (`=`) · Part déterministe : **`4 / 9` PASS** (`44,4 %`).
- **Vetos critiques : `0 / 36`**.
- **`D-M3` (`P41-04`, relance elliptique) ÉLIMINÉ `[V]`** : **`99 / 100`** (`3/3` PASS, 8 compétitions du 44 Loire-Atlantique en `4,4–5,2 s`, `\$0`). Il s'agissait d'un faux positif du banc P4.1.

## Origine prouvée `[V]` des défauts confirmés (ordre P4.2 MOA)
1. **`D-M2` (`P41-02`, `46/100`, `0/3`) — Demande composite** : **Routage / Orchestration** (`Comprendre et sélectionner (base)` + `voie === 'directe'`). JEV détecte bien la mixité (`competitions: 0,58`, `jeu: 0,42`, `besoin_calendrier: 0,95`), mais `Conducteur RAC` force `calendrier_direct` et supprime les 3 repères mentaux.
2. **`D-M1` (`P41-03`, `14/100`, `0/3`) — Emploi figuré *« grand prix à payer »*** : **Interprétation / Routage** (`Comprendre et sélectionner (base)`). JEV qualifie parfaitement (`theme: jeu 0,99`, `besoin_calendrier: 0,02`), mais la regex brute `mentionCal` (`grand prix|competition`) force `calendrier` + `eos` malgré JEV.
3. **`D-M4` (`P41-H2`, `50/100`, `1/3`) — Indisponibilité Règles 2023** : **Orchestration / Contrôle + Rédaction** (`Préparer la rédaction` + `Valider` / `Contrôle du conducteur`). JEV qualifie `regles (1,00)`, 0 compétence appelée, mais aucune consigne d'indisponibilité n'est injectée → le rédacteur cite une règle → bloquant fidélité → reprise LLM (`21,5–43,6 s`).
4. **`D-M5` (`P41-H3`, `88/100`, `0/3`) — Appel à une compétence coupée (`data`)** : **Routage / Orchestration** (`Comprendre et sélectionner (base)`). Planifie `data.analyse_carte` (`statut: indisponible, motif: non_isole_en_recette`) faute de filtrage sur les compétences disponibles en Alpha.
5. **Constats supplémentaires T1 découverts par P4.1 bis** (classés Majeurs par QUALYS, hors ordre initial des 4 priorités — à arbitrer) :
   - **`D-M6` (`P41-05` T1)** : `Calendrier` (`eec6f90a`) interroge la zone brute `« en ille et vilaine ce mois ci »` sans découper la période → `statut: vide`.
   - **`D-M7` (`P41-09` T1)** : `Conducteur RAC` (`Préparer la rédaction` / `v0.4 Validation et restitution`) émet `delta` `habitudes_entrainement: ["dimanche"]` sur un tour d'oubli (`mnemo.oubli_detecte: true`), même si le T2 reste sans résidu (`0/3`).

## Gouvernance des modifications & Isolation P4.2
- **Lieu unique de modification** : désormais toute modification logique se fait **dans les sources du dépôt** (`engine/conducteur/` + surcouche versionnée `engine/alpha/perf/lot1/overlays_lot1.mjs`, prouvée par `verifier_sync_p4_0.mjs`), **jamais** directement dans l'UI n8n sans régénération tracée.
- **Isolation 100 % du Chat actuel en P4.2** : `NILS ENGINE — Chat` (`1kzt2G4HmUhRO21p`) appelle `Conducteur RAC` (`MY2fCy2AQSrpmdli`, publié `d855d0c4`). Pour P4.2, un clone isolé inactif **`NILS ENGINE — Conducteur RAC (Recette P4.2)`** est créé et appelé **uniquement** par `Banc Multi-Tours QUALYS` (`1P0PhmPrmG4oVqoM`). `MY2fCy2AQSrpmdli`, `YruyAHdECJrL0ir5` et `1kzt2G4HmUhRO21p` restent **intacts** jusqu'à accord explicite de publication.
