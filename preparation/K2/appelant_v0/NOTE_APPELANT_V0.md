# K2-V0-APPELANT : appelant de recette V-0 du candidat v0.4

- **Mission** : K2-V0-APPELANT. **Auteur** : DEVOS. **Date** : 30/11/2026. **Cadre** : GO 3 (D-070). **Statut** : livré pour qualification, **non qualifié** (DEVOS ne prononce pas sa recette).
- **Faits vérifiés** [V] : lecture des sources citées et exécution hors ligne des deux scripts ci-dessous (Node v22.22.3, sans réseau). **Déclaré** [D] : ce que disent le dossier P2-a et SEC-NE-17. **Inconnu** [I] : tout comportement de n8n (import, expressions, tables de données).
- **Aucune** opération Git, **aucune** connexion, **aucun** MCP, **aucune** exécution contre n8n. Rien n'est commité.

## 1. Fichiers (dossier `C:\NILS\nils-engine\preparation\K2\appelant_v0\`)

| Fichier | Rôle |
|---|---|
| `workflow_appelant_v0.json` | **À importer** dans n8n (nouveau workflow). 16 nœuds, `active: false`, déclencheur manuel unique. |
| `appelant_v0_sdk.js` | Même appelant en source lisible, au format du SDK utilisé pour P2-a. |
| `codes_noeuds_v0.json`, `EMPREINTES_CODE_PAR_NOEUD_V0.txt` | Code de chaque nœud et SHA-256 de ce code (7 nœuds de code). |
| `construire_appelant_v0.js` | Produit les 4 fichiers ci-dessus à partir de la source P2-a (11 remplacements, chacun exigé exactement une fois). Hors ligne. |
| `tests_hors_ligne_v0.js` | 31 contrôles hors ligne : structure du JSON, garde V-0, registre propre, nominal et arrêts. |
| `NOTE_APPELANT_V0.md` | Cette note. |

Empreintes de livraison (SHA-256) : `workflow_appelant_v0.json` = `9675cede9634c4a138b1414f400727a1f58ab191c43459faf1cb36eb13d7d308` ; `appelant_v0_sdk.js` = `f9bf211f4a324e96d3df91f673596542c9a2a5d21eb30697f79c55af435b018d`.

Reproduction : `node construire_appelant_v0.js` puis `node tests_hors_ligne_v0.js` (résultat obtenu : 31 OK, 0 échec). Le constructeur refuse de produire quoi que ce soit si les empreintes P2-a recalculées ne sont pas celles du fichier `EMPREINTES_CODE_PAR_NOEUD.txt` (obtenu : 7/7).

## 2. Le changement de fond, et ce qui n'a pas changé

**Changement unique** : l'appelant vise un conducteur dont l'identifiant vient d'**un seul paramètre**, `conducteur_id`, dans le nœud « Paramètres (à renseigner au GO) ». Valeur livrée : `A_REMPLACER_PAR_ID_DU_CANDIDAT_IMPORTE`. La garde la refuse tant qu'elle n'est pas remplacée (aucun appel), refuse l'identifiant du gel `crSYXfMwpLb9zhEN`, et le nœud d'appel lit cet identifiant dans la sortie de la garde. Il n'existe donc aucun identifiant de conducteur écrit en dur.

**Registre et plafond distincts** (réponse à P-3) : deux paramètres du même nœud, `table_registre_id` et `table_rapports_id`, désignent deux tables de données **propres à V-0**. La garde refuse les deux tables de P2-a, et refuse la même table pour les deux usages. L'enveloppe est de 3 USD cumulés sur **le registre de V-0** : V-0 dispose de ses 3 USD entiers, sans entamer ceux de P2-a (contrôlé hors ligne : registre vide, restant 3, plafond de la passe 3). Le plafond de la passe reste dans ]0 ; 3].

