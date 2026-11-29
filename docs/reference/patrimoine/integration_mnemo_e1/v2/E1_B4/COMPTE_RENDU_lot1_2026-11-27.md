# Compte rendu du lot 1 du banc conversationnel E1 — 27/11/2026

**Statut : exécuté techniquement, NON qualifié fonctionnellement.** Les conversations n'ont pas été récupérées (exécutions manuelles non conservées, voir plus bas). Aucun scénario n'est déclaré validé.

## Ce qui est établi
- Appelant `OEwRQPincYgeh6m9`, conducteur v0.3.2-mem `crSYXfMwpLb9zhEN` (inchangé), GO `GO_E1_20261127_01`, mode réel, lot 1 (12 tours : E1-01, E1-02, E1-05, E1-06).
- Une première tentative (exécution 247670) a été refusée par le garde (« _ » dans le go_ref) avant toute écriture : 0 $, aucune ligne au registre.
- Exécution 247672 : statut succès, durée entre les deux lignes du registre : environ 65 s (19:04:19 → 19:05:24 UTC).
- Registre `nils_e1_registre_banc` (lignes conservées intégralement, ne pas supprimer) :

| id | lot | événement | go_ref | coût (USD) | arrêt | horodatage |
|---|---|---|---|---|---|---|
| 1 | 1 | demarre | GO_E1_20261127_01 | 0 | (vide) | 2026-11-27T19:04:19Z |
| 2 | 1 | termine | GO_E1_20261127_01 | 0,113254 | (vide) | 2026-11-27T19:05:24Z |

- Dépense de première passe : 0,113254 $ sur 1,50 $ (reste 1,386746 $) ; enveloppe cumulée 3 $ (reste 2,886746 $).
- Empreintes E1-13 v2 après le lot : les dix indicateurs `egal_*` sont à vrai ; séquence `nils_orch_tours_id_seq` = 88 ; comptes annexes journal 49 / registre 18 / signaux 0. Aucun écart avec l'avant (voir PREUVES_E1-13_avant_apres_lot1.md). Aucune écriture mémoire durable.

## Ce qui n'est PAS établi
- Le contenu des quatre conversations, les anomalies par tour, les coûts et latences par tour, les volumes mémoire par tour : non récupérables. Le rapport était produit par l'exécution, sans conservation ni sauvegarde ; l'outil de test n'a renvoyé que le statut.
- Aucune lecture humaine n'a eu lieu pour ce lot.
- Le générateur de jetons reste « non éprouvé en exécution ».

## Suite décidée par Kris (27/11, 20:11)
Ni réactivation de la rétention complète, ni abandon de la lecture du lot 1. Mise en place d'une sauvegarde expurgée ciblée et d'un mécanisme de rejeu explicite, soumis à SECURITY avant tout nouvel appel payant (voir NOTE_DEPOT_B4_2026-11-27.md). Lot 2 non lancé.
