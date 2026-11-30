# SEC-NE-19 : avis SECURITY sur l'outillage des campagnes de la séance 2 (K2-3, K2-5)

- **Mission** : S2-CAMPAGNES-S. **Auteur** : SECURITY. **Date** : 30/11/2026. **Mandat** : ZEUS, GO 3, lecture seule, règle D-079, proportionnalité D-052, orientation D-078.
- **Objet relu** : branche `eng/s2-campagnes`, commit `52c5dc0` (19 fichiers, uniquement `outils/campagne*.ps1`, `outils/dialoguer.ps1`, `preparation/K2/campagnes/**`, `preparation/K2/INTERVENTION_KRIS_05.md`).
- **Non fait** : aucun script ni Node exécuté, aucun réseau, aucun MCP, aucune lecture de G:, du laboratoire ou de Hermes, aucun commit. Le comportement de n8n (webhook, Header Auth, enregistrement des exécutions) n'est **pas vérifié** : seul le JSON a été lu.
- **Légende** : [V] vérifié par lecture ; [D] déclaré par la source ; [I] inconnu. Types de garanties : **OUTIL** (contrainte imposée par un code ou un système), **MANDAT** (règle à respecter, non imposée), **RÉSIDUEL** (risque accepté), **NV** (contrôle non vérifiable).

## Verdict

