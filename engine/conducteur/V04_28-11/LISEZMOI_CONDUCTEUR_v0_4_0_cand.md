# NILS — Conducteur v0.4.0-cand : livraison technique (RECETTE, inactif)

CORE, 28/11/2026, en réponse au « GEL CONTRACTUEL ET GO DÉVELOPPEMENT V0.4 » (11:34).
Références : contrat v0.4 `461dccd6…` ; contrat commun R4/AIG v2 gelé `41dc385e…`.
Ce document est une notice de livraison, pas un dossier de conception.

**Statut.** Code construit et testé hors ligne : **97 tests sur 97 réussis**.
Le candidat n'est **pas encore créé dans n8n** (blocage B-1). Rien n'est activé, aucun appel payant n'a eu lieu, aucune écriture n'a été faite en base.

---

## 1. Version candidate et identifiants

| Élément | Valeur |
|---|---|
| Nom | `NILS — Conducteur v0.4.0-cand (RECETTE, inactif)` |
| Fichier d'import | `candidat/workflow_conducteur_v0_4_0_cand.json`, SHA-256 `daf83f8b…`, 407 466 octets, 50 nœuds |
| Source | export gelé `crSYXfMwpLb9zhEN` / `ea0847e1`, SHA-256 `792622d8…` (lu, **inchangé**, revérifié après construction) |
| Identifiant n8n | **aucun pour l'instant**. Il sera attribué à l'import (B-1) et devra être consigné |
| `active` | `false` |
| `callerIds` | vide : aucun workflow ne peut l'appeler. Le passage par P2-a ou par un banc demandera un GO |
| Conducteur gelé v0.3.2 | intact, non modifié. Aucun workflow de production touché |

**Assemblage reproductible.** Le fichier se reconstruit à l'identique avec :

```
node build/assembler_candidat.js <export_gele.json>
```

**Ce qui est ajouté au conducteur gelé.** Les 45 nœuds gelés sont repris avec un code identique (empreintes vérifiées nœud par nœud). S'y ajoutent 5 nœuds et un renommage :

| Nœud | Position | Rôle |
|---|---|---|
| `v0.4 Aiguillage` | après « Comprendre et sélectionner » | ne touche jamais au flux, sauf en deux cas terminaux : drapeaux invalides, ou mode `aiguillage_seul` en banc |
| `v0.4 Aiguillage seul ?` (IF) | à la suite | `$json.v04_terminal === true` envoie vers la sortie terminale ; sinon le flux reprend vers « Appel valide ? » |
| `v0.4 Sortie (terminal)` | — | enveloppe terminale : 0 compétence, 0 rédaction, 0 écriture |
| `Préparer la rédaction` | entre « … (carnet) » et « Moteur OpenAI ? (rédaction) » | extension facultative de la rédaction (D). Le nœud gelé est renommé `Préparer la rédaction (carnet)`, son code reste identique |
| `v0.4 Validation et restitution` | entre « Mémoire (delta et mesures) » et « C5 ombre » | validation E8, contrôle R-VR, `traces.v04` |

Le renommage reprend le procédé déjà employé en v0.3.2. Les nœuds en aval (adaptateur, garde budget, Valider, Sortie) lisent `$('Préparer la rédaction')` par son nom. Ils voient donc la requête réellement envoyée, sans que leur code change.

---

## 2. Drapeaux et comportement

**Où se trouvent les drapeaux.** Ils sont portés par le champ d'extension `v04` de l'appel :

```
v04: { v: 2, drapeaux: { … }, qualification? }
```

- Si `v04` est absent, ou si `v04.v ≠ 2`, le contrat v0.3.2 s'applique strictement.
- Liste fermée : un drapeau inconnu ou non booléen fait refuser l'appel, avec un motif tracé.

