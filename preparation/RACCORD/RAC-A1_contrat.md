# RAC-A1 : contrat court de raccordement (Calendrier, analyse du jeu, Mérite)

v1, 04/12/2026, ATHÉNA, mandat ZEUS (ATLAS-E04 `PLAN.md` §3, D-392). **Statut : proposé.** Aucun code, aucune exécution, aucun contrat gelé modifié, aucun GO. Marques : [V] lu au dépôt ce jour ; [D] déclaré par une pièce ; [H] hypothèse ; [I] inconnu. Un [V] ne dit rien de l'état en ligne. RAC-D1 et RAC-S1, parallèles, ne sont pas lus : un constat contraire de leur part rouvre le point touché.

## 1. Invariants

D-376 ; version S1 inchangée (D-338) ; CC-1/CC-2 v1 ; registre §8 (aucun code neuf) ; nœuds gelés identiques à l'octet ; une compétence n'écrit rien ; recette, comptes et données synthétiques (D-049 A6, D-148) ; au plus 3 capacités en sélection initiale et 1 complément [V] ; **aucun appel de modèle ajouté dans le conducteur**.

## 2. Capacités et codes

| Code §8 | Capacités | Choix par le conducteur | Raccordement v1 |
|---|---|---|---|
| `calendrier` | `calendrier.prochaines_epreuves`, `.rechercher` | existant, code gelé [V] | oui, plus la relance (§5) |
| `calendrier` | `.epreuve`, `departs_rechercher` | non constaté / absent | hors périmètre |
| `data` | `data.analyse_carte` (contrat M2), `data.dossier`, `.ou_je_perds`, `.repartition_scores` | existant [V] | aucun changement de code ; objets de cartes absents en recette [D] |
| `debrief` | lecture | existant | conservé, ne conditionne rien (K4-2 ouvert) |
| `merite` | `merite.interroger` (nom de l'enveloppe [D]) | **absent** [V] : le mot est détecté, aucun appel | ajout limité à la situation du joueur (§7) |
| `merite` | `merite.fiche_detaillee` | absent | hors périmètre v1 (service VPS, restreint au banc [D]) |

Domaines et intentions : ceux du code (`calendrier`, `merite` : intention `information`) [V]. **Écart pour ZEUS (A-1)** : le §8 écrit « Mérite, `merite.fiche_detaillee` » sans identifiant pour la première capacité. Ce contrat reprend `merite.interroger` sans créer de code ; une note d'interprétation ou un avenant est à décider avant toute notation AIG de cette capacité.

## 3. Entrées (CC-1) et identité

- Requête du conducteur vers « Appels » [V] : `session_id`, `sujet_id`, `identite`, `chaine`, `simulation`, budget, `historique_calendrier` (6 derniers échanges `{quand, question, reponse}`), `appels[]`.
- `parametres` du Calendrier : `{ message }` (600 caractères au plus sur le complément) [V]. Aucun identifiant de membre, de joueur ou de club n'y est admis.
- `session_id` est déjà un champ CC-1 v1 [V]. `historique_calendrier` n'y figure pas [V] : RAC-L1 établit où l'enveloppe le lit. S'il faut un champ hors `parametres`, une nouvelle version de CC-1/CC-2 est requise (A-6) ; elle n'est pas écrite ici.

**Identité du Calendrier** (exigence ; lieu à confirmer par RAC-S1) :
1. L'enveloppe revérifie le couple compte et fiche en base (`_nils_fiche_active_compte`, règle CC-1) **avant** d'appeler `nils_calendrier`.
2. L'identité de membre passée à la fonction vient de cette seule vérification, jamais du message, de l'historique, de `parametres` ni de la sortie d'un modèle.
3. Échec, divergence ou champ d'identité dans `parametres` : refus, aucune lecture, aucun appel de modèle.
4. Le contrôle après lecture (`resultat.filtres.membre`, T7 [D]) reste, en second.
5. Correspondance entre la clé de membre de `nils_calendrier` et l'identité scellée : [I], à établir (RAC-L1). Non établie : arrêt de RAC-D3.

## 4. Sorties : retour CC-2 attendu

| Champ | Exigence (Calendrier) |
|---|---|
| `statut` | `ok`, `partiel`, `vide`, `indisponible`, ou erreur et refus de l'enveloppe |
| `texte_valide` | `{ texte, choix[] }` par gabarit déterministe ; obligatoire pour `ok` et `vide` |
| `resultat` | `total` (nombre) [V lu par le conducteur] ; `filtres.membre` [D] ; aucune compétition hors lecture |
| `sources[]` | `type`, `nom`, `base`, `lu_le`, `lecture_seule: true`, et **`restitution_autorisee` booléen explicite sur chaque source** |
| `fiabilite`, `couverture`, `limites`, `conclusions_*` | CC-2 v1 |
| `trace` | modèle réellement appelé, jetons, durée ; aucun secret ni identité en clair |
| `fixture` | `true` en banc ; mélange avec du réel refusé |

**`restitution_autorisee`** : pour une capacité non `eos.*`, le contrôle anti-recopie ne bloque que sur `false` ; absent vaut restituable [V `CONTRAT_RECOPIE` §2.1]. Ce silence n'est pas admis ici (§5 du même contrat). Fixtures synthétiques : `true`, plus une contre-épreuve à `false` (attendu : jamais de suite de 8 mots d'un contenu comparé servie). Donnée réelle ou d'origine tierce : la valeur est une décision de droits (A-8), non un réglage.

