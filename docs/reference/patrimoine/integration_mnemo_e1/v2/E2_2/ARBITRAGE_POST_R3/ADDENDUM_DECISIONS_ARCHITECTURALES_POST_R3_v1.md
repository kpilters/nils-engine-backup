# Addendum aux décisions architecturales post-R3 — v1 (CORE, 28/11/2026)

Complète le dossier `DOSSIER_DECISION_ARCHITECTURALE_POST_R3_v1.md` (`2bccd8d6…`), qui reste intact. Mandat : GO addendum architectural et phasing parallèle (Kris, 28/11, 10:52).

**Ce qui n'a pas été fait** : aucun appel Cloud, aucune exécution, aucune écriture en base, aucune modification de workflow ni de gel.

**Statuts** : **[F]** fait vérifié · **[H]** hypothèse · **[R]** recommandation CORE · **[D]** décision à prendre.

---

## 1. Prise en compte des arbitrages DA-1 à DA-8

| Id | Arbitrage reçu | Effet sur l'architecture |
|---|---|---|
| DA-1 | C + A retenu pour les propositions mémorielles ; D seulement sur preuve | L'aiguillage global passe par une **qualification distincte** (§2). JEV n'est plus qualifié de « facultatif » pour l'aiguillage. |
| DA-2 | Contrat typé et **point de contrôle logique** commun | Le point de contrôle est **logique** : chaque lecture, qu'elle intervienne avant la sélection, avant la rédaction ou en complément, passe par la même fonction de contrôle CORE (portée, génération, frontière d'oubli). Plusieurs lectures physiques par tour sont permises. |
| DA-3 | Ancrages à distinguer | Typologie §1.1. Un ancrage est **nécessaire, jamais suffisant**. |
| DA-4 | Garde de retrait = signal de risque | Règle §1.2 : la garde déclenche une vérification. Elle ne bloque pas. |
| DA-5 | Ablation corrigée | Le plan corrigé est en §1.3. R3 v1.1 reste une référence historique distincte : il n'est jamais re-noté. |
| DA-6 | P2-a prioritaire | Déblocage en §4. |
| DA-7 | D-6 hors conducteur avec SECURITY | Préparé en `PHASING_CONVERGENCE_NILS_ENGINE_v2.md`, branche B. |
| DA-8 | Isolement des compétences en parallèle | `PREPARATION_INTEGRATION_COMPETENCES_RECETTE_v1.md`. |

### 1.1 Typologie des ancrages (DA-3) [R]

Une proposition porte un champ `ancrage.classe`. CORE n'accepte que les classes 1 à 4. La classe 5 est refusée.

| Classe | Définition | Contrôle déterministe | Ce que le contrôle ne garantit pas |
|---|---|---|---|
| 1. Extrait littéral du message courant | `appui` est une sous-chaîne exacte du message (après normalisation Unicode et casse) | présence, position, absence de chevauchement avec un segment retiré (§1.2) | que l'extrait soit la bonne décision : un extrait littéral peut contenir l'objectif d'un tiers (R3-093) |
| 2. Confirmation d'une question autorisée | réponse à une `question_id` **inscrite par CORE** dans l'état de session, au tour précédent, et encore ouverte | la question existe, est ouverte, appartient à la même portée ; la valeur vient de la **question**, pas du texte de NILS | que le « oui » porte sur cette question plutôt que sur une autre phrase de la réponse |
| 3. Référence à une contribution valide | `ref` opaque d'une contribution qualifiée (ou d'un engagement) fourni dans le contexte de ce tour | `ref` présente, génération courante, non oubliée, même portée | que la révision demandée soit la bonne |
| 4. Normalisation déterministe légitime | passage d'une forme à une valeur par un **normaliseur versionné en liste fermée** : nombres écrits en lettres, décimales, durées, jours, dates relatives à `date_ref` | rejeu du normaliseur sur l'appui : la valeur doit être reproduite exactement | que la forme normalisée soit la valeur finale voulue |
| 5. Valeur inventée | valeur absente de l'appui et non reproductible par un normaliseur | **refus** (motif `valeur_non_ancree`) | — |

