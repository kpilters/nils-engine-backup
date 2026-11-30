# SEC-NE-21 : instance n8n partagée recette et production (C3 négatif)

- **Date** : 30/11/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3). **Objet** : D-091 (déclaration de Kris, C3 négatif, risque accepté).
- **Lu [V]** : `DECISIONS.md` (D-052, D-088, D-091) ; `preparation/K2/INTERVENTION_KRIS_05.md` (étapes 8 à 12) ; `SEC-NE-20c` (C3, N1 à N3) ; `outils/campagne_commun.ps1` (l. 51-103, 212) ; `preparation/K2/campagnes/workflow_appelant_campagne.json` ; candidats v0.4.x et export gelé `crSYXfMwpLb9zhEN` (nœuds `executeWorkflow`, réglages).
- **Non fait** : aucun réseau, n8n, Supabase ou LLM ; rien sous `C:\NILS\restreint\`, ni G:, ni Hermes. Le comportement de n8n marqué [NV] repose sur la documentation et n'est pas vérifié ici.
- **Légende** : [V] vérifié dans le dépôt ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## Verdict

**POINT BLOQUANT avant l'étape 11** : un constat sur `callerIds` d'Appels (Q2), qui prend quelques minutes.
**POINT BLOQUANT avant l'étape 12** : l'URL complète du webhook doit être épinglée (Q1), ou Kris accepte explicitement ce risque résiduel.
Aucun autre point bloquant. Ce sont des vetos de gouvernance, pas des blocages techniques.

## Q1. Épinglage de l'URL complète du webhook

- Le code n'épingle que l'hôte [V, l. 101-103]. Le port et le chemin sont libres (SEC-NE-20c §1). L'instance étant partagée, tout webhook de production du même hôte passe donc le contrôle R1.
- Risque : le jeton (en-tête), le corps synthétique et une action de production déclenchée par erreur. Si un workflow de production conserve ses exécutions, l'en-tête y reste en clair.
- La probabilité est faible : il faut un chemin de production exact, et l'appelant utilise un chemin long (K2). L'impact est modéré : rotation 12.4, possibles écritures de production.
- **Étape 11 : non bloquant.** Kris saisit l'URL lui-même. Mesure : la copier depuis le nœud « Webhook campagne » de l'appelant (URL de production du nœud), sans la retaper.
- **Étape 12 : bloquant.** Un agent saisit l'URL pendant une fenêtre autonome. Une consigne de mandat n'est pas une protection technique.
- Mesure minimale : petite mission DEVOS.
  - Kris écrit l'URL complète (`https://hôte/webhook/chemin`) dans un fichier sous `C:\NILS\restreint\K2\`.
  - Les scripts comparent de façon ordinale le schéma, l'hôte, le port effectif et le chemin, avant toute lecture du jeton.
  - SECURITY fait ensuite un contrôle court.
  - La mission peut avancer pendant l'étape 11, puisque l'étape 12 en est indépendante.
  - Alternative : Kris accepte expressément ce risque (à consigner). C'est sa décision.

## Q2. Liste des appelants d'Appels sur l'instance partagée

- **Fait [V]** : le candidat v0.4.1 appelle Appels directement (`workflow_conducteur_v0_4_1_cand.json`, l. 218 et 467). L'appelant de campagne n'appelle que le candidat (seul nœud `executeWorkflow`, l. 190-204).
- **Fait [V]** : le conducteur gelé `crSYXfMwpLb9zhEN` appelle aussi Appels (export l. 722 et 971). Ses propres `callerIds` valent `OEwRQPincYgeh6m9` (l. 1333).
- **Inféré [I]** : si ce conducteur sert le chat en production, Appels sert la production. Le dépôt ne l'établit pas.
- **Lecture [NV]** : n8n contrôle `callerIds` sur le workflow parent direct. Conséquences :
  - (a) une liste d'Appels réduite à l'identifiant de l'appelant (étape 9.6, telle qu'elle est écrite) **coupe tout appelant existant**, y compris un éventuel conducteur de production. Cette coupure n'est pas couverte par D-091 : Kris a autorisé de modifier la liste, pas d'interrompre la production ;
  - (b) une telle liste refuserait aussi le candidat, et l'étape 11 échouerait sur Appels (point fonctionnel, pas de sécurité) ;
  - (c) l'identifiant de l'appelant est inutile dans la liste d'Appels.
