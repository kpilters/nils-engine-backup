# QUAL-J : relecture de la table et de la règle de FOCUS proposées par HYB-03

- **Mission** HYB-J-R (D-253, D-260). **Auteur** QUALYS. **Date** 03/12/2026. Local ; aucun appel, aucun modèle, aucun tirage.
- **Objet** : `HYB-03_integration_ENGINE_JEV_GRAPHRAG.md`, §2 (table de correspondance), §3 (règle de FOCUS) et règles du §4 autour du décodeur, relus contre les cas et les attendus figés de QUAL-J.
- **Ce document ne contient aucun attendu.** Les constats restent génériques, sans valeur attendue par cas.

## 1. Empreintes (SHA-256)

| Fichier | Début | Fin |
|---|---|---|
| `QUAL-J_cas.json` | `024CD458…56D0` conforme | conforme, inchangé |
| `QUAL-J_attendus.json` (hors dépôt) | `B81160BA…FB3A` conforme | conforme, inchangé |
| `QUAL-J_cas.md` | v1 `CFA99DB2…E36E` conforme | v2, relevée dans `C:\NILS\campagnes\_qualys\HYB-J\QUAL-J_empreintes.txt` |
| `HYB-03` | v1 `72DA9B17…48BF` | **v2 `063ECCCB…B0A7`** : modifiée pendant ma mission (voir §5) |

## 2. Verdict

| Objet | Verdict | Motif |
|---|---|---|
| Règle de FOCUS (§3 de HYB-03) | **ADOPTÉE** | Le contrat Conversation ne porte ni décision, ni report, ni correction [D ATHÉNA] : ma règle v1 l'envoyait justement là où ces valeurs sont notées (offres, réponses). Elle avait été écrite avant la lecture des contrats. Le compte des cas (8 / 3 / 43) et le volume (162 / 138 / 24) sont vérifiés sur `QUAL-J_cas.json`. |
| Table (§2 de HYB-03 v2, règles du §4) | **ADOPTÉE AVEC AMENDEMENTS** T1 à T8 (`QUAL-J_cas.md` v2 §3 bis) | La table est cohérente avec les défauts figés de QUAL-J et le vocabulaire des attendus. Elle n'ajoute aucune liste de mots, et la v2 n'utilise jamais `candidat` en cas de non-netteté. Elle n'était pourtant pas assez déterministe : conflits entre sources, offre sans catégorie, S3 incomplet. Sans amendement, ces points auraient été tranchés après lecture des résultats. |
| Précisions S3 | **COMPLÉTÉES** | HYB-03 ne définissait pas l'accord sur `fil` ni sur `revision`, ni le traitement d'une source absente. |

Les préalables restent **bloquants** : format de requête, empreintes des contrats et du décodeur, contrôle des noms de champs (T6), K-J1. L'adoption fige la règle du jeu. Elle n'autorise aucun tirage.

## 3. Constats sur la table

1. **Défauts** : `attente` nulle, réponse, pas de révision. Ils sont conformes à QUAL-J §3 (HYB-03 cite par erreur le §4, ce que corrige T5).
2. **Vocabulaire** : les cinq intentions de `kg_consulter` et les trois valeurs d'`attente` couvrent exactement le vocabulaire des attendus. Aucune valeur notée n'est hors table.
3. **Granularité** : la v2 fixe le « non net » au décodeur, et prévoit que FLASH et FOCUS gardent chacun leur statut. T1 en fait une règle de notation.
4. **Conflits** : HYB-03 traite le conflit entre `repond_a` et `fil`, mais pas le conflit entre deux refus de nature différente. L'ordre entre les catégories d'offre n'était pas non plus fixé. T2 et T4 traitent tout conflit comme un signal absent, sans ordre de préférence. Seule exception : la priorité d'un refus ou d'un report sur un accord, gardée pour la sûreté (CJ-1e).
5. **Offre** : sans ligne vraie, la catégorie n'était pas définie. T4 la rend « indéterminée », jamais juste. Je n'ai pas retenu de catégorie par défaut : connaissant les attendus, je ne pouvais pas en choisir une de façon neutre.
6. **Contexte tenu par le code** : K2, K3 et la révision lisent l'offre et la piste, qui ne passent pas par JEV. S2 mesure donc « JEV à travers la table » (T8). C'est légitime, à condition de le dire.
7. **FOCUS Conversation** : dire qu'il « n'alimente aucune valeur notée » découle de la table, pas du contrat. Son champ `relation` pourrait servir à distinguer une réponse d'une rupture [I, NV]. Il n'est pas éprouvé, et la publication le dit (QUAL-J v2 §6).
8. **Limites connues** (HYB-03 §2) : je les accepte sans correction lexicale. Les rattraper par des mots reviendrait à construire la table sur le banc.

