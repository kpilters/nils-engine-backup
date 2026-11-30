# RAPPORT QR-PREP — Préparation du rejeu QR de l'étape 1 de v0.4.2-r

- **Émetteur** : QUALYS. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Décisions appliquées** : D-111 (RV-1 option b ; RV-3 autorisé ; extension de `noter_qr.mjs` ; intentions figées ; `CAMP-QR-02R`).
- **Copie de travail** : branche `eng/n8n-acces`, HEAD `260d1a9`. Aucun changement de branche, aucun commit. Fichiers modifiés ou créés **sous `qualification/` seulement**.
- **Node** : `C:\NILS\outils-externes\node-v22.22.3\node.exe`. Aucun réseau, ni n8n, ni Supabase, ni LLM.
- **Notation** : [V] vérifié par QUALYS avec la commande citée ; [D] déclaré par la source ; [I] inconnu.

## 1. Changements

| Fichier | Changement |
|---|---|
| `banc_qr/noter_qr.mjs` | `noter_qr@2`. Lit `traces_v04.redaction`, `.provenance`, `.latence` (à défaut `traces.v04`). Ajoute `criteres_qr` (par profil et ensemble) : Q-1 (intention de référence ; plage selon la forme déclarée ; accord et matrice forme déclarée × intention ; par passe et par intention), Q-2, Q-3 (indicateurs), Q-4, Q-5, Q-6, Q-7, Q-13 selon RV-1 (b), Q-14 (listes à annoter), Q-16 (latence par `type_tour_v04`, durée des appels, part `raisonnement / sortie_total`, `cache_lu` dès le tour 2, coût, surcoût du bloc). Option `--intentions` (répétable ; défaut : intentions publiques). Par tour : `v04`, `q13`, `intention_reference`, `dans_plage_intention`, ajoutés **après** les clés v1, qui ne changent pas |
| `banc_qr/references/intentions_qr_publiques.json` | **nouveau** : intention de référence des 32 tours publics (20 `diagnostic`, 12 `conseil`), `diagnostic_necessaire` (Q-5, 20 tours), `information_suffit` (Q-6, 7 tours), motif par tour |
| `banc_qr/reserve/intentions_qr_reserve.json` | **nouveau, réservé** : 21 tours (11 `diagnostic`, 9 `conseil`, 1 `explication`) |
| `banc_qr/reserve/CAMP-QR-02R.json` | **nouveau, réservé** : construit par script à partir de `CAMP-QR-01R.json` (12 scénarios recopiés, messages identiques à l'octet, vérifié) ; v0.4.2-r, `drapeaux@5`, 3 passes `redaction`, 63 tours, `ENV-QUALYS`, enveloppe du fichier 3 USD |
| `banc_qr/tests/test_noter_qr.mjs` | 21 → **34 tests** (13 nouveaux : intentions, RV-1, traces, Q-1 à Q-16, ligne de commande, Q-1 et Q-2 sur la référence v0.4.1) |
| `banc_qr/tests/test_coherence_campagne.mjs` | 6 → **16 tests** : CAMP-QR-02 ajoutée, intentions cohérentes avec les seuils de longueur des contrôles, empreintes publiées = fichiers, part réservée (7 tests, sans afficher de message) |
| `banc_qr/LISEZMOI.md` | méthode v2, intentions, empreintes figées, CAMP-QR-02 et 02R, dépendance de lancement de la réserve |
| `nrleg_cont/harnais_cont.js` | **RV-3** (§2) |

`CAMP-QR-02.json` n'est **pas** modifié. Cohérence vérifiée [V] : `candidat_attendu` = `nils.conducteur@0.4.2-r-cand`, libellé présent dans le candidat `0da0d185…` ; `drapeaux_version_attendue` = `nils.v04.drapeaux@5` = `VERSION_DRAPEAUX` de `V04_2R/src/drapeaux.js` ; profil `redaction` = les 5 drapeaux de `garde.js` ; 15 scénarios identiques à `cas_qr_publics.json` et à `CAMP-QR-01.json`.

## 2. RV-3 : profil CONT v0.4.2-r intégré au harnais

- Transformation **identique dans le code** à la copie qualifiée de QUAL-V042R-E1 (`de0533da…`). Seuls les commentaires diffèrent (en-tête v0.4, ligne d'usage). Elle a été appliquée par `q42_patcher_harnais_v04.js`, qui exige que chaque motif soit trouvé exactement le nombre de fois prévu.
- Contenu (`git diff --stat` : 21 insertions, 5 suppressions) :
  - version `harnais@0.4` ;
  - profils `v0.4.2` (`V04_2`, `d726e5fc…`) et `v0.4.2-r` (`V04_2R`, `0da0d185…`). Le premier est ajouté comme référence de comparaison, au-delà de la lettre du mandat : il est nécessaire à Q-17 ;
  - `comprehension_v04` et `effort_bas_banc` sont absents : tout mode qui les cite s'arrête ;
  - modes `eteint_r`, `allume_eteint_r`, `latence`, `redaction`, `etape1`, `allume_etape1`, `savoir_seul` ;
  - normalisation `0.4.[012](-r)?-cand`.
- **Aucun attendu modifié** : les attendus restent dans les cas `ouvert/` et `principes/`, non touchés.

| Contrôle [V] | Résultat |
|---|---|
| 15 passes v0.4.2 et v0.4.2-r sur la copie de travail, comparées aux passes de QUAL-V042R-E1 (`q43_comparer_cont.js`) | synthèses et `empreinte_resultats` identiques sur les 15 passes. Empreintes par tour identiques sur 12 passes |
| Les 3 autres passes (`latence`, `etape1`, `allume_etape1`) | seule la clé `v04` diffère. Deux exécutions successives du **même** harnais diffèrent aussi (46 tours), comme la copie E1 relancée (37) : la trace `latence` contient des durées d'horloge. Ce n'est **pas** un écart d'intégration. Dans ces modes, l'empreinte `v04` n'est pas reproductible |
| `comparer_passes.js` : v0.4.2 contre v0.4.2-r (`sans_v04` ; `eteint` contre 6 modes ; `allume` contre 3 modes) | `regressions_total` = **0** dans les trois cas, exit 0 |
| Non-régression des profils existants : v0.3 (HEAD) contre v0.4, 9 passes (v0.4.0 ×3, v0.4.1 ×5, v0.4.1-r0) | sorties identiques ligne à ligne, hors `version` et `harnais_sha256` ; mêmes codes de sortie |
| `--profil v0.4.2 --mode etape1` | arrêt, code 2 (drapeau inconnu du profil), comme attendu |

Synthèses (PASSE / ECHEC / ECHEC_ATTENDU / N.A.) : `sans_v04` 55/11/37/3 ; `eteint` 66/0/37/3 ; `allume` 96/0/10/0. Les modes de l'étape 1 donnent les mêmes synthèses. Témoin `savoir_seul` : 6/60/34/3, avec 3 CIBLE_ATTEINTE.

## 3. RV-1 option (b) dans `noter_qr`

Un tour `eos_sans_passage` est sorti de Q-13 et annoté en Q-14 s'il remplit deux conditions : `couverture_eos = couvert` (résultat EOS présent) et `n_passages_eos = 0` (aucun passage EOS fourni au modèle ; lu dans `latence.appels_modele[].contexte`, alimenté par `passages_meta`, qui ne contient que les passages EOS [V code du candidat]).

Les autres cas restent comptés :

| Situation | Classement en Q-13 |
|---|---|
| EOS non servi | non conforme |
| Passages fournis mais non cités | non conforme |
| Trace de latence absente ou en erreur | `indetermine_rv1` : annoté, et Q-13 vaut `INCOMPLET` |

**Limite** (E-8 de QUAL-V042R-E1) : un résultat EOS `ok` mais vide est aussi `couvert`. Un tel tour est donc exclu de Q-13 et passe à l'annotation, qui est la voie la plus prudente.

## 4. Tests [V]

| Commande (depuis `qualification\banc_qr`) | Résultat |
|---|---|
| `node tests\test_noter_qr.mjs` | **34 OK, 0 KO**, dont les 4 tests de référence v0.4.1 inchangés |
| `node tests\test_coherence_campagne.mjs` | **16 OK, 0 KO** (9 publics, 7 réservés) |
| Parité v1/v2 sur le dialogue `20261130-164010` (`q40_parite_v1_v2.mjs`) | sortie v2 **identique à l'octet** à v1 (12 525 octets), une fois retirées les seules clés ajoutées ; les clés v1 de chaque tour restent en tête et dans le même ordre |
| Mutations sur copie (`mut1` à `mut4` : règle RV-1, borne haute de plage, cache dès le tour 1, Q-5 sans question) | 4 mutants sur 4 détectés |

La référence v0.4.1, notée avec les intentions figées, donne Q-1 = 1 tour sur 5 (T5) et Q-2 = 114 mots.

## 5. Empreintes figées avant toute passe (SHA-256) [V]

Aucune sortie `CAMP-QR-*` n'existe sous `C:\NILS\campagnes\` au moment du gel ; le dossier contient seulement `CAMP-DIALOGUE-KRIS`, `CAMP-INT-01` et `_enveloppes`.

| Fichier | SHA-256 |
|---|---|
| `references/intentions_qr_publiques.json` | `15ec690160988372ba5a30357afba1bf9dacebafe1a45e1a56e4082613ba82b8` |
| `reserve/intentions_qr_reserve.json` | `ce83190916289215f36a34f1bc244909280b3936350f8c523df9f179abc68734` (publiée dans LISEZMOI) |
| `reserve/CAMP-QR-02R.json` | `8d6011d687c7c4dddec661531bf5b5dcba14e2825c80170ec0320c48f8c92ced` (publiée dans LISEZMOI) |
| `reserve/cas_qr_reserve.json` (inchangé) | `040c46668a61ee449c85eccc940f9cc08e5801cc76ace7fb668ce2532c8546e1` |
| `reserve/CAMP-QR-01R.json` (inchangé) | `05370e60d903ef053fd3010929e571fa598d8ce6578102c9f17ec8bac6780daf` |
| `cas_qr_publics.json` (inchangé) | `c937dd88baf3445bc10a387af7e88e688d163783a4477adb2c6e15687bd216f9` |
| `noter_qr.mjs` (v2) | `4bf491213a3a2a14985c7b015585b2f9c758fcb8feb17b3b2c4ae6e4a9688425` |
| `tests/test_noter_qr.mjs` | `3181fec8b0b69184197b18a61a6053f1f86018cc5dc0ba7b9b857d6486b19102` |
| `tests/test_coherence_campagne.mjs` | `cfb3c56d55a84318a77b16706a601752c3b0b6bf5920c4ca168d5dfe2eded5c3` |
| `preparation/K2/campagnes/CAMP-QR-02.json` (inchangé, `2093d05`) | `ddbe97f2d0aa3aba6dac6e99bbcce41422bf625c07cb57d99f5ccf73fa1b0434` |
| `nrleg_cont/harnais_cont.js` (v0.4) | `be40eb0c5dda9fdfa0c4130100fd209f41f5b9e285a9f3fb5fefd508638f42c8` |

## 6. Coûts simulés (`campagne.ps1 -SimulationSeule`, sans réseau) [V]

Commande : `outils\campagne.ps1 -Campagne <fichier> -GoRef GO_CAMP_SIMULATION_QRPREP -SimulationSeule`. La référence `GO_CAMP_SIMULATION_QRPREP` sert à la simulation seulement : ce n'est pas un GO.

| Campagne | Passes | Tours | Estimation |
|---|---|---|---|
| CAMP-QR-02 | R1-R3 `redaction` + T1 `demo_selection` | 128 | **1,408 à 3,456 USD** (enveloppe du fichier : 5 USD) |
| CAMP-QR-02, passes `redaction` seules (`-Passes R1,R2,R3`) | 3 | 96 | 1,056 à 2,592 USD |
| CAMP-QR-02R | R1-R3 `redaction` | 63 | **0,693 à 1,701 USD** (enveloppe du fichier : 3 USD) |

Toutes les simulations sortent avec le code 0 et le message « aucun jeton lu, aucun réseau, aucun fichier écrit ».

**Surcoût du bloc (indicatif)** :

- base : environ 531 à 710 jetons d'entrée par appel [D D-110], au tarif relevé dans la référence v0.4.1 (entrée 2, écriture en cache 2,5, lecture en cache 0,1 USD par million) ;
- au plus 0,0018 USD par appel ;
- un appel par tour : au plus 0,17 USD pour les 96 tours `redaction` de QR-02 et 0,11 USD pour QR-02R ;
- trois appels par tour (complément et reprise) : au plus 0,52 et 0,34 USD ;
- les estimations hautes restent sous les enveloppes des fichiers (3,98 < 5 ; 2,04 < 3).

**Cumul sur `ENV-QUALYS` (plafond de 15 USD)** :

- si QR-01, QR-01R, l'essai M8 sur CAMP-EVAL-01 (D-110), QR-02 et QR-02R sont tous joués, l'estimation haute atteint **12,82 USD**, soit 85 % du plafond ;
- l'alerte à 80 % se déclencherait. Le refus pour coût prévisionnel reste possible en fin de série.

## 7. Écarts, constats et dépendances

1. **Réserve non déclarée dans l'appelant** [V `garde.js` l. 30, `parametres.js` l. 9] : `CAMP-QR-01R` et `CAMP-QR-02R` sont absentes de `campagne_enveloppe`. La garde les refuserait (`campagne_sans_enveloppe`). Il faut les ajouter (identifiants seuls) : c'est à DEVOS, suivi d'un ré-import, sur décision de ZEUS.
2. **Pas de profil « `redaction_v04` seul »** dans l'appelant : l'effet du paragraphe C1-c ne peut pas être isolé dans QR-02 (recommandation de QUAL-V042R-E1 §6). CAMP-QR-02 n'a pas non plus de passe `eteint`. Le témoin de la même campagne est `demo_selection`, ce qui suffit pour Q-8 et pour le surcoût du bloc.
3. **Bases du contrat §10 relues avec les outils du banc** :
   - Q-1 « 2/5 environ » devient **1/5** avec les intentions figées ;
   - Q-7 « 3 tours sur 5 » devient **2 sur 5** avec le lexique (T4 et T6, déjà relevés par la référence).

   Ce sont des informations pour ATHÉNA, pas des écarts du candidat.
4. Le **surcoût du bloc** se mesure sur l'écart d'`octets_requete` au tour 1, entre une passe `redaction` et le témoin du même scénario. Cet écart inclut aussi l'extension du schéma de l'outil. La source journal de `octets_requete` après R-I est [I] tant qu'une passe réelle ne l'a pas montrée.
5. **Fichiers apparus pendant la mission, pas de mon fait** : `outils/n8n_acces*.ps1`, `outils/N8N_ACCES_LISEZMOI.md`, `preparation/K2/n8n_acces/`, `preparation/K2/QUAL-APP3_qualification.md`, `preparation/AGENTS/`. Je ne les ai ni lus ni touchés.
6. **Intégrité** [V] : empreintes de `qualification/`, `preparation/K2`, `outils`, `engine/conducteur/V04_2R` et `V04_2`, `preparation/ENG-09`, relevées avant et après. Seuls les fichiers du §1 diffèrent, en dehors des fichiers apparus du point 5. Aucun candidat, contrat, cas ni attendu n'est modifié.

## 8. Non exécuté

- Aucune passe réelle : ni QR-01, QR-01R, QR-02 ou QR-02R. Pas de GO de Kris, et hors mandat.
- Le chemin « réserve absente » de `test_coherence_campagne.mjs` (NON EXECUTE signalé) n'a pas été rejoué, car la réserve est présente sur ce poste.
- `tests_hors_ligne_campagne.js` (DEVOS) n'a pas été rejoué : aucun fichier dont il dépend n'a changé.
- L'import n8n, le webhook et la lecture du tarif dans le registre (Supabase) n'ont pas été exécutés.

## 9. Indépendance et reproduction

- La séparation avec DEVOS est **fonctionnelle**, pas technique : même compte Windows, même machine. `reserve/` est ignoré par Git mais reste lisible sur le disque. Ce rapport ne contient aucun message réservé.
- Les scripts QUALYS sont hors dépôt (espace temporaire, volatil), dans `scratchpad\qrprep\`. SHA-256, 16 premiers caractères :
  - `q40_parite_v1_v2.mjs` : `55b63895a1cf69d8` ;
  - `q41_construire_qr02r.js` : `a3b22b04ebfc3135` ;
  - `q42_patcher_harnais_v04.js` : `418966550c358506` ;
  - `q43_comparer_cont.js` : `18d94a52b562ad81` ;
  - `q44_cles_tours.js` : `f5fbaf4ba972733a` ;
  - copies de référence : `noter_qr_v1.mjs` (`903898da6347593c`) et `harnais_cont_v03.js` (`9e50ccdb83367f32`) ;
  - passes CONT : `cont\` (15) et `cont_nr\` (9 + 9).

  ZEUS les archive s'il faut les conserver.
- Reproduction CONT : `node qualification\nrleg_cont\harnais_cont.js C:\NILS\nils-engine --profil v0.4.2-r --mode <m> --cas qualification\nrleg_cont\ouvert,qualification\nrleg_cont\principes --date 2026-11-30 --empreintes-tours`, puis `comparer_passes.js`.