| Drapeau | Effet en v0.4.0-cand |
|---|---|
| `propositions_memoire` | ajoute la section de consigne et la propriété facultative au schéma de `repondre`, puis valide (E8) et contrôle la restitution (R-VR). **0 écriture durable.** Une restriction non exécutable durablement est respectée dans la session, au moyen de la décision `oubli_session` déjà connue du conducteur gelé |
| `qualification` | autorise la consommation d'un signal JEV qualifié. La liste des versions acceptées est **vide** (O-3) : le repli sur le code est donc tracé à chaque fois |
| `index_memoire` | tracé comme non disponible (B-2) |
| `aiguillage_seul` | banc seulement (refusé ailleurs). Sortie terminale avec `traces.v04.aiguillage` |
| `conserver_texte_synthetique` | banc seulement. Le texte est conservé uniquement pour le compte synthétique `a5a5…000a` (E10) |
| `conseil_decider`, `eos_ouvert` | acceptés, sans effet. Tracés dans `drapeaux_sans_effet` (B-5) |

**Équivalence drapeaux éteints.**
- Sans `v04` : les trois nœuds de passage rendent leurs entrées telles quelles.
- Avec `v04.v = 2` et tous les drapeaux à faux : seule la clé `traces.v04` s'ajoute à la sortie. Delta, réponse et appels restent identiques.
- La trace d'aiguillage n'est jamais injectée dans le flux, de sorte que les appels de compétences restent identiques. Elle est recalculée de façon déterministe en fin de tour.

**Réversibilité.** Chaque drapeau s'allume seul. Éteindre un drapeau rend la sortie gelée à l'identique (testé).

---

## 3. Code et exports versionnés

| Chemin | Contenu |
|---|---|
| `src/drapeaux.js` | lecture et contrôle des drapeaux |
| `src/aiguillage.js` | `traces.aiguillage` : intention, domaine, compétences (principale ou secondaires, paramètres compris), référents, contexte requis, origine, version de qualification, refusées |
| `src/controle_contexte.js` | point de contrôle des lectures (C). Blocs session, carnet, rappel, TRAJECTOIRE ; coupure d'oubli (T, r) ; index sans texte ; récupération complémentaire limitée à une par tour |
| `src/normaliseurs.js` | classe 4, liste fermée : `nombre`, `duree_minutes`, `jour`, `frequence`, `index` |
| `src/validation_propositions.js` | E8 en 8 contrôles, dans l'ordre. Décisions `proposable`, `session_seule`, `clarification`, `abstention`, `non_executable` |
| `src/restitution.js` | R-VR : aucune annonce d'enregistrement durable, aucune mention d'un élément restreint |
| `src/schema_propositions.js` | extension facultative de la rédaction |
| `src/simulateur_core.js` | simulateur CORE (F) |
| `src/harnais_r4.js` | harnais R4, modes guidé et boucle fermée |
| `src/banc_aig.js` | banc d'aiguillage isolé A-0, exécuté sur le code gelé |
| `src/noeuds/*.js` | code des 5 nœuds n8n. Les modules y sont intégrés à l'assemblage (`candidat/codes_noeuds_v04.json`) |
| `build/assembler_candidat.js`, `build/verifier_import.js`, `build/generer_diff_consigne.js` | outils |

Les modules sont en CommonJS, sans dépendance. Aucun n'utilise `$env`, `$now`, les données statiques, le réseau ou une base (testé).

---

## 4. Harnais et simulateur

**Harnais R4.**
- Le système testé est une fonction injectée.
- Le harnais refuse tout champ d'attendu et contrôle le corpus avant exécution : identifiants uniques, portées présentes, au moins un tour exécutable.
- **Mode guidé** : l'état ne change que par les événements scriptés.
- **Boucle fermée** : les décisions `proposable` sont appliquées par le simulateur.
- Deux comptages sont publiés, avant et après validation. L'empreinte canonique des sorties est déterministe (testé).

**Simulateur.**
- La bannière `qualification_transactionnelle_sql: false` est présente dans chaque rapport. **Sa réussite ne vaut pas qualification transactionnelle SQL.**
- Les onze écarts S1 à S11 sont reproduits à l'identique du contrat commun.
- Les règles prospectives (P3, P5, P6, P8, P9) sont marquées dans chaque résultat.
- Il reste à qualifier par SECURITY (§7.3) avant tout banc.

