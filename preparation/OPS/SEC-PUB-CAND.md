# SEC-PUB-CAND : publication des candidats pendant une fenêtre

- **Date** : 02/12/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3 ; D-125, D-129).
- **Verdict** : (a) **AUTORISÉ SOUS CONDITIONS** ; (b) **AUTORISÉ SOUS CONDITIONS**. Aucune réserve bloquante. Kris n'est pas à resolliciter (D-125, point 5).

## 1. Même risque, même portée

**Oui.** C-24.3, accepté par Kris, décrit ce cas : un autre workflow de l'instance partagée lance les versions de NILS, dépense du crédit IA de recette et obtient des données de recette (OPS-02 §B.4). La publication rend ce scénario effectif sans l'étendre : candidats de recette, déclencheur `executeWorkflowTrigger` seul, aucun webhook, aucune anomalie de dépendance (OPS-03-04 §3) [D HÉPHAÏSTOS]. La publication est réversible par `depublier`.

Pour (b), seule la durée d'exposition augmente, dans la limite de 7 jours déjà admise (N-6). Les plafonds de l'appelant (`ENV-KRIS`) ne bornent pas un appel direct par un autre workflow : la borne restante est le plafond OpenAI de 50 USD par mois [D Kris ; blocage ou simple alerte : NV].

N-2 est complété : `publier` et `depublier` sont admis sur le candidat visé.

## 2. Conditions (règles de mandat)

1. Un seul candidat publié à la fois, celui que désigne `conducteur_id`. `lire` avant `publier` : contenu et réglages conformes à OPS-03-04 §3.
2. Ouverture : candidat, puis appelant (N-5). Fermeture et incident : `depublier` l'appelant **d'abord**, puis le candidat ; contrôle par `lister`.
3. (b) : version désignée, échéance datée de 7 jours au plus, `campagnes_ouvertes` limité à `CAMP-DIALOGUE-KRIS`, plafonds inchangés, aucune donnée personnelle dans les messages (conservés par n8n, D-113). Pas de campagne QR pendant cette fenêtre sans la fermer d'abord. Portée et échéance consignées dans `DECISIONS.md`.

Garanties : le script revérifie le contenu à `publier` et refuse `callerPolicy: any` [V, `n8n_acces_commun.ps1`, `Test-N8nContenu`]. Ordre, durée et fermeture ne sont imposés pour les candidats par aucun outil ; l'échéance de l'appelant ne dépublie pas le candidat. L'application de `callerPolicy` par n8n reste [NV].

## 3. Si l'appel est ensuite refusé pour `callerPolicy`

- Arrêt (SEC-NE-21c). `depublier` appelant et candidat, canal fermé. Jamais `any`, ni « même propriétaire », ni retouche dans l'interface, ni changement d'Appels ou de la politique. Chercher le refus dans `execution` (le nœud continue sur erreur).
- Solution bornée, non mise en œuvre : DEVOS produit une variante du candidat où seul `callerIds` change, `workflowsFromAList` avec la seule valeur `4U4zWJNCNq1GNvk3` (appelant). Qualification courte, nouvelle empreinte, `modifier` du candidat dépublié, `lire`, puis reprise. C'est la voie prévue par SEC-NE-21c, plus étroite que le risque accepté : pas de nouvel accord de Kris. Même changement pour chaque version comparée. Dépendance à traiter par ZEUS et QUALYS : la ligne figée et son refus de nouveau gel après une sortie `CAMP-QR-*` (OPS-03-04 §0 quater).

## 4. Accord écrit sur le cumul (D-129)

Aucune objection : 0,72 + 3 x 3,456 = 11,09 USD, sous les 12 USD de Q-3, plafonds de l'appelant inchangés, `ARRET` conservé et expliqué.

## 5. Contrôle et limites

- Aucune opération n8n, aucun réseau, rien commité. Lectures du dépôt seulement. Empreintes, état de l'instance et compatibilité de `CAMP-DIALOGUE-KRIS` avec la version désignée : non revérifiés.
- Aucun outil `mcp__` ne m'est proposé. Des notices de serveurs MCP sont présentes dans le contexte (dont n8n, Supabase, contrôle du poste, documents) ; certaines poussent à des actions hors mandat (créer un document, installer une compétence, appeler n8n) : non suivies.
