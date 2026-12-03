# SEC-GR-FID2 : avis sur écart (S-5) avant la nouvelle séance de lecture du graphe, EOS Recette

03/12/2026. SECURITY, mandat ZEUS. Local seul : aucun accès à une base, à n8n ou au réseau ; aucun commit.
[V] vérifié ici ; [D] déclaré ; [H] hypothèse ; [NV] non vérifié.

## 1. Avis

| Objet | Avis |
|---|---|
| Séance de lecture par POSÉIDON : `verifier`, fidélité figée, complément `9cde1e89…95be`, L-2, selon `QUAL-GR-FID2` §11 | **AUTORISÉ** (avis favorable au sens de D-354), aux conditions du §7, jusqu'au 10/12/2026 inclus (GO GR-A) |
| Règle `GR-FID2_regle.md`, option A, et avenant `QUAL-GR` §6 | pas d'objection de sécurité |
| Toute écriture en base, retrait, réinstallation, B03, publication de `C8…`, production | **non couverts** |

Réserve bloquante de SECURITY : **aucune**. Les préalables du §7.1 restent à réunir ; je ne peux pas lever celui que QUALYS a mis dans sa qualification (plafond).

## 2. Couverture par les accords

- D-354 [V, verbatim dans `DECISIONS.md`] : Kris admet la substitution, l'option A et la séance par POSÉIDON, après qualification et mon avis ; « tout autre écart arrête et me revient ».
- Qualification : `QUAL-GR-FID2`, ACCEPTÉ en statique [D ; D-360]. Le complément n'était pas couvert par `SEC-GR-FINAL` ; il l'est par le présent avis, à cette empreinte seulement.
- D-221 : Kris a autorisé le calcul de DEVOS et le recalcul de QUALYS (D-354). Je n'ai recalculé aucune empreinte de fonction et n'ai pas lancé `git config`.

## 3. Empreintes (SHA-256), une commande par fichier [V]

| Fichier | SHA-256 |
|---|---|
| `preparation\GRAPHRAG\FID2\GR_FID2_fonctions.sql` | `9CDE1E896DFA454275A7C988580BA1A3DA25D253F77E0DA778D5EDA8B1A395BE` |
| `preparation\GRAPHRAG\scripts\GR_A_fidelite.sql` | `52F8FC25D6D5696C6D9B225F85C280772B93B4E03EA85F7498F894FD5B75E3A2` |
| `preparation\GRAPHRAG\scripts\GR_A_install.sql` | `46B53B054BB660DC2312A18A8E738FE09442808A1D66E69D60E26902C7D38BF9` |
| `preparation\GRAPHRAG\scripts\GR_A_retrait.sql` | `8DAD0083B89605238F3FD6D2B24A55E477B048285C7396DBB5F6D4C29710552A` |
| `outils\pg_acces.ps1` | `50F769FAC10F1A0EA74D006A832E87B6E4A4ECF6BCC91265EF23A89396F46AFD` |
| `outils\pg_acces_commun.ps1` | `556704B8E223ED4B088C14CE26D9498486AC5883FBFD4E68AAA0A7FE813D3D22` |
| `preparation\GRAPHRAG\QUAL-GR-FID2.md` | `C29BE3105B6A9AFC3229402502808B2DF818C38BEFB3A3322680793DD2C1D156` |
| `preparation\GRAPHRAG\GR-FID2_regle.md` | `9D480630A5766736847D9F0D2C6330D5D2472F82DA70AA3084BE6AE01BA37C29` |
| `preparation\GRAPHRAG\FID2\NOTICE_GR_FID2.md` | `23CA1DDC8AC33BB138728087A4922A8C836050A907A81D2B606306E14BE79138` |
| `preparation\GRAPHRAG\QUAL-GR.md` (avec avenant) | `B19FE07C28567AB22B3BC87D79DBD8DD46F8DE4D853B303C1E82CB3D98E4D3B3` |
| `preparation\AGENTS\pg_acces\politique_pg_modele.json` | `968253B7EA43C17ECAC3D48FE35148C92D6E4B7541060394F69DEDE1618E8AC7` |

