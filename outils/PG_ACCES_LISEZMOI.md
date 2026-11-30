# pg_acces.ps1 : accès encadré à PostgreSQL de recette (PG-ACCES, SEC-NE-27, D-112)

Mission PG-ACCES, 30/11/2026. Mandant ZEUS, responsable DEVOS. PowerShell 5.1, fichiers ASCII. Aucun réseau hors de `psql`, aucun `node` ni `python`.

## À quoi ça sert

POSÉIDON travaille sur **EOS Recette** et **FanZone Recette** par deux rôles PostgreSQL dédiés, `nils_poseidon_lecture` et `nils_poseidon_ecriture`, via le client `psql` (outils clients PostgreSQL 17 seuls, sans service ni port). QUALYS utilise le même script en lecture seulement.

## Ce qui est technique, ce qui est un contrôle du script, ce qui est une règle de mandat

| Nature | Quoi |
|---|---|
| **Technique, côté base** (résiste à un script modifié) | droits des deux rôles, `VALID UNTIL` (J+90), délais et lecture seule par défaut du rôle de lecture, absence de ces rôles en production |
| **Contrôle du script** (valable tant que le script n'est pas modifié) | garde G1 à G4, liste fermée d'opérations, empreintes lues sur `main`, refus des `\`, environnement `psql` reconstruit, expurgation, journal |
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
| `verifier_ecriture` | écriture | aucun (garde seule) | POSÉIDON seulement. Ajout de DEVOS à P5 : c'est la seule façon de contrôler le second rôle (SEC-NE-27 §3.3 : « verifier, sur les deux cibles et avec les deux rôles ») |
| `lire` | lecture | `-Requete` | `BEGIN READ ONLY`, toujours `ROLLBACK`, sortie tronquée au plafond de la politique ; QUALYS permis |
| `executer` | écriture | `-Fichier` | empreinte sha256 des octets exacts présente dans `autorises.json` **sur `main`**, bonne cible ; migration : retour arrière listé |
| `synthetique` | écriture | `-Requete` | DML seulement (refus de `CREATE`, `ALTER`, `DROP`, `GRANT`, `REVOKE`, `TRUNCATE`, `COPY`, `DO`, `CALL`, `SECURITY`, `OWNER`, `EXECUTE`) |

`-Essai` (`executer`, `synthetique`) : même enveloppe, terminée par `ROLLBACK`. Le journal indique `essai`.

Codes de sortie : 0 succès, 1 erreur technique, 2 refus (politique ou garde, avec un code `P..` ou `G1` à `G4`). Un seul processus à la fois (verrou).

## Ce que fait chaque appel

1. Lit la politique et les paramètres de connexion au chemin constant du sous-dossier `pg` du dossier restreint (rien de leur contenu n'est affiché).
2. Contrôle le service : utilisateur = rôle attendu (suffixe de référence admis), `sslmode=verify-full` avec le certificat du dossier (`require` seulement si la politique marque `tls_degrade`, journalisé comme réserve), aucune clé inattendue.
3. Refuse tout texte SQL qui contient `\` (méta-commandes `psql`), puis les mots de contrôle de transaction et constructions de P10.
4. Lance `psql` par le chemin de la politique (version 16 au moins), avec un environnement **sans** variable `PG*` ni `PSQL*` héritée, puis seulement `PGSERVICEFILE`, `PGPASSFILE`, `PGREQUIREAUTH=scram-sha-256`, `PGCONNECT_TIMEOUT=15`, `PGAPPNAME=nils_pg_acces`. Arguments fixes : `-X -w -q -v ON_ERROR_STOP=1 -P pager=off -f - service=<nom>` ; le SQL passe par l'entrée standard.
5. Envoie dans **une seule transaction** : `BEGIN [READ ONLY]`, les trois délais en `SET LOCAL`, la garde, le contenu, puis `COMMIT` ou `ROLLBACK`. Avec `ON_ERROR_STOP`, un échec de garde empêche tout contenu.
6. Expurge la sortie, la tronque, écrit une ligne de journal.

### Garde (même transaction, avant le contenu)

- **G1** : `public.nils_environnement_recette` existe et n'est pas vide.
- **G2** : `current_user` est le rôle attendu.
- **G3** : l'objet d'identité de la cible existe et celui de l'autre projet n'existe pas (constantes de la politique).
- **G4** : le rôle n'a aucun des attributs `rolsuper`, `rolbypassrls`, `rolcreaterole`, `rolcreatedb`, `rolreplication` ; n'est membre d'aucun des dix rôles interdits ; n'a aucun privilège sur `auth.users`, `auth.identities`, `auth.sessions`, `storage.objects`, `vault.decrypted_secrets` ; n'a pas `EXECUTE` sur `net.http_post` ni `cron.schedule` (chaque test seulement si l'objet existe).

Limite connue : le marqueur d'EOS Recette reste modifiable avec la clé anonyme (S-1 suspendu). La garde échoue alors en sûreté, sans escalade. G2 et G3 ne dépendent pas du contenu du marqueur.

## Limites connues du script

- **Faux positifs assumés (P10, P13)** : le mot `END` interdit aussi `CASE … END` ; `BEGIN` et `END` interdisent le corps des fonctions `plpgsql`. Une migration qualifiée doit donc écrire ses fonctions en `LANGUAGE sql` (ou être exécutée par Kris). De même, `DO` interdit `ON CONFLICT DO NOTHING` dans `synthetique`.
- **Ajout prudent à P10** : `set_config` et `SET TRANSACTION` sont aussi refusés (ils permettraient de lever un délai ou la lecture seule).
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

La première connexion réelle (`verifier`, après la séance de Kris) est le seul moyen de confirmer le pooler en mode session pour des rôles personnalisés, le format du nom d'utilisateur et les deux objets d'identité de G3 : ces points ne sont pas vérifiables hors ligne.