**Conduite du conducteur** [V code] : `ok` ou `vide` avec `texte_valide`, demande simple et seule : voie directe, sans modèle. Autres cas : rédaction, texte validé intégré. `vide` ou `indisponible` : la règle `calendrier.absence_publiee` interdit d'affirmer qu'aucune compétition n'existe.

**Mérite** : mêmes champs ; `texte_valide.texte` porte tout chiffre ou rang citable (LEG-0015) ; aucun nom ni rang d'un tiers. La forme réelle de `resultat` est [I] (RAC-L1, RAC-M1) ; les fixtures de RAC-D2 sont marquées « provisoires ».

**`data.analyse_carte`** : `CONTRAT_DATA_ANALYSE_CARTE_M2_v1`, sans changement.

## 5. Relance sans mot-clé (LEG-0005)

[V] La sélection gelée n'ajoute le Calendrier que si le message porte un mot de la liste. L'historique est transmis, mais « et dans le 92 ? » ne déclenche aucun appel de code ; un complément demandé par le modèle reste possible, non garanti [I]. **À porter si RAC-D1 le confirme.**

Règle, hors nœud gelé (nœud v0.4 « Comprendre et sélectionner », après la base) :
- toutes les conditions : interrupteur actif ; aucun appel choisi par la base ; aucun refus du joueur ce tour ni visant le Calendrier ; sujet courant de session de thème `calendrier` ; message elliptique de formes fermées (département, lieu, période, « et … ») de 12 mots au plus [H] ;
- effet : un seul appel `calendrier.rechercher`, `{ message }` ; registre, `demande_simple` et opérations de sujet recalculés comme la base le fait pour un Calendrier seul ; le sujet courant est gardé ;
- négatifs obligatoires : sans tour Calendrier antérieur ; après un autre sujet ; demande complète d'un autre domaine ; remerciement, clôture, refus, émotion.

## 6. Interrupteurs et repli

| Compétence | Interrupteur au conducteur | Interrupteur dans « Appels » | Éteint |
|---|---|---|---|
| Calendrier (choix existant) | aucun (le retirer toucherait la sélection gelée) | cible nulle ou renseignée | `indisponible` |
| Relance du Calendrier | constante `relance_calendrier` | (cible ci-dessus) | sortie identique à la base |
| Mérite | constante `merite_soi` | cible nulle ou renseignée | sortie identique à la base |
| Analyse de carte | aucun (choix existant) | cible `data` existante, non lue [D] | `indisponible` si la source manque |

