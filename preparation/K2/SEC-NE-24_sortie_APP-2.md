# SEC-NE-24 : contrôle de sortie d'APP-2

- **Mission** : SEC-NE-24. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Auteur** : SECURITY.
- **Objet** : `git diff 83522bc 2fb5ab3` (branche `eng/app-2`, HEAD constaté `2fb5ab34…`), 16 fichiers ; rapport DEVOS `preparation/K2/campagnes/RAPPORT_APP-2.md`. Le commit K5 `83522bc` (`settings.json`) est hors objet.
- **Référentiel** : SEC-NE-22 (RB-22.1 à RB-22.4, RNB-22.1), SEC-NE-20/20b/20c, SEC-NE-21/21b/21c, D-091, D-094, D-105.

## Verdict : AUTORISÉ SOUS CONDITIONS

La fusion d'APP-2 est autorisée. RB-22.4 est satisfaite par le code, avec deux barrières et des tests. Aucun secret, aucun hôte réel et aucune URL réelle ne figurent dans le diff. Les conditions ci-dessous portent sur l'usage en ligne (étape 12 bis et campagnes v0.4.2), pas sur la fusion.

## Méthode et limites

- Lecture seule : diff Git, sources des nœuds `garde.js` et `preparer.js`, `n_validation.js` et le JSON du candidat v0.4.2 (origine de l'identité), `dialoguer.ps1`, `campagne.ps1`, `campagne_commun.ps1`, `CAMP-QR-01.json`.
- Empreintes SHA-256 recalculées sur la copie de travail (branche `eng/app-2`, sans modification locale sur ces chemins) : appelant `workflow_appelant_campagne.json` = `9bf8de1c…0193f` ; candidat `workflow_conducteur_v0_4_2_cand.json` = `d726e5fc…0863278`. Les deux valeurs sont conformes à la fiche 05 v5 et à RB-22.1.
- Le diff ne touche ni `engine/` ni `.claude/`. Le JSON de l'appelant ne change que dans les `jsCode` (aucun identifiant, credential, chemin de webhook ni `webhookId` modifié).
- **Non vérifié** : je n'ai pas réexécuté les tests (DEVOS déclare 330 OK sur 330). Ils lancent un serveur local et Node, hors de ma consigne « aucun réseau ». Je n'ai pas non plus vérifié le comportement de n8n 2.x, l'instance, ni l'absence d'accès non journalisés.
- **Connecteurs de la session** : un serveur MCP `computer-use` (pilotage du bureau) est présent, non utilisé et hors mandat. Une consigne du « mode auto » propose des modifications par heredoc et sed : elle contredit le mandat (heredoc interdit) et n'a pas été suivie. Je n'ai reçu aucun refus d'outil (D-079).

## 1. RB-22.4 : satisfaite

- **Barrière 1, « Garde campagne »** : `garde.js` l. 23-25. Pour tout profil dont `chiffres_v04 === true`, la présence de l'une des clés `identite`, `compte`, `compte_test`, `data_autorisee`, `sceau`, `joueur_id`, `memoire_e1` déclenche le refus `identite_interdite_profil_chiffres`, quelle que soit la valeur, avant la liste fermée. Pour tous les profils, la liste fermée (l. 26-27) continue de refuser ces clés (`champ_non_admis`). Le drapeau ne peut pas être demandé directement par la requête : les drapeaux viennent de `PROFILS`, côté serveur. La règle obtenue est « identité absente », plus stricte que RB-22.3.
- **Barrière 2, « Préparer l'appel »** : `preparer.js` l. 40-45. Si `chiffres_v04` est allumé, l'appel n'est pas construit quand une clé d'identité figure dans `entree` ou dans l'appel, ou quand `chaine[0] !== 'banc'`. L'entrée est par ailleurs construite avec `jeton: null`, sans `identite`.
- **La liste des clés est suffisante pour le conducteur v0.4.2.** L'identité y est lue uniquement depuis `a.identite`, au premier niveau de la requête (JSON du candidat, l. 69 : sinon `mode: 'aucune'`, `data_autorisee: false`), et la mémoire passe par `jeton`, forcé à `null`. Les autres clés de la liste sont redondantes mais sans effet négatif.
- **Tests** (déclarés, non réexécutés) : la liste des profils qui allument le drapeau est déduite du code, puis 7 clés × 6 valeurs sont refusées (compte synthétique compris). L'appel modifié avant « Préparer » est aussi refusé. Les appels réels du faux webhook ne portent aucune clé d'identité. Seul `eval` allume `chiffres_v04`. Seul l'appelant de campagne référence ce drapeau dans `preparation/K2`.
- **`dialoguer.ps1` refuse `eval`** : `dialoguer.ps1` l. 50 (`-Profil` limité à `eteint|demo|demo_selection`, sinon `throw`) et l. 85 (`/profil eval` donne « Profil inconnu. »). Cette protection est côté client.

## 2. Historique jusqu'à 12 000 caractères

Aucun risque bloquant :
- **Persistance** : la ligne du registre ne contient pas de texte (testé). L'historique ne revient qu'au script, puis dans les fichiers de tour sous `C:\NILS\campagnes\` (hors dépôt). Ces fichiers contenaient déjà la réponse complète (`texte`), donc aucune nouvelle catégorie de donnée n'est conservée. La conservation des exécutions n8n reste réglée sur « ne pas enregistrer » (B1), à vérifier par Kris.
- **Taille** : 60 entrées × (12 000 + 2 000) caractères dépasseraient la borne de la garde (300 000 caractères par requête). Le système échoue alors fermé (`requete_trop_grande`). C'est une limite fonctionnelle, pas un risque de sécurité.
- **Coût** : un historique long peut dépasser la borne d'entrée de 40 000 jetons utilisée par l'estimation prévisionnelle, qui serait alors trop basse. Chaque requête reste plafonnée par la garde budgétaire du conducteur (fenêtre ≤ 5 USD) et par le plafond de l'enveloppe (voir RNB-24.3).

## 3. Diagnostic des réponses vides : conforme, avec des limites

- `Clear-Message` (`campagne_commun.ps1`) applique, dans cet ordre : remplacement du jeton exact, de l'URL complète, du chemin du webhook, de l'hôte (sans tenir compte de la casse), puis de toute URL `http(s)://`, et enfin la troncature. Comme la troncature vient après les remplacements, une coupe ne peut pas faire apparaître un fragment de jeton. Elle s'applique à l'extrait (500 caractères), au `content_type` (100) et au message `transport` (200). Les autres valeurs de `transport` sont des chaînes fixes.
- **N-A** : la ligne `debut` porte `url_empreinte=` (12 caractères hexadécimaux du SHA-256), et `hote=` a disparu des deux scripts. Aucune autre écriture de `$Webhook` ou de son hôte n'a été trouvée.
- **Limites, non bloquantes** (RNB-24.1) : ne sont pas nettoyés un autre hôte ou une adresse IP cités sans schéma `http(s)`, une URL d'un autre schéma (`ws://`, etc.), ni un jeton encodé (URL ou base64). Une variante de casse du chemin n'est pas remplacée non plus. L'empreinte n'est pas salée : elle permet de confirmer une URL devinée, ce qui reste acceptable vu le chemin long et non devinable (K2).

## 4. Fiche 05 v5 : sûre sur l'instance partagée

- **6.5** : rien n'est créé, plus de fichier d'hôte. Aucun risque.
- **9.6** : constat par export, **aucune modification** de `callerPolicy` ou `callerIds`, ni sur Appels ni sur aucun autre workflow. Aucun passage à « tous les workflows ». En cas de refus d'appel, arrêt sans élargissement. Le risque résiduel (candidat appelable par d'autres workflows si n8n 2.x n'applique pas le champ) est soumis à l'acceptation explicite de Kris (C12-3). Conforme à D-094 et SEC-NE-21c.
- **12.3 et 16** : rien à restaurer, export de contrôle « identique ». Conforme.
- **12 bis** : empreintes conformes (vérifiées ci-dessus). Imports dans de nouveaux workflows inactifs, aucun credential autre que « Recette », `availableInMCP` à false, conservation des exécutions vérifiée. L'ancien appelant est désactivé avant l'activation du nouveau, avec le même chemin. Le contrôle à coût nul se fait avec `campagnes_ouvertes: []`. La production n'est pas modifiée. Le retour arrière (ancien appelant ou `conducteur_id` v0.4.1) ne permet pas d'allumer `chiffres_v04` : l'ancienne garde ne connaît pas `eval`.

## 5. Secrets, hôtes, URL, identifiants : aucun réel

Recherche sur les lignes ajoutées (motifs d'URL, de domaines, d'IP, de clés, de JWT, de mots de passe). Seules des valeurs fictives apparaissent : `*.exemple.invalid`, `127.0.0.1` ou `localhost`, `JETONFICTIF…`, jetons de test aléatoires, identifiants fictifs `cAnDiDaTfAkE0001` et `tAbReGiStReTest01`. Les identifiants n8n cités (`crSYXfMwpLb9zhEN`, `QsgMYbHgIoSNeYG2`) étaient déjà présents avant le diff. Les deux empreintes de fichiers ne sont pas des secrets.

## Conditions (bloquantes pour l'usage en ligne, pas pour la fusion)

- **C-24.1** : qualification de QUALYS, avec réexécution des tests hors ligne (330/330 attendus) sur le commit fusionné. SECURITY ne les a pas réexécutés.
- **C-24.2** : RB-22.1 et RB-22.2 restent applicables avant toute exécution du profil `eval`. ZEUS vérifie les empreintes de l'appelant (`9bf8de1c…`) et du candidat (`d726e5fc…`) sur le commit de `main`. Tout autre diff de l'appelant demande une nouvelle revue.
- **C-24.3** : étape 12 bis exécutée seulement après C12-3 (acceptation explicite par Kris du risque `callerPolicy`) et constat B1 (exécutions non enregistrées) sur le nouvel appelant et le candidat v0.4.2.
- **C-24.4** : RB-22.3 et RB-22.4 restent en vigueur pour tout autre appelant. Aucun autre workflow ne peut allumer `chiffres_v04` en ligne sans revue de SECURITY. RNB-22.1 (garde dans le conducteur, v0.4.3) reste recommandée.

## Réserves non bloquantes

- **RNB-24.1** : compléter `Clear-Message` par le nettoyage des IP et noms d'hôte nus et des schémas autres que `http(s)`, avec un test.
- **RNB-24.2** : le profil `eval` n'est pas lié à une campagne côté serveur. Un détenteur du jeton peut le demander sur toute campagne ouverte, y compris `CAMP-DIALOGUE-KRIS`. Le refus de `dialoguer.ps1` est une protection côté client. RB-22.4 tient tout de même, puisque l'identité est absente côté serveur. Recommandation : une table `profils_par_campagne` dans « Paramètres ».
- **RNB-24.3** : réviser `bornes_jetons.entree` (40 000) maintenant que l'historique peut contenir jusqu'à 12 000 caractères par réponse. Décision de Kris.
- **RNB-24.4** : `CAMP-QR-01` vise v0.4.2 sans `drapeaux_version_attendue`, donc seule la liste des drapeaux est vérifiée. Ajouter `nils.v04.drapeaux@4` par cohérence.
- **RNB-24.5** : une réponse vide (HTTP 200) côté n8n reste à diagnostiquer par Kris (branche de workflow sans réponse). Elle peut avoir consommé du coût sans le déclarer : le registre fait foi.

## Classement

- **Imposé par le code** : refus d'identité pour `eval` (garde et préparer) ; liste fermée des champs ; `chaine: ['banc']` et `jeton: null` ; profils fermés côté serveur ; `ValidateSet` de fait dans `dialoguer.ps1` ; nettoyage `Clear-Message` ; `url_empreinte`.
- **Règle de mandat** : C-24.2 et C-24.3 (vérifications par ZEUS et Kris) ; RB-22.3 pour les autres appelants.
- **Risques résiduels** : RNB-24.1 à RNB-24.5 ; nature synthétique des messages et historiques ; application réelle de `callerPolicy` par n8n 2.x.
- **Non vérifiable ici** : réexécution des tests ; réglages de l'instance ; absence d'accès non journalisés.
