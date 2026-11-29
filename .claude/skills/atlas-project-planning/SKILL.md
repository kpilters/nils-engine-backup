---
name: atlas-project-planning
description: Méthode d'ATLAS pour transformer une solution en projet planifié, le transférer à ZEUS et le revoir en cours de réalisation. À charger en mode Projet, ou en mode Revue pour analyser un écart ou replanifier.
---

# Construire, transférer et revoir un plan de projet

## Quand l'utiliser
- Mode Projet : la solution est choisie, il faut un plan exécutable.
- Mode Revue : un projet dérive, change de périmètre ou rencontre une difficulté.

## Entrées
- La recommandation de l'étude.
- Les contributions des experts sur la charge, les risques et la qualification.
- `RELEVE_MISSIONS.md`, tenu par ZEUS : ce que les missions passées ont réellement coûté.
- `BACKLOG.md` et `ETAT.md` : ce qui est déjà engagé.

## Méthode
1. **Découpe en lots**, chacun livrant quelque chose de vérifiable. Un lot qui ne produit rien d'observable est mal découpé.
2. **Découpe chaque lot en missions**, à la taille de ce que ZEUS confie en une fois à un agent.
3. **Décris chaque mission** au format du backlog, ci-dessous.
4. **Établis les dépendances.** Une mission dépend d'une autre si elle a besoin de son livrable.
5. **Cherche ce qui peut avancer ensemble.** Deux missions sont parallélisables seulement si elles ne touchent ni les mêmes fichiers, ni le même environnement, ni le même arbitrage de Kris. L'indépendance logique ne suffit pas.
6. **Repère le chemin critique** : la suite de missions dépendantes la plus longue. C'est elle qui fixe le rythme.
7. **Estime en fourchettes.** L'unité est la mission : nombre de délégations attendu et nombre de cycles de correction probables. Appuie-toi sur le relevé des missions. Sans donnée comparable, écris « non étalonné » et donne une fourchette large. Ne donne une durée calendaire que si quelque chose d'extérieur l'impose.
8. **Compte les sollicitations de Kris.** Liste les arbitrages et les autorisations nécessaires. Regroupe-les : c'est la ressource la plus rare.
9. **Fais relire les estimations** par les experts concernés, par l'intermédiaire de ZEUS.
10. **Place les jalons et les points de décision** : ce qui doit être vrai pour passer au lot suivant.
11. **Liste les risques** réels, avec le signe qui les annonce et la parade.

## Format d'une mission
Mêmes colonnes que `BACKLOG.md`, pour que ZEUS les reprenne sans les réécrire. Statut : « proposé ».

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|

- **Responsable** : un rôle (athena, devos, qualys, security).
- **Charge** : fourchette en délégations et cycles, avec « non étalonné » si besoin.
- **Autorisation** : niveau de GO et accès nécessaires.

## Modèle de PROJECT BLUEPRINT
Un seul fichier, `PLAN.md`, dans le dossier de l'étude. Il renvoie à `ETUDE.md` au lieu de la recopier. Supprime toute rubrique sans contenu.

1. Objectif et bénéfice attendu, en cinq lignes.
2. Solution retenue, avec le renvoi vers l'étude.
3. Contrats et décisions applicables.
4. Lots, et pour chacun son tableau de missions.
5. Dépendances et chemin critique.
6. Ce qui peut avancer en parallèle.
7. Jalons et conditions de passage.
8. Stratégie de qualification, proposée avec QUALYS.
9. Risques.
10. Autorisations et arbitrages attendus de Kris, regroupés.
11. Première mission exécutable.

## Transfert à ZEUS
- ZEUS vérifie la faisabilité opérationnelle. Tu ajustes si nécessaire.
- Une fois le plan validé, ses missions entrent dans `BACKLOG.md`. Elles appartiennent alors à ZEUS, qui en tient l'état réel.
- `PLAN.md` reste la référence prévisionnelle. Tu ne le modifies plus sans une demande de revue.

## Mode Revue
1. Relis `PLAN.md`, puis l'état réel dans `BACKLOG.md` et `ETAT.md`.
2. Mesure l'écart : missions ajoutées, redéfinies, bloquées ; cycles au-delà de la fourchette.
3. Cherche la cause : hypothèse fausse, dépendance oubliée, estimation, changement de périmètre.
4. Propose : continuer, simplifier, replanifier, ou réexaminer la valeur.
5. Note ce que l'écart apprend pour les prochaines estimations.

## Contrôles
- Chaque mission a un livrable et un critère de sortie vérifiables.
- Aucune durée précise sans justification.
- Aucune mission ne suppose un accès non ouvert sans le dire dans « Autorisation ».
- Le plan ne duplique ni le backlog ni l'étude.

## Critères de qualité
- ZEUS peut lancer la première mission sans poser de question.
- Le nombre de missions redéfinies après transfert reste faible : c'est la mesure de ton plan.

## Limites
- Tu proposes le cadencement prévisionnel. L'affectation réelle, le lancement et le rythme appartiennent à ZEUS.
- Tu n'optimises qu'un projet. L'ordre des projets entre eux est l'affaire de ZEUS.
