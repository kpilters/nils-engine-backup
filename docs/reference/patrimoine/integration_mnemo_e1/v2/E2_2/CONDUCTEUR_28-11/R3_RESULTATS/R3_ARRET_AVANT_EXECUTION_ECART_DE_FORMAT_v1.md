# R3 — Arrêt avant exécution : écart de format entre les entrées JEV et le harnais (28/11, CORE)

GO de Kris du 28/11 à 09:55, §4 : « En cas d'incompatibilité : arrêter avant exécution, documenter précisément l'écart de format, ne modifier ni le corpus, ni le module, ni le harnais ; proposer si nécessaire un adaptateur purement structurel, sans interprétation sémantique, soumis à validation préalable. »

**Le rejeu R3 n'a pas été exécuté.** Aucune sortie n'a été produite sur les entrées JEV. Aucun attendu JEV n'a été consulté. Seuls deux fichiers ont été récupérés : les entrées et le manifeste. Dans le dossier JEV, la grille de notation, la note méthodologique, le rapport de vérification et la note d'isolement n'ont pas été ouverts.

## 1. Empreintes vérifiées (toutes conformes)

| Artefact | SHA-256 attendu (GO) | Calculé |
|---|---|---|
| `R3_JEV_100_CAS_ENTREES_v1.json` (131 919 octets) | `0bdb60c0…efb0f1` | identique, taille identique |
| `R3_MANIFESTE_SHA256_v1.txt` | `cc7eef8d…7e9` | identique ; la ligne des entrées du manifeste est identique |
| Module C5 v0.1.1 | `6f8b301c…4057` | identique |
| Harnais R3 v0.1 | `880956f0…9a82` | identique |
| Validation N2 v0.1 | `6789ff36…6445` | identique |

Le filtre anti-attendus du harnais ne se déclenche pas sur les entrées JEV : le fichier ne contient aucun champ `attendu*`, `expected*` ni `correction*`.

## 2. L'écart

Le harnais lit `cas[].identite`, `cas[].portees`, `cas[].etat_initial` et `cas[].tours[]` (format `FORMAT_ENTREE_R3.md`, `6c20d309…`). Aucune de ces clés n'existe dans les entrées JEV.

Exécuté tel quel, le harnais n'aurait pas échoué. Il aurait rendu **100 cas et 0 tour**, une sortie vide qui aurait pu passer pour un résultat. C'est la raison de l'arrêt.

**Structure JEV relevée** (100 cas, un message courant par cas, donc 100 tours) :

| Clé JEV | Forme | Occurrences |
|---|---|---|
| `identite_authentifiee_simulee` | `{authentifie, membre_id, pseudo, source}` | 100 |
| `fiche_active` | `{acces, fiche_id, titulaire}` ou `null` | 97, et 3 `null` |
| `autres_fiches` | liste `{acces, fiche_id, titulaire}` ; `acces` : `lecture_ecriture` 14, `lecture` 3, `aucun` 1 | 15 cas non vides |
| `portees_autorisees_lecture` / `_ecriture` | listes de chaînes `fiche:…` et `compte` | 100 |
| `etat_initial_session` | `{portee_du_tour, session_id, tour_courant}`, plus des champs supplémentaires dans 8 cas | 100 |
| `historique_conversationnel` | liste `{role: joueur\|nils, texte, tour}`, 1 à 5 entrées | 47 cas non vides |
| `questions_en_attente` | liste `{posee_au_tour, question_id, texte}`, au plus 1 | 16 cas |
| `engagements_existants` | liste `{cle, contenu, depuis, engagement_id, statut, portee?}` ; statuts : `actif` 46, `abandonne` 5, `reporte` 1, `termine` 1 | 53 engagements dans 44 cas |
| `restrictions_memorielles` | liste `{type, objet, depuis?, note?, portee?, tour?}` ; types : `oubli_cible` 3, `ne_pas_retenir` 1 | 4 cas |
| `message_courant` | chaîne | 100 |
| `famille`, `profil_joueur` | métadonnées du banc | 100 |

## 3. Correspondance proposée : ce qui est structurel, et ce qui ne l'est pas

