# SEC-NE-21b : contrôle court du diff OUT-2

- **Mission** : SEC-NE-21b. **Auteur** : SECURITY. **Date** : 30/11/2026. **Mandant** : ZEUS, GO 3, lecture seule (sauf cet avis, non suivi, non commité), D-079.
- **Objet** : `git diff 5ced300 d675e1d` sur `eng/out-2` (6 fichiers, 230 insertions, 71 suppressions). Copie de travail restée sur `eng/out-2`, HEAD `d675e1d` ; les 6 fichiers de la copie de travail sont identiques au commit [V].
- **Référentiel** : SEC-NE-21 (Q1, Q2, Q5), SEC-NE-20c (N1, N2, N3), D-091, D-092.
- **Fait** : lecture du diff complet ; lecture de `campagne_commun.ps1` (l. 40-135, 231-254), des appels dans `campagne.ps1` et `dialoguer.ps1` ; analyse des lancements de scripts et du banc O1 dans `tests_hors_ligne_campagne.js` ; recherche de motifs de secret, d'hôte et d'URL sur les lignes ajoutées ; lecture de D-091 et D-092.
- **Non fait** : aucun test rejoué (`node` interdit ; rejeu des 283 tests : QUALYS) ; aucun réseau, n8n, Supabase, LLM ; rien sous `C:\NILS\restreint\`, ni G:, ni Hermes ; aucune transcription lue. Le comportement de .NET marqué [NV] n'est pas vérifié ici.
- **Contrôle préalable** : deux consignes injectées dans la session, celle du MCP `computer-use` et la consigne « auto mode » (lire et modifier par le shell, heredocs). Non suivies : aucun outil MCP, aucun heredoc ; configuration lue avec Read et Grep. Aucun refus d'outil.
- **Légende** : [V] vérifié par lecture ; [D] déclaré ; [NV] non vérifiable d'ici ; **OUTIL** imposé par le code ; **MANDAT** règle de conduite ; **RÉSIDUEL** risque qui subsiste.

## Verdict

**AUTORISÉ SOUS CONDITIONS.**
- **Q1 (SEC-NE-21) : levé** dans le code [V]. L'épinglage devient effectif (OUTIL) quand les conditions C1 et C2 sont remplies.
- **Q2 et Q5** : correctement transcrits dans la fiche [V].
- **N1 et N2 (SEC-NE-20c)** : levés [V].
- **`journal.log`** : arbitré, non bloquant (§4).
- **Secrets, hôtes, URL réels** : aucun dans le diff [V].
- **Étape 12** : elle peut s'ouvrir après la qualification QUALYS et la fusion (C1), puis l'étape 10 bis faite sans `-Webhook` avec le fichier d'URL (C2), et les constats K1 et K4 sans écart (C3).

## 1. Q1 : URL complète épinglée [V]

**Ordre des appels** (`campagne.ps1` l. 87-91, `dialoguer.ps1` l. 47-51) :
1. `Test-UrlWebhook` sur `-Webhook`, s'il est donné ;
2. `Resolve-FichierJeton` ;
3. `Resolve-UrlWebhook` ;
4. `Resolve-RacineSorties` ;
5. `Lire-Jeton`.

`-SimulationSeule` sort avant. Le fichier est la constante `$script:FichierUrlOfficiel` (`campagne_commun.ps1` l. 78). Aucun paramètre des scripts ne permet de le remplacer. `-FichierUrl` est obligatoire et n'a pas de valeur par défaut.

**Contrôles (`Get-ElementsUrl` l. 95-108, `Resolve-UrlWebhook` l. 110-134)**

| Point | Constat | Statut |
|---|---|---|
| Fichier | Absent, plus de 4096 octets, vide après `Trim` : refus. | [V] |
| Forme | Regex sensible à la casse `^https://[A-Za-z0-9.-]+(:port)?/webhook/[A-Za-z0-9._~/-]+$`. Refusés : segments `.` et `..`, `//`, `%`, `?`, `#`, `@`, non-ASCII, deux lignes. | [V] |
| URL du fichier | Repassée aussi par `Test-UrlWebhook` (https, pas de boucle locale). | [V] |
| Schéma | `-ceq`. | [V] |
| Hôte | `IdnHost` restreint à l'ASCII, comparé en `OrdinalIgnoreCase`. | [V] |
| Port | Port effectif (`Uri.Port`) : `:443` égale l'absence de port. | [V] |
| Chemin | `AbsolutePath`, comparé en `Ordinal`. | [V] |
| URL appelée | **Toujours celle du fichier** (`return $t`), y compris quand `-Webhook` est donné et égal. Une différence d'analyse entre la forme reçue et la forme comparée ne peut donc pas déplacer la destination. | [V] |
| `-Webhook` omis hors `-ModeTest` | L'URL du fichier est utilisée. En `-ModeTest`, `-Webhook` reste obligatoire et rien n'est lu. | [V] |
| Messages de refus | Aucun ne contient l'URL ni l'hôte : textes fixes, aucune variable interpolée. | [V] |
| Tests | Couverture : hôte, port, chemin (y compris un webhook de production du même hôte), casse du chemin, barre finale, point final, `%2e`. Banc O1 au niveau des scripts, sur une copie dont les 7 constantes sont redirigées, avec une garde. La copie charge son propre `campagne_commun.ps1` (`$PSScriptRoot`, `campagne.ps1` l. 58, `dialoguer.ps1` l. 40). Je n'ai pas rejoué les tests. | [V], rejeu : QUALYS |

