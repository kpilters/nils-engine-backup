> **COPIE EXPURGÉE** (GR-01 bis, 03/12/2026) : références de projets, identifiant de workflow et identifiants Drive remplacés par des repères. Ce n'est plus le texte original.

# 04 — Bancs de test existants

Aucun banc n'a été relancé pour cette passation (lecture seule, pas de base de test créée). Les résultats ci-dessous sont ceux **documentés**.

| Banc | Où | Ce qu'il vérifie | Résultat documenté | Statut |
|---|---|---|---|---|
| `banc_conversationnel.py <base>` | D:/outils (<ID_DRIVE_37>, 15 020 o, 16/11 18:22) | Via `psql` sur une base de TEST : le service rendu par le graphe selon l'intention (appels `kg_consulter`, chaîne question → cause → exercice, silences) | 32 contrôles à v3.1, 42/42 à v3.3 (doc 14) | ACTIF pour le graphe seul ; ne teste ni la détection d'intention ni le workflow n8n ; n'a pas été étendu au petit jeu (non vérifié) |
| `tests_v3.sql` | D:/outils | Invariants du socle v3 (statuts, plafonds, historique) | cité dans docs 07/14 | ACTIF |
| `tests_garde_fous.sql` | D:/outils | Garde-fous : doublons, plafonds, interdiction de servir du `propose` | cité dans doc 14 | ACTIF |
| `banc_lexique.py`, `banc_hors.py`, `jeu_test_hors_echantillon.py`, `jeu_test_putting.py` | D:/outils | Lexique (non appliqué) et jeux hors échantillon du putting | cités dans docs 05/11 | HISTORIQUE / NON VALIDÉ pour le lexique |
| 24_BANC_graphe_v1 | D: <ID_DRIVE_34> | 5 situations de mise en situation (G/S) sur le putting, critères d'acceptation | v1.1 : benchmarks chiffrés non servis | ACTIF (spécification) |
| Bancs petit jeu `__pjbanc1/2` | Cités dans `06_petit_jeu_suivi_reel.md` (P:) ; **scripts non retrouvés** | Banc du 19/11 sur le petit jeu, source des migrations `kg_petit_jeu_4_corrections_banc` et `kg_apparier_v1_*` | 65 % des questions du graphe ignorées en mode conseil ; défauts a/b/c proposés, non appliqués | NON VALIDÉ |
| Banc putting élite (19/11) | Commentaires v0.28 du workflow | D1… (appariement) | non documenté en dehors du code | NON VALIDÉ |
| Banc de mesures conversation | migration `banc_mesures_conversation_v1` (schéma `supervision`), `BANC_CONVERSATIONNEL_E1_preparation_2026-11-27.md` (autre chantier : dossier parent <ID_DRIVE_48>, id <ID_DRIVE_49>) | Mesures de tours de conversation | **Non lu** pour cette passation | Hors périmètre, à rapprocher |

## Défauts ouverts connus (source : 06_petit_jeu_suivi_reel, 19/11, non revérifiés)
1. Question du graphe ignorée en mode conseil (65 % des cas du banc).
2. Cause par défaut sans appariement (ex. `C-PJ-PEUR`, portant `a_ne_pas_conclure`).
3. Patch correctif a/b/c proposé, non appliqué.
4. « Sortie question » n'écrit pas `etat.kg`.
5. Benchmarks chiffrés v1.1 non servis.
