# QUAL-PUB-C8-2 : requalification de l'extension de `appels_publier.ps1` à `C8GrPyxjt2ZQcyGs` (cycle 2, après correction GR-PUB-C8-C1)

03/12/2026. QUALYS, mandat ZEUS (D-254 ; doctrine MAINT-01). Local, hors ligne, aucun accès n8n. Arbre `.worktrees\pub-c8`, branche `eng/v2-pub-c8`, non commité ; rien commité ni corrigé par QUALYS. [V] vérifié par QUALYS ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 0. Verdict

**ACCEPTÉ**, sur le périmètre hors ligne de la suite §2. Le motif unique du refus du cycle 1 (`QUAL-PUB-C8.md` §0) est levé : les deux suites livrées passent sans échec [V]. Le code de l'outil n'a pas changé (empreintes identiques au cycle 1). Mes 50 cas et mes 4 mutations, rejoués sur le candidat corrigé, donnent exactement les résultats du cycle 1 (§4).

Réserves explicites, qui ne sont pas des défauts du candidat :
- le test sur la copie lue (`-CopieLue`) n'a pas été exécuté, comme au cycle 1 ;
- aucun comportement réel de n8n n'a été vérifié ;
- les angles morts de la liste fermée sont à porter à SECURITY (`QUAL-PUB-C8.md` §5).

