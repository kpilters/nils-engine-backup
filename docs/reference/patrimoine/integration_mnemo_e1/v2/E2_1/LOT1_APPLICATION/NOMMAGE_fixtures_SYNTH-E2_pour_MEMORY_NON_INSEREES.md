# Nommage définitif des fixtures SYNTH-E2 — pour MEMORY (27/11/2026)

**Aucune insertion. Aucune donnée créée.** Nommage conçu pour être visible dans `mnemo_v_tours` après le lot 1 (aucun motif d'exclusion ne les touche) et conforme au futur garde de fiche (UUID canonique minuscule ou `_compte`, jamais de libellé `SYNTH-FICHE-*`).

| Élément | Règle | Exemples |
|---|---|---|
| Comptes (`membre_id`) | `SYNTH-E2-<lettre>` | `SYNTH-E2-A` (joueur à une fiche « moi »), `SYNTH-E2-B` (second joueur, isolation), `SYNTH-E2-C` (compte sans fiche), `SYNTH-E2-D` (compte familial : fiche « moi » + fiche enfant) |
| Fiches (`fiche_id`) | UUID v4 minuscule, préfixe lisible `e2<lettre>10000-0000-4000-8000-0000000000NN` ; `_compte` pour le niveau compte | `e2a10000-0000-4000-8000-000000000001`, `e2d10000-0000-4000-8000-000000000002` (enfant) |
| Sessions (`session_id`) | `s-e2-<lettre>-<fiche courte>` ; compte sans fiche : `s-e2-c-compte` | `s-e2-a-f1` |
| Références de lot (`go_ref`) | `GO_E2_<AAAAMMJJ>_<NN>` (unique, à contrôler avant tout banc : N8) | `GO_E2_20261128_01` |
| Identifiants de tours | laissés à la séquence (pas de plage réservée) ; la plage 9100001–9100099 reste interdite (exclue du lot 1) | — |
| Préfixe du pilote | `SYNTH-E2-` ; le pilote v2.4 doit être re-préfixé avant tout jeu | — |

À éviter : tout `session_id` commençant par `s-e1-` ou `synth-e1-`, tout membre ou fiche commençant par `synth-e1-` (exclus par le lot 1), tout libellé de fiche non canonique, toute majuscule dans un UUID. Les données E1, R2, R2G restent figées et distinctes (condition C8, prérequis 6).
