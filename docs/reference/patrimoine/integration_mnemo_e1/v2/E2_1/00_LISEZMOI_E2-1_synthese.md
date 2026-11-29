# E2-1 — Préparation de l'intégration technique : synthèse (27/11/2026)

**Conclusion : tout est prêt à ratifier, rien n'est appliqué.** Aucune base ni workflow modifié, aucun appel Cloud, aucune nuit Mnémo, D0-v1 et conducteur inchangés.

| Livrable | Contenu |
|---|---|
| `01_…lot1_exclusion_fixtures…sql` | Vue `mnemo_v_tours` sans fixtures. Dry-run lecture seule : 54 → 0 ligne ; SYNTH-E2-* préservé ; preuves non touchées ; tests et retour arrière |
| `02_…specification_oubli_durable.md` | Oubli : règle d'ambiguïté révisée, quatre objets, exclusion de lecture, ordre demande/exécution/re-déclaration, échecs |
| `03_…lot2…ESQUISSE…sql` | Aide `nils_oubli_en_attente` + branchement dans `carnet_lire_pour_tour` (esquisse à diffé sur le corps réel) |
| `04_…C5_JEV_et_chemin_ecriture.md` | 45 scénarios = référence ; B/C seulement ; oubli sans JEV (échéance 72 h) ; consultation vs action ; chemin d'écriture |
| Rapport de clôture E1 | Tableau R-1..R-8 aligné sur SECURITY (R-2/R-3/R-4 étaient intervertis) |

## Décisions demandées
1. **SECURITY** : ratifier le lot 1 ; option 1 (exclusion dans la lecture) et la portée `_compte` ; qualification protectrice sur un seul signal ; défaut (a) ou (b) à 72 h ; C-9.
2. **Kris** : GO distinct pour exécuter le lot 1 puis ses preuves de comptage (aucun GO donné ici).
3. **JEV** : confirmer la définition de B et C (hypothèse du § 2 de 04).

## Réserves honnêtes
`carnet_lire_pour_tour` et les blocs dérivés n'ont pas été relus en E2-1 : lot 2 non diffé. Je n'ai pas relu les 80 résultats JEV. Les conventions `sha256('engagement:'||clé)` et la portée `_compte` sont des propositions à ratifier. La vue sera **vide** après le lot 1 jusqu'à la création de comptes SYNTH-E2-*.
