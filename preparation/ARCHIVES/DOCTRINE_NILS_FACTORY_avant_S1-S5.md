# Doctrine NILS FACTORY (MAINT-01, 03/12/2026) : proposée, non appliquée

SECURITY, mandat ZEUS (D-210). Principe de Kris : autonomie maximale pour les opérations ordinaires et réversibles, protection forte pour les opérations réellement sensibles. Rien ne vaut avant son accord (`PROCEDURE_MAINTENANCE.md`).

## 1. Trois niveaux

| Niveau | ZEUS et les agents font sans demander | Reste soumis à accord ou contrôle |
|---|---|---|
| **1. Local** (dépôt, arbres `.worktrees`, dossier temporaire de session ; chacun dans son rôle) | lire les documents autorisés ; écrire, développer, corriger ; tests locaux ; Git local (état, différences, branches, arbres, ajout de fichiers nommés, commits) ; empreintes ; fusion locale d'un livrable qui remplit ses conditions. **Ni SECURITY, ni Kris.** L'auteur relit sa différence avant commit | QUALYS avant fusion d'un candidat produit ; SECURITY avant fusion d'un changement de script d'accès, de politique ou d'une autre protection. Interdits : envoi distant, réécriture d'historique, suppression de travail non enregistré ou de fichiers que la mission n'a pas créés, appel d'un service payant sans enveloppe |
| **2. Recette synthétique** (HÉPHAÏSTOS, POSÉIDON, QUALYS dans leurs accès) | sous **un GO de Kris par chantier** : toutes les opérations réversibles listées, sans GO intermédiaire ; référence de simulation ou d'essai neuve si le chantier le prévoit ; fermeture vérifiée par l'agent qui opère | **un avis SECURITY au début** ; nouvel avis seulement si périmètre ou risque change, ou sur écart. Migration : toujours qualifiée, avec retour arrière |
| **3. Production et sensible** | rien | accord explicite de Kris et avis SECURITY : production, données personnelles, secrets, droits et rôles, irréversible, modification des protections, Hermes, dossier restreint, corpus réservés (sauf QUALYS mandatée), dossiers de réflexion restreints, `etudes\ATLAS-E02` (D-143), écriture sur G:, envoi Git distant |

**GO de chantier** (une page, écrite au `BACKLOG.md`) : périmètre (workflows, bases, scripts) ; enveloppe de dépense et nombre d'essais ; opérations réversibles autorisées d'avance ; retour arrière ; arrêts : écart ou anomalie, enveloppe à 80 %, donnée réelle rencontrée, refus, opération non listée ; échéance. Les enveloppes et plafonds déjà fixés par Kris demeurent.

**La recette n'est pas isolée partout** : instance n8n partagée avec des workflows hors du périmètre (D-125) ; un compte historique à données réelles est techniquement lisible par les rôles de recette (définition de POSÉIDON). Tout ce qui sort du périmètre synthétique est de niveau 3.

**Empreintes** : à l'artefact qualifié (début et fin de qualification), à la fusion, à l'écriture distante (avant, puis relecture), et lors d'un changement de protections. Ailleurs : facultatives.

## 2. Les règles actuelles et leur sort

