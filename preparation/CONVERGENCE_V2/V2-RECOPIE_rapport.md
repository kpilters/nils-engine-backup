# V2-RECOPIE : arrêt au premier livrable (condition du §8)

DEVOS, mandat ZEUS V2-RECOPIE-D, GO 3, D-187 à D-189. 03/12/2026. Branche `eng/v2-recopie`. Contrat : `CONTRAT_RECOPIE.md` (sha256 `c4ef00ae98da3ff7961917be4ac5b0655abf0545ae5cc3c1bf8b13531d4bb130`).
[V] lu sur pièce ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## Reprise V2-RECOPIE-D2 (D-191, voie B) : nouvel arrêt, préfixe absent de la copie autorisée

DEVOS, 03/12/2026. Branche `eng/v2-recopie`, HEAD de départ `af30d7b`. Cette section prime sur la suite du document.

**Statut : arrêté, retour à ZEUS.** Le nœud « Lire la réponse » n'existe pas dans la copie de `ahNoCB9QJL9cEMRG`. Aucune expression versée, aucun module, fixture, candidat, fichier de chargement ou test.

| Contrôle | Résultat |
|---|---|
| SHA-256 de `ahNoCB9QJL9cEMRG.json` (dossier `lecture_20261203T010551466Z`) | [V] `eaae17d3a3fbc99a74148bbc3cc343081a438d1928ad81e123a8005307211533`, égal à `APPELS-LECTURE.md` l. 49 ; même chaîne présente une fois dans `appels_journal.jsonl`. `SEC-APPELS_constat.md` ne porte pas cette empreinte en clair : il déclare les empreintes recalculées égales à la console et au journal |
| Nœuds de la copie (noms et types seuls affichés) | [V] « Appel de compétence », « Lire l'appel (CC-1) », « Appel valide ? », « Lire les fiches (lecture seule) », « Sortie (CC-2) », une note. **Pas de « Lire la réponse »** |
| Code des nœuds, texte de fiche | aucun affiché ; le script de lecture charge le fichier en mémoire et n'a imprimé que les clés de tête, les noms et les types. Copie non modifiée, non recopiée |

**Cause : erreur d'attribution de DEVOS** au mandat précédent (§1.2 ci-dessous : « enveloppe `ahNoCB9QJL9cEMRG`, nœud « Lire la réponse » »), reprise par la voie B. `EOS-P0_lecture.md` l. 32 et 36 : l'enveloppe rend des fiches entières (`resultat.fiches[… texte …]`) ; « **au retour**, « Lire la réponse » » les revérifie puis les convertit en `resultat.passages`. [I, fort] Ce nœud est dans « Appels » (`QsgMYbHgIoSNeYG2`), appelant de l'enveloppe. [NV] La copie de « Appels » n'a pas été ouverte : le mandat nomme la seule copie de `ahNoCB9QJL9cEMRG`. Les autres nœuds de celle-ci n'ont pas été lus.

**Décision demandée à ZEUS** (même voie B, cible corrigée) : lecture par DEVOS du seul nœud « Lire la réponse » de `C:\NILS\apports\APPELS\lecture_20261203T010551466Z\QsgMYbHgIoSNeYG2.json`, SHA-256 attendu `b84cd50c9a5872e463d077bfd4c76dd12ad638cc0ec851319c6345b616e733d9` (`APPELS-LECTURE.md` l. 47) ; seule l'expression du préfixe versée au dépôt. Limite : copie du 03/12 01:05 UTC ; identité avec le nœud actuel d'« Appels » [NV]. Alternative : voie C (§2), avenant ATHÉNA.

- Fichier touché : le présent rapport seul. [V] Candidat `0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0` inchangé ; contrat `c4ef00ae…b130` inchangé.
- Hors dépôt : un script de lecture dans le dossier temporaire de session (`lire_noeud.js`, sans écriture, sans contenu), exécuté deux fois avec le Node épinglé.
- Non exécutés : toute la mission 1 (module, appel, ligne 34, RC-01 à RC-16, durée, test de graphe, candidat neuf, codes E15, non-régression V-0, suites existantes, fichier de `modifier`).
- Aucun refus d'outil. Deux erreurs d'outil sans effet : recherche sur un dossier `journal` inexistant ; lecture partielle de `DECISIONS.md` en échec sur la limite de taille de l'outil (pas une permission), remplacée par une recherche dans ce fichier. Aucun accès à n8n, base ou modèle, aucun envoi, aucune fusion.

## 0. Statut

**Premier arrêt (V2-RECOPIE-D), retour à ZEUS.** La forme du préfixe de suite des morceaux n'est pas établie sur le dépôt (§2.1 et §8 du contrat). Aucun code, aucune fixture, aucun candidat, aucun test exécuté.

## 1. Les trois points non vérifiés

### 1.1 `cc2.sources` : forme suffisante pour le contrôle

- [V] Le conducteur gelé lit `cc2.sources` comme un tableau d'objets et y lit `publique`, `verifiee`, `url`, `nom` (`export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json`, l. 1001).
- [D] Enveloppe des fiches : `sources[]` avec `publique: false` et `restitution_autorisee: false` (`preparation\F01-R\extraits\EX-1F_GOLF_INTELLIGENCE.md` l. 120) ; 16 sources rendues au tour A portent les deux à faux (`V2-TOURS_rapport.md` §4).
- [NV] Liste complète des autres champs d'une source. Sans effet sur la règle du §2.1, qui exige `restitution_autorisee === true` partout.

