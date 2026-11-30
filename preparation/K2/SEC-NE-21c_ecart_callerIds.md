# SEC-NE-21c — Écart 9.6 : réglage « can be called by » absent en n8n 2.x

- **Date** : 30/11/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3). **Statut** : avis éclair, non suivi.
- **Sources** : récapitulatif 2a de Kris transmis par ZEUS [D Kris] ; `SEC-NE-21_instance_partagee.md` (Q2) ; `SEC-NE-19_campagnes.md` (B2) ; `SEC-NE-19b_levee.md` ; `INTERVENTION_KRIS_05.md` v4 (9.6, 11, 12.3) ; JSON des candidats et de l'export gelé (lecture seule).
- **Non fait** : aucun accès à n8n, Supabase, réseau, `C:\NILS\restreint\`, G: ou Hermes. Tous les constats d'instance sont déclarés par Kris [D] ou restent à faire.
- **Connecteurs de session** : des consignes d'un serveur MCP de contrôle du poste sont injectées. Elles ne poussent à aucune action hors mandat et n'ont pas été utilisées.

## Verdict

**FEU POUR L'ÉTAPE 11 : OUI**, sous deux confirmations de Kris (C11-1 et C11-2), qui prennent quelques minutes. Si Kris les a déjà faites, le feu est immédiat.
**Étape 12** : non bloquée par l'écart, sous les conditions C12-1 à C12-5.
Aucun veto. Ce sont des règles de mandat, pas des protections techniques.

## Q1. Le point bloquant Q2 de SEC-NE-21 tombe-t-il ?

- **Oui, pour son motif principal.** Le blocage visait à éviter qu'un remplacement de la liste d'Appels coupe la production. Appels n'a pas été modifié [D Kris] : ce risque disparaît.
- Les constats (i) et (ii), valeur d'avant et valeur actuelle, deviennent sans objet pour l'étape 11. Il n'y a rien à restaurer à l'étape 12.3 sur Appels ni sur le candidat, faute de modification.
- **Le constat (iv) n'est pas reportable** : les cibles de la table `WF` doivent être uniquement des workflows de recette. Ce n'est pas une question de `callerIds`. À l'étape 11, le candidat appelle Appels (partagé avec la production), qui exécute les cibles de `WF`. Une cible de production serait donc exécutée par le dialogue de Kris. La fiche en fait déjà un cas d'arrêt (9.6 (iv)). → **C11-2**.
- **Reportables au relevé P-1 (bloc D)** : (iii) les parents d'Appels et (v) sa conservation. Ils ne servaient qu'à éviter la coupure et à mesurer la trace laissée. Ils ne conditionnent pas l'étape 11.

## Q2. B2 (`callerIds` explicites) non applicable : risque résiduel

**Faits**
- [V] Le JSON du candidat v0.4.1 porte `callerPolicy: "workflowsFromAList"` et `callerIds: ""` (`engine\conducteur\V04_1\candidat\workflow_conducteur_v0_4_1_cand.json`, l. 1491-1492). C'est une liste explicite **vide**.
- [V] L'export du conducteur gelé, pris sur cette instance, porte aussi ces champs (`export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json`, l. 1333-1334). L'instance stocke donc le réglage, au moins à la date de l'export.
- [D Kris] Le réglage n'apparaît pas dans l'interface en n8n 2.x.
- [NV] Inconnus :
  - n8n 2.x applique-t-il encore ce champ importé ?
  - le réglage est-il masqué (option ou licence) ou renommé ?
  - quelle est la valeur effective d'Appels ?

**Deux cas possibles**
- **(a) Le champ importé est appliqué.**
  - La liste vide refuse tout appelant, appelant de campagne compris. L'étape 11 échouera alors sur un refus d'appel.
  - C'est un point fonctionnel. Sur le plan de la sécurité, c'est le cas le plus restrictif.
  - Le même refus est possible sur Appels si sa liste existe sans le candidat.
- **(b) Le champ n'est pas appliqué, ou une politique par défaut s'applique** (par exemple, le même propriétaire).
  - Le candidat peut être appelé par d'autres workflows de l'instance, production comprise.

**Risque résiduel du cas (b) : faible**
- Le candidat n'a pas de webhook propre. Il n'est atteint que par l'appelant (protégé par le jeton et l'URL épinglée) ou par un autre workflow de l'instance.
- Les workflows de production existants ne connaissent pas l'identifiant `9RK9O2DbtINKm12l`, créé à l'import. Une seule exception : une cible dynamique, d'où C11-2 pour `WF`.
- Selon les déclarations [D], aucun agent n'a accès à n8n : MCP désactivé sur le candidat et l'appelant, pas d'accès à l'API par mandat. **Non vérifié techniquement.**
- Le candidat ne lit que la recette (D-088), sous réserve du constat 8.2 (→ C11-1).
- Impact en cas d'appel parasite : du coût LLM sur la recette, sans donnée de production. Le jeton n'atteint pas le candidat (SEC-NE-21 Q3).

**Bloquant ?**
- **Étape 11 : non.** Kris est présent, l'enveloppe est de 10 USD et l'échéance tombe ce soir.
- **Étape 12 : non**, sous conditions (voir plus bas). L'écart ne change pas ce qu'un agent peut faire : il passe par l'appelant, avec le jeton et l'URL épinglée.

**Mesure de remplacement proportionnée**
- Constat par export : Kris télécharge le JSON du candidat et celui d'Appels depuis l'interface (menu du workflow, « Download »). Il lit `settings.callerPolicy` et `settings.callerIds`, et note ces seules valeurs.
- Il supprime ensuite les exports, ou les garde sous `C:\NILS\restreint\`. Ils ne contiennent pas de valeurs de credentials, mais ils contiennent leurs noms et des identifiants.
- **Refus d'élargissement, à toutes les étapes** : si l'étape 11 échoue sur un refus d'appel (cas a), Kris ne passe **jamais** une politique à « tous les workflows » et ne modifie pas Appels. Il arrête et transmet à ZEUS. La suite (variante du candidat avec l'identifiant de l'appelant dans `callerIds`, nouvelle empreinte) revient à DEVOS, avec qualification.

## Q3. Autres points pour l'étape 11

- **C11-1 (bloquant tant qu'il n'est pas confirmé)** : constat 8.2 sur le **candidat**. Chaque nœud à credential porte un credential « Recette », et aucun autre.
  - Le récapitulatif le mentionne pour l'appelant (« credentials posés »), pas pour le candidat.
  - Sur une instance partagée, l'import peut avoir retenu un credential de production. Le dialogue lirait ou écrirait alors la production.
  - Une ligne de Kris suffit : « 8.2 fait, tous Recette ».
- **C11-2 (bloquant)** : constat 9.6 (iv), les cibles de `WF` sont uniquement de la recette. Écart : arrêt.
- **Non bloquant** :
  - **Fiche** : la mention du fichier d'hôte en 6.5 est périmée. ZEUS la corrige. Si Kris a créé `hote_recette.txt`, il n'est plus lu ; Kris peut le supprimer lui-même.
  - **Fiche** : 9.6 et 12.3 sont à réécrire pour n8n 2.x : constat par export, pas de modification, rien à restaurer.
- **Rappel de l'étape 11.4** : à la fin, remettre `campagnes_ouvertes: []` et désactiver l'appelant. Rotation (12.4) à la fin de 2a.

## Conditions pour l'étape 12

- **C12-1** : constat par export (Q2) noté pour le candidat et pour Appels.
- **C12-2** : l'étape 11 a abouti **sans élargissement** d'aucune politique d'appel.
- **C12-3** : Kris accepte explicitement le risque résiduel du cas (b). ZEUS le consigne dans `DECISIONS.md`.
  - Si le constat C12-1 montre une liste effective restreinte, cette acceptation devient sans objet.
- **C12-4** : constats (iii) et (v) faits au plus tard au relevé P-1 (bloc D), avant l'ouverture de CAMP-INT-01.
- **C12-5** : les conditions déjà posées restent dues : OUT-2 qualifié et contrôlé (épinglage), K1 et K4 sans écart, GO distinct.

## Garanties

- Aucune mesure ci-dessus n'est imposée par un outil. Le seul contrôle technique en jeu est le champ `callerPolicy`, et son application en n8n 2.x n'est pas vérifiée.
- Le refus d'élargissement et les constats reposent sur Kris et sur le mandat.
