# O1-APPELS : lever le refus d'« Appels » (analyse, rien n'est fait)

- **Auteur** : DEVOS. **Mandant** : ZEUS, GO 3 ; D-148, D-157. **Date** : 03/12/2026.
- **Notation** : [V] vérifié par lecture du dépôt (ou preuve d'exécution rapportée par E0-H1) ; [D] déclaré par un document, à sa date ; [I] inféré ; [NV] inconnu ou non vérifié. Le comportement général de n8n cité sans pièce est [NV].
- Aucun accès réel, aucun code. L'état actuel d'« Appels » et des enveloppes n'a pas été lu.

## 0. Réponse courte

- Un seul blocage est prouvé : la liste d'appelants d'« Appels » `QsgMYbHgIoSNeYG2`.
- Recommandation : **ajouter deux identifiants à cette liste** (v0.4.2-r et un « emplacement stable » pour les candidats suivants), par l'API publique, geste de Kris, avec sauvegarde et relecture. Pas de copie d'« Appels ».
- Première pièce à fournir par Kris : l'export d'« Appels » (§3).
- **Fait nouveau à faire relire par SECURITY** : les relevés des 27 et 28/11 décrivent « Appels » `QsgMYbHg…` comme une **copie de recette E1** (`v0.1.13-mem`), créée à part de l'original `P1MhMlCMDulRBcu4`, inactive, avec pour seul appelant le conducteur de recette `crSYXfMwpLb9zhEN` [D E1_B1, M4, M3_M4]. L'usage par la production, retenu comme possible par SEC-NE-21 [I], n'est soutenu par aucune pièce lue. État au 03/12 : [NV].

## 1. Ce qui bloque, maillon par maillon

| Maillon | Vérifié | Déclaré | Inconnu |
|---|---|---|---|
| Appelant vers conducteur | passe, avec la liste au seul appelant [V OPS-03-04 R3] | | |
| **Conducteur vers « Appels »** | **refus** `cannot be called by this workflow` : v0.4.2-r (252631), v0.4.1 (251911, 251949) [V E0-H1]. Les deux nœuds d'appel visent `QsgMYbHg…` en dur et continuent sur erreur [V candidat l. 207-229, 455-470] | liste = `crSYXfMwpLb9zhEN` seul, rétention aucune [D 27/11] ; non modifiée à la séance du 30/11 [D D-094] | valeur actuelle de la liste ; v0.4.2 (refus [I]) |
| « Appels » publié ou non | | inactif les 27 et 28/11 [D] | état actuel. [I] probablement publié : sur un candidat, « Workflow is not active » précédait le refus de liste (D-129, D-131) ; ici seul le refus de liste apparaît |
| « Appels » vers enveloppes EOS : `C8GrPyxjt2ZQcyGs` (consulter, exercices), `ahNoCB9QJL9cEMRG` (fiches, rechercher) | jamais atteint par nos versions [V] | `eos` pointe `C8GrPyxj…` ; recherche libre fermée, 15 fiches [D 28/11] | **listes d'appelants, publication actuelle ; leurs sources ne sont pas au dépôt** |
| « Appels » vers « Mnémo lecture » `sTxAGrW9Zt5mpnQn` | l'enveloppe exige session `s-e1-*`, tour, jeton UUID, aucun paramètre [V `Lire_appel_CC1.js`] ; « Appels » refuse sans état authentifié [V `Appels_Cible_memoire_E1.js`] | n'admet que `QsgMYbHg…` ; inactif au 27/11 ; chaîne prouvée 13/13 ce jour-là [D M4] | publication, bail, base aujourd'hui. L'appelant de campagne force `jeton: null` (APP-4 requis) [V contrat §B.1] |
| « Appels » vers `data`, `debrief` | | recette ; calendrier, recherche, règles, mérite à `null` [D 28/11] ; cibles `WF` toutes de recette [D Kris C11-2, 30/11] | listes d'appelants |

Conséquences :

- Les enveloppes voient « Appels » comme appelant, pas le conducteur [I, contrôle sur le parent direct, SEC-NE-21 Q2]. **Garder le même « Appels » ne demande aucun changement en aval pour Mnémo** [D]. Pour les enveloppes EOS, à constater.
- Après la liste, un second obstacle reste possible : enveloppe non publiée ou n'admettant pas cette copie d'« Appels » [NV].
- La lecture mémoire est bloquée au même maillon [I].
- La source complète d'« Appels » n'est pas au dépôt : seuls deux nœuds de la copie E1 y sont [V]. Rien n'est établi sur sa façon de traiter l'échec d'une enveloppe.

## 2. Options

Efforts en jours-agent, hypothèses.

| Option | Gestes de Kris | Risque production | Retour arrière | Effort |
|---|---|---|---|---|
| **A. Ajouter nos identifiants à la liste d'« Appels »** | export ; une opération de modification ; relecture | faible si « Appels » est bien la copie de recette [D] : on ajoute sans retirer. Risque propre : réécriture ratée de la définition | complet, depuis la sauvegarde | 0,5 à 1 |
| B. Copie d'« Appels » dans notre périmètre | duplication, listes à modifier sur chaque enveloppe, politique du script | nul sur « Appels » ; touche Mnémo et les enveloppes | supprimer la copie, restaurer chaque liste | 3 à 5 |
| C. Ne rien toucher | aucun | nul | sans objet | 0 ; EOS, MEM-L1 et R-6 restent suspendus |

### A. Comment le faire en n8n 2.x

Le réglage est absent de l'interface [D Kris, D-094] ; la cause (fonction liée à une licence, ou autre) est [NV].

| Voie | Jugement |
|---|---|
| **A1. API publique (`GET` puis `PUT` du workflow), lancée par Kris** | **retenue**. Cette instance accepte `settings.callerIds` par écriture API sur nos workflows, et l'applique [V OPS-03-04 R3.1, R3.2]. Le script `n8n_acces` ne peut pas viser « Appels » (périmètre E8) [V] et ne doit pas être élargi. Il faut un petit outil distinct, à écrire dans une mission suivante |
| A2. Export, édition, `n8n import:workflow` sur le serveur | repli. Aucun développement, mais accès au serveur partagé, écriture directe en base, workflow probablement désactivé à republier [NV] |
| A3. Export, édition, « Import from file » dans l'éditeur | écartée : peut ajouter les nœuds au canevas sans appliquer les réglages [NV] |
| A4. Session outillée n8n autre que nos agents | la liste d'« Appels » a déjà été ouverte à un banc puis rétablie le 27/11 [D M4] ; méthode non documentée. Demanderait un mandat et un avis de SECURITY |

**Valeur visée** (on ajoute, on ne remplace pas) : `callerPolicy` inchangé (`workflowsFromAList`) ; `callerIds` = valeur lue, plus `YyaAmB39959DcXtH`, plus l'identifiant de l'emplacement stable. **Jamais** `any` ni `workflowsFromSameOwner` (D-094, SEC-PUB-CAND). Si la politique lue n'est pas une liste : arrêt, retour à ZEUS.

**Emplacement stable** : tout nouvel import crée un identifiant, donc un nouveau geste de Kris. Pour l'éviter, HÉPHAÏSTOS crée une fois un workflow de périmètre au nom neutre, sans numéro de version (`modifier` refuse un changement de nom, E9 [D 12 bis]) ; chaque candidat qualifié y est ensuite chargé par `modifier`, tracé par empreinte. v0.4.1 et v0.4.2 ne sont pas ajoutées (moindre ouverture ; à ajouter dans le même geste si QUALYS veut les rejouer avec EOS).

**Exigences de l'outil A1** (esquisse) : identifiant cible fixé dans le code ; clé saisie par Kris, jamais écrite ni journalisée ; mode « lire seulement » ; sauvegarde hors dépôt avant écriture ; refus si le brouillon diffère de la version publiée (un `PUT` pourrait publier le brouillon [NV]) ; corps égal à la lecture sauf `callerIds` ; relecture comparant nœuds, connexions, réglages, état publié ; mode « restaurer ». Réglages que le `PUT` refuserait ou réinitialiserait : [NV], à traiter par arrêt. Tests hors ligne sur l'export, puis avis court de SECURITY.

**Effet** : trois identifiants au lieu d'un peuvent appeler « Appels », donc EOS, `data`, `debrief` et la lecture mémoire de recette. `data` exige une identité que l'appelant de campagne n'envoie pas ; Mnémo exige ses trois preuves. La rétention d'« Appels » ne change pas. L'empreinte ou la version d'« Appels » citée par l'arbitrage post-R3 (`71b7a306`) pourra différer : noter avant et après.

**Autorisation** : D-091 couvrait cette liste pour la séance 2a ; D-094 et SEC-PUB-CAND disent ensuite de ne pas toucher « Appels ». **Un accord nouveau de Kris est nécessaire.**

### B. Ce qu'exigerait une copie

1. La source (export de Kris), absente du dépôt.
2. Une duplication : `callerIds` y serait aussi à poser par écriture API. Par `creer`, le script la refuserait en l'état : cible d'appel par expression (E12) [I], conservation des exécutions imposée (E17, D-113) [V], contraire à la non-conservation posée sur la chaîne mémoire (R2-19).
3. **Mnémo lecture devrait admettre la copie** [D] ; de même chaque enveloppe à liste restreinte (EOS, EOS fiches, `data`, `debrief`) [NV].
4. Une variante de chaque conducteur (cible des deux nœuds), nouvelles empreintes, politique du script, qualification, avis.
5. Une seconde copie à maintenir.

### Autres voies, écartées

- Charger un candidat dans `crSYXfMwpLb9zhEN`, déjà admis : détruit un conducteur gelé.
- Revenir à l'ancien « Appels » `P1MhMlCMDulRBcu4` : liste inconnue, sans mémoire, Mnémo ne l'admet plus [D].
- Appeler les enveloppes depuis le conducteur, ou un relais : listes à modifier quand même, et logique d'« Appels » à refaire.

## 3. Recommandation et première pièce

**Recommandation : A1**, en quatre temps : (1) export par Kris ; (2) DEVOS lit l'export, écrit et teste l'outil ; HÉPHAÏSTOS crée l'emplacement stable ; SECURITY relit ; (3) une seule question à Kris, puis il lance l'outil ; (4) un tour de contrôle (rejeu E0-H1, nouvelle référence `GO_CAMP_`) avant tout lot. Si un second refus apparaît en aval : arrêt, rapport.

**Pièce minimale** : l'export d'« Appels ». Dans le même geste, il est conseillé de joindre les trois enveloppes `C8GrPyxjt2ZQcyGs`, `ahNoCB9QJL9cEMRG`, `sTxAGrW9Zt5mpnQn`, pour éviter une seconde demande.

**Procédure pour Kris** (aucune modification, aucune exécution) :

1. Ouvrir le workflow ; vérifier dans l'adresse que l'identifiant est `QsgMYbHgIoSNeYG2`. Ne rien enregistrer ni publier.
2. Noter : publié ou non ; existence de modifications non publiées.
3. Menu du workflow, « Download ». Idem pour les trois enveloppes si jointes, avec les mêmes notes.
4. Placer les fichiers dans `C:\NILS\apports\APPELS\` (dossier neuf, hors dépôt, hors G:).
5. Contrôler avant de signaler le dépôt, dans PowerShell :
   `Select-String -Path C:\NILS\apports\APPELS\*.json -List -Pattern 'Bearer |sk-|apikey|password|secret|postgres(ql)?://|https?://' | Select-Object Filename`
   Ouvrir aussi chaque fichier et chercher `pinData` : le champ doit être absent ou vide (`{}`).
   Un fichier signalé, ou avec des données épinglées, n'est pas transmis : le déplacer sous `C:\NILS\restreint\` et le dire à ZEUS (une adresse ou un faux positif est possible ; ne pas recopier la ligne). Un export contient en principe les noms et identifiants des credentials, pas leurs valeurs [D SEC-NE-21c] ; des données épinglées ou un en-tête saisi en dur y figureraient.
6. Dire à ZEUS « déposé ». Le mandat suivant doit autoriser ce dossier en lecture.

**À lire dans l'export** : `settings.callerPolicy`, `settings.callerIds`, état publié (`active`), cibles `WF`, traitement des erreurs des nœuds d'appel, conservation ; sur les enveloppes : listes et état publié.

## 4. Défaut de trace : appel refusé rendu `non_sollicite`

**Cause** (lue dans le code ; non rejouée) :

1. « Appels (initial) » et « Appels (complément) » ont `onError: continueRegularOutput` [V] : le refus devient un élément d'erreur, sans champ `resultats` ; l'exécution reste en succès.
2. Les lecteurs font `.json.resultats || []` [V candidat l. 280, 293, 402 ; `n_validation.js` l. 64, 75, 82] : un échec et « aucun résultat » sont confondus.
3. La sortie tire les entrées de compétence de ces listes, mais `journal.plan` du plan prévu [V l. 280] : plan rempli, `competences` vide.
4. `provenance_v04.js` l. 31-35 compte les appels EOS dans les résultats : 0, donc `non_sollicite`, cohérence sans alerte [V].
5. `mesurer.js` l. 41-80 ne lève aucune anomalie pour un appel prévu sans entrée [V].
6. Mémoire : le même échec donnerait statut `erreur`, motif `sans_resultat`, sans mention du refus [V `Preparer_la_redaction_carnet.js` l. 13-17 ; candidat actuel [I]].

**Esquisse, non codée** :

- Dans `n_validation.js` (nœud v0.4, aucun nœud gelé) : pour chaque passage, distinguer nœud non exécuté, exécuté avec `resultats`, exécuté avec `error` ou sans `resultats`.
- Dans le troisième cas : trace additive (passage, capacités prévues, motif fermé : `appel_refuse_politique`, `sous_workflow_inactif`, `appel_en_echec`), et motif `v04:appels:echec` dans `journal.motifs`. Ne jamais recopier le message brut (identifiants).
- Couverture : ne plus publier `non_sollicite` quand un appel EOS prévu a échoué. La liste des valeurs est fermée par contrat (`COUVERTURES`, test TP-05) : valeur nouvelle, par exemple `non_abouti`, **à décider par ATHÉNA** ; aucun attendu de test modifié sans cet avenant.
- Côté appelant (à joindre à APP-4) : anomalie `appel_en_echec` reprise de cette trace.
- Réponse servie et `delta` inchangés ; drapeaux éteints identiques à l'octet.
- Tests hors ligne : refus au passage initial ; au complément ; sous-workflow inactif ; succès vide ; aucun appel ; lecture mémoire seule.
- Limite : un échec d'enveloppe à l'intérieur d'« Appels » dépend de sa source, à lire dans l'export.
- Les traces déjà produites restent ambiguës (D-157).

## 5. Limites

- Aucun test exécuté : mission d'analyse.
- « Copie de recette », listes en aval et publication reposent sur des relevés des 27 et 28/11, ou sont inconnus.
- Aucun corpus réservé, aucune sortie de campagne, aucun dossier restreint lus. Aucun script d'accès lancé ; `n8n_acces_commun.ps1` seulement lu.
