# Dépendances et arbitrages attendus de CORE ; corrections documentaires `reinitialiser`

**Conclusion** : CORE reste propriétaire du contrat C5 unifié. MEMORY attend 9 arbitrages (§1) et propose 4 corrections documentaires sans retirer de fonction ni modifier de droit (§2).

## 1. Arbitrages / informations attendus de CORE
1. Définition de « 270 entrées » (C4) ; réconciliation avec les 353 fichiers + 63 membres lus par MEMORY.
2. Origine des 2 appels `objectif_declarer(4) as o1` : comparer le SQL de S0 (27/11) à pg_stat ; vérifier `stats_since`.
3. Format de `op_idx` (entier ≥ 1, contigu) et validateur « rangs strictement croissants par objet ».
4. Définition de l'empreinte (par clause ou par clé) ; collisions n°1 et n°2.
5. Producteur de `proposition_en_attente`, `cles_oubliees`, résolution de la cible/valeur elliptique.
6. Création de `nils_tour_qualifier_conducteur` et branchement de `engagement_changer_statut` sur `autre` (C-8).
7. État réel des tours sans fiche (NULL / `'_compte'` / les deux) ; lecture A ou B pour `_compte`.
8. Règle M1-32 : rétention des opérations durables si oubli non résolu.
9. Fixtures communes JEV/CORE **avant** tout gel.
Dépendances SECURITY : ratification de toute évolution SQL ; lot 2c-bis (REVOKE service_role) bloqué tant que C4 non clos.

## 2. Corrections documentaires `reinitialiser` (à soumettre à CORE et NPE)
Contexte : `s_memory.reinitialiser()` / `s_core.reinitialiser()` (owner postgres) suppriment les tours `SYNTH-MEM-` / `SYNTH-CORE-` ; après le lot 2d elles échoueraient sur les tours protégés (protection voulue).
- `DISPONIBILITE_EOS_RECETTE_MEMORY_NPE_v1.md` L13, L14, L29 : remplacer l'usage « actif » par « historique, soumis au lot 2d ».
- `CONTRAT_MEMORY_R2_v3_4.md` L32 : **conserver** (version historique), avec renvoi à la note.
- `s_npe.reinitialiser()` : hors périmètre MEMORY.
- Les anciennes versions restent archivées ; nouvelle version = nouveau fichier. Aucune fonction retirée, aucun droit modifié.

## 3. Mise à jour de l'état MEMORY (28/11/2026)
- Moteur v0.2.3 (06ec31b7…), D0-v1, pilote v2.4.1, banc 202/202 : inchangés.
- C4 : complément écrit ; scan W3 v2 prêt, **non exécuté** ; `o1` non élucidé.
- C5 : contribution déposée ; pas de contrat autonome.
- Hermes (registre/journal HERMES_00–04) : **lignes préparées, non écrites** (projet plein, document complet non accessible).