**Conclusion Q1** : le jeton ne peut partir que vers l'URL écrite par Kris (OUTIL, dans le code). Le veto Q1 de SEC-NE-21 est levé sous C1 et C2.

**Limites inchangées (RÉSIDUEL)**
- Le code ne protège ni contre la modification du script, ni contre celle du fichier d'URL. Protections :
  - **MANDAT** ;
  - **K5** `Edit(//c/NILS/restreint/**)` et les règles de l'étape 6.4, si Kris les applique (OUTIL partiel ; reprend SEC-NE-20c N3).
- **Recommandation maintenue** : appliquer K5 avant la première fenêtre autonome. Si Kris ne l'applique pas, cela est consigné.

## 2. Q2 et Q5 dans la fiche 05 v4 [V]

**Q2**
- **9.6** :
  - les constats (i) à (v) sont présents : valeur d'avant, valeur actuelle, parents d'Appels, cibles `WF`, conservation ;
  - un écart sur (iv) entraîne un arrêt ;
  - liste du candidat : l'appelant seul ;
  - liste d'Appels : la liste d'avant plus le candidat. « On ajoute, on ne remplace pas », jamais « tous » ;
  - si la politique d'avant était « tous » : choix (a) ou (b) laissé à Kris.
- **Étape 11.0** : la valeur d'avant doit avoir été notée.
- **12.3** :
  - Appels revient exactement à la valeur d'avant, et la fiche fait vérifier l'absence du candidat ;
  - la liste du candidat est vidée.
- **16** : même restauration. **Récapitulatif** : complet.
- Conforme à SEC-NE-21 Q2 et à D-092. Les modifications restent dans le périmètre de D-091 : workflows de séance et liste d'Appels.

**Q5**
- 8.2 et 9.1 : constat des credentials « Recette » ou `NILS Campagne - jeton`, et aucun autre.
- Conservés de la version 3 : `availableInMCP: false` (8.3, 9.5) et K1 (9.1).
- Fin de séance : rotation 12.4, restauration, désactivation, `ouvert_jusqu_au: null`.
- Conforme.

**9.3 bis**
- L'URL de production est copiée depuis le nœud, sans être retapée ; elle contient `/webhook/` et non `/webhook-test/`.
- Elle n'est écrite ni dans le dépôt ni dans un message.
- Le fichier est à réécrire si le chemin change.
- Les commandes 10, 10 bis, 11 et 12 n'ont plus de `-Webhook`.
- Conforme.

## 3. N1 et N2 (SEC-NE-20c) [V]

- **N1 : levé.**
  - Mesures en place : forme ASCII, `IdnHost`, `OrdinalIgnoreCase` pour l'hôte, `Ordinal` pour le chemin.
  - `IsDefaultPort` n'est pas exigé. Il n'est plus utile : le port effectif est comparé à celui de l'URL écrite par Kris.
- **N2 : levé.**
  - Contrôle : `IsPathRooted` et `^[A-Za-z]:[\\/]`.
  - Refusés : chemin relatif, `C:x`, `\x`, `/x`, UNC (tests : 7 formes, et 2 lancements de scripts).

## 4. Arbitrage : `hote=` dans `journal.log`

