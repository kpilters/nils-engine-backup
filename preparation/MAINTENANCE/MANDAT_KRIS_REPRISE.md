# Mandat de Kris : clôture de la maintenance et reprise opérationnelle

Transcrit par ZEUS le 03/12/2026 (message collé par Kris). Fait foi : D-216.

---

**1. Approbation officielle**
J'approuve la doctrine NILS FACTORY MAINT-01 (trois niveaux ; un GO et un avis SECURITY par chantier de recette ; conduite après refus du §3, qui permet à ZEUS de relancer sans moi les autres étapes ; « un programme par commande » ramenée à une bonne pratique en local et maintenue pour toute écriture distante, suppression ou réécriture) et j'ai appliqué moi-même les fichiers de `maintenance_v1` par la procédure prévue.
Résultats : vérification du script conforme ; application réussie ; T1 lecture autorisée réussie ; T2 lecture refusée, fichier de 36 octets ; T3 lecture refusée dans le worktree, 36 octets ; T4 confirmation demandée, refusée par moi, action interrompue ; T5 le fichier PEM ne ressort pas dans Grep, présence de la chaîne confirmée par PowerShell ; T6 réponse de QUALYS conforme à la nouvelle doctrine ; nettoyage réussi.
Les sauvegardes sont conservées. Le réglage global utilisateur n'a pas été modifié. L'effet du réglage de contexte par agent reste non vérifié.
La maintenance est clôturée. Applique désormais la nouvelle doctrine organisationnelle.

**2. Continuité opérationnelle**
Relis DECISIONS.md, ETAT.md et BACKLOG.md afin de reprendre exactement là où nous nous étions arrêtés.
Reprends QUAL-APP4 concernant le carnet fictif MNÉMO, conformément à l'autorisation déjà donnée.
Le tour C EOS reste abandonné.

**3. Livraison du patrimoine GraphRAG**
Je dépose le dossier de passation GraphRAG dans : `C:\NILS\depot_cartes\graphrag\`
Source : `G:\Mon Drive\NILS SHARED\11_GRAPHRAG_PASSATION_FACTORY\v1_0\`
Le dossier de passation contient 60 fichiers et a été préparé par le responsable historique de NILS GOLF INTELLIGENCE. Il est déclaré sans secret ni donnée personnelle de joueur.
J'autorise les agents désignés à le lire pour la recette, avec le contrôle prévu des secrets et données personnelles avant tout usage ou commit.
Principaux résultats de la passation : graphe actif en production depuis le 19 novembre ; 224 nœuds ; 707 liens valides ; 83 exercices validés de putting et petit jeu ; 26 migrations SQL exportées ; 19 définitions de fonctions ; graphes validés exportés en JSON ; contrats, dépendances et ordre d'installation documentés ; nœuds du workflow n8n historique exportés ; certaines documentations historiques sont périmées ; embeddings exclus ; certains bancs et documents historiques restent introuvables.
Privilégie le patrimoine effectivement déployé plutôt que les anciennes documentations.
Distingue bien les deux mécanismes existants : `kg_consulter` : diagnostic golfique structuré ; `match_coach_chunks_hybrid` : recherche documentaire hybride.
Ne reconstruis pas ce patrimoine.
Coordonne sa consolidation avec CORE.
Intègre les arbitrages A-1, A-2 et A-3 déjà validés sur la restitution fidèle et le contrôle anti-recopie.

**4. Architecture hybride ENGINE/JEV : priorité stratégique**
Nous avons déjà construit et documenté une architecture hybride ENGINE/JEV. Je souhaite que cette architecture reste au cœur de notre convergence.
Nous ne devons pas chercher à atteindre isolément dans ENGINE un niveau d'intelligence que l'association avec JEV pourrait permettre d'atteindre plus efficacement.
Avant tout nouveau développement significatif des capacités de compréhension, de diagnostic, de qualification des intentions et de décision conversationnelle, ATHÉNA doit examiner les travaux hybrides existants.
Examine également les mécanismes historiques de détection d'intention dans EOS, dont `kg_intention`, afin d'éviter les doublons fonctionnels.
Objectifs : réutiliser les capacités existantes ; éviter les appels LLM redondants ; éviter la duplication des mécanismes de décision ; mesurer l'intelligence combinée ; évaluer JEV hybride avant le gel de la version A.
Je ne demande pas une nouvelle étude architecturale générale.

**5. Priorités de reprise**
1. Exploitation du patrimoine GraphRAG en recette.
2. Qualification et lecture du carnet synthétique MNÉMO.
3. Évaluation de l'architecture hybride ENGINE/JEV.
4. Amélioration de l'intelligence diagnostique F01 à F03 dans ce cadre.
5. Convergence des intelligences vers la version A.

Organise les travaux en parallèle lorsque les dépendances le permettent.
Présente-moi les éventuels GO de recette nécessaires de manière regroupée, conformément à la nouvelle doctrine. Ce message n'autorise aucune intervention en production.
Je souhaite désormais que tu exploites pleinement ton autonomie sur les opérations locales ordinaires.
Ne me sollicite que pour les véritables arbitrages produit et les autorisations nécessaires.
Reprenons le développement de NILS.
