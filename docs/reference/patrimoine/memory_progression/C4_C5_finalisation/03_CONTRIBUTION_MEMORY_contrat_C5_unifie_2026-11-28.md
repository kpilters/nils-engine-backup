# Contribution MEMORY au contrat C5 unifié (dimension mémoire)

**Conclusion** : MEMORY ne propose aucun contrat autonome. Ce document est une **annexe de contraintes** que le contrat CORE (propriétaire du contrat C5 unifié) peut reprendre ou rejeter. Principe porté : **« Aucun engagement ne devient définitif avant la résolution sémantique complète du tour. »** MEMORY ne devient pas un moteur d'interprétation ; il reçoit des opérations résolues, cohérentes, autorisées, avec rang stable, et les applique ou les refuse sans les réinterpréter.

Sources lues : JEV-C5-M1 (rapport, matrice 32 cas, corpus), contrat JEV c5-v1, étude C5 de CORE (plusieurs opérations / `_compte`), réponse CORE aux 7 questions, préparation de convergence JEV/CORE du 27/11. **Les fichiers « JEV-C5-M2 » n'ont pas été trouvés** : le travail préparatoire le plus proche est `PREPARATION_CONVERGENCE_JEV_CORE_E2_2026-11-27.md` ; à confirmer par Kris s'il existe un autre dossier.

## 1. Exigences côté mémoire (valent pour tous les cas)
- **E-1 Atomicité sémantique** : un tour est résolu en entier (liste d'opérations finale) avant toute écriture durable. Si la résolution est incomplète, tout engagement durable du tour est retenu (règle M1-32 de JEV c5-v1.1).
- **E-2 Entrée normalisée** : chaque opération arrive avec `p_op_idx` entier ≥ 1, contigu, ordre de preuve puis `demande_oubli < abandon/report < correction < declaration/reprise`. Mnémo ne reclasse pas.
- **E-3 Rang stable** : le rang dépend du texte et de l'ordre de preuve, pas de l'heure ni du rejeu. Un rejeu à rang différent, même contenu, = `doublon` (déjà couvert par CORE).
- **E-4 Qualification fournie** : Mnémo et le pilote lisent la qualification (`nils_tour_qualification`) ; ils n'en fabriquent jamais.
- **E-5 Idempotence** : même (tour, objet, op_idx, contenu_hash) rejoué = aucun effet, aucune erreur bloquante.
- **E-6 Pas de recréation silencieuse** : un oubli suivi d'une redéclaration ne recrée jamais l'information oubliée sans qualification explicite et rang strictement postérieur.

## 2. Les neuf cas
| # | Cas | Effet mémoire attendu | Point de vigilance / dépendance CORE |
|---|---|---|---|
| 1 | Déclaration puis annulation dans le même tour | Résoudre d'abord : si annulation = oubli de la même clé, collision n°2 CORE (PK (tour, empreinte) + `ON CONFLICT DO NOTHING`) : n'émettre aucune des deux avant réponse du joueur ; qualifier au tour de la réponse | MEMORY n'écrit rien tant que non résolu |
| 2 | Correction d'un engagement dans le même tour | Une seule opération `correction` (rang unique) ; pas de frontière d'oubli | Le contrat doit dire si la correction remplace l'ancienne valeur (lignes) ou crée un nouvel état d'engagement |
| 3 | Oubli et nouvel engagement indépendants | Deux clés/empreintes distinctes → deux lignes de PK : accepté (« oublie 10, je vise 12 »). Même clé → collision n°1 : n'émettre que l'oubli + question ; reprise au tour suivant | Définition de l'empreinte (clause vs clé) à trancher (option B CORE) |
| 4 | Plusieurs opérations sur un objectif | Ordre strict par objet (`membre, fiche, composant, objet`) ; au plus 1 oubli et 1 fait par ligne et par tour | Invariant de validateur CORE (rangs strictement croissants par objet) |
| 5 | Engagements contradictoires | Mnémo ne tranche pas. Résolution sémantique amont ; si non résolue, rien de durable (E-1) | Qui produit la décision ? (`proposition_en_attente`) |
| 6 | Objectif attribué à un tiers | Aucune écriture dans la mémoire du joueur : masqué par le code (JEV ne distingue pas la personne). Jamais écrit dans le compte du tiers | JEV/CORE : le masquage doit précéder l'émission ; test d'isolation inter-comptes |
| 7 | Rejeu d'un tour déjà traité | Doublon/obsolète, sans effet ; l'ordre garde `obsolete` pour tout rang ≤ déjà appliqué | E-3, E-5 |
| 8 | Changement de fiche ou de portée | La clé d'ordre inclut la fiche : mêmes objet et empreinte, fiches différentes = états indépendants. `_compte` = portée explicite (voir doc 04). Un tour sans fiche est refusé aujourd'hui | Confirmation CORE de l'état réel des tours sans fiche |
| 9 | Ordre des opérations / stabilité de `op_idx` | `op_idx` unique par tour, contigu ≥ 1 ; lignes gardent leurs constantes locales (tour,0)/(tour,1) sans collision (réponse CORE n°2) ; 0 réservé aux oublis de ligne | Format exact de `op_idx` à figer par CORE avant toute fixture |

## 3. Relation avec JEV-C5-M1 (32 cas, 21 conformes, 11 écarts)
- Le signal global JEV n'est pas une preuve par segment (M1-01 0,62 ; M1-02 0,52) : MEMORY n'en déduit aucune écriture ; c'est le conducteur et la lecture par segment (c5-v1.1 proposé) qui décident.
- Confirmation courte (« oui ») : décidée seulement par `proposition_en_attente` de CORE (M1-14 faux net 0,92). Sans proposition, pas d'écriture.
- « Garde ça en mémoire » : aucun champ JEV ; « ne me parle plus de… » n'est pas un oubli (refus de portée).
- Reprise explicite après oubli : durable ; implicite : confirmation d'abord.
- Abandon/report → `qualification_db='autre'`, inerte pour les gardes oubli/reprise ; `engagement_changer_statut` ne lit aucune qualification aujourd'hui (lot 2c / C-8 doit l'exiger).

## 4. Ce que MEMORY demande de figer (sans le faire lui-même)
1. Format de `op_idx` (entier ≥ 1, contigu) ; 2. Qui produit `proposition_en_attente`, `cles_oubliees`, la résolution de cible/valeur elliptique ; 3. Définition de l'empreinte ; 4. Fixtures communes **avant** tout gel ; 5. Règle M1-32 (rétention de tout le durable du tour si oubli non résolu).

## 5. Non-objectifs
Pas de nouvelle signature, pas de migration, pas de fixture gelée, pas de modification du moteur v0.2.3 ni du pilote v2.4.1, aucune écriture en base. Le pilote reste lecteur.