- **Bloquant avant l'étape 11 : Kris constate et note, sans rien exécuter (P1-9 pour Appels)** :
  1. la valeur d'avant séance de « Ce workflow peut être appelé par » sur Appels (politique et identifiants), à reprendre de sa note ou de l'historique des versions si elle a déjà été modifiée ;
  2. la valeur actuelle.
- **Mesure** :
  - La liste d'Appels doit être **la liste d'avant, plus l'identifiant du candidat** : on ajoute, on ne remplace pas. Jamais « tous les workflows ».
  - Si la politique d'avant était « tous les workflows », passer à une liste explicite peut couper la production. Dans ce cas, deux options, au choix de Kris :
    - lister les appelants de production connus et le candidat ;
    - laisser la politique inchangée. Le risque est déjà existant et ne s'aggrave pas.
  - En fin de fenêtre (12.3), **restaurer exactement la valeur d'avant**, au lieu de retirer l'appelant seulement.
  - Corriger les étapes 9.6 et 12.3 de la fiche (ZEUS).
- **Kris constate aussi (P1-9 et P1-11)** :
  - les exécutions récentes d'Appels : quels workflows parents l'appellent (conducteur de production ou non) ;
  - les cibles de la table `WF` : uniquement des workflows de recette ;
  - les réglages de conservation d'Appels.

## Q3. Conservation des exécutions

- **Fait [V]** :
  - l'appelant livré : succès `none`, erreur `none`, manuelles `false` (l. 448-450), contrôlé par Kris en 9.5 [D] ;
  - le candidat v0.4.1 : les mêmes réglages (l. 1495-1498) ;
  - le candidat ne reçoit que l'objet d'appel, sans en-têtes (« Entrée du conducteur », l. 176). Le jeton n'atteint donc ni le candidat, ni Appels, ni `data`, ni `debrief`.
- **Inconnu** : la conservation d'Appels, de `data` et de `debrief`. Si elle est active, la base n8n partagée contient du contenu synthétique et des réponses de LLM, sans secret attendu. Les credentials ne figurent pas dans les données d'exécution [NV].
- **Non bloquant.**
- **Mesures** :
  - relever les réglages (P1-9) ;
  - si les exécutions sont conservées, s'appuyer sur la purge de l'instance.
  - Modifier ces réglages sort de D-091 : c'est une décision de Kris. Je ne la recommande pas pour un contenu synthétique.
  - Après import, vérifier que les réglages du candidat sont restés à `none` (étape 8).

## Q4. Charge

- 210 tours, un à la fois, avec attente du sous-workflow : la charge pour n8n est négligeable. Le coût est plafonné par ENV-DEVOS (10 USD, refus au plafond).
- **Non bloquant.**
- Mesures :
  - arrêt possible à tout moment par `campagnes_ouvertes: []` ;
  - si le chat de production ralentit, Kris ferme le canal.

## Q5. Autres points pour le bloc C et l'étape 12

- Rien de plus n'est bloquant.
- Rappels proportionnés, à constater sans rien exécuter :
  - **Credentials (étape 8.2)** : sur une instance partagée, l'import peut retenir automatiquement un credential de production du même type. Kris vérifie que chaque nœud à credential du candidat et de l'appelant porte un credential « Recette » ou `NILS Campagne - jeton`, et aucun autre.
  - `availableInMCP: false` sur le candidat et l'appelant : c'est plus important sur une instance de production.
  - Le credential `NILS Campagne - jeton` n'est partagé avec aucun projet de production (K1).
  - N3/K5 de SEC-NE-20c avant l'étape 12 : la recommandation reste valable.
  - À la fin de la séance :
    - rotation 12.4 ;
    - restauration des `callerIds` du candidat et d'Appels ;
    - désactivation de l'appelant ;
    - `ouvert_jusqu_au: null`.

## Garanties

- Les points de Q1 (étape 11), Q2 et Q5 reposent sur des constats de Kris et sur le mandat. Aucun outil ne les impose.
- Seul l'épinglage du Q1 (étape 12) deviendrait une protection technique, et seulement après la mission DEVOS et le contrôle de SECURITY.
