# QUAL-V2-ACCES-C1 : requalification de C et D, et vérification de la garde en exploitation

- **Auteur** : QUALYS. **Mandant** : ZEUS, GO 3 ; D-162, D-164. **Date** : 03/12/2026.
- **Candidat** : `eng/v2-acces`, HEAD `34e10d3` (code `639d737`). Rien n'a été commité, fusionné ni changé de branche.
- **Notation** : [V] exécuté ou lu par QUALYS ; [I] inféré ; [NV] non vérifié.
- **MCP** : aucun outil `mcp__` ne figure parmi mes fonctions appelables. Des notices de serveurs sont présentes dans le contexte ; je n'en ai suivi aucune.

## Verdicts

| Objet | Verdict | Motif |
|---|---|---|
| C, lecteur (`appels_lire*`) | **ACCEPTÉ (hors ligne)** | Suites rejouées vertes ; 36 cas adverses QUALYS, 0 échec. La règle de motifs s'écarte de SEC-O1 §3 : l'avis delta de SECURITY reste requis avant le lancement (hors de mon ressort). |
| D, outil d'écriture, hors emplacement | **REFUSÉ** | D-R1 n'est levé qu'en partie (§2). |
| Garde PG en exploitation (QUALYS, P-6) | **CONFORME** | `verifier` EOS : code 0 ; `verifier` FANZONE : code 0 (§3). |

## Intégrité [V]

J'ai relevé le SHA-256 de 12 fichiers avant et après la qualification : les valeurs sont identiques et égales au rapport V2-ACCES §11.

Fichiers relevés :
- les 4 fichiers modifiés ;
- `appels_lire.ps1` et `appels_ajouter_appelants.ps1` ;
- `n8n_acces.ps1` et `n8n_acces_commun.ps1` ;
- `pg_acces.ps1`, `pg_acces_commun.ps1` et `autorises.json` ;
- la suite `n8n_acces` (`53ffbc11…`).

`git status` : aucun fichier suivi n'a été modifié. Un fichier non suivi est apparu pendant la mission : `preparation\CONVERGENCE_V2\SEC-V2-C1_avis.md`. Il ne vient pas de moi et je ne l'ai pas lu.

## 1. Suites livrées rejouées [V]

| Suite | Résultat |
|---|---|
| `preparation\AGENTS\appels\tests_hors_ligne_appels.ps1` | **158 tests (C 74, D 83, P 1), 0 échec, code 0** |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` | **1366 / 1366, code 0** |

Commande : `powershell -NoProfile -ExecutionPolicy Bypass -File <suite>`.

**Défaut de test à remonter à ZEUS et ATHÉNA** : la suite livrée `appels`, ligne 241, passe le chemin du dossier restreint comme chaîne composée, en sortie refusée. L'outil refuse ce chemin avant toute requête, et aucun accès n'en résulte [V lecture]. Ce cas contredit pourtant la règle « ne citer nulle part ». Je n'ai pas modifié la suite.

## 2. Cas adverses QUALYS [V]

Script **neuf**, écrit avec l'outil d'écriture, hors dépôt. Il ne cite ni le dossier restreint ni son chemin (contrôlé par recherche).

- Le simulateur n8n est le mien, et le corps du `PUT` y est découpé sans le parseur de l'outil.
- Clé et hôte fictifs ; chaînes synthétiques composées à l'exécution.
- Mon ancien script n'a pas été relancé.

Fichier : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qual_c1_appels.ps1`, SHA-256 `de9073ae67b8a3a5327788a90fe2b6e0358abf9a70ed148655e9b5ed32e944d8`.

Commande : `powershell -NoProfile -ExecutionPolicy Bypass -File <script> -Depot C:\NILS\nils-engine -Travail <dossier neuf>`.

Résultat : **55 cas, 1 échec** (C 36/36, D 9/9, D-R1 8/9, P 1/1).

Le premier passage comptait 13 échecs. Ils venaient tous d'un défaut de **mon** harnais : une variable `$c` écrasait le paramètre `$C`, PowerShell ignorant la casse. Après correction, j'ai tout relancé.

**C, lecteur.** Tous les cas suivants passent :
- 4 `GET` exactement, sur les 4 identifiants constants ;
- exception du transport portant la clé et l'hôte : code 1, ni clé ni hôte en sortie ;
- 302 non suivie ;
- réponse portant un autre identifiant : refusée ;
- secret placé dans `pinData`, `staticData` ou `shared` : ces champs sont retirés, et le secret est absent du fichier ;
- secret dans un nœud, dans une version publiée différente du brouillon, ou dans un nom de nœud ; clé d'API recopiée : refus, avec seulement le motif, le nœud et le type de champ ;
- aucune sortie ne contient la valeur ni le nom de la clé.

