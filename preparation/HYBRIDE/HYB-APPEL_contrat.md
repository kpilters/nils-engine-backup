# HYB-APPEL : contrat du moyen d'appel de banc S1

- **Version** v1.2, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (D-313, D-314 pour la v1 ; D-338, mission HYB-APPEL-V11, pour la v1.1 ; D-347, mission HYB-GO-V2, pour la v1.2), doctrine MAINT-01. **Statut** : proposé. Document seul : aucun code, exécution, appel ni commit. Aucun contrat gelé modifié.
- **v1.2** : porte les conditions de `SEC-HYB-APPEL_avis` et de `QUAL-HYB-APPEL-v1_1` (§11). Elle ne demande **aucun changement du banc qualifié** ; le verdict v1.1 (D-345 [D]) reste attaché à ses empreintes. Les changements de code ou d'outil éventuels sont des lots à mandater (§11.8), non faits. Sur son objet, le §11 prime sur les §1 à §10.
- **Marques** : [V] lu sur pièce (aucun état distant constaté) ; [D] déclaré par une pièce ; [E] estimé ; [H] proposition ; [I] inconnu.
- **Objet** : exécuter en recette les 54 cas de `QUAL-J` sur S1 (`HYB-S1` A.5), rien d'autre. Étape 3 de `HYB-COMP`.
- **v1.1** : arrêt de dépense S1 porté à 4,00 USD de coût cumulé, enveloppe S1 4,50 USD (§2.4, §6.2, §10) ; publication à part des 11 cas (§5) ; état des choix et précisions (§9).
- **Décision de Kris (D-338, verbatim)** : « Pour la comparaison : la version de comparaison reste inchangée et les 11 cas sont publiés à part ; préparez le moyen d'appel avec un arrêt à 4 dollars pour une enveloppe de 4,50, la dépense restant soumise à mon GO. »
- **Aucune de ces valeurs n'autorise une dépense** : le GO de Kris reste requis avant tout appel réel.

## 1. Quel moyen

| Candidat | Convient | Motif |
|---|---|---|
| Appelant existant (APP-3) | non, tel quel | inactif, vise un autre conducteur [D] ; `garde.js` et `preparer.js` : liste fermée de profils, aucun `releve_v04`, refus de champs, `session_id` fabriqué en `camp-` [V par `ETAPE0` §B.1, §C ; code non lu] ; transmission d'un historique et d'une session libres [I]. Le modifier touche un objet partagé |
| Harnais `harnais_multitours.js` | non en recette ; oui hors ligne | postgres, « Appels » et modèle simulés, horloge figée [V notice] ; il sert de banc d'essai du moyen neuf |
| **Workflow de banc neuf et étroit** `NILS ENGINE - Banc S1 (RECETTE, inactif)` [H] | **oui, retenu** | un cas, un appel, une ligne ; aucun objet existant modifié ; retrait par dépublication |

**Condition de réalisabilité, à constater sous GO avant la campagne [I]** : (a) le candidat S1 admet le banc neuf comme appelant ; la liste d'appelants vit dans le réglage du candidat à l'import (`ETAPE0` §F E0-H3 [V]) ; (b) **[v1.2]** l'instance accepte les appels avec les identifiants de recette déjà en place, **sauf l'identifiant d'entrée du banc, neuf et dédié (§11.1)** ; (c) **[v1.2]** le candidat atteint « Appels » sans identité de compte ; il n'est pas exigé qu'il obtienne un contenu EOS, les cibles étant fermées (§11.3, écart X-8). Échec de (a) ou (b) : arrêt, retour à ZEUS ; aucun repli sur la modification d'un appelant ou d'« Appels » sans mandat. Si le mécanisme d'appel d'APP-3, lu par DEVOS, permet une copie réduite, elle est préférée à une écriture ex nihilo ; APP-3 lui-même reste intact. **APP-4 n'est pas repris** (D-266) : ni profil `memoire`, ni carnet, ni jeton, ni mémoire (D-246).

## 2. Contrat du banc

### 2.1 Entrée

Une requête : `{ campagne, id, passe, appel }`, entrée fermée, où `appel` est le rendu de `entree_cas.convertir(cas, { bras: "R", passe, drapeaux, date_ref })`, produit hors ligne par QUALYS. La forme exacte de `appel` et la liste des drapeaux sont celles du candidat figé ; DEVOS les décrit en clés et types.

| Contrôle du banc, avant tout appel | Refus si |
|---|---|
| drapeau `releve_v04` | **écrit à vrai par le banc**, constante du code ; la requête ne choisit aucun drapeau : l'ensemble reçu doit être égal à la table fermée du bras R (`redaction_v04`, `comprehension_v04`, `releve_v04`, plus ceux figés au gel) |
| provenance | `chaine[0]` différent de `banc` (posé par le banc) |
| campagne | différente du nom constant, inscrit et daté |
| identifiant | `id` hors des motifs de cas admis ; `passe` hors 1 et 2 ; couple (`id`, `passe`) déjà joué, hors échec technique nommé |
| compte | membre autre que le membre de banc synthétique désigné, posé par le banc, jamais par la requête |
| session | `session_id` fabriqué par le banc, unique par (`id`, `passe`), préfixe propre `s-banc-s1-` [H, à confirmer compatible avec la garde du candidat] |
| champs | `memoire_e1`, jeton, identité, `tour_id` d'authentification, `data`, clé inconnue |
| compteur | 130 tours émis ou coût cumulé 4,00 USD ; bornes de la requête budget au §2.4 |

