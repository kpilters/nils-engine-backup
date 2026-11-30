# QUAL-OUT2 : qualification indépendante d'OUT-2 (URL complète du webhook épinglée ; fiche 05 v4)

- **Mission** : QUAL-OUT2. **Mandant** : ZEUS (GO 3). **Date** : 30/11/2026. **Qualifieur** : QUALYS.
- **Candidat** : `eng/out-2` `d675e1d45d6b1d4f081bc82e39c2a881c1e2efa8` (base `main` `5ced300`). Rapport DEVOS : `preparation/K2/campagnes/RAPPORT_OUT-2.md`.
- **Référentiel** : D-091, D-092 ; SEC-NE-21 Q1, Q2, Q5 ; SEC-NE-20c N1, N2 ; QUAL-OUT1-R1 O1 ; fiche `INTERVENTION_KRIS_05.md` v4.
- **Indépendance** : fonctionnelle seulement (même compte Windows que DEVOS, même machine). Les cas du banc QUALYS sont les miens, écrits sans reprendre les attendus de DEVOS.
- **Légende** : [V] vérifié par exécution ou lecture ; [S] vérifié statiquement seulement ; [NE] non exécuté.

## Verdict : ACCEPTÉ SOUS RÉSERVE

Le code est conforme à Q1, N1, N2 et O1. Aucun défaut bloquant n'a été trouvé dans le code ni dans les tests. La réserve porte sur la fiche : la contrainte de forme de l'URL n'est pas dite à Kris **au moment où il choisit le chemin (9.3)**. Elle doit lui être transmise **avant 9.3 bis** (réserve F1 ci-dessous). Si elle est respectée, la fiche v4 est exécutable pas à pas.

## 1. Rejeu complet [V]

- Extraction `git archive d675e1d` dans le dossier temporaire de session de QUALYS (pas `/tmp`). Node `C:\NILS\outils-externes\node-v22.22.3\node.exe`, SHA-256 `780f44f2c53c108bae261ada21a525b4bfe733c020ac85e41bfe94479090ac9b` (conforme).
- **Candidat : 283 OK, 0 échec, code 0.**
- **Base `5ced300` rejouée de même : 233 OK, 0 échec.**
- Décompte, par comparaison des libellés des deux sorties :
  - 218 libellés sont identiques ;
  - 4 tests ont la même assertion et un libellé retouché (accents, « fichier d'hôte » devenu « fichier d'URL ») : J, JX et « -FichierJeton hors K2 » (×2) ;
  - 11 tests ont été remplacés ;
  - 222 + 61 = 283. **La déclaration de DEVOS est confirmée.**
- Commande : `C:\NILS\outils-externes\node-v22.22.3\node.exe <extraction>\preparation\K2\campagnes\tests_hors_ligne_campagne.js`

## 2. Les 11 tests réécrits, comparés à `ad2df19` [V]

Les fichiers `outils/` et le fichier de tests sont identiques entre `ad2df19` et `5ced300`.

| Test d'`ad2df19` | Remplaçant dans `d675e1d` | Bilan |
|---|---|---|
| fichiers d'hôte temporaires | fichiers d'URL temporaires (13 fichiers) | plus large |
| OK : hôte égal (casse mixte, CRLF) | A1, A2 (même fichier mixte CRLF), A3 (port 443), A4 (`-Webhook` omis) | plus strict |
| ABS : absent, avec « aucun jeton lu » | F0, F0b | voir la remarque T1 |
| VIDE | FVIDE, GVIDE | équivalent ou plus |
| DEUX, URL (forme) | FDEUX/GDEUX, FHOTE/GHOTE (ancien format refusé), 7 autres formes | plus strict |
| AUTRE (hôte différent) | B1 à B5, B12, B14 (hôte, port, chemin, casse du chemin, `/` final, point final, chemin tronqué) | plus strict |
| TEST (`-ModeTest` ne lit pas le fichier) | T1 à T4 (et `-Webhook` obligatoire, https refusé) | plus strict |
| message sans hôte | tous les refus, motif élargi (URL, chemin, 127.0.0.1), message non vide exigé | plus strict |
| ordre ×2 (campagne, dialoguer) | ordre Test-UrlWebhook, Resolve-FichierJeton, Resolve-UrlWebhook, Lire-Jeton ; `-Webhook` facultatif ; plus d'Assert-HoteRecette | plus strict |
| constante FichierHoteOfficiel | constante FichierUrlOfficiel, -FichierUrl obligatoire, plus d'ancien fichier | équivalent |

- **Remarque T1 (non bloquante, à transmettre à ZEUS et ATHÉNA)** :
  - Le nouvel assistant `refuse()` accepte `/aucun jeton lu|^REFUS/`. Au niveau unitaire, « aucun jeton lu » n'est donc plus exigé pour F0 : tout message commençant par REFUS suffit.
  - Ce point est compensé au niveau des scripts : le banc O1 exige « URL de recette absent » **et** « aucun jeton lu » (×2).
  - **Conclusion : les tests remplacés ne perdent aucune propriété vérifiée.**