## 4. Biais d'indépendance

| Biais | Portée | Contre-mesure |
|---|---|---|
| ATHÉNA a lu les messages et le contexte des cas (sans attendus) pendant qu'elle écrivait la table | L'ordre des lignes K et les règles d'offre ont pu être pensés pour ce banc | Aucune ligne ne cite un mot de message ; chaque ligne est contrôlée sur la définition du champ. Il reste un risque résiduel, que réduit un second jeu neuf (QUAL-J §7). |
| **QUALYS connaît les attendus et amende la table** | Le risque principal : un départage peut sembler neutre et favoriser pourtant un cas connu | Les amendements ne portent que sur le déterminisme, la cohérence avec les règles figées et la prudence. Tout conflit donne un signal absent, et aucun ordre de préférence n'est fixé entre deux lectures. Je n'ai calculé ni simulé **aucun score prévu** sous la table. Ce biais ne disparaît pas ; une relecture des amendements par la seconde annotation ou par CORE le réduirait. |
| Sémantique des champs et du décodeur non vérifiée par QUALYS (`G:` hors mandat, empreintes non calculées) | La table et les seuils reposent sur la lecture d'ATHÉNA [D] | T6 : contrôle des noms avant tirage par un agent mandaté ; s'il en manque un, c'est un arrêt. |
| ATHÉNA a à la fois lu les contrats et écrit la table ; JEV n'a pas ratifié | Une lecture unique | Ratification JEV inscrite en manque (QUAL-J §5). |
| Même compte Windows pour QUALYS, DEVOS et ATHÉNA | Les attendus sont accessibles techniquement | Séparation fonctionnelle seulement ; banc aveugle : QUAL-J §7, à décider avec SECURITY. |
| La clause v1 du §3 réservait le remplacement à CORE ou JEV | Ici, le remplacement se fait sur mandat de ZEUS | Ce point est déclaré dans la note de version ; CORE ou JEV gardent la main avant tirage. |

## 5. Écart d'exécution

`HYB-03` est passée de v1 à v2 (lecture du décodeur par ATHÉNA, HYB-03 bis) pendant ma mission. Je l'ai constaté à l'empreinte de fin. J'ai alors lu la v2. Le §3 et le tableau K sont inchangés. Le §2 ajoute des règles de lecture de la sortie du décodeur, et le §4 des règles autour du décodeur, toutes compatibles avec T1 et T2. QUAL-J v2 est épinglé sur la v2 (`063ECCCB…B0A7`), puisque la v1 n'existe plus sur disque et ne pourrait plus être vérifiée. Toute nouvelle modification de `HYB-03` vaut arrêt avant tirage. C'est une modification concurrente d'un document que je relisais, non coordonnée : ZEUS devrait geler `HYB-03` pendant une relecture.

## 6. Ce qui n'a pas été fait

Je n'ai lu ni les contrats JEV ni le décodeur, et je n'ai calculé aucune empreinte de contrat. Je n'ai écrit aucun script de recalcul (T7, à écrire avant tirage). Je n'ai fait aucun tirage ni aucun appel. Les cas et les attendus n'ont pas été modifiés.
