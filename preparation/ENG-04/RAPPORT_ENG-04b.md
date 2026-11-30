# ENG-04b - Rapport de livraison - script de comparaison et execution

- **Mission** : ENG-04b (ROAD TO ALPHA). Mandant : ZEUS. GO 3. Responsable : DEVOS. Date : 30/11/2026.
- **Branche** : `eng/eng04b`, creee depuis `main` (`806f451`). Pas de fusion.
- **Contrat** : `preparation/ENG-04/ECARTS_RECETTE_PRODUCTION_v1.md` 4.1 a 4.5 ; D-073, D-074, D-088, D-089.
- **Statut** : livre pour qualification. DEVOS ne prononce pas sa recette.
- **Notation** : [V] verifie par une execution de cette mission ; [D] declare ; [I] inconnu.

## 1. Livrables

| Chemin | Role |
|---|---|
| `outils/eng04/comparer.mjs` | Script (Node ESM, sans dependance, hors ligne) : controles K-1 a K-6, comparaison, pertinence, ecarts connus, sorties |
| `outils/eng04/tests/comparer.test.mjs` | 40 tests sur CSV synthetiques (`node:test`) |
| `outils/eng04/tests/importer_seulement.mjs` | Aide d'un test (import du composant sans effet de bord) |
| `preparation/ENG-04/SYNTHESE_ECARTS_v1.md` | Synthese issue de l'execution (comptes, C-1 a C-4, ecarts `pertinente_alpha`) |
| `preparation/ENG-04/RAPPORT_ENG-04b.md` | Ce rapport |

