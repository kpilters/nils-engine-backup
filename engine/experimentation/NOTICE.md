# Banc de conversation assemblée (INT-X1)

Statut : livré par DEVOS, **non qualifié**. Hors ligne : aucun réseau, modèle, base ni n8n. Aucun commit.

## Chaîne jouée
Entrée pilote, conducteur candidat RAC, « Appels » dérivé (INT-D3), copie Calendrier, Passerelle v1.1 : les cinq fichiers JSON sont lus tels quels ; les réglages sont posés en mémoire par le banc. État : double de la migration 03. Base : inventée à la forme d'INT-C1 §1. Modèles : scriptés.

## Fichiers
| Fichier | Rôle |
|---|---|
| `banc\n8n_local.js` | enchaîneur imitant n8n (double, non qualifié comme n8n) ; réseau coupé |
| `banc\monde_invente.js` | identifiants, tarifs, base, porte et modèles inventés ou scriptés |
| `banc\chaine.js` | assemblage de la chaîne et réglages de banc |
| `banc\conversation.js` | joue la conversation, écrit le relevé |
| `banc\essais.js` | 17 essais, dont des constats de limite |
| `releve\RELEVE_CONVERSATION.md` | relevé lisible (produit) |
| `BLOCAGES.md` | ce qui bloque la première conversation |

## Reproduire (Node 22.22.3, un programme par commande)
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\experimentation\banc\essais.js
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\experimentation\banc\conversation.js

Dernier résultat de DEVOS : 15/15 ; entrée pilote 12/12 ; état 15/15 ; Passerelle v1.1 10/10 ; « Appels » 17/17. Essais de la copie Calendrier, `essais_d1`, `essais_d2` et bancs du conducteur : non relancés (fichiers non modifiés).

## Rejeu après AV-IDENTITE (ID-DEV) ; prime sur ce qui suit
20/20 ; `conversation.js` relancé, relevé régénéré. Les doubles imitent les nouvelles requêtes (porte `identite`, `engine.parametres`, `engine.tarifs_modeles`) et **refusent tout autre texte de requête** : aucune lecture de recette. Compte et fiche inventés jouent ceux du pilote ; plus d'alias. Les essais d'alias sont remplacés, O-2 et les refus d'identité ajoutés. **Aucun SQL exécuté.**

## INT-COR (entrée pilote réassemblée)
18/18 : un essai ajouté (E-Z1 à travers le conducteur candidat : rédaction sans usage ou à 0 jeton, coût inconnu, tour suivant refusé). `conversation.js` non relancé.

## Rejeu après AV-DEV (avenant aux gardes, K3, coût ventilé)
17/17. Les deux essais « BLOCAGE constaté » (garde, contacts) sont remplacés par des essais du comportement nouveau ; les essais de coût lisent désormais la somme des `cout_usd` du tour (AV-GARDES §3), mêmes montants. Les paragraphes ci-dessous décrivent INT-X1.

## Corrections faites (livrables d'intégration)
| N° | Cause constatée par le banc | Correction | Fichiers | Essai |
|---|---|---|---|---|
| K1 | l'entrée n'envoyait pas `garde_budget.tarifs_indirects` : « Appels » refusait tout appel du Calendrier (`tarif_indirect_absent`) | tarif du modèle des filtres lu dans les mêmes lignes ; absent : rien n'est ajouté | `entree_pilote\src\n_parametres.js`, `n_preparer_lecture.js`, `n_construire_appel.js` | 1, 7 |
| K2 | la fiche était masquée dans le delta : au tour suivant le conducteur écartait tout l'état (`etancheite:etat_autre_fiche`), relance perdue | la fiche reste aux deux seuls emplacements que le conducteur relit ; masquée ailleurs et dans les textes. **Touche une protection (K3) : revue de SECURITY** | `passerelle\etat\adaptateur_etat.js`, `entree_pilote\src\n_parametres.js` | 2, 5, 6, 15 |
| K3 | le coût de la lecture des filtres n'était pas compté sur un tour validé | jetons mesurés x tarif indirect ; tarif, modèle ou usage absent : coût inconnu | `entree_pilote\src\n_preparer_cloture.js` | 7, 9 |
| K4 | une enveloppe de plus de 5 $ était admise par l'entrée puis refusée par la garde à la première rédaction | refus avant toute dépense (`enveloppe_superieure_a_la_garde`) | `entree_pilote\src\n_parametres.js` | 8 |

Les deux fichiers de `entree_pilote\candidat\` sont réassemblés. Conducteur, « Appels », copie Calendrier et Passerelle : **non modifiés**. Aucun nœud gelé touché, aucun attendu d'essai existant modifié.

Limite de K3 : une entrée de compétence sans champ `mesure` reste non comptée. Le conducteur écrit toujours ce champ ; le double d'un essai antérieur de l'entrée ne l'a pas.