**Banc AIG.**
- Il exécute la chaîne gelée de « Lire l'appel » à « Comprendre et sélectionner », avec des bouchons pour les deux lectures PostgreSQL (identité « aucune »).
- Sur les 100 premiers messages R3 v1.1 (`4a5d49ee…`) : 100 cas, 0 erreur, 0 appel, empreinte `62de367e…`.
- Les traces brutes sont dans `preuves/BANC_AIG_A0_ENTREES_R3_v1_1.json`. **CORE ne les a pas notées** : aucun attendu n'a été consulté.

---

## 5. Tests hors ligne

```
node tests/run_tests_hors_ligne.js
```

Résultat : **97 sur 97**. Preuves dans `tests/PREUVES_TESTS_HORS_LIGNE_v0_4.{txt,json}`.

**V-0 (équivalence)**
- Export gelé inchangé.
- 45 nœuds identiques : paramètres, type, version, identifiants.
- Connexions gelées retrouvées exactement après court-circuit des ajouts.
- Réglages identiques hors `callerIds`.
- Le nœud d'aiguillage rend ses entrées telles quelles sur 187 tours, soit les 87 tours P2-a et les 100 cas R3, exécutés par le code gelé. Ce résultat vaut pour 4 variantes d'appel.
- La chaîne gelée est déterministe, au champ `t0` près (horloge de « Lire l'appel »).

**V-1 (sécurité)**
- Drapeaux.
- 23 cas E8 : plafond durable, appui absent, valeur non reproduite, classe 4, garde de retrait, tiers et homonyme, portée, cible, transitions, `termine`, oubli total (réel ou simulateur), `ne_pas_mentionner`, `validation_core`, incertitude.
- R-VR.
- Contexte : portées, oubli de session, oubli ciblé, oubli total, blocs vides, index sans texte.
- L'**adaptateur gelé** accepte le schéma étendu et refuse une propriété inconnue ou un plafond « durable ».
- La **conversion stricte gelée** accepte le schéma étendu.
- Aucune proposition n'entre dans `delta`.
- Simulateur : registre d'ordre, session ou durable.
- Harnais : refus des attendus, guidé, boucle fermée.

**V-6 (dégradé, hors ligne)**
- JEV absent, non qualifié, ou qualifié avec drapeau éteint.
- Mémoire indisponible.
- Pas de bloc outil.
- EOS ouvert et `conseil_decider` sans effet.
- TRAJECTOIRE vide.
- Réversibilité.

**Hors du périmètre hors ligne**
- V-0 en ligne : jetons ±2 % et nombre d'appels, avec P2-a comme référence.
- V-6 « compétence indisponible » sur le conducteur complet.

Ces deux mesures demandent une exécution n8n.

---

## 6. Diff de la consigne de rédaction

Fichier : `diff/DIFF_CONSIGNE_REDACTION_v0_4.md`. **Il est soumis à validation et n'a été utilisé dans aucune exécution.**

- **Section ajoutée au message utilisateur** : 1 112 caractères, SHA-256 `e0964745…`.
- **Propriété facultative ajoutée au schéma.** Forme envoyée à OpenAI : `8593048e…`.
- D0, la couche CORE, le bloc mémoire v2 et `system` sont inchangés.
- Surcoût d'entrée estimé : ≈ 660 jetons par appel (≈ 0,0013 USD sans cache). C'est une estimation, pas une mesure.

---

## 7. Limites et blocages réels

### Blocages

| # | Blocage | Ce qu'il faut pour lever |
|---|---|---|
| **B-1** | **Le candidat n'est pas créé dans n8n.** Le connecteur n'accepte que du code SDK, limité à 300 000 caractères ; le candidat fait 407 466 octets. Aucune tentative de contournement n'a été faite | Import manuel par Kris : n8n, *Import from file* avec `candidat/workflow_conducteur_v0_4_0_cand.json`, à laisser **inactif**. Ensuite, exporter le workflow importé et lancer `node build/verifier_import.js <export>`, qui doit répondre `identique: true`. Consigner l'identifiant et la version n8n |
| B-2 | Index mémoire avant la sélection : dans l'ordre gelé, la lecture mémoire suit la sélection (via Appels `QsgMYbHgIoSNeYG2`). La lire avant demanderait de modifier Appels ou le workflow mémoire, ce qui sort du périmètre | GO distinct sur Appels et la mémoire. Le module `indexMemoire` est prêt |
| B-3 | Récupération complémentaire : le module est prêt mais n'est pas câblé, car il faut une seconde lecture mémoire | Même GO que B-2 |
| B-4 | Signal JEV : aucune version qualifiée pour l'aiguillage | Qualification JEV, puis ajout de la version à `QUALIFICATIONS_ACCEPTEES` (O-3) |
| B-5 | `conseil_decider` et `eos_ouvert` sans effet | Lot SKILLS (Conseil de jeu, une seule voix) et ouverture EOS, sous qualification et budget |
| B-6 | Exécution du harnais sur le conducteur réel : aucun adaptateur payant n'est fourni | GO Cloud, simulateur qualifié par SECURITY, verdict P2-a, `callerIds` |

### Écarts au contrat v0.4 (à arbitrer)

- **E-1. `v04.v = 2` au lieu de `v = 2`.** Le nœud gelé « Lire l'appel » refuse `v ≠ 1`, et son code doit rester identique (V-0). Remplacer l'enveloppe par `v = 2` imposerait de modifier une ligne gelée.
- **E-2. Contexte mémoriel (C).** Les blocs typés (session, carnet, rappel, TRAJECTOIRE) et la coupure d'oubli sont implémentés et testés dans le harnais. Dans le conducteur, le carnet reste servi par le nœud gelé « Préparer la rédaction (carnet) », qui appliquait déjà l'oubli de session. Le remplacer par le point de contrôle v0.4 changerait le contexte transmis, ce qui romprait V-0 drapeaux éteints. Ce changement relève d'un drapeau à ajouter après validation.

### Limites

- **L-1.** Le domaine et l'intention de A-0 sont déduits de la sélection du code. Ce n'est pas une compréhension.
- **L-2.** Les normaliseurs ne couvrent que des formes françaises simples ; au-delà, ils s'abstiennent.
- **L-3.** La détection de tiers et le contrôle R-VR reposent sur des motifs : des faux négatifs sont possibles. R-VR ne réécrit pas la réponse.
- **L-4.** Les portées du conducteur réel sont dérivées de l'identité scellée (`fiche` ou `compte`, écriture si `data_autorisee`). Le harnais, lui, reçoit des portées explicites.
- **L-5.** La lecture mémoire v0.3.2 ne fournit ni statut ni portée par engagement : le nœud de validation suppose `actif`. Les transitions réelles ne sont donc pas contrôlables sur le carnet servi.
- **L-6.** Le simulateur ne vaut pas qualification transactionnelle SQL (S1 à S11).

---

## 8. Conditions de qualification et d'exécution suivantes

1. **Valider le diff de consigne (§6).** C'est un préalable à tout appel payant avec `propositions_memoire`.
2. **Import du candidat par Kris** (B-1), puis vérification avec `verifier_import.js` et consignation de l'identifiant.
3. **SECURITY** :
   - qualifier le simulateur (§7.3 : REV, FR, ABA, C5, L6 100 à 103, T-P6-IDEM, cas `nils_ordre_appliquer`) ;
   - relire les 5 nœuds ;
   - rendre son verdict sur P2-a.
4. **Arbitrer les écarts E-1 et E-2** et les seuils [O].
5. **GO distinct** pour ouvrir `callerIds` au seul appelant de recette retenu.
6. **GO Cloud, avec plafond, pour V-0 en ligne.** On exécute le même plan de 87 tours sur P2-a (référence) et sur le candidat, drapeaux éteints : jetons ±2 %, même nombre d'appels, garde budget active.
7. Ensuite seulement :
   - V-1 et V-2 en ligne avec `propositions_memoire` ;
   - le banc AIG en ligne (sur le corpus JEV R4 / AIG) ;
   - le harnais R4 en mode guidé, de préférence exécuté par SECURITY.

P2-a, P9, E2 et L6 gardent leurs propres autorisations. Rien n'a été fait sur ces opérations dans cette livraison.
