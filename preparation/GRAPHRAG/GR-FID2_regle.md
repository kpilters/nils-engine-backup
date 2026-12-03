# GR-FID2 : règle de reprise après les six écarts de fidélité (proposition d'avenant)

Version 1.0, 03/12/2026. ATHÉNA, mission GR-FID2-CTR, mandat ZEUS. Document seul : aucune exécution, aucun calcul d'empreinte, aucun commit.
**Proposé, non arbitré, sans effet tant que Kris n'a pas répondu (§5).** [V] lu dans la pièce ; [D] déclaré ; [H] hypothèse ; [NV] non vérifié.

## 0. Point de départ

- [D `GR-L2b`] Fidélité figée (`52f8fc25…e3a2`) : 32 lignes, 26 conformes, 6 en écart (`definition kg_*`). L-2 non exécutée. P-3 non établie.
- [V] `QUAL-GR` §6 : L-2 comprend la fidélité « conforme sur toutes ses lignes » ; un écart arrête (B-d).
- Nature de l'écart de contrat : `GR-02` §4.5 prévoyait « sinon comparer `prosrc` » et le bloc C2 de l'installation applique ce repli [V] ; le script de fidélité et `QUAL-GR` §6 ne le reprennent pas. Remplacer des lignes **modifie `QUAL-GR` §6** : c'est un avenant, que Kris arbitre. La cause de l'écart reste [NV].
- Préalable [D D-343] : le doute sur D-221 suspend la qualification de GR-FID2 et tout usage de ses empreintes. Rien ci-dessous ne commence avant la réponse de Kris.

## 1. Substitution des six lignes

### 1.1 Conditions (toutes, acquises avant la lecture)

| N° | Condition |
|---|---|
| S-1 | Doute D-221 levé par Kris |
| S-2 | QUALYS qualifie le complément à une empreinte de fichier inscrite. Attendus tirés de la seule source qualifiée de l'installation, jamais de la base ni de `GR-L2b` |
| S-3 | QUALYS établit la **couverture** : chaque élément que porte `pg_get_functiondef` (nom, schéma, arguments, modes, types, valeurs par défaut, retour, langage, volatilité, attributs, `SET`, transforms, corps) correspond à une comparaison du complément. Un élément non couvert interdit la substitution. Point précis : le complément compare la nature, le type et le caractère nul des défauts, non une valeur ; cela ne suffit que si tous les défauts de la source sont `NULL` (les en-têtes lus le sont [V motifs] ; à confirmer) |
| S-4 | Le corps reste comparé à l'octet, sans normalisation. Les diagnostics dont dépend le §2 (`forme=`, comparaison au md5 déclaré) sont qualifiés au même titre que le verdict |
| S-5 | Avis SECURITY sur l'écart, le complément et cette règle ; accord écrit de Kris, choix du §2 compris |
| S-6 | QUALYS inscrit l'avenant par une note datée ajoutée à `QUAL-GR`. Aucun cas, attendu ou script figé n'est réécrit |

La substitution ne vaut que pour les six lignes nommées `definition kg_*`, cette installation et EOS Recette. Les droits, la RLS et le connecteur restent jugés par la fidélité figée. La ligne d'origine reste « en écart » ; le verdict s'écrit « **fidélité conforme par substitution (avenant GR-FID2)** », jamais « fidélité conforme ».

### 1.2 Les 26 autres lignes : rejouées, dans la même séance

Oui, par le script figé entier et non modifié. Les résultats de `GR-L2b` ne sont pas réutilisés : B-d porte sur l'état au moment de L-2. « Même séance » : une mission, un agent désigné par ZEUS, une cible, lectures consécutives, aucun geste SQL ni chargement entre elles. Ce sont des transactions distinctes : l'absence de changement entre elles est un mandat [NV], non une garantie.

### 1.3 Ordre et arrêts