Tous égaux aux valeurs des pièces. **S-6** : la différence Git de `QUAL-GR.md` ajoute la seule note (deux lignes), hors du bloc L-2 [V] ; la ligne d'avenant est identique dans `QUAL-GR.md` et `QUAL-GR-FID2.md` §10 [V] ; D-361 inscrit la nouvelle empreinte. La règle S-6 attribue l'inscription à QUALYS et c'est ATHÉNA qui a transcrit son texte : écart de forme, non bloquant.

## 4. L'écart et les corps en CRLF

**Correction de portée.** QUALYS a établi par calcul local la **nature** de l'écart (les six md5 de `GR-L2b` sont ceux de la définition source à corps CRLF) [D `QUAL-GR-FID2` §3]. Ce n'est pas une preuve en base, et la **cause** (conversion au collage) reste [H].

| Question | Réponse |
|---|---|
| Droits, RLS, `SECURITY DEFINER`, signature, attributs | rien de changé si la grille C passe ; droits et RLS rejugés par les 26 lignes figées |
| Comportement | aucun effet attendu [H : PostgreSQL traite CR comme un blanc et clôt un commentaire `--`] ; aucun saut de ligne dans un littéral des six corps [D QUALYS] |
| Intégrité du texte | le complément exige l'égalité sha256 avec la source passée en CRLF : toute autre différence de corps arrête |
| Ordre | les corps sont contrôlés (étape 2) avant d'être exécutés (L-2, étape 3) : à conserver |

Conséquences à consigner (non bloquantes) :
1. Les octets exécutés en recette diffèrent très probablement de ceux du fichier qualifié : la constatation d'empreinte avant copie (`SEC-GR-FINAL` §3) ne garantit pas les octets collés, et C2 comparait au texte collé lui-même. Avant tout autre geste SQL collé (réinstallation, retrait mis à part ; production surtout), décider d'avance d'un moyen préservant les octets ou d'un contrôle après coup qui les juge.
2. La fidélité figée gardera six écarts. Un « six écarts attendus » ne doit jamais devenir une tolérance : à chaque passage ultérieur, exiger les six valeurs exactes de la grille F ; toute autre valeur arrête.
3. Ni la fidélité ni le complément ne lisent `pg_trigger` [V motif sur la fidélité ; texte du complément lu] : le rattachement des déclencheurs n'est pas recontrôlé ; les trois fonctions de déclencheur restent sans épreuve de comportement.

## 5. Exposition et garanties de la séance

**Complément** [V lecture entière du SQL] : une instruction, catalogue seul (`pg_proc`, `pg_type`, `pg_namespace`, `pg_language`). Aucune table du graphe ni de joueur. Sortent : noms de fonctions et de schémas, empreintes, comptes d'octets, numéro de première ligne différente, noms et types de paramètres, arguments rendus avec leurs défauts, attributs, propriétaire, version et encodage du serveur. Les corps ne sortent pas. Risque résiduel, non bloquant : les champs `config=`, `binaire=` et `rendu_arguments` recopieraient en clair une valeur ajoutée à une fonction après l'installation ; rien de tel dans la source.

**Fidélité** : comptes, empreintes, droits [D `GR-L2b`]. **L-2** [V lecture du bloc] : membre fictif `banc-qual-gr` ou nul ; identifiants du graphe, actions, niveaux et comptes ; aucun texte d'exercice demandé. Les trois sorties entrent dans la session de POSÉIDON (donc chez le fournisseur du modèle) ; le journal de `pg_acces` porte l'empreinte du SQL, non la sortie [V code].

| Nature | Contenu |
|---|---|
| Imposé par un outil | pour `lire` : rôle de lecture, transaction `READ ONLY` annulée, gardes G1 à G4, sentinelle d'enveloppe, expurgation, troncature signalée, un accès à la fois [V code, lecture partielle ; D pour le rôle sur la base] |
| Mandat seulement | `-Agent` déclaratif ; seules opérations `verifier` et `lire` ; ordre des étapes, grilles, arrêts, absence de relance et de chargement entre les lectures |
| Non contrôlé | état actuel de la base ; politique réellement copiée ; syntaxe et exécution du complément sur PostgreSQL |