**Principe.** L'ancrage empêche la fabrication. Il n'établit pas la justesse sémantique. La justesse se mesure en qualification (§1.3), jamais en déclarant qu'un ancrage suffit.

### 1.2 Garde de retrait (DA-4) [R]

- **Détection** : un marqueur de retrait ou de correction est présent dans le message (« non », « pardon », « en fait », « laisse », « oublie ça »…). Ce n'est **pas** une reconnaissance d'annulation.
- **Effet** : la proposition reçoit `risque_retrait = true` et doit satisfaire **l'une** des deux conditions suivantes :
  1. son appui (classe 1) est **postérieur** au dernier marqueur, et la couche sémantique a qualifié la valeur comme finale ;
  2. une confirmation (classe 2) est présente.
- **Sinon** : plafond `session_seule` et clarification possible. Il n'y a jamais de refus silencieux.
- **Ce que la garde ne fait pas** : elle ne bloque pas « non, c'est bon, je prends », « pardon, je voulais dire 20 minutes » ou « en fait oui ». Dans ces cas, l'appui postérieur au marqueur ou la confirmation suffit.
- La garde est **mesurée** à part : taux de déclenchement, et taux de faux positifs sur les confirmations.

### 1.3 Ablation corrigée (DA-5) [R]

Erreur du v1 §6.1 : A0 recevait le contexte N2, alors que C1 recevait le message seul. Les contextes n'étaient pas identiques. Plan corrigé : deux familles appariées, chacune à contexte strictement identique.

| Paire | Contexte fourni (identique dans la paire) | Mesure |
|---|---|---|
| A0 / C1 | contexte N2 de R3 : engagements visibles et question en attente | apport sémantique à contexte égal (le contrat consommé par C5) |
| A0m / C1m | message seul | apport sémantique sans aucun contexte |
| C1 → C2 | + historique de session et état T3 | contexte de session |
| C2 → C3 | + carnet | mémoire personnelle |
| C3 → C4 | + bloc `trajectoire` (fixtures) | TRAJECTOIRE (futur) |

Pour chaque paire, le modèle, la consigne et la version de la grille sont identiques. Les comparaisons se font cas par cas.

R3 v1.1 (`8360c7a8…`, notation `12466725…`) reste la **référence historique**. Les nouvelles exécutions sur ce corpus sont des mesures de **non-régression**, rapportées à part.

---

## 2. Fonction A — compréhension initiale, contextualisation et aiguillage

### 2.1 Distinction des deux fonctions [F]

| Fonction | Ce qu'elle décide | Où elle se fait aujourd'hui | Ce qui la qualifie |
|---|---|---|---|
| **A. Compréhension initiale et aiguillage** | quelle compétence appeler, avec quels paramètres, quelle mémoire lire | **conducteur de recette** : nœud Comprendre et sélectionner, en code lexical, avant tout modèle ; **production** : JEV q1.6 (Observateur v1.5.4) qualifie le message devant l'orchestrateur v2.9.56, qui route vers l'agent v1.9.79 ou le conseil de jeu v0.23.6 | justesse des compétences, complétude, latence ; pas les propositions mémorielles |
| **B. Rédaction et propositions** | la réponse, l'état de session, les propositions mémorielles | appel de rédaction (après les compétences) | qualité conversationnelle, plus la grille R3 (§1.3) |

C + A (le dossier v1) relève de **B**. R3 n'a mesuré ni A, ni la rédaction.

### 2.2 Options pour A [F/H]

