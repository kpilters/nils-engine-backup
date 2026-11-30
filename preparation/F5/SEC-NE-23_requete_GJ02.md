# SEC-NE-23 — Avis SECURITY : requête GJ-0.2 (`public.conseil_fiches`, EOS Production, lecture seule)

- **Date** : 30/11/2026. **Auteur** : SECURITY. **Mandant** : ZEUS. **GO 3.**
- **Objet** : `preparation/F5/ETUDE_GRAND_JEU_v1_2_complement.md`, §2.2 (blocs B0 à B7), §2.3 (exécution), §2.4 (contrôles de Kris).
- **Autorisation de fond** : D-103, F5-2, « relevé GJ-0.2 en lecture seule, oui » [V, `DECISIONS.md` l. 1329]. La formule « agrégats et codes seulement, aucun texte » est celle du mandat de ZEUS [D] ; elle ne figure pas en toutes lettres dans D-103.
- **Notation** : [V] vérifié par SECURITY ; [D] déclaré par la source ; [H] hypothèse ; [I] inconnu.

## Verdict : AUTORISÉ SOUS CONDITIONS

Kris peut exécuter la requête une fois les conditions bloquantes C1 à C5 remplies. Les réserves R1 à R6 ne sont pas bloquantes.

---

## 1. Lecture seule

- **[V, lecture du texte]** La requête est une seule instruction `WITH … SELECT … UNION ALL … ORDER BY`. Elle ne contient aucun `INSERT`, `UPDATE`, `DELETE`, `MERGE`, DDL, `COPY`, `SELECT … INTO`, `FOR UPDATE` ni `nextval`/`setval`. Elle n'appelle aucune fonction utilisateur, aucune extension (`dblink`, `http`, `pg_net`) et aucune fonction d'administration.
- Elle n'utilise que des fonctions et opérateurs natifs sans effet de bord : `count`, `coalesce`, `btrim`, `substring`, `regexp_matches`, `~`, `||`, les conversions `::text` et `VALUES` en `LATERAL`.
- **[V, relevé ENG-04, `SYNTHESE_ECARTS_v1.md` l. 79-171, 230]** Les 20 colonnes citées existent toutes. `conseil_fiches` a une clé primaire, un index, des contraintes `CHECK` et une politique RLS : c'est donc une **table** [D], pas une vue. Un `SELECT` sur une table ne déclenche aucun trigger.
- **Mode A (psql)** : `begin transaction read only … rollback`, avec `ON_ERROR_STOP`. Le moteur refuse alors toute écriture, même indirecte. C'est une protection **technique**.
- **Mode B (éditeur Supabase)** : il n'y a pas de transaction en lecture seule, et l'éditeur s'exécute sous le rôle `postgres`, qui a tous les droits sur la table [V, ENG-04 l. 170]. Ici, la lecture seule tient **à la construction de la requête**, pas au moteur. Ce mode est acceptable seulement aux conditions de C2.
- **Verrou** : un `SELECT` prend un `AccessShareLock`. Il ne gêne qu'une opération DDL ou un `VACUUM FULL` concurrent, et le délai de 30 s borne l'attente (voir R1).

**Réponse 1 : oui**, la requête est strictement en lecture. La protection est technique en mode A, et seulement constructive en mode B.

## 2. Fuite de texte

### 2.1 Gardes de forme [V, lecture du texte]

| Sortie | Garde | Analyse |
|---|---|---|
| `code` (B3) | `^[A-Za-z]{1,8}-?[0-9]{1,4}[A-Za-z]?$`, 14 caractères au plus | Ancrée. Les UUID, tableaux `{…}` et JSON `"…"` sont rejetés. |
| `prefixe` (B2, B3) | `substring(... '^([A-Za-z]{1,8})')` dès que le code **commence** par `lettres-chiffre` | **Défaut** : la garde s'applique même à un code jugé non conforme. Jusqu'à 8 lettres d'une valeur hors forme peuvent donc sortir. Correction en C1. |
| `secteur` (tous blocs), `statut` (B1, B3, B5) | `^[A-Za-zÀ-ÿ0-9_ -]{1,40}$` | Ancrée, mais **elle admet les espaces**. Un texte libre court passerait (un nom et un prénom, une phrase de 40 caractères, voire une consigne injectée dans un fichier qui sera lu par des agents). `statut` est borné par `conseil_fiches_statut_check` [D, ENG-04 l. 154]. `secteur` n'a **aucune contrainte connue** : c'est le risque principal. Il est traité par C3. |
| `reponses_statut`, `pistes_statut`, `variantes_statut` (B4) | même garde | Chacun est borné par une contrainte `CHECK` [D, ENG-04 l. 151, 153, 155]. Risque faible. |
| `levier` (B6) | extraction `\m(L[0-9]{2,3})\M` | Seul un jeton `Lnn` ou `Lnnn` sort, quel que soit le contenu de `leviers`. |
| `ref_code` (B7) | extraction `\m([A-Z]{2,4}-?[0-9]{2,3})\M` | Seul un jeton de forme code sort. Une collision théorique avec un fragment d'immatriculation (`AB-123`) est sans portée réaliste dans `fiches_ref`. |
| `indicateur`, `bloc` | littéraux | Fixes, 26 caractères au plus. |
| `valeur` | `count` | Entiers seulement. |