## 3. Banc QUALYS : refus avant `Lire-Jeton`, dans les deux scripts [V]

- **Script** : `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\q\scripts\qual_banc.ps1`
  - Il copie les 3 fichiers de `outils/` de l'extraction et redirige 7 constantes (5 dans le fichier commun, `-RacineSorties` ×2) vers un dossier temporaire.
  - Une garde arrête le banc si la copie contient encore un chemin officiel hors commentaires. Résultat de la garde : 7 redirections.
  - Rien n'est ouvert sous `C:\NILS\restreint\`.
- **Méthode, indépendante de celle de DEVOS** :
  - Le jeton du banc est présent, mais **verrouillé en exclusif** (FileShare.None) par le banc.
  - Une URL acceptée atteint `Lire-Jeton` et s'arrête sur l'erreur de partage, avant tout verrou, toute sortie et toute requête.
  - Une URL refusée s'arrête avant `Lire-Jeton`, sans erreur de partage.
  - Le canari du jeton, l'hôte et le chemin ne doivent jamais apparaître dans la sortie, et aucun dossier de sortie ne doit être créé. Aucun réseau (`.invalid`).
- **Résultat : 100 OK / 100 (50 cas × `campagne.ps1` et `dialoguer.ps1`).** Commande :
  `powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File <scripts>\qual_banc.ps1 -Cand <extraction d675e1d> -Base <dossier temporaire>`
- **Acceptés** (URL de référence de forme UUID, comme le chemin par défaut de n8n) :
  - fichier en CRLF et `-Webhook` omis ;
  - `-Webhook` identique ;
  - hôte en majuscules ;
  - `:443` explicite dans `-Webhook`, ou seulement dans le fichier ;
  - `:8443` des deux côtés ;
  - fichier en UTF-16 avec BOM (`Out-File` de PowerShell 5.1) ;
  - fichier en UTF-8 avec BOM ;
  - espaces autour de l'URL ;
  - chemin avec `. _ ~ -` ;
  - `/` final des deux côtés.
- **Refusés avant `Lire-Jeton`** :
  - fichier absent (avec ou sans `-Webhook`), vide, en blancs, de deux lignes, réduit à l'hôte seul, boucle locale ;
  - port 8443 contre 443, dans les deux sens ;
  - casse du chemin différente (aussi avec `:443`) ;
  - `/` final d'un seul côté, dans les deux sens ;
  - `/webhook-test/`, dans `-Webhook` et dans le fichier ;
  - segment `..` (dans `-Webhook` et dans le fichier) et `/.` final ;
  - `%35`, `%20`, `:` dans le chemin ;
  - **préfixe de chemin `https://hôte/n8n/webhook/...`** ;
  - `http` (dans `-Webhook` et dans le fichier), `HTTPS` en majuscules ;
  - autre hôte, hôte suffixé, hôte avec point final, homoglyphe cyrillique ;
  - `?a=1`, `#x`, identifiant `u:p@` ;
  - `//`, `\`, port 0, port 65536 ;
  - N2 : `-FichierJeton` relatif ; `-FichierJeton` hors K2.
- **Constat X01 (non bloquant)** : `:00443` est accepté comme port 443. C'est conforme au « port effectif ».

## 4. Lecture du code [V]

- **Ordre** dans `campagne.ps1` (l. 87-91) et `dialoguer.ps1` (l. 47-51) : Test-UrlWebhook (si `-Webhook`), Resolve-FichierJeton (N2), Resolve-UrlWebhook, Resolve-RacineSorties, Lire-Jeton.
- **Comparaison** :
  - forme ASCII imposée par `-cnotmatch` ;
  - schéma comparé par `-ceq` ;
  - hôte comparé sur IdnHost, en OrdinalIgnoreCase ;
  - port effectif comparé par `-eq` ;
  - chemin comparé en Ordinal.
- **URL appelée** : toujours celle du fichier.
- **Messages** : aucun ne contient l'URL ni l'hôte.
- **`-SimulationSeule`** : sort avant tout traitement de l'URL.

## 5. Fiche 05 v4 : exécutable par Kris, avec la réserve F1

- **Cohérence [V]** :
  - 6.5 renvoie à 9.3 bis, ce que l'en-tête de séance et l'attendu de l'étape 6 confirment ;
  - 9.3 bis est placée après 9.3 et copie l'URL de production du nœud, sans la retaper ;
  - 8.2 et 9.1 contiennent le constat de credentials (Q5), plus K1 ;
  - 9.6 : Appels = liste d'avant + `conducteur_id` (candidat), « jamais tous » ; l'option « tous » d'avant (a/b) est conforme à SEC-NE-21 Q2 ; le candidat ne liste que l'appelant ;
  - 12.3 : restauration exacte et vérification que le candidat a disparu d'Appels ; liste du candidat vidée ;
  - 16 renvoie à 12.3 ;
  - prérequis de 12.1 : K1, K4 et OUT-2 qualifié avec le contrôle de SECURITY ;
  - 11.0 exige le fichier d'URL ;
  - dépendances : 9.3 bis précède 10 bis ;
  - commandes des étapes 10 (l. 68), 10 bis (l. 73), 11 (l. 85) et 12 (l. 93) **sans `-Webhook`** ;
  - 10 bis (a) : `-FichierJeton` absolu, conforme à N2.
- **F1, réserve à transmettre à Kris maintenant, avant 9.3 bis** : l'étape 9.3 demande seulement un chemin « long et non devinable ». La forme admise n'est écrite nulle part dans la fiche. Le code refuse :
  - un chemin contenant autre chose que `A-Z a-z 0-9 . _ ~ - /` (par exemple `:`, `%`, `+`, `=`, espace) ;
  - `//`, ou un segment `.` ou `..` ;
  - une URL qui n'est pas exactement `https://hôte[:port]/webhook/...` : instance servie sous un préfixe (`/n8n/webhook/...`), URL en `http` (si la variable d'URL publique de n8n est en `http`), `/webhook-test/`.

  Dans ces cas, les étapes 10 bis, 11 et 12 s'arrêtent en code 1 avec un message de forme peu explicite (« doit contenir une seule ligne : une URL https… »). Consigne proposée :
  - garder le chemin UUID proposé par n8n, ou un chemin fait seulement de lettres, chiffres et `-` (par exemple `[Guid]::NewGuid().ToString('N')`) ;
  - vérifier que l'URL de production copiée commence par `https://` et que `/webhook/` suit directement l'hôte (ou `:port`) ;
  - sinon, ne pas modifier l'URL : arrêt et transmission à ZEUS (une évolution du code serait nécessaire).