| Option | Principe | Appel en plus | Contexte disponible | Points de vigilance |
|---|---|---|---|---|
| **A-0** Lexical actuel | code de Comprendre et sélectionner | 0 | message, état de session | **non mesuré** pour l'aiguillage dans le conducteur commun [F]. Il ne faut ni le présumer suffisant ni le présumer insuffisant. R3 a montré ses limites lexicales sur une autre fonction. |
| **A-1** Réutiliser les signaux JEV existants | sur le chemin de production, l'orchestrateur appelle **déjà** JEV avant le routage [F]. Il transmettrait ce signal au conducteur dans un champ `qualification` facultatif : version, contrat, champs, statut qualifié ou non | **0** en production (mutualisation), 1 en recette | message ; JEV n'a pas d'état [F] | q1.6 est en production pour le routage ; q1.7 n'est pas qualifié [F]. Le signal est **consommé comme indice**, CORE choisit. Sans signal, ou avec une version non qualifiée : retour à A-0. |
| **A-2** JEV enrichi du contexte | CORE transmet à chaque appel un contexte court : sujet en cours, `question_en_attente`, références opaques des engagements visibles, compétences disponibles. **Aucune mémoire autonome** : rien n'est conservé par JEV entre deux appels | 0 si l'appel JEV est conservé, sinon 1 | celui que CORE choisit de transmettre, sous contrôle logique (DA-2) | nouveau contrat à qualifier (JEV) ; latence de l'appel ; confidentialité du contexte transmis (SECURITY) ; vérification de l'hypothèse H-1 pour TypeSafe |
| **A-3** Mutualisation avec la rédaction | la rédaction mobilise elle-même des compétences complémentaires (`besoin_complementaire`, qui existe [F], limité au tour 1 et à une liste fermée) | 0 quand il n'y a pas de complément ; +1 rédaction quand il y en a un | complet (historique, carnet, résultats) | la première rédaction est produite sans la compétence manquante. Le complément ajoute 1 appel de rédaction et de la latence. C'est un **rattrapage**, pas l'aiguillage initial. |
| **A-4** Compréhension légère et approfondissement conditionnel | qualification légère systématique (FLASH : A-0, A-1 ou A-2) ; approfondissement (FOCUS ou complément A-3) **seulement** si la certitude est faible ou si plusieurs compétences sont plausibles | 0 à 1 selon le tour | croissant | il faut mesurer le taux de recours et les non-déclenchements. Cela correspond à l'hypothèse FLASH/FOCUS déjà arbitrée le 25/11 pour qualification [F]. |
| **A-5** Mobilisation au cours de l'échange | une compétence peut être appelée à un tour suivant, à partir de l'état de session (sujet en cours, données déjà obtenues) sans tout recalculer | 0 | état de session | il faut un état de session qui garde les résultats utiles (règles de fraîcheur Mérite et Calendrier) |

### 2.3 Comparaison et protocole [R]

**Critères** :
- **Qualité** : justesse de l'ensemble des compétences appelées (précision et rappel par tour), paramètres justes, abstention correcte en échange libre.
- **Coût** : appels et jetons, directs et indirects.
- **Latence** : p50 et p95 du tour, en séparant le temps avant les compétences.
- **Continuité** : sur plusieurs tours, la bonne compétence est remobilisée sans que le joueur ait à répéter.

**Banc** :
- réutiliser les cas existants : banc aiguillage JEV q1.5 (`Hkcm4qudxZsp08iE`, `public.banc_aiguillage`), séries T5 du conducteur, conversations E1 [F] ;
- y ajouter des demandes mixtes et des changements de sujet issus du futur corpus transverse ;
- attendus d'aiguillage **figés avant** l'exécution.

**Configurations comparées, sur les mêmes cas** :
1. A-0 ;
2. A-0 + A-1 ;
3. A-0 + A-2 ;
4. A-4 (A-1 ou A-2, plus A-3 conditionnel) ;
5. A-5, évalué uniquement sur plusieurs tours.

