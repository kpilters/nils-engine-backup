# Preuve hors modèle — sauvegarde expurgée des rapports E1 (27/11/2026)

Workflow d'essai `qgmOdJha6MNVS6lO` (inactif, sans aucun nœud réseau, sans conducteur réel). Il contient le code **Rapport**, **Sauvegarde** et **Corresp** identiques à ceux de l'appelant, un état synthétique minimal à la place du conducteur, les mêmes nœuds Data Table, mais sur des tables d'essai distinctes (`nils_e1_rapports_essai_factice`, `nils_e1_correspondance_essai_factice`). Limite assumée : Plan, Appel et Valider ne sont pas rejoués dans l'essai (ils sont inchangés dans l'appelant).

| Exigence | Preuve |
|---|---|
| Un rapport synthétique est sauvegardé | Exécution 247717 (sans négatif) : 2 lignes écrites, `technique` et `conversations`, lues ensuite par l'API des Data Tables. Une ligne de correspondance dans la table séparée. |
| Récupérable après la fin de l'exécution | Lu après coup avec `get_data_table_rows`, alors que les exécutions manuelles ne sont pas conservées (liste des exécutions : données absentes). La lecture ne passe pas par l'exécution. |
| Aucun champ interdit | Contrôle intégré au nœud Sauvegarde (clés interdites + motifs UUID, hexadécimal long, identifiant de session, membre synthétique, clé mémoire, constante de jeton, correspondance), puis balayage indépendant du contenu stocké : aucun motif trouvé. Cas négatifs : un UUID dans une réponse (exécution 247715) et le mot `session_id` dans une réponse (247716) donnent une seule ligne `refus` contenant uniquement le motif (`contenu_conserve:false`), aucune ligne `technique` ni `conversations`. |
| Indépendance de la rétention | Aucun paramètre des quatre workflows de rétention modifié : appelant toujours `saveManualExecutions=false`, `saveDataSuccessExecution=none`, `saveDataErrorExecution=none`. |

Premières versions du nœud (exceptions) : exécutions 247713 et 247714, refus avec erreur ; remplacées par le comportement « refus sans contenu » ci-dessus, pour ne pas perdre le registre en cas de refus (la ligne « terminé » est alors inscrite avec arrêt `sauvegarde_refusee`).

Les lignes de l'essai restent dans les tables d'essai (suppression non réalisée : outil de suppression de lignes non utilisé). Elles portent le go_ref `GO_E1_ESSAI_FACTICE`.

## Tests hors modèle du garde et du contrôle de registre (rejeu)
Voir `preuves/resultat_test_garde_controle_rejeu.json` (script `preuves/test_garde_controle_rejeu_hors_modele.js`) : go_ref avec « _ » accepté ; rejeu accepté seulement avec origine exacte, référence distincte, lot terminé, sans lot postérieur, sans rejeu antérieur ; coût initial inclus dans la dépense (0,113254 $) ; lot suivant bloqué si le rejeu est inachevé ou s'est terminé avec arrêt ; règle R-6 (second « termine » du lot 2) toujours refusante.
