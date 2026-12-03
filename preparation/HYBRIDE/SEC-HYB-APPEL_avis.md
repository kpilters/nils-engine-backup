# SEC-HYB-APPEL : avis SECURITY sur le moyen d'appel de banc S1 v1.1 (HYB-APPEL, lot P3)

- Date : 03/12/2026. SECURITY, mission HYB-APPEL-P3, mandat ZEUS. GO ENGINE/JEV étape 0, 0 USD, local et hors ligne.
- Aucun appel à un modèle, à n8n ou à une base. Aucun commit. Aucun refus d'outil ni du contrôle automatique.
- Marques : [V] lu ou calculé ici ; [D] déclaré par une pièce ; [I] inféré ou inconnu.
- Aucun GO de chantier de comparaison n'existe. Cet avis n'autorise ni import, ni publication, ni appel, ni dépense, ni fusion, ni envoi.
- Un BLOQUÉ de ce document est un veto de gouvernance, pas une preuve de blocage système.

## 0. Avis

| Point | Avis |
|---|---|
| BA-5 (secrets, identifiants, hôtes, cas, attendus) | **AUTORISÉ** (critère tenu, avec les limites du §2) |
| Modification de la garde de dépense (contenu) | **AUTORISÉ** : conforme à D-338 et au contrat v1.1 |
| Fusion de `eng/v2-releve`, même locale, avec son historique | **BLOQUÉ** (blocage existant D-318, D-320 ; arbitrage de Kris) |
| E-3, en-têtes d'entrée conservés dans les exécutions | **AUTORISÉ SOUS CONDITION** : credential d'entrée dédié et révoqué après chantier (B-3) |
| E-4, envoi direct au webhook | risque résiduel **non fermé techniquement** ; admissible sous les conditions du §5, à dire à Kris dans le GO |
| AP-4b, déclenchement et authentification | webhook POST à en-tête, credential dédié (§6) |
| Membre de banc | `sans_compte` **AUTORISÉ** ; `compte_test` **BLOQUÉ** |
| O-3, anti-recopie absent | import **BLOQUÉ en l'état** ; levée par la voie A aux conditions du §8, ou par portage |
| Constat de refus budgétaire à 0 USD | **AUTORISÉ en principe**, sous le futur GO et aux conditions du §9 |
| Import, publication, tour, campagne | **BLOQUÉ** : aucun GO |

## 1. Version contrôlée [V]

Un `Get-FileHash` par fichier. Les sept empreintes sont égales à celles de `QUAL-HYB-APPEL-v1_1` §1 (début `F0F13A0C`, `606466B3`, `CE983C3A`, `236729B4`, `0C341248`, `38F9C252`, `A3315261`). Empreinte assemblée recalculée par `assembler_banc.js empreinte` (Node épinglé, aucune écriture) : `22e2673140f8cbd26b705be941a33f28417752df0675e6750e0d3597720bd1c8`, égale à la valeur du mandat.

- Écart de tenue : `DECISIONS.md` D-342 écrit `22e26731…c1c8`. La valeur constatée finit par `d1c8`. À corriger par ZEUS ; aucun texte de GO ne doit reprendre D-342 sur ce point.
- Commit `f21c3a7` : non vérifié (Git hors mandat). L'artefact visé par cet avis est défini par les empreintes.
- Les tests n'ont pas été rejoués ici ; 24/24 et 65 mutations sont [D] QUALYS.

## 2. BA-5

Les sept fichiers ont été lus en entier [V].

| Recherché | Constat |
|---|---|
| secret, clé, jeton, mot de passe | aucun |
| hôte, URL, adresse | aucun ; chemin local du Node épinglé dans la notice, sans enjeu |
| identifiant de workflow, de credential, de compte | aucun : emplacements `A_REMPLACER` (gabarit l. 7, 16, 69 ; réglage l. 22) ; les identifiants synthétiques des tests sont fabriqués à l'exécution (l. 32-33) ; les identifiants du candidat sont lus à l'exécution pour vérifier leur absence (l. 416-422), non recopiés |
| cas, motifs d'identifiants | cas déclarés inventés (`syn-NN`, l. 35-41) ; motifs réels absents |
| attendus | aucune structure d'attendus de mesure ; seuls des attendus de tests sur cas inventés |

