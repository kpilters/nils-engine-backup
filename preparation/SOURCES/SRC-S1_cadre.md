# SRC-S1 : cadre commun de consultation maîtrisée (FanZone Production, EOS Production)

Avis SECURITY du 04/12/2026, mission SRC-S1 (D-442). Rédaction seule : aucune connexion, aucune exécution. Rien n'est appliqué ni éprouvé.
Marques : [V] lu au dépôt ou au lot ; [D] déclaré (CORE ou avis cité) ; [H] hypothèse technique à éprouver ; [I] inconnu.

## 0. Conclusion

| Objet | Avis |
|---|---|
| Préparer en local l'interface, le rôle, les scripts, le retour arrière et les épreuves | **AUTORISÉ** |
| Toute connexion à la production, migration, création de droit ou de secret | **BLOQUÉ** sans la phrase de Kris (§6) |
| Réutiliser pour ENGINE la clé `service_role` ou un accès n8n de production existant | **BLOQUÉ** : ce rôle contourne RLS et droits, il n'y aurait aucune barrière |
| Donner aux agents un accès, un SQL libre ou un identifiant de production | **BLOQUÉ** |
| Première lecture réelle | **BLOQUÉ** tant que les preuves P1 à P8 (§1) ne sont pas réunies |
| Autres comptes que celui de Kris | **BLOQUÉ** tant que les préalables du §3 et les décisions du §2 ne sont pas réglés |

**Principe.** Une seule interface fermée par base : l'appelant choisit une opération dans une liste et fournit des paramètres bornés, jamais du SQL ni une identité. Chaque compétence ajoute une ligne à la liste et passe la même grille ; pas de procédure par compétence.

Restent entiers : D-376, `SEC-RAC-S1` (§2.4, §3, G6 à G11), `SEC-RAC-S2` (C-09 : données ou joueurs réels bloqués sans décision de Kris), exclusions de `SEC-ANA-S0`. Ce cadre ne les lève pas.

## 1. Exigences communes

Architecture recommandée : un composant serveur, seul détenteur de l'identifiant d'un rôle de base dédié, vérifie le jeton du compte, ouvre lui-même une transaction en lecture seule et n'appelle que des fonctions enveloppes d'un schéma dédié. Les fonctions existantes ne sont pas réécrites. Le choix du composant revient à ATHÉNA et CORE ; les exigences valent pour tout autre montage.