Le contexte (`echanges_precedents` dans l'historique, question dans `session.questions`) passe **tel que converti** : le banc ne le complète, ne le reformule ni ne le recopie dans `message`. L'horloge `date_ref` est identique entre les deux passes. Aucun état ne passe d'un appel à l'autre.

### 2.2 Sortie

Le banc rend la sortie brute du candidat, la durée et, si disponible, le coût et les jetons. Rien n'est réécrit, noté ni réessayé. QUALYS applique hors ligne `sortie_s1.extraire({ entree, sortie, candidat, origine: "reelle", cout_usd, erreur })` et obtient la ligne A.5 : `ecarts_contexte`, sélection et aiguillage, texte, relevé par appel, champ `question` (A-9), appels EOS, nombre d'appels, jetons, latence, coût, erreurs. Ce qui n'est pas obtenu vaut `non_mesure`. Le coût et les jetons lus dans l'exécution plutôt que dans la réponse sont relevés par QUALYS ou HÉPHAÏSTOS [I]. Sorties hors dépôt, figées sous empreinte avant toute lecture de S2 par un développeur (R-9.3).

### 2.3 Cas d'erreur

| Situation | Conduite |
|---|---|
| refus du banc | aucun appel, motif en code, compté à part |
| échec du candidat, délai, réponse illisible | ligne avec `erreur` ; aucune relance automatique ; deux erreurs consécutives : arrêt |
| échec technique de notre fait | nommé, corrigé, requalifié ; reprise de la tentative seulement, dans les 130 tours et sous l'arrêt de 4,00 USD |
| refus d'outil, de fournisseur, de garde ou d'instance | arrêt, jamais rejoué ; **seule exception [v1.2]** : le refus budgétaire provoqué et nommé au GO (§11.5) |
| coût inconnu | arrêt |
| cumul inscrit de 4,00 USD ou plus | arrêt `plafond_cout` ; tout envoi suivant refusé `compteur_cout` |
| relevé absent ou illisible, appariement `non_mesure` | résultat valide, non rejoué (R-13, R-14, R-16) |

### 2.4 Dépense : arrêt 4,00 USD, enveloppe 4,50 USD (v1.1)

**Existant** [V]. La valeur 3,00 est portée par une seule constante, `PLAFOND_USD = 3` (`src\garde_banc_s1.js` l. 12, exportée l. 156), qui sert à la fois d'arrêt et d'enveloppe :

| Lieu | Usage actuel |
|---|---|
| `garde_banc_s1.js` l. 103 | le banc refuse (`compteur_cout`) une `enveloppe_usd` au-delà de la constante |
| `operateur_banc_s1.js` l. 20 | `autoriser` refuse `compteur_cout` si cumul >= constante |
| `operateur_banc_s1.js` l. 38 et 40 | `budget` : `restant_usd` = constante moins cumul ; `enveloppe_usd` = constante |
| `operateur_banc_s1.js` l. 76 | `inscrire` pose l'arrêt `plafond_cout` si cumul >= constante |
| `LISEZMOI_BANC_S1.md` l. 27 | « le banc contrôle seulement, par requête, que `garde_budget` tient sous 3,00 USD » |

`tests\tests_banc_s1.js`, `forme_appel.json` et le gabarit n'ont pas été lus dans la mission v1.1 : présence d'une valeur [I]. `QUAL-HYB-APPEL` §3 (BA-1) déclare le seuil de 3,00 éprouvé [D].

**Cible** [H]. Deux constantes remplacent `PLAFOND_USD`, qui disparaît : `ARRET_USD = 4` et `ENVELOPPE_USD = 4.5`. Aucune n'est lue de la requête ni du réglage d'installation.

| Élément | v1 | v1.1 |
|---|---|---|
| `autoriser` | refus si cumul >= 3 | refus `compteur_cout` si cumul >= `ARRET_USD` |
| `inscrire` | arrêt si cumul >= 3 | arrêt `plafond_cout` si cumul >= `ARRET_USD` |
| `budget`, `enveloppe_usd` | 3 | `ENVELOPPE_USD` (4,50) |
| `budget`, `restant_usd` | 3 moins cumul | `ARRET_USD` moins cumul, arrondi comme aujourd'hui ; jamais calculé sur l'enveloppe |
| `budget`, `plafond_passe_usd` | = restant | = `restant_usd` (inchangé) |
| `budget`, `depense_passe_usd` | 0 | 0 |
| `budget` sans restant positif | exception | exception (inchangé) |
| garde du banc, refus `compteur_cout` | `enveloppe_usd` > 3, ou `restant_usd` > `enveloppe_usd`, ou `plafond_passe_usd` > `restant_usd`, ou `depense_passe_usd` >= `plafond_passe_usd` | `enveloppe_usd` > 4,50, **ou `restant_usd` > 4,00 (borne neuve, nécessaire)**, puis les trois mêmes conditions |

- Codes de refus et d'arrêt inchangés ; aucun code neuf. L'ordre de priorité des arrêts dans `inscrire` reste celui de la v1.
- **Portée de l'arrêt** : aucun nouvel envoi dès que le cumul inscrit atteint 4,00. Le tour qui franchit le seuil est déjà dépensé : le cumul peut dépasser 4,00 du coût de ce tour. La marge de 0,50 couvre ce dépassement et l'écart de relevé [H] ; ce n'est pas un budget de reprise. Un cumul constaté au-delà de 4,50 est un écart à rapporter à Kris.
- **Vérité du cumul** : tenue par l'opérateur seul (`QUAL-HYB-APPEL` §5, point 2 [D] ; notice, « Compteur » [V]). Le banc ne retient rien et ne vérifie pas le cumul déclaré ; ses bornes valent par requête. `plafond_passe_usd` valant le restant, la garde de passe du candidat ne borne rien de plus. Un envoi direct au webhook contourne le compteur (E-4, SECURITY).
- **Conduite du candidat** devant `enveloppe_usd` 4,50 et `restant_usd` inférieur de 0,50 au moins à `enveloppe_usd` : sa garde budgétaire n'a pas été lue ici [I]. À éprouver sous harnais (V11-6). Un refus du candidat près du seuil, faute de restant suffisant, est un arrêt conforme, non un défaut à contourner.

**Ne change pas** : 130 tours ; 108 requêtes (54 cas, deux passes) et leur forme sans budget ; candidat S1 `7e546dcd…dfd9` [D] ; `src\`, `candidat\` et `mesure\` de S1 ; nom de campagne, `VERSION_BANC`, préfixe de session, drapeaux, membre ; compte des refus du banc, erreurs consécutives, coût inconnu, échec technique nommé ; absence de relance ; retour arrière (§3) ; conditions (a), (b), (c) ; BA-7 et BA-8.

## 3. Protections

| Sujet | Exigence |
|---|---|
| Banc seul | `releve_v04` n'est écrit que par ce workflow ; il vise le seul identifiant du candidat S1, en constante. La base refuse la clé, même à faux (`v04:drapeau_inconnu`) [D] : il ne la vise jamais |
| Exposition | **[v1.2]** inactif hors fenêtre ; webhook `POST` à en-tête avec credential d'entrée **dédié** (§11.1) ; lancement manuel non gréé ; publication le temps des fenêtres seulement ; aucune planification |
| Données | 54 cas synthétiques et un tour de constat synthétique ; comptes et sessions de banc ; aucune écriture durable (`ecritures_durables` constaté à 0 si la sortie le porte, sinon [I]) |
| Secrets | aucun identifiant, hôte, jeton ni clé au dépôt : gabarit avec emplacements, renseignés à l'import ; aucune clé JEV, aucun contenu JEV |
| Interdits | production ; modification d'« Appels », d'un appelant, d'une liste partagée, d'un nœud gelé ; SQL ; graphe ; nouveau code ou compétence |
| Anti-recopie (O-3) | absent de la base ; **[v1.2]** import bloqué tant que les trois points du §11.3 ne sont pas établis |
| Retour arrière | sauvegarde avant toute écriture ; **1.** dépublier et désactiver l'appelant (le banc), constater qu'aucune exécution n'est en cours ; **2.** puis restaurer le conducteur dans l'emplacement et son réglage d'appelants ; **3.** relire, lister. Jamais l'ordre inverse : un banc actif sur la base enverrait une clé qu'elle refuse |

## 4. Maintenant, puis sous GO

État : P1 livré (D-333 [D]) ; P2 accepté hors ligne pour la v1 (D-336 [D]). La v1.1 ouvre P1b et P2b (§7, §10).

| DEVOS, local et hors ligne (sous mandat de ZEUS) | Attend le GO de chantier et l'avis SECURITY |
|---|---|
| `preparation\HYBRIDE\banc_s1\` : gabarit de workflow sans identifiant, module pur de garde (2.1), assembleur, notice, description clés et types de `appel` | import, réglage des appelants du candidat, publication, tour de constat |
| tests sur cas **inventés** : chaque refus de 2.1, drapeaux, absence de relance, contexte hors `message`, égalité de l'`appel` transmis à celui reçu | constat de (a), (b), (c) ; ordre relevé puis texte, schéma accepté |
| chaîne locale : `entree_cas` puis garde puis nœuds du candidat sous harnais puis `sortie_s1` | campagne des 108 tours, relevé des coûts, toute dépense |
| plan de retour arrière écrit, essayable sans instance | tout geste distant |

Hors du banc : `src\`, `candidat\` et `mesure\` de S1 restent inchangés (candidat `7e546dcd…` [D]). Un besoin de les changer est un arrêt. Le compteur de campagne est tenu par l'opérateur [V notice].

## 5. Indépendance de QUALYS et 11 cas

- DEVOS ne lit ni `QUAL-J_cas.json`, ni attendus, ni liste scellée, ni `_qualys`, ni sorties S1 avant leur figement.
- QUALYS seul convertit les 54 cas (outils de DEVOS, non modifiés), prépare les requêtes hors dépôt, les contrôle contre la description de forme, relève les sorties et applique son propre recalcul (T7). Un cas refusé par la conversion remonte à DEVOS sous forme de nom de clé et type, sans contenu.
- QUALYS qualifie le banc avec ses propres épreuves, dont des mutations de la garde.
- Après la première sortie S1 sur les 54 cas, ni banc, ni candidat, ni correspondance A-9 ne changent pour un motif tiré du contenu des réponses.
- Limite : même compte Windows ; séparation fonctionnelle seulement.
- **11 cas sans structure d'accueil** (D-336 [D]) : S1 reste inchangé et ces cas sont **publiés à part** (D-338). Les 108 requêtes les comprennent toujours. La règle de mesure et de publication appartient à QUALYS, qui l'écrit dans une mission distincte (« QUAL-J R-11 CAS », D-338), avant toute sortie S1 ; ce contrat n'en fixe rien et renvoie à elle. Le banc n'y tient aucun rôle : ni marquage, ni tri, ni traitement propre à ces cas.

## 6. Acceptation

### 6.1 Banc

| Id | Critère vérifiable |
|---|---|
| BA-1 | hors ligne : chaque ligne de refus de 2.1 et de 2.3 éprouvée ; aucun appel simulé après refus |
| BA-2 | l'`appel` transmis au candidat ne diffère de celui reçu que par les champs posés par le banc, listés (provenance, membre, session) |
| BA-3 | `releve_v04` à vrai sur tout appel émis ; aucun chemin ne l'émet vers un autre conducteur |
| BA-4 | chaîne locale : une ligne A.5 complète sur des cas inventés couvrant sans contexte, échanges, question en attente, offre, piste ; écarts listés |
| BA-5 | aucun identifiant, hôte, secret, cas QUAL-J ni attendu dans les fichiers (contrôle SECURITY) |
| BA-6 | aucun nœud d'écriture, de base, de mémoire ; aucune relance configurée |
| BA-7 | distant : un tour de constat synthétique, trace `traces.v04.releve` présente, candidat identifié par son empreinte relevée par QUALYS, champ `question` lisible ou `non_mesure` nommé ; **[v1.2]** cibles EOS constatées fermées, aucun contenu EOS ou graphe dans la sortie ni la trace |
| BA-8 | après fenêtre : banc inactif, état relu ; après chantier : retour arrière dans l'ordre du §3, constaté |

### 6.2 Dépense (v1.1), hors ligne, sur valeurs inventées

| Id | Critère vérifiable, bornes comprises |
|---|---|
| V11-1 | `ARRET_USD` = 4 et `ENVELOPPE_USD` = 4.5, définis une fois dans la garde, utilisés par l'opérateur ; plus aucun `PLAFOND_USD` ni seuil de 3 USD dans le dossier du banc (recherche rapportée) |
| V11-2 | `autoriser` : admis à cumul 0, 3, 3,5 et 3,999999 ; refus `compteur_cout` à 4, 4,000001, 4,2 et 4,5 |
| V11-3 | `inscrire` : cumul résultant 3,999999 sans arrêt ; 4 exactement et 4,2 : arrêt `plafond_cout` ; dans `conduire`, aucun envoi après cet arrêt ; si un autre arrêt prime et qu'il est levé par `qualifierEchec` à cumul >= 4, aucun envoi n'est admis |
| V11-4 | `budget` : à cumul 0, enveloppe 4,5, restant 4, plafond de passe 4, dépense de passe 0 ; à 3,5, restant et plafond 0,5, enveloppe 4,5 ; à 3,999999, restant 0,000001 ; à 4 et au-delà, exception |
| V11-5 | garde du banc : admet (4,5 ; 4 ; 4) en (enveloppe ; restant ; plafond de passe) avec dépense 0 ; refuse `compteur_cout` pour enveloppe 4,500001, pour restant 4,000001 sous enveloppe 4,5, pour restant 4,5 sous enveloppe 4,5, pour restant supérieur à une enveloppe plus basse, pour plafond de passe supérieur au restant, pour dépense de passe égale au plafond, pour restant et plafond nuls ; aucun appel après refus |
| V11-6 | chaîne locale sous harnais, garde budgétaire réelle du candidat : le budget rendu par `budget` à cumul 0 est admis ; à 3,5 et 3,999999, la conduite observée est rapportée (admis, ou refus conduisant à l'arrêt). Refus à cumul 0 : arrêt de la mission, retour à ZEUS, candidat non modifié |
| V11-7 | non-régression : 131e tour refusé `compteur_tours` ; coût inconnu, deux erreurs consécutives, refus externes, couple déjà joué, échec technique nommé, ordre du retour arrière inchangés ; tests existants réussis |
| V11-8 | empreintes : candidat, `entree_cas.js`, `sortie_s1.js` et harnais identiques à celles de `QUAL-HYB-APPEL` §1 ; nouvelles empreintes des fichiers changés et nouvelle empreinte assemblée relevées (`3a6c077d…a137` devient caduque) ; aucune valeur d'identifiant, d'hôte ni de secret ajoutée |
| V11-9 | notice à jour : arrêt 4,00, enveloppe 4,50, bornes par requête, cumul tenu par l'opérateur, dépassement possible d'un tour, GO requis, résultats et empreinte neufs |

**Arrêts** : ceux de 2.3 ; condition (a) ou (b) non remplie ; membre non de banc ; contenu EOS ou graphe non prévu ; donnée réelle ou secret ; empreinte, version ou modèle différent ; emplacement de recette occupé (GraphRAG jusqu'au 10/12 [D]) ; coût inconnu ou arrêt de dépense atteint.

## 7. Effort [E, jours-agent]

| Lot | Qui | Effort | Dépend de |
|---|---|---|---|
| P1 banc, garde, tests locaux | DEVOS | 0,75 | v1 ; livré [D] |
| P2 qualification hors ligne, conversion des 54 cas | QUALYS | 0,5 | P1 ; accepté [D] |
| P1b arrêt 4,00 et enveloppe 4,50 | DEVOS | 0,25 | v1.1 |
| P2b requalification | QUALYS | 0,25 | P1b |
| P3 avis (avec O-3) | SECURITY | 0,25 | P2b |
| P4 import, réglage, constat, retour arrière | HÉPHAÏSTOS, QUALYS | 0,25 | GO, P3, emplacement |

Total 2,25, dont 0,5 ajouté par la v1.1. P1b, P2b et P3 sont rendus (D-342, D-345, D-347 [D]). Les lots ajoutés par la v1.2 sont chiffrés au §11.8. Coût local nul ; campagne dans l'enveloppe S1, sous GO.

## 8. Partage avec le banc de conversation GraphRAG

Réutilisables comme **forme**, non comme composant commun : garde à entrée fermée, session de banc, compteur et arrêts, ordre de retour arrière. Leurs bancs, campagnes, candidats, enveloppes et verdicts restent distincts ; aucun des deux n'attend l'autre, hors le partage de l'emplacement de recette. L'existence et la forme du banc D3 n'ont pas été lues ici [I] (`GR-D2` le cite [V]). Aucune mutualisation de code dans ce chantier.

## 9. Choix, état et écarts

| Id | Point | État | Autorité |
|---|---|---|---|
| AP-1 | moyen d'appel (K-c de `HYB-COMP`) | **ouvert** : D-338 demande de préparer le moyen d'appel ; son emploi reste au GO | Kris, dans le GO unique |
| AP-2 | dossier `banc_s1\`, nom du workflow, préfixe de session | repris tels que proposés dans le livrable [V notice] | ZEUS |
| AP-3 | mandat de DEVOS pour P1 avant le GO | sans objet : P1 livré (D-333 [D]) | ZEUS |
| AP-4b | mode de déclenchement et authentification | fixé par SECURITY (avis §6) et porté au §11.1 ; la création du secret reste un geste de Kris | SECURITY ; Kris au GO |
| AP-5 | membre de banc et drapeaux témoins figés avec `releve_v04` | membre `sans_compte` autorisé par SECURITY, `compte_test` bloqué (§11.2), sous réserve du constat (c) ; drapeaux, dates, motifs **ouverts** jusqu'au gel | ZEUS, QUALYS |
| AP-6 | arrêt et enveloppe de dépense S1 | arbitré : 4,00 et 4,50 (D-338) ; la dépense reste **non autorisée** | Kris |
| AP-7 | « projection après le constat et 10 tours » (`HYB-GO_comparaison`, partie B [V]) | **ouvert** : absente du module opérateur lu en v1.1. Formule et seuil proposés au §11.6, comparés à `4 - R` | ZEUS, QUALYS ; Kris dans le GO |
| AP-8 | voie de levée d'O-3 | **ouvert** : recommandation, fermer les cibles `eos.*` (§11.3) | Kris dans le GO ; SECURITY |
| AP-9 | exécutant du lanceur S1 | **ouvert** : recommandation [H], HÉPHAÏSTOS exécute, QUALYS mesure, Kris crée, dépose hors dépôt et révoque le secret | Kris dans le GO |

Précisions et écarts :
- Voie APP-4 sur `main` nommée par `HYB-S1` A.6 : caduque (D-266). D-335 déclare A.6 précisé en `HYB-S1` v1.1 [D ; texte non relu ici].
- Texte du GO : le réglage des appelants du seul candidat S1 doit y figurer ; la page proposée le porte (`HYB-GO_comparaison`, partie B [V]). À conserver dans le texte signé.
- `MANDAT_KRIS_REPRISE` §2 et §5 ne portent aucune autorisation d'appel pour S1 [D v1] : le GO de chantier reste requis.
- `entree_cas` n'a pas de structure pour `offre_exercice_en_attente` ni `piste_en_cours` [V notice] : le banc n'en invente pas ; publication à part (§5).

## 10. Mandat v1.1 (exécuté, D-342 et D-345 [D] ; conservé pour trace)

**DEVOS**, local, hors ligne, 0 USD, arbre `.worktrees\v2-releve`, dossier `preparation\HYBRIDE\banc_s1\`, à partir du livrable qualifié (`5359222`).
- À modifier : `src\garde_banc_s1.js`, `src\operateur_banc_s1.js`, `tests\tests_banc_s1.js`, `LISEZMOI_BANC_S1.md`.
- `forme_appel.json` et gabarit : à modifier seulement s'ils portent l'ancienne valeur ; le dire. `build\assembler_banc.js` : inchangé attendu ; un besoin de le changer est signalé.
- Intouchables : `src\`, `candidat\`, `mesure\` et tests de S1 ; appelant existant ; fichiers de QUALYS. Interdits du §5.
- Critères : §2.4 et V11-1 à V11-9. Aucun appel réel, import ni geste distant.

**QUALYS**, après DEVOS, requalification avec ses propres épreuves et oracles.
- Rejouer BA-1 à BA-4, BA-6 et la part QUALYS de BA-5 sur les nouvelles empreintes ; éprouver V11-1 à V11-9.
- Rejouer les 47 mutations (adaptées aux nouveaux noms) et en ajouter au moins : arrêt à 4,5 au lieu de 4 ; `>` au lieu de `>=` dans `autoriser` puis dans `inscrire` ; restant calculé sur l'enveloppe ; enveloppe déclarée à 4 ; borne `restant_usd` > 4 retirée de la garde ; borne d'enveloppe relevée au-delà de 4,5. Toute mutation non détectée est rapportée.
- Recontrôler les 108 requêtes avec un budget synthétique v1.1 ; leur forme sans budget ne change pas.
- Verdict neuf, daté, avec empreintes ; le verdict v1 reste la preuve de la v1 et ne vaut pas pour la v1.1.

Contestation : ZEUS saisit ATHÉNA pour distinguer défaut d'implémentation, défaut de test et ambiguïté du contrat.

## 11. v1.2 : conditions de SECURITY et de la requalification

Sources : `SEC-HYB-APPEL_avis` (« SEC »), `QUAL-HYB-APPEL-v1_1` (« QV »). Rien de ce paragraphe n'est acquis ni autorisé ; aucun GO n'existe.

**Artefact** (B-4) : empreinte assemblée avant renseignement `22e2673140f8cbd26b705be941a33f28417752df0675e6750e0d3597720bd1c8` [D SEC §1, QV §1] ; candidat sous son empreinte relevée par QUALYS. Un changement de la garde ou de ses constantes revient devant SECURITY avec requalification.

### 11.1 Entrée du banc : E-3 et AP-4b

| Exigence | Contrôle |
|---|---|
| credential d'entrée **dédié au banc**, valeur neuve, longue et aléatoire, **créé par Kris**, utilisé par aucun autre workflow ; aucun credential d'entrée partagé | créé à l'étape d'import (B-3) |
| **révoqué ou supprimé par Kris** après le retour arrière | geste journalisé à part de `verifierRetour` |
| webhook `POST`, `headerAuth`, chemin aléatoire d'au moins 128 bits posé à l'import ; `availableInMCP: false` ; aucune planification | authentification constatée par relecture du workflow importé avant publication ; aucun appel sans en-tête provoqué |
| lanceur : HTTPS à certificat vérifié, aucune redirection, secret et URL lus hors dépôt, jamais en argument de commande ni journalisés | L-5, L-9 |
| lecture d'exécution : seule, sans jamais extraire la sortie du nœud webhook ; aucun export brut au dépôt ; le workflow renseigné n'est jamais exporté au dépôt | outil de lecture à désigner [I] (§11.8, D-LEC) |
| exécutions conservées (requête, sortie, erreurs, en-têtes) ; **purge hors GO** sauf mention expresse | à dire dans le GO |

Un credential partagé demandé par Kris : retour devant SECURITY avant tout import. Recoupement à la fin de chaque fenêtre : exécutions du banc égales aux envois inscrits (tours, refus du banc, constats) ; tout écart : arrêt, dépublication, rapport à Kris. Aucun envoi à la main ni « rejouer l'exécution ». **E-4 reste ouvert techniquement** : qui détient chemin et en-tête pendant une fenêtre peut envoyer sans compteur.

### 11.2 Membre de banc

`membre: { forme: 'sans_compte' }`, relu dans le nœud « Réglage du banc » avant publication, avec les motifs ancrés fixés au gel et le candidat en constante. `compte_test` est bloqué. Un constat (c) qui échoue sans identité est un arrêt, jamais une bascule.

### 11.3 O-3 : deux voies

| Critère | Voie A : fermer les cibles `eos.*` pendant les fenêtres S1 | Voie P : porter l'anti-recopie dans le candidat |
|---|---|---|
| version de comparaison S1 (D-338 : inchangée) | **non touchée** : ni candidat, ni `src\`, `candidat\`, `mesure\` | **touchée** : nouvelle empreinte de candidat ; contraire à D-338 sans nouvelle décision de Kris |
| banc | aucun changement de code | empreinte du candidat, requalification, réglage à reprendre |
| effort [E, jours-agent] | 0,75 à 1 : QUALYS 0,25 à 0,5 (X-3), lecture des cibles et fermeture 0,5 ; plus 0,25 à 0,5 de DEVOS si l'outil de fermeture manque [I] | 2,5 à 2,75 : DEVOS 1,5 [E `HYB-COMP`], QUALYS 0,75 à 1, SECURITY 0,25 |
| emplacement | libre après GraphRAG (10/12) | idem |
| « Appels » | non modifié, ni ses listes ; conduite d'« Appels » vers une cible dépubliée [I] | non modifié ; le module s'appuie sur les sources rendues par `C8…` à travers « Appels », transmission non vérifiée [D `GR-ESSAIS` §2 et §3] |
| dépendance à GraphRAG | **de calendrier** : accord, emplacement, `C8…` dépublié puis rétabli | **de calendrier et de preuve** : B-e non remplie [D] |
| effet sur la mesure | S1 mesuré cibles fermées ; sélection et aiguillage attendus lisibles, texte servi possiblement changé [I] ; à publier | repli possible retirant des éléments du `delta` d'où se lit le `fil` [I `HYB-COMP`] |
| risque principal | un échec de cible fermée compté comme refus ou erreur arrête la campagne (X-3) | date perdue |

**Recommandation [H] : voie A.** Elle respecte D-338 et coûte le moins. Elle n'est admise par SECURITY qu'avec les trois points suivants (SEC §8), sans quoi l'import reste bloqué.

1. Liste fermée des cibles `eos.*` atteignables par le candidat via « Appels » dans l'emplacement, avec leur état avant, relevée par un agent mandaté sous GO.
2. Moyen de les fermer sans modifier « Appels », ses listes ni un nœud gelé, écrit avec son rétablissement ; accord GraphRAG ; emplacement libéré.
3. Conduite X-3 écrite par QUALYS avant le gel et éprouvée hors ligne (§11.4).

Fermeture constatée par relecture avant publication ; maintenue sur toute la fenêtre ; tout contenu EOS ou graphe dans une sortie ou une trace : arrêt et dépublication. Rétablissement après dépublication du banc et constat qu'aucune exécution ne tourne, journalisé à part. Le candidat sans anti-recopie n'est servi à aucun lecteur hors banc. La republication de `C8…` après le 10/12 n'est couverte par aucune pièce lue ici (X-11) : à écrire dans le GO et à aviser par SECURITY.

### 11.4 Conduite d'un tour vers une cible fermée (X-3), à écrire par QUALYS

| Issue observée | Conduite proposée (position SEC §8) |
|---|---|
| échec de compétence absorbé par le candidat, sortie `statut: ok` | effet attendu de la fermeture ; tour compté, publié comme tel |
| `refus`, refus d'instance | arrêt, jamais rejoué |
| erreur | règle inchangée : deux consécutives arrêtent ; aucun `qualifierEchec` sans lecture du message |
| contenu EOS ou graphe rendu | arrêt : la fermeture n'est pas effective |

Dans aucun cas on ne rouvre la cible ni ne reformule l'appel. L'épreuve hors ligne se fait sous le harnais existant, candidat non modifié, cas inventés. Elle ne prouve pas la forme réelle de l'erreur sur l'instance [I]. **Si le harnais montre un arrêt probable de la campagne**, la voie A ne suffit pas : retour à ZEUS puis Kris, sans toucher au candidat ni à la garde.

### 11.5 Refus budgétaire provoqué, à 0 USD attendu

| Point | Exigence (SEC §9, QV §7) |
|---|---|
| mention au GO | « refus provoqué, résultat attendu du test », une seule requête, jamais rejouée ; sans la mention, il vaut arrêt de chantier |
| moment | après les constats (a), (b), (c) et BA-7, avant la campagne |
| identifiant | motif propre, ancré, distinct du premier constat et des cas, **valeur fixée au gel**, tenue hors dépôt avec les autres motifs ; `CONSTAT-S1-02` est aujourd'hui un voisin refusé [D `QUAL-HYB-APPEL` §4 et QV §7] |
| lot de gel | QUALYS ajoute le motif (55 identifiants admis deviennent 56 [D, puis calcul]) et éprouve admission et voisins refusés. Les motifs sont un réglage : aucun code de banc attendu [I] ; un besoin de code est un lot DEVOS signalé |
| requête | budget produit par `operateur_banc_s1.budget` à cumul 3,999999, tarif réel, `mesure_a` à l'envoi ; rien de fabriqué à la main |
| conforme | `erreur: "garde_budget_refus"` **et** aucune requête au modèle de rédaction dans l'exécution |
| coût | 0 USD attendu, non garanti : relevé et inscrit |
| autre issue | arrêt, pas de campagne, pas de second essai dans la fenêtre ; correction de `relever` : lot DEVOS, nouvelle empreinte, requalification, avis, et accord de Kris pour un nouveau constat |
| compte | état d'opérateur distinct ; **tour et coût reportés dans l'état de campagne** (130 tours, 4,00 USD) sans y reporter l'arrêt attendu ; moyen offert par le module existant [I] (X-12) |

### 11.6 Dépense : coupure effective à `4 - R`, tarif et AP-7

- **Réserve du candidat** [V harnais, QV §5] : `R = ((2E + 4000) × max(tarif entrée, tarif cache écrit) + 8000 × tarif sortie) / 10⁶`, E d'environ 6 900 à 7 100 jetons [E pour la recette], tarifs en USD par million de jetons ; soit R ≈ 0,018 × entrée + 0,008 × sortie quand le cache écrit ne dépasse pas l'entrée.
- La campagne s'arrête (`garde_budget_refus`, définitif) au premier tour dont le cumul inscrit **dépasse `4 - R`**. Une passe S1 incomplète donne « non mesuré » (R-15.9).
- **Tarif `gpt-6.2-sol` lu avant le GO** (entrée, sortie, cache écrit, `depuis`), puis R et `4 - R` écrits dans le texte. Tarif réel inconnu [I]. SEC §11 place la lecture sous GO ou la laisse à Kris : voir X-9.
- Avec la dépense haute attendue (3,6 USD [E]), la campagne ne va au bout que si **R <= 0,4**. R > 0,4 : retour à Kris avant import. R >= 4 : campagne impossible.
- Le lanceur transmet le tarif lu, jamais abaissé. Un tarif différent à l'exécution : R recalculé ; s'il passe au-dessus de 0,4, arrêt et retour.
- **AP-7, proposé [H], ouvert** : après les constats et 10 tours de campagne inscrits, `P = C + 97 × m`, où C est le cumul inscrit, constats compris, et m le coût moyen des 10 tours ; P estime le cumul après le 107e tour. `P <= 4 - R` : on poursuit. `P > 4 - R` : plus aucun envoi, retour à Kris. Le calcul avec le plus cher des 10 tours est publié à côté, sans valeur de seuil. La représentativité des 10 premiers cas de l'ordre fixé est [I]. Relever l'arrêt de 4,00 demanderait une nouvelle décision, un lot DEVOS, une requalification et un avis.

### 11.7 Garanties du lanceur S1 (lanceur non écrit : lot à mandater sous GO)

| N° | Critère vérifiable hors ligne, secret et destination fictifs |
|---|---|
| L-1 | envoie les seules requêtes gelées, empreinte vérifiée, ordre fixe, n'ajoute que `garde_budget` ; empreinte fausse : aucun envoi |
| L-2 | `autoriser`, `emettre`, état persisté (écriture atomique, hors dépôt) **avant** le POST ; `inscrire` puis persistance après chaque réponse |
| L-3 | état absent ou illisible après un premier envoi : refus de démarrer ; couple `en_cours` à la reprise : arrêt, coût à rapprocher ; aucune remise à `etatInitial` |
| L-4 | une seule instance ; état initial chargé des tours et coûts des constats |
| L-5 | un POST par requête ; aucune relance, bibliothèque HTTP comprise ; délai fixe supérieur au délai d'exécution du banc ; aucune redirection ; certificat vérifié |
| L-6 | 401, 403, réponse hors format, ou `campagne`, `id`, `passe`, `version` différents : arrêt ; refus du fournisseur déclaré `refus_externe: "fournisseur"` ; **tout refus du banc en campagne : arrêt** (plus strict que le §2.3) |
| L-7 | coût relevé à chaque tour avant `inscrire`, jamais 0 par défaut ; coût d'un tour refusé par la garde de reprise après un appel payé relevé aussi ; tarif lu, jamais abaissé ; AP-7 codée, ou appliquée avec son seuil écrit, comparée à `4 - R` |
| L-8 | aucun `qualifierEchec` sur `execution_candidat` sans lecture du message d'exécution ; un message portant un refus (dont `GARDE_BUDGET`) s'inscrit en refus |
| L-9 | secret, URL, chemin : hors dépôt, absents des journaux, de l'état, des sorties et des erreurs (objets d'erreur HTTP expurgés) |
| L-10 | envois seulement en fenêtre ; recoupement avec les exécutions en fin de fenêtre ; sorties hors dépôt figées sous empreinte avant toute lecture (R-9.3) |

Le lanceur ferme quatre limites de la garde (SEC §3) sans changer le banc : couple resté `en_cours`, état non persisté, renvoi après refus du banc, tarif non contrôlé. QUALYS le qualifie hors ligne, chaque arrêt éprouvé ; SECURITY contrôle les secrets avant publication (B-7).

### 11.8 Lots à mandater par ZEUS (aucun fait ici)

| Lot | Qui | Quand | Contenu | Effort [E] |
|---|---|---|---|---|
| Q-X3 | QUALYS | avant GO, local | conduite §11.4 écrite et éprouvée sous harnais ; critères touchés ou « non mesurés » sous voie A, écrits avant toute sortie S1 | 0,25 à 0,5 |
| Q-LAN | QUALYS | avant GO, local | plan d'épreuves du lanceur depuis L-1 à L-10, AP-7 et §11.5 ; épreuve du motif de constat de refus sur valeur provisoire | 0,25 |
| D-LEC | DEVOS | avant GO, lecture locale de fichiers nommés | le module opérateur permet-il L-2, L-3, L-4 ; quels outils existants ferment et rétablissent une cible, et lisent une exécution sans la sortie du webhook ; rapport des manques, sans code | 0,25 |
| D-LAN | DEVOS, QUALYS, SECURITY | sous GO | lanceur S1, qualification, contrôle des secrets | 0,75 à 1 ; 0,5 ; 0,25 |
| D-OUT (conditionnel) | DEVOS, QUALYS, SECURITY | sous GO | outil de fermeture ou de lecture manquant ; toute protection modifiée revient devant SECURITY | 0,25 à 0,5, plus contrôle |
| D-REL (conditionnel) | DEVOS, QUALYS, SECURITY | après constat non conforme | `relever`, réassemblage, requalification, avis | 0,5 |

Les deux retouches de QV §8 (R-1, espace ; R-2, notice) changeraient des empreintes qualifiées : [H] les différer après la campagne.

### 11.9 Critères ajoutés (v1.2)

| Id | Critère |
|---|---|
| V12-1 | avant import : B-1 à B-6 de SEC §12 établis, dont les trois points du §11.3 et le credential dédié |
| V12-2 | avant publication : B-7 à B-10 (lanceur qualifié et contrôlé ; banc relu : `sans_compte`, motifs, candidat en constante, authentification, inactif ; cibles fermées constatées ; seul le banc ajouté aux appelants du seul candidat S1) |
| V12-3 | avant campagne : constats (a), (b), (c), BA-7 ; refus provoqué conforme ; tarif lu, R et `4 - R` écrits, AP-7 fixée |
| V12-4 | après chaque fenêtre : recoupement sans écart ; après chantier : retour arrière du §3, cibles rétablies, relecture, credential révoqué |
| V12-5 | aucune fusion ni envoi de `eng/v2-releve` employé comme moyen d'import ; assemblage depuis l'arbre sous empreinte |
