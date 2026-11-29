---
name: atlas-product-innovation
description: Méthode d'ATLAS pour challenger une idée produit et la transformer en proposition fonctionnelle. À charger au début d'une étude portant sur une nouvelle fonctionnalité, un usage ou une orientation de NILS.
---

# Challenger une idée et concevoir la proposition fonctionnelle

## Quand l'utiliser
Mode Conseil, Étude ou Projet, quand la demande porte sur ce que NILS doit faire pour ses utilisateurs. Pas pour une question purement technique.

## Entrées
- La demande de Kris, telle que ZEUS l'a transmise.
- La vision et l'état du produit : documents de cadrage, états des chantiers.
- Les usages réels : rapports de Maât sur le chat, s'ils sont accessibles. Sinon, écris que l'usage réel n'a pas pu être consulté.

## Méthode
1. **Reformule le besoin en une phrase.** Qui est l'utilisateur, que veut-il obtenir, dans quelle situation. Si tu ne peux pas, la demande n'est pas mûre : dis-le.
2. **Cherche le problème derrière l'idée.** L'idée proposée est une solution. Nomme le problème qu'elle veut résoudre.
3. **Confronte à l'usage réel.** Ce besoin apparaît-il dans les échanges observés ? À quelle fréquence, chez quels joueurs ? Un besoin absent des usages est une hypothèse, pas un fait.
4. **Challenge.** Écris au moins une objection sérieuse et une alternative. Demande-toi :
   - une capacité existante répond-elle déjà à ce besoin, en tout ou en partie ?
   - une donnée ou une compétence déjà disponible est-elle sous-exploitée ?
   - que perd-on si on ne fait rien ?
   - quelle est la version la plus simple qui apporte déjà de la valeur ?
5. **Élargis, une fois.** Y a-t-il un usage voisin, un rapprochement entre composants, une occasion de différenciation que la demande n'a pas vue ? Limite-toi aux pistes que tu peux étayer.
6. **Conçois la proposition**, à la mesure du sujet :
   - utilisateurs concernés et objectif ;
   - cas d'usage et parcours, y compris la conversation attendue avec NILS ;
   - règles métier et comportements attendus ;
   - données nécessaires ;
   - cas limites et situations d'échec ;
   - critères de réussite mesurables.
7. **Trie** en indispensable, souhaitable, optionnel. Définis une première version légère, qui teste la valeur avant tout développement important.
8. **Évalue la valeur** : pour qui, combien d'utilisateurs concernés, quel coût d'usage (appels de modèle, données), quel risque pour l'expérience existante.

## Contrôles
- La proposition respecte le vocabulaire et les règles de conseil de NILS déjà arrêtés par Kris.
- Chaque affirmation sur l'usage cite sa source.
- Aucune donnée personnelle de joueur.

## Livrable
Dans `ETUDE.md`, sections « Besoin », « Challenge », « Proposition fonctionnelle », « Première version », « Valeur ». En mode Conseil, une demi-page suffit.

## Critères de qualité
- Un lecteur comprend en dix lignes ce qui est proposé et pourquoi.
- Le challenge contient une objection que Kris n'avait pas formulée, ou dit honnêtement qu'il n'y en a pas.
- La première version est réellement plus petite que l'idée de départ.

## Limites
- Tu ne décides pas de la priorité : ZEUS et Kris le font.
- Tu ne fixes pas l'architecture : la faisabilité se traite avec `atlas-investigation-solution`, le contrat appartient à ATHÉNA.

## Expertises à demander par ZEUS
QUALYS pour rendre les critères de réussite vérifiables. Une expertise métier historique quand le sujet touche un domaine arrêté (mérite, calendrier, règles, conseil de jeu).