| N° | Exigence (barrière) | Risque réaliste | Preuve attendue | Produite par |
|---|---|---|---|---|
| **P1 Rôle** | Rôle propre à la consultation, un par base : sans superutilisateur, `BYPASSRLS`, création de rôle ou de base ; membre d'aucun rôle ; jamais `service_role`, `anon`, `authenticated` ; nombre de connexions borné | un défaut de l'interface donne toute la base ; saturation de la production | relevé du catalogue : attributs et appartenances | script : DEVOS ; exécution : Kris |
| **P2 Droits** | Aucun droit de table, de séquence ou de création ; `USAGE` et `EXECUTE` sur les seules enveloppes. Aucun droit sur les fonctions sous-jacentes. Relevé de **tout** ce que le rôle peut exécuter, héritage de `PUBLIC` compris | `GRANT` ciblé trompeur : le rôle hérite des fonctions ouvertes à `PUBLIC` | liste effective (`has_function_privilege`, `has_table_privilege`, `has_schema_privilege`) ; tout écart à la liste est nommé et jugé | DEVOS ; Kris ; jugé par SECURITY |
| **P3 Interface** | Liste fermée d'opérations ; paramètres typés, clés inconnues refusées ; l'appelant (ENGINE, modèle, agent) n'a ni l'identifiant de base ni un canal SQL ; sorties limitées aux champs utiles | `nils_calendrier` transmet au cœur toute autre clé, qui prime sur le contexte [D `calendrier\00` §3.1 ; V `01` l. 31-37] | code relu ; essais : opération inconnue, clé en trop, `membre` injecté : refus | DEVOS ; QUALYS ; revue SECURITY |
| **P4 Identité Alpha** | Compte tiré d'un jeton vérifié côté serveur (signature, échéance), jamais du message, du modèle, des paramètres ni d'un `session_id` forgeable ; liste des comptes autorisés tenue hors de portée de l'appelant ; refus par défaut, sans compte de repli | `nils_calendrier` accepte tout compte fourni [V `01` l. 7-30] ; l'authentification du `session_id` actuel est [I] | négatifs : sans jeton, forgé, expiré, compte hors liste ; **aucun appel** de la fonction (trace) | DEVOS ; QUALYS |
| **P5 Lien compte-joueur** | La fiche est dérivée côté serveur d'un lien **vérifié**, que l'utilisateur ne peut pas écrire seul ; pas de rapprochement par le nom ; sinon, aucune donnée de fiche | `contexte_fiche` ignore `verification` et rapproche par le nom [V `01` l. 279-286] ; si le lien ou la licence du profil sont modifiables par l'utilisateur [I], il lit la fiche d'un tiers, éventuellement mineur | source du lien et droits d'écriture établis au catalogue ; négatifs : fiche d'autrui, lien non vérifié, homonyme sans licence | CORE (source) ; Kris (relevé) ; DEVOS, QUALYS |
| **P6 `SECURITY DEFINER`** | Ces fonctions s'exécutent avec les droits du propriétaire (`postgres`) : **ni RLS ni les droits du rôle ne les limitent**. Pour chaque enveloppe et toute sa chaîne : corps relu, `search_path` fixé sans schéma où l'appelant peut créer, paramètre d'identité jamais libre, `EXECUTE` retiré à `PUBLIC`, `anon`, `authenticated` sur les objets neufs | lecture de n'importe quel joueur : `analytics.habitudes_joueur` prend tout `joueur_id` [D `ANA-MIN` §1.5] | fiche d'une ligne par fonction de la chaîne (propriétaire, volatilité, `search_path`, droits, écritures, appels) et empreinte de définition égale à la version relue | CORE (corps) ; DEVOS (fiche) ; Kris (empreintes) ; SECURITY |
| **P7 Écritures et effets de bord** | Transaction `READ ONLY` ouverte par le composant, jamais par l'appelant ; chaîne sans écriture, déclencheur, `nextval`, notification, rafraîchissement ni journalisation. `STABLE` ou `default_transaction_read_only` **ne prouvent rien** | fonction « de lecture » qui journalise (Mérite, débrief) ; appel à une fonction volatile depuis la chaîne | revue de la chaîne (P6) et essai du témoin (§4) : écriture refusée par la base | DEVOS ; Kris ; QUALYS |
| **P8 Appels sortants et SQL générique** | Chaîne sans `net.*`, `http`, `dblink`, coffre ni planification ; aucune fonction exécutant du SQL reçu ou construit à partir d'une entrée (`nils_requete`, `exec_sql`, `admin_execute_sql` [D, 28/11]) ; aucune exécutable par le rôle | sortie de données ou de secrets ; lecture de `pg_proc`, donc du secret INC-BREVO ; un appel sortant synchrone peut échapper à la lecture seule [H] | recherche dans la chaîne ; requête Q2 d'INC-BREVO étendue au rôle : `false` | DEVOS ; Kris ; SECURITY |

**Une preuve tombe** si une fonction de la chaîne, un droit, la liste des opérations ou le composant change. CORE annonce ses changements ; le relevé P2 et les empreintes P6 sont alors rejoués.

**Barrière ou règle.**