**Inchangés** (empreinte de code identique à P2-a) : « Contrôle registre », « Plan des 87 tours », « Appel », « Valider », « Rapport ». Même plan de 87 tours (40 inédits + 9 SEC + 38 M3), mêmes entrées, mêmes conditions d'arrêt, même mesure, mêmes `session_id` (`p2a-…`), même `chaine ['banc']`, `c5_ombre`, sans identité, sans `memoire_e1`, **sans champ `v04`** : tous les drapeaux du candidat sont donc éteints par construction.

## 3. Différences nœud par nœud avec P2-a (empreintes SHA-256 du code, avant puis après)

| # | Nœud (nom dans V-0) | Type | P2-a | V-0 | Code avant | Code après |
|---|---|---|---|---|---|---|
| 1 | Lancer V-0 (était « Lancer P2-a ») | déclencheur manuel | nom | **nom seul** | sans objet | sans objet |
| 2 | Paramètres (à renseigner au GO) | code | 3 champs | **+ `conducteur_id`, `table_registre_id`, `table_rapports_id`** (valeurs à remplacer) ; commentaire | `8d77dc19…0e6` | `3ebbb19a…445` |
| 3 | Garde P2-a | code | 3 champs admis ; sortie `conducteur` en dur | **6 champs admis ; contrôle des 3 identifiants** (format, gel interdit, tables P2-a interdites, tables distinctes) ; sortie `conducteur`, `registre`, `rapports` lus des paramètres | `26c5bf47…c34` | `174b1b56…3e9` |
| 4 | Lire registre | table | table `7WP50…` en dur | **table lue dans la garde** (`registre`) | sans objet | sans objet |
| 5 | Contrôle registre | code | — | **inchangé** | `7f8e2583…523` | `7f8e2583…523` |
| 6 | Inscrire démarrage | table | table `7WP50…` en dur | **table lue dans la garde** (`registre`) | sans objet | sans objet |
| 7 | Lire tarifs (lecture seule) | Postgres | credential par nom et identifiant | **credential par nom seul** (« NILS EOS Recette - n8n ») ; requête identique | sans objet | sans objet |
| 8 | Plan des 87 tours | code | — | **inchangé** | `5ff7f938…38d` | `5ff7f938…38d` |
| 9 | Un tour à la fois | boucle | — | **inchangé** | sans objet | sans objet |
| 10 | Appel | code | — | **inchangé** | `fb7c8e46…97f` | `fb7c8e46…97f` |
| 11 | Tour à jouer ? | IF | — | **inchangé** | sans objet | sans objet |
| 12 | Conducteur visé (candidat v0.4) (était « Conducteur gelé (C5 ombre) ») | sous-workflow | `crSYXfMwpLb9zhEN` en dur | **identifiant lu dans la garde** (`conducteur`) ; nom corrigé pour ne pas dire « gelé » ; options inchangées (`onError: continueRegularOutput`, attente du sous-workflow) | sans objet | sans objet |
| 13 | Valider | code | — | **inchangé** | `2f8e20d4…924` | `2f8e20d4…924` |
| 14 | Rapport | code | — | **inchangé** | `8b0478cb…c32` | `8b0478cb…c32` |
| 15 | Écrire rapport | table | table `s1ba4…` en dur | **table lue dans la garde** (`rapports`) | sans objet | sans objet |
| 16 | Inscrire fin | table | table `7WP50…` en dur | **table lue dans la garde** (`registre`) | sans objet | sans objet |

Hors nœuds : nom du workflow (« NILS — Appelant banc V-0 candidat v0.4 (inactif, non exécuté) »), et réglages minimaux `executionOrder: v1`, `availableInMCP: false` (les réglages réels de P2-a ne sont pas dans le dépôt [I]). Les 17 liens sont ceux de P2-a (vérifiés sur le graphe produit).

Empreintes complètes : `EMPREINTES_CODE_PAR_NOEUD_V0.txt` (V-0) et `EMPREINTES_CODE_PAR_NOEUD.txt` de P2-a. L'empreinte de « Paramètres » change de toute façon quand Kris y saisit le GO (RB-17.2).

