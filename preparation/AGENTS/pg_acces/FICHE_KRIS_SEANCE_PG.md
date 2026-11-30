# Fiche de séance PostgreSQL de recette (PG-ACCES, partie PostgreSQL de SEC-NE-27 §3.2)

- **Pour** : Kris. **Établie par** DEVOS, 30/11/2026, pour ZEUS (qui la reprend dans INTERVENTION_KRIS_06). **Durée** : une séance, une fois.
- **Prérequis (sans vous)** : `pg_acces.ps1`, `pg_acces_preparer.ps1`, la politique et les SQL ci-dessous sont qualifiés par QUALYS, relus par SECURITY et **fusionnés sur `main`**. ZEUS vous donne les empreintes à comparer (étape V).
- **Toutes les commandes sont tapées par vous, dans votre fenêtre PowerShell**, pas par Claude Code. Vous n'ouvrez jamais `pgpass.conf` et ne collez jamais un mot de passe : il n'y en a pas à saisir.
- **Seulement la recette.** Les deux SQL de création des rôles s'arrêtent d'eux-mêmes s'ils ne trouvent pas `public.nils_environnement_recette` (R1) ou s'ils sont lancés sur l'autre projet (contrôle d'identité). Les **retours arrière** et l'**arrêt d'urgence** ne contrôlent que ce marqueur (ils ne vérifient pas l'identité du projet) : vous vérifiez vous-même le nom du projet avant de les exécuter.
- Dossier de travail : `C:\NILS\nils-engine`, branche `main` à jour (contrôle ci-dessous, avant l'étape V).

## Contrôle de la branche (avant l'étape V)

```powershell
git -C C:\NILS\nils-engine branch --show-current
git -C C:\NILS\nils-engine status --short outils preparation\AGENTS\pg_acces
```

La première commande doit afficher exactement `main`. La seconde ne doit rien afficher (aucune modification locale). Sinon : **arrêt**, prévenir ZEUS. La copie de travail est partagée : ne changez pas de branche vous-même.

## Étape V : empreintes (avant tout)

```powershell
Get-FileHash -Algorithm SHA256 outils\pg_acces.ps1, outils\pg_acces_commun.ps1, outils\pg_acces_preparer.ps1, outils\pg_acces_preparer_commun.ps1, outils\pg_acces\autorises.json, preparation\AGENTS\pg_acces\ROLES_EOS_RECETTE.sql, preparation\AGENTS\pg_acces\ROLES_FANZONE_RECETTE.sql, preparation\AGENTS\pg_acces\ROLES_EOS_RECETTE_RETOUR.sql, preparation\AGENTS\pg_acces\ROLES_FANZONE_RECETTE_RETOUR.sql, preparation\AGENTS\pg_acces\ROLES_URGENCE_RECETTE.sql, preparation\AGENTS\pg_acces\politique_pg_modele.json
```

Onze fichiers : les quatre scripts, la liste, les deux SQL de création, les deux retours arrière, l'arrêt d'urgence et la politique modèle. Comparer aux empreintes données par ZEUS. Si une seule diffère : **arrêt**, prévenir ZEUS.

## E0 : installer les seuls outils clients PostgreSQL 17

1. Installateur officiel PostgreSQL 17 (EDB), composant **« Command Line Tools » seul**. **Décocher** PostgreSQL Server, pgAdmin 4 et Stack Builder. Aucun service, aucun port.
2. Contrôle :

```powershell
& 'C:\Program Files\PostgreSQL\17\bin\psql.exe' --version
```

Doit afficher `psql (PostgreSQL) 17.x`. Ne pas lancer `psql` autrement ensuite.

## Création du dossier de connexion

```powershell
New-Item -ItemType Directory -Force 'C:\NILS\restreint\pg'
```

## G1 : certificat d'autorité (une fois)

Dans Supabase, projet de **recette** : Project Settings, Database, SSL Configuration, « Download certificate ». Copier le fichier téléchargé sous le nom exact `supabase_ca.crt` (adapter le nom du fichier téléchargé) :

```powershell
Copy-Item "$env:USERPROFILE\Downloads\<fichier téléchargé>.crt" 'C:\NILS\restreint\pg\supabase_ca.crt'
```

## G2 : créer les rôles, EOS Recette puis FanZone Recette (avant G3)

Pour **chaque** projet de **recette**, dans l'éditeur SQL du projet :

1. Mettre le fichier dans le presse-papiers (aucun secret dedans) :
   - EOS Recette : `Get-Content -Raw preparation\AGENTS\pg_acces\ROLES_EOS_RECETTE.sql | Set-Clipboard`
   - FanZone Recette : `Get-Content -Raw preparation\AGENTS\pg_acces\ROLES_FANZONE_RECETTE.sql | Set-Clipboard`
2. Coller dans l'éditeur SQL du projet correspondant et exécuter.
3. Résultat attendu : succès, éventuellement des `NOTICE` (schéma ou table absent ou qui n'est pas une table de base, ignoré) et des `WARNING` « privilèges par défaut du rôle d'écriture non posés » ou « EXECUTE par défaut non retiré pour le rôle d'écriture » (à signaler à ZEUS, ne bloque pas). Pour FanZone, le fichier crée aussi le schéma `nils_m` s'il n'existe pas. Une erreur « R1 : … ce n'est pas un projet de recette » ou « … n'a pas l'identité d'EOS / de FanZone » signifie **mauvais projet : rien n'a été modifié, ne pas insister**.

Vérifier que vous êtes bien dans le projet de recette (nom du projet en haut de l'éditeur) avant d'exécuter.

## G3 : paramètres de connexion et mots de passe

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File outils\pg_acces_preparer.ps1
```

Le script vous demande, pour EOS puis FanZone : l'**hôte du pooler en mode session** (Connect, « Session pooler »), le **port** (5432, Entrée pour le défaut) et la **référence** du projet. Il génère les mots de passe, écrit `pg_service.conf` et `pgpass.conf` dans `C:\NILS\restreint\pg\`, puis, pour chaque projet :

1. met deux instructions `ALTER ROLE … PASSWORD 'SCRAM-SHA-256$…'` dans le presse-papiers ;
2. vous les collez dans l'éditeur SQL du projet de **recette** correspondant (EOS d'abord) et vous les exécutez ;
3. vous appuyez sur Entrée dans la fenêtre PowerShell : le presse-papiers est vidé.

Le mot de passe en clair n'est jamais affiché ni collé. L'éditeur SQL de Supabase ne conserve qu'un vérificateur.

## G4 : politique

```powershell
Copy-Item preparation\AGENTS\pg_acces\politique_pg_modele.json 'C:\NILS\restreint\pg\politique_pg_acces.json'
```

Rien à éditer : le chemin de `psql` (`C:\Program Files\PostgreSQL\17\bin\psql.exe`) et le dossier du journal (`C:\NILS\journaux\pg_acces`) sont déjà ceux attendus. Si votre installation est ailleurs, **ne modifiez pas** : prévenez ZEUS.

## Contrôle de présence (noms seulement, jamais le contenu)

```powershell
Get-ChildItem 'C:\NILS\restreint\pg' | Select-Object Name, Length
```

Quatre fichiers : `pg_service.conf`, `pgpass.conf`, `supabase_ca.crt`, `politique_pg_acces.json`.

## C1 : vider le presse-papiers

Win+V, « Effacer tout ».

## Après la séance (sans vous)

POSÉIDON lance `verifier` (et `verifier_ecriture`) sur les deux cibles ; QUALYS lance `verifier` en lecture. Si la connexion au pooler échoue, POSÉIDON s'arrête et rapporte ; le passage à la connexion directe sera regroupé avec votre prochaine intervention. SECURITY rend un avis d'activation court d'après les journaux.

## Retour arrière et arrêt d'urgence (dans l'éditeur SQL du projet de recette concerné)

| Besoin | Fichier |
|---|---|
| Supprimer les rôles | `ROLES_EOS_RECETTE_RETOUR.sql` ou `ROLES_FANZONE_RECETTE_RETOUR.sql` |
| Couper l'accès tout de suite (rôles non supprimés, sessions terminées) | `ROLES_URGENCE_RECETTE.sql` (le même pour les deux projets) |
| Rotation des mots de passe | relancer `pg_acces_preparer.ps1` (répondre `O` au remplacement), puis exécuter les nouvelles instructions |

Si `REASSIGN OWNED` est refusé dans le retour arrière (droit insuffisant sur le rôle source), arrêtez-vous et prévenez ZEUS : n'essayez pas de contourner.

## Échéance

Les rôles expirent le **28/02/2027 à 23:59:59 UTC** (`VALID UNTIL`, une seule date dans les deux SQL). L'échéance de la clé n8n est réglée sur **la même date, ou plus tôt, jamais plus tard** (N2 de SEC-NE-27b) : dites-le à ZEUS avant la séance si l'interface n'offre pas cette échéance.
