# Fiche Kris : photographier les droits des deux recettes

**But** : lire qui a le droit d'utiliser `net.http_post` (appel réseau) et `cron.schedule` (tâche planifiée), avant de choisir A, B ou C. La requête ne fait que lire le catalogue de la base : elle ne modifie rien. Elle n'a encore été exécutée nulle part.

**Fichier à coller** : `C:\NILS\nils-engine\preparation\OPS\capture_droits_recette.sql`
**Empreinte SHA-256** : `1caa212b95bbe1b260e890b533f85957937d5ff9d35cbd59ff8056dc3a989b8f`

## À faire, pour EOS Recette puis pour FanZone Recette

1. Crée une fois le dossier `C:\NILS\captures\pg_droits\` (hors dépôt).
2. Dans Supabase, ouvre le projet **EOS Recette**. **Lis son nom en haut de l'écran.** S'il ne contient pas « Recette », ou en cas de doute : arrête. **Jamais la production.**
3. SQL Editor, **nouvelle requête vide**. Laisse le rôle proposé par défaut (`postgres`).
4. Ouvre le fichier avec le Bloc-notes, tout sélectionner, copier, coller. Ne change rien. Clique **Run** sans sélectionner une partie du texte.
5. Résultat attendu : **une seule ligne**, avec `nombre_de_lignes` et `capture` (un long texte).
6. Exporte en CSV (bouton d'export du résultat, « Download CSV ») et range le fichier sous `C:\NILS\captures\pg_droits\capture_EOS_RECETTE.csv`. À défaut, copie la case `capture` entière dans le Bloc-notes et enregistre sous le même nom en `.txt`.
7. Recommence avec **FanZone Recette** (nouveau contrôle du nom), fichier `capture_FANZONE_RECETTE.csv`.

## Seconde requête, seulement si le résultat contient `10 table des taches | cron.job |  | presente=t` (ou `cron.job | presente=t`)

Même projet, nouvelle requête. Elle compte les tâches par rôle, sans jamais afficher leur contenu. Enregistre sous `taches_EOS_RECETTE.csv` ou `taches_FANZONE_RECETTE.csv`.

```sql
SELECT pg_catalog.count(*) AS nombre_de_groupes,
       pg_catalog.string_agg(
         pg_catalog.format('role=%s ; active=%s ; taches=%s ; citant_http_post=%s ; citant_schedule=%s',
           t.compte, t.active, t.taches, t.http, t.planif),
         pg_catalog.chr(10) ORDER BY t.compte, t.active) AS capture
FROM (SELECT username::text AS compte, active,
             pg_catalog.count(*) AS taches,
             pg_catalog.count(*) FILTER (WHERE command ~* 'net\.http_post') AS http,
             pg_catalog.count(*) FILTER (WHERE command ~* 'cron\.schedule') AS planif
      FROM cron.job
      GROUP BY 1, 2) t;
```

## Ensuite

Dis seulement à ZEUS : « captures déposées dans `C:\NILS\captures\pg_droits\` ».

## Ne transmets pas et ne copie pas

Mot de passe, chaîne de connexion, clés API, adresse ou référence du projet, capture d'écran montrant la barre d'adresse, contenu des tâches ou des webhooks, données de tables. Ne mets pas ces fichiers dans le dépôt, sur G: ou dans le dossier restreint.

## En cas d'erreur

- Copie **le texte du message d'erreur seul** dans `C:\NILS\captures\pg_droits\erreur_<CIBLE>.txt` et préviens ZEUS.
- Ne corrige pas la requête, ne change pas de rôle, n'utilise pas la correction proposée par l'assistant de Supabase, n'exécute aucun `GRANT` ni `REVOKE`.
- Une erreur sur une recette n'empêche pas d'essayer l'autre, une fois. Si Supabase annonce une opération destructrice : annule et préviens ZEUS.
