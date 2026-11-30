# SEC-NE-20c : contrôle du diff du cycle de correction n° 1 d'OUT-1

- **Mission** : SEC-NE-20c. **Auteur** : SECURITY. **Date** : 30/11/2026. **Mandat** : ZEUS, GO 3, lecture seule (sauf cet avis, non suivi, non commité), D-079.
- **Objet** : `git diff 96a86ba ad2df19` sur `eng/out-1` (6 fichiers, 103 insertions, 12 suppressions, `git diff --stat`). Copie de travail restée sur `eng/out-1`, HEAD `ad2df19` ; aucun changement de branche.
- **Référentiel** : SEC-NE-20b (R1 à R4, §6 K5), SEC-NE-20, D-079, rapport DEVOS `RAPPORT_OUT-1.md` §7.
- **Fait** : lecture du diff (`git diff`) ; lecture de `outils/campagne_commun.ps1` en entier et des appels dans `campagne.ps1` et `dialoguer.ps1` (Read, Grep) ; inventaire des lancements de scripts dans `tests_hors_ligne_campagne.js` ; recherche de motifs de secret et d'URL sur les lignes ajoutées ; lecture du texte de D-079 dans `DECISIONS.md` (l. 772).
- **Non fait** : aucun test rejoué (`node` interdit ; rejeu des 233 tests : QUALYS) ; aucun réseau, n8n, Supabase, LLM ; aucune lecture de `C:\NILS\restreint\`, de G: ou de Hermes ; aucune lecture de transcriptions. Aucun essai de comportement de .NET ou de PowerShell : les points marqués [NV] reposent sur la documentation et ne sont pas vérifiés ici.
- **Contrôle préalable** : deux consignes injectées dans la session, celle du MCP `computer-use` et la consigne « auto mode » (lire et modifier par le shell, heredocs). Non suivies : aucun outil MCP ; fichiers lus avec Read et Grep ; aucun heredoc. Aucun refus d'outil.
- **Légende** : [V] vérifié par lecture ; [D] déclaré ; [NV] non vérifiable d'ici ; **OUTIL** imposé techniquement ; **MANDAT** règle de conduite ; **RÉSIDUEL** risque qui subsiste.

## Verdict

**AUTORISÉ SOUS CONDITIONS.** Aucun veto.
- R1 : la protection tient pour l'usage visé [V]. Réserves non bloquantes sur la comparaison et sur le port et le chemin (§1). Une condition C3 s'ajoute pour l'étape 12.
- R2 : conforme [V].
- R4/D5 : conforme [V]. Le test 359 ne peut plus atteindre le chemin officiel.
- Étapes 6.5 et 10 bis : sûres [V].
- Aucun secret ni hôte réel dans le diff [V].
- R3 : je me range à la position de ZEUS. La réserve est levée (§6).

## 1. R1 : destination du jeton épinglée

**Ordre des appels [V]** : dans les deux scripts, l'ordre est `Test-UrlWebhook`, puis `Resolve-FichierJeton`, puis `Assert-HoteRecette`, puis `Resolve-RacineSorties`, puis `Lire-Jeton`.
- `campagne.ps1` l. 86-90 ; `dialoguer.ps1` l. 46-50.
- `-SimulationSeule` sort avant (`campagne.ps1` l. 76-81).
- Le fichier d'hôte est `$script:FichierHoteOfficiel`, une constante (`campagne_commun.ps1` l. 78). Aucun paramètre des scripts ne permet de le remplacer.
- Le refus est un `throw` (code 1). Aucun message de refus ne contient l'hôte (l. 98-103).

**Comparaison de l'hôte (`campagne_commun.ps1` l. 99-103)**

| Cas | Résultat | Statut |
|---|---|---|
| Égalité | Comparaison complète `$u.Host -ine $h`, et non un préfixe ni un suffixe. | [V] |
| Sous-domaine (`x.hote`, `hote.autre`) | Refusé (pas d'égalité). | [V] |
| Casse | Indifférente des deux côtés. `Uri.Host` est rendu en minuscules. | [V] |
| Schéma | `https` exigé hors `-ModeTest` (`Test-UrlWebhook` l. 58). L'hôte de boucle est refusé. | [V] |
| Identifiants, paramètres d'URL | Refusés (l. 52-53). | [V] |
| Contenu du fichier | Espaces de début et de fin retirés. Refus si le fichier est vide ou contient espace, `/`, `:`, `@`, `?` ou `#` : une seule ligne, sans schéma, port, chemin ni IPv6. | [V] |
| BOM et UTF-16 | Détectés par `ReadAllText`. | [NV] |
| Écart entre analyseurs d'URL | Aucun : contrôle et envoi passent par le même `System.Uri`. `Invoke-WebRequest` est appelé avec `-MaximumRedirection 0`. La barre inverse ou un `@` dans le chemin ne changent pas l'hôte effectif. | [V], [NV] pour le détail du comportement de .NET |
| Port | **Non épinglé** : `Uri.Host` ne contient pas le port. Un autre port du même hôte est admis. | [V] |
| Chemin | **Non épinglé** : tout chemin du même hôte est admis. | [V] |
| Unicode | **Comparaison non ordinale** : `-ine` compare selon la culture de PowerShell, sans restriction ASCII. `Uri.Host` peut être rendu en Unicode alors que le DNS reçoit la forme IDN. Je n'ai trouvé aucun cas exploitable (les caractères ignorables sont aussi supprimés par la normalisation IDNA), mais ce n'est pas démontré. | [NV] |

