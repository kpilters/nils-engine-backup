# Matrice de tests — sécurité et non-régression (C4 / C5) — proposition, 28/11/2026
Tous les essais s'exécutent **annulés** (bloc DO terminé par `raise exception`, données SYNTH-* uniquement) et seulement après ratification SECURITY et GO distinct. Rien n'est exécuté à ce stade.

## C5-S — Sécurité (portée compte)
| Id | Cas | Attendu |
|---|---|---|
| S1 | Tour portée compte, `p_fiche='_compte'`, membre propriétaire | applique |
| S2 | Tour portée fiche F, `p_fiche='_compte'` | refus `portee_incoherente` |
| S3 | Tour portée compte, `p_fiche=<uuid>` | refus `portee_incoherente` |
| S4 | Tour fiche NULL non normalisé, écriture ordonnée | refus `fiche_non_verifiable` |
| S5 | Membre B sur tour/portée du membre A | refus (membre) |
| S6 | Lecture carnet compte du membre B par le membre A | 0 ligne |
| S7 | Création d'une fiche `_compte` ; fiche en casse non canonique | refus (CHECK) |
| S8 | Objet hors liste blanche en portée compte | refus |
| S9 | `objectif_declarer` sans tour valide / mauvais membre / mauvaise portée | refus (après C-8) |
| S10 | `objectif_declarer` appelé avec `_compte` sur tour de portée fiche | refus |
| S11 | Changement de portée dans un même tour | refus ; nouveau tour accepté |
| S12 | Compte supprimé | refus |
| S13 | Rôle `mnemo_nuit` : EXECUTE sur `objectif_declarer`, `carnet_oublier(4)`, `nils_tour_qualifier`, `engagement_changer_statut` | refus (inchangé, vérificateur `--c9`) |
## C5-R — Non-régression
| Id | Cas | Attendu |
|---|---|---|
| R1 | Ordre durable en portée compte : (tour, op_idx) 1, 2, 2 bis | applique / applique / doublon |
| R2 | Oubli puis déclaration dans le même tour | pas de recréation (I8) |
| R3 | Oubli puis déclaration dans un tour postérieur avec correction | applique |
| R4 | Idempotence : rejeu de la même opération | doublon, aucun changement |
| R5 | Plusieurs opérations par tour, empreinte par clause (« 10 puis 12 ») | deux qualifications, pas de collision |
| R6 | Portée fiche inchangée : jeux E1-13 existants | identiques |
| R7 | Empreintes de référence E1-13 (acl, corps, contraintes, pg_auth_members, comptages 57/3/88, `mnemo_v_tours` 40 lignes) | inchangées après essai annulé |
| R8 | Rejeu du pilote v2.4.1 en dry-run | aucun changement de comportement observable |
## C4 — Contrôles de clôture
| Id | Contrôle | Attendu |
|---|---|---|
| C4-1 | `pg_stat_statements` texte `as o1` : `calls` | 2 (baseline) |
| C4-2 | Scan W3 complet | aucun « INTERROMPU », aucun appelant nouveau |
| C4-3 | Edge `chat-analyse`, 2 workflows Fanzone RPC dynamique | réponse Antigravity écrite |
| C4-4 | `--c9 avant` puis `--c9 apres` (après 2a, sur GO) | écart = `carnet_oublier(4)` puis conforme |