Hors depot, dans `C:\NILS\restreint\ENG-04\sorties\` : `ENG04_ECARTS_EOS_20261130.csv`, `ENG04_ECARTS_FANZONE_20261130.csv`, `ENG04_CONTROLES_20261130.txt`, `ENG04_SYNTHESE_20261130.md`.

## 2. Reproduction

Node de reference : `C:\NILS\outils-externes\node-v22.22.3\node.exe` [V] (SHA-256 `780f44f2c53c108bae261ada21a525b4bfe733c020ac85e41bfe94479090ac9b`, conforme au debut `780f44f2` et a la fin `ac9b` annonces).

```
<node> --test outils/eng04/tests/comparer.test.mjs
<node> outils/eng04/comparer.mjs --eos-recette F --eos-production F --fanzone-recette F --fanzone-production F --sortie DOSSIER --date AAAAMMJJ
```

Codes de sortie : 0 comparaison faite ; 2 echec K-1 a K-5 (aucune comparaison ecrite) ; 3 K-6 (arret, aucune comparaison ecrite) ; 64 erreur d'usage. Le script n'ecrit que dans `--sortie`. La date vient de l'argument, jamais de l'horloge.

## 3. Tests

**40 tests, 40 reussis, 0 echec** [V] (derniere execution, apres la derniere modification du script). Couverture : analyseur CSV (guillemets, `;`, `,`, retour a la ligne dans un champ, CRLF) ; fichiers identiques ; cle d'un seul cote ; attribut different ; BOM et CRLF ; lignes `SET` en tete ; determinisme octet pour octet et tri binaire ; absence de toute valeur de la section 00 dans les sorties ; pertinence ; ecarts connus (EC-02, EC-05, EC-06, EC-07, EC-10, EC-12) et `nouveau` ; K-1 a K-5 en echec ; K-6 (UUID, adresse, 16 chiffres, motif dans une cle, exemption `*_md5` et section 00, valeur non reproduite) ; C-2 a C-4 ; regroupement des droits ; ecriture limitee au dossier de sortie ; arguments ; import sans effet de bord ; empreinte SHA-256. Tous les CSV de test sont synthetiques. Non executes : aucun test prevu n'a ete omis.

## 4. Empreintes SHA-256 des quatre CSV compares [V]

| Fichier | SHA-256 | Octets | Lignes de donnees |
|---|---|---|---|
| EOS_RECETTE.csv | `3432f3c9be9e75ce1d84b6d17625c56d2bc24bded050d1b785d52908a26a196f` | 190061 | 1656 |
| EOS_PRODUCTION.csv | `0917fb8c8ef6dfd529a9972aefd0bcc66e4fddb331520976726ea85fb6120e7a` | 632955 | 5557 |
| FANZONE_RECETTE.csv | `9f64a7da572638fdd3b6558a39e0f53d410689593bae4bbb9b5e98f2d8534eb3` | 117812 | 1087 |
| FANZONE_PRODUCTION.csv | `9eb821261e48c1a06e47b0c9a81e59d72068475767a8cb60cfce73d3431e1129` | 1871354 | 15634 |

Les empreintes sont calculees par le script et recoupees avec `Get-FileHash` (identiques). Les nombres de lignes correspondent a ceux annonces dans le mandat.

## 5. Controles K-1 a K-6 par fichier [V]

| Fichier | K-1 | K-2 | K-3 | K-4 | K-5 | K-6 |
|---|---|---|---|---|---|---|
| EOS_RECETTE | OK | OK | OK (1656) | OK | OK | OK, aucun motif |
| EOS_PRODUCTION | OK | OK | OK (5557) | OK | OK | OK, aucun motif |
| FANZONE_RECETTE | OK | OK | OK (1087) | OK | OK | OK, aucun motif |
| FANZONE_PRODUCTION | OK | OK | OK (15634) | OK | OK | OK, aucun motif |

**K-6 : non declenche.** Aucun arret. Le detail par fichier est dans `ENG04_CONTROLES_20261130.txt` (hors depot, sans valeur).

## 6. Criteres (resultats de l'execution)

| Critere | Resultat |
|---|---|
| C-1 | oui |
| C-2 (EOS recette : I-01, I-02, I-06, tables et colonnes) | oui (12 cles sur 12 a `true`) |
| C-3 (FanZone recette : `_nils_fiche_active_compte(uuid)`) | oui |
| C-4 (EOS recette : `carnet_lire_pour_tour(text, bigint, uuid)` et les trois roles E1) | oui |
| C-5, C-6 | hors de cette mission (C-5 : v2 d'ATHENA ; C-6 : deux releves EOS Recette a deux dates) |

## 7. Ecarts `pertinente_alpha`

| Projet | Lignes en ecart `pertinente_alpha` | dont `nouveau` | dont connus (liste fermee) |
|---|---|---|---|
| EOS | 302 | 184 | 118 |
| FanZone | 61 | 45 | 16 |
| **Total** | **363** | **229** | **134** |

Comptes par section et par classe, et liste complete (droits regroupes par objet et role) : `SYNTHESE_ECARTS_v1.md`. La version du serveur differe entre recette et production dans les deux projets (comparaison seule, sans valeur ; EC-14).

Constats de lecture, a classer par ATHENA (C-5), non interpretes ici :
- **I-06 (EOS)** : `supervision.ia_tarifs` differe (RLS ; defauts de `cache_lecture` et `cache_ecriture`) et une colonne `cache_ecriture_12h` n'existe qu'en recette. Les colonnes lues par P2-a existent des deux cotes (C-2).
- **I-07 (EOS)** : `carnet_joueur`, `mnemo_v_tours`, la colonne `nils_orch_tours.fiche_id`, les politiques `carnet_*` et les droits des roles `mnemo_*` et `nils_ordre_*` n'existent qu'en recette : ils ne sont pas dans la liste fermee (seuls les objets E1 nommes l'etaient) et sortent donc en `nouveau`.
- **Droits `anon` / `authenticated` (EOS)** : tous les privileges sur `nils_orch_etat`, `proto_tours` et `proto_conseil_journal` existent en recette et pas en production.
- **I-03 (FanZone)** : `_nils_fiche_active_compte` existe des deux cotes (C-3) mais son corps differe (empreinte) ; le droit d'execution du role `n8n_recette_fz` n'existe qu'en recette. C'est le cas que EC-08 laissait ouvert ([I]).
- **I-08 et I-09 (FanZone)** : `nils_analyse_carte`, `analytics.analyse_carte_niveau1`, `proto_diagnostic` et la plupart des `proto_*` n'existent qu'en production ; `proto_ouvrir_contexte` existe des deux cotes avec un corps different. Le conducteur de recette ne peut donc pas lire ces objets dans FanZone Recette (pertinent pour EC-11).
- **Roles** : `n8n_recette_fz` et `skills_recette_fz` existent en recette seulement (FanZone). En EOS, des droits du role `n8n_recette_eos` sur `comptes_test`, `kg_reglage` (deux colonnes) et `recette_fiches_lire` n'existent qu'en recette. Ce nom de role n'etait pas dans la liste des roles nommes, il est suivi par le motif `n8n*`.

## 8. Choix d'implementation et ecarts au contrat

1. **Inventaire des objets pertinents** : repris de la liste `attendus` du fichier SQL (tables, vues, fonctions I-01 a I-10), plus le prefixe `public.proto_` (I-09). `nils_ordre_attribuer` (EC-08), non present dans I-01 a I-10, n'est pas inclus. Les contraintes, index et declencheurs d'une table de l'inventaire sont comptes comme pertinents, au meme titre que la table (le contrat ne les cite pas explicitement).
2. **Sections 12 a 16** : `hors_alpha` par application litterale du contrat (roles, appartenances, droits de schemas, privileges par defaut, extensions). Le script donne seulement, a titre d'information, le nombre d'ecarts de la section 12 sur les roles E1 (EOS : 3).
3. **Section 17** : un ecart `different` (true contre false) est classe comme `recette_seule` ou `production_seule` pour la recherche de la reference connue.
4. **Liste fermee des ecarts connus** (`ECARTS-CONNUS-v1`, dans le script) : EC-02 (schema `pro`, FanZone, production seule) ; EC-04 (droits `anon` et `authenticated`, FanZone) ; EC-05 (table temoin, recette seule) ; EC-06 (objets E1 nommes, EOS, recette seule) ; EC-07 (colonne `statut`, defaut ou nullabilite) ; EC-10 (`conseil_fiches` en production seule, `recette_fiches_lire` en recette seule) ; EC-12 (`pg_cron`, production seule). Chaque entree est bornee par projet et par sens de l'ecart ; un ecart de meme objet dans l'autre sens, ou avec un autre attribut, reste `nouveau`. EC-01, EC-03, EC-08, EC-09, EC-11, EC-13, EC-15 ne se lisent pas dans le catalogue ; EC-14 est signale par la version du serveur. EC-08 n'est pas dans la liste : sa verification est un ecart `nouveau` (voir 7).
5. **Version du serveur** : rapportee dans la synthese comme `identique` ou `different`, sans valeur, par application de l'exigence "aucune valeur de la section 00".
6. **Fichier de controles** : le script ecrit en plus `ENG04_CONTROLES_<date>.txt` (resultats K-1 a K-6, empreintes), sans valeur de donnee, y compris en cas de K-6.
7. **Role du fichier (K-4)** : determine par l'argument (`--*-recette`, `--*-production`), non par le nom du fichier.
8. **Pas de colonne `classe`** dans le CSV (le contrat fixe six colonnes) : la classe se lit dans `pertinence` et `reference_connue`.

## 9. Conditions et incidents

- Branche `eng/eng04b` creee depuis `main` ; aucun changement de branche ensuite. Les chemins interdits n'ont pas ete touches (`engine/`, `contrats/`, `.claude/`, `.gitignore`, `.gitattributes`, `outils/campagne*.ps1`, `outils/dialoguer.ps1`, `preparation/K2/`, `etudes/ATLAS-E02/`). `etudes/ATLAS-E02/` etait deja non suivi avant la mission et n'est pas inclus dans les commits.
- Lectures sous `C:\NILS\restreint\` : les quatre CSV, le dossier `sorties\` (ecriture et relecture des sorties) et le listage du dossier `ENG-04\` pour constater les quatre noms. Rien d'autre, rien sous `K2\`.
- **Incident de forme (sans effet)** : une commande shell de test a ete lancee avec un heredoc vide, interdit par le mandat. Elle n'a rien ecrit ni lu ; l'ecriture des fichiers a ensuite ete faite avec l'outil d'ecriture.
- Aucun refus d'outil ou de permission rencontre. Aucun reseau, G:, n8n, Supabase, LLM, Python, `which`, `git config`, `node -e`. Aucun secret, hote, URL, reference de projet ni identifiant reel dans le depot ou ce rapport (verification par motif sur la synthese deposee : aucun UUID, aucune suite hexadecimale de 32 caracteres, aucune adresse, aucun lien).
- Determinisme [V] : deux executions sur les quatre CSV donnent des sorties identiques octet pour octet (comparaison de SHA-256 sur les quatre fichiers de sortie).
- La synthese deposee contient les cles de production en ecart (noms d'objets, de roles et de privileges), conformement a la demande de liste ; elle reste une information de structure de la production. A ZEUS de confirmer qu'elle peut rester dans le depot au regard de O-1 / D-074.

## 10. Dependances restantes et prochaine action proposee

1. Qualification par QUALYS du script, des tests et de la synthese.
2. ATHENA : classement B, R, A ou H des 229 lignes `nouveau` et des ecarts connus (C-5, v2), en regroupant par objet.
3. D-089 : l'application des regles de refus K5 sur `C:\NILS\restreint\**` peut suivre, cette comparaison etant faite.
4. C-6 et O-4 restent a Kris et ATHENA (deux releves EOS Recette ; roles de connexion des credentials n8n).
