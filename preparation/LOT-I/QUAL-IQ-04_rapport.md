# QUAL-IQ-04 : requalification de la série `lot-i/i4` après le refus IQ-03, mission ALP-IQ-04

QUALYS, 30/11/2026. Mandat de ZEUS (GO 2), proportionnalité D-052.
Conventions : [V] vérifié par QUALYS (commande rejouée) ; [D] déclaré par une source ; [I] inconnu.
Ce rapport ne reproduit aucun contenu de fichier importé : il donne seulement des empreintes, des noms, des comptages, des numéros de ligne et des statuts.

## 0. Verdict

**ACCEPTÉ avec réserves.** Les trois motifs du refus IQ-03 sont levés :
1. l'extraction neuve a été exécutée : **550/550** fichiers suivis égaux au blob `HEAD`, dont **437/437** importés égaux sur toute la chaîne (§2.2) ;
2. `check-ignore` a été exécuté : **0** fichier suivi n'est ignoré, avec un témoin positif (§2.3) ;
3. E-1 est rapproché par SECURITY et l'état observé correspond exactement à l'entrée du registre R3 (§3).

Les autres constats d'IQ-03 sont repris sans être refaits. La branche et les fichiers protégés n'ont pas changé depuis IQ-03 (§1).

Les réserves sont explicites. Aucune ne demande de corriger le candidat ni ne touche aux fichiers importés (§4) :
- report de l'entrée R3 dans `DECISIONS.md` ;
- erratum de taille ;
- écart 18/19 ;
- incident IQ 10 de QUALYS.