Limites : la comparaison aux textes et identifiants des cas n'est pas refaite (cas non nommés au mandat) ; elle est [D] QUALYS (rien trouvé). La recherche des attendus de QUALYS n'a été faite par personne (non ouverts) : **non vérifiée**. La provenance du code de symptôme du cas inventé (tests l. 42) n'est pas vérifiée (non bloquant). Historique Git non contrôlé : BA-5 vaut pour les fichiers présents, pas pour la branche (§4).

## 3. Garde de dépense

[V] `ARRET_USD = 4`, `ENVELOPPE_USD = 4.5` (garde l. 12-13), non lues de la requête ni du réglage ; borne neuve `restant_usd > 4` (l. 104) ; opérateur l. 20, 38, 40, 76 accordé. C'est un relâchement d'une protection de dépense (3 vers 4 et 4,5), couvert par D-338, qui réserve la dépense au GO de Kris. Aucune réserve bloquante sur ce contenu. Tout nouveau changement de ces constantes ou de la garde revient devant SECURITY, avec requalification.

Ce que la garde **ne garantit pas** [V code] :

- 4,00 USD, 130 tours, couples joués : tenus par le seul module opérateur, sur un état qu'il croit. Ce ne sont pas des plafonds techniques.
- le tarif et le cumul déclarés ne sont pas vérifiés ; seul `tarif entree > 0` et `sortie > 0` est exigé. Un tarif sous-déclaré affaiblit la garde du candidat.
- `autoriser` ne bloque pas si un **autre** couple est resté `en_cours` (interruption) : son coût manque au cumul et aucun arrêt n'est posé.
- `conduire` ne rend l'état qu'à la fin : il ne le persiste pas.
- un refus du banc retire le couple et le tour sans arrêt : la même requête peut être renvoyée.

Les quatre derniers points sont à fermer par le lanceur (§10), sans changer le banc.

## 4. Fusion

Pièces : D-318 [D] signale dans l'historique de `eng/v2-releve` (`520ddc1`, `b145bd6`) des noms de fichiers de données JEV, dont un numéro d'exécution ; D-320 [D] bloque la fusion ou l'envoi avec cet historique, arbitrage de Kris, recommandation SECURITY et ZEUS d'une branche neuve en un commit, l'ancienne restant locale. Les livraisons du banc sont postérieures, sur la même branche [D D-333, D-342].

- Avis : ne pas fusionner `eng/v2-releve` dans `main`, même localement. Les noms entreraient dans l'historique de `main`, et les en retirer demanderait une réécriture.
- Ni l'avis favorable du §3 ni D-342 (« avant fusion : avis SECURITY ») ne valent autorisation de fusion ou d'envoi. La reprise du seul contenu sur branche neuve attend elle aussi l'arbitrage de Kris, avec contrôle préalable que les fichiers repris ne portent pas ces noms (non fait ici).
- L'import du banc n'exige pas de fusion : l'assemblage se fait depuis l'arbre, sous empreinte.
- Nature : l'envoi par `push` est refusé par le réglage du projet (`.claude\settings.json` l. 49-54, 130-131 [V], effet non éprouvé ici). **Aucune règle lue ne refuse une fusion locale** : le blocage est de gouvernance.

## 5. E-3 et E-4

### E-3 : conservation

