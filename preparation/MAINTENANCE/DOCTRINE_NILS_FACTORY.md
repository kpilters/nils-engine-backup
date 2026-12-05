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

## 7. Amendements approuvés par Kris le 04/12/2026 (D-407)

Source : `SIMPL-1_proposition.md`. Cette section **prévaut sur les lignes contraires** de ce document et sur les habitudes de mandat. Phrase d'accord : « J'approuve les amendements S-1 à S-5 et les allègements de SIMPL-1_proposition.md, y compris ceux des conditions de SECURITY qui y sont nommées, sans lever aucun refus ni blocage, sans modifier les GO et fenêtres en cours, les droits ou les réglages ; ZEUS les inscrit dans la doctrine et la modification de zeus.md reste à ma main. »

- **S-1 Mandats.** Un mandat n'ajoute aucune règle de forme, d'empreinte, de listage ou d'avis. Une condition plus stricte nomme son objet sensible et vaut pour cette mission. Les conditions posées pour une reprise passée (D-195, D-310, D-313, D-323) ne se reconduisent pas ; en local, « un programme par commande » est une bonne pratique.
- **S-2 Recherches.** Listage et recherche libres à partir d'un sous-dossier ou d'un fichier nommé ; jamais depuis `C:\NILS`, la racine du dépôt ou d'un arbre, `etudes\` ou G:.
- **S-3 Lecture de G:.** ATHÉNA lit sans GO par mission `05_SKILLS` et les documents de NILS LEGACY que le réglage autorise, sous RC-DP (fichiers signalés, secrets annoncés et corpus scellés ou non classés exclus ; export de workflow non lu si `pinData` ou `staticData` n'est pas vide ou vérifiable). En tête de mission, cinq Glob sur le dossier lu (`**/.claude/**`, `**/.claude`, `**/CLAUDE.md`, `**/CLAUDE.local.md`, `**/.mcp.json`) ; tout résultat arrête. Ceci remplace A3 et la liste figée. Un seul comptage des extraits, par leur auteur.
- **S-4 Avis et qualifications.** Avis SECURITY dans les seuls quatre cas du §3 de `SIMPL-1_proposition.md` : (1) à l'ouverture d'un chantier de recette ; (2) avant fusion d'un changement de protection ou de script d'accès, sur le candidat final ; (3) avant une opération sensible hors de tout GO déjà couvert ; (4) sur écart touchant un objet sensible, ou à la demande de Kris. Aucun pour local, étude, contrat, préparation, tests hors ligne. Une qualification par candidat produit, attendus figés une fois ; empreintes aux quatre moments du §1.
- **S-5 Refus** (remplace le point 3 du §3 ; ne s'applique à ZEUS qu'après modification de `zeus.md` par Kris, la version actuelle, plus stricte, valant d'ici là) : « ZEUS peut sans Kris relancer le travail indépendant si tout est vrai : (a) aucune étape relancée n'a besoin du résultat refusé, et ce qui en dépend reste non fait ; (b) l'objet visé, constaté sur pièce, n'est ni secret, droit, donnée personnelle, production, protection, surveillance ni espace réservé ou restreint, le libellé du motif ne tranchant pas seul ; (c) aucune écriture distante n'est en cours, partielle ou incertaine ; (d) c'est le premier refus de la mission. Le nouveau mandat exclut l'action et son effet ; `DECISIONS.md` le note ; Kris l'apprend au compte rendu suivant. Sinon, ou au doute : Kris. »
- **Allègements** : le sort de chaque règle de procédure est celui du tableau `SIMPL-1_proposition.md` §1.3 ; le périmètre d'autonomie des agents est celui de son §3.
- **Inchangés** : protections essentielles (`SIMPL-1_proposition.md` §4), refus et blocages en vigueur, GO et fenêtres en cours, droits, réglages.

## 8. Sécurité proportionnée en phase Alpha (Kris, 04/12/2026, D-491)

Cette section **prévaut sur les lignes contraires** de ce document, des avis antérieurs et des habitudes de mandat. Contexte posé par Kris : phase expérimentale, un seul utilisateur (lui) ; priorité au fonctionnement du moteur.

**S-6 Trois niveaux de constat.** SECURITY classe chaque constat :

| Niveau | Définition (Kris) | Effet |
|---|---|---|
| **Critique** | risque concret de destruction, d'altération non autorisée des données réelles, de divulgation de secrets ou d'accès illégitime aux comptes | traitement indispensable ; **seul niveau qui peut bloquer** une mise en service |
| **À corriger** | risque identifié nécessitant une amélioration | inscrit au `BACKLOG.md` avec une recommandation proportionnée ; ne bloque pas |
| **Durcissement** | optimisation de la sécurité | traité à la stabilisation, avant l'ouverture élargie ; ne bloque pas |

- Un « Critique » nomme l'objet menacé, qui peut agir, par quel chemin dans la chaîne réelle, et la **correction minimale**. Une possibilité théorique, une imperfection ou un risque non établi n'est pas critique à lui seul.
- SECURITY accompagne le développement ; elle ne pilote pas la feuille de route. **ZEUS arbitre** l'ordre, le calendrier et le traitement des constats non critiques. Un désaccord sur le caractère critique va à Kris.
- Les **incidents historiques de FanZone** sont traités à part des développements d'ENGINE. Ils gardent leur propre niveau et leur urgence ; ils ne bloquent ENGINE que si sa chaîne les aggrave concrètement.
- Une mise en service ne rouvre pas un cycle général d'analyse ou de qualification.
- **Inchangés** : protections essentielles ; contrôles automatiques et conduite après un refus, sans contournement ; accord de Kris et avis de SECURITY pour la production et le sensible ; qualification d'un candidat produit ; conditions posées par Kris lui-même (dont D-376) ; refus déjà opposés par un outil.
- Les blocages écrits avant ce jour ne tombent pas en silence : chacun est reclassé selon cette grille lorsqu'il touche la mise en service en cours.

## 9. Autonomie opérationnelle (Kris, 04/12/2026, D-505) : doctrine permanente

**Développer. Tester. Déployer. Expérimenter. Améliorer.**

- La Factory développe, teste, déploie, diagnostique, corrige et revient en arrière **dans le périmètre et les accès accordés**. Kris teste NILS en golfeur et remonte ses observations ; les bancs soutiennent cette boucle.
- Kris est sollicité seulement pour : une décision stratégique ; une orientation fonctionnelle ; un arbitrage architectural majeur ; un accès ou une autorisation qu'il est seul habilité à accorder ; un risque Critique (§8) ou une opération irréversible.
- Aucune procédure remise à Kris ne lui fait exécuter une opération technique courante. S'il manque un accès, la Factory présente **une seule proposition consolidée d'évolution durable**, pas une suite d'autorisations ponctuelles.
- Environnement visé : NILS ENGINE permanent, indépendant du chat actuel, accessible au compte de Kris, sans mise en service ni remise en état à chaque usage.
- Inchangés : protection du chat actuel, des secrets et des données de production contre les modifications non autorisées ; contrôles automatiques, sans contournement ; toute évolution de permissions est explicite.
- **Ce paragraphe fixe la méthode ; il n'accorde à lui seul aucun accès.** Les accès sont ceux de la proposition `preparation\AUTONOMIE\PROPOSITION.md`, accordés par Kris le 04/12/2026 (D-507) ; ils ne valent qu'après un avis de SECURITY sans constat Critique, l'installation unique par Kris et leur application constatée.
