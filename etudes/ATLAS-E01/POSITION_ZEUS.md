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
5. **Données personnelles.** Les trois signalements du §12 montrent que les documents de NILS SHARED ne sont pas tous du patrimoine non sensible. Je saisis SECURITY sur la conduite à tenir (R1), avant d'élargir les lectures.