- Forme retenue (A-5) : constantes de code à liste fermée `desactive` | `actif`, **livrées `desactive`**, sur le précédent `DEBRIEF_APPEL` [V]. Un changement = nouvelle empreinte et avis SECURITY. La liste des drapeaux (16, fermée) n'est pas modifiée. Même active, la règle n'agit que sur un appel portant l'extension v04 v2 sans erreur (V-0 gardé).
- Constante absente, inconnue ou exception du module : entrée rendue inchangée.
- Repli, tous cas (cible absente, workflow non publié, panne, refus, vide, expiration) : le tour répond, dit l'indisponibilité ou le vide, n'invente ni compétition, ni date, ni chiffre, ni rang ; aucun second essai ; aucune autre compétence dégradée.

## 7. Mérite : choix et interprétation sans nœud gelé (LEG-0014)

Premier périmètre : **la situation du joueur lui-même** [H, RAC-S1 et K4-2].

| Voie | Contenu | Avis |
|---|---|---|
| M-1. Déterministe étroite | formes fermées à la première personne (« où j'en suis au Mérite », « mon classement au Mérite ») ; appel `{ sujet: 'soi', nature: 'situation' }` | **retenue** |
| M-2. Le modèle remplit la fiche par le complément | le schéma du complément ne contient pas le Mérite [V] | écartée en v1 : changement de schéma et de consigne à instruire |
| M-3. Second appel d'interprétation (portage de Haiku) | appel de modèle ajouté | écartée : condition d'arrêt de RAC-D2 |

- Choix : interrupteur actif ; identité scellée avec `est_moi` vrai ; forme reconnue ; ni refus ni plafond d'appels atteint. Tout le reste ne produit **aucun appel** (échec fermé) : opinion (§8 : « Le Mérite, c'est injuste » : aucune compétence), nom ou désignation d'un tiers, classement général, comparaison, suite elliptique.
- Aucun nom n'entre dans `parametres` : une reconnaissance à tort ne peut demander que les données du joueur ; l'enveloppe doit le garantir.
- Restitution : le nœud v0.4 « Préparer la rédaction » ajoute le `texte_valide` du Mérite au contexte, « à reprendre sans le changer ». Pas de voie directe (nœud gelé).
- La traduction de `{ sujet, nature }` en `fiche` de l'enveloppe est **non établie** : schéma [I], Q-C1 sans réponse. Elle se fait dans la copie de recette (RAC-M1), après RAC-L1. `merite.interroger` reste bloqué par SECURITY au 28/11 (écriture en production, recherche par nom) [D].
- À prouver : les contrôles gelés « Valider » et « Contrôle du conducteur » acceptent un chiffre repris du `texte_valide` et bloquent un chiffre absent. S'ils ne le font pas : arrêt, retour à ZEUS avec les options (a) restitution mot pour mot par le nœud v0.4 de validation, (b) Mérite hors Alpha, (c) avenant à un nœud gelé (Kris).
- Portée honnête : LEG-0014 (P0) n'est porté **qu'en partie**.

## 8. Base de code