**S, purement structurel (renommage ou extraction, sans choix) :**
- `membre_id` → `identite.membre`.
- `fiche_active.fiche_id` → `identite.fiche_active` (`null` reste `null`, 3 cas).
- `autres_fiches` → `fiches_accessibles` / `fiches_non_accessibles` selon `acces`. Ces champs ne sont lus ni par N2 ni par le module.
- `portees_autorisees_*` → `portees.lecture` / `portees.ecriture`, à l'identique.
- `engagements_existants[].contenu` → `texte`. `cle` et `statut` sont recopiés tels quels, y compris `termine`, qui est hors du vocabulaire du module.
- `questions_en_attente[0].texte` → `tours[0].question_en_attente` (16 cas, jamais plus d'une question).
- `message_courant` → `tours[0].message`.

**D, exige une décision (le format JEV ne fournit pas l'information sous la forme attendue) :**

- **D1. Engagement sans `portee` : 46 engagements sur 53, dans 38 cas.**
  - Option `portee_du_tour` : on reprend la portée déclarée du tour par le cas lui-même (`etat_initial_session.portee_du_tour`), qui vaut la fiche active dans 97 cas sur 97.
  - Option `absente` : N2 les juge hors lecture, donc **invisibles au module**. 38 cas perdraient leur état initial, et des abstentions `cible_non_resolue` seraient fabriquées par l'adaptateur.
- **D2. Restrictions : 4 cas.** Les types JEV (`oubli_cible`, `ne_pas_retenir`) ne font pas partie du vocabulaire du harnais (`oubli_session`, `ne_pas_mentionner`, `oublie_durablement`). Leur `objet` est un texte qui n'est égal à aucune `cle` d'engagement (0 sur 4).
  - Option `recopie_sans_lien` : on recopie `cle = objet` et `nature = type`. Effet réel : aucun, car N2 ne masque que par `cle` égale, et le module ne reçoit jamais les restrictions.
  - Option `ignorer`.
  - Les relier à un engagement demanderait une interprétation : c'est exclu.
- **D4. `etat_initial_session.propositions_en_attente_validation` : 1 cas.** C'est une proposition en attente de *validation*. Ce n'est pas forcément l'équivalent de `proposition_en_attente` du harnais, qui désigne une proposition de NILS en attente du *oui* du joueur.
  - Option `proposition_en_attente` : on reporte le `contenu`.
  - Option `ignorer`.

**P, information du corpus que le prototype gelé ne peut pas consommer**, quel que soit l'adaptateur. À déclarer, pas à corriger :
- `historique_conversationnel` (47 cas) : le harnais n'a qu'un champ `nils_precedent`. L'adaptateur y met la dernière réplique de NILS, mais `contexteLisible` (N2) ne la transmet pas au module. Tout l'historique est donc ignoré par C5 v0.1.1. Dans 30 de ces cas, la dernière entrée de l'historique est une réplique du joueur.
- Champs supplémentaires de session (8 cas : changement de fiche, reprise de conversation, dernière activité, remarque), `portee_du_tour` (utilisée seulement si D1 = `portee_du_tour`), `depuis`, `engagement_id`, `ordre_affichage`, `profil_joueur`, `famille`.
- Restrictions : voir D2. Elles n'ont aucun effet sur le module dans le harnais gelé.

C'est une limite mesurable du prototype, pas un défaut d'adaptation. Les résultats R3 l'incluront mécaniquement.

## 4. Adaptateur proposé (non validé, non appliqué)

`adaptateur_r3_jev_vers_harnais_v0_1_PROPOSE.js` :
- recopie champ à champ, sans analyser aucun texte libre ;
- prend les décisions D1, D2 et D4 en paramètres explicites (`decisions.json`) ; **sans décision, il refuse de produire** (code 4) ;
- écrit un nouveau fichier qui porte l'empreinte de la source et un journal des comptes : portées ajoutées, restrictions recopiées, historiques non consommés.

Testé **uniquement sur un cas synthétique** (`banc: SYNTHETIQUE`) : refus sans décision vérifié, puis conversion et passage dans le harnais gelé sans erreur. Il n'a pas été exécuté sur les entrées JEV.

## 5. Second écart : la reproductibilité de l'empreinte des sorties

Le harnais gelé écrit `execute_le` (horodatage) et `duree_us` (temps mesuré) dans le fichier de sortie. Deux exécutions identiques donnent donc deux SHA-256 bruts différents : vérifié sur le cas synthétique (`7b124128…` contre `c6568f8b…`).

Sans modifier le harnais, je propose `empreinte_canonique_sorties_r3.js`, en lecture seule. Il retire ces deux seuls champs avant de calculer l'empreinte. Les deux exécutions donnent alors la même empreinte canonique (`40c02b71…eb49`). SECURITY pourra comparer à la fois l'empreinte brute déposée et l'empreinte canonique.

## 6. Décisions demandées à Kris (après avis de SECURITY si souhaité)

1. Valider ou refuser l'adaptateur structurel v0.1.
2. Trancher D1, D2 et D4. Pour D1, l'option `absente` rendrait l'état initial invisible dans 38 cas : le résultat mesurerait l'adaptateur plutôt que le prototype.
3. Valider l'empreinte canonique comme référence de reproductibilité.
4. Sinon : JEV fournit une version v1.1 des entrées au format `FORMAT_ENTREE_R3.md`. Le corpus v1 reste inchangé.

Dès la validation : exécution unique du rejeu sur les 100 cas, dépôt des sorties brutes, de l'empreinte brute, de l'empreinte canonique, du fichier adapté et de son empreinte, du journal, des durées et de la commande de reproduction, puis transmission à SECURITY. Pas de notation par CORE.

## 7. Limites expérimentales (rappel)

- Le harnais reçoit les états conversationnels fournis par le corpus. Il ne démontre pas l'évolution autonome de ces états entre les tours, et ici il n'y a qu'un tour par cas.
- R3 évalue principalement la compréhension contextuelle et les propositions mémorielles du module. Il ne mesure ni la qualité rédactionnelle ni le naturel du dialogue.
- C5 v0.1.1 n'utilise pas l'historique conversationnel (voir §3, P).

Environnement : Node v22.23.5, Python 3, sans dépendance externe pour l'adaptateur, le harnais ou l'empreinte canonique.