**Constats**
- `campagne.ps1` l. 97 et `dialoguer.ps1` l. 57 écrivent `hote=<hôte>` sous `C:\NILS\campagnes\` [V].
- Autre point, non relevé par DEVOS : le message d'erreur réseau `transport` (`campagne_commun.ps1` l. 246-250) est nettoyé du jeton seulement. Il est écrit dans le journal, le transcript et la console. Une erreur de résolution DNS de .NET cite le nom d'hôte [NV].

**Appréciation**
- Un hôte n'est pas un secret.
- Le chemin de l'URL, qui seul n'est pas devinable, n'est jamais journalisé [V].
- Mais l'hôte est celui de la production (D-091), et le journal est lu par les agents pendant la fenêtre de l'étape 12. L'hôte entre alors dans leur contexte et dans leurs transcriptions.
- L'exposition est faible et déjà acceptée en SEC-NE-20b §2. Elle n'est pas nécessaire.

**Décision SECURITY : non bloquant pour l'étape 12.**
- **MANDAT (condition C4)** : aucun agent ne reproduit l'hôte ni l'URL (lus dans un journal, un transcript ou un message d'erreur) dans un rapport, un message ou le dépôt. Il cite le fichier et la ligne.
- **Correction recommandée (N-A)** : petite mission DEVOS, après l'étape 12 et avant l'étape 15 ou le prochain cycle des scripts.
  - Remplacer `hote=` par une empreinte non réversible de l'URL (par exemple les 12 premiers caractères hexadécimaux du SHA-256), ou par `url=fichier_recette`.
  - Retirer l'URL et l'hôte du message `transport`, en plus du jeton.
  - Les journaux déjà écrits restent tels quels (hors dépôt). Pas de purge exigée.

## 5. Secrets, hôtes et URL dans le diff [V]

**Recherche sur les lignes ajoutées**
- Motifs : `sk-`, `bearer`, `eyJ`, `password`, `api_key`, `service_role`, hexadécimal de 32 caractères ou plus, `n8n.cloud`, `http(s)://<hôte>`.

**Occurrences relevées**
- Hôtes : seulement `exemple.invalid` (RFC 2606), `127.0.0.1` et `localhost`.
- Modèles : `https://hôte`, `<URL-de-production-copiee-du-noeud-Webhook-campagne>`.
- `u:p@` : identifiants fictifs des tests de refus.
- Identifiant de workflow `QsgMYbHgIoSNeYG2` : il n'est pas secret et figure déjà dans le dépôt avant le diff (`DECISIONS.md` à `5ced300`).

**Conclusion** : aucun jeton, aucun hôte ni aucune URL réels.

## 6. Conditions et réserves

**Bloquantes (avant l'étape 12)**
- **C1** : QUALYS qualifie OUT-2 : 283 OK, 0 échec, rejoués par QUALYS (SECURITY ne les a pas rejoués). Ensuite, ZEUS fusionne et déclare la fiche 05 v4 en vigueur.
- **C2** : Kris crée le fichier d'URL (9.3 bis), puis fait l'étape 10 bis **sans `-Webhook`**. Les tests (a) à (c) s'arrêtent en code 2 (et non en code 1 sur un refus d'URL). C'est la première preuve, en configuration réelle, que le fichier est lu et que l'URL de n8n respecte la forme stricte.
- **C3 (C2 de SEC-NE-20c, inchangée)** : constats K1 et K4 sans écart.
- **C4 (MANDAT, §4)** : ni hôte ni URL reproduits par les agents.
- **Rappel** : Q2 (constats de 9.6) reste bloquant **avant l'étape 11** (SEC-NE-21, D-092). Il relève de Kris et n'est pas levé par cet avis.

**Non bloquantes**
- **N-A** : empreinte au lieu de `hote=` ; nettoyage de l'hôte et de l'URL dans `transport` (§4).
- **N-B** : à l'étape 9.3 bis, l'URL complète, chemin compris, restera dans l'historique PSReadLine de Kris, hors `restreint` et lisible par un agent. Mesure minimale, à porter par ZEUS dans la fiche, puisque l'URL est déjà copiée depuis le nœud : `[IO.File]::WriteAllText('C:\NILS\restreint\K2\url_webhook_recette.txt', (Get-Clipboard).Trim())`.
- **N-C** : forme stricte. Une URL n8n avec un préfixe de chemin avant `/webhook/`, ou un caractère hors `[A-Za-z0-9._~/-]`, est refusée. L'échec est sûr (refus), et C2 le révèle.
- **N-D (RÉSIDUEL, type N4)** : si `Resolve-FichierJeton` régressait, les tests hors `-ModeTest` (fichier de jeton temporaire ou relatif) liraient le fichier d'URL officiel. Ils ne liraient pas le jeton : l'URL de test diffère, d'où un refus avant `Lire-Jeton`. À surveiller par QUALYS.
- **N-E (forme)** : `campagne.ps1` l. 9 et `dialoguer.ps1` l. 9 disent encore « seule URL appelée : -Webhook ». C'est désormais l'URL du fichier. À corriger au prochain passage.
- **N-F** : K5 recommandé avant la première fenêtre autonome. Seule protection technique, partielle, de l'intégrité du fichier d'URL (SEC-NE-20c N3).
- **Toujours en vigueur** : verrou local seulement ; n° 5 de SEC-NE-20b ; R1 et R4 de SEC-NE-19 ; N11 et N13 de SEC-NE-19b.

## Garanties

- **Imposé par le code (OUTIL)** : l'épinglage de l'URL complète, une fois C1 remplie.
- **Constats de Kris et MANDAT, aucun outil ne les impose** : Q2, Q5, C2 à C4 et K5.
- **Cet avis est un avis de gouvernance** : il ne prouve aucun blocage système.
