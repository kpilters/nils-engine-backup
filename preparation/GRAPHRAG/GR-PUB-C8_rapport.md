# GR-PUB-C8 : extension de `appels_publier.ps1` à `C8GrPyxjt2ZQcyGs` (DEVOS, GO GR-A, D-230, D-250)

03/12/2026. Branche `eng/v2-pub-c8`, arbre `.worktrees\pub-c8`. Local, hors ligne ; aucun accès n8n. **Non commité** (QUALYS puis SECURITY d'abord). Statut : relivré après refus QUALYS (`QUAL-PUB-C8.md`), correction GR-PUB-C8-C1 (D-254), à requalifier. DEVOS ne prononce pas de recette.

## 1. Fait

| Exigence | Réalisation |
|---|---|
| Cible fixe ajoutée | troisième identifiant dans le code ; motif de sauvegarde étendu |
| Réglages d'O-5 forcés et relus | même `PUT`, mêmes relectures et mêmes sept valeurs que les fiches ; autres réglages recopiés à l'octet |
| Connecteur coupé | `ecrire_connecteur_maintenu` reste réservé aux fiches (P2) |
| Aucun autre déclencheur | contrôle existant, plus, pour `C8…`, liste fermée de six types de nœuds (ceux de la copie lue) : `TYPE_DE_NOEUD_NON_ADMIS` |
| Credential PostgreSQL | un nœud PostgreSQL au moins ; tous, et tout nœud portant un credential `postgres`, sur `RnVmtAcnLn3TDf0f` : `CREDENTIAL_POSTGRES_NON_CONFORME` ; nœuds relus après `PUT` et publication |
| Retour sans activation | retour et `restaurer` existants étendus : dépublication, puis réglages d'avant sur cible relue non publiée |
| Cibles existantes | aucun contrôle ni réglage changé ; seul le message P2 dit « trois cibles » |

**Choix à revoir par QUALYS et SECURITY** : la liste fermée de types et l'exigence « un nœud PostgreSQL au moins » sont plus strictes que la lettre. Motif : des déclencheurs ou reprises (`emailReadImap`, `wait`, `form`) échappent au contrôle par le nom, et un contrôle de credential sans nœud ne prouve rien. Conséquence : un candidat O-4 introduisant un autre type sera refusé tant que l'outil n'est pas étendu.

## 2. Fichiers touchés (tous dans l'arbre) et empreintes SHA-256

| Fichier | État | SHA-256 |
|---|---|---|
| `outils\appels_publier.ps1` | modifié (en-tête seul) | `faea36fcaebb1e0905d8935657341ea010491402e3d2c507bebb6261ad8028a6` |
| `outils\appels_publier_commun.ps1` | modifié | `1047785405c869572c2944a425a464478c9f812df78920572e04278c4bc7d550` |
| `outils\APPELS_PUBLIER_LISEZMOI.md` | modifié (notice) | `00c29b61d997fcff17c102b7a85f26cf51e5eb812c06227ebe5d928a6f6b3f30` |
| `preparation\AGENTS\appels\tests_hors_ligne_appels_publier.ps1` | modifié (C1 : trois attendus ; avant `dfb799f4…`) | `a9dece125692c9f2713de77d93c6cd6e02045afd1ee7675422f5e75c350724ef` |
| `preparation\AGENTS\appels\tests_hors_ligne_appels_publier_c8.ps1` | neuf | `f54d5e264609540c754c4127521d1be6bc2b729cbc2e320298a95abd5c071dc7` |
| `preparation\GRAPHRAG\GR-PUB-C8_rapport.md` | neuf (ce rapport) | donnée à ZEUS |
| `preparation\GRAPHRAG\QUAL-PUB-C8.md` | neuf (QUALYS, non modifié par DEVOS) | `e3767ea069d6ef4300d0d18ae0cd9758720c9b30df6b88ba887912dcd1817778` |

Non modifiés :

| Fichier | SHA-256 |
|---|---|
| `outils\appels_lire_commun.ps1` | `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` |
| `outils\n8n_acces.ps1` | `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` |
| `outils\n8n_acces_commun.ps1` | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` |

La différence touche un outil d'accès : revue de SECURITY avant fusion.

## 3. Tests exécutés (n8n simulé)

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\.worktrees\pub-c8\preparation\AGENTS\appels\tests_hors_ligne_appels_publier_c8.ps1 -CopieLue C:\NILS\apports\APPELS\lecture_20261203T010551466Z\C8GrPyxjt2ZQcyGs.json
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\.worktrees\pub-c8\preparation\AGENTS\appels\tests_hors_ligne_appels_publier.ps1
```

| Suite | Résultat |
|---|---|
| Neuve | 78 tests, 0 échec (dont 1 sur la copie lue, en mémoire : conditions remplies, seuls les réglages forcés changent, aucun motif de secret ; copie `41540bbcbf622d5b139e9ee07665e6c9413e3bbd7cc400b8daa1e97ada1550c6`) |
| Existante, avant modification | 117 tests, 0 échec |
| Existante, après | 117 tests, **3 échecs** |

Premier passage de la suite neuve : 1 échec, défaut de mon simulateur (mode « connecteur ignoré »), corrigé dans le simulateur ; aucun attendu changé.

**Contestation à ZEUS (attendus périmés, fichier non modifié)** :

| Test existant en échec | Attendu périmé |
|---|---|
| S « exactement deux cibles fixees dans le code » | la liste compte deux identifiants |
| S « point d ecriture : cible hors liste refusee… » | `depublier` sur `C8…` doit rendre P2 |
| L « cible competence : refus, aucune requete » | `-Cible C8…` doit rendre P2 |

Les trois affirment l'absence de la cible que le mandat demande d'ajouter. Proposition : QUALYS les remplace (trois cibles ; autre identifiant hors liste dans les deux autres cas). La suite neuve couvre le point d'écriture avec la nouvelle liste.

### Correction GR-PUB-C8-C1 (D-254), après refus QUALYS

Cause : les trois attendus ci-dessus étaient périmés au regard d'O-1 (`QUAL-PUB-C8.md` §3) ; aucun défaut de code relevé. Sur mandat ZEUS, les remplacements du §3 sont appliqués tels quels : trois cibles et liste des cibles réglées exactes ; `7DOJzipKe6FNqAPJ` à la place de `C8…` dans les deux refus P2 ; ajout de `C8…` en autre casse (cinq refus P2 attendus, 0 requête). Phrase du §6 de la notice mise à jour. Aucun changement de code (empreintes des deux scripts de l'outil identiques).

