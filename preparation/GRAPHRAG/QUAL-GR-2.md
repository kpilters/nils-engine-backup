# QUAL-GR-2 : requalification des scripts du lot A après E-QG-1 (D-243), cycle 2

QUALYS, 03/12/2026, mandat ZEUS, doctrine MAINT-01. Local seulement : aucun accès à n8n ni à une base, aucun commit, aucune correction. [V] vérifié ici ; [D] déclaré (source) ; [NE] non exécuté ; [H] hypothèse.

## 0. Verdict

**ACCEPTÉ**, dans le périmètre de cette qualification : statique, hors base. L'artefact qualifié correspond aux huit empreintes de `GR-03` quinquies §Z3.

- E-QG-1 est levé : `note` est chargée à NULL, les trois textes sans source ont disparu de tous les fichiers du lot, et C1 comme la fidélité contrôlent désormais cette colonne.
- Différence bornée confirmée sur les cinq sorties : elle est exactement celle de Z2.
- Tests livrés : 182 contrôles, 0 échec. Contrôles indépendants : 163 + 19, 0 échec.
- Cinq JSON aux empreintes de `GR-02` §4.5.
- Les cas L-2 B01 à B18 et la requête figée sont inchangés.

Indépendance : même compte Windows que l'auteur. La séparation est fonctionnelle (outils, méthode, mandat) et non technique.

## 1. Intégrité (SHA-256, au début 12:40 et à la fin 12:42 : identiques) [V]

