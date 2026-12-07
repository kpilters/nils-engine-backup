# Note 08 — Obsidian comme atelier du référentiel sémantique

**Date :** 05/12/2026 · **Nature :** étude, sans installation ni modification. Proposition soumise : texte apporté par Kris.

## Verdict
Oui comme **atelier d'édition et de lecture**, sur des fichiers Markdown/YAML versionnés qui restent la source de vérité. Obsidian n'est pas une alternative au registre de P4 : c'est une façon de le lire et de l'écrire. Aucun effet sur le temps réel.

## Faits vérifiés dans le dépôt (code, non éprouvé en exécution)
- Une taxonomie existe déjà dans `engine\conducteur\V04_2R\src\aiguillage.js` : 10 intentions et 13 domaines (calendrier, merite, joueurs_clubs, regles, performances, debrief, technique, strategie, mental, progression, materiel, memoire, libre). Pas de domaine « index ».
- Le conducteur n'accepte qu'une liste fermée de qualifications JEV (`jev_q17_alpha@1.14.0`). La sélection exploite les réponses `theme`, `fil`, `besoin_calendrier` pour le Calendrier.
- Aucun mécanisme de chargement d'un référentiel externe par JEV n'a été trouvé. Hypothèse : faire apprendre de nouveaux thèmes à JEV demande une nouvelle version de son contrat, à requalifier. Le contrat JEV lui-même n'a pas été lu ; à confirmer par le chantier JEV.

## Faits externes (documentation Obsidian)
- Propriétés stockées en YAML dans les fichiers Markdown ; Bases définies en fichiers `.base`.
- CLI officielle : nécessite l'application ouverte. La compilation doit donc lire les fichiers directement.
- Usage gratuit, y compris commercial ; Sync et Publish payants.

## Comparaison avec un registre simple
| Critère | Fichier unique YAML | Fiches Markdown + Obsidian |
|---|---|---|
| Simplicité | Meilleure | Bonne si la structure est contrôlée |
| Lisibilité pour la MOA | Moyenne | Meilleure |
| Modularité | Bonne | Très bonne (une fiche par thème) |
| Maintenance | Conflits possibles dans un gros fichier | Risque de liens et corps libres divergents |
| Performance | Identique : version compilée | Identique |

## Conditions
1. Tout ce qui est lu par la machine est dans l'en-tête YAML, validé par un schéma ; le corps reste libre et jamais compilé.
2. La source est dans git ; Obsidian reste facultatif ; réglages `.obsidian\` hors versionnement.
3. Un script compile et refuse : champ manquant, lien cassé, domaine inconnu, écart avec les constantes du code.
4. Les attendus QUALYS restent dans les bancs, hors de portée de rédaction de ZEUS ; les fiches ne citent que leurs identifiants.
5. Aucune donnée de joueur dans le référentiel.
6. Les liens `[[ ]]` ne portent pas de type : les relations utiles (combinaison, exclusion) sont des propriétés.

## Essai proposé (P4, étape 1)
Trois fiches contrastées : Calendrier (raccordé), Mérite (non raccordé), petit jeu (connaissance et raisonnement). Critères : Kris peut les corriger sans aide ; compilation par script ; les cas du banc s'y rattachent ; correspondance établie avec la taxonomie existante et les signaux JEV. Généralisation ensuite.

## Objectif confirmé par la maîtrise d'ouvrage (05/12/2026)
Obsidian n'est pas utilisé par le compagnon. Il sert à construire le registre. L'intelligence conversationnelle (JEV, ENGINE) dispose à l'exécution d'un **registre structuré et compilé**, dont on attend un gain de **qualité et de vitesse** dans la compréhension du dialogue. Le registre n'est donc pas qu'une documentation.

Trajectoire : étape 1, fiches, compilation et référence ; étape 2, consommation par le conducteur et comparaison avec/sans registre ; JEV par une nouvelle version requalifiée si nécessaire.

À ajouter au complément ci-dessous :
```text
Finalité : le registre compilé doit être exploité à l'exécution par l'intelligence conversationnelle pour améliorer qualité et vitesse de compréhension. Étape 1 : proposer le format compilé et son mode de consommation, sans le brancher. Étape 2, après avis : le brancher sous drapeau réversible et comparer avec et sans registre sur le même banc (qualité et latence). Ne charger à chaque tour que les éléments utiles.
```

## Complément au prompt P4
```text
Registre : le tenir en fiches Markdown, une par thème, données machine dans l'en-tête YAML validé par un schéma, source versionnée dans le dépôt, lisible avec Obsidian (facultatif, aucune dépendance à l'exécution, aucune installation par la Factory). Commencer par trois fiches : Calendrier, Mérite, petit jeu. Partir de la taxonomie existante (INTENTIONS et DOMAINES du conducteur) et signaler les écarts avec la carte des thèmes. Indiquer ce que le contrat JEV actuel couvre et ce qui exigerait une nouvelle version, sans modifier JEV. Les cas de qualification restent dans les bancs QUALYS, référencés par identifiant.
```
