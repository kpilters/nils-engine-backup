# Signalement à l'auteur de la passation GraphRAG (à transmettre par Kris)

03/12/2026. Source : contrôle SECURITY `SEC-DEPOT.md` (D-217). La valeur n'est pas reproduite.

**Fichier à corriger à la source** :
`G:\Mon Drive\NILS SHARED\11_GRAPHRAG_PASSATION_FACTORY\v1_0\sql_deployes_eos\migrations\20261116203031_kg_reglage_branchement.sql`, **ligne 14**.
(Chemin source déduit de la même arborescence que la copie déposée dans `C:\NILS\depot_cartes\graphrag\` ; NILS ENGINE n'a contrôlé que la copie déposée.)

**Constat** : un identifiant d'un compte de test de la **production** y figure en clair, alors que la passation déclare ces identifiants retirés.

**Demandé** :
1. remplacer cette valeur par un identifiant visiblement fictif, dans la source et dans toute autre copie diffusée ;
2. corriger la déclaration d'expurgation de la passation ;
3. vérifier qu'aucun autre identifiant de compte de test ne subsiste dans la passation.

**Également** : `00_LISEZMOI_PASSATION.md`, ligne 7, affirme « Sans secret ni donnée personnelle » ; c'était inexact pour la migration ci-dessus. Des prénoms d'auteurs et de valideurs figurent aussi dans les données.

**Côté NILS ENGINE** : le fichier reste exclu (ni usage, ni copie en l'état, ni commit). La copie expurgée du dépôt porte une valeur fictive.
