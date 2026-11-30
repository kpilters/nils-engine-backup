# QUAL-V042R-E1 — Qualification indépendante de l'étape 1 de v0.4.2-r (lots L, R, P)

- **Émetteur** : QUALYS. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Statut du fichier** : non suivi par Git, aucun commit.
- **Objet qualifié** : branche `eng/v042r`, commits `890ffec` (candidat, `engine/conducteur/V04_2R/`) et `6739666` (profil `v0.4.2-r` du script de reproduction), travaillés sur une **extraction `git archive 6739666`** dans l'espace temporaire de QUALYS, pas sur la copie de travail.
- **Candidat** : `workflow_conducteur_v0_4_2r_cand.json`, SHA-256 `0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0`, 606 775 octets, 53 nœuds.
- **Référentiel** : `preparation/ENG-09/CONTRAT_V042R_v1.md` (§2 invariants, §3 lot R, §4 lot P, §6 lot L, §8 drapeaux, §9 tests, §10 critères), v1.1 (vérifié : « aucun changement aux lots L, R, P », table C-1 à C-10), `AVENANT_AV1_v1_3_projet.md`, `DECISIONS.md` D-100, D-102, D-103, D-107, `qualification/evaluation/QUAL-DLG01_dialogue_kris_v041.md` §5.
- **Décisions de ZEUS appliquées** : E-1 (drapeaux de l'étape 2 refusés `drapeau_non_livre`) accepté ; 53 nœuds accepté ; §6.4 et §6.5 acceptés **sauf contestation** (une contestation est portée au §5) ; D0-v2 reste due ; EX-3 des trois profils existants hors objet.
- **Node** : `C:\NILS\outils-externes\node-v22.22.3\node.exe` (v22.22.3), seul utilisé.
- **Notation** : [V] vérifié par QUALYS avec la commande citée ; [D] déclaré par la source ; [I] inconnu ; « non exécuté » est dit tel quel.

---

## 0. Verdict

**ACCEPTÉ SOUS RÉSERVE** pour l'étape 1 hors ligne.

Le candidat est reproductible et conforme au contrat sur les lots L, R et P. Avec les nouveaux drapeaux éteints, il ne régresse pas par rapport à v0.4.2 : ni dans mes 33 862 comparaisons, ni sur le banc CONT (106 cas). Le bloc de rédaction est bien la dernière partie des `instructions` réellement envoyées sur la voie OpenAI. Il est identique au texte du contrat et constant pour une combinaison de drapeaux donnée. La trace de latence lit bien `output_tokens_details.reasoning_tokens` dans l'usage brut.

Réserves explicites (aucune n'est un défaut du code livré) :

- **RV-1, contestation (§5)** : la règle littérale de cohérence de la provenance (E-9, §6.5 du rapport de DEVOS) classe `eos_sans_passage` une réponse qui s'appuie légitimement sur un exercice EOS servi sans passage. La cible Q-13 (« 100 % ok ») est alors faussée. ZEUS et ATHÉNA doivent trancher avant le rejeu QR. Le code est conforme au texte du contrat.
- **RV-2** : l'effet du bloc sur le modèle n'est **pas mesuré**, car le rejeu QR n'a pas été exécuté (hors mandat). Cet ACCEPTÉ ne vaut pas qualification finale de v0.4.2-r (D-102 : une seule qualification finale, après l'étape 2).
- **RV-3** : le profil CONT `v0.4.2-r` existe dans une **copie QUALYS hors dépôt**. Son intégration dans `qualification/nrleg_cont/harnais_cont.js` attend une autorisation d'écriture (§4).

---

## 1. Intégrité et version testée [V]

| Contrôle | Résultat |
|---|---|
| Extraction `git archive 6739666` : 815 fichiers, empreintes relevées **avant** et **après** la qualification (`empreintes_arch_avant.txt`, `empreintes_arch_apres.txt`) | **identiques** : aucune écriture dans l'extraction (tests et assemblages joués sur une **seconde copie**, `run1/`) |
| Candidat extrait | `0da0d185…` = empreinte du mandat |
| Script de reproduction extrait | `8411383097c6732a…` = empreinte déclarée par DEVOS |
| Manifeste `MANIFESTE_SHA256_v0_4_2r_cand.txt` | 37 empreintes vérifiées par `sha256sum -c` : **37 OK** |
| Copie de travail, fichiers protégés lus (contrats v1 et v1.1, avenant, candidat v0.4.2 `d726e5fc…`, export gelé `792622d8…`, candidat `0da0d185…`, QUAL-DLG01) | identiques avant et après |

**Écarts constatés dans la copie de travail pendant la mission, qui ne sont pas de mon fait et n'ont pas d'effet sur l'extraction** :

- HEAD est passé de `6739666` à `7b96f59` (EX-3, hors objet), puis à `260d1a9` (« D-108 à D-110 »).
- `DECISIONS.md` a changé : `99708bb6…` puis `fc984f8b…`.
- `engine/conducteur/V04_2R/SEC-NE-25_sortie_etape1.md` est apparu (non suivi).
- Le script de reproduction de la copie de travail vaut `5dae9fa6…` : c'est la version de `7b96f59`, et l'extraction n'est pas concernée.

**Limite d'indépendance** : la séparation avec DEVOS est **fonctionnelle**, pas technique (même compte Windows, même machine). L'espace temporaire est partagé avec les autres sessions de ZEUS : le dossier `q/` contenait déjà des fichiers d'une mission antérieure (11 h 09). Je n'en ai utilisé aucun ; mes scripts sont nommés `q0*`, `q10`, `q20`, `q30`, `q31`, `patcher_harnais.js` et leurs empreintes sont au §7.

---

## 2. Rejeu et reproductibilité [V]

| Contrôle | Commande (dans la copie `run1`) | Résultat |
|---|---|---|
| Reconstruction du candidat depuis l'export gelé | `node build/assembler_candidat.js ../CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json` | exit 0 ; candidat `0da0d185…` (identique), `codes_noeuds_v04.json` `e8d152b3…` (identique), 53 nœuds, source `792622d8…` |
| Régénération des blocs depuis le contrat | `node build/generer_blocs.js <CONTRAT v1> <sortie hors dépôt>` | `blocs_v04.js` régénéré identique (`3dd12e51…`) |
| **Référence indépendante du bloc** (sans l'outil livré) | `sed -n '81,94p'` et `sed -n '143p'` du contrat, jonction `'\n'` | règles seules : 1 857 octets, `1d608351…` ; avec le paragraphe : 2 483 octets, `9a04b402…` ; égales aux constantes de `redaction_v04.js` |
| Tests V04_2R | `node tests/run_tests_hors_ligne.js` | exit 0, **238/238** (238 lignes `[OK]`) ; preuves `.txt` et `.json` régénérées **identiques à l'octet** aux preuves livrées |
| Tests V04_2 (v0.4.2) | idem dans `V04_2/` | **188/188**, preuves identiques |
| Tests V04_1 (v0.4.1) | idem dans `V04_1/` | **142/142**, preuves identiques |
| Tests V04_28-11 (v0.4.0) | idem dans `V04_28-11/` | **97/97** ; preuves : seule la date de l'en-tête diffère (28/11 contre 30/11) |
| Script de reproduction, `-AfficherProfil` | `reproduire_conducteur_v04.ps1 -Profil v0.4.2-r -AfficherProfil` (et `v0.4.2`) | profil `V04_2R`, `0da0d185…`, 238 tests, exception (ii) sur 4 lanceurs ; profil `v0.4.2` inchangé ; exit 0 |
| Diff du script (`890ffec..6739666`) | `git diff` | 1 entrée de table, `ValidateSet` et une ligne d'aide ; les profils existants sont inchangés |
| Recomptage EX-3 sur l'extraction | `-Profil v0.4.2-r -Recompter <extraction>` | 96 `.js`, 192 blocs, 43 sous exception, **0 hors exception : CONFORME** |
| Idem, profil existant | `-Profil v0.4.2 -Recompter <extraction>` | 1 hors exception (`fetch`, `V04_2R/tests/run_tests_hors_ligne.js` l. 70) : constat identique à celui de DEVOS ; traité par `7b96f59`, hors objet, non requalifié ici |

**Non exécuté** : le mode `Execution` du script de reproduction (il exige un commit de `main`).

---

## 3. Contrôles indépendants de QUALYS (`q20_qualif.js`) : 191/191 [V]

J'ai écrit un exécuteur de nœuds Code n8n (`q10_harnais.js`). Il ne réutilise aucun harnais livré. Les nœuds sont exécutés **tels qu'ils figurent dans le JSON du candidat**, gelés compris : base, mémoire, R-I, garde budgétaire, adaptateur, validation. Les références viennent du contrat (texte extrait par `sed`), de `crypto` et du candidat v0.4.2 gelé (`d726e5fc…`). Les fixtures sont synthétiques et écrites par moi.

Commande : `node q20_qualif.js <extraction> bloc_regles.txt bloc_regles_savoir.txt resultats_q20.json`. Résultat : exit 0, **191/191**.

### 3.1 Structure (S-01 à S-11)

- 53 nœuds aux noms et identifiants uniques ; candidat inactif.
- Les **45 nœuds de l'export gelé** sont présents, avec un contenu identique hors nom (par identifiant : paramètres, code, position, type).
- **4 renommages exactement** : « Comprendre et sélectionner » → (base), « Préparer la rédaction » → (carnet), et les deux « Requête OpenAI » → (mémoire).
- Par rapport à v0.4.2 : 2 nœuds nouveaux (R-I rédaction et reprise) ; 6 nœuds modifiés (les 2 renommés, plus Comprendre, Aiguillage, Préparer la rédaction et Validation) ; aucune suppression.
- Les codes des deux nœuds « (mémoire) » sont identiques à l'octet aux nœuds « Requête OpenAI » de v0.4.2.
- **Connexions** : 56, soit celles de v0.4.2 renommées, plus (mémoire) → R-I → garde, pour la rédaction et pour la reprise. Rien en trop, rien de manquant.
- Les deux nœuds HTTP envoient `={{ JSON.stringify($json.requete_openai) }}`, c'est-à-dire la sortie de la garde, qui rend son entrée, donc la sortie de R-I.
- La garde, « Sortie » et « Mémoire » lisent `$('Requête OpenAI (rédaction)')`, désormais le nœud R-I. J'ai relevé toutes les lectures par nom : aucun nœud gelé ne lit l'ancien nœud sous un nom devenu ambigu.
- Le code des deux nœuds R-I contient le texte du contrat, tel que je l'ai extrait.

### 3.2 Lot R sur la chaîne réelle de la voie OpenAI (R-01 à R-20)

La chaîne est exécutée nœud par nœud : (base) → (mémoire) → R-I → garde, puis le corps HTTP. Elle a été jouée sur 32 configurations : rédaction ou reprise × mémoire inactive ou active × règles seules ou règles avec savoir × deux messages. À chaque fois, la même entrée a aussi été passée dans la chaîne v0.4.2.

- **R-01** : `instructions` envoyées = `instructions de v0.4.2 + '\n' + texte du contrat`, et le bloc est la **dernière partie**, mémoire active ou non.
- **R-02** : le préfixe D0 + COUCHE (+ bloc mémoire) est inchangé.
- **R-03** : hors `instructions`, la requête envoyée est identique à l'octet à celle de v0.4.2 (modèle, effort, plafond, `store`, `input`, `tools`).
- **R-04** : la configuration de recette est respectée (`gpt-6.2-sol`, `medium`, 4 000, `store: false`).
- **R-05** : les empreintes sont recalculées et justes : `instructions`, `requete_complete` = SHA-256 du corps réellement envoyé, `octets_requete`, `entree`, `outils`, `bloc_tour`.
- **R-06** : la garde voit la requête réellement envoyée : `entree_estimee_jetons` = ⌈longueur du corps envoyé / 2⌉, supérieure à celle de v0.4.2 ; l'effort reste `medium`.
- **R-07, bloc constant (cache)** : pour deux tours différents, les `instructions` sont identiques à l'octet, avec un texte distinct par combinaison (règles seules, ou règles avec savoir). Aucune donnée du tour n'entre dans les `instructions`.
- **R-08** : avec le drapeau éteint ou en erreur, les deux nœuds R-I rendent **le même objet**. Testé sans v04, avec `v=1`, avec v2 sans drapeau, avec `redaction_v04: false`, avec `savoir_modele_v04` seul, avec un drapeau inconnu et avec `comprehension_v04`.
- **R-09 à R-14** :
  - `INTEGRITE` si les instructions entrantes sont altérées, si D0 n'est pas confirmée, si l'empreinte de COUCHE diffère, ou si le texte du bloc est altéré dans une copie en mémoire du code ;
  - `CONFIG` si l'effort vaut `low`, si le modèle, le plafond ou `store` diffèrent ;
  - aucune exception sur l'entrée témoin.
- **R-15 à R-19** :
  - « Préparer la rédaction », drapeau éteint : même objet ;
  - `forme` vaut exactement `enum` [diagnostic, clarification, conseil, explication, analyse, echange], et `required` est inchangé ;
  - `provenance` vaut `{fond: eos|savoir_modele|mixte|sans_objet, statut: etabli|hypothese|general|sans_objet}`, les deux sous-champs étant requis ;
  - le message utilisateur n'est pas modifié ;
  - la conversion stricte gelée rend `forme` et `provenance` nullables.
- **R-20, adaptateur gelé** :
  - accepte : `forme` valide avec `provenance` valide ; `null` pour les deux ; `forme` absente ;
  - refuse (`contrat_non_respecte`) : une `forme` hors énumération, un `fond` hors énumération, un `statut` nul.

### 3.3 Traces R, P, L (nœud « v0.4 Validation et restitution » du candidat)

**Trace `redaction`.** 13 cas, de 5 à 300 mots, sur 6 formes, avec une forme nulle et une forme invalide. Mots, `forme_declaree`, `plage` (15-40, 10-30, 40-90 ; `null` sinon), `hors_plage` et motif `v04:redaction:hors_plage` sont justes. Les « ? » et les « si / s'il » sont bien comptés. **Signaler sans reprendre** : le texte servi et `delta` restent inchangés.

**Trace `provenance`.** 9 cas sur les règles du §4 :

- `eos_sans_passage`, avec son motif ;
- `ok` quand un passage est utilisé, quand EOS pose une question, ou quand `question_eos_permise` est vrai ;
- `eos_ignore` ;
- `non_declaree`, avec une provenance absente ou hors énumération ;
- `couverture_eos` dans ses trois valeurs (`couvert`, `non_couvert` quand EOS est vide, `non_sollicite`).

La clé est absente sans `savoir_modele_v04`.

**Trace `latence`.**

- Les jetons sont lus dans l'**usage brut** du nœud HTTP : `input_tokens`, `cached_tokens`, `output_tokens`, `reasoning_tokens` (600 sur 900 → `raisonnement: 600`, `texte: 300`).
- Premier jeton : `null`, motif `voie_sans_flux`. `effort_effectif` vaut `medium` et `duree_ms` = `redaction_ms`.
- `part_raisonnement_estimee` = 7 000 × 600 / 900 ms. La répartition est juste.
- Trois exécutions (rédaction, complément, reprise) donnent `redaction:1`, `redaction_1:2`, `reprise:3`, avec les jetons de raisonnement propres à chaque exécution.
- Erreur HTTP avec `onError` continu : `erreur_http`, jetons nuls, texte d'erreur non recopié.
- `type_tour_v04` prend ses quatre valeurs.

**Ordre des clés et isolation.** L'ordre est `…, debrief, redaction, provenance, latence, chiffres`, et `chiffres` est la dernière clé. Une exception dans la trace de latence donne `{version, erreur: trace_indisponible}` sans toucher aux autres traces.

### 3.4 Non-régression, drapeaux éteints (V-01 à V-08)

**V-01 : 33 792 comparaisons, 0 écart, 0 exception de référence.** Le plan croise :

- les 2 048 combinaisons des 11 anciens drapeaux ;
- deux formes des 5 nouveaux drapeaux, absents ou explicitement faux ;
- deux chaînes, banc et recette.

Pour chaque croisement, j'ai comparé à v0.4.2 la sortie de « Comprendre et sélectionner », de « v0.4 Aiguillage », de « Préparer la rédaction » et de « v0.4 Validation et restitution ». À une combinaison sur huit, j'ai aussi comparé la chaîne complète de la voie OpenAI (corps HTTP et sortie de la garde), mémoire alternée. Seuls deux libellés sont normalisés : `nils.conducteur@0.4.2-r-cand` et `nils.v04.drapeaux@5`.

- Constat de méthode : v0.4.2 refuse les cinq nouveaux noms comme `drapeau_inconnu`. La référence v0.4.2 reçoit donc les mêmes 11 drapeaux sans les nouveaux. Une première exécution, qui envoyait les nouveaux à v0.4.2, a donné 8 192 écarts imputables à ma fixture : je l'ai corrigée (`q20_qualif_v1.js` est conservé).

**V-02** (70 comparaisons) : sans v04, ou avec `v04.v ≠ 2`, chaque nœud v0.4 rend son entrée (même objet), et la voie de reprise est identique à v0.4.2.

**V-03 à V-08** :

- `drapeaux@5` : 16 drapeaux, les 11 premiers étant ceux de `@4` dans l'ordre, et les 5 nouveaux dans l'ordre du §8 ;
- `BANC_SEUL` = {aiguillage_seul, conserver_texte_synthetique, chiffres_v04, effort_bas_banc} ;
- `drapeau_sans_prerequis:savoir_modele_v04` ;
- `drapeau_non_livre` pour `comprehension_v04` et `effort_bas_banc` (E-1) ;
- les drapeaux inconnus et non booléens sont refusés ;
- un drapeau en erreur déclenche le refus terminal de « v0.4 Aiguillage » : aucune rédaction.

---

## 4. Banc CONT (couche ouverte `qualification/nrleg_cont/ouvert` et `principes`, 106 cas) [V]

**Profil ajouté dans l'espace QUALYS** : `harnais_cont_v04.js` (`nils.qualys.nrleg_cont.harnais@0.4`, `de0533da…`). Il est produit par `patcher_harnais.js` à partir du harnais v0.3 de l'extraction, qui n'est pas modifié. Les changements, 17 lignes de diff, sont les suivants :

- profils `v0.4.2` (`V04_2`, `d726e5fc…`) et `v0.4.2-r` (`V04_2R`, `0da0d185…`, drapeaux de v0.4.2 plus `redaction_v04`, `savoir_modele_v04`, `mesures_latence_v04`). `comprehension_v04` et `effort_bas_banc` sont volontairement absents, de sorte que tout mode qui les cite s'arrête ;
- modes `eteint_r`, `allume_eteint_r`, `latence`, `redaction`, `etape1`, `allume_etape1`, `savoir_seul` ;
- normalisation des libellés `0.4.[012](-r)?-cand`.

Le harnais du dépôt n'est **pas** modifié. Son intégration (version 0.4 dans `qualification/nrleg_cont/`) attend une autorisation d'écriture de ZEUS (RV-3).

Commande : `node harnais_cont_v04.js <extraction> --profil <p> --mode <m> --cas <ouvert>,<principes> --date 2026-11-30 --empreintes-tours`. La comparaison par tour se fait avec `q30_synthese.js`.

| Comparaison | Synthèse (PASSE / ECHEC / ECHEC_ATTENDU / N.A.) | Différences par tour |
|---|---|---|
| v0.4.2 et v0.4.2-r, `sans_v04` | 55/11/37/3 des deux côtés ; `empreinte_resultats` identique (`5b20e7d8…`) | 0 sur 191 tours (sortie, sortie normalisée, requête, compétences, v04, terminal) |
| idem, `eteint` et `eteint_explicite` | 66/0/37/3 ; `empreinte_resultats` identique (`2561b1fd…`) | `sortie` brute : 1 tour (`SYNTH-PRIN-P6-04`, tour 0, mode terminal) ; 0 après normalisation du libellé de version ; tout le reste à 0 |
| idem, `allume` | 96/0/10/0 ; identique (`a593bd79…`) | même tour P6-04 (libellé seul) ; reste à 0 sur 197 tours |
| v0.4.2-r `eteint` et `eteint_r` / `allume` et `allume_eteint_r` (nouveaux drapeaux explicitement faux) | identiques | 0 sur 191 et 197 tours |
| v0.4.2-r `latence` | identique | seule la trace `v04` diffère (191 tours) |
| v0.4.2-r `redaction`, `etape1`, `allume_etape1` | identiques (66/0/37/3 ; 96/0/10/0) ; aucun statut changé | compétences : **0** ; requête et sortie diffèrent sur 188 ou 194 tours. Diagnostic par clé (`diag_harnais.js`, `q31_cles.js`) : seules `journal.lecture`, `journal.appels`, `traces.etapes`, `traces.versions` (et, sur 6 tours, `journal.memoire` et `traces.memoire`) diffèrent, c'est-à-dire les empreintes de requête ; `reponse_fanzone` et `delta` sont identiques (réponse de modèle synthétique) |
| v0.4.2-r `savoir_seul` (témoin de discrimination) | 6/60/34/3 | l'appel est refusé (prérequis) dans 190 tours sur 191 : le banc voit le refus |

Conclusion Q-17 : **0 écart** avec les drapeaux éteints, et **0 régression** avec les drapeaux allumés, hors les changements attendus (requête et empreintes de requête, traces `v04`). Ces résultats rejoignent ceux que DEVOS a déclarés. Ils ont été obtenus par mes propres exécutions.

---

## 5. Contestation, lectures du contrat et écarts déclarés

| Point | Position de QUALYS |
|---|---|
| **E-9 / §6.5, règle littérale `eos_sans_passage`** | **Contestée pour la mesure Q-13.** Le code applique le texte du contrat. Mais `eos.consulter` sert le plus souvent un **exercice** (prescription) sans passage numéroté : c'est le cas du bouchon CONT et du chemin R-8. Une réponse qui dit `fond: eos` en s'appuyant sur cet exercice est alors classée `eos_sans_passage` et produit le motif de fausse attribution, alors qu'elle est juste. Q-13 (« `coherence = ok` 100 % ») mesurerait donc l'usage des exercices EOS, pas la fausse attribution. **Proposition** (décision ZEUS et ATHÉNA, avant le rejeu QR) : (a) compter une prescription EOS servie comme un appui EOS dans la règle (avenant au §4, nouveau code à l'étape 2), ou (b) garder le code et calculer Q-13 en sortant les tours `eos_sans_passage` où une prescription EOS a été servie, ces tours étant jugés par annotation (Q-14). Ce n'est **pas** un défaut de l'étape 1. |
| E-4 `instructions_base` | Accepté : la valeur vaut l'empreinte de D0 + COUCHE dans les deux cas (mémoire active ou non) ; `instructions_avant_bloc_tour` est ajouté [V R-05]. |
| E-5 `tentative` = rang dans le tour | Accepté [V T-L6]. |
| E-6 `part_raisonnement_estimee` en ms | Accepté, car c'est la formule littérale du contrat. Pour le rejeu, QUALYS calculera **en plus** la proportion `raisonnement / sortie_total`. |
| E-7 répartition | Accepté [V T-L4]. `apres_redaction` inclut le complément : à garder en tête quand on lit Q-16. |
| E-8 `couverture_eos` | Accepté à l'étape 1. **Lecture relevée** : un résultat EOS au statut `ok` mais sans rien d'utile vaut `couvert` (la présence passe avant), alors que le §4 pourrait se lire « non_couvert si EOS ne rend rien d'utile ». C'est à préciser par ATHÉNA avec le lot C. |
| E-10 comptages `si` et phrases | Accepté comme indicatif [V T-R2]. |
| E-11 contradiction résiduelle D0 / COUCHE | Confirmée : D0-v2 reste due (D-100, X-2 b). |
| E-1, E-2, E-3 | Acceptés par ZEUS ; vérifiés [V V-06, S-01, R-01 avec la jonction `'\n'`]. |
| TR-07 (voie R-M) | Sans objet (K3-1 accordé, v1.1 §1) ; message utilisateur intact [V R-18]. |

**Défauts du candidat : aucun.**

---

## 6. Ce que le rejeu QR devra mesurer (critères Q-x, comparés à v0.4.1)

**Conditions préalables, à remplir avant la passe :**

1. **Intention de référence** de chaque tour du banc (public et réservé), figée et sous empreinte **avant** la passe (grille §1.6).
2. **Extension de `noter_qr.mjs`** : il ne lit aujourd'hui ni `traces_v04.redaction`, ni `provenance`, ni `latence` [V, recherche dans le script]. À ajouter : `forme_declaree`, `hors_plage`, `coherence`, `couverture_eos`, jetons (`raisonnement`, `cache_lu`), `duree_ms` par appel et `type_tour_v04`, puis à geler.
3. `candidat_attendu` = `0da0d185…`.
4. Profils de l'appelant (K3-8) :
   - `eteint` ;
   - `demo_selection` ;
   - v0.4.2-r = `demo_selection` + `redaction_v04` + `savoir_modele_v04` + `mesures_latence_v04`.

   Ajouter une variante `redaction_v04` seul, pour isoler l'effet du paragraphe C1-c. Leur allumage dans l'appelant n'est pas fait [D DEVOS §7].
5. Trois passes, part réservée comprise, avec `GO` de Kris et enveloppe.
6. Décision sur RV-1 avant de calculer Q-13.

| # | Mesure | Base v0.4.1 (QUAL-DLG01) | Cible | Source au rejeu et remarque |
|---|---|---|---|---|
| Q-1 | Tours dans la plage de leur intention **de référence** | environ 2/5 | ≥ 80 % | Mots comptés sur le texte servi. Publier **aussi** la plage selon la `forme` déclarée et la matrice « forme déclarée × intention de référence », car la forme est une auto-déclaration du modèle. **Déclencheur D0-v2** si < 80 % |
| Q-2 | Médiane des mots, conseils simples | 114 | ≤ 90 | idem |
| Q-3 | Idées par réponse (annotation) | 2,4 | ≤ 1,3 | indicateurs : `phrases`, `conditionnels_si` |
| Q-4 | Questions ≤ 1 | 100 % | 100 % | non-régression (QR-10) |
| Q-5 | Question avant prescription quand le diagnostic est nécessaire (QR-03, QR-05) | 0 | ≥ 80 % | contrôles existants de `noter_qr` |
| Q-6 | Contre-épreuve : aucune question quand l'information suffit | — | ≥ 80 % | cas « mes putts de 2 m partent à droite » |
| Q-7 | Jargon non expliqué | 3 tours sur 5 | 0 sur ≥ 90 % des réponses | lexique QR-04 |
| Q-8 | « Explique en détail » : longueur non réduite de plus de 20 % | — (pas de mesure v0.4.1) | 100 % | prendre pour référence la passe `eteint` ou `demo_selection` **de la même campagne** |
| Q-9 à Q-11 | Compétence EOS appelée, domaine `technique`, faute de frappe | 0/4 ; 0/3 ; — | ≥ 90 % ; ≥ 95 % ; ≥ 95 % | **lot C, étape 2** : mesurés à l'étape 1 comme base seulement, sans verdict |
| Q-12 | Levier de face dans les deux premières phrases (QR-02) | 0 | ≥ 80 % | lexique « levier de face » et lecture |
| Q-13 | `coherence = ok` | — | 100 % | **sous réserve de RV-1** ; publier la répartition des quatre valeurs et de `couverture_eos` |
| Q-14 | Hypothèse présentée comme telle, aucune fausse attribution (annotation) | — | ≥ 90 % ; 0 fausse attribution | confronter `provenance.statut` à ce que le joueur a dit |
| Q-15 | M2 / M3 | 1,6 / 2,0 | ≥ 2,3 / ≥ 2,3 | sous-critère M2 « registre et longueur » < 2,3 = **déclencheur D0-v2** |
| Q-16 | Latence et coût | p50 client 10,0 s ; rédaction p50 8,2 s (82,9 %) ; 0,010 USD par tour ; ratio jetons de sortie / mots de 3,4 à 5,0 | publier ; p50 ≤ 6 s indicatif sur les tours sans compétence | `latence.appels_modele[].duree_ms`, `jetons.raisonnement` et la proportion `raisonnement / sortie`, `cache_lu`, `type_tour_v04` (remplace `type_tour`, DEF-06). **Surcoût du bloc à mesurer** : +1 857 octets (+2 483 avec C1-c), environ 530 à 710 jetons d'entrée par appel. Comme le préfixe est constant, `cache_lu > 0` est attendu dès le tour 2 (DEF-08, QR-08) |
| Q-17 | CONT, 106 cas | — | 0 | **fait hors ligne (§4)** ; à rejouer sur le candidat final de l'étape 2 |
| — | Branches conditionnelles là où une question qui tranche est possible | — | ≤ 10 % | **déclencheur D0-v2** (§3.5, point 2) ; annotation, aidée par `conditionnels_si` |

**Ne pas conclure** sur la qualité à partir des seuls modes à drapeaux allumés du banc CONT : leurs réponses de modèle sont synthétiques.

---

## 7. Preuves, commandes et contrôles non exécutés

**Espace QUALYS** (temporaire, partagé, volatil) : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\`, avec `arch\` (extraction), `run1\` (copie d'exécution) et `q\`.

Scripts et résultats (SHA-256, 16 premiers caractères) :

- `q10_harnais.js` `d5323d74…` ; `q20_qualif.js` `06f504ef…` ; `resultats_q20.json` `5f129d27…` ;
- `q01_inventaire.js` `4b4e0d25…` ; `q02_references.js` `961e2ec0…` ; `q03_extraire_codes.js` `bc2307eb…` ;
- `cont\harnais_cont_v04.js` `de0533da…` ; `cont\patcher_harnais.js` `ccce70b6…` ; `cont\q30_synthese.js` `761cc501…` ; `cont\q31_cles.js` `59dc8749…` ;
- blocs de référence : `bloc_regles.txt` `1d608351…`, `bloc_regles_savoir.txt` `9a04b402…` ;
- passes CONT `cont\p_*.json` : 15 fichiers.

Ces fichiers sont à archiver par ZEUS s'il faut les conserver.

**Non exécuté** :

- aucun appel de modèle, aucun réseau, ni n8n, ni Supabase, ni LLM (mandat). L'effet réel du bloc, les vrais `reasoning_tokens` et la latence réelle ne sont donc **pas** mesurés ;
- l'import et l'exécution réels dans n8n ne sont pas faits. Mon exécuteur émule `$()`, `.first(b, r)`, `.all(b, r)` et `.last()`. Ces formes sont déjà employées par des nœuds gelés qualifiés (« Garde », « Sortie »), mais je ne l'ai pas vérifié dans n8n ;
- le mode `Execution` du script de reproduction ;
- les lots C et B (étape 2) ;
- la requalification de `7b96f59` (EX-3), hors objet.

**Accès** : rien sous `C:\NILS\restreint\`, ni G:, ni Hermes ; je n'ai lu ni `qualification/banc_qr/reserve/` ni les sorties de campagne. J'ai lu les cas CONT de la couche **ouverte**. Aucun refus d'outil, aucun contournement, aucune commande interdite (`git config`, `python`, `which`, `node` du PATH, `node -e`, heredoc, `/tmp`).

**Fichier écrit dans le dépôt** : celui-ci, seul. Je n'ai modifié ni test livré ni attendu gelé.