### 1.2 Préfixe de suite : **non établi**

- [D] Seule mention trouvée : « 1 080 car. au plus avant préfixe de suite » (`EOS-P0_lecture.md` l. 36). Ni sa chaîne, ni sa position exacte, ni sa variabilité (numéro, titre) ne sont données.
- [V, dans les recherches faites] Le code qui découpe (enveloppe `ahNoCB9QJL9cEMRG`, nœud « Lire la réponse ») n'a pas été trouvé sous `engine`, `contrats`, `outils`, `docs`, `preparation` : aucune occurrence de `fiche_eos` dans un code. Le conducteur gelé prend `p.texte` et le coupe à 1 200 caractères, sans traiter de préfixe (même export, l. 797).
- [D] Les pièces qui le porteraient sont hors de mon mandat : copie de lecture de l'enveloppe sous `C:\NILS\apports\APPELS` ; livraison SKILLS sur le Drive partagé (`ETUDE_GRAND_JEU_v1_1.md` l. 8). Non ouvertes.

### 1.3 Appelant et `delta` d'un `statut: echec` : compatible pour l'appelant du dépôt

- [V] `preparation\K2\campagnes\workflow_appelant_campagne.json` l. 217 (sha256 `132ea866…768d`) : sans erreur et si `statut` n'est ni `refus` ni `appel_invalide`, `sessionApres = fusionT3(sessionAvant, o.delta)`. Sur `echec`, le `delta` est donc fusionné. La réponse de repli entre aussi dans l'historique.
- [NV] Appelant chargé dans n8n ; tout autre appelant (application FanZone) ; `fusionT3` non rejouée.

### 1.4 Chargement dans `7DOJzipKe6FNqAPJ` : l'outil existe, mission 1 bis sans objet [I]

- [V notice] `outils\n8n_acces.ps1 -Agent HEPHAISTOS -Operation modifier -Id 7DOJzipKe6FNqAPJ -Fichier <workflow.json> -Suffixe "Conducteur emplacement stable"` remplace nom, nœuds, connexions et réglages d'un workflow du périmètre, sans toucher à l'état actif.
- [V rapport] `modifier` a déjà réussi sur cet emplacement (`V2-EMPL_rapport.md` §2), sur le seul réglage `callerIds` ; le candidat y a été posé par `creer`. Empreintes actuelles des scripts égales à celles du rapport (`ea5a8b9b…1714`, `d86ca5b6…6f78`).
- Préalables, sans développement : fichier préparé avec `callerIds` = `4U4zWJNCNq1GNvk3` (le candidat l'a vide) ; codes à `require(` du candidat neuf ajoutés à `preparation\K2\n8n_acces\CODES_ADMIS_E15.txt` après qualification et fusion (E15) ; contrôles E10 à E20 ; K-1 et avis SECURITY.
- [NV] Remplacement de nœuds par `modifier` sur cet emplacement ; `binaryMode` non rendu par l'instance (`V2-EMPL` §6.1).

## 2. Ce qu'il faut pour reprendre (décision ZEUS, ambiguïté pour ATHÉNA)

| Voie | Contenu | Avis DEVOS |
|---|---|---|
| A | Verser au dépôt la seule expression de code qui construit le préfixe (aucun texte de fiche), par un agent mandaté à lire la copie de l'enveloppe, après contrôle SECURITY | **recommandée** : respecte le contrat tel quel |
| B | Mandat à DEVOS de lire ce seul nœud d'une copie nommée (chemin et empreinte fournis) | possible ; ouvre un chemin hors dépôt |
| C | Avenant ATHÉNA : raccord sans connaître le préfixe, en essayant aussi d'ignorer les 0 à N premiers mots du morceau suivant (N à fixer) | ne dépend pas de l'enveloppe ; change le §2.1, à qualifier ; un préfixe de plus de N mots échapperait |

Après décision : reprise de la mission 1 (module, appel, RC-01 à RC-16, test de graphe, candidat neuf).

## 3. Livrables, preuves, écarts

- Fichier touché : le présent rapport seul. Aucun nœud, source, test ou attendu modifié.
- [V] Candidat existant inchangé : `workflow_conducteur_v0_4_2r_cand.json`, sha256 `0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0`.
- Non exécutés : non-régression V-0, suites existantes, RC-01 à RC-16, mesure de durée.
- **Écart à signaler (SECURITY)** : deux recherches de motifs ont visé `etudes` et `qualification\banc_qr`, avec exclusion par filtre de `ATLAS-E02` et de `reserve`. Aucun résultat, aucun contenu ni nom de fichier affiché. L'efficacité de ces filtres n'est pas vérifiée : le moteur de recherche a pu parcourir des fichiers de ces dossiers. Il fallait nommer des sous-dossiers autorisés. Non répété.
- Aucun accès à n8n, base, modèle, `C:\NILS\campagnes`, `C:\NILS\apports` ou `.worktrees\` ; aucun outil `mcp__` ; notices de connecteurs non suivies. Aucun refus d'outil. Aucun envoi, aucune fusion.