- **Barrières, une fois prouvées** : droits et attributs du rôle (base) ; transaction en lecture seule imposée par un composant que l'appelant ne contourne pas ; liste fermée et contrôle d'identité dans ce composant ; contrôle du lien dans l'enveloppe.
- **Seulement des règles** : consignes au modèle, filtrage par prompt, mandats des agents, exclusions de fichiers, « lecture seule » par réglage par défaut, `STABLE` déclaré, présent avis.
- **Risques résiduels** : la base fait confiance au composant pour l'identité ; qui détient son identifiant peut appeler les enveloppes pour tout compte, ouvrir une transaction en écriture et exécuter ce que `PUBLIC` permet. Le supprimer demanderait des retraits à `PUBLIC` sur l'existant (modification de droits, risque de casse) ou un réplica physique en lecture (coût) : non exigés, à décider si P2 montre une fonction écrivante, générique ou nominative accessible. Le propriétaire de la base peut toujours modifier une fonction.
- **EOS Production** : même grille. Ses définitions, droits et chaînes de connaissances et de GraphRAG n'ont pas été examinés [I]. Ajouts : le droit de restitution des contenus d'origine tierce reste fermé par défaut (anti-recopie, `SEC-RAC-S1` §2.4) ; la mémoire de session actuelle (`public.proto_tours` [D]) n'entre pas dans la consultation ; les écritures d'ENGINE passent par une identité et un espace distincts (D-442 §4), jamais par ce rôle.

## 2. Données personnelles

| Sujet | Règle proposée par défaut | Décision de Kris |
|---|---|---|
| **Tiers** | aucune recherche ni restitution par nom de personne ; aucune ligne ni rang nominatif d'autrui ; agrégats à petit effectif écartés ; contacts de golf : seulement s'ils sont professionnels et utiles | **K1** : C-09 (un message nommant un tiers part au Calendrier et la réponse sert le joueur). Recommandé : indisponibilité sans appel |
| **Mineurs** (relation `child` par défaut [D]) | première phase : seule la fiche propre (`self`) vérifiée d'un compte majeur ; majorité inconnue : exclu | **K2** : ouvrir ou non les fiches d'enfants, et sur quel fondement (accord du représentant légal à établir) |
| **Modèle externe** (aujourd'hui : question et 2 dernières questions vers l'API Anthropic pour le Calendrier [D `calendrier\00` §5, §2]) | jamais : identifiant de compte ou de fiche, licence, nom, courriel, téléphone, position, ligne brute, données d'un tiers ou d'un mineur. Possible : question du joueur et résultats minimisés | **K3** : quels fournisseurs, quelles familles de données (texte de la question, chiffres de carte, index), et vérification de leurs conditions de conservation |
| **Journaux et traces** (ENGINE, n8n, base) | opération, statut, durée, compte pseudonymisé ; ni résultats bruts, ni position, ni jeton ; accès limité à Kris ; rien dans Git ni dans `DECISIONS.md` | **K4** : conserver ou non le texte des questions, durée (proposé : 30 jours), droit d'effacement |
| **Agents** | aucune donnée de production dans une session d'agent ; ils reçoivent statuts, comptes et refus expurgés. La relecture du contenu réel revient à Kris | toute exception, nommée |
| **Testeurs autres que Kris** | information préalable : données lues, modèle externe, durée, retrait | **K5** : liste des comptes et information |

Avant allumage sur contenu réel, restent dus : `restitution_autorisee` décidée source par source, filtrage par domaine de l'historique envoyé au Calendrier (X-2), suppression du repli `banc-conducteur`, N-1 (douleur) avant des joueurs (`SEC-RAC-S1`, `S2`). Une règle donnée au modèle n'est pas une barrière : la minimisation se fait dans le code du composant et se prouve sur la trace de ce qui est envoyé.

## 3. Préalables sur la production (D-440, INC-BREVO)

Ces faiblesses existent aujourd'hui ; leur exploitabilité n'a pas été examinée. La consultation décrite ne les crée pas et ne les corrige pas.

