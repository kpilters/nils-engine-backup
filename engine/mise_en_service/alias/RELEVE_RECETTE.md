# INT-REL : relevé des lectures de recette de l'alias (04/12/2026, POSÉIDON)

Autorisation D-476. Lecture seule par `outils\pg_acces.ps1` (`lire`). Aucune écriture. Aucune ligne de joueur ou de compte lue. Non qualifié (QUALYS), non relu (SECURITY).

## Verdicts
| Requête | Verdict |
|---|---|
| E0, E5, E6, F0, F1, F2 | conformes |
| E2 | constaté : deux exclusions et un déclencheur actif sur `kg_reglage` (fonction non lue) |
| E1 | écart : `supervision.ia_tarifs.fournisseur` obligatoire sans défaut, absente de l'insertion du bloc B |
| E4 | non concluant : 0 ligne visible au rôle de lecture, sans politique pour lui (E6) |
| F3 | écart bloquant : `public.fanzone_user_linked_players` n'a pas de colonne `verification`, écrite par le bloc A |
| F4 | écart : seules les clés primaires de `profiles` et `resultats.joueurs` ; pas de cascade vers `auth.users` |
| F5 | non exécutable : permission refusée sur le schéma `auth` ; arrêt de la mission |
| F8 | non exécutée (arrêt) |

## Reste au Product Owner
F5 et F8 (FanZone Recette), E4 (EOS Recette), dans l'éditeur SQL, telles qu'écrites dans `lectures_de_controle.sql`.

## Conséquences
- `alias_aller.sql` ne doit pas être appliqué en l'état : bloc A (F3), et bloc B si la ligne de tarif est absente (E1). Nouvelle version, donc nouvelle empreinte, puis QUALYS et SECURITY.
- NOTICE, retour 4, et commentaire de `alias_retour.sql` : le profil ne suit pas par cascade la suppression du compte ; son retrait est à prévoir.

Résultats détaillés hors dépôt : `C:\NILS\depot_cartes\releve\recette\` (`RELEVE.md`, `RESUME.md`).