**Écarts à la consigne, à connaître** :
1. **Trois paramètres, pas un.** Le conducteur visé tient dans un seul paramètre. Les deux tables sont nécessaires au registre distinct demandé, et n'ont pas d'identifiant connu d'avance. Elles sont lues au même endroit.
2. **Garde modifiée au-delà de l'identifiant** : elle contrôle les trois paramètres. C'est ce qui rend l'erreur d'oubli impossible à lancer (aucun appel payant), mais le code de la garde diffère de P2-a, et QUALYS doit le relire.
3. **Nom de nœud « Garde P2-a » conservé** : « Contrôle registre » et les expressions le citent par son nom, et le garder préserve l'empreinte inchangée de « Contrôle registre ». Les journaux d'exécution de V-0 porteront donc ce nom.
4. **Sans identifiant de credential** (consigne) : à l'import, Kris sélectionne « NILS EOS Recette - n8n » dans le seul nœud Postgres (« Lire tarifs »). Que n8n rattache le credential par son nom est [I].

## 4. Limites et inconnues [I]

- **Import non essayé.** Le JSON est produit à la main par script, d'après le SDK. Je n'ai pas pu l'importer. Si n8n le refuse ou le déforme (champs des nœuds de table, `columns` sans `schema`), le repli est la source `appelant_v0_sdk.js`, qui est compilable avec le même SDK que P2-a, ou la recréation des nœuds de table à la main avec les mêmes valeurs. Dans tous les cas, ce sont les empreintes de code qui font foi, pas l'empreinte du fichier.
- **Expressions dans les identifiants** (sous-workflow et 4 tables) : prévues par n8n pour ce type de champ [I]. Si elles sont refusées, remplacer, dans ces 5 nœuds, l'expression par l'identifiant littéral : on perd l'unicité du paramètre, la garde reste en place, et il faut le signaler à ZEUS.
- **Tables de données** : mêmes colonnes que celles de P2-a. Registre : `evenement`, `go_ref`, `cout_usd` (nombre), `arret`, `horodatage`. Rapports : `go_ref`, `type`, `contenu`, `horodatage`. Les types exacts des tables P2-a ne sont pas dans le dépôt [I] ; reprendre ceux de P2-a.
- **Version du candidat dans « Valider »** : « Valider » arrête la boucle si la version annoncée n'est pas `nils.conducteur@0.3.2-mem` (et traces C5 `0.1.1-proto`). Drapeaux éteints et `v04` absent, le candidat ne l'écrase pas (le nœud d'aiguillage laisse l'enveloppe telle quelle et c'est le nœud gelé « Mémoire » qui pose la version : `n_validation.js` l. 9 et grep des versions du candidat [V]). Ce comportement est **conservé** : si le candidat annonçait `0.4.0-cand` ou `0.4.1-cand`, la boucle s'arrêterait au tour concerné (`version_conducteur_inattendue`), après un tour payé. Contrôlé hors ligne sur une sortie simulée ; non contrôlé sur le vrai candidat.
- **Candidat v0.4.1** (ENG-02) : même conduite attendue, car AV-1 ne change la version qu'avec `controle_contexte` allumé ; à confirmer par la qualification d'ENG-02.
- **Appels `QsgMYbHgIoSNeYG2`** (P-2) et **`callerIds` du candidat** : hors périmètre. Le candidat appelle Appels, il reste à décider si Appels admet le candidat.

## 5. Ordre de préparation pour Kris (propositions, pour la fiche séance 2)

1. Créer deux tables de données propres à V-0 (par exemple `nils_v0_registre_banc` et `nils_v0_rapports`), vides, mêmes colonnes que P2-a. Noter leurs identifiants.
2. Importer `workflow_appelant_v0.json` dans un **nouveau** workflow. Noter son identifiant (c'est celui à mettre dans `callerIds` du candidat, fiche 6.3). Ne rien exécuter.
3. Dans « Lire tarifs », sélectionner le credential « NILS EOS Recette - n8n ».
4. Au GO : dans « Paramètres », remplacer `go_ref`, `mode: 'reel'`, `plafond_usd` (3 au plus), et les trois identifiants (candidat importé, deux tables). Rien d'autre. Télécharger `export_appelant_v0_avant.json`.
5. Vérification hors ligne des empreintes (« Paramètres » et « Garde P2-a » seuls attendus différents) avant le feu de ZEUS, comme RB-17.2.

## 6. P-4 : remise à neutre de « Paramètres »

**Proposition, une ligne** : après chaque passage (P2-a, puis V-0), et avec la fermeture de `callerIds`, Kris remet le code du nœud « Paramètres » à sa forme d'origine (`go_ref: ''`, `mode: 'arret'`, et pour V-0 les trois identifiants à leur valeur « A_REMPLACER… »), enregistre et télécharge `export_appelant_…_apres.json` ; les agents vérifient hors ligne que l'empreinte du nœud égale celle de l'origine (P2-a : `8d77dc19…0e6` ; V-0 : `3ebbb19a…445`).

Cette remise à neutre n'est pas un garde-fou de sécurité : la `go_ref` utilisée est de toute façon refusée par le registre (RB-17.4), et le registre de V-0 est distinct.

## 7. Méthode de comparaison V-0 contre P2-a (script hors ligne, à écrire ensuite)

**Critère visé** : V-0 en ligne, contrat §6 et AV-1 R1 : tous drapeaux à faux, comportement identique à la v0.3.2, « à `traces.v04` près » ; jetons d'entrée à ±2 % [O] ; même nombre d'appels.

**Observation** : l'appelant n'envoie pas `v04`, donc le candidat ne produit pas `traces.v04` et le rapport n'en conserve aucune trace. L'écart « à `traces.v04` près » est donc vide **sur ces exports**. La comparaison du contexte transmis au modèle, octet pour octet, reste **hors ligne** (V-0 hors ligne, tests du candidat) ; la méthode ci-dessous ne la remplace pas. Elle ne compare aucun texte : le rapport n'en contient pas.

**Entrées** (dépôt de Kris, `C:\NILS\restreint\K2\`, jamais lues par un agent avant comptage F, V, G+ sans affichage, RB-17.6) :

| Export | Contenu utile |
|---|---|
| `p2a_rapports.csv` (référence) et `v0_rapports.csv` | une ligne `type = technique` ; colonne `contenu` = JSON du rapport |
| `p2a_registre.csv` et `v0_registre.csv` | lignes `demarre` et `termine` (`cout_usd`, `arret`, horodatages) |
| `export_appelant_p2a_avant.json`, `export_appelant_v0_avant.json` | empreintes du code des nœuds (identité des appelants) |
| `export_candidat_recette.json`, `export_gel_apres_C5.json` | versions de conducteur, pour contrôler quels conducteurs ont été visés |

Un export de table sans CSV (P-5 de la fiche) bloque la méthode : on ne recopie rien à la main.

**Appariement** : par identifiant de cas (`id`, de `U-01` à `M2-37`, 87 identifiants) et rang `k`. Les deux jeux doivent avoir les mêmes 87 identifiants dans le même ordre, sinon verdict « plan différent ».

**Contrôles, par ordre** :

| Classe | Contrôle | Règle |
|---|---|---|
| A. Identité | empreintes de code des 5 nœuds inchangés | égales entre P2-a et V-0 (7 nœuds de code : seuls « Paramètres » et « Garde P2-a » peuvent différer) |
| A. Identité | `tours_prevus`, `tarif`, `plafond_passe_usd` | 87 ; tarif identique ; plafond ≤ 3 des deux côtés |
| B. Complétude | `tours_joues`, `arret`, `arrets`, registre | 87 joués et `arret` vide des deux côtés, sinon la comparaison est indicative et le verdict est « non concluant » avec motif ; une paire `demarre` et `termine` par registre |
| C. Exact (déterministe par construction) | par tour : `resultat`, `competences` (`capacite`, `competence`, `statut`, `appels_llm`, sans `duree_ms`), `c5.natures`, `c5.plafonds`, `c5.plafond_max`, `c5.n_propositions` | égalité stricte. Toute divergence est listée par `id` |
| D. Appels (critère V-0) | par tour et en total : `appels_modele` | égalité en total ; écart par tour listé. Un écart par tour dû à la sortie du modèle (reprise) n'est qu'un signalement s'il se compense en total, sinon échec |
| E. Jetons d'entrée (critère V-0) | par tour et en total : `entree + cache_lu + cache_ecrit` | écart relatif ≤ 2 % [O, seuil paramétrable] sur le **total** ; écart par tour rapporté (percentiles, nombre de tours > 2 %). On compare la **somme** des trois postes, car leur répartition dépend de l'état du cache au moment du passage |
| F. Informatif (V-5, hors V-0) | `jetons.sortie`, `cout_calcule_usd`, `duree_totale_ms`, `redaction_ms`, `c5.duree_ms`, p50 et p95, `taille_delta`, `longueur_reponse`, `methode`, `statut`, `anomalies` | rapportés côte à côte, sans verdict. `methode`, `statut` et `taille_delta` dépendent de la sortie du modèle : divergences comptées, jamais bloquantes en V-0 |

**Sortie du script** : un tableau de verdicts (A à E : conforme, non conforme, non concluant), les comptes de divergences par classe et les identifiants de cas concernés, **sans aucun texte de message ni de réponse**. Seuils, noms de fichiers et nombre de tours en paramètres. Droits : lecture seule des exports, `--permission` avec `--allow-fs-read` limité aux fichiers, aucune écriture hors sortie standard, Node de référence, EX-3 v2, avis de SECURITY sur le script (D-069).

**Limites de la méthode** : le critère « réponses identiques » n'est pas mesurable (aucun texte conservé) ; le modèle n'est pas déterministe, donc les classes D et E sont des tolérances, pas des égalités ; la méthode ne dit rien de la mémoire, de V-1 ni de V-4.

## 8. Comptage des motifs de détection (`outils/motifs_detection.txt`)

Comptage fait par un script local (nombre de lignes concernées, sans affichage de contenu), sur chaque fichier de ce dossier, note comprise (résultat consigné en fin de mission) : **F = 0, V = 0, G+ = 0, F16 = 0**. Classe G (mots génériques `credential`) : quelques lignes, admises (F = 0 et V = 0). Aucun identifiant de credential en valeur : seul le nom « NILS EOS Recette - n8n » figure dans le JSON. Les identifiants de workflow et de tables de P2-a (`crSYXfMwpLb9zhEN`, `7WP50lh2hvfuxOkn`, `s1ba4ai3F5zZY1Fc`) figurent seulement dans la garde, pour les **interdire**.

## 9. Ce qui n'a pas été exécuté

- Import dans n8n, exécution, appel payant, lecture de tout export réel.
- Rejeu du script `outils/reproduire_conducteur_v04.ps1` : non concerné.
- Test de la méthode de comparaison : le script n'existe pas encore.
- Tests de `tests_hors_ligne_v0.js` : exécutés, 31 OK ; ils n'établissent ni la recette ni la sécurité.

## 10. Prochaine action proposée

QUALYS relit la garde V-0 et le tableau du §3 ; SECURITY donne son avis sur le JSON (RB-17.2 pour V-0) et sur les paramètres de la fiche ; ZEUS tranche P-1 et P-3 de la fiche avec cette proposition et intègre le §5 à la séance 2 ; puis DEVOS écrit le script de comparaison du §7.
