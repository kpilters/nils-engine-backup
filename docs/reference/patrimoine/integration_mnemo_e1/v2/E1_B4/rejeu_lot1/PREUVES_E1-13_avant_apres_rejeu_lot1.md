# E1-13 v2 — avant / après le rejeu du lot 1 (27/11/2026, lecture seule)
Requête : SQL_E1-13 v2 (dépôt E1_B3), `begin read only … rollback`. Valeurs de référence : celles de PREUVES_E1-13_avant_apres_lot1.md.
Avant le rejeu (juste avant l'exécution 247721) : les dix colonnes `egal_*` = true (carnet joueur, oublis, clés, tours, état, origine des carnets, ACL tables, ACL fonctions + 26 policies, séquence = 88 appelée, comptes annexes 49 / 18 / 0).
Après le rejeu (relevé juste après la lecture des tables) : les dix colonnes `egal_*` = true, identiques.
Conclusion : aucune écriture durable côté base de recette pendant le rejeu (R-5, R-7, C-2). Aucune valeur de jeton retournée.
