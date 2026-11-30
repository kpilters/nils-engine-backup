# DIAG-DLG01 v1 : diagnostic de trois anomalies du premier dialogue réel de Kris

Mission DIAG-DLG01 ; mandant ZEUS ; GO 3 ; 30/11/2026 ; responsable DEVOS. Diagnostic seul : aucune correction appliquée, aucun commit, branche `main` inchangée, rien supprimé.
Sources lues (transcriptions autorisées par Kris) : `C:\NILS\campagnes\CAMP-DIALOGUE-KRIS\` sessions `20261130-162459`, `-163412`, `-163723`, `-164010` ; `outils\dialoguer.ps1` ; `outils\campagne_commun.ps1`. Règle C4 : le `journal.log` contient « hôte présent » ; aucun hôte ni URL recopié ici.
Statut des faits : [V] vérifié (preuve citée), [I] inférence, [?] inconnu.

## Synthèse

| # | Anomalie | Cause | Correction | Effort |
|---|---|---|---|---|
| 1 | « ERREUR : transport (http 200) » | [V] Le webhook a répondu HTTP 200 avec un corps sans objet JSON (vide, `null` ou `[]`). Le client range ce cas sous « transport » et jette le corps brut. [?] Pourquoi le webhook a répondu vide : côté n8n, hors de portée. | Client : distinguer et tracer la réponse vide. Serveur : exécution n8n du 16:40:16 à examiner (par ZEUS/Kris). | Client 0,5 j ; serveur inconnu |
| 2 | `verrou.lock` resté, sessions sans synthèse | [V] Les deux verrous sont tenus en ce moment par un processus vivant (session `-164010`, fenêtre encore ouverte). [V] Session `-163723` sortie anormalement : le script n'a aucun `try/finally`. Un verrou orphelin ne bloque pas. | `try/finally` + synthèse écrite à chaque tour. | 0,5 j |
| 3 | ~10 s par réponse | [V] 82 à 91 % du temps = un seul appel de rédaction (gpt-6.2-sol, effort medium), proportionnel aux jetons de sortie. Ni compétence ni modèle de sélection dans ces tours. | Mesure possible dès maintenant ; tracer davantage pour séparer attente / génération / n8n. | Mesure 0,5 j ; levier de gain : décision ZEUS |

---

## Anomalie 1 : « ERREUR : transport (http 200) »

### Faits
- Session `-164010`, tour 1 (message court, « pbm »). `tours\T001.json` : `"http":200`, `"ok":false`, `"latence_client_ms":547`, `"reponse":null`, `"transport":""`. Journal : `transport http=200 ` (détail vide) puis `T1 http=200 ms=547 cout=0 ERREUR : transport (http 200)`. [V]
- Le tour 2 de la même session, avec le même état de départ (historique vide, car le tour 1 n'a pas été accepté), est réussi : 10 091 ms, `ok:true`. Ce n'est donc ni l'état de session ni la forme de la requête. [V]
- Tour 2 : `campagne_registre.cumul_avant_usd = 0`. Le tour 1 n'a donc rien consommé : aucun appel de modèle n'a eu lieu, et la réponse vide est arrivée avant la rédaction (cohérent avec 547 ms, trop court pour un tour complet, dont le plus court fait 4,5 s). [V]
- Délai écarté : 547 ms pour un timeout réglé à 120 s. Encodage écarté : un échec de décodage laisserait une chaîne non vide, donc « reponse non JSON ». Appel à froid écarté comme cause client : 547 ms est plus court que tout tour réussi. [V/I]
- Apostrophe écartée : le tour 4 contient aussi une apostrophe (`\u0027`) et passe. [V]

### Cause côté client (traitement de la réponse)
`outils\campagne_commun.ps1`, fonction `Envoyer-Tour` :
- l. 244 : `texte_brut` = corps décodé. Un corps vide donne `""`.
- l. 253-255 : `if ($res.texte_brut) { try { ... | ConvertFrom-Json } catch { transport = 'reponse non JSON' } }`. Corps vide : on n'entre pas dans le test. Corps `null`, ou espaces : `ConvertFrom-Json` ne lève rien et rend `$null`. Dans tous ces cas `reponse` reste `$null`, `transport` reste vide, `http` vaut 200.
- l. 378-379 `Ecrire-Tour` : quand `reponse` est faux, le corps brut n'est pas écrit (`"reponse":null,"transport":""`). La preuve est donc perdue.
- `outils\dialoguer.ps1` l. 82 et 102 : `if ($rep) {...} else { 'ERREUR : transport (http N)' }`. Tout ce qui n'est pas un objet est étiqueté « transport », et l. 102 `$consec++` le compte comme erreur (deux erreurs de suite arrêtent le dialogue).

### Reproduction hors ligne
Faux webhook local sur 127.0.0.1 (script jetable `...\scratchpad\repro.ps1`, hors dépôt, jeton fictif), appelant `Envoyer-Tour` tel quel :

| Corps du faux webhook (HTTP 200) | reponse | transport | Équivalent T001 ? |
|---|---|---|---|
| vide | null | vide | oui |
| `null` | null | vide | oui |
| espaces | null | vide | oui |
| `[]` | objet vide | vide | message identique côté dialoguer (reponse falsy) |
| texte non JSON | null | « reponse non JSON » | non (transport serait renseigné) |
| JSON conforme | objet, `ok` vrai | vide | n/a |

Les trois premiers cas reproduisent exactement `http=200`, `reponse:null`, `transport:""` de T001. Le corps réel (vide, `null` ou autre) est indiscernable aujourd'hui : voilà le défaut de trace. Aucun test existant (`preparation\K2\campagnes\tests_hors_ligne_campagne.js`) ne couvre un corps 200 vide ; la recherche de « transport » n'y trouve rien.

### Cause côté serveur [?]
Inconnue d'ici : un webhook qui répond 200 sans objet signifie que le workflow s'est terminé sans nœud de réponse alimenté (branche vide). Les tours -162459 (refus `campagne_non_ouverte`) et -163412/-163723 (HTTP 500, avant la correction de droits) sont d'autres événements, sans lien avec cette réponse vide. À vérifier par qui a accès à n8n : l'exécution de 16:40:16, son dernier nœud et sa sortie. Hypothèse [I] : une branche de la recette sans nœud « Répondre » (cas du premier tour d'une session sur message vague).

### Correction proposée (non appliquée)
1. `campagne_commun.ps1` `Envoyer-Tour` : après la ligne 255, classer explicitement : corps vide ou blanc -> `transport = 'reponse vide'` ; objet absent, `null` ou non-objet (tableau, scalaire) -> `'reponse non objet'` ; ajouter `res.longueur_corps`.
2. `Ecrire-Tour` : quand `reponse` est nulle, écrire `corps_brut_extrait` (500 premiers caractères, jeton remplacé comme l. 249), `longueur_corps`, `content_type`. Jamais d'URL.
3. `dialoguer.ps1` l. 102 : afficher « réponse vide du webhook (http 200), aucun coût enregistré, renvoyer le message » ; journaliser la cause (`reponse vide`) au lieu d'un détail vide. Pas de renvoi automatique : un 200 ne dit pas que rien n'a été consommé.
4. Décision à prendre par ZEUS : une réponse vide compte-t-elle dans les deux erreurs consécutives (l. 102, 115) ? Je propose oui, mais avec un message explicite.
5. Serveur (hors périmètre DEVOS ici) : garantir un nœud de réponse sur toutes les branches du workflow, avec `ok:false` et un code d'erreur.

### Tests qui le prouveraient
Ajoutés au fichier de tests hors ligne (faux webhook de `tests_hors_ligne_campagne.js`, option de réponse 200 avec corps vide / `null` / `[]` / blanc / non JSON), `dialoguer.ps1 -ModeTest -Messages` :
- T1 : pour chaque corps, `T001.json` contient un code (`reponse vide` ou `reponse non objet`), `longueur_corps`, et le journal ne contient ni jeton ni URL.
- T2 : le message affiché n'est plus « transport » quand le HTTP est 200 ; reste « transport » pour un 500 et pour un délai.
- T3 : après une réponse vide, un tour suivant correct est accepté et l'historique n'a pas avancé.
- T4 : deux réponses vides de suite arrêtent le dialogue (comportement conservé ou modifié selon la décision 4).
Non exécuté : le test de bout en bout contre le vrai webhook (interdit ici).

Effort : 0,5 jour (client, tests compris). Serveur : à chiffrer après lecture de l'exécution n8n.

---

## Anomalie 2 : `verrou.lock` resté, sessions sans `synthese.json`

### Faits
- `C:\NILS\campagnes\CAMP-DIALOGUE-KRIS\verrou.lock` (0 octet, créé 16:37:23) et `C:\NILS\campagnes\_enveloppes\ENV-KRIS.lock` (0 octet, créé 16:37:23, seul fichier du dossier). [V]
- Ouverture du fichier de verrou en lecture (taille) : « Device or resource busy » pour les deux. Ils sont donc tenus ouverts (sans partage) par un processus vivant à l'instant du contrôle. [V]
- Processus PowerShell id 22080, démarré le 30/11 à 16:40:10, soit l'heure de début de la session `-164010` ; il est encore vivant à 16:51. La dernière entrée du journal de cette session est T6 à 16:45:22 ; la session est donc au prompt « Vous » dans une fenêtre non fermée. [V sur les heures, I sur l'identité : la ligne de commande du processus n'est pas lisible depuis ici]
- Les verrous ont été créés à 16:37:23, début de la session `-163723`. Cette session n'a ni `synthese.json` ni ligne `fin` dans son journal (dernière ligne : T1, 500, à 16:37:32). Son processus est donc sorti sans passer par la fin normale. [V]
- Session `-164010` (16:40:10) a pris le même fichier de verrou sans problème alors que le fichier existait : le processus de `-163723` n'existait donc plus (sinon refus). [V]
- Les sessions `-162459` et `-163412` ont une synthèse et ne laissent pas de verrou. [V]

### Cause
- `dialoguer.ps1` l. 122 : `Liberer-Verrou` n'est appelé qu'en fin normale (`/fin`, arrêt applicatif). Aucun `try/finally`, aucun `trap` (recherche dans `outils\` : seuls `campagne.ps1` l. 190 et `dialoguer.ps1` l. 122 appellent `Liberer-Verrou`, tous deux en fin de script). La synthèse (l. 120) est écrite au même endroit.
- Donc `-163723` : Ctrl+C ou fermeture de fenêtre après le 500, sans nettoyage. [I sur le geste exact ; V sur l'absence de fin normale]
- `-164010` : pas d'anomalie propre, la session n'est simplement pas terminée. Elle n'a pas de synthèse parce que le script n'a pas encore atteint l. 120 ; si la fenêtre est fermée sans `/fin`, la synthèse ne sera jamais écrite.

### Le verrou bloque-t-il le prochain dialogue ?
- Un verrou orphelin (fichier présent, aucun processus) : non. `Prendre-Verrou` (l. 201) ouvre avec `FileMode.OpenOrCreate` et `FileShare.None` ; c'est le handle du système qui verrouille, pas l'existence du fichier. Preuve : `-164010` a démarré sur le fichier laissé par `-163723`. [V]
- Aujourd'hui : oui, tant que la fenêtre de `-164010` reste ouverte. Un nouveau lancement serait refusé (« verrou de campagne indisponible : une autre exécution de cette campagne est probablement en cours »), et pareil pour toute campagne de l'enveloppe ENV-KRIS (l. 210). Taper `/fin` dans cette fenêtre écrit la synthèse et supprime les deux fichiers. [V sur le mécanisme, non exécuté]
- Rien n'a été supprimé. Je ne propose aucune suppression manuelle : le fichier n'est de toute façon pas supprimable tant que le processus vit, et un orphelin est inoffensif.

### Correction proposée (non appliquée)
1. `dialoguer.ps1` et `campagne.ps1` : mettre la boucle dans un `try { ... } finally { synthèse partielle ; Liberer-Verrou }`. En PowerShell 5.1, Ctrl+C exécute `finally`. Valeur de `arret` : `interrompu` si la fin n'est pas normale.
2. Écrire (réécrire) `synthese.json` après chaque tour avec `arret = "en_cours"`, pour qu'une fermeture de fenêtre (non interceptable de façon fiable) laisse quand même une synthèse. Le coût d'écriture est négligeable.
3. Message de refus de verrou : indiquer l'heure de début de la session qui tient le verrou (fichier voisin `.info` écrit par le script, car le verrou lui-même n'est pas lisible).
4. Décision à prendre par ZEUS : garder l'enveloppe en `_enveloppes\` inchangée (oui, c'est le mécanisme D-085 b).

### Tests qui le prouveraient
- Orphelin : créer `verrou.lock` sans handle ; `Prendre-Verrous` réussit et `Liberer-Verrou` le supprime.
- Tenu : second `Prendre-Verrous` pendant qu'un premier est tenu : refus ; le premier verrou reste intact.
- Interruption : lancer `dialoguer.ps1 -ModeTest` sur le faux webhook avec un message `LENT` (réponse retardée de 9 s, déjà prévue l. 287 des tests), arrêter le processus en vol (arrêt forcé) : `synthese.json` présent avec `arret` différent de `null` (cas écriture par tour) et verrou reprenable.
- Ctrl+C simulé (`finally`) : verrous supprimés et synthèse `interrompu`.
Effort : 0,5 jour.

---

## Anomalie 3 : latence d'environ 10 s par réponse

### Mesures (session `-164010`, tours réussis ; ms ; source : `tours\T002..T006.json`)

| Tour | Client | Appelant | Conducteur | Rédaction | Jetons sortie | Mots | Rédaction / client |
|---|---|---|---|---|---|---|---|
| T2 | 10 091 | 9 455 | 8 887 | 8 250 | 350 | 103 | 82 % |
| T3 | 12 064 | 11 677 | 11 165 | 10 680 | 400 | 119 | 89 % |
| T4 | 9 826 | 9 370 | 8 641 | 8 172 | 446 | 125 | 83 % |
| T5 | 4 516 | 4 084 | 3 721 | 3 287 | 175 | 35 | 73 % |
| T6 | 10 017 | 9 606 | 9 049 | 8 163 | 444 | 114 | 81 % |

Définitions : `latence_ms.appelant`, `conducteur`, `redaction` renvoyés par le webhook ; client = chronomètre du script autour de `Invoke-WebRequest`.

### Décomposition
- Rédaction : 3,3 à 10,7 s. Un seul appel de modèle par tour (`appels_modele:1`, `appels_llm_competences:0`, méthode `redaction`, modèle `gpt-6.2-sol`, effort `medium`). C'est 73 à 89 % du temps client. [V]
- Compétences : aucune (`competences:[]`, `journal_plan:[]`) dans les 5 tours. Modèle de sélection : aucun appel (`aiguillage.origine:"code"`, `selection.corrections:[]`). Ces deux postes valent donc 0 ms ici. Les latences ne disent rien des tours avec compétences. [V]
- Hors modèle : client - rédaction = 1,84 s (T2), 1,38 (T3), 1,65 (T4), 1,23 (T5), 1,85 (T6). Dont environ 0,6 à 0,7 s entre le client et l'appelant (réseau + n8n en entrée et sortie), 0,4 à 0,7 s entre appelant et conducteur (nœuds de préparation et garde), 0,4 à 0,7 s entre conducteur et rédaction (aiguillage, assemblage). [V sur les différences, I sur l'attribution aux nœuds]
- Proportionnalité : la rédaction suit les jetons de sortie (environ 37 à 55 jetons/s ; 3,3 s pour 175, 8,2 s pour 444). Les jetons de sortie dépassent nettement les mots (350 jetons pour 103 mots) : une partie est vraisemblablement du raisonnement (effort `medium`). [I : la trace ne sépare pas raisonnement et texte]
- Cache de prompt : `cache_lecture:0` à chaque tour, `cache_ecriture` entre 1 075 et 1 904 : il est écrit à chaque tour et jamais relu ; l'effet sur la latence n'est pas mesurable ici. [V sur les chiffres, ? sur l'effet]
- Incohérence de trace à signaler : le motif `perf:modele:sonnet` apparaît alors que le modèle appelé est `gpt-6.2-sol`. [V]
- Le tour 1 de la session (réponse vide, 547 ms) montre que le chemin n8n + garde seul coûte environ un demi-seconde.
- Total par tour client : environ 10 s sont donc surtout du temps de génération du modèle de rédaction.

### Ce qu'on peut mesurer sans modifier le conducteur
- Découpage par palier avec les champs existants (tableau ci-dessus) : réseau+n8n entrée/sortie, préparation, aiguillage, rédaction. À automatiser dans `synthese.json` (aujourd'hui `latence_aboutis_par_type` ne garde que client et appelant) : ajouter `conducteur_ms`, `redaction_ms` et la part de rédaction. Outil : lecture des `tours\T*.json` seulement.
- Corrélation durée de rédaction / jetons de sortie / mots, par tour (ms par jeton), sur davantage de tours.
- Comparaison par type de tour (`sans_competence`, `une_competence`, ...) : seul `complement` est représenté ici ; il faut des tours avec compétence pour la répartition demandée.

### Ce qu'il faudrait tracer de plus (modification du conducteur ou du workflow)
1. Horodatages serveur par nœud (réception du webhook, fin garde, fin préparation, début et fin de l'appel modèle, mesure/registre, envoi de la réponse) : sépare réellement n8n du reste.
2. Jetons de raisonnement séparés des jetons de texte, et temps jusqu'au premier jeton (si le flux est utilisé).
3. Durée de chaque appel de compétence et du modèle de sélection quand ils existent (`journal.appels[].duree_ms` existe pour l'étape rédaction ; à confirmer pour les autres).
4. Nombre de tentatives/relances de l'appel modèle.
5. Côté client : décomposer DNS, connexion TLS, temps jusqu'au premier octet, téléchargement (le chronomètre actuel est global ; `Invoke-WebRequest` ne le donne pas).
6. Corriger le motif `perf:modele`.

### Leviers (pour décision, non appliqués)
Réduire l'effort de raisonnement ou le plafond de sortie, raccourcir la consigne de rédaction, relire le cache de prompt. Chaque levier change la qualité ou le coût : décision de ZEUS/Kris, hors périmètre DEVOS ici.

Tests qui prouveraient une amélioration : même série de messages avant/après, comparaison de `redaction_ms` et du total client (p50/p90 par type de tour) sur au moins 10 tours ; test hors ligne de `Get-LatenceParType` étendu aux champs `conducteur_ms` et `redaction_ms`.
Effort : mesure automatique 0,5 jour ; traces supplémentaires dans le conducteur : à chiffrer par qui possède le workflow (hors mission).

---

## Écarts, limites, accès

- Aucune commande refusée par les permissions (D-079 : rien à signaler).
- Le seul fichier écrit : celui-ci. Un script jetable de reproduction est dans le dossier de session (scratchpad, hors dépôt). Il a utilisé un faux serveur local sur 127.0.0.1 avec un jeton fictif ; aucun appel au vrai webhook, aucun n8n, Supabase, LLM.
- Les tests hors ligne du dépôt n'ont pas été lancés : la reproduction ciblée suffisait et aucun test existant ne couvre le cas.
- Non vérifié : la cause serveur de la réponse vide (anomalie 1) ; l'identité exacte du processus 22080 (ligne de commande non lisible) ; le geste de sortie de `-163723`.
- Lecture du `journal.log` : l'hôte est apparu dans le résultat de lecture de l'outil ; il n'est pas recopié dans ce rapport.
- Suite proposée : une mission de correction (anomalies 1 et 2 côté client, environ 1 jour avec tests), plus une demande à ZEUS d'examiner l'exécution n8n de 16:40:16.