- Base : candidat `V04_2R_RC` de `main` (anti-recopie, fichier d'emplacement `477a9fae…`) [V]. Dossier neuf proposé `engine\conducteur\V04_2R_RAC\`, branche ou arbre désigné par ZEUS.
- Interdits d'écriture : `V04_2R\`, `V04_2R_RC\`, la version S1 (`V04_2R_S1`, branche `eng/v2-releve` [D `HYB-S1_contrat`]), l'export gelé, `CODES_ADMIS_E15.txt`.
- Nœuds modifiables : « Comprendre et sélectionner », « Préparer la rédaction » et, si nécessaire, « v0.4 Validation et restitution » (nœuds v0.4 [V `assembler_candidat.js`]).
- Convergence avec S1 et GraphRAG : avant RAC-I1, jamais avant la clôture de S1.
- Suites héritées publiées telles qu'elles sortent (recopie 35/36 sur `main` ; non-régression `rc` à 5 divergences attendues [V LISEZMOI]).

## 9. Future version de « Appels »

**Même workflow `QsgMYbHg…` en version suivante ; jamais un second « Appels ».** Source absente du dépôt ; structure connue par `SEC-APPELS_constat` [D]. Contenu limité à :

1. cible Calendrier dans la table `WF` et `RECETTE_IDS` de « Préparer les appels » (aujourd'hui nulle) ;
2. transmission à l'enveloppe de `session_id`, de l'identité scellée et de `historique_calendrier` ;
3. modèle déclaré et garde budgétaire de l'appel indirect (`tarifs_indirects`, contrat v0.4 §4) ; tarif absent : refus ;
4. contrôle `filtres.membre` et refus du mélange `fixture` / réel conservés ;
5. `recherche`, `regles`, `merite` : cibles nulles ; toutes les autres cibles, les appelants et les réglages inchangés ;
6. retour arrière : définition antérieure sauvegardée, état relu à l'empreinte d'avant.

**Aucun outil existant n'écrit les nœuds d'« Appels »** [V notices] : `appels_lire` lit ; `appels_ajouter_appelants` ne change que la liste et attend un appelant unique ; `appels_publier` vise trois enveloppes ; « Appels » est hors du périmètre de nom de `n8n_acces`. Il faudra un outil neuf (DEVOS, QUALYS, SECURITY, accord de Kris) ou une saisie par Kris à l'écran avec relecture (A-9). L'état d'« Appels » conditionne la levée de B-e (L-7) et S1 : **aucune écriture avant la clôture de S1**.

## 10. Avancer sans attendre la fin de la campagne : voies

Calendrier [E, `HYB-GO` D] : emplacement rendu le 10/12 au soir ; import S1 le 11/12 ; campagne ENGINE le 14/12, limite le 15/12 ; envois JEV jusqu'au 17/12.

| Voie | Touche | Risque pour la comparaison | Gestes manuels | Avis |
|---|---|---|---|---|
| **V0. Hors ligne** (D1, D2, D3, fichiers de la version d'« Appels » et de son outil) | dépôt seul | nul ; concurrence sur les agents | aucun | **à faire maintenant** |
| **V1. Calendrier seul en recette**, sans conducteur ni « Appels » (RAC-P1) | base de recette, copie d'enveloppe, banc à déclencheur manuel dont elle admet le seul identifiant | faible si hors fenêtres GraphRAG et S1, avec budget distinct et aucune dépense concurrente non séparable chez le fournisseur [I] ; un ajout en base entre sauvegarde et retour arrière de S1 est exclu | séance SQL de Kris ; Kris exécute le banc à l'écran (`n8n_acces` n'exécute rien) ; création et publication éventuelle par HÉPHAÏSTOS | **recommandée**, sous avis RAC-S1 et GO-RAC-R |
| **V2. Conversation dès la clôture de S1 ENGINE**, sans attendre JEV ni la notation | « Appels » (§9), emplacement | nul sur les sorties S1 figées, **si** ZEUS consigne qu'aucun tour S1 ne sera plus envoyé et que le retour arrière est relu ; les lectures JEV n'occupent pas l'emplacement [D]. Dépense chez le fournisseur à séparer des relevés de S1 | outil ou saisie de Kris pour « Appels » ; fenêtres ouvertes par Kris | **recommandée** ; au plus tôt vers le 15 ou 16/12 [H] |
| **V3. Emplacement de recette distinct**, avant S1, même « Appels » | création d'un workflow ; liste d'appelants **et** cibles d'« Appels » | élevé : état partagé modifié, L-7 rompue, `HYB-GO` B.6 exclut la modification d'« Appels » ; un tour S1 qui choisirait le Calendrier recevrait une autre réponse [I]. Le conducteur neuf tombe sous D-376 dès son admission | création (`n8n_acces creer`, voir A-10) ; liste et nœuds d'« Appels » sans outil ; avis SECURITY ; accord de Kris | **non recommandée ; bloquée tant que B-e tient** ; n'évite pas la ressource commune |
| **V4. Tour dans l'emplacement avant S1**, ou S1 déplacée | emplacement, « Appels » | très élevé : aucune marge entre le 10 et le 11/12 ; date du 15/12 et priorité GraphRAG touchées ; RAC-P1, I1 et I2 improbables à temps [H] | les mêmes, plus nouvel ordre de Kris | **non recommandée** |
| V5. Double d'« Appels », appel direct d'une enveloppe par un conducteur, appelant rejouant le conducteur | | contournement de D-376 | | **exclue** |

**Conclusion : aucune voie sûre pour une conversation avec une compétence historique avant la clôture de S1.** On peut avancer sans attendre par V0 puis V1 (jalon « la compétence répond »), et ne pas attendre la fin de la campagne JEV par V2. La frontière proposée est « S1 close », non « comparaison terminée ».

**En toutes voies après S1** : D-376 dure tant que B-e n'est pas levée. Et la levée ne couvrira que le chemin de l'emplacement chargé de `477a9fae…` [D `SEC-GR-S4` §8.2] : **un candidat de raccordement demande son propre avis écrit de SECURITY**, même après la levée (écart A-11 au `PLAN.md`, RAC-E1).

## 11. Acquis LEG

Couverture : les seuls LEG cités au dépôt pour ces compétences. Le registre complet (44 capacités, sur G:) n'a pas été lu [I]. Tout « abandonné » est **proposé** et reste ouvert (A-4).

| LEG | Acquis | Statut | Où |
|---|---|---|---|
| 0029 (P1) | Calendrier : lecture de la demande, recoupement, fonction, gabarit | **à porter** (copie de recette) | RAC-D3 |
| 0005 (P1) | relance courte | historique **porté** [V] ; choix **à porter** | §5, RAC-D2 |
| 0006 (P2) | aide à l'import de compétition de club | **abandonné** pour l'Alpha | A-4 |
| 0014 (P0) | interprétation du Mérite | **à porter** : situation propre ; le reste **non porté**, à rouvrir | §7 |
| 0015 (P0) | chiffres du Mérite issus de la base | porté par la fonction [D] ; **à prouver** au conducteur | RAC-D2, RAC-M1 |
| cand-B | attente de la fiche VPS puis relecture | **abandonné** en v1 (VPS coupé) | A-4 |
| cand-C | analyse par `chat-analyse` | reste sur le chat actuel ; **non porté** | K4-2 |
| 0010 (P1) | menu de secteurs (Edge) | **à porter**, non planifié ; décision de propriétaire manquante | A-4 |
| 0027 (P1) | diagnostic de partie | lecture **portée** [D] ; diagnostic écrivant **abandonné** pour l'Alpha | A-4 |
| 0028 (P1) | cause de trou enregistrée | **abandonné** pour l'Alpha (écriture) | A-4 |

Hors périmètre, non statués ici : Règles (0038 à 0043), recherche de joueurs (cand-A).

## 12. Mandat prêt : RAC-D2 (DEVOS puis QUALYS)

- **Prérequis** : ce contrat, RAC-D1, RAC-S1 ; arbitrage K4-2 ; base désignée par ZEUS (§8). Local, sans réseau, modèle, donnée réelle ni corpus.
- **Faire** : reproduire d'abord le candidat de base à l'empreinte ; module pur `raccord_v04.js` (§5 à §7) ; copies des seuls nœuds permis ; candidat neuf, inactif, sans appelant ; lignes E15 **proposées** ; tests et notice sous la base désignée.
- **Critères** : D2-1 interrupteurs éteints : sorties de code identiques à la base sur toutes les entrées héritées ; D2-2 nœuds gelés identiques à l'octet ; D2-3 relance : positifs (autre lieu, autre formule) et tous les négatifs du §5 ; si RAC-D1 montre la relance tenue, ne pas la développer ; D2-4 Mérite : formes admises, puis opinion, tiers, classement général, `est_moi` faux, refus : aucun appel ; D2-5 aucun nom dans `parametres` ; D2-6 `ok`, `vide`, `indisponible`, refus, panne, `identite:incoherente`, mélange de fixture : conduite du §6 ; D2-7 chiffre hors `texte_valide` jamais servi (rédaction scriptée) ; D2-8 `restitution_autorisee` vrai et faux ; D2-9 aucun appel de modèle ajouté ; D2-10 suites héritées publiées telles quelles ; mutations QUALYS qui font échouer un cas.
- **Arrêts** : nœud gelé à modifier ; second appel de modèle ; base non reproductible ; fixture impossible sans G: (publier « non établi ») ; refus d'outil.

## 13. Mandat prêt à émettre après RAC-L1 : RAC-D3 (DEVOS, puis QUALYS et SECURITY)

- **Prérequis** : ce contrat, RAC-S1, extrait RAC-L1 avec empreintes (GO-RAC-G) ; A-7 tranché. Local seul, sous `preparation\RACCORD\D3\`.
- **Faire** : enveloppe adaptée en fichier, inactive, nom au périmètre `NILS ENGINE — …`, deux adaptations seulement (fournisseur du modèle ; accès base de recette en lecture) [D] ; scripts d'objets de recette et de jeu synthétique avec retour arrière ; banc à déclencheur manuel (V1) ; fiche de séance SQL ; cas repris du banc T1 (22 [D]).
- **Critères** : D3-1 identité du §3, dont membre étranger, champ injecté dans `parametres`, session incohérente : refus sans lecture ; D3-2 CC-2 du §4 ; D3-3 aucune écriture par la compétence, rôle de lecture seule, droits listés ; D3-4 aucune référence de production, aucun secret (contrôle en comptes) ; D3-5 jeu entièrement synthétique, clubs liés et non liés, vide, ambiguïtés ; D3-6 gabarit et recoupement repris sans réécriture, écarts nommés ; D3-7 cas T1 rejoués hors ligne ou écart dit ; D3-8 coût par appel estimé, tarif absent : refus ; D3-9 script et retour arrière éprouvés autant que possible hors ligne, le reste marqué [I].
- **Arrêts** : définition manquante ; donnée personnelle ou secret dans l'extrait ; écriture exigée par la fonction ; correspondance de membre non établie ; refus d'outil. L'application est RAC-P1, sous GO distinct.

## 14. Hors périmètre

Production, données réelles ; Règles, Recherche, départs, Conseil, Progression ; écritures de débrief ; MNÉMO ; JEV et ses contenus ; toute recette sans GO.

## 15. Arbitrages et écarts (tous ouverts)

| N° | Question | Recommandation | Qui |
|---|---|---|---|
| A-1 | identifiant `merite.interroger` face au §8 | note d'interprétation ; avenant seulement si les signataires l'exigent | ZEUS, puis Kris |
| A-2 | ordre (précise K4-3) : V1 avant S1, V2 dès S1 close, V3 et V4 écartées | accorder | **Kris**, avant le 07/12 |
| A-3 | Mérite : voie M-1, LEG-0014 porté en partie | accepter pour la première version | **Kris** |
| A-4 | abandons et reports du §11 | accepter pour l'Alpha, reprendre à la bêta | **Kris** |
| A-5 | interrupteurs par constantes plutôt que drapeaux | constantes ; des drapeaux demanderaient un avenant à AV-1 | ZEUS |
| A-6 | version de CC-1/CC-2 si `historique_calendrier` l'exige | décider après RAC-L1 | ZEUS, Kris |
| A-7 | fournisseur de la lecture des filtres | appel OpenAI de recette dans la compétence [D ATLAS] | **Kris** |
| A-8 | `restitution_autorisee` sur données réelles ou tierces | rien à `true` sans avis SECURITY | SECURITY, **Kris** |
| A-9 | écriture d'« Appels » : outil neuf ou saisie de Kris | outil neuf, préparé en V0 | **Kris** sur avis SECURITY |
| A-10 | le mandat dit que les outils d'accès ne créent pas de workflow ; `n8n_acces` porte `creer` [V code et notice], limité (périmètre, politique, pas de webhook à jeton) ; l'emplacement a été créé ainsi [D] | corriger la prémisse ; faisabilité sous la politique en place [I] | ZEUS |
| A-11 | la levée de B-e ne couvre pas un nouveau candidat | l'ajouter aux prérequis de RAC-I2 et RAC-E1 | ZEUS, SECURITY |
