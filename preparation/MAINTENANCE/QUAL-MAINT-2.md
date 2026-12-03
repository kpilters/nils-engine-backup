# QUAL-MAINT-2 : requalification du paquet de maintenance (reprise)

03/12/2026. QUALYS, mandat ZEUS (GO 3, D-210, D-212 à D-214). Rien n'a été appliqué au réglage réel.

## Verdict

**Remise à Kris ACCEPTÉE sous réserve non bloquante.** Toute la série prévue a été jouée sur arborescences factices, sauf le refus avec jonction (**non éprouvé**, voir plus bas). Ce point ne concerne que les paramètres d'essai, que Kris n'utilise pas ; sur le dépôt réel, le refus par chemin a été éprouvé. Ce n'est pas un ACCEPTÉ sans réserve.

## Version testée

Empreintes SHA256 des 21 fichiers de `preparation\MAINTENANCE\` (20 du paquet, plus `QUAL-MAINT.md`) **identiques au début et à la fin**. Script `appliquer_maintenance.ps1` : `1ED7C2A3…7CC267DB`. Réglage préparé `296648B3…FB60487` (inchangé depuis le cycle 1). Pas de différence dans `git status` sur `preparation` au début ni à la fin. Dernier changement du dossier : commit 74af958 (MAINT-03), antérieur au cycle 2.
Mon relevé d'empreintes du cycle 2 n'a pas été conservé. La continuité avec le cycle 2 repose donc sur git, pas sur mes empreintes.

## Méthode (limite D-214)

Deux arborescences factices `qm3\A` et `qm3\B` dans le dossier temporaire de session. Chacune porte le marqueur et 20 fichiers synthétiques, écrits par l'outil Write sans copier aucun contenu réel. Elles ont ensuite été lues, modifiées et nettoyées **uniquement par le script livré**, lancé tel quel à son emplacement :
`powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\appliquer_maintenance.ps1" -Mode <Mode> [-ConfirmationEssai] [-SimulerEcart] -Racine "<arbre>"`.
Le diagnostic repose sur les sorties du script. La commande refusée au cycle 2 n'a été ni rejouée ni remplacée. Aucune écriture sous le `.claude` réel. Ancien générateur `qm.ps1` : il n'a pas servi et n'a pas été corrigé. Le défaut « 6 agents comptés à 1 » n'apparaît pas avec des données indépendantes : le script compte exactement. La cause probable est ce générateur, mais elle n'a pas été diagnostiquée, car cela aurait demandé de lire l'arbre `qm2` hors du script.
Après l'application, l'outil a affiché de lui-même des notices de changement des fichiers factices de B. Elles n'ont pas été demandées et n'ont pas servi au diagnostic.

## Cas et résultats

| Cas | Résultat |
|---|---|
| A : Verifier | CONFORME. Lignes remplacées 5/3/0/0/1/1/2/2, Skill 9, comptes 36/2/213. |
| A : Appliquer `-ConfirmationEssai -SimulerEcart` | Code 1. Sauvegardes faites, écart simulé, retour arrière automatique : 10 fichiers restaurés, empreintes identiques. Message « MAINTENANCE NON APPLIQUEE ». |
| A : Verifier ensuite | Fichiers d'origine revenus (tous les nombres conformes). Seuls écarts : les 4 sauvegardes présentes, code 1. |
| A : RetourArriere `-ConfirmationEssai` | Code 0. 10 fichiers restaurés, empreinte du réglage `94AA3061…6326E1D11` = empreinte d'avant la maintenance. |
| A : Appliquer avec sauvegardes présentes | Refus avant toute écriture, code 1. |
| B : Appliquer `-ConfirmationEssai` | Code 0. Double vérification, sauvegardes, 10 fichiers identiques à la copie préparée, comptes 36/2/213 relus. |
| B : Temoins, puis second lancement | 4 témoins créés et affichés ; le second lancement est refusé (« Existe deja »), code 1. |
| B : Nettoyer, puis second lancement | 4 témoins supprimés, dossiers vides retirés, aucun écart ; au second lancement, tout est « Deja absent ». |
| B : RetourArriere `-ConfirmationEssai`, puis Verifier | Code 0. Empreinte du réglage identique à celle d'avant ; Verifier confirme les fichiers d'origine (4 écarts de sauvegarde seulement). |
| Paramètres d'essai, `-Mode Verifier` seulement : dépôt réel, `preparation` (avec `-SimulerEcart`), parent `C:\NILS`, casse `c:\nils\NILS-ENGINE`, point final `nils-engine.`, nom court `NILS-E~1` | Tous refusés : « designe le depot reel… », rien de modifié, code 1. |
| Racine de disque `C:\` | Refusée : « chemin non local ou racine de disque ». |
| Dossier hors dépôt sans marqueur | Refusé : « marqueur … absent ». |
| Marqueur au texte faux (minuscules), `-Mode Appliquer` | Refusé : « marqueur au texte inattendu ». |
| Aucune sortie de `-Racine` | `git status` de `preparation` réel vide à la fin. Le script n'a jamais dépassé la garde sur le réel. |

Ce qui avait été établi au cycle 2 (D-213) porte sur des fichiers inchangés (git) et est repris : E1 et E2 levés, nombres de lignes conformes aux définitions actives, 168 refus actuels repris. Contrôle ponctuel refait : la règle « un programme par commande » est obligatoire pour l'écriture distante, la suppression et la réécriture chez les 5 agents concernés ; les conditions « évoque rien » et « nomme l'action » sont présentes chez ZEUS. La comparaison avec les définitions actives réelles n'a pas été refaite (D-214). Le `-Mode Verifier` de Kris sur le réel la refera et refusera toute dérive.

## Non éprouvé

- **Refus avec jonction** (bloquant pour un ACCEPTÉ sans réserve, pas pour la remise) : il faudrait créer une jonction, ce qui manipule l'arbre hors du script. Le code a seulement été relu.
- Interruption au clavier (Ctrl+C) : non provoquée. Le chemin de retour arrière qu'elle déclenche (`finally`) est le même que celui éprouvé avec `-SimulerEcart`.
- Confirmation tapée `SESSIONS FERMEES` réussie : non tapée. Seuls le paramètre d'essai et le refus sans confirmation (cycle 1) ont été éprouvés.
- Essais T1 à T6 et réglage de contexte par agent : ils demandent des sessions réelles et relèvent de la procédure de Kris.

## Écarts documentaires (non bloquants)

`PROCEDURE_MAINTENANCE.md`, lignes 6 à 9 : l'état des essais est périmé, et le renvoi vise `QUAL-MAINT.md` avec un « verdict ACCEPTÉ ». Il faudrait renvoyer à ce fichier et à sa réserve. QUALYS ne le corrige pas.

Indépendance : fonctionnelle seulement (même compte Windows). Aucun refus d'outil, aucun commit, aucun outil `mcp__`.
