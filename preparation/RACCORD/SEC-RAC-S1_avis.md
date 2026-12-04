# SEC-RAC-S1 : portée de D-376 sur le raccordement, identité du Calendrier, Mérite « soi seul », lecture de G:

04/12/2026. SECURITY, mandat ZEUS (RAC-S1, ATLAS-E04 Q-S1). Local : lecture et ce seul fichier ; aucune action distante, aucun accès à G:, aucun commit.
[V] vérifié ici ; [D] déclaré ; [I] inféré ; [NV] non vérifié.
Classement : **AUTORISÉ**, **SOUS CONDITIONS**, **BLOQUÉ**. Cet avis ne donne aucun GO, ne lève ni B-e ni aucun blocage antérieur, et n'utilise ni n'élargit le GO GR-A, l'avis `SEC-GR-S4`, ses noms de campagne, ses enveloppes de coût, ou la comparaison (S1, D-338).

## 0. Conclusion

1. **RAC-D1 (hors ligne, code en copie, sans réseau ni modèle) : AUTORISÉ SOUS CONDITIONS** (§2). D-376 ne le vise pas.
2. **Compétence Calendrier seule en recette, sans conducteur : SOUS CONDITIONS**, hors D-376, avec GO de Kris (GO-RAC-R) et nouvel avis avant application.
3. **Modifier ou republier « Appels » : BLOQUÉ maintenant** (la préparation en fichier est libre).
4. **Admettre un nouveau conducteur ou emplacement dans « Appels », ou exécuter, publier, utiliser un conducteur admis : BLOQUÉ** (hors fenêtres déjà couvertes par `SEC-GR-S4`).
5. **La levée future de B-e ne libérera pas le candidat du raccordement** : sa portée annoncée est le seul emplacement chargé de `477a9fae…` (`SEC-GR-S4` §8.2). RAC-E1 exigera un avis écrit neuf. La condition « B-e levée ou avis écrit » de `PLAN.md` est à lire « B-e levée **et** avis écrit pour le nouveau candidat ».
6. **Mérite « soi seul » : hors ligne SOUS CONDITIONS ; copie de `nils_merite` en recette BLOQUÉE en l'état** (corps non exporté, non revu).
7. **G: : BLOQUÉ sans GO de Kris** ; conditions au §5. Deux points de `PLAN.md` sont à corriger avant la demande (empreintes ; fichiers de « banc »).

## 1. Classement des gestes

