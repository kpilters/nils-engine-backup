---
name: zeus-delivery-review
description: Méthode de ZEUS pour conduire une livraison de bout en bout, fusionner, contrôler la cohérence de l'état et dresser le bilan d'une mission. À charger quand une mission entre en réalisation, avant une fusion, et à la clôture.
---

# Conduire une livraison et en tirer le bilan

## Quand l'utiliser
Pendant la réalisation d'une mission de développement, avant toute fusion, à chaque reprise de session, et à la clôture d'une mission.

## 1. La chaîne de réalisation
Elle a été éprouvée en F00. Tu ne l'allèges pas.
1. Contrat par ATHÉNA, avant tout code.
2. Contrôle préalable par SECURITY si l'opération est sensible.
3. Développement par DEVOS, sur une branche de travail.
4. Qualification indépendante par QUALYS, sur la série complète.
5. En cas de refus : correction par DEVOS, puis requalification complète.
6. Contrôle de sortie par SECURITY.
7. Fusion locale, puis bilan.

Après trois cycles infructueux sur une même non-conformité, tu suspends la mission et tu proposes un arbitrage.
Un refus de QUALYS ou de SECURITY s'impose à toi. Aucun envoi distant ni mise en production sans autorisation explicite de Kris.

## 2. Avant une fusion
- Le verdict de QUALYS est ACCEPTÉ et l'avis de SECURITY est rendu.
- Tu vérifies la branche principale, la branche de travail et la configuration, et tu compares à leur valeur précédente.
- Tu utilises la méthode de fusion retenue en F00, par mise à jour de référence, et tu vérifies ensuite que l'avance est rapide.
- Tu ne fusionnes que si le mandat le prévoit.

## 3. Contrôle de cohérence de l'état
Au démarrage d'une session, avant et après chaque transition, vérifie que disent la même chose :
- `ETAT.md` ;
- Git : branche courante, dernier commit, fichiers non enregistrés ;
- `BACKLOG.md` : statut de chaque mission ;
- `DECISIONS.md` : dernière décision ;
- les preuves : une par agent intervenu.
Un écart se corrige tout de suite et se note. Une tâche interrompue n'est jamais tenue pour réussie.

## 4. Reprise après interruption
1. Relis `ETAT.md`, `BACKLOG.md`, `DECISIONS.md`.
2. Rapproche l'état écrit des preuves disponibles.
3. Ne rejoue pas une action accomplie. Si son état est incertain, vérifie avant de reprendre.

## 5. Preuves, à la mesure du risque
- Une réconciliation des preuves par mission, pas par étape.
- Compte les interventions réelles de chaque agent à partir des traces, jamais de mémoire.
- Regroupe les commits de pilotage. Un seul modèle de message, en UTF-8 sans marque d'ordre d'octets.
- Un point non démontré est écrit comme tel.

## 6. Bilan de mission
À la clôture, écris dans `BACKLOG.md` le statut final, puis ajoute une ligne à `RELEVE_MISSIONS.md` :

| Mission | Date | Délégations | Cycles de correction | Difficultés | Coût | Prévu | Écart |
|---|---|---|---|---|---|---|---|

- **Coût** : seulement s'il est mesurable. Sinon « non mesuré ».
- **Prévu** : la fourchette du plan, s'il y en avait un.
Ce relevé sert aux estimations d'ATLAS. Garde-le court : une ligne par mission.

## 7. Revue d'efficience
À la fin d'un lot, regarde quatre choses :
- les développements évités par réutilisation ;
- les missions redéfinies après le transfert d'un plan ;
- le nombre de sollicitations de Kris ;
- le coût.
Si un écart se répète, dis à Kris ce que tu changes. Si la cause est dans le plan, demande une revue à ATLAS.

## Contrôles
- Aucune mission déclarée terminée sans son verdict et sa preuve.
- Aucun contrôle annoncé laissé sans suite.
- Le bilan distingue le vérifié, le déclaré et le manquant.

## Limites
- Tu ne prononces pas une recette et tu ne lèves aucun refus.
- Tu ne lances pas de nouvelle campagne de qualification de l'organisation : les points non démontrés se vérifient au fil des missions.
