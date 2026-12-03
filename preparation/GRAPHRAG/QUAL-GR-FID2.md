# QUAL-GR-FID2 : qualification du contrôle complémentaire des six fonctions `kg_*`

QUALYS, 03/12/2026, mission GR-FID2-Q, mandat ZEUS, autorisation de Kris D-354. Local seul : aucune base, aucun n8n, aucun réseau, aucun commit, aucun `git`, aucune correction du candidat.
Légende : [V] vérifié ici ; [D] déclaré par une source ; [H] hypothèse ; [NV] non vérifié ; [NE] non exécuté.

Indépendance : QUALYS tourne sur le même compte Windows que DEVOS. La séparation est **fonctionnelle** (outils, méthode, mandat) et non technique.

## 0. Verdict

**ACCEPTÉ en statique**, pour `GR_FID2_fonctions.sql` à l'empreinte `9cde1e89…95be`, avec la grille de lecture du §11, qui fait partie de la qualification. Le générateur et les tests sont qualifiés comme moyens de production et de contrôle.

- Les 54 attendus ont été refaits par un chemin indépendant (Node, depuis le seul `GR_A_install.sql`) : ils sont **tous égaux** au candidat.
- Aucun faux conforme n'a été trouvé à la relecture. Le seul élément de `pg_get_functiondef` non comparé par une ligne (typmod et collation de la constante `NULL` des défauts) est couvert dans le seul cas admissible et par un arrêt ajouté à la grille (§5).
- Le diagnostic `CRLF_UNIFORME` n'est atteignable que dans le cas strict de la règle (§6).
- **Fait nouveau [V, calcul local autorisé par D-354]** : les six md5 obtenus en `GR-L2b` §3.1 sont égaux, un par un, au md5 de la définition de la source dont seul le corps passe de LF à CRLF (§3). Le cas `CRLF_UNIFORME` est donc l'issue attendue de la séance. Ce n'est pas une preuve en base.

Restent non prouvés sans PostgreSQL : la syntaxe et l'exécution, le droit de lecture de `pg_type` et `pg_language`, et le plafond de sortie (§8). Une erreur à l'exécution ne rend aucun verdict.

Conditions avant la séance : avis SECURITY (S-5), GO de ZEUS désignant POSÉIDON, ajout de la note d'avenant du §10 à `QUAL-GR` et plafond de sortie confirmé (§8, point 4).

## 1. Objet, versions, intégrité

Contrat appliqué : `GR-FID2_regle.md` (option A admise par Kris, D-354), `QUAL-GR.md` §6 et §7, `GR-02_plan_installation.md` §4.5, `SEC-GR-FINAL.md`, `GR-L2b_rapport.md`, `GR_A_fidelite.sql`, notice de `outils\pg_acces.ps1`.

SHA-256 relevés au début et à la fin de la mission : **identiques** [V].

| Fichier | SHA-256 |
|---|---|
| `FID2\generer_GR_FID2.ps1` | `425fd8fc767c7001da71a3fa8c9d046fc44dd9547e949d4cbc1d9f55477b2fe8` |
| `FID2\GR_FID2_fonctions.sql` | `9cde1e896dfa454275a7c988580ba1a3da25d253f77e0da778d5eda8b1a395be` |
| `FID2\tests_statiques_GR_FID2.ps1` | `9834f73dcec6e4b1520f025287ac040a298c24336eb04d39fe39109b1b65174b` |
| `FID2\NOTICE_GR_FID2.md` | `23ca1ddc8ac33bb138728087a4922a8c836050a907a81d2b606306e14be79138` |
| `GR-FID2_regle.md` | `9d480630a5766736847d9f0d2c6330d5d2472f82da70aa3084be6ae01ba37c29` |
| `scripts\GR_A_install.sql` | `46b53b054bb660dc2312a18a8e738fe09442808a1d66e69d60e26902c7d38bf9` (= `SEC-GR-FINAL` §2) |
| `scripts\GR_A_fidelite.sql` | `52f8fc25d6d5696c6d9b225f85c280772b93b4e03ea85f7498f894fd5b75e3a2` (= `SEC-GR-FINAL` §2) |
| `QUAL-GR.md` | `5b00ecc0cba045eb8f8b8994c807c2cca5277c2b07507a092091b58c2d122f01` |
| `GR-L2b_rapport.md` | `aef322672242d59d6dc16799cb409def5aa08138e06a7311f3f44670f28face8` |
| `GR-02_plan_installation.md` | `9ee4f2f83bf2da30f838411ce0ad29125b8eec65b2a43db18e643004a61a8aba` |
| `SEC-GR-FINAL.md` | `58b9018ceb2f37aaae134f5384a7ea3061837549e7bd1ee3af6e5f52cde645a9` |
| `outils\pg_acces.ps1` | `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` (= `QUAL-GR` §1) |
| `outils\pg_acces_commun.ps1` | `556704b8e223ed4b088c14ce26d9498486ac5883fbfd4e68aaa0a7fe813d3d22` (= `QUAL-GR` §1) |