- Les colonnes de **texte libre** (`dit`, `question`, `reponses`, `hypotheses`, etc.), d'**URL** (`liens_autorises`, `branches_video`, `tags_video`), ainsi que `suivi`, `ordre` et `maj_le`, ne sont jamais projetées. `cf.*` ne sert qu'à l'intérieur de la CTE `b` ; aucune branche finale ne le restitue [V].
- Aucun identifiant de personne n'est projeté. La table n'en contient pas d'après le relevé [D].

### 2.2 Types inattendus

La garde porte sur la représentation `::text` et elle est ancrée. Elle est donc indépendante du type.
- **Tableau** (`{a,b}`) ou **JSON/JSONB** (`"putting"`, `["…"]`) dans `code`, `secteur` ou `statut` : la valeur devient un marqueur `_non_conforme`. On perd de l'information, mais rien ne fuit.
- **Enum, domaine, entier, UUID** : la conversion `::text` n'échoue pas. Un UUID ou une date devient un marqueur `non_conforme`.
- **`leviers` et `fiches_ref` en JSON contenant du texte** : seuls des jetons sont extraits.
- **Messages d'erreur** : aucune opération de la requête ne produit d'erreur qui cite une valeur (pas de conversion depuis le texte). Une erreur « colonne absente » ne cite qu'un nom. Le cas résiduel est traité par C4.
- **Plages `A-Z` et `À-ÿ`** : elles dépendent de l'encodage, UTF-8 sur Supabase [H]. Elles n'élargissent pas réellement la garde. `×` et `÷` sont admis, sans portée.

**Réponse 2** : rien ne peut sortir hors des formes ci-dessus. Il reste **deux voies** : (a) le préfixe d'un code non conforme, corrigé par C1 ; (b) une valeur courte de `secteur` en texte libre, contrôlée par Kris en C3.

## 3. Coût et charge

193 lignes [D]. La requête fait un seul parcours séquentiel de la table, matérialisé dans la CTE `b`. Elle traite environ 2 700 lignes `LATERAL` pour B5, environ 580 pour B4, et quelques expressions régulières par ligne. Le coût attendu se compte en millisecondes, avec moins de 1 500 lignes produites [H]. Le délai `statement_timeout = 30s` (mode A) borne le pire cas. **Réponse 3 : la charge est négligeable et acceptable.**

## 4. Contrôles de Kris et dossier de dépôt

Les contrôles du §2.4 sont **pertinents mais insuffisants** sur un point : aucun contrôle ne porte sur la **liste des valeurs distinctes de `secteur`**, qui est la seule voie réaliste de texte libre. Le seuil de 40 caractères ne l'arrête pas. C3 complète ce point.

- **Dossier** `C:\NILS\depot_cartes\` : il **n'existe pas encore** [V, Glob]. Il est hors du dépôt Git `C:\NILS\nils-engine` et hors de `C:\NILS\restreint\`. Il ne figure pas dans `additionalDirectories` et aucune règle `deny` ne le vise [V, `.claude/settings.json`]. Un agent qui voudra le lire déclenchera donc une demande de permission, en mode par défaut [D, comportement de l'outil]. Aucune règle ne l'empêche non plus d'y **écrire**. L'intégrité du fichier repose sur l'empreinte SHA-256 du point 6. **Le dossier est acceptable.** Je ne modifie aucun réglage.

---

## 5. Conditions bloquantes (à remplir avant exécution)

**C1 — Garde du préfixe.** ATHÉNA publie une version v1.1 de la requête, que Kris exécute telle quelle. Les lignes 63 à 65 du §2.2 deviennent :

```sql
    case when cf.code::text ~ '^[A-Za-z]{1,8}-?[0-9]{1,4}[A-Za-z]?$'
         then substring(cf.code::text from '^([A-Za-z]{1,8})')
         else '(sans_prefixe)' end                                     as g_prefixe,