| Suite, rejouée après C1 | Résultat |
|---|---|
| Existante | 117 tests, 0 échec |
| Neuve, sans `-CopieLue` | 77 tests, 0 échec ; le test sur la copie lue n'a pas été rejoué |

Les résultats « après » du tableau précédent et la contestation décrivent la première livraison. Les 50 cas de QUALYS n'ont pas été rejoués par DEVOS.

## 4. Non exécuté, limites

- Rien sur n8n : acceptation du `PUT` par l'instance sur `C8…` (dont `availableInMCP`, `executionTimeout`, credentials des nœuds), effet d'`activate`, réglages ajoutés par l'instance : non vérifiés. Tout écart donne non publié ou code 4.
- Les autres suites du dépôt n'ont pas été rejouées : hors de l'inventaire fourni ; leurs modules ne sont pas modifiés.
- Le contrôle porte sur l'identifiant du credential, pas sur son contenu ni son rôle (`SEC-GR-REVUE` §1).
- Non imposés par le code : deux lancements au plus, échéance du 10/12, second avis, ordre après B-d (L-2 conforme).
- Le retour rétablit les réglages d'avant, plus ouverts, sur une cible non publiée.
- Le candidat modifié par O-4, s'il y en a un, n'a pas été lu ni testé.
- Les tests écrivent des dossiers temporaires sous le TEMP du compte, hors de l'arbre, supprimés en fin de suite (comportement de la suite existante, repris : l'outil refuse une sortie de test dans le dépôt).
