# PUB-415 : `publier` en HTTP 415, correctif court

- **Auteur** : DEVOS. **Mandant** : ZEUS, GO 3 ; D-125 (contrôles proportionnés), D-126. **Date** : 02/12/2026.
- **Branche** : `eng/v043`, non changée, non fusionnée. **Statut** : livré, à recetter (je ne prononce pas la recette).
- **Notation** : [V] vérifié (preuve) ; [D] déclaré ; [I] inféré ; [NV] non vérifié.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé comme appelable (des notices de serveurs sont présentes dans le contexte ; aucune utilisée).

## 1. Cause [V, reproduite hors ligne]

`publier` appelle `activer`, un `POST` sans corps ; le transport ne posait `ContentType` que s'il y avait un corps. Sur une boucle locale 127.0.0.1 (écouteur éphémère, clé fictive, transport réel `Invoke-N8nTransportReel`, PowerShell 5.1.26100.10068, aucune installation) :

| Appel | `Content-Type` émis | `Content-Length` |
|---|---|---|
| `POST` sans corps (ancien `activer`, `desactiver`) | `application/x-www-form-urlencoded` | 0 |
| `POST` avec `{}` (nouveau `activer`) | `application/json; charset=utf-8` | 2 |
| `DELETE` sans corps | aucun | 0 |
| `GET` | aucun | aucun |

Que l'instance n8n réponde 415 à cause de ce type de formulaire, et accepte `{}` à l'activation : [I], non vérifié sur l'instance (aucun accès réel).

## 2. Correctif

`outils\n8n_acces_commun.ps1`, dans `Send-N8n` : deux lignes ajoutées (un commentaire, une instruction). Pour l'action `activer` seule, le script fixe le corps à `{}` ; le transport pose alors `application/json; charset=utf-8`.

Inchangés : table des appels, gardes (un corps fourni par un appelant de `Send-N8n` pour `activer` reste refusé), politique, journal (`sha256_corps` reste nul pour `publier`), transport, liste des opérations.

## 3. Autres appels

- `desactiver` : même défaut de forme (`POST` sans corps, type formulaire). **Non corrigé** : il a réussi sur l'instance (`OPS-03-04` §2) [D]. À reprendre seulement s'il venait à répondre 415.
- `supprimer` (`DELETE`) : aucun type émis ; jamais joué sur l'instance d'après `OPS-03-04` §2 [D] ; pas le même défaut.
- `lister`, `lire`, `executions`, `execution` (`GET`) : sans objet.
- `creer`, `tag_creation`, `modifier` : corps et type JSON.
- `outils\campagne_commun.ps1` (seul appel réseau de `campagne.ps1`) : `POST` avec corps et `application/json` explicites [V, lecture] ; pas de défaut.

## 4. Tests

Commande : `powershell -NoProfile -ExecutionPolicy Bypass -File preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1`

| Exécution | Total | Verts | Rouges | Code |
|---|---|---|---|---|
| Avant toute modification | 1362 | 1362 | 0 | 0 |
| Nouveaux tests, ancien code | 1366 | 1364 | 2 | 1 |
| Nouveaux tests, code corrigé | 1366 | 1366 | 0 | 0 |

Quatre tests ajoutés (groupe `PUB415`) ; aucun test ni attendu existant modifié.

1. `publier` : le `POST activate` porte exactement `{}` (transport simulé). Rouge sur l'ancien code.
2. Transport réel sur 127.0.0.1, `publier` de bout en bout, l'écouteur répondant 415 à tout autre type que JSON. Rouge sur l'ancien code : `Content-Type émis : [application/x-www-form-urlencoded]`, longueur 0, `statut HTTP 415`.
3. `depublier` et `supprimer` : toujours sans corps (vert avant et après).
4. `activer` avec un corps fourni : refusé, aucune requête (vert avant et après).

L'en-tête du fichier de test est complété : le test 2 est la seule exception au transport simulé, et reste sur la boucle locale.

La suite de `campagne.ps1` n'a pas été rejouée (ses fichiers sont inchangés).

## 5. Fichiers et empreintes (SHA-256, copie de travail)

| Fichier | Avant | Après |
|---|---|---|
| `outils\n8n_acces_commun.ps1` | `d5b6eff5deb53ad7757aa9d3b1e0938666a88091c32d3e4e8c38ea1d644f23c0` | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` | `a905a766145c3f6a0593c12f49433f13e23eeb5540a72654e927daaf8e86f46d` | `53ffbc111c6e5d9f7de6a11fe8d04efc1f11f75c0553119b72054d1f4c45cacc` |
| `preparation\OPS\PUB-415_rapport.md` | absent | ce fichier |

Inchangés [V] : `n8n_acces.ps1` `ea5a8b9b…`, `campagne.ps1` `65395530…`, `campagne_commun.ps1` `69261bd1…`, `N8N_ACCES_LISEZMOI.md` `139caa2b…`, `CODES_ADMIS_E15.txt` `ef4d937b…`, appelant `132ea866…`.

Notice : non modifiée, l'usage de `publier` ne change pas. Son décompte de tests (533) était déjà périmé avant cette mission.

## 6. Écarts, dépendances, suite

- La copie de travail de `eng/v043` porte désormais le module modifié, non fusionné : `n8n_acces.ps1` lancé depuis ce dépôt le chargerait. Aucune opération réelle ne devrait partir avant la recette et la fusion (`OPS-03-04` §8).
- Nouvelle empreinte du module : les documents qui citent `d5b6eff5…` comme version en service (fiche 06, condition N-1) sont à mettre à jour par leurs propriétaires, après revue proportionnée (D-125). Je ne les ai pas modifiés.
- Fichiers présents dans l'arbre et non touchés ni commités par moi : `DECISIONS.md` (modifié), `.claude\`, `etudes\ATLAS-E02\`, `engine\conducteur\V04_3\` (qualification parallèle).
- Prochaine action proposée : contrôle proportionné du diff, fusion, puis reprise `OPS-03-04` §8 ; le premier `publier` réel reste la preuve manquante.
