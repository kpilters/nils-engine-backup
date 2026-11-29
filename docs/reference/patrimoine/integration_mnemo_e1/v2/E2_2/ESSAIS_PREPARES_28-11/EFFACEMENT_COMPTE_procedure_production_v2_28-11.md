# PROCÉDURE D'EFFACEMENT DE COMPTE — prérequis de production (v2, CORE, 28/11/2026) — NON EXÉCUTÉE, NON RATIFIÉE

Complète `LOT2d_procedure_effacement_legitime_compte.md` (déposé) après passage des clés étrangères en RESTRICT (lot 2d). Fait relevé : seules trois clés étrangères existent sur `nils_*`/`carnet_*`, toutes aujourd'hui en CASCADE ; après 2d, `nils_tour_qualification.tour_id → nils_orch_tours` devient RESTRICT : supprimer un tour qui a des qualifications est **refusé** tant que les qualifications ne sont pas supprimées d'abord.

## 1. Principe
Une seule transaction, ordre inverse des dépendances, tombstone **avant** toute suppression, comptage avant/après, rien de partiel.

## 2. Séquence cible (par `membre_id`)
1. Verrouiller : `lock_timeout 3s`, `SELECT … FOR UPDATE` sur les tours du membre.
2. **Tombstone** : INSERT dans `nils_comptes_supprimes (membre_id)` (bloque toute écriture ordonnée ultérieure, rejeu compris — protège contre la réapparition).
3. Supprimer dans l'ordre : `nils_tour_qualification` (membre) → évènements et registre (`nils_ordre_evenements`, `nils_ordre_registre`) → `nils_orch_tours` → carnets (`carnet_*` : engagements, clés, joueur) → signaux / à-confirmer liés.
4. Compter par table avant/après ; assert : plus aucune ligne du membre dans les tables listées, tombstone présent.
5. Journaliser l'effacement **sans donnée personnelle** (identifiant haché, tables, nombres).
## 3. Points à ratifier avant production
(a) liste exhaustive des tables portant le membre (inventaire au catalogue : colonnes `membre_id`, y compris hors `nils_*`/`carnet_*`) ; (b) le tombstone est-il conservé indéfiniment (oui recommandé : c'est lui qui interdit la réapparition) ; (c) les événements historiques de test (3 événements du 27/11) : jamais touchés tant que leurs membres sont synthétiques ; (d) sauvegardes : durée de rétention à documenter (RGPD) ; (e) la fonction d'effacement est DEFINER à propriétaire dédié, EXECUTE réservé à un rôle d'administration, jamais `service_role` conducteur.
## 4. Preuve en Recette
Essai annulé sur membre `SYNTH-*` : effacement complet, tombstone créé, rejeu d'un tour → `compte_supprime`, contraintes RESTRICT respectées (ordre), comptages à zéro. Dossier d'essai à produire après ratification de la procédure.
