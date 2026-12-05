# Bilan consolidé — Lot 1 Performance (P1 + P2 + P3)

- **Date** : 2026-12-05 · **Backups référence** : `engine/alpha/backups/lot1_ref_20261205/`
- **Versions actives** : `Conducteur RAC` (`d855d0c4`), `Calendrier` (`eec6f90a`), `Banc QUALYS` (`1P0PhmPrmG4oVqoM`)
- **Préservation** : JEV (`FM44CT2p6mnDTv8g`), MNÉMO/PSYCHÉ (`5d70adb`), modèles de rédaction et `NILS ENGINE — Chat` (`1kzt2G4HmUhRO21p`) intacts (0 activation joueurs réels).
- **Verdicts indépendants `[V]`** :
  - **QUALYS** : **`ACCEPTE`** (`IQC Mode B = 95,5/100`, Δ `+0,1 pt` vs pré-Lot 1, `0` veto, `0` régression).
  - **GUARDIAN** : **`VALIDE AVEC POINTS D'ATTENTION`** (`0` Critique `D-491`).

## Résultats mesurés (`T0` → `P1` → `P2` → `P3`)
- **Solo Rédigé AVEC MNÉMO (`P53-02 B`)** : `8 046 ms` → **`5 970 ms`** (`-25,8 %`, < 6 s).
- **Solo Direct Calendrier (`P53-03 B`)** : `2 999 ms` → **`1 833 ms`** (`-38,9 %`, < 2 s, `0 $` LLM).
- **Charge 4 simultanés (`P2`)** : Rédigé Médiane **`6 868 ms`** (P95 `7 431 ms`, `-51 %`) · Direct Médiane **`2 954 ms`** (P95 `2 981 ms`, `-77 %`).
- **Charge 6 simultanés (`P3` vs `T0`)** : Rédigé Médiane `13 937 → 10 553 ms` (P95 `17 286 → 12 269 ms`, `-24 %/-29 %`) · Direct Médiane `12 990 → 5 896 ms` (P95 `15 421 → 6 108 ms`, `-55 %/-60 %`).
- **Coûts** : `\$0,0063–0,0073/tour` sur hit cache rédigé (moyenne `\$0,0088/tour`) · **`\$0,0000/tour`** sur Calendrier direct simple.
