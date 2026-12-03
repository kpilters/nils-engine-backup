# Demande ciblée au responsable historique de JEV : FLASH et FOCUS `ff-v0-2026-11-26`

- **De** : NILS FACTORY (rédaction ATHÉNA). **Transmise par** : Kris. **Date** : 03/12/2026, v2 (après lecture du décodeur ; P-1 et P-2 retirées, numéros conservés).
- **Objet** : obtenir ce qui manque ou reste ambigu pour appeler FLASH et FOCUS tels quels, en recette, sur données synthétiques, afin d'éprouver la combinaison ENGINE, JEV et graphe EOS avant le gel d'une version.
- **Rien n'est demandé en développement** : ni nouveau champ, ni nouveau prompt, ni nouveau contrat. Cette demande ne suppose aucun accord ; l'absence de réponse ne vaudra pas accord.
- **Merci de ne pas joindre** de cas, d'attendus, de résultats, de secret ni de donnée de joueur.

## 1. Ce que nous avons lu

Les quatre contrats `contrat_flash.json`, `contrat_focus_intention.json`, `contrat_focus_information.json`, `contrat_focus_conversation.json` (dossier `04_JEV\JEV_etape1_ff_v0`, révision `ff-v0-2026-11-26`, modèle `jev-1.14.0`) et le décodeur `qualif_flash_focus.mjs` (lu, non exécuté). Aucun autre code, aucun cas ni résultat de ce dossier n'a été lu.

Nous tenons donc pour établis, sans question : le décodeur de référence et ses fonctions (dont `valeurSure`), son absence de dépendance, la réponse qu'il attend (`answers`, `choice` avec `probabilities`, `noul`), les seuils, le « non net », les gardes et la forme de sa sortie.

Cadre déjà posé et que nous reprenons : la lecture est facultative et n'autorise rien ; FLASH à chaque tour, un FOCUS au plus ; « non net » vaut signal absent ; jamais de cible, de valeur ni d'écriture par JEV ; le programme arbitre.

## 2. Passation indispensable

| N° | Question |
|---|---|
| P-3 | **Format de requête** (ni les contrats ni le décodeur ne le donnent) : forme complète d'un appel et pièce de référence qui le construit ; structure de `echanges_precedents` ; valeurs admises de `en_cours`, `derniere_reponse_type`, `options_en_attente` ; que passer quand une entrée manque (« aucune », vide, omise) ; FLASH et FOCUS sont-ils deux appels distincts ? |
| P-4 | La révision `ff-v0-2026-11-26` (contrats et décodeur) est-elle la dernière à épingler ? Empreintes SHA-256 des quatre contrats et du décodeur. |
| P-5 | **Exécution** : point d'appel, accès nécessaire (sans transmettre de secret), disponibilité de `jev-1.14.0`, cause et remède de l'incident de modèle inconnu du 26/11, délai conseillé, solde, conservation des messages chez le fournisseur. |
| P-6 | Le décodeur sort une lecture par appel, sans `model` ni `revision`, et ne produit jamais le statut `absent` cité en en-tête. Existe-t-il un composant qui assemble `{statut, flash, focus, model, revision}` et contrôle le modèle effectif ? |

## 3. Ambiguïtés à lever