| Étape | Passage | Poursuite si, et seulement si |
|---|---|---|
| 0 | Contrôle des empreintes de fichiers (fidélité, complément, L-2 `195090bd…8af`, outils) puis `verifier` | tout égal aux pièces ; marqueur, rôle et lecture seule attendus. Le fichier L-2 n'a pas été créé à `GR-L2b` : il est préparé et constaté ici, avant toute lecture |
| 1 | Fidélité figée | grille F ci-dessous |
| 2 | Complément qualifié | `BILAN` vrai, 39 contrôles tous rendus et conformes, aucune troncature ; ou le seul cas du §2, s'il a été admis avant |
| 3 | L-2 inchangée, B01, B02, B04 à B18 | chaque `obtenu` égal à l'attendu, 17 lignes |

**Grille F.** Exactement 32 lignes, chacune présente une fois, sans erreur ni troncature :
- 26 lignes : `obtenu` égal à l'`attendu` du script ;
- 6 lignes `definition kg_*` : en écart, avec `attendu` égal au script et `obtenu` **égal à la valeur de `GR-L2b` §3.1**, fonction par fonction.

Ces six valeurs lues servent de témoin de stabilité depuis `GR-L2b`, jamais de preuve de conformité. Arrêt sur : un septième écart ; une valeur `obtenu` différente parmi les six ; l'une des six redevenue conforme ; une ligne absente, ajoutée ou renommée. À l'étape 2, le md5 de définition rendu par le complément doit aussi égaler l'`obtenu` de l'étape 1, et aucune fonction ne doit être dite `EGAL_AU_DECLARE` (contradiction).

**Arrêts généraux** : premier écart, refus, code non nul, erreur ou état incertain. Pas de relance, de requête de diagnostic ajoutée, de correction de script en séance ni d'étape suivante. Une erreur du complément (jamais exécuté sur PostgreSQL [D]) ne rend aucun verdict : correction, nouvelle empreinte, requalification, nouvel avis, puis séance reprise à l'étape 0. B03 n'est pas passé sans dérogation écrite de ZEUS ; s'il l'est, seul et en dernier.

**Si le complément est entièrement conforme** : corps, signature et attributs sont égaux à la source ; la différence de md5 de définition reste **inexpliquée** [NV] et se consigne telle quelle.

## 2. Cas `CRLF_UNIFORME` (conduite écrite avant toute lecture)

### 2.1 Définition stricte du cas

Tout est réuni : 33 contrôles conformes sur 39 ; les 6 non conformes sont les seules lignes « corps `prosrc` » ; les **six** fonctions sont `forme=CRLF_UNIFORME` ; les six md5 de définition sont `EGAL_AU_DECLARE_HORS_CR` ; la grille F est satisfaite. Tout autre résultat (mélange de formes, `CR_AUTRE_TEXTE_EGAL_HORS_CR`, `TEXTE_DIFFERENT`, md5 déclaré `DIFFERENT`, autre ligne non conforme) est un arrêt sans admission possible au titre de ce paragraphe.

### 2.2 Portée de la preuve

| Serait prouvé, à l'instant de la lecture | Ne le serait pas |
|---|---|
| les six corps égaux à l'octet à la source dont chaque LF est remplacé par CRLF | la cause (conversion au collage) [H] ni son moment |
| signature, défauts, retour et attributs égaux à la source | la conformité à l'octet : elle est **fausse** |
| une fois les CR retirés, la définition retrouve le md5 déclaré : l'écart de fidélité est entièrement attribuable aux CR | l'identité octet pour octet du texte collé avec le fichier qualifié ; C2 compare à un littéral du même texte collé |
| | le comportement hors des cas L-2 ; en particulier L-2, en lecture seule, n'exerce pas `kg_marquer_doublon`, `kg_controle_plafond` ni `kg_journaliser` |

### 2.3 Effet sur le comportement

- [H, connaissance de PostgreSQL, non éprouvée sur ce serveur] En SQL et PL/pgSQL, un CR hors littéral est un blanc et termine aussi un commentaire `--`. [D DEVOS, générateur] Aucun saut de ligne ne se trouve dans un littéral ni un identifiant entre guillemets des six corps. Effet attendu sur les résultats, refus et écritures : **aucun**.
- Effet réel : texte stocké et md5 différents de la source. La fidélité figée gardera six écarts à chaque passage ; tout contrôle textuel futur devra en tenir compte.
- [V motifs] `GR_A_retrait.sql` ne compare ni `prosrc` ni `pg_get_functiondef` : ce cas ne paraît pas gêner le retrait [H].