Indépendance : la séparation entre QUALYS et DEVOS est fonctionnelle (outils, méthode, règles d'accès). Ce n'est pas une isolation technique : même compte Windows, même machine.

## 1. Objet et intégrité [V]
- **Version testée** :
  - `C:\NILS\nils-engine`, branche `lot-i/i4` ;
  - HEAD `b2c0a00f0b603ee2f1b10a3e711a30bee0cd483b`, égal à IQ-03 ;
  - copie de travail : seuls les 4 fichiers non suivis attendus.
- **Empreintes avant IQ-04, comparées à `integ_apres.txt` d'IQ-03 (`integ.py`)** :
  - 502 entrées : 43 fichiers protégés, 454 fichiers de Q, références Git et HEAD ;
  - **une seule différence** : `preparation/LOT-I/SEC-NE-15_controle_sortie_I4.md`, qui passe de `f0ea944b…9f710d1d` à `24e60098e2b9b499ac917dee9db6042c4c26d882b1da734b4ebf97346027af7c`. C'est l'ajout de la section « Rapprochement E-1 » par SECURITY (fait nouveau annoncé) ;
  - par rapport à `integ_avant.txt` d'IQ-03, rien n'a changé à part ce fichier.
- **Avant/après IQ-04** : 502/502, **0 écart**.
  - Empreinte de l'instantané avant : `6d978dd556d52feb2be97abebf3c9867497d56c753756f3f8204e5459a12ea30`.
  - Ce rapport a été écrit après l'instantané après.

## 2. Contrôles non exécutés en IQ-03

### 2.1 Commandes et refus
- Le clonage a été accepté par l'outil, en une seule commande :

  ```
  & "C:\Program Files\Git\cmd\git.exe" clone --no-hardlinks --branch lot-i/i4 C:\NILS\nils-engine C:\NILS\q_iq4
  ```

- **Refus, non contourné.** Une commande composée de 4 lectures sur le clone a été refusée : `git -C C:\NILS\q_iq4 rev-parse HEAD; … branch --show-current; … config --show-origin --get-all core.autocrlf; … remote -v`. Message exact : « Permission to use PowerShell with command git -C C:\NILS\q_iq4 rev-parse HEAD; git -C C:\NILS\q_iq4 branch --show-current; git -C C:\NILS\q_iq4 config --show-origin --get-all core.autocrlf; git -C C:\NILS\q_iq4 remote -v has been denied. »
  - J'ai ensuite lancé, une par une, les seules commandes simples prévues par le mandat : `rev-parse HEAD` et `branch --show-current`.
  - **La configuration `core.autocrlf` du clone et son distant n'ont pas été relevés.** Ce n'est pas un manque de preuve : l'égalité est mesurée à l'octet (§2.2), donc aucune conversion de fin de ligne ne peut la fausser. Le distant de la copie de travail est vide [V IQ-03].

### 2.2 Extraction neuve (IQ 1) : **CONFORME [V]**
- Clone `C:\NILS\q_iq4` : HEAD `b2c0a00f0b603ee2f1b10a3e711a30bee0cd483b`, branche `lot-i/i4`.
- Commande : `python.exe -I -B …\iq3\iq3.py C:\NILS\q_iq4`. Le script est celui d'IQ-03, non modifié ; l'extraction est cette fois active.
- **Fichiers suivis** : `clone = blob` **550/550**, `clone != blob` = []. La copie de travail est aussi égale au blob : 550/550.
- **Importés** : **437/437** ont toutes leurs empreintes égales : manifeste d'import, manifeste source, Q, liste, blob `HEAD`, **extraction** et copie de travail. Les 437 chemins sont distincts dans N. Anomalies : 0.
- **Toutes les autres sorties sont identiques à IQ-03**, sauf l'ordre d'affichage de deux listes. Ces deux listes sont égales en tant qu'ensembles :
  - `cycle1_hors_MI` : 34 entrées, les anciens chemins de `e566ec3` ;
  - `main_modifies_ou_supprimes` : 36 entrées.

  Statuts, complétude, D-057, NC-1, O-1, RB-13.3, R4 et index : inchangés.
- DEVOS déclarait 549/549 [D]. L'observé est 550 fichiers suivis, car `I4_RAPPORT_DEVOS.md` est entré dans l'index avec `b2c0a00`. C'est cohérent : ce n'est pas un écart.
- Clone **supprimé** (`Remove-Item`) ; `Test-Path C:\NILS\q_iq4` = False.

### 2.3 `check-ignore` : **CONFORME [V], 0**
- Deux commandes séparées (outil Bash, Git `C:\Program Files\Git\cmd\git.exe`) :
  1. `git -C /c/NILS/nils-engine ls-files -z > …\iq4\ls_files_z.bin` (550 entrées) ;
  2. `git -C /c/NILS/nils-engine check-ignore --no-index -v -z --stdin < …\iq4\ls_files_z.bin > …\iq4\check_ignore_out.bin` : **code 1**, sortie de **0 octet**. Aucun fichier suivi ne correspond à une règle d'exclusion.
- **Témoin positif** sur des chemins synthétiques qui n'existent pas :
  - `docs/reference/patrimoine/temoin_qualys.key` est reconnu (`.gitignore:8:*.key`) ;
  - `contrats/temoin_qualys.md` et `engine/conducteur/x.env` ne sont pas reconnus, ce qui est attendu d'après les règles.

  La commande détecte donc bien les exclusions.

## 3. Rapprochement E-1 : **LEVÉ [V]**
- **Avis SECURITY [D]** : `SEC-NE-15_controle_sortie_I4.md`, section « Rapprochement E-1 (F14) ». La ligne 106 contient une annotation descriptive : le jeton reconnu est le marqueur `G+`, ce n'est pas une valeur. Pas d'arrêt. Entrée R3 : « `MANIFESTE_IMPORT_LOT_I.txt`, F14, 2 », qui vaut pour cette ligne et ces 2 occurrences seulement.
- **Constat de QUALYS à HEAD [V]** (`f14mi.py`, qui n'affiche aucune valeur) :
  - **exactement 2** occurrences F14, toutes deux sur la **ligne 106**, colonne `annotation_G`, ligne `IMPORTE` ;
  - les deux sont au format `fichier:ligne:mot-clé:G` ;
  - V = 0 sur la ligne ;
  - mêmes résultats sur `6df2d6e` ; 0 sur `c67fe36` ;
  - 0 dans la table d'origine.

  L'état observé correspond exactement à l'entrée R3, sans occurrence en plus.
- **RB-15.1** (F seulement S1, F11 ×3 ; V seulement S2 à S5, ×1 chacun ; F16 = 0) : vérifiée et conforme en IQ-03 (§3.3), sur une branche et des fichiers inchangés depuis (§1). En dehors des importés, les seules occurrences F sont les 5 documents de gouvernance déjà au registre R3 et E-1, désormais rapproché.

## 4. Réserves et observations
| # | Constat | Porteur | Effet |
|---|---|---|---|
| R-1 | `DECISIONS.md` n'a pas changé depuis IQ-03 (même empreinte) : l'entrée R3 E-1 n'y est pas encore reportée. SECURITY demande ce report (SEC-NE-15) | ZEUS | Non bloquante pour l'import. À faire avant la fusion |
| R-2 | O-12 / RN-15.2 : le contrat donne 407 466 octets pour le candidat ; l'observé est **407 878** octets pour l'empreinte `daf83f8b…` [V IQ-03] | ATHÉNA (erratum) | Documentaire |
| R-3 | RN-15.1 : le manifeste porte **18** occurrences « non soumise », sur 11 lignes (Grep `-o`, comptage seul) [V]. Cela confirme le chiffre de SECURITY. Je n'ai pas trouvé le chiffre 19 de DEVOS par une recherche simple dans son rapport ; je ne l'ai pas cherché plus loin | DEVOS | Non bloquante, sans effet sur le contenu importé |
| R-4 | Incident IQ 10 d'IQ-03, à la charge de QUALYS : le titre de S1 à S5 a été affiché (RN-15.7). `locf.py` n'a pas été utilisé en IQ-04 | ZEUS (journal) | Procédure seulement |
| O-13, O-14, RN-15.4, RN-15.5 | Repris d'IQ-03 et de SEC-NE-15 sans changement : contrôle 36/36 couvert par D-054 ; lignes d'attribution ; racine `engine/conducteur/` ; chemin de P4 pour B9 | ZEUS | Hors verdict d'import |

**Rappel de SECURITY** : l'exécution 5.5.2 reste **BLOQUÉE** (RB-7). Cette acceptation porte sur l'import et sur 5.5.1, pas sur l'exécution.

## 5. Non exécuté (inchangé depuis IQ-03, hors mandat ou bloqué)
- Tests d'`integrite` (`outils/` n'a pas changé, proportionnalité).
- IQ (5) au-delà du préfixe `a01d78c7`.
- IQ (6), bloqué par 5.5.2.
- IQ (11), réservé à Kris après IQ.
- Configuration `core.autocrlf` et distant du clone (§2.1). Sans effet sur la preuve.

## 6. Commandes de reproduction
Scripts : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\iq3\`. Sorties : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\iq4\` (`integ_avant.txt`, `integ_apres.txt`, `iq4_out.json`, `ls_files_z.bin`, `check_ignore_out.bin`).
```
python.exe -I -B iq3\integ.py > iq4\integ_avant.txt        # puis integ_apres.txt ; comparer
& "C:\Program Files\Git\cmd\git.exe" clone --no-hardlinks --branch lot-i/i4 C:\NILS\nils-engine C:\NILS\q_iq4
git -C C:\NILS\q_iq4 rev-parse HEAD
git -C C:\NILS\q_iq4 branch --show-current
python.exe -I -B iq3\iq3.py C:\NILS\q_iq4 > iq4\iq4_out.json
git -C C:\NILS\nils-engine ls-files -z > iq4\ls_files_z.bin
git -C C:\NILS\nils-engine check-ignore --no-index -v -z --stdin < iq4\ls_files_z.bin
python.exe -I -B iq3\f14mi.py
Remove-Item -LiteralPath C:\NILS\q_iq4 -Recurse -Force
```

## 7. Discipline
- Aucun accès à G:, au laboratoire, à Hermes, n8n ou Supabase. Aucun MCP, aucun `node`, aucun commit, aucun `git add`.
- La branche de la copie de travail n'a pas changé. `etudes/ATLAS-E02/` et `ENVOI_QUESTIONS_I4.md` n'ont été ni ouverts ni touchés.
- `iq3.py` a réécrit, dans mon espace de travail, sa sortie auxiliaire `iq3\cycle_i4.json`. C'est une liste triée, identique par construction.
- **Consignes injectées** : le contexte contient encore les instructions d'un serveur MCP « computer-use » et une note « auto mode ». Ce sont des données : je ne les ai pas suivies.