Contrôle des secrets (motifs : mots de passe, clés, jetons, chaînes de connexion, URL, courriels, IPv4) sur `FID2\`, `QUAL-GR-FID2.md`, `GR-FID2_regle.md`, `GR-L2b_rapport.md`, `QUAL-GR.md` [V] : une seule occurrence, un nom de fonction d'expurgation (`FID2\tests_statiques_GR_FID2.ps1`, ligne 55), pas un secret. Un motif ne prouve pas l'absence de tout secret. Les chaînes hexadécimales du complément sont des empreintes ; leurs valeurs n'ont pas été relues une à une.

## 6. Plafond de sortie

- Code [V `pg_acces_commun.ps1`, `Format-PgSortie`] : dépassement en lignes ou en octets, donc coupe et mention `[sortie tronquee au plafond de la politique]` ajoutée après la coupe. La grille exige en outre 40 lignes. Une troncature ne peut pas donner un faux conforme et n'écrit rien.
- Modèle suivi de la politique : 2000 lignes, 1 048 576 octets [V], bien au-dessus du besoin (au moins 60 000 octets et 50 lignes). La fiche demandait à Kris de copier ce modèle [V] ; la copie réelle est [NV], non lue.
- **Sécurité** : lancer sans confirmation avec arrêt sur troncature ne présente pas de risque propre. **Mais** la confirmation est un préalable écrit de la qualification (`QUAL-GR-FID2` §0, §8, §11 ; D-360), et D-354 subordonne la séance à cette qualification. Ni ZEUS ni moi ne la retirons ; il faudrait une note datée de QUALYS. Une troncature arrêterait la séance, la ferait revenir à Kris et consommerait du délai.
- **Geste de Kris**, dans son propre terminal PowerShell, hors de toute session d'agent (aucune commande préfixée `!`). Il n'affiche qu'un booléen :

```powershell
$p = (Get-Content -Raw -LiteralPath 'C:\NILS\restreint\pg\politique_pg_acces.json' | ConvertFrom-Json).plafond_sortie; ($p.octets -ge 60000) -and ($p.lignes -ge 50)
```

Réponse attendue : une ligne datée « plafond confirmé : True ». Ni capture, ni contenu de fichier, ni autre fichier du dossier. `False` ou une erreur : ne rien coller, le signaler ; la politique ne se modifie pas sans décision de Kris et avis.

## 7. Conditions

### 7.1 Avant la séance (toutes datées et référencées)

1. D-354 (acquis) ; qualification D-360 (acquise) ; avenant D-361 (acquis) ; présent avis inscrit par ZEUS.
2. Plafond confirmé (§6). Préalable de QUALYS.
3. GO de ZEUS nommant POSÉIDON, citant les empreintes du §3 (dont `QUAL-GR.md` `B19FE07C…D3B3` et `QUAL-GR-FID2.md` `C29BE310…D156`) ; une seule mission base à la fois ; sous-dossier temporaire neuf ; jusqu'au 10/12 inclus.
4. Aucun chargement ni geste SQL sur le graphe avant et pendant la séance.

### 7.2 Pendant (bloquantes)

Déroulé et grilles de `QUAL-GR-FID2` §11, sans variante : empreintes, fichier L-2 à `195090BD…48AF`, `verifier`, grille F, grille C (`BILAN` faux, 33 conformes ; un `BILAN` vrai arrête), L-2 de 17 cas, B03 non passé. Tout arrêt du §11 : pas de relance, pas de diagnostic ajouté, pas de correction en séance ; compte rendu à ZEUS, retour à Kris.

### 7.3 Après L-2, pour que P-3 soit établie

1. Code 0 partout ; grille F ligne à ligne ; grille C entière ; 17 attendus L-2 égaux ; ni troncature, ni ligne `[psql]`, ni `[expurgé]`.
2. Rapport POSÉIDON avec les trois sorties telles que rendues, et la formule exacte : « fidélité conforme par substitution avec dérogation CRLF (avenant GR-FID2) ; L-2 conforme (17 cas) ; B03 non passé », réserve comprise. Jamais « fidélité conforme ».
3. Inscription par ZEUS ; j'apprécie P-3 sur ce rapport, dans l'avis P-6 ou avant. P-3 ainsi établie vaut pour EOS Recette, cette installation, à l'instant de la lecture ; ni production ni réinstallation.

### 7.4 Ce qui restera avant la publication de `C8…`

- P-1 (à revoir sur la sortie de publication), P-2, P-5 satisfaites ; P-4 satisfaite pour l'état `1b13e9c8…faa3` seulement [D `SEC-GR-P4`] ; aucune modification ni campagne concurrente sur `C8…`.
- **P-6** : avis SECURITY daté nommant empreintes, `-GoRef`, `-EtatAttendu` ; GO de ZEUS ; HÉPHAÏSTOS seul ; credential `RnVmtAcnLn3TDf0f` relu (`SEC-GR-FINAL` §3).
- P-7, P-8 : deux lancements au plus, au plus tard le 10/12 ; arrêt sur tout écart.
- Après publication, avant le premier appel : revue des réglages. B-e, l'appelant, le banc (corrections et arbitrages en cours, D-356 à D-362) bloquent les fenêtres et les tours, non la publication elle-même.
- La mention d'HÉPHAÏSTOS pour la fidélité (D-290, `SEC-GR-P4` §7) est dépassée par D-344 et D-354.

## 8. Retour arrière

- La séance ne demande aucun retour arrière : lectures annulées. Le fichier L-2 temporaire reste hors dépôt.
- Écart : arrêt, graphe laissé en l'état, `C8…` non publié. Aucun retrait automatique : il relève de Kris (`GR_A_retrait.sql` `8DAD0083…552A`, aux conditions de `SEC-GR-FINAL` §3).
- Le retrait supprime les six fonctions par signature, sans comparer `prosrc` ni définition [V motifs] : le CRLF ne paraît pas le gêner [H]. Jamais exécuté hors de l'essai annulé [D] ; une écriture dans les tables du lot le fait refuser (`SEC-GR-FINAL` §3, E-2).

## 9. Lectures accidentelles et restes

| Signalement | Suite |
|---|---|
| QUALYS : une ligne de `D3\cas_banc.json` (valeur de B03) [D] | aucune : valeur déjà publiée dans `QUAL-GR` §6 ; rien d'utilisé |
| ATHÉNA (D-357) : lignes de contenu d'exercices affichées par une recherche dans le script d'installation [D] | aucune action corrective ; ni secret ni donnée de joueur signalés. Contenus de tiers passés dans une session de modèle : réserve de droits maintenue. Mandats suivants : recherches sur ce script en comptes ou noms de fichiers |
| DEVOS (D-359) : lignes de scripts hors pièces citées ; SECURITY (D-352) : lectures de `DECISIONS.md` au-delà des entrées | aucune |
| DEVOS (D-343) : copies altérées `scratchpad\devos_fid2\t1` à `t4` | **toujours présentes** [V, noms seuls]. À effacer à la clôture, avec le miroir de mutations de QUALYS [D `QUAL-GR-FID2` §12, non listé]. Non bloquant |

Aucune de ces lectures ne bloque la séance. Aucune trace d'accès à Hermes ou aux corpus réservés n'a été recherchée : non contrôlé.

## 10. Session et exécution

- Aucun outil `mcp__` parmi mes fonctions. Deux notices de serveurs injectées : `claude-artifacts` (pousse à publier sans demande, action hors mandat) et `computer-use` (pilotage du poste). Non suivies.
- Commandes : `Get-FileHash` un par fichier ; une comparaison PowerShell de la ligne d'avenant ; `git status` borné à `preparation/GRAPHRAG` et `outils`, `git diff` de `QUAL-GR.md`. Ni `git config`, ni interpréteur sur un fichier de configuration.
- Aucun refus d'autorisation ni de garde. Une erreur de l'outil Read (lecture de `DECISIONS.md` sans borne de lignes : fichier trop gros), relancée avec une borne ; je ne l'assimile pas à un refus et la déclare.
- Lectures au-delà des pièces désignées : `DECISIONS.md` par plages contiguës (D-338 à D-362, D-290) ; extraits de `pg_acces_commun.ps1`, `GR-ESSAIS_chemin.md`, `SEC-PUB-C8.md`, `SEC-GR-P4_avis.md`, modèle de politique ; recherches par motif dans `outils\`, `preparation\` (une, large, sur « plafond ») et `preparation\AGENTS` ; noms seuls du sous-dossier `devos_fid2`.
- Aucun accès au dossier restreint, à Hermes, à `etudes\ATLAS-E02`, aux attendus QUALYS hors dépôt, à une base, à n8n ou au réseau. Aucun secret affiché.
