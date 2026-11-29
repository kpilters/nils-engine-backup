# NOTE D'USAGE L0′ — `phase_a_longitudinal.py` : HISTORIQUE, NON OPÉRATIONNEL, NE PLUS LANCER
Date : 28/11/2026 · Auteur : NILS CORE · Décision : arbitrage de l'architecte (option N-A définitivement retenue ; GO pour L0′) · Verdict SECURITY consolidé du 28/11 §2.

## 1. Statut
Le script `phase_a_longitudinal.py` (copies de travail, copie déployée sur W3 sous `C:\NILS\mnemo\v0_2_3`, empreinte de référence `9ec704c0…` d'après le manifeste du pilote v2.4.1) est classé **HISTORIQUE ET NON OPÉRATIONNEL** :
- il a servi à la **phase A du 26/11/2026** (lignes d'historique 836 et 837 : `--de 1 --a 3` puis `--de 4 --a 7`) ;
- il **ne fait partie d'aucun processus actuel** : aucune des 202 tâches planifiées Windows ni aucun des sept profils cron Hermes ne le référence (scan W3 v3, 0 occurrence du motif) ;
- il écrit par une ancienne voie (`carnet_oublier` à quatre arguments sous le login de nuit) que le lot 2a doit fermer côté serveur.

**Ne pas le lancer.** Ni en entier, ni par tranche (`--de`/`--a`), ni pour « vérifier », ni sous un autre login.

## 2. Ce que cette note ne fait pas
Aucun déplacement, aucune suppression, aucune modification du script, de ses copies, des tests qui l'importent (le banc du pilote v2.4.1 en hérite, **quatre tests historiques l'importent**), du pilote, des manifestes ou des hashs. Cette note est un **document nouveau** ; elle n'est référencée par aucun manifeste existant.
Le déplacement du fichier (option N-B) est **reporté au jalon pilote v2.5** (nouveau manifeste versionné, banc, ratification).

## 3. Où est la protection réelle
Côté serveur, pas dans le fichier : `mnemo_nuit` n'a **déjà pas** EXECUTE sur `objectif_declarer` ; le **lot 2a** retire son EXECUTE sur `carnet_oublier(4)` (après le lot 2a, le script échoue par « permission denied » à l'appel d'oubli, sans effet de bord) ; le lot 2c-bis fermera ensuite l'ancienne signature à `service_role`.
**Fenêtre restante** : de maintenant jusqu'à l'application du lot 2a. Elle est atténuée par la consigne ci-dessus et par le relevé des compteurs à chaque GO (`carnet_oublier(4)` sous `mnemo_nuit` : 1 appel ; `o1` : 2 appels, depuis le 26/11).

## 4. En cas de lancement accidentel
1. Arrêter le processus (Ctrl+C) ; ne pas relancer. 2. Prévenir CORE et SECURITY immédiatement. 3. Ne rien corriger à la main en base. 4. CORE relève les compteurs (`o1`, `carnet_oublier` sous `mnemo_nuit`, `stats_reset`, `dealloc`) et l'empreinte E1-13 : toute variation = incident à instruire avant la moindre autre action.
Deux tentatives de Kris le 28/11 après le scan ont échoué avant toute connexion (mauvais dossier) ; elles n'ont **pas** modifié les compteurs (relevé CORE).

## 5. Contrôles de la présente note (lecture seule)
Avant et après le dépôt : empreintes des copies de `phase_a_longitudinal.py`, des quatre tests importants, du pilote v2.4.1 et des manifestes **identiques** (à relever par MEMORY côté W3, par CORE côté NILS SHARED). Aucun GO base. Pas un prérequis du lot 2a.

## 6. Ce qui reste à confirmer
La liste exacte des **quatre** tests qui importent le fichier (CORE en a lu trois : `test_v022_oubli_autorite.py`, `test_v023_oubli_autorite.py`, `test_oubli_redeclaration.py`) et l'héritage `HERITES` du banc : à confirmer par MEMORY dans sa prochaine note. Cette note ne dépend pas de la réponse.
