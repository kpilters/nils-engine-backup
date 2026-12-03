# pg_acces.ps1 : accès encadré à PostgreSQL de recette (PG-ACCES, SEC-NE-27, D-112)

Mission PG-ACCES, 30/11/2026. Mandant ZEUS, responsable DEVOS. PowerShell 5.1, fichiers ASCII. Aucun réseau hors de `psql`, aucun `node` ni `python`.

## À quoi ça sert

POSÉIDON travaille sur **EOS Recette** et **FanZone Recette** par deux rôles PostgreSQL dédiés, `nils_poseidon_lecture` et `nils_poseidon_ecriture`, via le client `psql` (outils clients PostgreSQL 17 seuls, sans service ni port). QUALYS utilise le même script en lecture seulement.

## Ce qui est technique, ce qui est un contrôle du script, ce qui est une règle de mandat

| Nature | Quoi |
|---|---|
| **Technique, côté base** (résiste à un script modifié) | **privilèges** des deux rôles (le rôle de lecture n'a que `USAGE` et `SELECT` : sa lecture seule repose sur ces privilèges), attributs `NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS`, `CONNECTION LIMIT`, `VALID UNTIL` (28/02/2027, non modifiable par le rôle), absence de ces rôles en production |
| **Contrôle du script** (valable tant que le script n'est pas modifié) | garde G1 à G4, liste fermée d'opérations, empreintes lues sur `main`, refus des `\`, environnement `psql` reconstruit, expurgation, journal ; **les délais** (`statement_timeout`, `lock_timeout`, `idle_in_transaction_session_timeout`) **et la lecture seule par défaut** (`default_transaction_read_only`) : ce sont des valeurs par défaut de session posées par `ALTER ROLE ... SET`, que toute session du rôle peut changer par `SET` (règle PostgreSQL [NV]), y compris pour le rôle de lecture. Le script les remet en `SET LOCAL` à chaque appel, refuse `SET`/`set_config` et `ALTER` en `synthetique` (P13), et la grille de qualification des fichiers refuse `ALTER ROLE` en `executer` (N13). Face à un script modifié ou à une connexion directe, ils ne sont pas une garantie de la base : ce sont des garde-fous contre l'erreur |
| **Règle de mandat** | qui lance le script ; le choix du rôle d'après `-Agent` (déclaratif) ; **QUALYS en lecture seulement** ; ne jamais lire ni recopier une donnée réelle (compte historique, compte réservé des bancs) |

Tout agent qui dispose de PowerShell peut techniquement exécuter le script, et le même compte Windows lit les mots de passe : c'est le risque R-A de SEC-NE-27, accepté par Kris. Une interdiction de mandat n'est jamais présentée comme une isolation technique.

## Fichiers

| Fichier | Rôle |
|---|---|
| `outils/pg_acces.ps1` | point d'entrée : six paramètres seulement |
| `outils/pg_acces_commun.ps1` | fonctions (garde, enveloppe, politique, expurgation, journal, verrou) |
| `outils/pg_acces_preparer.ps1` et `outils/pg_acces_preparer_commun.ps1` | préparation des paramètres de connexion, **lancée par Kris seul** (P18) |
| `outils/pg_acces/autorises.json` | liste des fichiers SQL autorisés, par empreinte ; **lue sur `main`** (vide à la livraison) |
| `preparation/AGENTS/pg_acces/` | SQL des rôles (un fichier par projet, retour arrière, arrêt d'urgence), politique modèle, tests, rapport, fiche de séance |

## Appel

```powershell
.\outils\pg_acces.ps1 -Agent POSEIDON -Operation verifier -Cible EOS
.\outils\pg_acces.ps1 -Agent QUALYS   -Operation lire -Cible FANZONE -Requete 'SELECT count(*) FROM public.nils_environnement_recette'
.\outils\pg_acces.ps1 -Agent POSEIDON -Operation executer -Cible EOS -Fichier .\M_01.sql -Essai
```

Paramètres : `-Agent POSEIDON|QUALYS`, `-Operation`, `-Cible EOS|FANZONE`, `-Fichier`, `-Requete`, `-Essai`. **Aucun** paramètre pour un hôte, un utilisateur, un mot de passe, un chemin de paramètres ou le chemin de `psql`.

| Opération | Rôle | Contenu | Particularités |
|---|---|---|---|
| `verifier` | lecture | aucun (garde seule) | QUALYS permis |
| `verifier_ecriture` | écriture | aucun (garde seule) | POSÉIDON seulement. Ajout de DEVOS à P5, entériné par ZEUS : c'est la seule façon de contrôler le second rôle (SEC-NE-27 §3.3). Se termine, comme `verifier`, par `ROLLBACK` |
| `lire` | lecture | `-Requete` | `BEGIN READ ONLY`, toujours `ROLLBACK`, sortie tronquée au plafond de la politique ; QUALYS permis |
| `executer` | écriture | `-Fichier` | empreinte sha256 des octets exacts présente dans `autorises.json` **sur `refs/heads/main`**, bonne cible ; migration : retour arrière listé |
| `synthetique` | écriture | `-Requete` | DML seulement (refus de `CREATE`, `ALTER`, `DROP`, `GRANT`, `REVOKE`, `TRUNCATE`, `COPY`, `DO`, `CALL`, `SECURITY`, `OWNER`, `EXECUTE`) ; `ON CONFLICT DO NOTHING` et `DO UPDATE` sont admis |

`-Essai` (`executer`, `synthetique`) : même enveloppe, terminée par `ROLLBACK`. Le journal indique `essai`.

Codes de sortie : 0 succès, 1 erreur technique, 2 refus (politique ou garde, avec un code `P..` ou `G1` à `G4`). Un seul processus à la fois (verrou).

## Ce que fait chaque appel

1. Lit la politique et les paramètres de connexion au chemin constant du sous-dossier `pg` du dossier restreint (rien de leur contenu n'est affiché).
2. Contrôle le service : utilisateur = rôle attendu (suffixe de référence admis), `sslmode=verify-full` avec le certificat du dossier (`require` seulement si la politique marque `tls_degrade`, journalisé comme réserve), aucune clé inattendue.
3. Refuse tout texte SQL qui contient `\` (méta-commandes `psql`), puis les mots de contrôle de transaction et constructions de P10. Un commentaire SQL (`--`, `/* */`, imbriqué compris) entre deux mots d'une construction compte comme un espace : `PREPARE/**/TRANSACTION` est refusé comme `PREPARE TRANSACTION`. Un `SET` en tête d'instruction est refusé (`UPDATE … SET` reste admis).
4. Lance `psql` par le chemin de la politique (version 16 au moins), avec un environnement **sans** variable `PG*` ni `PSQL*` héritée, puis seulement `PGSERVICEFILE`, `PGPASSFILE`, `PGREQUIREAUTH=scram-sha-256`, `PGCONNECT_TIMEOUT=15`, `PGAPPNAME=nils_pg_acces`. Arguments fixes : `-X -w -q -v ON_ERROR_STOP=1 -P pager=off -f - service=<nom>` ; le SQL passe par l'entrée standard.
5. Envoie dans **une seule transaction** : `BEGIN [READ ONLY]`, les trois délais en `SET LOCAL`, le diagnostic G4, la garde, le verdict du diagnostic (voir plus bas), une sentinelle (`SET LOCAL nils.enveloppe = <nonce aléatoire>`), le contenu, un bloc `DO` qui relit la sentinelle, puis `COMMIT` ou `ROLLBACK`. Avec `ON_ERROR_STOP`, un échec de garde empêche tout contenu. Si le contenu a fermé la transaction (par exemple un `END;`), la sentinelle a disparu : refus `ENVELOPPE` (code 2), **des écritures ont pu être conservées, même avec `-Essai`** ; POSÉIDON s'arrête et rapporte.
6. Expurge la sortie (sans tenir compte de la casse), **puis** la tronque, écrit une ligne de journal.

### `executer` : `BEGIN` et `END` dans un fichier listé

Pour `executer` seulement, et seulement après le contrôle de l'empreinte sur `main`, `BEGIN` et `END` ne sont plus refusés sur le texte brut (corps `plpgsql`, `DO`, `CASE … END`). Tous les autres motifs de P10 restent. À la place, un **résidu de niveau supérieur** est calculé (commentaires, littéraux, identifiants entre guillemets et corps `$tag$…$tag$` retirés) : est refusée toute instruction qui contient `BEGIN` (y compris `BEGIN ATOMIC` : écrire les corps entre `$…$`), ou qui a plus de `END` que de `CASE` (donc `END;` et `END TRANSACTION`). Une construction non refermée est refusée. `lire` et `synthetique` gardent le refus brut de `BEGIN` et `END`.

**Pour les auteurs de migrations (R-C5a)** : avant tout calcul du résidu, le texte du fichier est refusé (P10) si un `$` est précédé d'un **chiffre** ou d'un **caractère non ASCII** (par exemple `1$`, `é$`). Un `i` ou `I` avant `$` est aussi refusé (faux positif sûr, hérité de la même règle) : éviter les corps `$i$` et `$multi$` (toute étiquette qui finit par `i`) et les étiquettes qui finissent par un chiffre (`$a1$`), et choisir des étiquettes comme `$corps$` ou `$f$`. Cela vaut aussi dans un commentaire ou un littéral. `$1`, `$12` et `$$` restent admis.

### Garde (même transaction, avant le contenu)

- **G1** : `public.nils_environnement_recette` existe et n'est pas vide.
- **G2** : `current_user` est le rôle attendu.
- **G3** : l'objet d'identité de la cible existe et celui de l'autre projet n'existe pas (constantes de la politique).
- **G4** : le rôle n'a aucun des attributs `rolsuper`, `rolbypassrls`, `rolcreaterole`, `rolcreatedb`, `rolreplication` ; n'est membre d'aucun des dix rôles interdits ; n'a aucun privilège sur `auth.users`, `auth.identities`, `auth.sessions`, `storage.objects`, `vault.decrypted_secrets` ; n'a pas `EXECUTE` sur `net.http_post` ni `cron.schedule` (règle précisée par opération au paragraphe A-1 ci-dessous) ; n'a aucun droit d'écriture (ni `TRUNCATE`, `REFERENCES`, `TRIGGER`) sur `public.nils_environnement_recette`, `supervision.comptes_test`, `public.kg_reglage`, `supervision.ia_tarifs` ; n'a `CREATE` sur aucun schéma hors de la liste `creation` de la politique (liste vide pour le rôle de lecture). Chaque test d'objet seulement si l'objet existe. Si G4 échoue parce que `PUBLIC` a `CREATE` sur `public` ou des droits sur le marqueur, la garde n'est pas assouplie : c'est un point pour Kris.

### A-1 : `EXECUTE` ouvert à `PUBLIC` toléré sous contrôle (D-162, SEC-KRIS07 A, recette seulement)

| Opération | Règle sur `net.http_post` et `cron.schedule` |
|---|---|
| `verifier`, `verifier_ecriture`, `lire` | tolérance A-1 |
| `executer`, `synthetique` | garde stricte, inchangée : tout `EXECUTE` du rôle est refusé |

Avec la tolérance, refus G4 si `EXECUTE` est atteignable (par le rôle ou par un rôle dont il est membre, `pg_has_role … 'MEMBER'`, donc `SET ROLE`) **et** qu'au moins une condition tient :

1. un rôle atteignable a `USAGE` sur `net` ou sur `cron` (direct, `PUBLIC`, hérité ou non) ;
2. `PUBLIC` ne porte pas `EXECUTE` sur la fonction ;
3. `EXECUTE` est aussi accordé à un rôle atteignable ;
4. le propriétaire de la fonction est atteignable.

Le contrôle est refait à chaque appel, par OID, sans exiger d'`USAGE`. S'il lève une erreur, c'est un refus G4. Les points 2 à 4 limitent la tolérance au seul droit ouvert à tous ; aucun droit n'est accordé ni retiré en base. Le diagnostic garde la ligne `EXECUTE` et ajoute, pour chaque schéma atteint, `G4 sous-controle USAGE - … - objet net|cron - origine …`. Un `USAGE` trouvé : retour à ZEUS, aucun droit touché.

Non couvert (résiduel accepté par SECURITY) : une fonction `SECURITY DEFINER`, un déclencheur ou une vue peuvent atteindre `net.http_post` sans `USAGE` du rôle. `executer` et `synthetique` ne s'ouvrent qu'après la correction S-1 et l'inventaire relu par SECURITY ; la liste des opérations tolérées est la constante `OperationsToleranceA1` du module. Ce SQL n'a été exécuté par aucun PostgreSQL : la preuve est la première connexion réelle.

**La garde ne demande aucun `USAGE` sur les schémas sensibles** (ACCES-C4, constat OPS-01P). PostgreSQL lève `permission denied for schema` quand un nom qualifié est résolu (`to_regclass`, `has_*_privilege` par nom) sans `USAGE` sur le schéma. La garde fait donc ceci :

| Contrôle | Résolution | Sans `USAGE` sur le schéma |
|---|---|---|
| G1 (marqueur, schéma `public`) | `to_regclass`, précédé d'un test d'`USAGE`, puis d'un test du droit `SELECT` | refus G1 (code 2) |
| G3 (deux objets d'identité) | `to_regclass`, précédé d'un test d'`USAGE` sur les deux schémas | refus G3 (code 2) |
| G4 relations sensibles et objets de configuration | catalogue (`pg_class` joint à `pg_namespace`), privilèges testés par **OID** | la garde s'exécute ; un privilège de table ou de colonne détenu **même sans `USAGE`** donne un refus G4 |
| G4 `EXECUTE` et `CREATE` | par OID (`pg_proc`, `pg_namespace`), inchangé | la garde s'exécute |
| G4 appartenances | noms de rôles (aucun schéma) ; existence puis appartenance en deux `IF` imbriqués (R-5) | sans objet |

Un schéma ou un objet absent ne lève rien : G1 et G3 (objet attendu présent) refusent, G4 n'a rien à contrôler. Aucun droit n'est accordé, le SQL des rôles et les listes sont inchangés. Si G4 refuse à cause d'un privilège détenu par `PUBLIC`, c'est un fait à instruire, pas à contourner.

### Refus G4 : lire le détail (PG-DIAG, D-117)

Un refus G4 liste **tous** les sous-contrôles en échec, en une seule exécution :

```
REFUS G4 : le role a des attributs, des appartenances ou des privileges interdits.
  G4 sous-controle EXECUTE - EXECUTE sur une fonction interdite - objet net.http_post - origine public
  G4 sous-controle CREATE - CREATE hors des schemas prevus - objet public - origine public
```

Le journal porte les mêmes entrées dans un champ `g4` (`"CONTROLE|objet|origine"`), présent seulement dans ce cas.

| Contrôle | Objet restitué (liste fermée sauf `CREATE`) |
|---|---|
| `ATTRIBUT` | nom de l'attribut, ou `role_introuvable` |
| `APPARTENANCE` | rôle de la liste interdite |
| `RELATION` | une des cinq relations sensibles |
| `EXECUTE` | `net.http_post`, `cron.schedule` (surcharges réunies) |
| `USAGE` | `net`, `cron` : `USAGE` atteignable, nommé seulement à côté d'un refus `EXECUTE` (opérations sous tolérance A-1) |
| `CONFIG` | un des quatre objets de configuration |
| `CREATE` | nom de schéma au motif `^[a-z_][a-z0-9_]{0,62}$`, sans secret connu ni suite de 20 lettres ou chiffres ; sinon `(nom non restitue)` ; 30 au plus |
| `NONEVALUABLE` | contrôle que le diagnostic n'a pas pu évaluer, avec le code `SQLSTATE` ; compté comme un échec |
| `TRONQUE` | nombre de schémas non affichés |
| `ILLISIBLE` | jeton non reconnu, contenu non recopié |

Origine : `direct` (accordé au rôle, ou rôle propriétaire), `public`, `appartenance` (hérité d'un autre rôle ; pour `APPARTENANCE`, `direct` ou indirecte), `indetermine` (aucune ACL ne l'explique, par exemple un rôle prédéfini, ou origine non calculable), `attribut`. Plusieurs origines sont séparées par une virgule : il faut les lever toutes.

Fonctionnement : un bloc `DO` de diagnostic précède la garde ; il ne lève aucune exception (G1, G2 et G3 gardent la priorité, et rien n'est alors restitué), émet un `WARNING` à jetons et pose le compte des échecs dans la transaction. La garde reste la référence du refus. Un second bloc, après la garde, refuse en G4 si le compte n'est pas zéro. Le script ne recopie aucun texte du serveur : chaque jeton est revalidé. `G4 detail : aucun diagnostic recu` signale un avertissement non transmis (par exemple `client_min_messages` relevé sur le rôle) : le refus reste valable. Sur une erreur technique (code 1), les entrées ne sont interprétées que pour `verifier` et `verifier_ecriture`.

Limite connue : le marqueur d'EOS Recette reste modifiable avec la clé anonyme (S-1 suspendu). La garde échoue alors en sûreté, sans escalade. G2 et G3 ne dépendent pas du contenu du marqueur.

## Limites connues du script

- **Faux positifs assumés (P10, P13)** : en `lire` et `synthetique`, le mot `END` interdit aussi `CASE … END` et `BEGIN`/`END` interdisent les corps `plpgsql`. En `executer` d'un fichier listé, la règle du résidu les admet (voir plus haut). Un commentaire contenant un mot refusé est aussi refusé.
- **Ajouts prudents à P10** : `set_config`, `SET TRANSACTION` et tout `SET` en tête d'instruction sont refusés (ils permettraient de lever un délai ou la lecture seule). Le mot `DO` n'est refusé en `synthetique` que s'il n'est pas suivi de `NOTHING` ou `UPDATE`.
- **Lecture de `main`** : `git --no-replace-objects … show refs/heads/main:outils/pg_acces/autorises.json`, sans aucune variable `GIT_*`. C'est un contrôle du script adossé à une règle de mandat (seul ZEUS fusionne) : la branche locale `main` reste déplaçable par tout agent qui dispose de `git` ; `git log refs/heads/main` le montre.
- **Une empreinte, une entrée** : la liste est indexée par empreinte. Un même fichier valable pour deux cibles ne peut pas être listé deux fois ; on livre deux fichiers (par exemple avec un commentaire d'en-tête différent).
- **Fichier avec BOM** : refusé.
- **Sortie de `lire`** : tronquée après lecture complète du flux de `psql` (le délai de 60 s et le plafond du processus bornent le volume). Aucune écriture sur disque par le script, hors journal et verrou.
- **Rôle d'écriture** : il ne peut ni modifier ni supprimer un objet qui appartient à `postgres` ; une telle migration est regroupée pour Kris.
- **RLS** : les rôles ne contournent pas la RLS. Une table avec RLS et sans politique pour eux s'affiche vide.
- **Fichiers de connexion** : le script ne règle pas les droits NTFS de `pgpass.conf` ; le dossier est protégé par la configuration du dossier restreint.

## Ce qui reste à faire après toute modification (P20)

Toute modification du script, de la politique ou de `autorises.json` passe par la **revue de SECURITY**, puis par une **fusion** sur `main` (script, liste) ou par une **copie de Kris** (politique). Les agents ne modifient jamais `outils/pg_acces*.ps1`, la liste ni la politique.

## Tests

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1
```

`psql` est simulé (il n'est pas installé sur le W3 et ne doit pas l'être par un agent). Le test ne se connecte à rien. La sortie donne le décompte par exigence (P1 à P20, R1 à R8).

**Le SQL de la garde n'est jamais exécuté par les tests** : ils contrôlent son texte, et un modèle textuel de la seule règle « résoudre un nom sans `USAGE` lève une erreur ». Ni la syntaxe, ni les types, ni le résultat des fonctions de privilège ne sont prouvés hors ligne ; le défaut d'OPS-01P n'était pas détectable ainsi.

La première connexion réelle (`verifier`) est le seul moyen de confirmer que la garde corrigée s'exécute, ainsi que les deux objets d'identité de G3 et le mode du pooler. Les quatre vérifications du 02/12 (OPS-01P) ont établi la connexion et l'authentification, puis se sont arrêtées dans la garde.