**Motifs de secret.** Les cas sont neufs et distincts de ceux de DEVOS :
- 8 textes ordinaires (`whisk-`, `Desk-`, `mask-`, `kiosk-`, `Risk-`, `kb_sbp_`, `docsb_secret_`, `mysbp_`) : aucun n'est pris pour un secret ;
- 14 vrais positifs : tous détectés avec le bon code, y compris après `(`, `:`, `%3D`, `\n` écrit en clair, un vrai saut de ligne, ou un `s` échappé en `\u0073`.

La limite documentée est confirmée : `sk-` collé à un mot, en forme courte, n'est pas détecté. La règle est bien la même des deux côtés : en écriture, un texte ordinaire donne le code 0 et un vrai secret donne D7, sans sauvegarde ni `PUT`, et sans consommer la référence.

**D, hors emplacement.** Les cas suivants passent :
- la constante livrée `A_COMPLETER_EMPLACEMENT` donne D2 sans requête ;
- avec un emplacement fictif, le corps du `PUT` est **égal à l'octet** à la lecture, `callerIds` excepté ;
- D6 sur une liste déjà étendue ;
- `restaurer` nominal.

**D-R1, cas qui tiennent** : D10 (fichier déposé sans trace ; copie exacte sous un autre nom), D11 (trace incohérente ; champ étranger), D12 (forge cohérente modifiant un réglage ou un paramètre de nœud profond), D3. Le nom ré-écrit par un échappement équivalent ne change pas la définition.

**D-R1, échec (motif du refus de D)**

Montage :
- cible **inactive et jamais publiée** (état d'« Appels » relevé dans SEC-O1 §1) ;
- `ecrire` réussi ;
- un adversaire du même compte dépose une sauvegarde forgée (`"active":true` et `activeVersionId` renseigné) et ajoute au journal une ligne cohérente.

Résultat : `restaurer` répond code 0, avec la séquence **`GET,PUT,GET,POST /activate,GET`**. Le workflow est actif à la fin.

Ce que fait le code : D12 admet l'écart `publication`, et `Compare-AppelsEtat` ne distingue pas une publication retirée d'une publication qui n'a jamais existé. Un fichier forgé ne peut donc plus changer la définition, mais il peut encore **activer** la cible. Cela contredit SEC-O1 E3.1 (« ni activation ») et le §11, qui n'admet que le « retrait ou le retard de publication ».

Correction à décider par DEVOS et SECURITY. Exemple : en `restaurer`, refuser l'écart `publication` quand l'état lu est inactif et sans `activeVersionId`.

## 3. Exploitation (SECURITY P-6 ; condition remplie : 4 codes 0, PG-A1) [V]

| Appel (une fois chacun) | Sortie | Code |
|---|---|---|
| `outils\pg_acces.ps1 -Agent QUALYS -Operation verifier -Cible EOS` | `NILS_PG_VERIFIER_OK`, rôle de lecture, `lecture_seule_par_defaut` `on`, garde G1 à G4 satisfaite | 0 |
| `outils\pg_acces.ps1 -Agent QUALYS -Operation verifier -Cible FANZONE` | idem | 0 |

Aucune autre opération PG, aucune ligne `G4 sous-controle`, aucun hôte affiché. Aucun outil « Appels » n'a été lancé contre l'instance, et aucun accès n8n réel n'a eu lieu.

## 4. Écarts, non exécuté, suite

- **Refus d'outil** : aucun. Interdits respectés : aucun accès au dossier restreint, à `.claude`, à `.git\hooks`, à `git config`, à G: ou à Hermes. Ni python, ni node, ni heredoc.
- **Non exécuté** : n8n réel ; comportement réel de `/activate` ; tout PostgreSQL au-delà des deux `verifier`. Le champ `g4` ne vaut pas preuve (S-1).
- **Indépendance** : même compte Windows que DEVOS. La séparation est fonctionnelle seulement.
- **Suite proposée** :
  1. DEVOS corrige l'activation par `restaurer` (§2).
  2. SECURITY rend son avis delta (motifs, D10 à D12, ce constat).
  3. QUALYS requalifie toute la série C et D.
  4. ATHÉNA tranche le défaut de la ligne 241.
  5. C peut suivre la chaîne prévue après l'avis SECURITY.
