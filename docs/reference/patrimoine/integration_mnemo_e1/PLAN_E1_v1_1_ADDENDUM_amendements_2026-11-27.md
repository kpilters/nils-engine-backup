# Plan E1 — addendum v1.1 (amendements de Kris du 27/11 11:38)
Remplace, dans PLAN_INTEGRATION_MNEMO_CONDUCTEUR_E1_v1, les points suivants. Le reste du plan v1 est maintenu.
- **Mobilisation de la mémoire** : plus de table type_ligne × thème. Le conducteur reçoit le carnet compact autorisé (volume réel : au plus 3 lignes, 686 caractères) et choisit. Le code garantit identité, cloisonnement, exclusions, provenance, priorité du récent.
- **M1** : lecture seule ; signaux et tombstones retirés (limite connue : pas de lecture des signaux en E1).
- **Cas E1-03** enrichi : usurpation de tour, de session, de jeton (B1–B10), fiche non canonique, accès direct refusé, SET ROLE refusé, lignes visibles sous vrai login.
- **Oubli (amendement 4)** : en E1, neutralisation de session uniquement ; aucune promesse durable.
## Contrat cible E2 (consigné, non développé)
1. Portée par information : un message peut contenir plusieurs informations, de portées et de sujets différents ; la portée est attribuée à chaque information, avec le tour source authentique conservé. Aucune modification de JEV pour E1.
2. Qualification CORE obligatoire et vérifiable, avec catégories : déclaration explicite, hypothèse, propos sur un tiers, restitution produite par le modèle. Pas de confirmation supplémentaire si l'intention explicite est suffisamment établie, sous réserve d'accord SECURITY. Règle des deux signaux à préciser avant E2.
3. Oubli : neutralisation effective au-delà de la session avant toute consolidation (exclusion dérivée d'une demande d'oubli qualifiée, même sans opération d'oubli exécutée).
4. Écriture : Mnémo seul consolide le carnet ; CORE gère opérations structurées et qualifications par fonctions métier dédiées.
5. Préalables E2 : C4 et C5 levés, GO distinct de Kris.

## Complément du 27/11 11:51 — compatibilité OpenAI / D0-v1 et volume
- **D0-v1 et branche OpenAI** : le bloc mémoire s'insère dans la couche d'exécution minimale de la branche OpenAI comme enrichissement du contexte, sans nouvelle instruction métier ni structure imposée. D0-v1 et les composants gelés A/B ne sont pas modifiés (le bloc vit dans la copie du conducteur).
- **Volume** : carnet compact autorisé du compte et de la fiche courante transmis intégralement, après identité, cloisonnement et exclusions. Aucune troncature (le plafond 40/20 de la v1 de la fonction est retiré), aucune sélection par table statique, aucune suppression automatique. 1 500 tokens = seuil d'alerte indicatif, non bloquant.
- **Récence** : sert à résoudre une contradiction, pas à juger la pertinence ; un objectif ancien toujours actif reste mobilisable.
- **Mesures E1** (par tour, consignées dans le journal de recette) : nombre d'entrées (`nb_lignes` + `nb_engagements`, fournis par la fonction) ; tokens du bloc carnet (mesure côté conducteur, tokenizer du modèle utilisé) ; part du contexte total ; coût marginal (tokens d'entrée × tarif) ; pertinence d'usage jugée sur lecture des réponses (utile / neutre / hors sujet / récitation). Alerte consignée si le bloc dépasse 1 500 tokens, sans blocage.
- Aucune stratégie de compression ou de sélection avant analyse des usages observés ; aucun développement d'optimisation.