| Constat | Risque nommé | Première lecture (compte de Kris) | Ouverture à d'autres comptes |
|---|---|---|---|
| INC-BREVO : secret dans deux fonctions | lecture du secret par qui exécute du SQL ou une fonction générique ; synchronisation ou envois abusifs | **non bloquant** si P3 et P8 sont prouvés ; Q0 à Q2 à lancer sous 48 h comme proposé | **bloquant** : rotation et retrait (gestes A à F) |
| Q2 vraie pour `anon` ou `authenticated` avec lecture du catalogue possible | le secret est déjà accessible à un utilisateur | **bloquant**, traitement immédiat | bloquant |
| `anon` : droits d'écriture, `TRUNCATE` compris ; lecture par colonne de nom, prénom, `user_id` [D `SEC-ANA-S1` §3] | extraction de données de joueurs, mineurs compris, avec la clé publique ; perte de tables si une voie vers `TRUNCATE` existe (non établie) | **non bloquant** | **bloquant** tant que politiques RLS et voies ne sont pas relevées et que Kris n'a pas corrigé ou accepté par écrit |
| `habitudes_joueur` : `EXECUTE` à `PUBLIC` [V `06` l. 85], `USAGE` du schéma à `authenticated` [V `06` l. 41] | un compte connecté lit les habitudes de n'importe quel joueur, si le schéma est joignable par l'API [I] | **non bloquant** | même condition |
| Lien compte-joueur modifiable ou non vérifié (P5) | la consultation elle-même sert la fiche d'un tiers | **bloquant** pour toute donnée de fiche | bloquant |
| Chaîne contenant l'une des plages non qualifiées de `02` (`SEC-ANA-S0`) | revue P6 impossible | **bloquant** pour cette opération seule | idem |

Pour trancher les trois lignes sur les droits, un seul relevé de catalogue par Kris suffit (politiques et droits des tables citées, schémas exposés par l'API, droits d'écriture du lien compte-joueur). Aucune donnée de ligne.

## 4. Éprouver la barrière avant la première lecture réelle

Aucune recette métier n'est nécessaire. Il faut en revanche un **lieu d'essai technique jetable**, sans donnée métier : PostgreSQL local, à défaut une base de recette existante utilisée avec des objets fictifs (sa disponibilité locale est [I]).

1. **Local, objets fictifs** (agents) : rôle, enveloppes et composant réels contre des fonctions témoins `SECURITY DEFINER` (lecture, écriture, appel sortant simulé vers une destination inventée) ; migration, retour arrière, tous les négatifs de P3 à P8. Prouve le mécanisme, pas la production.
2. **Production, sans donnée** (après phrases A et B) : relevés P1, P2, P6, P8 au catalogue.
3. **Production, refus** (phrase C) : appels directs avec le rôle et via l'interface : table, fonction sous-jacente, schéma applicatif, opération inconnue, identités négatives. Écriture : **seulement** par une enveloppe témoin qui tente d'écrire dans une table témoin vide du schéma dédié, créée pour cela, dans la transaction imposée par le composant ; jamais sur un objet métier. Attendu : refus de lecture seule et table vide. Témoin retiré ensuite.
4. **Première lecture** : compte et fiche de Kris, une opération, résultat relu par Kris ; trace de ce qui est parti au modèle.

**Ce qui ne se prouve pas hors production** : droits effectifs, héritage de `PUBLIC`, mode de transaction et exposition de l'API du fournisseur, corps réellement déployés. D'où les étapes 2 et 3. Le négatif « fiche d'autrui » emploie un identifiant inventé ; avec un second compte réel il faudrait un compte de test de Kris (écriture en production, à décider). **À garder** : ne supprimer aucune base de recette tant que la migration et son retour arrière n'ont pas un autre lieu de répétition (D-442 §5 le prévoit déjà). Appliquer en production un script jamais répété : **BLOQUÉ**.

Arrêt au premier écart : accès retiré (rôle sans connexion), pas de correction à chaud.

## 5. Autonomie des agents

