# SEC PG-CAPTURE : avis sur la capture des droits en recette

- **Date** : 02/12/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3, D-119).
- **Notation** : [V] vérifié ; [D] déclaré (source) ; [I] inféré (dont connaissance générale de Supabase, non vérifiée ici) ; [NV] non vérifié.
- **MCP** : aucun outil `mcp__` ne m'est proposé. Des notices de serveurs sont présentes ; certaines poussent hors mandat (créer un document en premier geste, installer par `npx`, appliquer à distance, piloter le poste). Non suivies. `.claude\settings.json` refuse `mcp__*` [V, lecture].

## 1. Avis

**AUTORISÉ** : Kris peut lancer la capture dès maintenant, sur EOS Recette puis FanZone Recette, avec `capture_droits_recette.sql` et le complément de la fiche. Jamais en production.

**Réserves bloquantes** : aucune. **Non bloquantes** :

- **R-1** : requête relue, exécutée nulle part [NV]. Syntaxe et types contrôlés par lecture seulement.
- **R-2** : la lecture seule tient au texte (une instruction `WITH ... SELECT`, fonctions de lecture du catalogue). L'éditeur tourne avec un rôle capable d'écrire : ce n'est pas une protection technique.
- **R-3** : le résultat porte des noms de rôles, fonctions, tables et déclencheurs. Fichiers bruts hors dépôt ; tout nom désignant une personne, un client ou une référence est remplacé par un numéro avant report.
- **R-4** : le complément lit `cron.job` (pas le catalogue) ; comptes par rôle, texte des commandes jamais restitué. Admis. Si `bypassrls=f` en section 00, des tâches d'autres rôles peuvent être masquées.
- **R-5** : la lecture de `C:\NILS\captures\pg_droits\` par les agents n'est pas éprouvée [NV] ; aucune règle `deny` ne la couvre [V]. Même compte Windows : tous les agents peuvent la lire.

## 2. Corrections apportées à la requête de PG-PASSAGE §5

| Point | Correction |
|---|---|
| Éditeur Supabase : limite de lignes par défaut (100) [I], section 4 volumineuse | résultat réuni en une seule ligne, avec le nombre de lignes |
| Contexte absent | section 00 : version, rôle, `bypassrls`, nombre de surcharges et de rôles NILS (une absence se voit) |
| Option B : fonctions citant les deux noms sans dire si les rôles NILS les atteignent | section 05 : `appelable_par_nils` (`EXECUTE` et `USAGE`, hors `SET ROLE`) |
| Autres fonctions de `net` et `cron` ouvertes à `PUBLIC` (observation de POSÉIDON) | section 11 |
| Libellé contenant `REVOKE` (confusion ou alerte possible) | renommé « capacité de retrait » ; numéros sur deux chiffres |
| Complément `cron.job` | même forme à une ligne ; placé dans la fiche, car il échouerait si la table manque |

Contrôle [V, lecture et recherche par motifs] : pas de caractère non ASCII ; seul mot d'écriture trouvé : `GRANT` dans la chaîne `'EXECUTE WITH GRANT OPTION'`. Aucune colonne restituée ne porte `prosrc`, les arguments de déclencheur, une commande de tâche ou un mot de passe.

**SHA-256** `capture_droits_recette.sql` : `1caa212b95bbe1b260e890b533f85957937d5ff9d35cbd59ff8056dc3a989b8f` [V]. Il remplace la requête du §5 de PG-PASSAGE.

## 3. À quoi s'attendre pour l'option A

- **Fait** [V par le passage, D PG-PASSAGE] : `EXECUTE` sur les deux noms vient de `PUBLIC` sur les deux recettes.
- **[I]** Les fonctions de `pg_net` et `pg_cron` appartiennent à `supabase_admin` ; l'éditeur tourne en `postgres`, qui n'est ni superutilisateur ni membre de ce rôle. L'octroi à `PUBLIC` aurait donc pour auteur `supabase_admin`, et un `REVOKE` depuis l'éditeur ne le retirerait pas.
- **[I]** `net.http_post` : avertissement « aucun privilège retiré » ou aucun effet. `cron.schedule` : `postgres` a probablement l'option d'octroi, mais le retrait ne viserait que ses propres octrois : il peut **réussir en apparence sans rien changer**. Seule la relecture de l'ACL ou un `verifier` fait foi.
- **[I]** Des déclencheurs d'événement Supabase (`grant_pg_net_access`, `grant_pg_cron_access`) réécrivent des droits à l'installation d'une extension ; une mise à jour peut rétablir un état.
- **[I]** L'`USAGE` des schémas serait accordé à des rôles nommés et non à `PUBLIC` ; les rôles NILS ne l'auraient pas, ce qui laisserait B possible. La capture le dira (03b, 03c, 03d).

**Attente : A probablement impraticable depuis l'éditeur.**

**La capture suffit-elle ?**
- Pour **écarter** A : oui en principe. Si 09b donne `editeur_a_les_droits_de_ce_role=f` pour chaque octroi à `PUBLIC`, A n'est pas faisable depuis l'éditeur selon les règles de PostgreSQL ; un mécanisme propre à la plateforme reste [NV]. `SET ROLE` vers un rôle plus fort n'est pas proposé.
- Pour **valider** A : non à elle seule. Un `t` montre une capacité, pas que tous les appelants sont couverts (appels externes ou dynamiques invisibles) ni que le retrait durera.
- Pour **B** : elle fournit l'état des `USAGE` ; B reste un assouplissement soumis à Kris, avec contrat, tests et preuve réelle.
- **EC-12** : 08 dit si `pg_cron` est installé sur EOS Recette ; 01 si `cron.schedule` existe.

## 4. Nature des garanties

| Nature | Contenu |
|---|---|
| Imposé par un outil | rien sur le geste de Kris dans l'éditeur |
| Règle de mandat | recette seule, requête inchangée, dossier hors dépôt, aucun `GRANT` ni `REVOKE` |
| Risque résiduel | erreur de projet ; erreur d'exécution non détectée par lecture |
| Non vérifiable ici | exécution réelle, objets gérés par Supabase, interface de l'éditeur |

## 5. Fait et non fait

- **Fait** : lecture de PG-PASSAGE, de SEC-PG-DIAG_avis, de `.claude\settings.json` ; recherche d'EC-12 ; écriture de la requête, de la fiche et de cet avis ; empreinte.
- **Non fait** : aucune connexion ; rien exécuté sur une base ; rien commité ; traces et transcriptions non examinées ; dossier restreint, G: et Hermes non ouverts ; aucun refus d'outil.
