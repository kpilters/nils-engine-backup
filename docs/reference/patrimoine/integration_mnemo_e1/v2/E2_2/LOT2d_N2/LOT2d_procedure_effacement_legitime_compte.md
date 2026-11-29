# Effacement légitime d'un compte (distinct du blocage RESTRICT) — SYNTH-E2 et, plus tard, comptes réels

Pourquoi : avec RESTRICT, un `DELETE` de tour porteur d'une qualification échoue. L'effacement volontaire d'un compte (RGPD ou nettoyage SYNTH-E2) suit donc une procédure explicite, jamais un contournement de la contrainte.

Ordre (une transaction, GO de Kris, aucune nuit en cours) :
1. `SET LOCAL ROLE nils_ordre_proprietaire; DELETE FROM public.nils_tour_qualification WHERE membre_id = :compte;` (seul propriétaire autorisé ; `postgres` peut prendre ce rôle).
2. `RESET ROLE; DELETE FROM public.nils_orch_tours WHERE membre_id = :compte;` (sous `postgres` / `service_role`).
3. `SELECT public.nils_ordre_purger_compte(:compte);` (registre et événements d'ordre ; inscrit le compte à `nils_comptes_supprimes`). Cette fonction existante ne touche pas les tours ni les qualifications.
4. Données carnet (`carnet_joueur`, `carnet_oublis`, `carnet_engagement_cles`, journal) : selon la politique d'effacement en vigueur, hors périmètre 2d.
5. Contrôle : comptages à zéro pour le compte, E1-13 identique pour les autres comptes.

Pas de nouvelle fonction créée ici : le script est une séquence manuelle documentée (zéro changement de base). Une fonction `SECURITY DEFINER` dédiée, si souhaitée pour la production, serait un lot distinct soumis à SECURITY.

Scripts de nettoyage SYNTH-E2 : à livrer avec les fixtures de MEMORY, sur ce même ordre (qualifications puis tours).