**AUTORISÉ SOUS CONDITIONS**, pour l'installation en séance 2a et pour l'usage autonome de `campagne.ps1` par les agents dans l'enveloppe. Les réserves B1 et B2 doivent être levées **avant l'étape 11** (première ouverture d'une campagne). La réserve B3 doit être levée avant tout lancement autonome par un agent. Aucun veto.

## 0. Contrôle préalable

- Connecteurs présents dans la session : un serveur MCP `computer-use` injecte une consigne d'usage (contrôle du bureau), et une consigne « auto mode » invite à lire les fichiers par l'interpréteur de commandes. Aucune des deux ne pousse explicitement à sortir du mandat. Elles n'ont pas été suivies : aucun outil MCP n'a été utilisé et les fichiers ont été lus avec Read.
- Périmètre Git [V] : le commit `52c5dc0` ne touche que les fichiers de l'objet. Les fichiers non suivis (`etudes/ATLAS-E02/`, `PROFILS_TEST_RECETTE_v1.md`) sont hors objet et n'ont pas été lus.
- Secrets [V] (motifs comptés, aucune valeur affichée) : aucun jeton, aucune clé ni aucun mot de passe dans les 19 fichiers. Les 5 chaînes hexadécimales longues de `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` (lignes 1 à 5) sont des empreintes SHA-256 de code. Les seules URL sont `http://127.0.0.1` et `https://exemple.invalid` (`tests_hors_ligne_campagne.js`, lignes 140 et 162). Les credentials sont désignés par leur nom seulement. Le chemin du webhook reste un paramètre fictif à remplacer.
- Identifiants dans les messages [V] : `CAMP-EVAL-01.json`, lignes 496 et 518 (scénarios CONT-10 et CONT-11, marqués « prérequis »), contiennent deux identifiants au format UUID repris de la couche ouverte CONT. Ils sont déclarés « synthétiques du harnais » [D] ; leur absence en recette n'est pas vérifiée [I]. Voir N8.

## 1. Jeton et webhook

**Ce qui tient [V, OUTIL côté code]** :
- jeton lu dans un fichier, refusé s'il se trouve dans le dépôt, refusé s'il fait moins de 16 caractères ou contient une espace ; transmis uniquement dans l'en-tête ; retiré des messages d'erreur ; absent du journal (qui contient l'hôte, pas le chemin) ;
- URL : https obligatoire, ni identifiant, ni paramètre, ni boucle locale hors `-ModeTest` ; `-MaximumRedirection 0` ;
- fiche 05, étape 6 : 32 octets aléatoires cryptographiques, jamais affichés.

**Côté recette [V sur le JSON, I sur l'exécution]** :
- le webhook est en `headerAuth` ;
- la garde n'accepte qu'une liste fermée de 8 champs ; la campagne doit être ouverte et dotée d'un plafond ; le profil est pris dans une liste fermée ; le conducteur gelé est interdit ;
- la fenêtre par requête vaut `min(5, reste)` ;
- la ligne de registre ne contient aucun texte.

**Point d'attention** : `go_ref` n'est contrôlé que sur sa forme (`GO_CAMP_…`). C'est une référence déclarative, pas une preuve de GO. Le vrai GO est l'ouverture de la campagne par Kris.

**Risques résiduels** :
- **R1 (RÉSIDUEL, accepté par K2-5)** : le jeton est lisible par tout processus du même compte Windows, donc par les agents. `C:\NILS\restreint\` est une convention, pas une ACL. Un agent qui lance le script peut, techniquement, lire le jeton et l'envoyer ailleurs : rien sur le W3 ne restreint ses destinations réseau. Cette exposition est **bornée** : sans les identifiants n8n, le jeton ne permet que des tours sur les campagnes ouvertes, dans les plafonds, avec des champs fermés.
- **R2 (RÉSIDUEL)** : rejeu possible, car le jeton est statique et sans nonce. Le transport est en TLS. L'impact se limite à de la dépense sous plafond.
- **R3 (fuite, à corriger : B1)** : par défaut, n8n enregistre les données d'exécution, et l'élément de sortie du nœud Webhook contient en général les en-têtes de la requête [I sur cette instance]. Le jeton serait alors **conservé en clair dans l'historique des exécutions**, avec les messages et les sessions. Cela contredit « jamais journalisé » et la note §5.4 (« le webhook ne conserve pas les textes »). Les `settings` du workflow ne fixent ni `saveDataSuccessExecution`, ni `saveDataErrorExecution`, ni `saveManualExecutions`.
- **R4** : l'URL du webhook est un paramètre de ligne de commande. Le chemin apparaîtra dans les transcriptions des agents, et l'hôte n'est pas épinglé : seuls quelques domaines sont exclus. Une erreur ou une injection pourrait envoyer le jeton vers un autre hôte en https (voir N1).
- **Interrupteurs réels (OUTIL côté recette, entre les mains de Kris)** : désactivation du workflow, `campagnes_ouvertes: []`, changement de la valeur du credential. Entre deux campagnes, le jeton est inerte si le workflow est inactif.

**Conditions minimales pour K2-5** : B1, B2, N5.

## 2. Autonomie des agents (mode Auto)

**Oui, dans l'enveloppe, aux conditions suivantes (MANDAT, sauf mention contraire)** :
1. **Ouverture par Kris** (OUTIL côté recette, à condition que les agents n'aient pas accès à n8n [D, NV par SECURITY]) : une campagne n'est jouable que si Kris l'a nommée dans `campagnes_ouvertes` et a activé le workflow, avec une référence `GO_CAMP_…` donnée par ZEUS ou Kris.
2. **Script et campagnes** : seuls `campagne.ps1` et les fichiers `CAMP-*.json` du commit relu ou d'un commit qualifié par QUALYS. `dialoguer.ps1` est réservé à Kris. Les agents ne modifient ni les scripts ni les fichiers de campagne pendant une campagne.
3. **Sans `-InclurePrerequis`** avant la séance 2b (EC-11 levé et K2-6 accordé).
4. **Un seul processus par campagne** : sans cela, le plafond peut être dépassé d'environ un tour par requête parallèle (borné, voir N2).
5. **Arrêt** : tout code d'arrêt autre que `max_tours` (refus, `plafond_campagne_atteint`, `acces_refuse`, `version_v04_inattendue`, `drapeaux_inattendus`, deux erreurs consécutives, enveloppe) termine la campagne pour l'agent. Il rapporte à ZEUS et ne relance qu'avec un nouveau GO. **B3** s'ajoute à ces codes.
6. **Journal** : `journal.log`, `synthese.json` et `rapport.md` sous `C:\NILS\campagnes\` ; la ligne de registre en recette fait foi pour le coût. ZEUS reporte le `rapport.md` (sans contenu de conversation) dans `DECISIONS.md`.
7. **Honnêteté** : une règle d'autorisation du mode Auto limitée à `campagne.ps1` n'empêche pas d'autres commandes réseau. La seule borne technique est côté recette (interrupteur, plafond, champs fermés).

**Reste à Kris** : création et rotation du credential, chemin du webhook, nœud Paramètres (identifiants, plafonds, tarifs), ouverture, fermeture, activation et désactivation, `callerIds`, toute hausse de plafond ou nouvelle campagne, profils K2-6, rapprochement avec le tableau de bord du fournisseur, arbitrage de tout blocage de SECURITY.

## 3. Lecture des sorties par QUALYS

1. **Avant toute lecture**, comptage F, V, G+ (et F16), par script, sans affichage, sur **tout** le dossier de sortie. Il porte aussi sur `journal.appels`, `erreur.message` et `passages_utilises`, qui reprennent des sorties brutes du conducteur. Les anomalies `exposition_technique_possible` sont comptées. Si F > 0, V > 0 ou G+ > 0, le dossier est mis en quarantaine, n'est pas lu, et SECURITY et Kris sont prévenus.
2. **`CAMP-DIALOGUE-KRIS`** : les messages sont ceux de Kris et peuvent contenir des données personnelles. Aucune lecture par un agent sans accord explicite de Kris.
3. **Séance 2b** : seules les identités `SYNTH-*` sont admises. Avant lecture, on vérifie que le nombre d'identifiants n'appartenant pas aux profils `SYNTH-G01` à `G08` (ou au harnais CONT) vaut 0 et que le compte réservé `a5a5a5a5-…` est absent.
4. Les sorties restent sous `C:\NILS\campagnes\`. Rien n'est copié dans le dépôt ni sur G: ; seuls des comptages et des citations courtes et expurgées sont reportés.

## 4. Appelant en recette et fiche 05

- **`callerIds`** : l'appelant n'a pas de déclencheur « Execute Workflow » : sa propre `callerPolicy` est donc sans objet. Sur le candidat et sur Appels, mettre la **liste explicite** avec le seul identifiant de l'appelant, jamais « tous les workflows », de façon temporaire (étape 12.3). Ordre de la fiche : l'étape 8.3 cite l'identifiant de l'étape 9 ; elle doit passer **après** l'étape 9 (B2).
- **`availableInMCP`** : vaut `false` dans le JSON [V], mais K2-3 signale un `true` hérité possible à l'import. La fiche ne demande pas de le vérifier (B2).
- **Interrupteur** : il est livré vide [V] et la garde refuse tant que les paramètres ne sont pas renseignés [V].
- **Minimalité** : les demandes de la fiche 05 sont minimales. Elles sont **insuffisantes** sur trois points : enregistrement des exécutions (B1), vérification de `availableInMCP` (B2), déclencheur de la révocation (N5).

## 5. Réserves

### Bloquantes

- **B1 (avant l'étape 11)** :
  - dans `workflow_appelant_campagne.json`, ajouter aux `settings` : `"saveDataSuccessExecution": "none"`, `"saveDataErrorExecution": "none"`, `"saveManualExecutions": false` ;
  - dans la fiche 05, étape 9, faire vérifier ces réglages après l'import ;
  - corriger la note §5.4.
  - Si Kris veut garder les exécutions en erreur : c'est sa décision, avec rotation du jeton après chaque série.
  - Contrôle de levée par SECURITY : relecture du JSON et de la fiche.
- **B2 (avant l'étape 11)** :
  - fiche 05 : vérifier `availableInMCP: false` sur le candidat et sur l'appelant après l'import ;
  - `callerIds` en liste explicite (identifiant de l'appelant seul) ;
  - déplacer l'étape 8.3 après l'étape 9.
- **B3 (avant tout lancement autonome)** :
  - `campagne.ps1` doit s'arrêter (code `cout_non_mesure`) sur un tour sans erreur dont `cout.mesure_complete` vaut faux ;
  - motif : dans `mesurer.js` (ligne 32), une étape non mesurée compte 0 au registre. Le plafond côté recette pourrait donc être dépassé sans signal.
  - Ajouter un contrôle hors ligne correspondant.

### Non bloquantes

- **N1** : lire l'URL du webhook dans un fichier écrit par Kris sous `C:\NILS\restreint\K2\`, ou épingler l'hôte, plutôt que la passer en paramètre.
- **N2** : un fichier de verrou par campagne dans le dossier de sortie, pour empêcher deux exécutions parallèles.
- **N3** : nettoyer `passe.id` et `scenario.id` avant de construire les chemins (`campagne.ps1`, ligne 94).
- **N4** : fiche 05, étape 6.2 : après le collage, purger aussi l'historique du presse-papiers Windows (Win+V) et vérifier que la synchronisation en nuage est désactivée.
- **N5** : fiche 05 : rotation explicite du credential et du fichier à la fin de la séance 2a et de K2-5, ainsi qu'à tout incident. La désactivation du workflow est l'arrêt immédiat.
- **N6** : `mesurer.js` : compter un forfait par étape non mesurée, pour que le plafond tienne côté recette.
- **N7** : n'activer le candidat que si l'instance l'exige, et vérifier qu'il n'expose aucun déclencheur.
- **N8** : avant la séance 2b, vérifier que les identifiants des scénarios CONT-10 et CONT-11 ne correspondent à aucune fiche de la recette.
- **N9** : restreindre `session` aux clés T3 (`faits`, `preferences`, `decisions`, `questions`, `conseils`, `sujet`, `dernier_sujet_id`).
- **N10** : credential « NILS EOS Recette - n8n » sur « Lire tarifs » : la requête est figée et sans entrée, ce qui est acceptable. Un rôle en lecture seule serait préférable [I sur ses droits].

## 6. Non vérifiable par SECURITY

Plusieurs points relèvent du déclaratif ou ne sont pas contrôlables :
- absence d'accès des agents à n8n et au MCP de l'instance ;
- comportement réel de Header Auth et contenu enregistré des exécutions ;
- droits du credential Postgres ;
- lecture de bases de production par les compétences en séance 2a, tant qu'EC-11 n'est pas levé ;
- usage du jeton par un agent en dehors du script.

Les transcriptions ne prouvent pas l'absence d'accès indirect.
