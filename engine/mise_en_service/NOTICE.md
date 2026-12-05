# Mise en service : fiche unique, bancs manuels, préparation de 02d (INT-FICHE)

Statut : livré par DEVOS, **non qualifié, non importé, jamais exécuté dans n8n ni sur une base**. Local, hors ligne. Aucun commit.

## AV-IDENTITE (ID-DEV) ; prime sur ce qui suit
- Fiche révisée (plus d'alias ni de recette ; §7.0 supprimé ; insertions EOS au §2 ; deux identifiants au conducteur ; essai 9.6). Lancement manuel : compte du Product Owner, supprimé après usage (O-5).
- `empreintes.js` : migrations `01`, `03`, `03b` pris dans `engine\identite\migrations\` (version 1.2). `alias\` : **abandonné**, conservé.
- Essais : 16/16. Voir `engine\identite\NOTICE.md`.

## Fichiers
| Fichier | Rôle |
|---|---|
| `FICHE_SAISIE_PO.md` | fiche unique du Product Owner (SRC-PROC §3), vérifications, retours, liste des fichiers, écarts E-1 à E-5 |
| `APRES_Q1_Q3.md` | ce qui reste à écrire après les relevés ; méthode de génération de `02d` |
| `banc\NILS_PILOTE_banc_refus.workflow.json` | essais de refus 1 à 4 (compte inventé) |
| `banc\NILS_PILOTE_lancement_calendrier.workflow.json` | appelant manuel de la copie Calendrier (étape 10 ; voir E-5) |
| `build\assembler_bancs.js` | produit les deux workflows |
| `build\generer_02d.js` | CSV Q2 EOS vers `02d` et retour ; comparaison Q2 FanZone à `01c` |
| `build\empreintes.js`, `EMPREINTES.txt` | liste et SHA-256 des fichiers ; `--verif` |
| `tests\essais_mise_en_service.js` | 16 essais de développement |

## Reproduire (Node 22.22.3, un programme par commande)
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\mise_en_service\build\assembler_bancs.js
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\mise_en_service\build\empreintes.js
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\mise_en_service\tests\essais_mise_en_service.js

Dernier résultat de DEVOS : 16/16 (après INT-COR : E-1 corrigé dans l'entrée, essai 11 réécrit en conséquence, fiche 0.E ajoutée, empreintes régénérées).

## Limites
- n8n non éprouvé : sous-workflows en essai manuel, application de la liste d'appelants à un lancement manuel, forme du message de refus (imité dans l'essai 4), format des nœuds d'appel.
- La porte des essais est un double écrit d'après la migration 01 ; aucun SQL exécuté, y compris celui que produit `generer_02d.js` et les requêtes de vérification de la fiche.
- `generer_02d.js` n'a vu que des CSV inventés ou reconstitués depuis le relevé M1 ; forme exacte de l'export CSV de l'éditeur non constatée.
- `EMPREINTES.txt` ne vaut que pour l'état présent : à relancer après toute modification d'un fichier listé.
- Le banc et le lancement touchent les appelants de la Passerelle et de la copie (protections) : **revue de SECURITY avant fusion et avant l'avis unique**.
