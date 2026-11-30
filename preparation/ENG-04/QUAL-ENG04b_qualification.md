# QUAL-ENG04b - Qualification du script de comparaison recette / production et de son execution

- **Mission** : QUAL-ENG04b. Mandant : ZEUS. GO 3. Qualificateur : QUALYS. Date : 30/11/2026. Fichier non suivi.
- **Candidat** : branche `eng/eng04b`, commit `893b86023e70ec1409b215c0e6df8f6050b4cf78` (base `main` `806f451`). Perimetre : `outils/eng04/comparer.mjs`, `outils/eng04/tests/`, `preparation/ENG-04/SYNTHESE_ECARTS_v1.md`, `preparation/ENG-04/RAPPORT_ENG-04b.md`.
- **Contrat** : `preparation/ENG-04/ECARTS_RECETTE_PRODUCTION_v1.md` 4.1 a 4.5 ; `DECISIONS.md` D-074 (O-1), D-088, D-089.
- **Notation** : [V] verifie par QUALYS dans cette mission ; [L] constate par lecture du code, non execute ; [D] declare par DEVOS.
- **Independance** : fonctionnelle seulement (meme compte Windows que DEVOS, CSV sur la meme machine). Les valeurs de reference ont ete etablies par un script QUALYS ecrit sans importer le candidat (analyseur CSV, controles K, comparaison et pertinence propres), par `grep` direct sur les CSV, et par 30 cas synthetiques QUALYS dont les attendus derivent du contrat.

## Verdict : ACCEPTE SOUS RESERVE

Toutes les exigences verifiables de 4.2 a 4.5 (C-1 a C-4) sont satisfaites et reproduites independamment. Deux reserves explicites, documentaires, sans correction de code exigee (section 5).

## 1. Integrite

- Node de reference `C:\NILS\outils-externes\node-v22.22.3\node.exe` : SHA-256 `780f44f2c53c108bae261ada21a525b4bfe733c020ac85e41bfe94479090ac9b` [V].
- Copie de travail sur `eng/eng04b`, HEAD = `893b860`, aucune difference avec le commit sur le perimetre [V]. Pas de changement de branche.
- Extraction : `git archive 893b860 outils/eng04 preparation/ENG-04` vers l'espace de travail QUALYS ; empreintes des trois fichiers de code identiques a la copie de travail (`comparer.mjs` `b3d74b12...95e0`, `comparer.test.mjs` `28df423c...8e`, `importer_seulement.mjs` `c6a2c18b...0e`) [V].
- Empreintes avant / apres qualification (node, 4 CSV, 4 sorties de DEVOS, code, tests, `preparation/ENG-04/*`, `DECISIONS.md`) : **identiques** [V]. Seul changement constate : apparition, pendant la qualification, de fichiers non suivis d'autres agents (`preparation/ENG-04/ECARTS_RECETTE_PRODUCTION_v2.md`, `preparation/ENG-05/SEC-NE-22_sortie_v0_4_2.md`), hors candidat, non lus, non modifies par QUALYS.

## 2. Rejeu des tests livres [V]

Commande (depuis l'extraction, `TEMP`/`TMP` rediriges vers l'espace QUALYS) :
`<node> --test outils/eng04/tests/comparer.test.mjs` -> **40 tests, 40 reussis, 0 echec, 0 ignore** (code 0).

## 3. Reexecution sur les quatre CSV [V]

Commande (deux fois, `run1` et `run2`) :
`<node> outils/eng04/comparer.mjs --eos-recette C:/NILS/restreint/ENG-04/EOS_RECETTE.csv --eos-production .../EOS_PRODUCTION.csv --fanzone-recette .../FANZONE_RECETTE.csv --fanzone-production .../FANZONE_PRODUCTION.csv --sortie C:/NILS/restreint/ENG-04/sorties_qualys/runN --date 20261130` -> code 0.

| Entree | SHA-256 (= rapport 4) | Octets | Lignes |
|---|---|---|---|
| EOS_RECETTE | `3432f3c9...196f` | 190061 | 1656 |
| EOS_PRODUCTION | `0917fb8c...0e7a` | 632955 | 5557 |
| FANZONE_RECETTE | `9f64a7da...4eb3` | 117812 | 1087 |
| FANZONE_PRODUCTION | `9eb82126...1129` | 1871354 | 15634 |