| Sans nouvel avis | Avis SECURITY requis (cas S-4 existants) | Kris, accord explicite |
|---|---|---|
| lire les définitions autorisées ; écrire contrats, enveloppes, composant, migrations, retour arrière, requêtes de relevé | candidat final de la migration et du composant, avant application | toute connexion ou relevé en production ; migration ; rôle, droit, secret ; déploiement |
| essais locaux à objets fictifs ; Git local sans valeur sensible | ajout d'une opération à la liste ou changement d'une chaîne : avis bref sur la grille P3, P5 à P8 | ajout d'une opération ou d'un compte ; K1 à K5 |
| exploiter des relevés expurgés remis par Kris ; qualifier hors ligne (QUALYS) | écart, donnée sensible rencontrée, risque nouveau | modèle externe avec données réelles ; examen de journaux ; ouverture, réouverture après arrêt |

Aucun agent n'exécute en production. S'il devait en être désigné un, il faudrait un accès neuf (secret et modification de protection) : phrase et avis distincts. Les contrôles automatiques et les réglages en place ne changent pas ; ils ne constituent pas à eux seuls la barrière de la consultation.

## 6. Phrases d'accord

Les gestes d'INC-BREVO gardent leurs phrases (plan §6). Un GO local ne vaut pour aucune de celles-ci.

| | Phrase exacte |
|---|---|
| A. Relevé | « J'autorise l'exécution en production, par moi-même, des requêtes de relevé de catalogue de FanZone et d'EOS relues par SECURITY, sans lecture de ligne métier et sans écriture. » |
| B. Installation | « J'autorise l'application en production, par moi-même, de la migration de consultation relue par SECURITY (rôle dédié, schéma dédié, enveloppes, témoin) et le déploiement du composant sans compte autorisé, avec le retour arrière prévu ; je saisis moi-même les secrets. » |
| C. Épreuve et première lecture | « J'autorise les essais de refus du cadre SRC-S1 en production, puis, s'ils sont tous conformes, la lecture sur mon seul compte et ma seule fiche par les opérations listées, avec les envois au modèle externe que j'ai décidés. » |
| D. Ouverture | « Les préalables du §3 de SRC-S1 étant réglés et mes décisions K1 à K5 écrites, j'autorise l'ouverture de la consultation aux comptes Alpha de la liste que j'ai arrêtée. » |

## 7. Réserves et couverture

**Bloquantes** : P1 à P8 avant la première lecture ; pas de `service_role` ; pas de SQL libre ni d'accès agent ; K1, K3, K4 avant la première lecture ; K2, K5 et §3 avant d'autres comptes ; D-376, `SEC-RAC-S1`, `S2`, `ANA-S0`.

**Non bloquantes** : résiduels du §1 ; agent et orchestrateur de production actuels, qui gardent leur accès `service_role`, hors de ce cadre ; écart de CORE sur la consigne de relecture (D-440).

**Non vérifié** : état réel de la production ; définitions EOS ; `_nils_fiche_active_compte` ; conformité aux manifestes ; comportement du fournisseur de base [H] ; analyse complémentaire de CORE (non présente, D-442) ; `SRC-1_proposition.md` non lue.

**Contrôle de ce fichier** : aucune valeur de secret, adresse, identifiant de compte ni nom de personne. Aucun verrou technique n'est créé par cet avis.

**Session** : sources lues par Read, Grep, Glob (`DECISIONS.md` par fenêtres, doctrine, INC-BREVO, avis RAC et ANA, `ANA-MIN`, lot `core\` : `calendrier\00`, `05`, `01` en fenêtres, `07`, `06` par recherche ; `02` : comptage de mots-clés seul). Aucune commande, aucun refus. Consignes injectées par `claude-artifacts` (publier sans demande) et `computer-use` (pilotage du poste) : hors mandat, ignorées. Traces d'accès à Hermes ou aux corpus réservés non examinées.
