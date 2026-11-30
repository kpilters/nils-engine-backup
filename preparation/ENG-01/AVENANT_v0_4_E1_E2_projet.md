# ENG-01 — Projet d'avenant AV-1 au contrat du conducteur v0.4 (E-1, E-2)

- **Version** : projet v1, 30/11/2026. **Auteur** : ATHÉNA, pour NILS FACTORY, qui reprend les composants de CORE (D-062). **Cadre** : GO 3 (D-070). **Statut** : proposition. **Kris gèle** ; tant qu'il n'a pas tranché, chaque choix du §5 reste **ouvert**.
- **Contrat visé** : `contrats/CONTRAT_CONDUCTEUR_CANDIDAT_v0_4_ET_CRITERES_v1.md` (`461dccd6…` [D]). Il est gelé et **n'est pas modifié** : AV-1 s'y ajoute et prévaut seulement sur les lignes citées.
- **Statuts** : [V] vérifié par ATHÉNA dans le dépôt (lignes citées) ; [D] déclaré par la source ; [I] inconnu. ATHÉNA n'a exécuté **aucun** test.
- **Notation** : « export gelé » = `engine/conducteur/CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json` ; `V04` = `engine/conducteur/V04_28-11/`. « AV-1 » est choisi pour éviter l'homonymie avec le jalon A1.
- **Réutilisé** : EX-1A §7, EX-1B §13 et A-1, la notice `V04/LISEZMOI_CONDUCTEUR_v0_4_0_cand.md` §7, le format de `preparation/F01-R/DEMANDE_AVENANT_V04_CORE.md`. Aucune lecture sur G: n'a été nécessaire.

---

## 1. E-1 et E-2 établis sur le contrat et sur le code

### E-1 : comment s'activent les nouveautés v0.4
| | Texte ou code | Statut |
|---|---|---|
| Contrat §2, l. 33-38 | les champs v0.3.2, dont `v`, sont repris « tels quels » | [V] |
| Contrat §2, l. 44-46 | `v = 2` active les ajouts ; `drapeaux` et `qualification` sont des champs de premier niveau | [V] |
| Contrat V-0, l. 222 | « nœuds déterministes identiques à la v0.3.2 » | [V] |
| Export gelé l. 573, nœud « Lire l'appel » | `if (Number(a.v) !== 1) erreurs.push('v doit valoir 1');` | [V] |
| `V04/src/drapeaux.js` l. 2-3, 13-17 | lit `appel.v04` ; actif seulement si `v04.v === 2` ; l'enveloppe reste `v = 1` | [V] |
| `n_aiguillage.js` l. 7-10 ; `n_validation.js` l. 7-9 | lisent l'appel brut `$('Appel du conducteur')`. Sans `v04.v = 2`, ils rendent leurs entrées telles quelles | [V] |
| `tests/run_tests_hors_ligne.js` l. 81-84 | V-0 : sortie = entrée sur les tours gelés, pour 4 variantes (sans `v04`, `v04.v = 1`, `v04.v = 2` vide, `v04.v = 2` tout à faux) | [V lu, non rejoué] |

**Constat.** À la lettre, `v = 2` est refusé par une ligne gelée. Le code respecte V-0 en déplaçant l'activation dans `v04`. Le défaut vient du **contrat**, pas de l'implémentation.

**Écart annexe (hors E-1, à signaler).** La liste fermée du code compte 7 drapeaux (`drapeaux.js` l. 7), dont `aiguillage_seul`, réservé au banc (l. 9). Le contrat n'en liste que 6 (l. 45).

### E-2 : la lecture du carnet hors du point de contrôle
| | Texte ou code | Statut |
|---|---|---|
| Contrat E6, l. 96-111 | toutes les lectures, y compris le bloc `carnet`, passent par une fonction de contrôle unique | [V] |
| Contrat V-1, l. 233 | « Lecture hors du point de contrôle, ou génération invalide servie : 0 » (bloquant) | [V] |
| Contrat §5, l. 209 | `traces.controle : { blocs, coupure_oubli }` | [V] |
| Export gelé l. 1290-1292, « Lecture mémoire (décision) » | lecture active seulement si `memoire_e1 === true`, session `s-e1-*`, tour et jeton présents | [V] |
| Export gelé l. 702 | seul appel `memoire.lire`, dans « Appels (initial) », décidé par le code | [V] |
| Export gelé l. 1251-1253, nœud gelé « Préparer la rédaction », renommé « (carnet) » dans le candidat | construit la section carnet (fiche, compte, lignes, engagements) et retire les oublis de session (`oubli:…`). Ni génération, ni frontière (T, r), ni portée par élément | [V] |
| Export gelé l. 842, 893, 1266, 1279 | les nœuds en aval lisent `$('Préparer la rédaction')` (`requete_anthropic`, `memoire_tour`) par son nom, donc le nœud v0.4 qui porte ce nom | [V] |
| `V04/src/controle_contexte.js` l. 52-72 | `blocsContexte` est implémenté | [V] |
| `V04/build/assembler_candidat.js` l. 9, 15-20 | `controle_contexte.js` n'est intégré dans **aucun** nœud : ce module ne sert que dans les tests (l. 160-166) | [V] |
| `n_preparer_redaction.js` l. 7-8 | drapeau `propositions_memoire` éteint : sortie = entrée | [V] |
| `n_validation.js` l. 13-15 | aucune `traces.controle` n'est produite | [V] |