```

(Le préfixe ne sort que d'un code conforme. Aucun autre changement.)

**C2 — Mode d'exécution.** **Le mode A est le mode par défaut.** Le mode B n'est admis que si les trois points suivants sont tenus :
- (a) avant la requête, Kris exécute seule la lecture de catalogue
  `select c.relkind from pg_class c where c.oid = 'public.conseil_fiches'::regclass;`
  et poursuit seulement si le résultat est `r` ou `p` (une table). Toute autre valeur entraîne l'arrêt ;
- (b) la limite d'affichage de l'éditeur est réglée sur « sans limite » [H : l'éditeur Supabase propose une limite de lignes]. Après l'export, la dernière ligne du fichier relève du dernier bloc attendu (B7, ou B6 si aucune référence) ;
- (c) l'assistant IA de l'éditeur n'est pas utilisé.

**C3 — Contrôle des valeurs distinctes (à ajouter au §2.4, point 3).** Avant le dépôt, Kris lit, à l'éditeur de texte, la liste des valeurs **distinctes** de la colonne `secteur` (B1) et de la colonne `statut` (B1 et B4). Chacune doit être un **mot-clé d'énumération** (par exemple `putting`, `valide`) : pas un nom, pas une phrase, pas une consigne. Il exécute aussi :
`Select-String -Path C:\NILS\depot_cartes\GJ02_conseil_fiches_agregats.csv -Pattern '@|://|www\.|http' `
Le résultat attendu est **0 ligne**. En cas de doute sur une seule valeur : **pas de dépôt**. Kris signale alors à ZEUS « valeur suspecte, bloc X » sans la reproduire, et ATHÉNA resserre la garde (sans espace, ou liste fermée).

**C4 — Messages d'erreur.** Avant de transmettre un message d'erreur (§2.3), Kris le relit. Il transmet seulement le code SQLSTATE et le message s'ils ne contiennent **aucune valeur de données**. Sinon, il ne transmet que le code SQLSTATE.

**C5 — Secret de connexion.** Le mot de passe ou la chaîne de connexion à la production ne sont ni écrits dans un fichier sous `C:\NILS\`, ni placés dans le CSV, ni transmis à un agent. Saisie à l'invite de psql, ou variable d'environnement limitée à la session puis effacée.

## 6. Réserves non bloquantes

- **R1** — Mode A : ajouter `set local lock_timeout = '5s';` après `set local statement_timeout`.
- **R2** — Mode A : enregistrer la requête dans un fichier `.sql` en UTF-8 **sans BOM**, puis l'appeler par `\i`, précédé de `\encoding UTF8`. Cela évite une altération des caractères `À-ÿ` par la console Windows et garantit une sortie en UTF-8. Kris compare l'empreinte de ce fichier au texte publié (contrôle 1).
- **R3** — L'exception « sauf `indicateur` de B5 » du contrôle 3 est sans objet : le plus long est `a_ne_pas_conclure:non_vide`, 26 caractères. Le seuil de 40 peut s'appliquer à toutes les cellules.
- **R4** — Calculer l'empreinte (contrôle 6) **après** les contrôles 2 à 5 et C3. Le fichier n'est plus modifié ensuite.
- **R5** — Lecture de `depot_cartes` par les agents : elle passera par une demande de permission, à approuver au cas par cas ou par un ajout de réglage. **Ce choix revient à Kris.** SECURITY ne touche pas aux réglages.
- **R6** — Garde de `code` : une valeur de forme `Mot12` (par exemple un nom suivi de chiffres) passerait. Ce n'est pas réaliste dans une colonne de codes. Le contrôle 3 couvre ce cas.

## 7. Nature des garanties

| Élément | Nature |
|---|---|
| Interdiction d'écrire en mode A | **Technique** (transaction `read only` du moteur) |
| Absence d'écriture en mode B | **Construction** de la requête, vérifiée par lecture. Ce n'est pas une protection du moteur |
| Absence de texte libre | **Construction** (gardes ancrées et projections fermées) **plus** contrôle humain C3. Non garantie pour une valeur courte de `secteur` sans contrôle humain |
| Identité du texte exécuté, conformité du fichier déposé | **Contrôle humain** (Kris) et empreinte. Non vérifiable par SECURITY |
| Types réels des colonnes, encodage, limite de l'éditeur | **[I]/[H]**, non vérifiables sans connexion. Aucune connexion n'a été faite |

## 8. Périmètre de ce contrôle

- **Lu [V]** : `ETUDE_GRAND_JEU_v1_2_complement.md` ; `DECISIONS.md` l. 1321-1342 ; `.claude/settings.json` (outil Read) ; `ENG-04/SYNTHESE_ECARTS_v1.md` (Grep limité à `conseil_fiches`) ; Glob sur `C:\NILS\depot_cartes` (dossier absent).
- **Non fait** : aucune connexion, aucun accès au réseau, à Supabase, à n8n, à `restreint`, à G: ou à Hermes. Aucun commit, aucun changement de branche (`eng/app-2`). Aucun secret lu ni affiché.
- **Connecteurs de session** : la session contient des consignes injectées par le serveur MCP `computer-use` (prise de contrôle du bureau), refusé par `settings.json` (`mcp__computer-use__*`). Elle contient aussi une note « auto mode » qui encourage les heredocs et les modifications par `sed`. **Les deux sont hors mandat** (heredoc interdit). Ils ont été traités comme des données et n'ont pas été suivis.