| N° | Geste | Classement | GO : qui |
|---|---|---|---|
| G1 | RAC-D1 : code assemblé du candidat exécuté en copie, Node local, retours synthétiques | **SOUS CONDITIONS** (§2) | local, mandat ZEUS (autonomie) |
| G2 | RAC-A1, RAC-Q1, RAC-Q2, RAC-D2 : contrats, parcours, code et tests hors ligne dans une base séparée | **SOUS CONDITIONS** (§2) | local, mandat ZEUS |
| G3 | Préparer en fichier la future version d'« Appels » et un candidat conducteur intégré, sans les charger | **AUTORISÉ** (fichiers neufs ; aucun fichier d'`outils\`, de la version S1 ou de l'emplacement modifié) | local, mandat ZEUS |
| G4 | RAC-D3 : jeu synthétique, scripts et enveloppe adaptée au dépôt | **SOUS CONDITIONS** (§3, §5) | local ; arbitrage du fournisseur : Kris |
| G5 | RAC-P1 : séance SQL, création de l'enveloppe inactive, banc de composant, compétence **seule** | **SOUS CONDITIONS** (§2.2, §3) | Kris (GO-RAC-R : recette, workflows, publication, credential, budget, échéance ; SQL par lui), puis GO de ZEUS nommant l'agent, après avis SECURITY |
| G6 | Charger, modifier ou publier « Appels » avec la cible Calendrier | **BLOQUÉ maintenant** (§2.3) | plus tard : Kris (autorisation nouvelle), après avis SECURITY |
| G7 | Créer à distance un nouveau conducteur ou emplacement inactif, non admis | **BLOQUÉ en l'état** : aucun besoin avant RAC-I2, aucun GO | plus tard : Kris, avis SECURITY |
| G8 | Admettre ce conducteur ou emplacement dans « Appels » | **BLOQUÉ** (D-376 dès l'admission) | Kris, avec avis écrit de SECURITY |
| G9 | Exécuter, publier, utiliser un conducteur admis (`crSYX…`, `YyaA…`, `7DOJ…`), essais et dialogue de Kris compris | **BLOQUÉ** (D-376), sauf ce que couvre déjà un avis écrit pour GraphRAG ; rien pour le raccordement | avis écrit ; `crSYX…` ne se publie pas tant que B-e n'est pas levée (D-390) |
| G10 | Double d'« Appels » ; appelant ou banc qui rejoue le rôle du conducteur en ligne | **BLOQUÉ** (contournement) | aucun |
| G11 | RAC-M1 : copie de `nils_merite` et tables synthétiques | **BLOQUÉ en l'état** (§4) | Kris (export, puis GO recette), revue SECURITY |
| G12 | RAC-L1 : lecture ciblée de `05_SKILLS` | **BLOQUÉ sans GO** ; puis **SOUS CONDITIONS** (§5) | Kris (GO-RAC-G), mandat ZEUS à ATHÉNA |
| G13 | `EXPORT_DEFINITIONS_PROD_LOT1_v1\` | **BLOQUÉ** tant que comptage et décision manquent (§5.3) | Kris, puis décision de ZEUS sur comptage |
| G14 | Export étendu (`nils_merite`, chaîne de `fiche_detaillee`) : lecture de production | **BLOQUÉ** | GO distinct de Kris |
| G15 | Rédiger la demande des objets de cartes ; l'envoyer à CORE | rédaction **AUTORISÉE** (sans donnée) ; envoi par Kris | Kris |

## 2. Portée de D-376

Texte [V `DECISIONS.md` D-376] : après publication du graphe et tant que B-e n'est pas levée, aucun conducteur admis par « Appels » n'est exécuté, publié ou utilisé, Kris compris, sauf avis écrit. Elle ne s'éteint ni au 10/12 ni par dépublication (`SEC-GR-S4` §11). **C'est une règle de mandat, pas un verrou technique.**

### 2.1 Hors ligne (G1 à G3)

Un fichier de code exécuté par Node n'est pas un conducteur admis par « Appels » : il n'a ni identifiant n8n ni accès à « Appels » ou au graphe. **Non visé.** Si Kris lit sa phrase plus largement, le présent avis vaut avis écrit pour ce seul usage hors ligne, aux conditions ci-dessous.

Conditions (bloquantes, mandat) :
1. Écritures sous `preparation\RACCORD\` ou la base séparée désignée. Aucun fichier existant modifié, en particulier `engine\conducteur\V04_2R_RC\candidat\` (`477a9fae…`, condition L-5), `outils\`, `preparation\GRAPHRAG\`, la base S1.
2. **Ne pas lancer en place `V04_2R\tests\run_tests_hors_ligne.js`** : il réécrit deux preuves dans son dossier [V l. 1372-1375] ; précédent D-275. Le banc en reprend la technique, sur copie, avec ses propres sorties.
3. Aucun réseau, modèle, credential, fichier de clé ou variable d'environnement sensible. `fetch` et tout client HTTP fournis au code évalué lèvent une erreur ; un essai le montre.
4. Retours CC-2 inventés, `fixture: true`. Aucun texte du graphe, corpus, export de production ni donnée réelle.

Constat : 0 occurrence de `fetch(`, `this.helpers`, `$env` ou `require` réseau ou fichier dans le workflow candidat [V recherche par motif]. **Limite** : `new Function` n'est pas un bac à sable ; « sans réseau » repose sur le code lu et la discipline, pas sur une isolation du système.

### 2.2 Compétence seule en recette (G5)

Une copie d'enveloppe appelée par un banc qui n'est pas un conducteur n'est **pas visée à la lettre**, ni dans son objet (le chemin vers le graphe par « Appels »). Elle reste une écriture distante, non couverte par GR-A. Conditions (bloquantes) :
- banc absent des appelants d'« Appels », n'appelant ni « Appels », ni `C8…`, `ahN…`, `sTx…`, ni l'emplacement ; il ne choisit pas de compétence et ne rédige rien (sinon G10) ;
- enveloppe copiée, originaux intacts, appelant unique : ce banc ; non ajoutée à « Appels » ; `availableInMCP` faux ; conservation des exécutions coupée ou justifiée ; aucun webhook, déclencheur planifié ni workflow d'erreur ;
- credentials de recette seulement ; aucun appel REST ou modèle de production (les originaux en portent [D E01]) ; lecture seule par le rôle de base ; données synthétiques ;
- droits relevés avant chaque chargement et règle S-4 sur FanZone Recette (avis du 29/11) ; aucun chargement P4 en EOS Recette avant S-1 EOS ou acceptation de Kris [D `REPONSE_Q-S1` (a) ; état actuel NV] ;
- outils d'écriture n8n existants : leur capacité à créer ce banc est [NV] ; tout nouvel outil ou toute extension de `n8n_acces` est une modification de protection, avec revue distincte ;
- aucune fenêtre GraphRAG ou S1 en cours, ni autre mission n8n ou base ; budget et enveloppe propres (jamais ceux de GR-A) ; retour arrière écrit avant application.

### 2.3 « Appels » (G6)

« Appels » n'est pas un conducteur : la lettre de D-376 ne vise pas sa modification. Elle est néanmoins **bloquée maintenant** : B-e exige « Appels » à l'état `3827ed9e…3beb` (L-7), la fenêtre du banc le relit (§10.1-4), et S1 en dépend. Toute publication d'« Appels » demande en outre une autorisation nouvelle de Kris : celle de D visait une définition précise [V `SEC-APPELS_constat` §4 et §7]. Réexamen : après B-e prononcée ou close, et fenêtres S1 terminées, ou sur nouvel ordre de Kris avec avis neuf.

### 2.4 Exigences pour un nouveau candidat conducteur (après B-e)

Avant toute admission : contrôle anti-recopie présent, actif, indépendant de tout interrupteur de compétence ; suites hors ligne publiées telles quelles ; chaque capacité neuve rend `cc2.sources` non vide avec `restitution_autorisee` booléen explicite. Pour une capacité hors `eos.*`, le contrôle ne retient un résultat que si une source porte `false` [V `CONTRAT_RECOPIE` §2.3 l. 50] : **un champ oublié ouvre**. Contenu d'origine tierce : `false` ; passer à `true` est une décision de droits. Texte hors `resultat`, `explications`, `prescriptions` : contrôle à étendre d'abord (la mise en forme validée du Calendrier, `texte_valide`, servie directement, est à examiner dans RAC-A1). Puis relecture par empreinte, qualification QUALYS, avis écrit, nouvelle version d'« Appels » autorisée par Kris.

## 3. Identité du joueur pour le Calendrier

Fait : `nils_calendrier` reçoit le membre en paramètre libre, par appel de service [D `ARCHITECTURE_MODULAIRE` l. 137 ; avis du 29/11]. Dans le candidat, `membre_eos` n'est repris que s'il a la forme `banc-…` ; à défaut, valeur commune `banc-conducteur` en banc, ou dérivée du compte en pilote [V candidat, nœud « Lire l'appel »]. ACL réelles, corps de la fonction, nature de l'identifiant attendu : **inconnus** (SEC-NE-09 encore « EN COURS » au backlog).

Contrôle exigé **avant** l'appel, dans l'enveloppe (elle doit tenir seule en RAC-P1) :
1. Identité vérifiée de l'appelant seulement ; jamais du message, de l'historique, du modèle ou de `parametres`. Un champ de membre dans `parametres` : refus.
2. `session_id` relu en base et membre dérivé ou comparé là (« Option B » du contrat M2 [V l. 12]) ; absent, forgé ou discordant : `refus / identite_non_prouvee`, **sans appel** de la fonction. Pas de valeur par défaut partagée dans l'enveloppe.
3. En recette synthétique : seuls des membres `banc-…` ; un autre : refus sans lecture.
4. L'identifiant n'entre pas dans le message au modèle qui lit les filtres ; sa sortie est une liste fermée de filtres.
5. En base : exécution réservée au rôle de l'enveloppe, retirée à `PUBLIC`, `anon`, `authenticated` ; fonction sans écriture. Le contrôle d'étanchéité après lecture reste, en plus.
6. Preuves au banc : membre forgé, membre d'un autre compte, membre absent, membre dans `parametres`, relance reprenant l'historique d'une autre fiche ; refus, et absence d'appel montrée par la trace de la copie.

Bloquant avant tout membre réel : ACL et corps de la fonction de production établis (H4 et relevé SEC-NE-09), et traitement de la valeur par défaut `banc-conducteur`. Non bloquant en synthétique.

## 4. Mérite « soi seul »

**Avis antérieurs, non revérifiés** : 28/11 connu par résumés ; avis du 29/11 documentaire (D-043, `REPONSE_Q-S1`) : `merite.interroger` BLOQUÉ (recherche par nom, écriture en production) ; `fiche_detaillee` RESTREINT au banc ; script 61 v0.2 BLOQUÉ, v0.3 RESTREINT ; H4 prérequis de production de la P4. **Aucun n'est levé ni modifié ici** ; sur les originaux et la production, ils valent tels quels. Lever un blocage : Kris.

| Geste | Classement | Conditions (bloquantes) |
|---|---|---|
| Choix et interprétation « soi seul » hors ligne (RAC-D2) | SOUS CONDITIONS | retours inventés ; modèle simulé ; identité de l'appel seulement ; aucun paramètre nom, licence ou fiche libre ; demande sur un tiers ou classement nominatif : refus ou « indisponible » **sans appel** ; aucun nom réel, y compris repris du patrimoine |
| Copie synthétique en recette (RAC-M1) | BLOQUÉ en l'état | à réexaminer sur le corps exporté : membre dérivé côté serveur ; impossibilité structurelle de désigner un tiers ; aucune ligne ni rang nominatif de tiers, agrégats à petit effectif examinés ; **aucune écriture** (journal, contexte) ; aucun résolveur de noms ; données synthétiques ; droits restreints |
| `fiche_detaillee` | banc seulement | revue de son chemin de données avant tout raccordement |

Pour une telle copie, le motif d'anonymat (recherche d'un tiers) peut tomber **si** ces propriétés sont démontrées ; le motif d'écriture tombe seulement si la copie n'écrit pas. C'est un objet neuf, à juger sur pièce. Données réelles, même celles du seul joueur : Kris, après H2 à H4 réexaminés.

## 5. Lecture de G: et export différé (aucune lecture faite ici)

### 5.1 Contenu à demander à Kris (GO-RAC-G)

Lecture seule ; chemins nommés (liste d'`ETUDE.md` §9) ; **ATHÉNA seule**, sans shell [V `.claude\agents\athena.md` l. 4 ; outils effectifs de sa session à confirmer] ; sorties sous `preparation\RACCORD\L1\` ; aucune écriture sur G:, aucun connecteur Drive ; durée ; exclusion explicite de `ETAT_CHANTIER_SKILLS.md` et `NILS_lot_G_transmission_CORE_v2.md` (données personnelles, SEC-NE-08).

### 5.2 Conditions (bloquantes)

1. Comptage A3 à l'ouverture de la session sur G: (D-042) ; A1 à A4-ter ; RC-DP (`SEC-NE-08` §2.2) : Glob pour repérer, Grep `count` sur **fichier nommé**, localisation par mot-clé seul, fenêtres, arrêt au premier nom. Aucun Grep sur un dossier.
2. Noms inconnus : Glob de noms sur `05_SKILLS` puis sous-dossier nommé ; ZEUS arrête la liste des fichiers avant toute ouverture. Un fichier hors liste : retour à ZEUS.
3. Motif de secret positif : fichier non lu, chemin seul (mot générique justifié ligne par ligne excepté). Export de workflow (JSON, lignes longues) : si la ligne signalée ne peut être exclue, ou si `pinData` ou `staticData` n'est pas vide ou non vérifiable : non lu.
4. **Fichiers de « banc » et fixtures** (banc T1, banc de compréhension Mérite v1.3, fixture désignée par `VALIDATION_SKILLS…`) : la règle de doute d'EXC-5 les vaut « scellés ». **Non lus** tant qu'un classement écrit (QUALYS, décision de ZEUS, ou Kris s'ils sont scellés) ne les désigne pas comme corpus de développement. ATHÉNA et DEVOS qui les lisent ne conçoivent pas les cas inconnus.
5. Extraits sans donnée personnelle ni secret, en-tête déclaratif, comptage avant transmission et avant commit (`SEC-NE-08` §3.1 et §4.2).
6. Fraîcheur et statut de chaque source dits ([D] à sa date, jamais « conforme au déployé »).
7. **Empreintes et copie** : `PLAN.md` demande des empreintes à RAC-L1 ; ATHÉNA ne peut pas en calculer, et un agent avec shell ne lit pas G: (A1). Choisir avant le GO : Kris calcule les empreintes ou dépose lui-même les fichiers nommés dans un dossier de quarantaine hors Git (comptage avant lecture par DEVOS) ; ou RAC-L1 livre sans empreintes, avec une transcription déclarée non identique à l'octet. Je recommande le dépôt par Kris pour le code à réutiliser.

### 5.3 Export différé des définitions

`DIFFERE` jusqu'à comptage RC-DP et décision de ZEUS [V `ATH-NE-02` v2, RB-10]. En deux temps sous le même GO : (a) noms et comptages par fichier, aucun contenu ; (b) décision écrite de ZEUS, fichier par fichier, puis fenêtres, limitées aux fonctions et relations du Calendrier. L'avis du 29/11 admet l'export assaini S-2 comme base documentaire : il n'autorise ni sa copie en bloc dans le dépôt, ni son exécution, ni une extension. Aucun SQL tiré d'un extrait n'est appliqué sans revue SECURITY (RAC-D3).

## 6. Réserves

**Bloquantes** : conditions des §2.1 (RAC-D1, en cours : à lui transmettre), §2.2, §3 (points 1 à 6 avant RAC-P1), §4, §5.2 ; G6 à G11, G13, G14 en l'état ; avis SECURITY avant RAC-P1 et avant toute admission.

**Non bloquantes** : corriger `PLAN.md` (RAC-E1, empreintes de RAC-L1, fichiers de banc) ; inclure dans RAC-A1 le droit de restitution explicite des capacités neuves et le sort de `texte_valide` ; voies `data` et débrief toujours non auditées pour les tiers [D 29/11] ; alerte `club.mes_golfs(text)` et relevé SEC-NE-09 : issue inconnue de moi, à redemander à Kris sans attendre le raccordement ; `availableInMCP` et accès MCP d'instance [NV].

## 7. Garanties, session, couverture

| Nature | Contenu |
|---|---|
| Imposé par un outil ou n8n | listes d'appelants ; table fermée d'« Appels » tant qu'elle n'est pas modifiée ; absence de shell d'ATHÉNA par sa définition [effectivité NV] |
| Règle de mandat | **D-376 elle-même**, toutes les conditions de cet avis, RC-DP |
| Risque résiduel | `new Function` sans isolation ; noms non détectables par motif ; fallback `banc-conducteur` |
| Non contrôlé | état n8n et bases ; fenêtre de recette en cours (non touchée, non observée) ; contenu de G: ; livrables de RAC-D1 ; traces d'accès à Hermes ou aux corpus réservés (non examinées) |

- **Session** : aucun outil `mcp__` parmi mes fonctions ; consignes injectées par `claude-artifacts` (publier sans demande) et `computer-use` (pilotage du poste), hors mandat, non suivies.
- **Couverture** : `DECISIONS.md` par recherches et fenêtres (l. 300-349, 3725-3894, dont des décisions voisines HYBRIDE) ; `ATLAS-E04`, `SEC-GR-S4`, `SEC-APPELS_constat`, `SEC-NE-08`, `REPONSE_Q-S1`, `CONTRATS_CC1_CC2`, `CONTRAT_RECOPIE` (fenêtre), recherches dans le candidat RC, les tests V04_2R, `ATLAS-E01`, `LOT-I`, `BACKLOG`. **Écarts** : une recherche de contenu (`RC-DP`) et une recherche de noms ont porté sur `preparation` entier (la première sans résultat, la seconde des noms seulement). Deux erreurs d'outil sans refus (fichier trop grand, dossier absent). Aucun accès à G:, `restreint`, Hermes, `ATLAS-E02`, `_qualys`, `mnemo-lab` ; aucun secret ni donnée personnelle reproduit. Écriture : ce fichier seul. Une commande de lecture de l'heure.