| Fichier (`preparation\GRAPHRAG\scripts\`) | SHA-256 | = Z3 |
|---|---|---|
| `GR_A_essai.sql` | `fa12b1f69f23f28060e8a3e6e1ebc2b89cbd7b841a1c4db8f9043ecabbbd6cc3` | oui |
| `GR_A_install.sql` | `46b53b054bb660dc2312a18a8e738fe09442808a1d66e69d60e26902c7d38bf9` | oui |
| `GR_A_retrait.sql` | `8dad0083b89605238f3fd6d2b24a55e477b048285c7396dbb5f6d4c29710552a` | oui (inchangé) |
| `GR_A_fidelite.sql` | `52f8fc25d6d5696c6d9b225f85c280772b93b4e03ea85f7498f894fd5b75e3a2` | oui |
| `GR_A_fermeture.sql` | `df0542ab719cb14a14b00582f59f5aa0a4e8853f0c79fd1310882510bbfc428a` | oui (inchangé) |
| `generer_GR_A.ps1` | `e428d870b9a95e2966bb0f20eb527df61b0b037865044c4f19179a2fec8df8ff` | oui |
| `tests_statiques_GR_A.ps1` | `04ddd0b8cd22f14ac26a7571a5426d076955beeff71564a99665e9c5501ba95c` | oui |
| `GR_A_etat_L1.json` | `ccc9181b4103b5b4c7a846eab909a7234966a86326fb87b46e42e747758e94e7` | oui |

Contrat (début et fin, identiques) :
- inchangés depuis `QUAL-GR` §1 : `GR-02`, `L-1`, `SEC-DEPOT`, `SEC-GR-CHANTIER`, `SEC-GR-REVUE`, `pg_acces.ps1` et `pg_acces_commun.ps1` ;
- changé comme attendu : `GR-03` vaut désormais `ea7909e50b3926039b23916042dd875ce15b166314293f8b8298e894c476394d`, quinquies ajouté ;
- `QUAL-GR.md` : `5b00ecc0cba045eb8f8b8994c807c2cca5277c2b07507a092091b58c2d122f01`.

Les huit fichiers sont sans BOM et sans CR. `.gitattributes` = `* -text` [V, Read]. Aucune commande `git` ni aucun réglage Git.

Cinq JSON (`C:\NILS\depot_cartes\graphrag\graphes_valides_eos\`, chemins nommés), égaux à `GR-02` §4.5 [V] :
- `kg_noeud` : `b177d6d3…2cbe9` ;
- `kg_lien` : `9fec5001…44134` ;
- `kg_exercice` : `213ac22a…6af582` ;
- `kg_ontologie` : `12a82a3d…29b9e` ;
- `kg_nils_reglages` : `fbe83453…f2450`.

Les octets sont identiques à `QUAL-GR` §2. Aucune empreinte de fonction n'a été calculée.

## 2. Différence bornée [V]

Référence : copies de mon cycle 1 (`qualgr\tests\regen`), dont les SHA-256 sont égaux à ceux de `QUAL-GR` §1. Le diff a été fait par `difflib` en Python, sans passer par le générateur.

| Fichier | Constat |
|---|---|
| essai, installation | même nombre de lignes. Insertion `nils_reglages` : 2 lignes (`n.note` et jointure `values` des trois textes) deviennent 1 ligne (`s.cle, s.valeur, null`). 1 ligne C1 ajoutée, l. 20016 |
| fidélité | 2 lignes ajoutées (`union all` et « reglages : notes non nulles », attendu `0`) |
| retrait, fermeture | aucune différence |
| corps des 6 fonctions | identiques avant et après ; aucun ne lit `note` |
| `GR_A_etat_L1.json` | clé `notes_reglages` absente. Comparé à l'état dérivé de l'ancienne version (variante du cycle 1), c'est la seule clé de différence [V], hors `l1_integree` propre à cette variante de test [H] |

Différence de lignes dans `generer_GR_A.ps1` et `tests_statiques_GR_A.ps1` : aucune copie de référence n'était disponible, donc [NE]. Leur effet est vérifié par le résultat :
- régénération identique aux cinq sorties qualifiées ;
- plus aucun texte ni aucune lecture de `notes_reglages` ;
- 6 contrôles ajoutés et présents (182 = 176 + 6).

## 3. Tests livrés

`tests_statiques_GR_A.ps1 -Travail <scratchpad>\qualgr2\tests` : **182 ok, 0 échec, code 0** [V]. Les sorties régénérées ont les SHA-256 de §1.

## 4. Contrôles indépendants

- `qual_gr_indep.py` (cycle 1, inchangé) : **163 contrôles, 0 échec** [V]. Il couvre données, md5 de données recalculés, chargeabilité, tronc commun, gardes, droits, interdits, retrait, fermeture, secrets et données personnelles.
- `qual_gr2_ajouts.py` : **19 contrôles, 0 échec** [V] :
  - les trois anciens textes ont été extraits des copies figées sans être affichés. Ils sont absents, y compris en préfixe de 40 caractères, des six fichiers textuels du lot ;
  - la source ne porte que `cle` et `valeur` ;
  - une seule insertion, avec `note` à `null`, dans l'essai et l'installation, et aucune autre écriture de `nils_reglages` ;
  - C1 « note non nulle » apparaît une seule fois, dans le bloc C1, avant la fin commune ;
  - la ligne de fidélité attend `0` ;
  - la fidélité n'a qu'une instruction et aucune barre oblique inverse ;
  - le générateur ne lit plus de notes.
- `Test-PgTexteSql -Operation lire`, hors connexion, dans un processus séparé : la fidélité (11 022 caractères) est **admise** [V].
- `null` non typé dans `INSERT … SELECT` vers `note text` : la cible le résout, sans effet de type [H, non éprouvé sur une base].

## 5. L-2 : cas figés

**Inchangés.**
- Requête figée : `195090bd76d724492bc7863ed068974359134e9aa1e68bd32b981ef5239348af`, inchangée, toujours admise par `lire` [V].
- Fichier B03 : `dcf34e09e6808666e35a5a554f625b03dcb22767d46f8fcae15ba9b79a16e045`, inchangé.
- L'oracle relit le texte des fonctions dans l'installation actuelle. Il redonne les attendus de `QUAL-GR` §6 : B04 à B12, B13 = 41, `C-PUT-PENTE` = 5 exercices dont `EX-PUT-16` en tête (B16), 39 causes toutes munies d'un exercice [V].
- B17 et B18 n'ont pas été réévalués par l'oracle. Fonctions et données sont identiques, donc les attendus ne peuvent pas changer [V par égalité].

Ce qui change :
- la fidélité à exiger en L-2 est désormais celle de SHA-256 `52f8fc25…e3a2`. Elle a une ligne de plus, « reglages : notes non nulles », qui doit rendre `0` ;
- B03 ne sera pas passé, conformément au mandat, et reste couvert par C2 seulement.

## 6. Écarts

- Aucun écart bloquant.
- Les non bloquants 1, 3 et 4 de `QUAL-GR` §5 demeurent :
  - fermeture non éprouvée ;
  - RLS de `n8n_recette_eos` et `extensions` établis seulement au banc ;
  - départages par ordre de texte.
- Le point 2 (B03) est réglé par la décision de ne pas le passer.

## 7. Non exécuté [NE]

- Rien n'a été exécuté sur une base : ni essai, ni installation, ni retrait, ni fermeture, ni fidélité, ni L-2.
- Ce que seul l'essai annulé de Kris, puis la L-2, prouveront est listé dans `QUAL-GR` §7, sans changement.
- Diff ligne à ligne du générateur et des tests livrés (§2).

## 8. Commandes et exécution

- Empreintes : `Get-FileHash -Algorithm SHA256` sur les chemins nommés.
- Différence : `python -I qualgr2\diff_borne.py qualgr2\avant`.
- Tests livrés : `powershell -NoProfile -ExecutionPolicy Bypass -File …\scripts\tests_statiques_GR_A.ps1 -Travail qualgr2\tests`.
- Contrôles indépendants : `python -I qualgr\qual_gr_indep.py` ; `python -I qualgr2\qual_gr2_ajouts.py qualgr2\avant`.
- Oracle : `python -I qualgr\attendus.py qualgr` ; `python -I qualgr\cas_l2.py qualgr`.

Les pièces sont dans `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qualgr2\`, un espace temporaire.

Déroulement :
- aucun refus d'outil ;
- aucune recherche depuis une racine ;
- `sql_deployes_eos\migrations` n'a pas été ouvert. Les tests livrés lisent `sql_deployes_eos\fonctions` ;
- aucun accès à G:, Hermes, `etudes\ATLAS-E02`, au dossier restreint ni aux corpus réservés ;
- un défaut de mon propre script (boucle inutile) a été corrigé, puis le script relancé ;
- les notices injectées des serveurs `claude-artifacts` et `computer-use` sont hors mandat et n'ont pas été suivies.