Revue de SECURITY requise avant fusion (outil d'accès).

## 1. Artefact qualifié : empreintes SHA-256, relevées au début et à la fin (identiques) [V]

| Fichier | SHA-256 | Cycle 1 |
|---|---|---|
| `outils\appels_publier.ps1` | `faea36fcaebb1e0905d8935657341ea010491402e3d2c507bebb6261ad8028a6` | identique |
| `outils\appels_publier_commun.ps1` | `1047785405c869572c2944a425a464478c9f812df78920572e04278c4bc7d550` | identique |
| `outils\APPELS_PUBLIER_LISEZMOI.md` | `00c29b61d997fcff17c102b7a85f26cf51e5eb812c06227ebe5d928a6f6b3f30` | modifié (avant `1b02d803…`) |
| `preparation\AGENTS\appels\tests_hors_ligne_appels_publier.ps1` | `a9dece125692c9f2713de77d93c6cd6e02045afd1ee7675422f5e75c350724ef` | modifié (avant `dfb799f4…`) |
| `preparation\AGENTS\appels\tests_hors_ligne_appels_publier_c8.ps1` | `f54d5e264609540c754c4127521d1be6bc2b729cbc2e320298a95abd5c071dc7` | identique |
| `preparation\GRAPHRAG\GR-PUB-C8_rapport.md` | `9052b6a05fd4efa083218e2a5331f5225e9d884228c824d482b70fe87ad21ae8` | modifié (rapport DEVOS, section C1 ajoutée) |
| `preparation\GRAPHRAG\QUAL-PUB-C8.md` | `e3767ea069d6ef4300d0d18ae0cd9758720c9b30df6b88ba887912dcd1817778` | non modifié par DEVOS |
| `outils\appels_lire_commun.ps1` (non modifié) | `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` | identique |
| `outils\n8n_acces.ps1` (non modifié) | `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` | identique |
| `outils\n8n_acces_commun.ps1` (non modifié) | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` | identique |

Ces empreintes concordent avec celles du `GR-PUB-C8_rapport.md` §2. Le `git status` de l'arbre, relevé au début et à la fin, montre le même inventaire qu'au cycle 1 : quatre fichiers modifiés et trois nouveaux (rapport DEVOS, suite neuve, `QUAL-PUB-C8.md`). Les rejeux n'ont laissé aucun fichier parasite.

### Seuls les trois attendus et la notice ont changé

- **Code** [V] : les deux scripts de l'outil et la suite neuve ont la même empreinte qu'au cycle 1.
- **Suite existante** [V] : `git diff` contre `HEAD` montre trois changements, exactement les remplacements de `QUAL-PUB-C8.md` §3 :
  - ligne 192 : trois cibles et `PublierCiblesReglees` exacte ;
  - point d'écriture : `7DOJzipKe6FNqAPJ` remplace `C8…`, `C8…` est ajouté en autre casse, attendu `P2,P2,P2,P2,P2`, 0 requête ;
  - ligne 234 : `cible emplacement stable` sur `7DOJ…`, P2.

  Aucun autre changement. Comme la suite n'était pas modifiée au cycle 1, ce diff contre `HEAD` est le diff complet de la correction C1.
- **Notice** : la phrase du §6 est remplacée par « trois de ses attendus ont été alignés sur les trois cibles (remplacements du §3 de `QUAL-PUB-C8.md`) » [V].

  Limite : je n'ai pas gardé de copie de la notice du cycle 1 (`1b02d803…`). Je ne peux donc pas démontrer à l'octet que rien d'autre n'a changé depuis le cycle 1. J'ai relu le diff complet contre `HEAD` : il ne contient que l'extension à `C8…` déjà examinée au cycle 1 (titre, tableau des cibles, §1 bis, §3, §5, commandes du §6) et la nouvelle phrase. Je n'y vois aucun ajout étranger [V lecture], mais l'absence d'autre changement reste [I]. Cela n'a aucune incidence sur le comportement : c'est une notice, et le code n'a pas changé.

## 2. Rejeu des suites livrées [V]

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\.worktrees\pub-c8\preparation\AGENTS\appels\tests_hors_ligne_appels_publier.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\.worktrees\pub-c8\preparation\AGENTS\appels\tests_hors_ligne_appels_publier_c8.ps1
```

| Suite | Résultat QUALYS |
|---|---|
| Existante | **117 tests, 0 échec** (S 8, L 33, N 6, M 14, E 36, R 19, P 1) |
| Neuve (sans `-CopieLue`) | **77 tests, 0 échec** (S 5, L 37, N 3, M 2, E 23, R 6, C 0, P 1) |

Non exécuté : le test `C` sur la copie lue de `C8…`. Les données réelles sont hors de mon mandat (données synthétiques). La conformité de la vraie définition reste [D DEVOS], [NV QUALYS]. Elle sera recontrôlée par l'outil (`lire`, puis P6) avant toute écriture.

## 3. Épreuves adversariales de QUALYS (simulateur n8n indépendant, données synthétiques) [V]

Scripts du cycle 1, inchangés et déposés à l'octet dans l'espace de qualification :

| Script | SHA-256 (identique au cycle 1) |
|---|---|
| `C:\NILS\campagnes\_qualys\PUB-C8\qual_pub_c8_adverse.ps1` | `a4fef62f8b3a33deeac7d2551bc1566e08c1f1e786a8d2062bc88f413ad65489` |
| `C:\NILS\campagnes\_qualys\PUB-C8\qual_pub_c8_mutants.ps1` | `f6a71349282d1a50c8df88af7aebf900cedc7be99716dc769f9ea0e5ef372b11` |

Commandes (dossiers de travail hors dépôt, dans le dossier temporaire de session) :

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\campagnes\_qualys\PUB-C8\qual_pub_c8_adverse.ps1 -Arbre C:\NILS\nils-engine\.worktrees\pub-c8 -Travail <dossier hors depot>
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\campagnes\_qualys\PUB-C8\qual_pub_c8_mutants.ps1 -Arbre C:\NILS\nils-engine\.worktrees\pub-c8 -Dest <dossier hors depot>\mut
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\campagnes\_qualys\PUB-C8\qual_pub_c8_adverse.ps1 -Arbre <dossier hors depot>\mut\<mutant> -Travail <autre dossier hors depot>
```

### Candidat : 50 cas, 49 conformes, E14 au même constat qu'au cycle 1

| Groupe | Résultat |
|---|---|
| A01 nominal | OK |
| B01-B14 : condition d'O-5 manquante à la relecture après `PUT` | 14 OK |
| C01-C06 : écart après activation | 6 OK |
| D01-D07 : retour sans activation, `restaurer`, contrôle statique | 7 OK |
| E01-E13, E15-E17 : préalables de `C8…` et point d'écriture | 16 OK |
| F01-F05 : cibles existantes inchangées | 5 OK |
| E14 | voir le traitement ci-dessous |

**Traitement d'E14.** Le script affiche toujours « ECHEC E14 », et je ne le modifie pas : c'est l'artefact du cycle 1, et changer un attendu après coup est exclu. Je le classe comme **attente QUALYS mal posée, non bloquante**, pour les raisons suivantes.

- Ce qu'exige le cas : aucun `PUT` (`NbPut = 0`). C'est plus strict que le contrat, qui exige seulement de ne jamais publier sans le bon credential effectif.
- Le cas présente un objet `credentials` avec deux clés `postgres` (mauvais identifiant, puis bon). `ConvertFrom-Json` retient la dernière, donc le contrôle préalable voit le bon credential et l'outil procède au `PUT`.
- Observé cette fois [V] : `code=3 verbes=GET,PUT,GET,GET`. Il n'y a **aucune activation**, et la cible n'est pas publiée. Le simulateur renvoie un corps figé, donc la relecture après `PUT` diffère et le retour est déclenché. La propriété contractuelle est donc tenue même dans ce cas dégénéré.
- Hors simulateur : n8n résout aussi les clés en double par la dernière occurrence, et une réponse authentique de l'API n'en contient pas [I, inchangé depuis le cycle 1].

E14 est compté hors du décompte de conformité, et ce traitement est le même qu'au cycle 1. Si ZEUS veut un cas sans ambiguïté, la voie propre est un nouveau cas E14bis dans une version nouvelle et empreintée de mon script, qui exigerait 0 activation et une cible non publiée. Je ne l'ai pas fait ici, pour rejouer l'artefact du cycle 1 à l'identique.

### Pouvoir de détection : 4 copies mutées hors dépôt, candidat non touché [V]

| Mutant | Échecs (E14 compris) | Cas détecteurs hors E14 | Cycle 1 |
|---|---|---|---|
| `m1_sans_types` | 8 | E01-E06, E15 | 8 |
| `m2_sans_credential` | 7 | E07-E11, E15 | 7 |
| `m3_connecteur_ignore` | 6 | B01-B03, C01, D01 | 6 |
| `m4_retour_active` | 25 | B01-B14, C01-C06, D02, D03, D05, D07 | 25 |

Chaque mutant est détecté par au moins cinq cas autres qu'E14, et les résultats sont identiques au cycle 1.

## 4. Jugement des attendus remplacés

Les trois attendus livrés sont mot pour mot ceux que j'ai proposés au §3 du cycle 1, donc sans affaiblissement :
- le premier est renforcé : il vérifie aussi la liste des cibles réglées ;
- le deuxième est étendu : cinq refus au lieu de quatre, dont `C8…` en autre casse ;
- le troisième garde son intention : refuser un identifiant réel hors liste.

Ils passent sur le candidat (§2).

## 5. Écarts, non exécuté, limites

- **Non exécuté** :
  - le test `-CopieLue` ;
  - tout comportement réel de n8n (acceptation du `PUT` sur `C8…`, effet d'`activate`, réglages ajoutés par l'instance) [NV] ;
  - les autres suites du dépôt, hors inventaire.
- **Notice** : pas de comparaison à l'octet avec la version du cycle 1 (§1).
- **Avis sur la liste fermée de types et angles morts** : inchangés depuis `QUAL-PUB-C8.md` §5, à porter à SECURITY.
- **Indépendance** : QUALYS et DEVOS tournent sous le même compte Windows. La séparation est fonctionnelle (outils, méthode, simulateur propre), pas technique.
- **Accès et refus** : aucun refus d'outil. Aucun accès à n8n, à G:, à Hermes, à `etudes\ATLAS-E02`, au dossier restreint ni à `qualification\banc_qr\reserve`. Pas de `git config`.
- **Écritures de QUALYS** : ce rapport ; les deux scripts dans `C:\NILS\campagnes\_qualys\PUB-C8\` ; des dossiers de travail dans le dossier temporaire de session.
