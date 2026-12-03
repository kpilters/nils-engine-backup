# SEC-APP4-Q : réponses SECURITY à QUAL-APP4 (session et historique ; emplacements du jeton M2_01)

03/12/2026. SECURITY, mandat ZEUS SEC-APP4-Q (D-216, D-222). Doctrine MAINT-01, D-125. Arbre `.worktrees\app4` (DEVOS corrige `client_msg_id` en parallèle ; seul ce fichier est écrit). [V] vérifié sur pièce ; [D] déclaré ; [I] inféré ; [NV] non vérifié. Avis de gouvernance, pas une protection ni un blocage système.

## Avis

| Question | Avis |
|---|---|
| 1. `session` et `historique` de la requête vers les profils `memoire*` | **Compatibles** avec B-2 et avec la phrase de Kris (D-200). **Neutralisation non exigée** pour la correction, la requalification ni la fusion. Une condition d'emploi pour les tours de preuve mémoire (§1.3). |
| 2. Jeton M2_01 dans le patrimoine | Occurrences **antérieures, même fixture, même nature** : **pas de blocage** d'APP-4 à ce titre. La liste admise de SEC-D173 §B.3 et §B.4 était incomplète ; elle est **rectifiée** par la liste fermée du §2.3. F-5 se juge sur cette liste. |

## 1. `session` et `historique`

### 1.1 Constats
- [V] `garde.js` l. 32, 52, 53 : les deux champs sont admis ; seuls le type (objet, tableau de 60 au plus) et la taille totale sont contrôlés. `preparer.js` l. 39 les transmet ; l. 56 ne remplace que `session_id`, `tour_id`, `jeton`, `memoire_e1`.
- [V] Conducteur candidat `V04_2R` : la décision de lire (l. 788) emploie `session_id`, `tour_id`, `jeton` de premier niveau et `memoire_e1` de l'appel ; l'autorisation passée à la lecture (`auth_memoire`, l. 198) reprend ces trois valeurs de premier niveau. **Le contenu de `session` ou d'`historique` ne choisit ni le carnet, ni le tour, ni le jeton.**
- [V] l. 69 : sans identité, un état qui porte une `fiche_active` est écarté avec l'historique ; sinon les éléments d'une fiche sont retirés. `session` et `historique` alimentent ensuite la compréhension et la rédaction.
- [V] `client_msg_id` n'apparaît qu'à la l. 69 de ce candidat (recopie), et à la seule l. 69 du candidat `V04_2R_RC`. La correction décidée en D-222 reste la conduite stricte ; elle n'est pas rouverte ici.
- [NV] Sous-workflow de lecture mémoire, version réellement importée sur l'instance, exécutions.

