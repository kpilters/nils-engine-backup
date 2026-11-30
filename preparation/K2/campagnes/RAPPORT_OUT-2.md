# RAPPORT OUT-2 : épinglage de l'URL complète du webhook, corrections de la fiche 05

- **Mission** : OUT-2 (mandant ZEUS, GO 3, 30/11/2026). **Responsable** : DEVOS. **Branche** : `eng/out-2`, créée depuis `main` (`5ced300`). Pas de fusion.
- **Contrat** : SEC-NE-21 Q1, Q2, Q5 ; SEC-NE-20c N1, N2 ; QUAL-OUT1-R1 O1 ; D-091, D-092.
- **Nœuds de l'appelant n8n** : inchangés (aucune empreinte ni JSON régénéré). `engine/`, `contrats/`, `.claude/`, `.gitignore`, `.gitattributes`, `etudes/ATLAS-E02/` non touchés.
- **Décision de conception** : le fichier d'URL **remplace** le fichier d'hôte (`hote_recette.txt` n'est plus lu ; `Assert-HoteRecette` et `FichierHoteOfficiel` sont supprimés). Conséquence : les tests R1 propres au fichier d'hôte ont été remplacés par leurs équivalents sur le fichier d'URL (voir « Tests remplacés »).

## 1. Exigences, fichiers, lignes, tests

Fichiers : `outils/campagne_commun.ps1` (CC), `outils/campagne.ps1` (CA), `outils/dialoguer.ps1` (DI), `preparation/K2/campagnes/tests_hors_ligne_campagne.js` (TS), `preparation/K2/INTERVENTION_KRIS_05.md` (F05).

| Exigence | Où | Tests (TS) |
|---|---|---|
| Q1 : fichier d'URL officiel `C:\NILS\restreint\K2\url_webhook_recette.txt` (constante, jamais lue par défaut) | CC l. 78 | « OUT-2 : fichier d'URL officiel… -FichierUrl obligatoire… plus de fichier d'hôte » |
| Q1 : forme ASCII `https://hôte[:port]/webhook/<chemin>` (sans identifiant, paramètre, `..`, `//`) | CC `Get-ElementsUrl` l. 95 | cas B6 à B13, F/G* (refus de forme) |
| Q1 : comparaison ordinale schéma, hôte (IdnHost, OrdinalIgnoreCase), port effectif, chemin (Ordinal, sensible à la casse), avant toute lecture du jeton ; refus code 1 sans afficher URL ni hôte | CC `Resolve-UrlWebhook` l. 110 ; appel CA l. 89, DI l. 49 (après `Resolve-FichierJeton`, avant `Lire-Jeton`) | A1 à A4 (acceptés), B1 à B5, B12, B14 (« ne correspond pas »), « aucun message ne montre l'URL ni un hôte », « ordre Test-UrlWebhook, Resolve-FichierJeton, Resolve-UrlWebhook, Lire-Jeton » (x2) |
| Q1 : `-Webhook` omis hors `-ModeTest` = URL du fichier (Webhook non obligatoire) | CA l. 45, DI l. 30 ; CC l. 110 s. | A4 ; bancs « -Webhook omis » |
| Q1 : fichier absent, vide, mal formé, non https, boucle locale : refus | CC `Resolve-UrlWebhook` | F0, F0b, FVIDE, GVIDE, F/G{DEUX, HTTP, HOTE, QUERY, USER, SANSWH, POINT, UNI, HTTPMAJ, BOUCLE} |
| Q1 : en `-ModeTest`, rien de réel lu ; 127.0.0.1/localhost seulement ; chemins injectés | CC `Resolve-UrlWebhook` (branche `-ModeTest`), `-FichierUrl` obligatoire | T1 à T4 ; « -ModeTest sans -Webhook : refus » (x2) |
| N1 : ASCII `^[A-Za-z0-9.-]+$` imposé à l'hôte, IdnHost, OrdinalIgnoreCase, port effectif | CC l. 95-108, 110-130 | « N1 (SEC-NE-20c) » (statique) + B2, B10, B12, A3 (dynamique) |
| N2 : `-FichierJeton` relatif refusé hors `-ModeTest` (aussi `C:x`, `\x`, `/x`) | CC `Resolve-FichierJeton` l. 89 | « N2 (SEC-NE-20c) » (7 formes + `-ModeTest` admis) ; N2 script (x2) ; banc N2 (x2) |
| O1 : banc au niveau des scripts, copie avec constantes redirigées, sans lire ni créer sous `C:\NILS\restreint` | TS l. 429 s. | « O1 : banc : 7 redirections… » (garde : le banc ne tourne que si la copie ne contient plus aucun chemin officiel hors commentaires) ; 42 cas de banc (campagne.ps1 et dialoguer.ps1) : fichier absent, hôte, port, chemin, schéma, paramètre, fichier vide, hôte seul, deux lignes, http, hors `/webhook/` (avec et sans `-Webhook`), témoins positifs (URL identique, hôte en majuscules + port 443, `-Webhook` omis : arrêt à « jeton introuvable », 0 requête), N2, `-FichierJeton` hors K2 ; canari de jeton jamais affiché |
| F05 : 6.5 (renvoi), 9.3 bis (création du fichier d'URL, après 9.3), 8.2 et 9.1 (Q5, credentials), 9.6 (Q2), 12.3 (restauration exacte), commandes 10, 10 bis, 11, 12 sans `-Webhook`, récapitulatif, dépendances, 16 | F05 l. 3, 14, 33-34, 43, 47, 54-58, 59-65, 68, 73-74, 83, 85, 93-94, 99, 117, 125 | aucun test (document) ; relecture ci-dessous |

## 2. Décompte des tests

- Avant (`main`, `5ced300`) : **233 OK, 0 échec** (rejoué ici avant modification).
- Après : **283 OK, 0 échec** (`C:\NILS\outils-externes\node-v22.22.3\node.exe preparation\K2\campagnes\tests_hors_ligne_campagne.js`, 58 s).
- Tests remplacés (11, attendus propres au fichier d'hôte, devenus sans objet) : « fichiers d'hôte temporaires » ; 7 tests de `Assert-HoteRecette` (égal, absent, vide, deux lignes ou URL, différent, `-ModeTest`, message sans hôte) ; 2 tests d'ordre des scripts (`Assert-HoteRecette` -> `Resolve-UrlWebhook`) ; test de la constante `FichierHoteOfficiel`. Chacun a son équivalent renforcé sur l'URL (port et chemin en plus). **Aucun attendu n'a été affaibli** ; les tests J, JX, JT (chemin du jeton), le test « -FichierJeton hors K2 : code 1 avant toute lecture » et tous les autres sont inchangés.
- 222 tests existants inchangés ; 61 tests nouveaux ou de remplacement.

## 3. Écarts, limites, points à signaler

1. **Bug de banc découvert et corrigé** : `GetFullPath` du .NET Framework développe les noms courts 8.3 (`KTSERV~1`). La racine de sortie du banc est donc calculée sur le chemin long (`fs.realpathSync.native`). Sans effet sur le code livré.
2. **`-Webhook` accepté en plus du fichier** : s'il est donné, il doit être identique (sinon refus). L'URL appelée est toujours celle du fichier. Cas particulier : une URL de la forme `https://hôte:443/...` est égale à l'URL sans port (port effectif).
3. **Forme stricte** : le chemin n'admet que `[A-Za-z0-9._~/-]` après `/webhook/` ; une URL de n8n avec un autre caractère (par exemple `:`, `%`) serait refusée avec le message de forme. Le chemin long non devinable de K2 (étape 9.3) doit s'y tenir : à signaler si Kris en choisit un autre. Les URL de test `/webhook-test/` sont refusées (hors `/webhook/`).
4. **Le journal** de `campagne.ps1` et `dialoguer.ps1` écrit toujours `hote=<hôte>` dans `journal.log` (comportement antérieur, hors C:\NILS\restreint, non modifié). Les messages de refus et l'affichage n'ont ni URL ni hôte. À arbitrer par SECURITY si le journal doit être purgé de l'hôte.
5. **Protection du fichier d'URL** : comme pour l'ancien fichier d'hôte, son intégrité repose sur K5 (partielle) et sur le mandat (SEC-NE-20c N3). L'URL épinglée ne protège pas contre un agent qui réécrirait le fichier.
6. **Non exécuté** : aucune exécution réelle de `campagne.ps1` ou `dialoguer.ps1` hors `-ModeTest` avec un vrai fichier d'URL ; aucun accès à `C:\NILS\restreint\`, au réseau, à n8n, Supabase ou LLM ; la fiche 05 n'a pas été rejouée par un tiers. Le rapport de SECURITY (contrôle court après la mission) et la qualification de QUALYS restent à faire.
7. **Fiche 05, statut** : la ligne d'en-tête indique « version 4 », à confirmer par ZEUS (statut officiel de la fiche) après qualification.

## 4. Reproduction

`C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\preparation\K2\campagnes\tests_hors_ligne_campagne.js` (PowerShell 5.1 pour les scripts ; Node de référence).