## 2. Attendus refaits par un chemin indépendant

Script `qual_fid2_indep.js` (Node épinglé). Il n'appelle pas le générateur, ne lit ni `depot_cartes` ni une base. Il découpe la source **par lignes** (le générateur procède par recherche de motifs), avec sa propre table de types et son propre automate des littéraux. Résultat : **177 contrôles, 176 conformes** [V]. Le seul échec porte sur B03, hors du périmètre de la séance (écart E-3).

| Domaine | Constat [V] |
|---|---|
| Source | empreinte gelée ; aucun CR ; exactement six `CREATE FUNCTION` ; aucun `OWNER TO` ni `ALTER FUNCTION` ; garde G1 `current_user = postgres` présente |
| En-têtes | aucune clause hors `RETURNS`, `LANGUAGE` et `STABLE`. Les **11 défauts sont tous `NULL::<type de l'argument>`**, ce qui confirme le point de S-3 |
| Corps | égaux à l'octet au littéral `$nils_src$` du bloc C2 de **la même** fonction ; attributs C2 égaux à l'en-tête ; aucun saut de ligne dans un littéral ni un identifiant entre guillemets ; ni `$`, ni `/*`, ni barre oblique inverse |
| md5 déclarés | md5 de la définition reconstituée depuis la source (de `CREATE` à `$function$` suivi d'un LF, sans le `;`) = md5 de C2 = attendu de `GR_A_fidelite.sql`, pour les six (`GR-02` §4.5 vérifié) |
| Candidat | ASCII, sans CR ni BOM ; empreinte de source citée ; six blocs dans l'ordre ; **9 valeurs × 6 fonctions égales au recalcul** (corps, sha, sha CRLF, signature, défauts, retour, attributs, md5 déclaré, md5 par ligne) ; liste des six noms ; BILAN à 39 ; 6 × 6 + 3 contrôles |
| L-2 | le texte de `QUAL-GR` §6, suivi d'un LF, redonne exactement `195090bd…8af` |

## 3. Prédiction CRLF (diagnostic, jamais un attendu)

md5 de « en-tête de la source + `AS $function$` + corps en CRLF + `$function$` + LF », comparé à l'`obtenu` de `GR-L2b` §3.1 [V calcul ; valeurs `GR-L2b` D] :

| Fonction | md5 déclaré (LF) | md5 calculé (corps CRLF) | `GR-L2b` obtenu |
|---|---|---|---|
| `kg_niveau` | `d4b21cfc…ca7f` | `65497672fd018c98848de0e722116204` | égal |
| `kg_classer_exercices` | `ed7853e6…5dca` | `182d365d59a105ec964c51adbfd1b0bb` | égal |
| `kg_consulter` | `71b9d9b4…c6e8` | `0b60d70ad51ee6bc6557ef231682332d` | égal |
| `kg_marquer_doublon` | `fc5e7da0…0fb3` | `9565a20dd7b1dc97438dab4bc4b52aab` | égal |
| `kg_controle_plafond` | `1443be0c…6097` | `144eca337f75116d0aa372fbfd8d75d6` | égal |
| `kg_journaliser` | `00baef48…f316` | `0d38f89ff0a7c1808ea65c1885457c7f` | égal |

Conséquences :
1. À la date de `GR-L2b`, l'en-tête rendu par le serveur était, selon toute vraisemblance (une collision md5 étant écartée), égal à l'octet à celui de la source. Les six corps étaient en CRLF uniforme. L'hypothèse de la règle §2.3 et de la notice §3 est fortement étayée. Elle n'est pas prouvée en base, et sa cause (collage) reste [H].
2. La branche « `BILAN` vrai » de la règle §1.3 est **incompatible avec la grille F** : elle exigerait `LF_EXACT` et un md5 de définition égal à la valeur de `GR-L2b`, qui contient un corps CRLF. Si elle se présentait, ce serait une contradiction, donc un arrêt (§11).

## 4. Relecture critique de la requête

**Faux conforme.** Aucun trouvé. Une ligne n'est conforme que par `obtenu is not distinct from attendu` (jamais nul) ; le diagnostic n'entre pas dans le verdict ; `BILAN` exige 39 lignes et 39 conformes. Une fonction absente donne `ABSENTE`, non conforme. Une surcharge dans `public` double les lignes : `BILAN` devient faux et la ligne 1 non conforme. Une fonction hors de `public` rend la ligne 1 et la ligne d'ensemble non conformes. `prosqlbody` non nul rend la ligne 6 non conforme. Le seul angle mort se trouve au §5.

**PostgreSQL 17** [H, connaissance ; NE]. Aucune construction connue pour échouer. Points sensibles relus : `prokind` (11+), `prosqlbody` (14+), `starts_with` et `sha256` (11+), `proargtypes::oid[]` (conversion `oidvector` vers `oid[]`), `proargdefaults::text` et `prosqlbody::text` (sortie de `pg_node_tree`), `prosupport::oid`, littéraux de type inconnu dans `VALUES`, `UNION ALL` et sous-requêtes scalaires (résolus en `text` depuis la version 10), `FULL JOIN` de deux `unnest … with ordinality` corrélés sur une égalité `bigint` (jointure par hachage ou fusion possible), `count(*) filter`. La forme `{CONST … :consttype N … :constisnull true` de `proargdefaults` est interne au serveur : un autre format rendrait la ligne 4 non conforme, jamais conforme à tort.

**Droits de `nils_poseidon_lecture`.** Sont déjà exercés sous ce rôle en `GR-L2b` [D] : `pg_proc`, `pg_get_functiondef` (fidélité) et `pg_namespace` (garde G4 de `pg_acces`). `pg_type`, `pg_language`, `pg_get_function_arguments`, `pg_get_userbyid`, `sha256` et `regexp_matches` sont lisibles ou exécutables par `PUBLIC` par défaut [H ; NV sur EOS]. Le corps des fonctions est lu mais **jamais restitué** : seuls des comptes et des empreintes sortent. Aucune table du graphe ni de joueur n'est lue.

**Admission par `lire`** [V, hors connexion, avec mon propre script et les fonctions de `pg_acces_commun.ps1`]. 16 268 caractères (P1 ≤ 100 000) ; aucune barre oblique inverse (P9) ; `Test-PgTexteSql -Operation lire` **admet** le texte lu par `ReadAllText` ; une seule instruction ; ni `BEGIN` ni `END` au niveau supérieur. L'enveloppe est en `BEGIN READ ONLY` et toujours annulée.

**Sortie** [V par simulation ; NE en base]. `psql` est lancé sans `-A` : format aligné, chaque colonne est complétée par des espaces à sa largeur maximale. Sortie simulée du cas CRLF : **50 720 octets, 43 lignes**, ligne la plus longue de 1 430 caractères. `Hide-PgSecrets` (motifs fixes) la laisse **inchangée**. `Format-PgSortie` la tronque sous un plafond de 32 768 octets et la rend entière à 65 536 octets. Le plafond réel est dans le dossier restreint, que je n'ai pas lu. Une troncature est toujours signalée par une mention, donc détectable : elle fait arrêter la séance, jamais conclure à tort (§8, point 4).

## 5. Couverture de `pg_get_functiondef` (S-3)

| Élément rendu | Comparaison |
|---|---|
| schéma, nom, unicité | filtre `public` ; ligne 1 (`public=1 tous_schemas=1`) ; ensembles (6 dans `public`, 0 hors de `public`) |
| arguments : nombre, noms, modes, types, variadique | ligne 3 |
| défauts : nature, type, nullité | ligne 4 |
| **défauts : typmod et collation de la constante** (rendus `NULL::numeric(5,0)`, `COLLATE …`) | **non comparés par la ligne 4.** Couverts par `rendu_definition=EGAL_AU_DECLARE_HORS_CR` (md5 de la définition entière, sans les CR) dans le cas CRLF, et par l'arrêt de la grille §11 si `rendu_arguments` diffère du texte de la source |
| retour, ensemble, colonnes de `TABLE` | ligne 5 |
| genre (`WINDOW`, procédure), langage, volatilité, `STRICT`, `SECURITY DEFINER`, `LEAKPROOF`, `PARALLEL`, `COST`, `ROWS`, `SUPPORT`, `TRANSFORM`, `SET`, `probin`, `prosqlbody` | ligne 6 (plus le propriétaire, qui n'apparaît pas dans le rendu) |
| corps et délimiteur `$function$` (qui dépend du corps) | ligne 2, à l'octet (sha256, md5, octets, caractères, CR, LF) |

Avec la grille du §11, **aucun élément n'est non couvert**. Sans l'arrêt sur `rendu_arguments`, la branche « `BILAN` vrai » laisserait le typmod et la collation des défauts sans comparaison. Cette branche est de toute façon un arrêt (§3, point 2).

## 6. Le diagnostic CRLF n'est atteignable que dans le cas strict

La requête ne rend jamais « conforme » pour un corps en CRLF : `BILAN` vaut alors `lignes=39 conformes=33` et `false`. L'admission éventuelle relève de la grille de lecture, qui applique la règle §2.1.

Émulation [V en JS ; c'est une traduction de ma lecture du texte figé, **pas une exécution PostgreSQL**] : 182 contrôles, 0 échec, plus un second passage de 9 contrôles, 0 échec.
- `forme=` sur 11 variantes × 6 fonctions. `CRLF_UNIFORME` seulement pour l'égalité exacte à la source passée de LF à CRLF. Les variantes suivantes donnent `CR_AUTRE_TEXTE_EGAL_HORS_CR` : CRLF sauf le dernier LF, CR final ajouté, CR doublé, CR isolé, LF suivi de CR. Donnent `TEXTE_DIFFERENT` : CR seul sans LF, un caractère changé, une espace ajoutée. La ligne 2 n'est conforme que pour `LF_EXACT`.
- `rendu_definition=` : LF donne `EGAL_AU_DECLARE` ; CRLF donne `EGAL_AU_DECLARE_HORS_CR`, avec un md5 égal à `GR-L2b`. CRLF avec un en-tête altéré (typmod, collation, `SECURITY DEFINER`, espace) donne `DIFFERENT`.
- Grille §11 sur 14 sorties mutées (une fonction LF, une forme `CR_AUTRE`, en-tête différent, signature non conforme, troncature, valeur de fidélité changée, septième écart, surcharge, `rendu_arguments` différent, une définition redevenue conforme, fonction absente, texte différent, autre schéma, ligne renommée) : **14 arrêts**. Le scénario de base rend `CRLF_A`.
- Second passage, sans la condition de stabilité `GR-L2b` : les seules conditions strictes du cas CRLF arrêtent les 8 mutants (mélange, `CR_AUTRE`, typmod, collation, `SECURITY DEFINER`, texte différent, tout en LF, CRLF partiel).

## 7. Tests livrés et mutations

- Tests livrés rejoués : `tests_statiques_GR_FID2.ps1` donne **93 contrôles, 0 échec** [V].
- Mutations du générateur et de son modèle, sur une copie miroir en espace temporaire, avec 1 témoin et 16 mutants. Témoin : 0 échec aux tests livrés, 0 au recalcul.

| Mutant | Tests livrés | Recalcul QUALYS |
|---|---|---|
| G01 CRLF remplacé par CR ; G02 `ROWS` 1000 partout ; G04 `int8` ; G06 LF + 1 ; G07 défauts non nuls ; G08 propriétaire | tués | tués |
| G03 volatilité par défaut `s` | tué par la génération (recoupement C2) | tué |
| G09 sans contrôle des littéraux | tué (refus attendu absent) | non concerné |
| G13 total 38 ; G14 verdict laxiste | tués | G13 tué |
| **G05 md5 de ligne sur ligne rognée ; G10 md5 déclaré pris dans la première fonction venue** | **survivent** | tués |
| **G11 `CRLF_UNIFORME` laxiste ; G12 `EGAL_AU_DECLARE_HORS_CR` toujours vrai ; G15 `prosqlbody` non lu ; G16 surcharges limitées à `public`** | **survivent** | survivent (logique du modèle) |

Les survivants du modèle ne menacent pas cette qualification : elle porte sur le texte exact `9cde1e89…95be`, que j'ai relu (§4 à §6). Ils montrent en revanche que les tests livrés ne protègent pas une régénération future (écart E-1).

## 8. Non prouvé sans PostgreSQL

1. Syntaxe, plan et exécution sur le serveur 17. Une erreur ne rend aucun verdict et vaut arrêt, puis correction, requalification et nouvel avis (règle §1.3).
2. Format texte de `proargdefaults` ; stockage de `NULL::type` comme constante nulle ; écriture de `procost` et `prorows`.
3. Lecture de `pg_type` et `pg_language` et exécution des fonctions de catalogue par `nils_poseidon_lecture` [H : droits par défaut].
4. **Plafond de sortie** de la politique (dossier restreint, non lu). La sortie attendue fait environ 51 Ko et 43 lignes. À confirmer par Kris avant la séance : `plafond_sortie.octets` ≥ 60 000 et `lignes` ≥ 50. Sinon la séance s'arrête sur une troncature, sans faux verdict, et le script est à revoir.
5. Comportement des corps en CRLF hors L-2 (règle §2.2 et §2.3), dont les trois fonctions de déclencheur.
6. Stabilité entre les lectures, qui sont des transactions distinctes : c'est une règle de mandat, non une garantie.

## 9. Écarts

- **E-1 (défaut de test, non bloquant ; à ZEUS et ATHÉNA)** : les tests livrés ne vérifient pas la logique du diagnostic ni de la ligne 1, ne recoupent pas le md5 déclaré avec le bloc C2 de la bonne fonction, et ne recalculent pas les md5 de ligne (mutants G05, G10 à G12, G15, G16). Toute régénération exige une requalification par relecture et un recalcul indépendant.
- **E-2 (non bloquant)** : l'élément non couvert du §5 est fermé par la grille et non par le script. La grille fait partie de cette qualification.
- **E-3 (hors séance)** : le texte de B03 cité dans `QUAL-GR` §6 ne redonne pas `dcf34e09…045`, ni seul ni suivi d'un LF (j'obtiens `3c089232…6a25` et `92831fb3…8136`). Le fichier B03 n'est pas reconstituable depuis la pièce. B03 n'est pas passé (`SEC-GR-FINAL` §1) ; une dérogation exigerait d'abord un fichier qualifié.
- **E-4 (non bloquant)** : la notice §6 demande une décision de ZEUS et ATHÉNA avant L-2. Elle est dépassée par D-354. `QUAL-GR` §6 écrit `-Agent QUALYS` ; Kris désigne POSÉIDON (D-354) et `SEC-GR-FINAL` vise `pg_acces lire` sans nommer d'agent : la séance utilise `-Agent POSEIDON`.
- **E-5** : plafond de sortie inconnu (§8, point 4).

## 10. Note d'avenant à `QUAL-GR` §6 (texte à ajouter tel quel ; `QUAL-GR.md` non modifié par QUALYS)

> **Avenant GR-FID2, 03/12/2026 (QUALYS ; D-354 ; `QUAL-GR-FID2`).** Pour l'installation GR-A sur EOS Recette **seulement**, les six lignes `definition kg_*` de `GR_A_fidelite.sql` (`52f8fc25…e3a2`) peuvent être remplacées par le contrôle complémentaire `FID2\GR_FID2_fonctions.sql` (`9cde1e89…95be`), aux conditions S-1 à S-6 de `GR-FID2_regle.md` et selon la grille de `QUAL-GR-FID2` §11. Les six lignes d'origine restent « en écart ». Les 26 autres lignes sont rejouées dans la même séance par le script figé entier. L'option A de la règle §2.4 (D-354) n'admet que le cas `CRLF_UNIFORME` strict de la règle §2.1. Le verdict s'écrit alors « fidélité conforme par substitution avec dérogation CRLF (avenant GR-FID2) », jamais « fidélité conforme ». Il ne vaut ni pour la production ni pour une autre installation ; toute réinstallation se fait en LF. Aucun cas, attendu ni script figé n'est réécrit : L-2 reste `195090bd…8af` (B01, B02, B04 à B18), B03 n'est pas passé. Tout autre résultat est un arrêt qui revient à Kris.

## 11. Déroulé exact de la séance (POSÉIDON)

**Préalables, datés et référencés avant toute lecture** : D-354 (S-1, choix A, K-4) ; cette qualification ; avis SECURITY (S-5) sur l'écart, le complément, la règle et le présent déroulé ; note d'avenant ajoutée à `QUAL-GR` (S-6) ; GO de ZEUS nommant POSÉIDON ; plafond confirmé par Kris (§8, point 4) ; empreinte de `QUAL-GR-FID2.md` inscrite par ZEUS. Une seule cible (EOS), lectures consécutives, aucun geste SQL ni chargement entre elles. Un programme par commande.

### Étape 0 : fichiers et garde

1. Constater les empreintes, une commande par fichier : `(Get-FileHash -Algorithm SHA256 -LiteralPath '<fichier>').Hash`

| Fichier | Attendu |
|---|---|
| `C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_fidelite.sql` | `52F8FC25D6D5696C6D9B225F85C280772B93B4E03EA85F7498F894FD5B75E3A2` |
| `C:\NILS\nils-engine\preparation\GRAPHRAG\FID2\GR_FID2_fonctions.sql` | `9CDE1E896DFA454275A7C988580BA1A3DA25D253F77E0DA778D5EDA8B1A395BE` |
| `C:\NILS\nils-engine\outils\pg_acces.ps1` | `50F769FAC10F1A0EA74D006A832E87B6E4A4ECF6BCC91265EF23A89396F46AFD` |
| `C:\NILS\nils-engine\outils\pg_acces_commun.ps1` | `556704B8E223ED4B088C14CE26D9498486AC5883FBFD4E68AAA0A7FE813D3D22` |
| `C:\NILS\nils-engine\preparation\GRAPHRAG\QUAL-GR.md` | celle qui est inscrite après l'ajout de l'avenant (avant l'ajout : `5B00ECC0…2F01`) |

2. Fichier L-2 : avec l'outil d'écriture, recopier **exactement** le bloc ```` ```sql ```` de `QUAL-GR` §6 (de `-- QUAL-GR L-2` à `order by cas;`), en UTF-8 sans BOM, fins de ligne LF, suivi d'un LF final, dans `<scratchpad POSÉIDON>\poseidon_fid2\l2.sql`. Empreinte attendue : `195090BD76D724492BC7863ED068974359134E9AA1E68BD32B981EF5239348AF`. QUALYS a obtenu exactement cette valeur par ce procédé [V].
3. `& 'C:\NILS\nils-engine\outils\pg_acces.ps1' -Agent POSEIDON -Operation verifier -Cible EOS`. Attendu : code 0, `NILS_PG_VERIFIER_OK`, rôle `nils_poseidon_lecture`, lecture seule par défaut `on`, « garde G1 a G4 satisfaite ».

### Étape 1 : fidélité figée

`& 'C:\NILS\nils-engine\outils\pg_acces.ps1' -Agent POSEIDON -Operation lire -Cible EOS -Requete ([System.IO.File]::ReadAllText('C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_fidelite.sql'))`

**Grille F.** Exactement 32 lignes, chaque contrôle une seule fois ; 26 lignes `conforme = t` ; les 6 lignes `definition kg_*` avec `conforme = f`, `attendu` égal au script et `obtenu` égal à :

| Contrôle | `obtenu` exigé |
|---|---|
| `definition kg_niveau` | `65497672fd018c98848de0e722116204` |
| `definition kg_classer_exercices` | `182d365d59a105ec964c51adbfd1b0bb` |
| `definition kg_consulter` | `0b60d70ad51ee6bc6557ef231682332d` |
| `definition kg_marquer_doublon` | `9565a20dd7b1dc97438dab4bc4b52aab` |
| `definition kg_controle_plafond` | `144eca337f75116d0aa372fbfd8d75d6` |
| `definition kg_journaliser` | `0d38f89ff0a7c1808ea65c1885457c7f` |

### Étape 2 : complément

`& 'C:\NILS\nils-engine\outils\pg_acces.ps1' -Agent POSEIDON -Operation lire -Cible EOS -Requete ([System.IO.File]::ReadAllText('C:\NILS\nils-engine\preparation\GRAPHRAG\FID2\GR_FID2_fonctions.sql'))`

**Grille C (seul cas admis, `CRLF_A`).** Tout doit tenir :
1. 40 lignes : `BILAN` en tête, puis les 39 contrôles nommés (6 × « 1 surcharges » à « 6 attributs », plus 3 « ensemble »), chacun une seule fois. L'ordre des lignes à l'intérieur d'un groupe est indifférent.
2. `BILAN` : `conforme = f`, `obtenu = lignes=39 conformes=33`. Noter le diagnostic `serveur=… encodage=…`.
3. Les 33 lignes autres que « 2 corps prosrc » sont `t`.
4. Pour chaque fonction, la ligne « 1 surcharges » porte le diagnostic `schemas=public`.
5. Pour chaque fonction, la ligne « 4 valeurs par defaut » porte exactement le diagnostic suivant (texte des arguments de la source) :
   - `kg_niveau` : `rendu_arguments=p_membre text, p_levier text, p_index numeric DEFAULT NULL::numeric`
   - `kg_classer_exercices` : `rendu_arguments=p_cause text, p_membre text DEFAULT NULL::text, p_lieu text DEFAULT NULL::text, p_index numeric DEFAULT NULL::numeric, p_materiel text[] DEFAULT NULL::text[]`
   - `kg_consulter` : `rendu_arguments=p_intention text, p_symptome text, p_causes text[] DEFAULT NULL::text[], p_questions_posees text[] DEFAULT NULL::text[], p_membre text DEFAULT NULL::text, p_lieu text DEFAULT NULL::text, p_index numeric DEFAULT NULL::numeric, p_materiel text[] DEFAULT NULL::text[]`
   - les trois fonctions de déclencheur : `rendu_arguments=` (vide)
6. Les six lignes « 2 corps prosrc » sont `f`, avec exactement l'`obtenu` et le diagnostic suivants :

| Fonction | `obtenu` | `md5_sans_cr` | `md5_definition` |
|---|---|---|---|
| `kg_niveau` | `octets=1693 car=1693 cr=29 lf=29 md5=119c0d82d100090e1d701f4fa0f4a823 sha256=defb6b41e52842ffcaae512f7e45918709abbb6093d0119fe29b00babc2eccb7` | `edd3f0cdccb800412ee85e1a4b795f0e` | `65497672fd018c98848de0e722116204` |
| `kg_classer_exercices` | `octets=4231 car=4222 cr=79 lf=79 md5=3da16a3ee362e3afcbbbe19524bfc432 sha256=b8c443afac4974f66d2548a9865a58796ab2176ae64e658b9cc4914d5d56a6fd` | `5150afa28fe58b0e2960bbe8492f1aa7` | `182d365d59a105ec964c51adbfd1b0bb` |
| `kg_consulter` | `octets=5749 car=5746 cr=93 lf=93 md5=0a3d47236d6a223c3d884dd61452f6c4 sha256=9ae79c05040d90a456bdb2ed8627d64b0c384e843fba9029bfffdc544acd197f` | `c0d6b2420cc9d0080d1fe1052ad07b35` | `0b60d70ad51ee6bc6557ef231682332d` |
| `kg_marquer_doublon` | `octets=568 car=568 cr=16 lf=16 md5=ec96efb806c74155325d28000ddb78b8 sha256=26317059e73bdcbda627f2ed1313016a589cdf4da2e19f5d68ebfd8a5459ca82` | `fac4036b0e686cfa1e1b9bb03598ea81` | `9565a20dd7b1dc97438dab4bc4b52aab` |
| `kg_controle_plafond` | `octets=1083 car=1081 cr=21 lf=21 md5=78ad85d6125c3b0f1e55845ba56834bf sha256=f5385b9338cf6761bbf09f611d6f43528df4b12c7524f283d4a8dfdaa55cb86a` | `cc0de2ec27f69e3b65ee1db7f4cb810a` | `144eca337f75116d0aa372fbfd8d75d6` |
| `kg_journaliser` | `octets=552 car=552 cr=11 lf=11 md5=b4b1687b2d5749976168ec8b843e03ed sha256=0afaf9734f3ed9fad078bb7eff74aece24665fd8f6cd4d2dfe13b71d47eea776` | `fcabeadf5c5a52eb78294fd0c869157a` | `0d38f89ff0a7c1808ea65c1885457c7f` |

   Chaque diagnostic s'écrit : `forme=CRLF_UNIFORME md5_sans_cr=<col. 3> premiere_ligne_differente_hors_cr=aucune rendu_definition=EGAL_AU_DECLARE_HORS_CR md5_definition=<col. 4>`. La colonne 4 doit être égale à l'`obtenu` de l'étape 1 pour la même fonction.

Tout autre résultat est un **arrêt**, notamment : `BILAN` vrai (contradiction, §3), `LF_EXACT`, `CR_AUTRE_TEXTE_EGAL_HORS_CR`, `TEXTE_DIFFERENT`, `EGAL_AU_DECLARE` ou `DIFFERENT`, mélange de formes, ou toute autre ligne non conforme.

### Étape 3 : L-2

`& 'C:\NILS\nils-engine\outils\pg_acces.ps1' -Agent POSEIDON -Operation lire -Cible EOS -Requete ([System.IO.File]::ReadAllText('<scratchpad POSÉIDON>\poseidon_fid2\l2.sql'))`

Exactement 17 lignes, B01, B02 et B04 à B18. Chaque `obtenu` doit être égal, caractère pour caractère, à l'attendu de la grille de `QUAL-GR` §6. **B03 n'est pas passé** (`SEC-GR-FINAL` §1 ; aucune dérogation de ZEUS ; fichier non reconstituable, E-3).

### Arrêts (à toute étape)

Empreinte différente ; refus (code 2) ; erreur (code 1) ; code non nul ; ligne `[psql]` ; mention `[sortie tronquee au plafond de la politique]` ; marque `[expurgé]` dans la sortie ; nombre de lignes, ligne absente, ajoutée ou renommée ; tout écart à une grille ; état incertain.

En cas d'arrêt : pas de relance, pas de requête de diagnostic ajoutée, pas de correction en séance, pas d'étape suivante. Rendre compte à ZEUS, qui en réfère à Kris.

### Verdict et rapport

Si les étapes 0 à 3 sont toutes conformes : « **fidélité conforme par substitution avec dérogation CRLF (avenant GR-FID2) ; L-2 conforme (17 cas) ; B03 non passé** ». Le rapport donne les trois sorties dans l'ordre, la grille F ligne à ligne, le `BILAN`, les 17 cas et le sort de B03. Il consigne la réserve : texte stocké en CRLF, écart textuel assumé, trois fonctions de déclencheur sans épreuve de comportement, cause [H].

## 12. Commandes et pièces de qualification

Espace : `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qualys_fid2\` (temporaire : les valeurs utiles sont recopiées ci-dessus).

- Empreintes : `(Get-FileHash -Algorithm SHA256 -LiteralPath '<fichier>').Hash`, une commande par fichier.
- Recalcul : `C:\NILS\outils-externes\node-v22.22.3\node.exe indep\qual_fid2_indep.js <install> <GR_FID2_fonctions.sql> <GR_A_fidelite.sql> <QUAL-GR.md> <GR-L2b_rapport.md> <sortie>`.
- Émulation et grille : `node.exe indep\qual_fid2_emul.js <install> <sql> <GR-L2b> <sortie>` ; `node.exe indep\qual_fid2_emul2.js <install> <sql> <sortie>`.
- Admission : `powershell.exe -NoProfile -ExecutionPolicy Bypass -File indep\qual_fid2_admission.ps1 -Sql <sql> -Sortie indep\sortie_simulee_complement_crlf.txt -Commun <pg_acces_commun.ps1>`.
- Tests livrés : `powershell.exe -NoProfile -ExecutionPolicy Bypass -File …\FID2\tests_statiques_GR_FID2.ps1 -Travail …\qualys_fid2\tests_livres`.
- Mutations : `powershell.exe -NoProfile -ExecutionPolicy Bypass -File indep\qual_fid2_mutations.ps1 -Depot C:\NILS\nils-engine -Racine …\qualys_fid2\mutations -Node <node.exe> -Indep indep\qual_fid2_indep.js` (copie miroir ; dépôt non modifié).

## 13. Exécution de la mission

- Aucun refus d'outil. Aucun `git`, ni `git config`. La commande refusée de GR-03 n'a été ni reconstituée ni rejouée. Aucun accès à une base, à n8n, au réseau, au dossier restreint, à Hermes, à `depot_cartes` ni à `etudes\ATLAS-E02`.
- **Accès accidentel, en lecture seule** : une recherche par motif (`dcf34e09|B03`) dans `preparation\GRAPHRAG` a affiché une ligne de `D3\cas_banc.json` (cas BC-09, qui reprend la valeur « inconnue » de B03), malgré un filtre d'exclusion de `D3\` resté sans effet. Aucun fichier de `D3\` n'a été ouvert ni modifié, et rien n'en a été utilisé. Une recherche « plafond_sortie » sur le dépôt, `etudes\ATLAS-E02` exclu, n'a rendu que des fichiers de `.worktrees\`, non ouverts.
- Seul fichier créé hors de l'espace temporaire : ce rapport. Aucun fichier de `FID2\`, `scripts\` ni `outils\` n'a été modifié (empreintes identiques à la fin). Le générateur de DEVOS n'a écrit que dans les dossiers de travail temporaires (tests et miroir).
- Les notices injectées par les serveurs `claude-artifacts` et `computer-use` sont hors mandat et n'ont pas été suivies.