**Recommandation provisoire [R], à qualifier** :
- en **production**, A-1 avant tout, puisque le signal JEV existe déjà sans appel en plus ;
- l'approfondissement A-3 et A-4 seulement si la certitude est faible ;
- A-0 reste le **repli** déterministe ;
- l'enrichissement A-2 seulement si A-1 laisse un résidu mesuré sur les références et les réponses courtes.

Aucun appel supplémentaire n'est présumé indispensable, et A-0 n'est présumé ni suffisant ni insuffisant.

### 2.4 Mémoire avant le choix des compétences (TRAJECTOIRE §3) [F/R]

- **Aujourd'hui** [F] : la lecture mémoire (`memoire.lire`) a lieu dans Appels, **après** Comprendre et sélectionner.
- **Faisabilité** : une **lecture légère d'index** peut précéder la sélection. Elle porte sur les références opaques et les natures des engagements actifs, et sur l'existence d'un carnet. Elle passe par la même fonction de contrôle CORE (DA-2), sans texte transmis au code de sélection.
  - Elle sert à reconnaître qu'un message vise un engagement existant, donc à orienter vers une opération ou vers le Débrief.
  - Elle évite qu'une compétence soit choisie sur un référent inconnu.
- **Récupération complémentaire conditionnelle** : si un référent reste ambigu après la compréhension (plusieurs candidats, ou aucun), une **seconde lecture ciblée** est possible dans le même tour, dans la même fenêtre de budget que `besoin_complementaire`.
  - Elle passe obligatoirement par le contrôle CORE : portée, génération courante, frontière d'oubli et suspension P9.
  - À défaut, NILS demande une clarification, jamais une supposition.
- **Sans TRAJECTOIRE** : les blocs `trajectoire` et `rappel` sont vides. La lecture d'index porte seulement sur le carnet et les engagements. Le comportement reste identique à E1/E2.
- **Aucun composant TRAJECTOIRE n'est développé dans CORE.** CORE ne fournit que le contrat (blocs, en-têtes, contrôle) et la fonction de contrôle.

---

## 3. Compétences et universalité

Préparé dans `PREPARATION_INTEGRATION_COMPETENCES_RECETTE_v1.md` : six compétences, fiche courte par compétence, ordre de priorité.

---

## 4. Débloquer P2-a

### 4.1 Situation [F]

- L'appelant `CoJJjOVxD2ls1WUz` est prêt, inactif, jamais exécuté.
- La soumission SECURITY v5 (§C) a été déposée à 09:16 UTC.
- **Aucun verdict SECURITY sur P2-a** n'est présent dans `06_SECURITY/INTEGRATION_MNEMO_E1/v2/`. Les verdicts postérieurs concernent la qualification et la notation R3.

### 4.2 Actions, dans l'ordre

| # | Action | Qui | Bloquant |
|---|---|---|---|
| 1 | Transmettre à SECURITY la demande ciblée §4.3 | Kris (relais) ou CORE par dépôt | oui |
| 2 | Verdict SECURITY sur P2-a | SECURITY | oui |
| 3 | **GO de modification du réglage `callerIds`** du conducteur gelé : passer de `OEwRQPincYgeh6m9` à `OEwRQPincYgeh6m9,CoJJjOVxD2ls1WUz` | Kris | oui |
| 4 | Exécution du réglage par CORE ; ré-export ; preuve que les 45 nœuds sont identiques (empreinte par nœud), seul `settings.callerIds` change ; addendum au manifeste du gel C5 v0.1.1 | CORE | oui |
| 5 | **GO Cloud P2-a** : `GO_P2A_<référence>`, `mode: 'reel'`, plafond ≤ 3 USD ; lancement manuel depuis l'éditeur n8n | Kris | oui |
| 6 | Dépôt des résultats ; le registre inscrit le coût réel | CORE | — |

Il n'existe aucune voie plus courte sans modifier un gel. Réutiliser l'appelant E1 déjà autorisé modifierait un autre artefact figé : écarté.

### 4.3 Demande ciblée à SECURITY (texte prêt à transmettre)