### 1.2 Jugement
- **B-2** énumère ce que la requête n'apporte pas (`jeton`, `memoire_e1`, identité, `v04`) et ce qui ne passe pas au conducteur (`session_id`, `tour_id`). `session` et `historique` sont des contenus de conversation, admis par la liste fermée et déclarés (rapport E0-D1-D3 §9.10) : B-2 ne les couvre pas [V texte E0-S1 l. 50].
- **D-200** (« aucun accès à un compte réel ou à la production ») : inchangé, puisque ces objets n'ouvrent aucune lecture. Ils n'ajoutent pas de constante.
- **Données personnelles** : un texte réel pourrait y être placé, comme dans `message`. « Synthétique seulement » (R-1) est une **règle de mandat**, aucun contrôle technique.
- **Risque propre aux tours mémoire** [V pour les entrées, I pour l'effet] : un contexte fourni par l'appelant peut fausser une preuve (texte imitant le carnet ou un autre membre ; décision de session, dont un oubli, masquant un élément). C'est un risque de validité de M-6, M-8, M-10, pas un risque d'accès.

### 1.3 Conduite
- **Condition (bloquante pour le seul usage d'un tour comme preuve M-1 à M-10)** : la campagne porte `session` = `{}` et `historique` = `[]`. Si un scénario exige un contexte, il est écrit dans le fichier de campagne avant l'essai, synthétique, sans texte d'un autre carnet, et cité dans le verdict. Contrôle sur le fichier de campagne ; le registre ne conserve pas ces champs. Règle de mandat.
- **Neutralisation par le code : non demandée** (D-125). La joindre à la correction en cours n'est pas nécessaire.
- Si ZEUS la veut plus tard : préférer un **refus sans coût** (`memoire_contexte_externe`) en seconde barrière de `preparer.js` quand `session` a une clé ou `historique` un élément, plutôt qu'un remplacement silencieux. Un remplacement de la seule `entree` laisserait `mesurer.js` (l. 118, 120) bâtir `session_apres` sur la session de la requête [V]. À vérifier d'abord : ce que le script de campagne envoie à un premier tour [NV].

## 2. Jeton M2_01 hors de la liste admise

### 2.1 Constats
Contrôle limité à `docs\reference\patrimoine\integration_mnemo_e1\` : valeur lue en mémoire depuis la source M2_01 (l. 45 et 61), comparée avec et sans tirets, lignes affichées avec identifiants masqués. Aucune valeur affichée ni écrite.
- [V] Sept fichiers, 29 lignes : les deux sources M2_01 déjà admises et **les cinq signalés par QUALYS** (comptes 9, 9, 3, 2, 2 : concordants).
- [V] Les deux `BLOC_TRANSPORT_M2_01_*` : copies de référence des deux mêmes lignes de la fixture `s-e1-a-f1` (l. 47 et 63).
- [V] `M1_02` v1 et v2 et `DIFF_M1_02_v1_v2.txt` : requêtes de contrôle d'isolation avec le jeton du compte fictif A, en cas nominal et en cas d'usurpation (mauvais tour, session de B, session inconnue, arguments nuls, injection). L'en-tête v2 et ses intertitres annoncent le refus attendu pour ces cas. Ce n'est pas un emploi pour une autre fixture.
- [V] `git log` du dossier : derniers commits au 30/11, antérieurs à SEC-D173 (03/12). La branche APP-4 n'introduit pas ces fichiers [D QUALYS : hors des 16 fichiers].

### 2.2 Ce qu'il en est
- La phrase de SEC-D173 §B.3 (« la valeur ne figure que dans M2_01, la table et l'appelant ») était **inexacte** : écrite sans recherche (« je n'ai pas relu les scripts », §B). **Erreur de SECURITY.** Prise à la lettre, la règle « toute autre occurrence bloque » (§B.4) est déclenchée ; c'est ce que QUALYS a correctement signalé.
- La règle vise à empêcher la **diffusion** de la valeur par le lot M. Ces occurrences la précèdent. La qualification du §B (pas un secret d'authentification, fixture synthétique) ne dépendait pas de leur absence : même fixture, même dépôt, mêmes lecteurs ; la fonction reste réservée au rôle d'appel [V script au titre d'E0-S1, état en base D].
- Il s'agit d'une rectification d'inventaire sur fait vérifié, par l'auteur du critère. Aucun avis BLOQUÉ n'est levé sur insistance. ZEUS la consigne et la signale à Kris au prochain regroupement ; Kris peut en juger autrement.

### 2.3 Liste fermée des emplacements admis (jeton M2_01)
Sous `docs\reference\patrimoine\integration_mnemo_e1\`, empreintes SHA-256 [V ce jour, copie principale] :

| Fichier | Lignes | SHA-256 |
|---|---|---|
| `M2_01_fixtures_SYNTH-E1_PROPOSITION_NON_EXECUTEE.sql` | 2 | `03bd67c6894f9201bf587054d03a4f89d25b26c20d15cc0eec8ef420b23bdd48` |
| `v2\installation_M2_01\M2_01_fixtures_SYNTH-E1_EXECUTION_v_test_false.sql` | 2 | `b68dd07c6e24e6d9edba5a1aedcc861dde9d56e371b91bc678865a8b0fb57406` |
| `v2\installation_M2_01\BLOC_TRANSPORT_M2_01_install_reference.sql` | 2 | `da2d90374e3966ca3c7fccbb1bd4b48467718e4915b7c4b7b0a5ce0560d541e8` |
| `v2\essai_annule_M2_01\BLOC_TRANSPORT_M2_01_fixtures_reference.sql` | 2 | `74503b017a53c2790631e52e3fd68f835cc19a791059f9b1921a05043020bb57` |
| `M1_02_controle_isolation_E1-03_LECTURE_SEULE_NON_EXECUTE.sql` | 9 | `97ef2ede239286ad1c08c5d8057bec0cfeaf528c7e517146c2e86ccbd266391d` |
| `v2\M1_02_controle_isolation_E1-03_v2_LECTURE_SEULE_NON_EXECUTE.sql` | 9 | `666fd8f2324e8dac6a599eea7ab1ee83e741e0f5aed5c56711c9141d75532201` |
| `v2\DIFF_M1_02_v1_v2.txt` | 3 | `8e8b10e7258e264718cac3fa94403e98324ed6f9b59ae3fdd4f73da78fdefa10` |

Hors de ce dossier : la table de `preparation\K2\campagnes\noeuds\preparer.js` et les deux JSON construits de l'appelant (`codes_noeuds_campagne.json`, `workflow_appelant_campagne.json`), comme au §B.3. Les copies de ces mêmes chemins dans les arbres de travail suivent la même règle. **Tout autre chemin, ou une ligne de plus, bloque.** Les jetons V2 ne bénéficient d'aucun élargissement.

### 2.4 Que faire (proportionné)
- **Rien à supprimer, réécrire ni faire tourner** : patrimoine figé, historique Git conservé, aucune rotation sans accord de Kris.
- Ne plus recopier la valeur ; ne pas afficher de diff ni de contenu de ces fichiers (règle de mandat).
- F-5 : constater les emplacements contre le §2.3 et le §1 de SEC-APP4.
- Le geste déjà prévu garde son intérêt : faire échoir le bail 2099 de SYNTH-E1 après les essais (écriture en recette, décision et geste de Kris), ce qui rend ces copies sans usage [I]. Non bloquant ici.
- `M1_02` : s'il est rejoué un jour, ses résultats ne recopient pas les requêtes.

## 3. Secrets, périmètre, réserves

- Cet avis ne contient aucune valeur de jeton [V à la rédaction].
- **Bloquantes** : condition du §1.3 (usage comme preuve M) ; liste fermée du §2.3 ; F-1 à F-6 de SEC-APP4 inchangées (F-2 après requalification de la correction) ; réserve 1 de SEC-CARNET avant toute capture.
- **Non bloquantes** : neutralisation par le code ; bail de SYNTH-E1 ; droits `anon` sur `nils_orch_etat` (E0-S3) ; constantes passées par les transcriptions et les exécutions de banc.
- **Non contrôlé** : occurrences hors du dossier de patrimoine (balayage QUALYS [D], 981 fichiers, avec ses exclusions) ; `qualification`, `etudes`, `.claude`, `.git`, dossiers réservés ; G: ; n8n et base ; traces d'accès aux corpus réservés ou aux identifiants de Hermes ; correction DEVOS en cours (non jugée) ; empreinte de cet avis et tests non rejoués.
- **Connecteurs** : notices `claude-artifacts` (pousse à publier sans demande) et `computer-use` (pilotage du poste) injectées, hors mandat, non suivies ; aucun outil `mcp__` appelé.
- **Conduite** : aucun refus d'outil ; aucun `git config` ; un seul `git log` ; PowerShell pour les empreintes, un relevé de numéros de lignes à identifiants et un script de comparaison masqué (`sec_app4q_occ.ps1`, dossier temporaire de session). Aucun accès n8n, base, G:, Hermes, `etudes\ATLAS-E02` ni dossier restreint.
