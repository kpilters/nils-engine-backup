# Note 10 — P4 : plan détaillé et phasage proposés

**Date :** 05/12/2026 · **Statut :** proposition à la maîtrise d'ouvrage. Aucun plan P4 de ZEUS trouvé dans le dépôt ni dans ses artefacts depuis 08h00.
**Contexte :** socle de départ `5f8bd31` (Conducteur RAC `d855d0c4`, Calendrier `eec6f90a`). Registre sémantique mis en attente jusqu'à stabilisation du moteur (`..\registre-semantique\ETAT.md`).

## Objectif
Un moteur conversationnel qui mobilise la bonne expertise, à la bonne profondeur, assez vite, et qui sert de référence stable.

## Phases
| Phase | Contenu | Livrables | Porte de sortie |
|---|---|---|---|
| **P4.0 Cadrage** | Figer le socle ; traiter l'écart sources / n8n et fixer la règle de modification ; budget ; trois choix de conduite (ambiguïté, expertise absente, initiative) | Référence figée, règle de travail, budget | Décisions MOA prises |
| **P4.1 Instrument** | Attendus QUALYS avant essais ; banc par thème et situation ; expertises simulées ; part déterministe notée par script ; cas scellés ; latence socle / compétences | Banc, grille, scripts versionnés | Rejouable ; avis expertise |
| **P4.2 Référence** | 3 répétitions ; solo et charge ; quelques tours par le Chat réel ; ce que JEV et le conducteur reconnaissent par thème | Tableau de référence, défauts classés | MOA choisit les défauts et fixe les seuils |
| **P4.3 Compréhension et orchestration** | Corriger les défauts prioritaires : choix d'expertise, faux appels, relances, changement de sujet, combinaison, honnêteté. Un changement à la fois, sous drapeau | Correctifs et mesure par correctif | Seuils de qualité atteints, aucun veto |
| **P4.4 Profondeur et chemin** | Trois niveaux au plus ; effort de raisonnement en A/B ; parallélisation ; cache ; réponse avant télémétrie ; étude du streaming | Mesures qualité et latence par niveau | Gain de latence sans perte au-delà de la variation |
| **P4.5 Stabilisation** | Non-régression complète (oubli, panne MNÉMO, budget, cloisonnement) ; retour arrière essayé ; sources réalignées ; commit ; essais de Kris en golfeur | Référence « moteur stabilisé » | Déclaration MOA |

La qualité (P4.3) précède la vitesse (P4.4) : on n'optimise pas un chemin qui choisit mal.

## Indicateurs et seuils proposés (à confirmer après P4.2)
| Indicateur | Seuil proposé |
|---|---|
| Veto critique | 0 |
| Bonne expertise mobilisée | ≥ 90 % |
| Appel inutile | ≤ 5 % |
| Honnêteté si indisponible | 100 % |
| Continuité sur relances | ≥ 90 % |
| Latence solo, réponse simple (médiane) | ≤ 4 s |
| Latence solo, réponse approfondie (médiane) | ≤ 8 s |

## Budget (point de blocage possible)
D-507 : plafond 5 USD sur 30 jours glissants. Coût moyen constaté d'un tour rédigé : 0,0088 USD. Un banc d'environ 50 tours en 3 répétitions coûte de l'ordre de 1,3 USD, hors évaluateur et hors dépenses déjà engagées (solde non vérifié). Banc complet aux portes seulement ; sous-ensemble ciblé et rejeu hors ligne entre les portes.

## Rôles
ZEUS pilote et planifie ; BUILDER développe ; QUALYS fixe les attendus et qualifie ; GUARDIAN intervient en P4.3 à P4.5 ; ZEUS LAB EXPERTISE donne un avis à chaque porte ; la maîtrise d'ouvrage décide.

## Hors périmètre
Raccordement de nouvelles compétences réelles ; activation MNÉMO sur joueurs réels (No-Go maintenu) ; modification de JEV ; généralisation du registre ; refonte ou externalisation du runtime.

## Reprise du registre
Condition proposée : P4.5 déclarée.

## Message à ZEUS
```text
ZEUS, voici le cadre de phasage P4 décidé comme base de travail : P4.0 Cadrage ; P4.1 Instrument ; P4.2 Référence ; P4.3 Compréhension et orchestration ; P4.4 Profondeur et chemin d'exécution ; P4.5 Stabilisation. La qualité précède la vitesse.
Remets un plan détaillé pour validation, avant tout développement : par phase, tâches, responsable, livrables, critère de sortie, charge estimée, coût d'appels prévu au regard du plafond D-507 et solde disponible, risques et retour arrière. Précise comment tu traites l'écart entre sources et n8n, et où en est le cadrage P4 déjà transmis s'il l'a été.
Le registre sémantique est en attente : ne pas l'inclure. JEV non modifié, aucune nouvelle compétence réelle, aucun joueur réel, aucune refonte.
Arrête-toi après le plan.
```