> **Objet** : verdict demandé sur P2-a (appelant de banc `CoJJjOVxD2ls1WUz`), soumission v5 §C, 28/11.
> **Pièces** :
> - `01_CORE/…/E2_2/P2A_28-11/DOSSIER_APPELANT_P2A_v0_1.md` ;
> - `appelant_p2a_sdk.js` (`706b2572…`) ;
> - `EMPREINTES_CODE_PAR_NOEUD.txt` ;
> - `SIMULATION_HORS_LIGNE_P2A.txt` ;
> - manifeste `SHA256_E2-2_PREPARATIONS_28-11_v9.txt` (`ad308497…`).
>
> **Points à statuer** :
> 1. Absence d'écriture mémorielle : pas d'identité, pas de `memoire_e1`, delta jamais appliqué ; écritures limitées à deux data tables n8n techniques.
> 2. Garde budgétaire : la prévention du dépassement repose sur la garde du conducteur, vérifiée par lecture, non par exécution. L'appelant n'arrête qu'après le tour.
> 3. Les 9 motifs d'arrêt, dont un arrêt dès la première erreur à coût inconnu.
> 4. Acceptabilité de la modification du seul `settings.callerIds` du conducteur gelé, avec ré-export et nouvelle empreinte.
> 5. Absence de texte dans les rapports.
> 6. Données : corpus synthétique gelé, sans données réelles.
>
> **Hors périmètre** : P2-b sur plusieurs tours, conservation des textes, toute version C du conducteur.

### 4.4 Ce que P2-a éclairera [F]

- **Coût réel** du conducteur actuel par tour.
- **Jetons**, y compris le cache : écriture au premier tour, lectures ensuite sous le TTL de 30 min. Le premier tour sera isolé dans le rapport à partir des lignes par tour.
- **Latence** p50 et p95 : totale, rédaction et C5.
- **Nombre d'appels** : compléments et reprises.
- **Appels indirects.**

**Limites** :
- P2-a ne mesure **pas** la qualité, le contexte chaud, l'aiguillage, ni Calendrier et Règles, qui sont absents en recette.
- C'est la base de calcul du surcoût de C, de A-1 à A-5 et de D.

---

## 5. Décisions qui demandent réellement le fondateur

| Id | Décision | Pourquoi elle relève du fondateur |
|---|---|---|
| F-1 | GO de modification du réglage `callerIds` du conducteur gelé, puis GO Cloud P2-a (≤ 3 USD) | modification d'un gel ; dépense |
| F-2 | GO de développement d'une **version candidate distincte du conducteur** en recette, inactive : signal `qualification` facultatif (A-1), lecture d'index avant sélection (§2.4), bloc `propositions_memoire` avec ancrages (§1.1) et garde de retrait (§1.2) | nouveau composant ; le gel actuel n'est pas touché |
| F-3 | Commande à JEV d'un corpus indépendant **R4** sur plusieurs tours, et d'un banc d'aiguillage, avec leurs attendus | mobilise une autre session ; indépendance de la mesure |
| F-4 | Ordre de priorité de l'intégration des compétences et mission confiée à SKILLS, aujourd'hui en mode support | reprise d'un chantier fermé progressivement |
| F-5 | Mode d'intégration du conseil de jeu complet dans le conducteur commun (compétence de décision et de contenu, ou moteur de rédaction distinct) | arbitrage produit sur la voix de NILS |
| F-6 | Ouverture d'EOS hors liste fermée : embeddings payants, tarif, budget | dépense et qualité golfique |
| F-7 | Conservation des **textes synthétiques** de réponse pour l'évaluation de la qualité, dans une table privée | change la règle actuelle (aucun texte conservé) |

Les autres points sont tranchés par les sessions responsables : SECURITY pour D-6 hors conducteur, les verdicts et l'isolement ; MEMORY pour P9 ; JEV pour ses contrats.
