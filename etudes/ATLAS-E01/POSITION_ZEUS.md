# ATLAS-E01 — Position de ZEUS sur la passe 1 (29/11/2026)

Écrite après lecture de `ETUDE.md`. Elle ne modifie pas l'étude.

## Accord
- Réutiliser les six enveloppes existantes ; aucune nouvelle compétence en P4 ; `departs.rechercher` reportée (Q-K3).
- Le risque principal est la perte des acquis conversationnels (LEG-0005, 0014, 0041, 0010), qui ne vivent pas dans les enveloppes. Le contrôle de non-régression entre dans F01-R.
- Le blocage dominant porte sur des décisions (isolement de recette, anonymat, fournisseur), pas sur du code.

## Nuances et désaccords
1. **Vocabulaire.** Les « adaptations » (copies de recette des workflows, changement de fournisseur) sont du développement au sens du GO : GO 3 et accès à la recette, comme le dit d'ailleurs E01-M5. Je garde « pas de nouvelle compétence », pas « pas de développement ».
2. **Chemin critique.** ~~Je ne retiens pas encore « P4 hors du chemin de l'Alpha ».~~ **Réserve levée (29/11, même jour)** après lecture du plan v3.2 §3-§4 [V, `C:\NILS\cadrage\PLAN_IMPORT_NILS_ENGINE_v3_2.md` l. 92-100]. A1 suit P2 et exclut `calendrier`, `recherche`, `merite` et `regles`. Je rejoins ATLAS : la P4 mène à B1. Q-K1 reste posée à Kris, présentée comme une confirmation.
3. **Faisabilité des consultations.** En mode Auto, SECURITY, DEVOS et QUALYS ne lisent pas G: (A1, SEC-NE-07 §4.1). Q-S1, Q-D1 et Q-Q1 se font donc sur un dossier d'extraits filtrés, préparé par un agent sans shell, dans `consultations/sources/`. Q-A1 attend la fin de F01-R-1a, pour éviter un doublon.
4. **CORE.** Q-C1 à Q-C3 ne peuvent pas être posées directement : CORE n'est pas un agent de NILS FACTORY. Elles partent par Kris, groupées avec les demandes de passation de F01-R.
5. **Données personnelles.** (passe 1, voir la suite ci-dessous)

## Position de ZEUS sur la passe 2 (`PLAN.md`, 29/11/2026)

**Accord** : l'ordre des phases est maintenu ; T-1 (la piste de qualification démarre maintenant) et T-4 (B1 par vagues) sont de vrais gains ; la règle de repli pour `memoire` (T-5) est retenue ; le goulet est humain (CORE et JEV joints par Kris) ; le chemin critique est juste.

**Désaccord n° 1 : P0 est absent du plan.** Le plan v3.2 fait commencer le chemin critique par « Patrimoine sous Git → conducteur reproductible ». Les lots I0 à I5 (socle local, réconciliation `INTEGRATION_MNEMO_E1` D-1, contrats I3, conducteur I4 dont l'assemblage redonne `daf83f8b…` et dont les tests passent **dans le dépôt**, JEV I5) relèvent du GO 2. Aucune mission ne les porte : le GO 2 n'apparaît que dans K2. Or :
- l'avenant v0.4 et l'import n8n reposent sur un candidat dont la reproductibilité dans NILS ENGINE n'est pas établie ;
- D-1 (copie de référence de MNEMO) bloque le GO 2 et reste sans mission.
**Proposition de ZEUS** : ajouter un **lot I** (I0 à I5, GO 2, DEVOS sous contrat ATHÉNA, QUALYS, SECURITY), parallèle au lot Q, avec I4 comme prérequis d'ALP-C5 (import). Cela ajoute un arbitrage (GO 2) à K1 plutôt qu'à K2.

**Désaccord n° 2, mineur : K1 est trop chargé** (8 points). Je le scinde : K1-a (trajectoire, niveau A1, repli `memoire`, GO 2) maintenant ; K1-b (fournisseur, option S-1, export étendu, `departs`) au retour de SKILLS et de la session SECURITY, car ces points dépendent de leurs réponses.

**Faisabilité vérifiée** : ALP-C4 et P4-S1/S2 respectent A1 (SECURITY sans G: en mode Auto) ; ALP-C5 reste hors agents (R6) ; P4-D2 à P4-D4 sont bien en GO 3. Le plan est exécutable sans réécriture. Les trois signalements du §12 montrent que les documents de NILS SHARED ne sont pas tous du patrimoine non sensible. Je saisis SECURITY sur la conduite à tenir (R1), avant d'élargir les lectures.