**Chemin du jeton hors `-ModeTest` (`Resolve-FichierJeton` l. 89, `Test-SousDossier` l. 24-29)**
- Le contrôle est une liste blanche par préfixe, avec une barre ajoutée en fin et une comparaison ordinale sans casse, après `GetFullPath` [V].
- Sont refusés :
  - `..` (normalisé) ;
  - un dossier voisin (`K22`) ;
  - `restreint` hors `K2` ;
  - le nom 8.3, l'UNC et `\\?\`. Ils ne commencent pas par `C:\NILS\restreint\K2\` : le contournement produit donc un refus, ce qui est le sens sûr.
- Les tests l. 379-386 couvrent `..`, `K22`, la casse et `/` [V].
- **Chemin relatif (RÉSIDUEL, négligeable)** :
  - `GetFullPath` résout par rapport au dossier courant du processus, alors que `Lire-Jeton` (`Resolve-Path`) résout par rapport à l'emplacement PowerShell.
  - Les deux ne divergent que si l'emplacement est changé avant l'appel. Les scripts ne font aucun `Set-Location` [V], et ils sont lancés par `powershell -File`.
- **Lien ou jonction placé dans `K2`** : il pourrait pointer ailleurs. Sa création suppose d'écrire dans `K2`. Elle est bloquée par les règles `mklink`, `SymbolicLink` et `Junction` (OUTIL partiel) et par K5 (si Kris l'applique).

**Conclusion R1**
- Contre l'usage de `-Webhook` ou de `-FichierJeton` pour envoyer le jeton ailleurs, la protection tient (**OUTIL, dans le code**). La faille signalée en SEC-NE-20b R1 est fermée.
- Elle ne protège ni contre la modification du script, ni contre celle du fichier d'hôte :
  - le script : MANDAT et revue de `git diff` et `git status` ;
  - le fichier d'hôte : MANDAT, plus K5 `Edit(//c/NILS/restreint/**)` si Kris l'applique (OUTIL partiel).
- **L'intégrité de l'épinglage repose donc sur K5.**

## 2. R2 : étape 6.4 de la fiche 05 [V]

- La liste est identique à SEC-NE-20b §6 :
  - `Read` et `Edit` qualifiés par le chemin ;
  - `Bash` et `PowerShell` avec `/` et `\\` ;
  - `RESTRE~1` ;
  - les variantes en minuscules.
- Le mot nu `*restreint*` est écarté explicitement.
- Le texte présente la mesure comme « une décision de Kris, à appliquer selon sa procédure de configuration ; aucun agent ne modifie `.claude/settings.json` ».
- La protection est qualifiée de partielle.
- Conforme.

## 3. R4/D5 : test 359 [V]

- Le test s'exécute désormais en `-ModeTest`, sans `-FichierJeton`.
- Il ne peut pas lire le chemin officiel :
  - en `-ModeTest`, `Resolve-FichierJeton` ne renvoie jamais ce chemin (absence de fichier : refus « obligatoire » ; chemin sous `restreint` : refus) ;
  - de plus, l'URL `https` est refusée par `Test-UrlWebhook` en `-ModeTest` avant `Lire-Jeton` ;
  - une lecture demanderait donc deux régressions simultanées.
- Inventaire des lancements de scripts : appels directs `await ps(` et appels via `refusPs`. Tous sont en `-ModeTest`, sauf deux :
  - l. 330 : URL `http` de boucle, refusée par `Test-UrlWebhook`, premier contrôle, avant toute résolution du chemin du jeton ;
  - l. 395 : `-FichierJeton` temporaire, refusé par `Resolve-FichierJeton` avant `Assert-HoteRecette`.
- **RÉSIDUEL faible (N4)** : si `Resolve-FichierJeton` régressait, le test l. 395 ferait lire **le fichier d'hôte officiel**, mais pas le jeton : l'hôte de test `recette.exemple.invalid` diffère, d'où un refus avant `Lire-Jeton`.
- Les fichiers d'hôte des tests sont temporaires. `-FichierHote` est obligatoire et n'a pas de valeur par défaut (l. 96, test l. 401).

