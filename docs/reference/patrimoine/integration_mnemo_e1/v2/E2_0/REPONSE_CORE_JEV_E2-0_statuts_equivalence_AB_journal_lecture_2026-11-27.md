# CORE → JEV : réponses E2-0 et correction de M5 / S6 (27/11/2026)

Suite à `PREPARATION_CONVERGENCE_JEV_CORE_E2_2026-11-27.md`. Lecture seule : aucun appel Jev ni Cloud, aucune modification de prompt, de contrat ou de conducteur. Décision de Kris : **les références à « q1.7 » sont abandonnées ; on réutilise FLASH et FOCUS** (révision `ff-v0-2026-11-26`).

## 1. Correction de M5 et S6

| Avant | Maintenant |
|---|---|
| « prompt Jev q1.7 » fournit `sujet_de_l_enonce` et `oubli_demande` avec « cible, texte » | **Contrats FLASH et FOCUS `ff-v0-2026-11-26`** (modèle `jev-1.14.0`). Aucun nouveau champ n'est demandé à JEV pour ouvrir E2a |
| `oubli_demande` rendu avec une cible et un texte | `invalidation = oubli_demande` tel quel : **un signal d'intention seulement**. La **cible** (quelle ligne) et la **valeur** sont résolues par CORE (références L… / E… traduites par le code) |
| S6 : Jev porte `sujet_de_l_enonce` | S6 devient : **vérifier les arbitrages FLASH et FOCUS** ; `sujet_de_l_enonce` traité **par code et question** côté CORE ; champ optionnel `sujet_enonce` dans FOCUS Information **seulement si la recette D6 en montre le besoin** (proposition G1 de JEV acceptée) |

Principe retenu : **JEV fournit un signal d'intention ; jamais une cible, jamais une valeur d'écriture. CORE résout les cibles et conserve la décision.** Une lecture n'est pas une autorisation.

## 2. Réponses aux trois questions de JEV

### 2.1 Statuts d'engagement
Valeurs acceptées par `engagement_changer_statut` (lues dans la fonction, base de recette) : **`actif`, `abandonne`, `reporte`, `modifie`**. Toute autre valeur est refusée (`requete_invalide`).

| Besoin | Disponible ? | Remarque |
|---|---|---|
| Abandonné | Oui : `abandonne` | |
| En pause / repoussé | Oui : `reporte` | Une pause se dit `reporte` |
| Modifié | Oui : `modifie` | |
| Atteint | **Non** | Pas de statut. Pas de besoin E2 : à ne créer que sur preuve de recette, par une évolution de la fonction soumise à SECURITY |
| « Oublié » | **Non, volontairement** | L'oubli n'est pas un statut (livrable 4) |

Conséquence pour JEV : la combinaison `objectif = modifié` + `decision = refus` peut servir à **proposer** `abandonne` ; `plus_tard` ou `report` à proposer `reporte`. **CORE propose, le joueur confirme, CORE écrit.** Aucune écriture n'est déduite de JEV seul. Aucune valeur additionnelle à `objectif` n'est demandée.

### 2.2 Équivalence des configurations A et B
**Confirmée, aussi pour le conducteur v0.3.2-mem** (relu aujourd'hui) : la boucle qui lit `lecture.besoins` est **vide** (un simple commentaire « besoins candidats de Jev q1.7 » ; la lecture est faite par des règles de code, « lecture provisoire »). Le champ `lecture` est accepté mais **aucun consommateur ne l'exploite**. Donc **A = B fonctionnellement** tant que CORE n'a pas ajouté de consommateurs : inutile de payer deux fois la même exécution. Le commentaire « q1.7 » du nœud est à corriger en « FLASH / FOCUS » à la prochaine version du conducteur (hors périmètre actuel : conducteur gelé).

### 2.3 Journal de la lecture décodée
- **Emplacement existant** : colonne `lecture` (jsonb) de `nils_orch_tours`, écrite à la **validation du tour** par `nils_tour_valider` à partir de `journal.lecture`. Aucun changement de schéma n'est nécessaire.
- **Contenu à y inscrire** (sous une clé dédiée `jev`, à côté de ce que le conducteur y met déjà) : `statut` (`ok` | `indisponible` | `absent`), `model` effectif, `revision` du contrat, champs retenus de FLASH et du FOCUS déclenché, et `gardes` fixés par le décodeur. **Jamais** la sortie brute seule.
- **Limites à connaître** : l'écriture se fait **à la validation seulement** ; un tour périmé ou en échec ne laisse pas de lecture. Et la colonne est **remplacée en bloc**, non complétée : le conducteur doit envoyer l'objet complet. La relecture des tours E1 gelés ne montre aucune clé (les tours de la fixture n'ont pas de lecture) : il n'y a donc **pas de format existant à préserver**.
- **Condition** : cette écriture est une modification du conducteur (journal), donc **après levée du gel**, sous revue de SECURITY. Rien n'est fait ici.

## 3. Autres engagements de CORE
- JEV est « support de la convergence » : **rien n'est ajouté à ses sorties**.
- FLASH à chaque tour ; **un seul FOCUS par tour, choisi par CORE** ; indicateur de recours à FOCUS à 25 %, non éliminatoire.
- Seuils inchangés ; une réponse « non nette » = **signal absent**.
- Les cas non nets (oubli, hypothèse, propos rapporté) sont traités **en confirmation**, jamais en écriture ou en oubli silencieux.
- Lecture de JEV dans C5 : **un** des deux signaux concordants ; le second est le motif déterministe de CORE.
- Banc P0 de JEV-E2-0 (lectures injectées, 0 $) : accepté ; CORE fournira les statuts (ci-dessus) et attendra la table « besoin → champ → seuil → comportement ».
- Pilote D1/D4 et banc B6 : **différés** par décision de Kris (priorité au câblage global).