- **F2 (mineur)** : le message « fichier d URL de recette absent » renvoie à « étape 6.5 ». Ce renvoi reste valable, puisque 6.5 renvoie à 9.3 bis.
- **F3 (suggestion pour SECURITY, non bloquante)** : la commande de 9.3 bis fait coller l'URL dans la ligne de commande, qui reste dans l'historique PSReadLine du profil, lisible sur le même compte. Une variante sans retaper est `[IO.File]::WriteAllText('…\url_webhook_recette.txt', (Get-Clipboard))`, puis la purge N4 du presse-papiers.
- **F4 (hors périmètre OUT-2, signalé)** : SEC-NE-21 Q3 recommande, après import, de vérifier que la conservation des exécutions du candidat est restée à `none`. L'étape 8 ne le demande pas explicitement : seul 9.5 le demande pour l'appelant.

## 6. Écarts et points non exécutés

- **[NE]** La commande exacte de l'étape 10 (`-SimulationSeule`, sans `-Webhook` ni `-ModeTest`) n'a pas été rejouée : l'outil a refusé l'appel (D-079, arrêt sur ce point, pas de contournement).
  - [S] Elle reste exécutable par lecture : seuls `-Campagne` et `-GoRef` sont obligatoires, et la sortie a lieu (l. 80-85) avant toute URL.
  - Le chemin `-SimulationSeule` est couvert par la suite (4 tests, avec `-Webhook` et `-ModeTest`).
- **[NE]** Aucune exécution hors banc avec un vrai fichier d'URL. Rien sous `C:\NILS\restreint\`, ni réseau, ni n8n, ni Supabase, ni LLM. Le comportement de n8n (forme de l'URL de production) n'est pas vérifié.
- **Non bloquant, déjà signalé par DEVOS** : `journal.log` écrit `hote=<hôte>` (l. 97 et l. 57). L'arbitrage revient à SECURITY.

## 7. Intégrité [V]

- Copie de travail : branche `eng/out-2`, HEAD `d675e1d`, `git diff --quiet HEAD` = 0 au début et à la fin.
- Blobs des fichiers candidats identiques au commit :
  - `campagne.ps1` `3b74b917f5` ;
  - `campagne_commun.ps1` `7018aa526e` ;
  - `dialoguer.ps1` `1d406e829a` ;
  - fiche 05 `68ef3b52df` ;
  - tests `187f9178b4` ;
  - SEC-NE-21 `6e826d53ea` ;
  - DECISIONS `0125c47165`.
- Fichier non suivi apparu pendant la qualification : `preparation/K2/SEC-NE-21b_sortie_OUT-2.md`, attribué à SECURITY. QUALYS ne l'a pas lu et ne l'a pas utilisé.
- QUALYS n'a fait ni commit, ni changement de branche, ni modification du candidat ou des tests.