Nature : **C** consigne interne (rien ne l'impose) ; **R** règle interne imposée par l'outil via notre réglage ; **A** protection automatique de Claude Code (hors de notre main).

| Règle | Origine | Nature | Sort | Raison |
|---|---|---|---|---|
| Contrôle SECURITY avant chaque commit ou étape locale | mandats ZEUS (D-195, D-196) ; « opération sensible » lue largement | C | **supprimée** en local | réversible ; QUALYS et revue des protections suffisent |
| Contrôle de sortie SECURITY avant toute fusion | Skill `zeus-delivery-review` | C | **regroupée** : seulement distant, secrets, données, droits, irréversible, protections | contrôle redondant (D-052) |
| QUALYS avant fusion d'un candidat produit ; cinq protections de D-052 ; veto SECURITY | Kris, définitions | C | **maintenue** | protègent un risque réel |
| GO de Kris par étape ou par tour | mandats | C | **regroupée** par chantier | demande de Kris (D-210) |
| Empreintes à tout propos | mandats, QUALYS, Skill | C | **simplifiée** (quatre moments) | valeur seulement là où un objet change de main |
| Un programme par commande | **validée par Kris (D-195)** | C | **bonne pratique** en local ; **maintenue** pour toute commande qui écrit à distance, supprime ou réécrit. Ne change qu'avec son accord | aucune règle ne l'impose ; plusieurs refus ont suivi une commande composée : elle reste conseillée |
| Pas d'évaluation en ligne | mandats ; v2 en proposait le refus | C | **bonne pratique** ; refus v2 abandonnés | un fichier de script a le même pouvoir : le refus ne protège pas et provoque des arrêts. Le contrôle automatique continue de juger |
| Interdits de forme : heredoc, `which`, `python`, `node` du PATH | mandats, HÉPHAÏSTOS, POSÉIDON | C | heredoc, `which`, `python` : **supprimées** ; Node épinglé : **bonne pratique** | forme sans objet protégé ; Node épinglé utile à la reproductibilité |
| `git config`, `hooksPath`, crochets | réglage projet | R | **maintenue** ; doublons v2 non repris | protège la configuration Git |
| Recherche jamais depuis la racine ; filtre d'exclusion non protecteur | mandats | C | **simplifiée** : aucune recherche de **contenu** depuis la racine d'un dépôt, d'un arbre ou de G: ; recherche de noms libre dans le dépôt | les corpus réservés sont dans le dépôt |
| Réglages lus par Read seulement | SECURITY, mandats | C et R | **maintenue** | protections |
| Arrêt au refus ; ni rejeu, ni reformulation, ni autre agent | D-079 | C | **maintenue** | contournement interdit (D-210) |
| Retour vers Kris après tout refus ; « seul Kris autorise la reprise » | mandats récents, plus stricts que D-079 | C | **simplifiée** (§3) | D-079 ne renvoie à Kris que si l'opération est nécessaire |
| Proportionnalité, pas de resollicitation pour un risque accepté | D-052, D-125 | C | **maintenue** | base de cette doctrine |
| Lecture documentaire par mandat à chaque fois | pratique | C | **regroupée** en autorisation permanente (36 `allow`, 2 `ask`) | proposition v2 acceptée (D-200) |
| Relire en entier `ETAT`, `BACKLOG`, `DECISIONS` | définition ZEUS, Skill | C | **simplifiée** (§5) | fichiers trop longs |
| « ZEUS : aucune action en recette distante » | définition ZEUS | C | **maintenue** pour ZEUS lui-même ; la recette passe par les experts sous GO de chantier | séparation utile |
| Refus : envoi Git, `.claude`, CLI `claude`, droits Windows, liens, Hermes, restreint, connecteurs, Skills hors projet, écriture et terminal sur G: | réglage projet | R | **maintenue**, aucun retrait | secrets, protections, irréversible |
| Contrôle du mode auto, chemins protégés, suppressions critiques, mise à l'écart des `allow` larges | Claude Code | A | **inchangée**, aucun contournement | pas à nous ; le mode sans contrôle est exclu |

**Aucune règle `allow` de commande n'est proposée.** Lancement de Node avec joker : interpréteur, règle large. Lancement d'un script nommé : le script est modifiable par les agents, la règle laisserait exécuter un code quelconque sans contrôle. Git en écriture avec joker : options qui écrivent ou réécrivent. Empreintes et Git en lecture avec joker : le traitement des commandes composées n'est pas documenté, et les lectures seules sont déjà approuvées d'office [documentaire, non essayé]. Aucune n'est à la fois utile et démontrée sûre.

## 3. Conduite après un refus

Vaut pour un refus de notre réglage comme du contrôle automatique.
1. L'agent **arrête sa mission** et rend compte : action, motif affiché, état atteint, ce qui reste.
2. L'action refusée n'est **jamais** rejouée, reformulée, découpée, lancée par un autre outil, un autre agent ou ZEUS. Son **effet** n'est pas obtenu autrement.
3. **ZEUS peut sans Kris relancer les AUTRES étapes** si tout est vrai : (a) l'action était superflue ou fautive ; (b) aucun critère de sortie, contrôle ni étape relancée n'a besoin de son résultat ; (c) elle ne visait ni secret, droit, donnée personnelle, production, protection ou surveillance, espace réservé ou restreint, et le motif affiché n'évoque rien de cela ; (d) aucune écriture distante n'est en cours, partielle ou incertaine ; (e) premier refus de la mission. Le nouveau mandat nomme l'action et son effet comme exclus. `DECISIONS.md` note action, motif, justification ; Kris l'apprend au compte rendu suivant.
4. **Sinon, ou au moindre doute : Kris.**

**La limite** : poursuivre ce qui ne dépend pas de l'action refusée n'est pas contourner. Obtenir son résultat, la déclarer superflue parce qu'elle a été refusée, ou abandonner un contrôle qu'elle réalisait, c'est contourner. Un contrôle refusé reste « non fait » et bloque ce qui en dépend.

Exemples : commande sans effet lancée par habitude (D-205) : les autres épreuves auraient pu continuer sous cette règle. Calcul d'empreintes d'un contrôle exigé (D-203), simulation préalable à une fenêtre (D-209) : nécessaires, donc Kris. **La reprise de QUAL-APP4 garde les conditions fixées par Kris (D-210 §2) : arrêt au premier nouveau refus.** Une condition plus stricte d'un mandat l'emporte toujours.

## 4. Ce qui reste imposé par un outil, et ses limites

- **Réglage actuel** : tous les refus listés au tableau (168 entrées), mode sans contrôle désactivé.
- **Après application et témoins** : en plus, refus de lecture des fichiers de secrets par motif, des dossiers restreints, quarantaine, sauvegardes et exclusions de G: ; refus des commandes encodées et de `Invoke-Expression` ; confirmation pour la réserve du banc et `ATLAS-E02`.
- **Limites** : un script ou un programme qui ouvre lui-même un fichier n'est pas arrêté ; Grep et Glob couverts au mieux ; variantes de commandes non listées ; fichiers sensibles au nom neutre. Même compte Windows, aucune isolation. Les dossiers de réflexion restreints sans motif au réglage ne tiennent qu'au mandat. Aucune règle ne garantit l'absence de refus.

## 5. Contexte et continuité

Valeurs proposées (champ par agent, **documenté, non essayé**, version 2.1.296 ou plus ; plafonné à la fenêtre du modèle ; priorité face au réglage utilisateur et à la variable d'environnement non vérifiée ; effet sur l'agent principal non documenté) :

| Agent | Valeur | Raison |
|---|---|---|
| ZEUS, ATHÉNA, ATLAS, SECURITY | 1 000 000 | demande de Kris |
| QUALYS | 1 000 000 | contrat, candidat et série complète à tenir ensemble |
| DEVOS | 600 000 | missions découpées sur contrat ; le champ est fixe et ne suit pas la complexité de chaque mission |
| HÉPHAÏSTOS, POSÉIDON | 400 000 | opérations courtes, sorties volumineuses, preuves déjà écrites en journaux ; moins de jetons |

`ETAT.md`, `BACKLOG.md`, `DECISIONS.md` restent les supports de continuité. **Aucune restriction ne gêne leur entretien** (Read par tranches, Grep, Edit autorisés) ; la gêne vient de leur taille et de l'obligation de tout relire. Proposé, au niveau 1, après la maintenance : `ETAT.md` ramené à l'état courant ; historiques déplacés sans suppression sous `preparation\ARCHIVES\` ; `DECISIONS.md` découpé par tranches avec un index.

## 6. Risques résiduels acceptés avec cette doctrine

- Un secret ou une donnée sensible commité localement sans contrôle indépendant (l'envoi reste refusé ; l'historique le garde).
- Perte de travail local non enregistré, ou erreur dans un outil non protégé fusionnée sans second regard.
- Lecture accidentelle d'un espace réservé par une commande composée ou un script : l'assouplissement du « un programme par commande » augmente ce risque et peut-être les refus.
- En recette, une anomalie vue plus tard, faute de contrôle à chaque geste ; dépense bornée par la seule enveloppe.
- ZEUS juge lui-même qu'une action était superflue, y compris la sienne : seul le journal permet de le contester.
- À réexaminer avant production ou ouverture à des tiers (D-125).