| N° | Constat dans les contrats | Question |
|---|---|---|
| A-1 | Aucun champ ne sépare nettement une **difficulté décrite sans demande**, une **demande d'explication** et une **demande d'exercice** : `porte = corriger` réunit les deux premières au moins ; `porte = plan` couvre « quoi travailler, comment s'entraîner ». | Où une demande explicite d'exercice est-elle censée tomber ? Une capacité **déjà existante** de JEV fait-elle cette distinction ? Est-elle fiable ? |
| A-2 | `repond_a = oui_non` ne dit pas si c'est oui ou non. | Le sens se lit-il par `decision` ? |
| A-3 | `fil` classe en `suite` une relance qui ne change que de secteur ; `repond_a` a la valeur `autre_sujet` pour « un autre secteur ». | En cas de désaccord après une question de NILS, quel champ fait foi ? |
| A-4 | `decision` existe à l'identique dans FLASH et FOCUS Intention ; `report`, `refus_portee`, `fil = cloture`, `intention = refus_cloture` se recoupent. | Quelle priorité entre ces signaux ? |
| A-5 | Aucun champ ne dit qu'un fait **contredit une hypothèse de NILS** sans désaccord exprimé ; `correction = desaccord` vise le désaccord et l'essai sans résultat. | Un tel fait est-il attendu en `desaccord` ou en `declaration` ? |
| A-6 | Ni l'offre d'exercice en attente ni la piste en cours ne figurent dans les entrées. | `question_en_attente` et `echanges_precedents` suffisent-ils ? |
| A-7 | Le choix du FOCUS n'est pas dans les contrats. | Avez-vous une règle écrite ? Que pensez-vous de la règle du §4 ? |

## 4. Propositions soumises à votre avis (non arrêtées)

**Choix du FOCUS** : une piste en cours donne Information ; sinon Intention, offre ou question en attente comprises ; Conversation n'est pas appelé dans cette première mesure.

**Correspondance vers les intentions du graphe** (`raconter`, `comprendre`, `sentrainer`, `chiffres`, `autre`), première ligne vraie, champ non net ignoré :

| N° | Signaux | Intention |
|---|---|---|
| 1 | refus, report ou clôture (`decision` dans `refus`, `plus_tard` ; `report` ; `refus_portee` sur la proposition ou le sujet ; `intention = refus_cloture` ; `fil = cloture`), sans nouvelle demande | `autre` |
| 2 | offre d'exercice en attente et `decision` dans `accepte`, `travailler` | `sentrainer` |
| 3 | réponse à une question (`repond_a`, à défaut `fil = reponse`) | intention déjà en cours ; sinon `comprendre` |
| 4 | `parcours = chiffres`, `porte` dans `analyser`, `lire_carte`, `intention = demande_chiffres` | `chiffres` |
| 5 | `theme` dans `merite`, `regles`, `navigation`, `hors_golf` ; `parcours` dans `calendrier`, `regles` | `autre` |
| 6 | `porte` dans `raconter_trou`, `partager`, `decharger`, `debrief` ; à défaut de `porte`, `intention = raconte` ou `parcours` de récit | `raconter` |
| 7 | `porte = plan` et `demande_directe` | `sentrainer` |
| 8 | `porte = corriger` ou `parcours = conseil_jeu` | `comprendre` |
| 9 | sinon | `autre` |

Après un refus suivi d'une nouvelle demande, la demande est traitée, sans exercice au même tour.

**Signal de révision d'une piste** : `correction` dans `desaccord`, `de_nils_sujet`, `de_lui_meme` ; ou `invalidation = sans_remplacement` ; ou `decision = refus`.

## 5. Questions de fond

| N° | Question |
|---|---|
| F-1 | Tenez-vous le rôle JEV pour un avis sur cette intégration ? |
| F-2 | Quelles faiblesses connues faut-il déclarer avant mesure (champs peu fiables, fil sur réponses courtes, contexte long) ? |
| F-3 | Existe-t-il une passation, une décision ou une réserve plus récente que le 27/11 sur FLASH et FOCUS, ou sur leur rapport avec q1.6 en production et la règle d'intention du graphe (`kg_intention`, écrite sur une lecture de forme antérieure) ? |
| F-4 | Quelles capacités de JEV existent déjà et ne doivent pas être refaites par NILS FACTORY ? |
| F-5 | Avez-vous une objection à la correspondance et à la règle du §4 ? Lesquelles de leurs lignes trahissent le sens de vos champs ? |

**Priorité si le temps manque** : P-3, P-5, P-4, puis A-1.