Sorties : `run1`, `run2` et `sorties\` de DEVOS **identiques octet pour octet** (`cmp` et SHA-256) pour les quatre fichiers (CONTROLES `141c3c76...`, ECARTS_EOS `7c1c63b1...`, ECARTS_FANZONE `01b17565...`, SYNTHESE `8200b0fb...`). La synthese du depot est la synthese generee, precedee d'un en-tete de 9 lignes (diff verifie). Les empreintes de la colonne `sha256` du fichier de controles correspondent bien aux fichiers passes sous chaque role.

## 4. Controles independants [V]

**K-1 a K-6** (script QUALYS, analyseur propre ; K-6 avec un motif d'adresse plus large que celui du candidat) : les quatre fichiers passent ; 0 ligne K-6. Controle supplementaire : tous les attributs `*_md5` hors section 00 sont `-` ou 32 hexadecimaux (0 malforme), donc l'exemption md5 ne masque aucune valeur.

**C-1 a C-4** (lecture directe de la section 17) : C-1 oui ; C-2 oui (12 cles sur 12 a `true`) ; C-3 oui ; C-4 oui (fonction et trois roles a `true`).

**Comparaison complete** (jointure et attributs recalcules par QUALYS, confrontes ligne a ligne aux CSV d'ecarts de DEVOS) :

| | EOS | FanZone |
|---|---|---|
| Cles comparees QUALYS / DEVOS | 6341 / 6341 | 15939 / 15939 |
| Cles manquantes d'un cote | 0 | 0 |
| Ecarts de `resultat` / d'`attributs_differents` | 0 / 0 | 0 / 0 |
| Lignes de section 00 dans la sortie | 0 | 0 |
| Tri binaire strict | oui | oui |
| `pertinente_alpha` non identiques (dont `nouveau`) | **302 (184)** | **61 (45)** |
| Incoherences `nouveau` (pertinent non identique sans reference, ou `nouveau` ailleurs) | 0 | 0 |
| Version du serveur | different | different |

Total : **363 `pertinente_alpha`, dont 229 `nouveau`**, conforme au rapport.

**Sondage direct par `grep` sur les CSV** (presence par cote, attribut cible) : `ia_tarifs.cache_ecriture_12h` recette seule ; `ia_tarifs` `rls` different ; `ia_tarifs.cache_lecture` defaut present d'un seul cote ; `nils_orch_tours.fiche_id` recette seule ; droit de colonne `kg_reglage.id` de `n8n_recette_eos` recette seule ; politique `kg_reglage.lab_lecture` production seule ; `_nils_fiche_active_compte` : `security_definer` egal, empreinte de corps differente, `EXECUTE` de `n8n_recette_fz` recette seule ; `nils_analyse_carte` production seule. Tous conformes a la synthese. Constat utile a ATHENA : `nils_orch_tours.statut` est **identique** entre EOS recette et production (EC-07 ne se manifeste pas dans le catalogue).

**Absence de valeurs sensibles** (synthese du depot et quatre sorties) : 0 UUID, 0 md5 (32 hex), 0 adresse, 0 URL ou hote, 0 suite de 16 chiffres ; horodatage et version du serveur absents. La valeur `role_execution` apparait comme mot, mais c'est un role suivi standard deja present comme nom de role dans les cles hors section 00 des quatre fichiers (coincidence, pas une fuite de la section 00). Seules suites hexadecimales longues : les SHA-256 des entrees dans le fichier de controles (hors depot), attendues.

**Cas synthetiques QUALYS contre la CLI du candidat : 30/30 conformes** (`cas_qualys.mjs`) : nominal ; aucune valeur 00 distinctive en sortie ; version differente sans valeur ; K-6 UUID majuscule, adresse dans une cle, 16 chiffres a cote d'un md5 (code 3, aucune comparaison ecrite, valeur non reproduite) ; md5 a 20 chiffres et motif en section 00 sans declenchement ; K-1 fichier vide, en-tete a 5 colonnes, lignes `SET` ; K-3 troncature ; K-4 marqueurs permutes ; K-5 doublon ; K-2 format ; BOM + CRLF + en-tete entre guillemets ; guillemets avec `;` `,` `""` ; pertinence hors inventaire, droit sur objet de l'inventaire, prefixe voisin ; EC-05 et sens inverse ; section 17 true/false ; C-2 non ; permutation des lignes d'entree (sorties identiques) ; tri binaire ; aucune ecriture hors sortie ; codes 64 ; fins de ligne CR.

**Hors ligne** [L] : imports limites a `node:fs`, `node:path`, `node:crypto`, `node:url` ; aucune horloge (date en argument).

## 5. Ecarts au contrat declares par DEVOS (rapport 8) et reserves

| # | Ecart declare | Avis QUALYS |
|---|---|---|
| 8.1 | Inventaire repris de la liste `attendus` du SQL + prefixe `public.proto_` ; contraintes, index, declencheurs comptes | Acceptable sur le fond (sur-ensemble : 0 ligne pertinente selon une lecture stricte de I-01 a I-10 n'est manquee). **Reserve R1** ci-dessous |
| 8.2 | Sections 12 a 16 `hors_alpha` | Acceptable (lecture litterale de 4.3.5) ; les roles E1 restent couverts par la section 17 (C-4) |
| 8.3 | Section 17 `different` traite comme un sens pour la reference | Acceptable |
| 8.4 | Liste fermee `ECARTS-CONNUS-v1` dans le script, bornee par projet et sens | Acceptable ; versionnee comme exige. EC-04 borne a FanZone : lecture raisonnable du 3 |
| 8.5 | Version du serveur sans valeur | Conforme a 4.4 |
| 8.6 | Fichier de controles en plus | Acceptable (aucune valeur de donnee ; hors depot) |
| 8.7 | K-4 par l'argument, non par le nom du fichier | Acceptable : protection equivalente ; correspondance fichiers / roles verifiee par empreintes pour l'execution reelle |
| 8.8 | Pas de colonne `classe` | Conforme (six colonnes du contrat) |

**R1 - Pertinence elargie, non entierement declaree.** Le prefixe `public.proto_` (presente comme I-09, « RPC `proto_*` ») capture aussi des **tables** (`proto_tours`, `proto_conseil_journal`, `proto_conseil_cas`, `proto_conseil_banc_md`), et `mnemo_v_tours`, `conseil_fiches`, `nils_environnement_recette`, `nils_lecture_contexte` viennent de la liste `attendus` sans figurer dans I-01 a I-10. Effet mesure : selon l'inventaire strict, EOS donnerait 117 lignes pertinentes (81 `nouveau`) au lieu de 302 (184) ; FanZone 42 (41) au lieu de 61 (45) ; total `nouveau` 122 au lieu de 229. Les 107 `nouveau` supplementaires viennent des tables `proto_*` (76), de `mnemo_v_tours` (27) et de `nils_lecture_contexte` (4). Rien n'est masque ; le classement est conservateur. Levee : ATHENA (v2, C-5) accepte l'inventaire elargi ou ecarte ces lignes, et le rapport de DEVOS le mentionne. Aucune correction du script exigee.

**R2 - Confidentialite de la synthese deposee.** La synthese du depot liste des noms d'objets, de roles et de privileges de production (sans valeur). C'est conforme a la proposition O-1 (« seul le rapport d'ecarts `pertinente_alpha` entre dans le depot ») et D-074 n'interdit que les CSV, mais DEVOS demande lui-meme la confirmation de ZEUS (rapport 9). Levee : confirmation de ZEUS, avec avis de SECURITY si besoin, avant fusion.

**Observations sans reserve** [L] : (O1) une ligne non CSV contenant une virgule avant l'en-tete (par exemple `SET a = x, y`) est rejetee en K-1 au lieu d'etre ignoree : echec ferme, sans effet sur les quatre CSV. (O2) le motif d'adresse de K-6 exige un domaine avec point et suffixe alphabetique ; le scan QUALYS plus large ne trouve rien dans les CSV.

## 6. Non executes

- C-5 et C-6 (hors mission). Surveillance reseau a l'execution (absence de reseau etablie par lecture du code seulement). O1 et le cas non UTF-8 : lecture du code, non executes. Aucun controle de la v2 d'ATHENA.

## 7. Incident QUALYS

Une erreur de guillemets dans ma premiere commande de reexecution a cree un dossier mal nomme `C:\NILS\restreint\ENG-04\sorties_qualys$n` (hors du sous-dossier autorise), contenant les quatre sorties de la premiere execution (empreintes identiques a celles de DEVOS). Je l'ai supprime aussitot (ma propre production) et refait les executions dans `sorties_qualys\run1` et `run2`. Aucune autre ecriture sous `restreint`, aucun fichier existant touche, rien sous `K2\`.

## 8. Preuves et reproduction

- Sorties de rejeu : `C:\NILS\restreint\ENG-04\sorties_qualys\run1\`, `run2\`.
- Scripts QUALYS (espace de travail de session, non durable) : `verif_independante.mjs`, `verif_role00.mjs`, `cas_qualys.mjs`, journaux `tests_run1.txt`, `verif_out.txt`, `cas_out.txt`, `empreintes_avant.txt`, `empreintes_apres.txt`, dans `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\q\`.
- Reproduction : `<node> verif_independante.mjs C:/NILS/restreint/ENG-04 C:/NILS/restreint/ENG-04/sorties C:/NILS/nils-engine/preparation/ENG-04/SYNTHESE_ECARTS_v1.md` ; `<node> cas_qualys.mjs <extraction>\outils\eng04\comparer.mjs <dossier_travail>`.

## 9. Prochaine action proposee

1. ZEUS statue sur R2 (synthese dans le depot) ; ATHENA traite R1 dans la v2 (C-5).
2. Fusion de `eng/eng04b` possible apres levee de R2.
3. D-089 : la comparaison etant faite et qualifiee, Kris peut appliquer K5 sur `C:\NILS\restreint\**` (QUALYS n'a plus besoin d'acces).