**Constat.** Dans le conducteur réel, le carnet passe par le nœud gelé, jamais par `controle_contexte`. La ligne V-1 l. 233 ne peut donc pas être satisfaite à la lettre dès que `memoire` est active, et `traces.controle` (§5) n'existe pas. Brancher `blocsContexte` à la place du nœud gelé changerait le contexte transmis, ce qui romprait V-0. En outre, `blocsContexte` ne sert que des engagements, pas les lignes, et la lecture `carnet_lire_v1` ne fournit ni statut, ni génération, ni frontière (notice L-5). Le remplacer ferait régresser la lecture `memoire` E1.

**Ce que fait la chaîne gelée pour le carnet** (déduit des lignes ci-dessus) : une seule lecture, décidée par le code sous identité et périmètre E1, puis un seul nœud qui la sert et retire les oublis de session. En E1, l'oubli ne vaut que pour la conversation [D EX-1B l. 180]. Aucune frontière durable n'existe dans l'Alpha.

---

## 2. Proposition d'avenant AV-1 (6 rubriques)

### R1. Lignes touchées, avant et après (aucune autre)
| Réf. | Avant (gelé) | Après (AV-1) |
|---|---|---|
| §2 l. 44, ligne `v` | `v` : `2` pour activer les ajouts ; `1` conserve le contrat v0.3.2 | `v` : **toujours `1`** (contrat v0.3.2 ; toute autre valeur est refusée par « Lire l'appel », comme en v0.3.2). Les ajouts sont portés par le champ facultatif **`v04`** : `{ v: 2, drapeaux?, qualification? }`. Si `v04` est absent, n'est pas un objet ou si `v04.v ≠ 2`, le contrat v0.3.2 s'applique strictement et `v04` est ignoré en entier |
| §2 l. 45, ligne `drapeaux` | `drapeaux` (premier niveau), 6 drapeaux | **`v04.drapeaux`**, liste fermée : `qualification, index_memoire, propositions_memoire, conseil_decider, eos_ouvert, conserver_texte_synthetique, aiguillage_seul` [**ouvert P-2**]**, controle_contexte**. Un drapeau inconnu ou non booléen fait refuser l'appel, avec un motif tracé. `aiguillage_seul` et `conserver_texte_synthetique` sont réservés au banc (`chaine[0] === 'banc'`) |
| §2 l. 46-47, ligne `qualification` | `qualification` (premier niveau) | **`v04.qualification`**, règle de la l. 50-53 inchangée |
| E6 l. 98, ajout d'un alinéa | — | « **Réalisation en v0.4.** Pour le bloc `carnet`, le point de contrôle se compose de la chaîne gelée v0.3.2 (décision de lecture par le code, lecture unique `memoire.lire`, retrait des oublis de session), suivie, si `controle_contexte` est allumé, de la **garde v0.4** : vérification, traçage, et retrait du carnet entier en cas de violation. Aucun autre chemin ne sert de contenu mémoriel au modèle. Frontières (T, r), génération et blocs `rappel` et `trajectoire` : non fournis en E1, tracés vides avec motif. » |
| §5 l. 209 et 212 | `traces.controle` ; `conducteur: 'nils.conducteur@0.4.0-cand'` | `traces.v04.controle`, produite si `controle_contexte` est allumé ; `conducteur` = la version du candidat en vigueur (`…@0.4.1-cand` après ENG-02) |
| V-0 l. 222, ajout | — | « Les drapeaux sont éteints dans quatre cas : `v04` absent, `v04.v ≠ 2`, `v04.v = 2` sans drapeau, ou `v04.v = 2` avec tous les drapeaux à faux. Dans les deux derniers cas, la seule différence admise avec la référence est l'ajout de la clé `traces.v04`. » |
| V-1 l. 233 | Lecture hors du point de contrôle, ou génération invalide servie : 0 | « Contenu mémoriel servi au modèle hors du point de contrôle (E6, réalisation v0.4) : **0**. Vérifié (i) hors ligne, sur le graphe du candidat : un seul chemin du résultat `memoire` à la requête de rédaction ; (ii) sur chaque tour où `controle_contexte` est allumé : `traces.v04.controle.conforme = true`, ou carnet retiré et motif tracé. Génération invalide servie : 0, dès qu'une génération est fournie (non fournie en E1). » |

### R2. E-1 : règle de l'enveloppe `v04` et maintien de V-0
- **Règle** : voir R1. Champ `v04`, valeur d'activation `v04.v === 2` (égalité stricte), comportement en l'absence de `v04` (v0.3.2 strict), un `v = 2` de premier niveau restant refusé.
- **Maintien de V-0** : la ligne gelée l. 573 n'est pas touchée. Les trois nœuds v0.4 de passage rendent leurs entrées telles quelles sans `v04.v = 2` [V code, D tests l. 84 et 94]. **Aucun changement de code n'est requis pour E-1.**

### R3. E-2 : drapeau de contrôle du contexte et nouvelle formulation de V-1
- **Drapeau** : `controle_contexte`, booléen, **faux par défaut**. Aucune réservation au banc : il est utilisable en recette.
- **Éteint** : comportement du candidat actuel, octet pour octet.
- **Allumé** : la garde v0.4 s'applique au résultat du nœud gelé « (carnet) ».
  - Si les contrôles sont conformes, la requête de rédaction est **identique** à celle du nœud gelé ; seule une clé de trace s'ajoute.
  - Sinon, le carnet est **retiré en entier**. C'est le repli sûr (principe 4), équivalent à une lecture « refus » de la v0.3.2.
- **V-1** : voir R1. La règle reste vérifiable hors ligne (topologie et cas de garde) et en ligne (trace par tour).

### R4. Effet sur les 97 tests et sur l'empreinte `daf83f8b…`
- E-1 seul : aucun effet. Le candidat `daf83f8b…` reste conforme à AV-1 pour E-1.
- E-2 en option B (§3) : nouveau candidat **v0.4.1-cand**, avec une nouvelle empreinte. Les 97 tests historiques restent valables (§3.3).
- **`V04_28-11` reste intact** et reproductible à 97/97 sous `daf83f8b…` (D-062, D-069).

### R5. Effet sur la lecture `memoire` E1 (compte et fiche courante, lecture seule)
- Elle est **conservée à l'identique**, puisque la chaîne gelée est inchangée (l. 702, 1251-1253, 1290-1292).
- Drapeau allumé, le contenu transmis n'est retiré qu'en cas de violation.
- Aucune écriture : seules les décisions de session `oubli_session` existantes (l. 1305) sont produites.
- E-2 cesse de bloquer `memoire` dans l'Alpha.

### R6. Risques de régression et contresignature
- **RR-1** : faux positif de la garde, qui retirerait le carnet à tort. Parade : contrôles limités aux faits disponibles (§3.1), cas de test nominaux sur des fixtures synthétiques, et taux de retrait rapporté.
- **RR-2** : un nœud gelé en aval lit `memoire_tour`. Parade : en cas de retrait, la forme de `memoire_tour` doit rester celle que produit la v0.3.2 pour `statut: 'refus'` ; un test l'exécute à travers « Requête OpenAI (rédaction) » et « Mémoire (delta et mesures) » gelés.
- **RR-3** : rupture de la reproduction, parce que le script vérifie `V04_28-11`, `daf83f8b…` et 97 tests (`outils/reproduire_conducteur_v04.ps1` l. 84, 90, 532-536 [V]). Parade : nouveau dossier, script inchangé ; tout nouveau script ou toute option nouvelle passe par SECURITY (D-069).
- **Contresignature** : JEV n'est plus sollicité (D-062). Proposition : QUALYS qualifie, Kris gèle (**P-5**).

---

## 3. Le code doit-il changer ? **Oui pour E-2, non pour E-1.** Contrat de développement ENG-02 (DEVOS)

**Option recommandée : B**, drapeau `controle_contexte` et garde. **Option A**, sans code : AV-1 reconnaît la chaîne gelée comme point de contrôle et seul un test de topologie est ajouté. A rend V-1 vérifiable hors ligne seulement, sans `traces.controle` ni contrôle par tour. Choix : **P-3**.

### 3.1 Modifications dans `src/` (dossier neuf `engine/conducteur/V04_1/`, copie de `V04_28-11`, sur une branche)
| Fichier | Fonction | Comportement attendu |
|---|---|---|
| `src/drapeaux.js` | `DRAPEAUX` | ajouter `controle_contexte` (non réservé au banc) ; `VERSION_DRAPEAUX` → `nils.v04.drapeaux@2` |
| `src/controle_contexte.js` | nouvelle `controlerCarnetServi(e)`, pure | **Entrée** : `{ decision_active, contrat, statut, transmis, refs:{ref→id}, n_lignes, n_engagements, exclus:[id] }`. **Contrôles** : C1, si `transmis`, alors `decision_active === true`, `contrat === 'carnet_lire_v1'` et `statut ∈ {ok, vide}` ; C2, aucune valeur de `refs` dans `exclus` (oubli de session) ; C3, nombre de `refs` = `n_lignes + n_engagements`. **Sortie** : `{ version, conforme, violations:[codes], blocs:[{type, source, generation:null, vide, motif}] }` pour `session`, `carnet`, `rappel` et `trajectoire`, plus `coupure_oubli:{active:false, motif:'frontieres_non_fournies_e1'}`. **Aucun texte du carnet.** `VERSION_CONTROLE` → `@2` |
| `src/noeuds/n_preparer_redaction.js` | corps du nœud | Si `!D.v2` ou si les deux drapeaux sont éteints : `return items`, sans changement. Si `controle_contexte` est allumé : construire l'entrée de la garde à partir de `items[0].json.memoire_tour`, de `$('Lecture mémoire (décision)').memoire_actif`, de `$('Appels (initial)').memoire.cc2` et des `session.decisions` `oubli:*` de `$('Comprendre et sélectionner')`. Conforme : json inchangé, plus `v04_controle`. Non conforme : restaurer `requete_anthropic` et `radar_txt` depuis `$('Préparer la rédaction (base)')`, mettre `memoire_tour = { ...mt, transmis:false, refs:{}, statut:'refus', motif:'controle_contexte' }`, puis `v04_controle` avec `action:'carnet_retire'`. Ensuite, si `propositions_memoire` est allumé, l'extension actuelle s'applique |
| `src/noeuds/n_validation.js` | construction de `v04` | ajouter `controle: $('Préparer la rédaction').first().json.v04_controle ?? null` ; version → `nils.conducteur@0.4.1-cand` ; si `action:'carnet_retire'`, ajouter le motif `v04:controle_contexte:carnet_retire` au journal |
| `src/noeuds/n_aiguillage.js` | sortie terminale | version → `@0.4.1-cand` |
| `build/assembler_candidat.js` | `MODULES`, `NOEUDS`, nom | ajouter `./controle_contexte.js` au nœud « Préparer la rédaction » ; nom « NILS — Conducteur v0.4.1-cand (RECETTE, inactif) » ; fichier `workflow_conducteur_v0_4_1_cand.json` |
| `MANIFESTE_SHA256_v0_4_1_cand.txt`, `LISEZMOI` | — | régénérés ; le LISEZMOI renvoie à AV-1 |

**Hors périmètre** : B-2 et B-3 (index, récupération complémentaire), frontières (T, r) et génération (E2, P9), `rappel` et `trajectoire`, O-1 à O-7, l'import n8n, tout appel payant, toute modification d'un nœud gelé ou de l'export gelé.

**[I] à lever par DEVOS, sans rien deviner** :
- que l'entrée du nœud « (carnet) » soit exactement la sortie de « Préparer la rédaction (base) », aux clés modifiées près ;
- la forme exacte de `memoire_tour` en refus v0.3.2.

En cas de divergence, DEVOS s'arrête et le signale à ATHÉNA par ZEUS.

### 3.2 Tests à ajouter, hors ligne, sur fixtures synthétiques
1. `controle_contexte` éteint, pour toutes les combinaisons des autres drapeaux : sortie de « Préparer la rédaction » identique à celle du candidat actuel.
2. Allumé, carnet conforme (fiche et compte, lignes et engagements) : `requete_anthropic` **identique octet pour octet** à la sortie gelée « (carnet) » ; `conforme: true`.
3. Allumé, une référence servie appartient à `exclus` : carnet retiré, violation `C2`, aucun texte du carnet dans les traces.
4. Allumé, `transmis` alors que `memoire_actif` est faux, ou contrat ≠ `carnet_lire_v1` : violation `C1`, retrait.
5. Allumé, mémoire non demandée, refusée ou indisponible : aucun retrait, bloc `carnet` vide avec motif, `conforme: true`.
6. Retrait : les nœuds gelés « Requête OpenAI (rédaction) » et « Mémoire (delta et mesures) », exécutés sur la sortie, n'échouent pas ; leur résultat est celui d'une lecture « refus ».
7. **Topologie (V-1 i)** : dans le candidat, `memoire.lire` n'apparaît que dans « Appels (initial) », et tout chemin vers « Requête OpenAI (rédaction) » et « (reprise) » passe par « (carnet) » puis par « Préparer la rédaction ».
8. `traces.v04.controle` présente si le drapeau est allumé, absente s'il est éteint ; drapeau non booléen → `appel_invalide`.
9. Réversibilité : allumer puis éteindre `controle_contexte` rend la sortie précédente.

### 3.3 Critères d'acceptation (hors ligne, Node de référence `780f44f2…`)
- **CA-1** : les 97 tests historiques passent dans `V04_1`. Le seul diff admis sur `run_tests_hors_ligne.js` porte sur les libellés de version (`0.4.0` → `0.4.1`), plus l'ajout des nouveaux tests. Le diff est fourni.
- **CA-2** : les tests du §3.2 passent tous ; total = 97 + n, 0 échec, 0 ignoré.
- **CA-3** : les 45 nœuds gelés sont identiques et l'export gelé `792622d8…` est inchangé (tests existants). Les 5 nœuds ajoutés gardent les mêmes noms et la même topologie.
- **CA-4** : l'assemblage est reproductible. Deux assemblages donnent la même empreinte v0.4.1, consignée dans le manifeste.
- **CA-5** : `V04_28-11` n'est pas modifié ; un rejeu du script en vigueur `f0779272…` donne toujours 97/97 et `daf83f8b…`.
- **CA-6** : critère EX-3 v2 à 0 hors exception sur le nouveau code. Aucun module ne lit le réseau, `$env`, `$now` ou une base (test l. 70 étendu).
- **CA-7** : aucun texte du carnet dans `v04_controle` ni dans `traces` (test de recherche sur la fixture).

**Effet sur l'empreinte** : nouveau candidat `workflow_conducteur_v0_4_1_cand.json`, avec une empreinte nouvelle (inconnue à ce jour). Il faudra une variante du script de reproduction, ou un paramètre, ce qui demande un avis de SECURITY sur le diff (D-069).

---

## 4. Repli si E-2 n'est pas résolu (D-049 A5)
Cas visés : Kris refuse la partie E-2 d'AV-1, ou ENG-02 échoue sur CA-1 à CA-7.
- **Conducteur de l'Alpha** : v0.4 (E-1 seul, `daf83f8b…`), appelé avec **`memoire_e1 = false`**. La lecture est alors inactive par le code (l. 1292, motif `non_demandee`), aucun carnet n'est servi, et la ligne V-1 l. 233 est tenue trivialement.
- **`memoire`** : elle reste « intégrée » au sens de D-049 A4, démontrable sur le conducteur gelé v0.3.2-mem (référence V-0), **hors du périmètre de qualification v0.4**. Son jalon passe à v0.4.x après avenant, ou à B1.
- **Effet** : l'Alpha perd la lecture du carnet dans la conversation v0.4 (EX-1B A-1). C'est la régression que D-046 voulait éviter, assumée et tracée.
- Aucun double conducteur dans le même parcours d'Alpha : un seul conducteur répond par session.

---

## 5. Points à trancher par Kris (gel)
- **P-1** : adopter E-1 tel que dans R1 et R2 : enveloppe `v04`, premier niveau `v = 1`, V-0 « à `traces.v04` près ». *Recommandé : oui.*
- **P-2** : régulariser `aiguillage_seul` (banc seul) dans la liste fermée, alors qu'il est hors E-1 et E-2 au sens strict. *Recommandé : oui.* Sinon, le code contredit la liste.
- **P-3** : pour E-2, **B** (drapeau `controle_contexte` et garde, candidat v0.4.1, ENG-02) ou **A** (avenant seul, sans code). *Recommandé : B.*
- **P-4** : avec B, faut-il allumer `controle_contexte` par défaut pour les appels de l'Alpha en recette ? *Recommandé : oui*, puisque la requête est identique si la garde est conforme.
- **P-5** : la contresignature de JEV est remplacée par une qualification QUALYS (D-062). *Recommandé : oui.*
- **P-6** : en cas d'échec, repli du §4 (`memoire_e1 = false` dans l'Alpha v0.4). *À confirmer.*