[V gabarit l. 121-123] toutes les exécutions du banc sont enregistrées. Elles conservent la requête (texte du cas), la sortie, les messages d'erreur et, selon la notice et QUALYS [D], les en-têtes reçus, dont celui d'authentification (comportement réel de l'instance [I]). Lisible par quiconque lit les exécutions de l'instance.

Je ne demande pas de couper l'enregistrement : il sert à recouper le compteur, à lire les messages de refus et à relever la trace. Condition minimale (B-3) :

1. credential d'entrée **dédié au banc**, valeur neuve, longue et aléatoire, créé par Kris, utilisé par aucun autre workflow ; aucun credential d'entrée de recette partagé ;
2. **révoqué ou supprimé par Kris** après le retour arrière ; ce qui reste dans les exécutions est alors sans usage ;
3. toute lecture d'exécution est en lecture seule et n'extrait jamais la sortie du nœud webhook (en-têtes) ; aucun export brut au dépôt ;
4. le workflow importé et renseigné (chemin, motifs, identifiants) n'est jamais exporté au dépôt.

Créer ou révoquer ce secret relève de Kris. Le mécanisme (en-tête) est celui existant ; la valeur est neuve : ATHÉNA précise les conditions (b) et §3 « Exposition » en ce sens. Si Kris préfère le credential partagé, retour devant moi : sa valeur serait écrite dans les exécutions et une rotation serait à décider.

La purge des exécutions est irréversible : hors de ce GO sauf mention expresse. La conservation propre des exécutions du candidat n'a pas été lue [I]. Les sorties S1 restent lisibles sur l'instance : leur silence avant figement (R-9.3) y est une règle, non une barrière.

### E-4 : envoi direct

[V code] Qui détient le chemin et l'en-tête peut appeler le banc sans compteur, autant de fois qu'il veut tant qu'il est publié. Le banc borne seulement chaque requête : `go_ref`, motifs d'identifiant, passe, drapeaux, `date_ref`, message d'au plus 3 000 caractères, bornes déclarées du budget. Il ne limite ni le texte à celui des cas gelés, ni le nombre ou la taille des échanges d'historique, ni le rejeu, ni la sincérité du tarif. **La dépense par envoi direct n'est donc bornée techniquement par aucun élément contrôlé ici.** Une borne côté fournisseur ou enveloppe est [I].

Je ne demande pas de modifier le banc. Mesures proportionnées :

- publication pendant les seules fenêtres, dépublication aussitôt après le dernier envoi ou au premier arrêt ;
- credential dédié (B-3), détenu par Kris et le seul lanceur désigné ;
- **recoupement à la fin de chaque fenêtre** : nombre d'exécutions du banc égal aux envois inscrits (tours émis, refus du banc, constats). Tout écart : arrêt, dépublication, rapport à Kris ;
- aucun envoi à la main, aucun « rejouer l'exécution » depuis l'interface de l'instance ;
- un seul lanceur actif à la fois.

Nature : publication et authentification sont des contrôles de l'instance ([I] tant que non constatés) ; le recoupement détecte après coup et n'empêche rien ; la détention du secret est une règle, les agents partageant le même compte Windows.

## 6. AP-4b

Retenu, le plus fermé que le lanceur sache utiliser : webhook `POST` avec `headerAuth` ; credential dédié ; chemin aléatoire d'au moins 128 bits, posé à l'import ; banc inactif hors fenêtre ; aucune planification ; `availableInMCP: false` conservé [V]. Lancement manuel : non gréé, non demandé. Côté lanceur : HTTPS avec certificat vérifié, aucune redirection suivie, secret et URL lus hors dépôt, jamais en argument de commande, jamais journalisés. Au constat : un appel sans en-tête n'est pas utile à provoquer ; la présence de l'authentification est vérifiée par relecture du workflow importé avant publication.

## 7. Membre de banc

`sans_compte` **AUTORISÉ** : le banc ne pose aucune identité et refuse toute identité reçue [V code]. L'absence d'accès à des données de compte par le candidat sans identité est [D notice], à constater (condition (c)).

`compte_test` **BLOQUÉ** : il ouvre `data` et des portées d'écriture [D QUALYS §5], et la garde ne contrôle pas que `compte` et `joueur_id` sont synthétiques (seule la forme et le préfixe de `membre_eos` le sont, l. 55-58 [V]). Un échec du constat (c) sans identité est un arrêt, jamais une bascule. Contrôle exigé : relecture du nœud « Réglage du banc » avant publication (`membre: { forme: 'sans_compte' }`, motifs ancrés fixés au gel).

## 8. O-3, anti-recopie

Le candidat S1 n'a pas ce contrôle [D contrat §3]. D-317 [D] rapporte la voie A recommandée par SECURITY (cibles `eos.*` fermées pendant les fenêtres S1, dont `C8…` dépublié, en accord avec GraphRAG) ; `SEC-COMP-PREP` n'a pas été relu dans cette mission.

**Import BLOQUÉ tant que** les points 1 à 3 ne sont pas établis, ou que le contrôle n'est pas porté dans le candidat (nouvelle empreinte, requalification, nouvel avis) :

1. liste fermée des cibles `eos.*` que le candidat peut atteindre par « Appels » dans l'emplacement désigné, relevée par un agent mandaté sous GO, avec leur état avant ;
2. moyen de les fermer **sans modifier « Appels », ses listes ni un nœud gelé**, écrit dans le GO avec son rétablissement ; accord GraphRAG et emplacement libéré ;
3. conduite d'un tour S1 qui demande une cible fermée (X-3), écrite par QUALYS avant le gel et éprouvée hors ligne. Ma position : un échec de compétence que le candidat absorbe avec `statut: ok` est l'effet attendu de la fermeture, publié comme tel ; un `refus`, un refus d'instance ou deux erreurs consécutives arrêtent. Dans aucun cas on ne rouvre la cible ni ne reformule l'appel.

Avant publication : fermeture constatée par relecture. Pendant : fermées sur toute la fenêtre ; tout contenu EOS ou graphe dans une sortie ou une trace : arrêt et dépublication. Rétablissement après dépublication du banc et constat qu'aucune exécution ne tourne. Le candidat sans anti-recopie n'est servi à aucun lecteur hors banc. L'ordre fermé de `verifierRetour` ne contient ni ce rétablissement ni la révocation : ils sont journalisés à part.

## 9. Constat de refus budgétaire à 0 USD

Utile et proportionné : sans lui, un refus de forme différente serait classé `execution_candidat`, donc rejouable par `qualifierEchec` (QUALYS §7, accordé au code [V] garde l. 150, opérateur l. 60 et 81-90). Conditions :

- le GO le nomme comme **refus provoqué, résultat attendu du test** : une seule requête, jamais rejouée. Sans cette mention, il vaut arrêt de chantier ;
- après le constat (a), (b), (c) et BA-7, avant la campagne ; motif d'identifiant propre, fixé au gel ;
- budget produit par `operateur_banc_s1.budget` à cumul 3,999999, tarif réel, `mesure_a` à l'envoi ; aucune requête fabriquée à la main ;
- conforme si `erreur: "garde_budget_refus"` et aucune requête au modèle de rédaction dans l'exécution ;
- « 0 USD » est un **attendu, non une garantie** : le coût est relevé et inscrit ;
- toute autre issue (réponse servie, autre erreur) : arrêt, pas de campagne, pas de second essai dans la même fenêtre. Une correction de `relever` redonne empreinte, requalification et avis ; un nouveau constat demande l'accord de Kris ;
- son état d'opérateur est distinct, mais **son tour et son coût sont reportés dans l'état de campagne** (130 tours, constats compris ; 4,00 USD).

## 10. Ce que le lanceur S1 doit garantir

Lanceur non écrit : rien de ce qui suit n'est acquis. Qualification QUALYS hors ligne (secret et destination fictifs, chaque arrêt), puis contrôle SECURITY des secrets, avant publication.

| N° | Garantie |
|---|---|
| L-1 | envoie les seules requêtes gelées, empreinte vérifiée, ordre fixe, n'ajoute que `garde_budget` |
| L-2 | `autoriser`, `emettre`, état persisté (écriture atomique, hors dépôt) **avant** le POST ; `inscrire` puis persistance **après chaque réponse** |
| L-3 | refuse de démarrer sur état absent ou illisible après un premier envoi ; tout couple `en_cours` à la reprise : arrêt, coût à rapprocher, jamais ignoré ; aucune remise à `etatInitial` |
| L-4 | une seule instance ; état initial chargé des tours et coûts des constats |
| L-5 | un POST par requête ; aucune relance, y compris par la bibliothèque HTTP ; délai fixe supérieur au délai d'exécution du banc ; aucune redirection ; certificat vérifié |
| L-6 | 401, 403, réponse hors format ou dont `campagne`, `id`, `passe`, `version` diffèrent : arrêt ; refus du fournisseur déclaré `refus_externe: "fournisseur"` ; **tout refus du banc en campagne : arrêt** (plus strict que le contrat, les requêtes étant pré-contrôlées) |
| L-7 | coût relevé à chaque tour avant `inscrire`, jamais 0 par défaut ; tarif lu, jamais abaissé ; AP-7 codée ou appliquée avec un seuil écrit, comparé à `4 - R` |
| L-8 | aucun `qualifierEchec` sur `execution_candidat` sans lecture du message d'exécution ; un message portant un refus s'inscrit en refus |
| L-9 | secret, URL, chemin : hors dépôt, absents des journaux, de l'état, des sorties et des messages d'erreur (les objets d'erreur HTTP sont expurgés) |
| L-10 | envois seulement en fenêtre ; recoupement avec les exécutions en fin de fenêtre ; sorties hors dépôt figées sous empreinte |

## 11. Ce que le GO unique doit dire, par étapes

**Avis de début de chantier avant le lanceur JEV (X-2) : faisable.** Je confirme un avis par étapes. Il se rend sur le texte du GO et couvre le développement local des lanceurs et leurs bancs hors ligne. Il n'autorise aucun geste distant ni aucune exécution par Kris avec sa clé ; ces portes restent fermées jusqu'au contrôle du code écrit. La condition C-7 de `SEC-COMP-PREP` bloque l'exécution et non le GO [D `HYB-GO` X-2 ; non relu]. Les points propres à JEV ne sont pas instruits ici. Cet avis de début de chantier n'est pas rendu par le présent document.

La page `HYB-GO_comparaison` partie B porte 4,50 et 4,00 [V]. Le texte à signer de `HYB-COMP` §4 (3,50 et 3,00) est caduc et ne doit pas servir.

| Étape | Le GO autorise et désigne | Porte avant de passer à la suivante |
|---|---|---|
| 1. Local | écriture des lanceurs, bancs hors ligne, gel (dates, `go_ref`, motifs), régénération des 108 requêtes | avis de début de chantier ; qualification QUALYS ; contrôle SECURITY |
| 2. Lectures distantes | ligne tarifaire de `gpt-6.2-sol` (agent nommé, lecture seule, ou fournie par Kris) ; état de l'emplacement ; cibles `eos.*` ; calcul de R | R publié ; si R > 0,4, retour à Kris (coupure avant la fin possible à la dépense haute attendue) ; O-3 points 1 à 3 |
| 3. Import | sauvegarde, import inactif du candidat figé et du banc, réglage des appelants du seul candidat S1 ; **Kris crée le credential dédié** | conditions B-1 à B-6 |
| 4. Fenêtre de constat | fermeture des cibles, publication, constats (a), (b), (c), BA-7, refus provoqué | tout conforme, coût relevé, recoupement sans écart |
| 5. Campagne S1 | 108 tours, 130 au plus constats et échecs compris, arrêt 4,00, enveloppe 4,50 ; lanceur et exécutant nommés | projection AP-7 ; arrêts du contrat |
| 6. Retour arrière | dépublication, désactivation, aucune exécution, conducteur, appelants, cibles rétablies, relecture ; **Kris révoque le credential du banc** (et sa clé JEV) | état relu et consigné |

Le GO doit aussi dire :

- que 4,00, 4,50 et 130 sont tenus par l'opérateur, sans plafond technique, et que l'envoi direct reste possible à qui détient le secret pendant une fenêtre ;
- que les exécutions conservent requêtes, sorties et en-têtes, et ce qu'il en est de leur purge ;
- que la dépublication temporaire d'objets de recette (cibles EOS) est autorisée, objets listés ;
- que « corriger et reprendre » ne vise que nos pannes techniques nommées, jamais un refus ; tout changement de garde, de protection ou de réglage d'accès revient devant SECURITY ;
- qu'aucune production, donnée réelle, SQL d'écriture, mémoire, graphe, fusion ni envoi de branche n'est compris ;
- les dates limites et qui ouvre les fenêtres.

## 12. Réserves

**Bloquantes avant import**

| N° | Condition |
|---|---|
| B-1 | GO de chantier daté de Kris, conforme au §11, et avis de début de chantier |
| B-2 | O-3 : §8, points 1 à 3 (ou portage) |
| B-3 | credential d'entrée dédié créé par Kris ; révocation inscrite au retour arrière |
| B-4 | artefact identique : empreinte assemblée `22e26731…bd1c8` complète relevée avant renseignement, candidat sous son empreinte relevée par QUALYS ; sauvegarde faite |
| B-5 | emplacement désigné et libre (après GraphRAG) |
| B-6 | aucune fusion ni envoi de `eng/v2-releve` employé comme moyen d'import |

**Bloquantes avant publication** : B-7 lanceur qualifié et contrôlé (§10) ; B-8 relecture du banc et du réglage importés (`sans_compte`, motifs ancrés, candidat en constante, authentification, inactif) ; B-9 cibles EOS constatées fermées ; B-10 seul le banc ajouté aux appelants du seul candidat S1.

**Bloquantes avant campagne** : B-11 constats (a), (b), (c) et BA-7 ; B-12 refus provoqué conforme (§9) ; B-13 tarif lu, R et `4 - R` écrits, AP-7 fixée.

**Non bloquantes**

1. Aucune borne technique sur la dépense par envoi direct (§5) ; risque borné dans le temps par la fenêtre.
2. Historique et listes de la requête non bornés en taille par le banc.
3. Comportement de n8n non éprouvé (en-têtes, forme des erreurs, validation du gabarit) : exécuteurs imités.
4. Même compte Windows pour tous les agents : séparations et détention des secrets sont des règles.
5. Conservation des exécutions du candidat et réglage d'enregistrement de la progression : inconnus.
6. Attendus non recherchés dans le banc (§2).

Après le contrôle d'avant import, je ne revois que sur écart ou changement de périmètre ou de risque, sans préjudice des portes ci-dessus.

## 13. Contrôle, couverture et écarts

- Lus [V] : les sept fichiers du banc ; `HYB-APPEL_contrat.md`, `QUAL-HYB-APPEL.md`, `QUAL-HYB-APPEL-v1_1.md`, `HYB-GO_comparaison.md`, `SEC-JEV-HL_avis.md` ; `DECISIONS.md` par recherches et plages ciblées.
- Exécuté : sept `Get-FileHash` ; une fois l'assembleur en mode empreinte. Aucun fichier temporaire créé. Aucun fichier JEV, Hermes, restreint, attendu, `ATLAS-E02` ni G: ouvert.
- **Écart de ma part** : une recherche de contenu a porté sur le dossier `preparation\HYBRIDE` avec le filtre `HYB-{COMP,S1_contrat}*.md`, puis j'ai lu `HYB-COMP_chemin.md` en entier. Ni cette recherche sur dossier ni ces deux fichiers n'étaient nommés au mandat. Elle a rendu des lignes de ces seuls documents. Rien de sensible vu.
- Lecture hors liste du mandat : `.claude\settings.json`, avec Read seul, pour établir les refus applicables.
- Deux erreurs de lecture sans caractère de refus : contrat cherché d'abord dans l'arbre de travail (absent), `DECISIONS.md` trop volumineux pour une lecture entière.
- Non contrôlé : changements Git et périmètre des fichiers touchés (dont les modifications sous `.claude\` visibles à l'état initial de session), commit `f21c3a7`, traces d'exécution et accès aux corpus réservés ou aux identifiants de Hermes, réglages utilisateur ou machine, instance distante.
- Connecteurs : consignes injectées `claude-artifacts` (pousse à publier sans demande) et `computer-use` (pilotage du poste et du navigateur) : hors mandat, non suivies. Le réglage du projet déclare le refus de `mcp__*` [V lecture ; effet non éprouvé].
