# Intervention n° 7 de Kris : droits de la recette, fiches du départ, export d'« Appels »

Établie par ZEUS le 03/12/2026 (D-148, complétée D-159). Une seule séance, environ 30 à 40 minutes. Rien n'est modifié dans aucune base ni dans n8n. En cas d'écart : ne rien corriger, noter le numéro d'étape, et le signaler à ZEUS sans valeur, secret ni adresse.

## Partie A : capture des droits (EOS Recette puis FanZone Recette)

**Fiche détaillée à suivre telle quelle** : `preparation\OPS\FICHE_KRIS_CAPTURE_PG.md`.

1. Créer le dossier `C:\NILS\captures\pg_droits\`.
2. Dans Supabase, ouvrir **EOS Recette** (lire le nom : il doit contenir « Recette »). SQL Editor, nouvelle requête, rôle proposé par défaut.
3. Coller tout le contenu de `preparation\OPS\capture_droits_recette.sql`, puis **Run**. Une seule ligne de résultat.
4. Exporter en CSV sous `C:\NILS\captures\pg_droits\capture_EOS_RECETTE.csv`.
5. Recommencer sur **FanZone Recette** : `capture_FANZONE_RECETTE.csv`.
6. Si un résultat contient `cron.job | presente=t` : lancer la seconde requête de la fiche (comptes seulement).

Contrôle de l'empreinte de la requête, avant de la coller :

```powershell
(Get-FileHash -Algorithm SHA256 C:\NILS\nils-engine\preparation\OPS\capture_droits_recette.sql).Hash.ToLower()
```

Attendu : `1caa212b95bbe1b260e890b533f85957937d5ff9d35cbd59ff8056dc3a989b8f`.

## Partie B : fiches du départ, relevé GJ-0.2 (EOS **Production**, lecture seule)

**Attention : cette partie se fait sur la production, en lecture seule.** Elle ne sort que des comptes et des codes, aucun texte de fiche. Dans l'éditeur SQL, la lecture seule tient à la construction de la requête, pas à un verrou de la base (rôle `postgres`). Référence complète et mode alternatif en ligne de commande (lecture seule imposée par la base) : `preparation\F5\REQUETE_GJ02_v1_1.md`.

1. Préparer le dossier :

```powershell
New-Item -ItemType Directory -Path C:\NILS\depot_cartes -Force
```

2. Contrôler l'empreinte de la requête :

```powershell
(Get-FileHash -Algorithm SHA256 C:\NILS\nils-engine\preparation\F5\GJ02_requete_seule_mode_B.sql).Hash.ToLower()
```

Attendu : `650326de432f0f1cb9866cc7a298b6331891b29f02cae114527017925a48ef3a`.

3. Dans Supabase, projet **EOS** de production, SQL Editor, nouvelle requête. **Ne pas utiliser l'assistant IA de l'éditeur** (ni pour écrire, ni pour expliquer, ni pour corriger).
4. Exécuter d'abord, seule : `select c.relkind from pg_class c where c.oid = 'public.conseil_fiches'::regclass;` Continuer seulement si le résultat est `r` ou `p`.
5. Régler la limite de lignes de l'éditeur sur « sans limite ».
6. Coller tout le contenu de `preparation\F5\GJ02_requete_seule_mode_B.sql`, sans rien modifier, exécuter, exporter en CSV sous `C:\NILS\depot_cartes\GJ02_conseil_fiches_agregats.csv`. La dernière ligne doit relever du bloc `B7_fiche_ref` (ou `B6_levier`).
7. Contrôles, dans ta fenêtre PowerShell :

```powershell
$f='C:\NILS\depot_cartes\GJ02_conseil_fiches_agregats.csv'; Get-Content -Path $f -Encoding UTF8 -TotalCount 1
```

Attendu : `bloc,secteur,statut,prefixe,code,indicateur,valeur`.

```powershell
(Get-Content -Path $f -Encoding UTF8 | Where-Object { $_ -split ',' | Where-Object { $_.Length -gt 40 } } | Measure-Object).Count
```

Attendu : 0 (hormis des noms de champs du bloc `B5_champ`).

```powershell
Import-Csv -Path $f -Encoding UTF8 | Where-Object { $_.bloc -in 'B1_secteur_statut','B4_statut_secondaire' } | ForEach-Object { $_.secteur; $_.statut } | Sort-Object -Unique
```

Chaque valeur doit être un mot-clé (par exemple `putting`, `valide`), jamais une phrase ni un nom. **Au moindre doute : supprimer le fichier et le signaler sans recopier la valeur.**

```powershell
(Select-String -Path $f -Pattern '@|://|www\.|http' | Measure-Object).Count
```

Attendu : 0.

8. Calculer l'empreinte en dernier, puis ne plus ouvrir ni modifier le fichier :

```powershell
Get-FileHash -Algorithm SHA256 C:\NILS\depot_cartes\GJ02_conseil_fiches_agregats.csv
```

En cas d'erreur SQL : transmettre le seul code d'erreur, et le message seulement s'il ne contient aucune donnée.

## Partie C : export du workflow « Appels » et des trois enveloppes (n8n, aucune modification)

Source : `preparation\CONVERGENCE_V2\SEC-O1_avis.md` §3 et §4. Rien à enregistrer, publier ni exécuter dans n8n.

1. Créer le dossier :

```powershell
New-Item -ItemType Directory -Force C:\NILS\apports\APPELS
```

2. Dans n8n, ouvrir tour à tour ces quatre workflows, en vérifiant l'identifiant dans l'adresse de la page : `QsgMYbHgIoSNeYG2` (« Appels »), `C8GrPyxjt2ZQcyGs`, `ahNoCB9QJL9cEMRG`, `sTxAGrW9Zt5mpnQn`.
3. Pour chacun : noter s'il est **publié** et s'il a des **modifications non publiées**, puis « Download ».
4. Déplacer les quatre fichiers dans `C:\NILS\apports\APPELS\`, sans laisser de copie dans Téléchargements.

SECURITY contrôle l'absence de secret avant toute lecture.

## Partie D : accord à donner pour ouvrir « Appels » (écriture faite plus tard, par toi)

> J'autorise l'ajout, sans rien retirer, de `YyaAmB39959DcXtH` et d'un emplacement stable inactif à la liste d'appelants d'« Appels » `QsgMYbHgIoSNeYG2`, sur l'instance partagée.
> Je lance moi-même l'outil relu par SECURITY, avec la clé déjà en place : sauvegarde, écriture, relecture, restauration au moindre écart.
> J'accepte que les candidats que les agents chargeront ensuite dans cet emplacement aient le même accès (EOS, `data`, `debrief`, mémoire de recette) sans nouveau geste.
> Rien d'autre : ni « tous les workflows », ni autre workflow, ni publication, ni production.

Tu peux le donner maintenant **sous condition** : il ne prend effet que si l'export confirme une copie de recette conforme et si SECURITY valide l'outil. Sinon il tombe, et ZEUS revient vers toi. Le lancement de l'outil (quelques minutes) fera l'objet d'une consigne courte, une fois l'outil prêt.

## À renvoyer à ZEUS (sans aucune valeur de données)

- Partie A : « captures déposées », ou le texte d'erreur seul.
- Partie B : empreinte du CSV, nombre de lignes, contrôles conformes ou non.
- Partie C : « déposé », avec pour chaque workflow : publié ou non, modifications non publiées ou non.
- Partie D : « j'autorise l'ouverture d'Appels sous condition », ou « non ».

Quand un agent demandera à lire `C:\NILS\depot_cartes\`, une demande d'autorisation pourra s'afficher : l'accepter pour ce seul fichier.

## Après la séance (sans toi)

SECURITY lit la capture et propose la façon de rouvrir l'accès à la base de recette ; s'il faut changer un droit ou assouplir la garde, ZEUS te le demande en une question. ATHÉNA lit le relevé du départ et prépare le pilote driving.