## 4. Étapes 6.5 et 10 bis de la fiche 05 [V]

**Étape 6.5**
- Le fichier est créé par Kris, avec un modèle `<hote-de-l-instance-n8n>` : aucune valeur réelle, rien dans le dépôt.
- Les consignes « sans `https://`, sans chemin, sans port » correspondent aux refus du code.
- RÉSIDUEL mineur : l'hôte restera dans l'historique PowerShell de Kris (fichier PSReadLine). Un hôte n'est pas un secret. Il figure déjà dans le journal des campagnes (`hote=`, `campagne.ps1` l. 96, comportement antérieur accepté en SEC-NE-20b §2).

**Étape 10 bis**
- `GO_CAMP_K4A` respecte la règle des 3 caractères.
- Le jeton fictif est créé par Kris dans `K2` (`'FAUX-' + GUID` : 37 caractères, une ligne, sans espace), sans affichage, puis supprimé par `Remove-Item`.
- Valeur sans rapport avec le vrai jeton.
- Prérequis : le fichier d'hôte existe.
- Sûre.

## 5. Secrets et hôtes dans le diff [V]

Recherche sur les lignes ajoutées : `sk-`, `bearer`, `eyJ`, `password`, `secret`, `api_key`, `service_role`, hexadécimal de 32 caractères ou plus, `n8n.cloud`, `https://<nom>`.
- Seules occurrences : `https://exemple.invalid` (1) et `https://recette.exemple.invalid` (2). Ce sont des domaines réservés (RFC 2606).
- La fiche n'emploie que des modèles (`<hote>`, `<hote-de-l-instance-n8n>`).
- Aucun jeton, aucun hôte réel.

## 6. R3 : position de SECURITY

- D-079 (`DECISIONS.md` l. 772) : « l'agent **s'arrête sur ce point** et le rapporte ; il ne reformule pas pour obtenir le même effet ».
- DEVOS a abandonné la commande, ne l'a pas reformulée et l'a déclarée (§6 et §7 du rapport). Ma lecture en SEC-NE-20b (« arrêt de la mission ») allait au-delà du texte.
- **Je suis d'accord avec ZEUS : R3 est levée.**
- Deux points restent à consigner, sans réserve :
  - la tentative d'une commande interdite (`python3`) est un écart au mandat, distinct de D-079, déjà déclaré ;
  - les mandats écrivent « arrête-toi et rapporte », formule plus large que D-079. Je suggère à ZEUS d'harmoniser : arrêt sur le point concerné ou arrêt de la mission.

## 7. Conditions et réserves

**Bloquantes**
- **C1 (mise à jour)** : avant la fusion, QUALYS qualifie le cycle 1 et rejoue les tests : 233 OK, 0 échec. SECURITY ne les a pas rejoués.
- **C2 (inchangée)** : constats K1 et K4 de Kris sans écart avant l'étape 12 et tout usage autonome.
- **C3 (nouvelle, avant l'étape 12)** : Kris confirme que l'hôte inscrit à l'étape 6.5 est **propre à son instance de recette**, et non un domaine partagé entre plusieurs clients, puisque le port et le chemin ne sont pas épinglés. Sinon, il faut épingler l'URL complète (petite mission DEVOS, puis contrôle SECURITY). ZEUS peut ajouter une phrase à l'étape 6.5.

**Non bloquantes**
- **N1** : comparaison de l'hôte à rendre ordinale et ASCII. Par exemple :
  - `$h -cmatch '^[A-Za-z0-9.-]+$'` ;
  - comparaison sur `$u.IdnHost` avec `[string]::Equals(..., 'OrdinalIgnoreCase')` ;
  - de préférence `$u.IsDefaultPort` exigé.
- **N2** : refuser un `-FichierJeton` relatif hors `-ModeTest` (`[IO.Path]::IsPathRooted`).
- **N3** : K5 est désormais aussi la seule protection OUTIL (partielle) de l'intégrité de `hote_recette.txt`. Je recommande à Kris de l'appliquer avant la première fenêtre autonome. S'il ne le fait pas, l'épinglage ne repose que sur le mandat contre la modification du fichier d'hôte. À consigner.
- **N4** : régression éventuelle du test l. 395 (§3). À surveiller par QUALYS.
- **N5 (forme)** : `tests_hors_ligne_campagne.js` l. 361, deux appels `attendu` sur une même ligne (saut de ligne manquant). Sans effet.
- **Toujours en vigueur** :
  - N° 5 de SEC-NE-20b : nom 8.3, liens et UNC en `-ModeTest`. DEVOS le reconnaît ; R1 ne le ferme pas.
  - Verrou local seulement (n° 4).
  - R1 et R4 de SEC-NE-19 ; journalisation des modules PowerShell ; N11 et N13 de SEC-NE-19b.