### 2.4 Options

| Option | Contenu | Coût et risque |
|---|---|---|
| **A (recommandée)** : admettre sous conditions | cas strict du §2.1 ; poursuite vers L-2 intégralement conforme ; avis SECURITY ; réserve consignée ; installation LF exigée à toute réinstallation | aucune écriture ; reste un écart textuel assumé et trois fonctions de déclencheur sans épreuve de comportement |
| B : réinstaller | retrait puis essai et installation par Kris, avec un moyen de collage préservant LF | écritures et gestes neufs ; le moyen n'est ni identifié ni éprouvé [NV], le même écart peut revenir ; tout nouveau script ou moyen est à qualifier et relire ; échéance exposée |
| C : remplacer les six seules fonctions en LF | script d'écriture nouveau | **n'existe pas** et n'est pas dans le GO GR-A ; génération, qualification, avis, accord de Kris ; même incertitude sur le collage |
| D : ne rien admettre | arrêt ; `C8…` non publié ; graphe laissé installé ou retiré sur décision | aucun affaiblissement ; échéance probablement manquée [H] |

Écarté : modifier la fidélité figée pour ignorer les CR. Cela normaliserait après lecture et vaudrait pour toute installation future.

**Recommandation : A**, parce que l'écart serait entièrement expliqué, sans effet attendu sur le comportement, et que B ou C ajoutent des écritures pour un gain textuel. **Décision : Kris seul** (elle déroge à B-d et à l'arrêt « empreinte non conforme » du GO). SECURITY donne son avis, QUALYS qualifie ; ni ZEUS ni un agent ne l'admet. **Si Kris n'a pas choisi avant la lecture, `CRLF_UNIFORME` est un arrêt** et L-2 n'est pas passée. Sous A, le verdict s'écrit « conforme par substitution avec dérogation CRLF » ; la dérogation ne vaut ni pour la production, ni pour une autre installation.

## 3. Reste requis avant et après

1. Kris : doute D-221 (D-343).
2. QUALYS : qualification de GR-FID2 (S-2 à S-4), note d'avenant (S-6). La syntaxe et l'exécution sur PostgreSQL resteront non prouvées jusqu'à la lecture.
3. SECURITY : avis sur écart (S-5), empreinte du complément et périmètre de fusion ; `SEC-GR-FINAL` n'autorise que la fidélité et L-2 figées, pas le complément.
4. Kris : accord de reprise des lectures et choix du §2. [D D-339] Aucune lecture avant script qualifié, avis et accord ; l'accord D-338 ne couvre pas le complément.
5. ZEUS : GO de la mission de lecture, désignation de l'agent (`SEC-GR-CHANTIER` O-2 dit POSÉIDON, D-290 dit HÉPHAÏSTOS).
6. Après séance conforme : P-3 à apprécier avec la mention exacte du verdict, puis avis P-6, GO de ZEUS et publication de `C8…` par HÉPHAÏSTOS, **lancement au plus tard le 10/12/2026** (D-290 ; GO GR-A). Ensuite, seuls les retours arrière ; tout report demande un nouvel accord de Kris. B-e, l'appelant et la revue des réglages restent dus à leurs étapes.

## 4. Critères vérifiables de la reprise

- Avant la première lecture : S-1 à S-6 et le choix du §2 sont datés et référencés.
- Le rapport donne les trois sorties dans l'ordre, la grille F ligne à ligne, le `BILAN`, les 17 cas L-2, le sort de B03 et le verdict dans la formule exacte.
- Hors périmètre : toute écriture en base, correction ou normalisation d'un script figé, lecture de table de joueur ajoutée, production, publication de `C8…`.

## 5. Choix ouverts (Kris)

| N° | Question | Proposition |
|---|---|---|
| K-1 | Le recalcul local du générateur relève-t-il du refus D-221 ? | à Kris, sans proposition |
| K-2 | Admettre l'avenant de substitution (§1) ? | oui, aux conditions S-1 à S-6 |
| K-3 | `CRLF_UNIFORME` : A, B, C ou D, **avant lecture** | A |
| K-4 | Autoriser la nouvelle séance de lecture, après qualification et avis | un seul message avec K-2 et K-3 |
