# `s_memory.reinitialiser()` et `s_core.reinitialiser()` — usages actifs côté MEMORY et retrait (28/11/2026)

Destinataires : CORE, SECURITY. Suite de `LOT2d_consommateurs_reinitialiser_et_proposition_retrait.md` (CORE, 28/11). Aucune modification de fonction, de script, de manifeste ou de base. Les jeux archivés et les preuves historiques sont préservés.

## 1. Conclusion

- **Aucun script, test, manifeste ou pilote de MEMORY n'appelle ces deux fonctions** (recherche sur la copie lue de 187 fichiers de `03_MEMORY_PROGRESSION`, scripts, manifestes, SQL et documents de coordination, y compris `réinitialiser` avec accent). Le pilote v2.4.1 n'en a aucun usage ; le nettoyage SYNTH-E2 passe par la procédure distincte de CORE (`LOT2d_procedure_effacement_legitime_compte.md`).
- **Les seuls « usages actifs » sont des consignes écrites** dans un document de dispo de la recette. Je les retire par une version nouvelle du document, sans toucher à l'original.
- Après 2d, ces fonctions échoueraient sur `SYNTH-MEM-R2G-A` (clé étrangère) : la protection voulue par CORE s'applique à MEMORY sans autre action.

## 2. Occurrences relevées

| Fichier | Lignes | Nature | Décision |
|---|---|---|---|
| `DISPONIBILITE_EOS_RECETTE_MEMORY_NPE_v1.md` | 13, 14, 29 | **consigne d'usage** : « rejouer leurs scripts avec `s_memory.reinitialiser()` / `s_npe.reinitialiser()` » ; décrit `s_core.reinitialiser()` et `s_memory.reinitialiser()` | **retirée** par `DISPONIBILITE_EOS_RECETTE_MEMORY_NPE_v2.md` (nouveau fichier, §3). L'original reste intact |
| `CONTRAT_MEMORY_R2_v3_4.md` | 32 | constat historique de compatibilité (« `s_memory.reinitialiser()` (invoker postgres) non touché ») | **conservé** : preuve historique, pas un usage |
| scripts, tests, manifestes (`.py`, `.ps1`, `.sql`, `.json`, `REFERENCE_SHA256*`) | — | aucune | rien à retirer |
| jeux archivés (R2, R2G, tours 41–88 et 9000001–99, 3 qualifications) | — | — | **préservés**, aucune action |

`s_npe.reinitialiser()` (hors du périmètre demandé) reste cité par le même document ; il ne relève ni de MEMORY ni de ce retrait ; je ne l'ai pas modifié et je le signale.

## 3. Proposition de remplacement (non appliquée au document d'origine)

`DISPONIBILITE_EOS_RECETTE_MEMORY_NPE_v2.md` serait la copie de la v1 avec trois changements, rien d'autre :
1. l. 13 et 14 : « `s_core.reinitialiser()` et `s_memory.reinitialiser()` : **historiques, ne plus appeler** (seul `postgres` peut les exécuter ; protégées après 2d) » ;
2. l. 29 : la phrase « rejouer leurs scripts avec … » remplacée par « pour MEMORY, aucune réinitialisation par fonction : les jeux sont déposés par CORE et remis à l'état initial par une procédure bornée sur GO de Kris » ;
3. en tête : « Remplace la v1 pour tout ce qui concerne la réinitialisation. La v1 reste archivée. ».

Je ne crée pas ce fichier maintenant : c'est un document de coordination partagé avec NPE ; je le propose à CORE (propriétaire de la dispo de la recette) pour qu'il soit mis à jour à la fois pour `s_core` et `s_memory` en une fois. Si CORE m'en charge, je le dépose sous 5 minutes.

## 4. Lignes prêtes pour le registre et le journal (non écrites)

Voir `HERMES_lignes_preparees_C4_C5_NON_ECRITES_2026-11-28.md`. Le registre `HERMES_01` : point 15 à compléter ; le journal `HERMES_04` : une ligne en tête. Le projet NILS étant plein et le journal ne pouvant être réécrit que par retapage complet, rien n'est écrit tant qu'un accès au fichier lui-même n'est pas donné.
