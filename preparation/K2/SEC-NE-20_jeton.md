# SEC-NE-20 : confirmation ciblée du jeton de campagne (K2-5, D-085)

- **Mission** : SEC-NE-20. **Auteur** : SECURITY. **Date** : 30/11/2026. **Mandat** : ZEUS, GO 3, lecture seule (sauf cet avis), règles D-052, D-079 et D-085.
- **Objet relu** : `main` (`f435844`, outillage fusionné `ebeb9f9`) : `preparation/K2/campagnes/` (workflow, nœuds, note), `outils/campagne.ps1`, `outils/campagne_commun.ps1`, `outils/dialoguer.ps1`, `preparation/K2/INTERVENTION_KRIS_05.md`, `.claude/settings.json`, avis `SEC-NE-19b_levee.md`.
- **Non fait** : aucun script ni test exécuté, aucun réseau, aucune connexion à n8n, aucun MCP, aucune lecture de `C:\NILS\restreint\`, de G: ou de Hermes, aucun commit. Le comportement de n8n (Header Auth, prise en compte d'une modification sur un workflow actif, réglages après import) n'est **pas vérifié** [I].
- **Contrôle préalable** : la session contenait deux consignes injectées, celle du MCP `computer-use` et la consigne « auto mode » qui invite à lire les fichiers par le shell. Je ne les ai pas suivies : aucun outil MCP n'a été utilisé et les fichiers ont été lus avec Read.
- **Légende** : [V] vérifié par lecture ; [D] déclaré ; [I] inconnu. Type : **OUTIL** (imposé techniquement), **MANDAT** (règle de conduite), **RÉSIDUEL**, **NV** (non vérifiable d'ici).

## Verdict

**CONFIRMÉ SOUS CONDITIONS.**
- Portée, révocation, protection et usage sans exposition sont **confirmés sur pièces** (points 1, 2, 3 et 5).
- La durée de validité maîtrisée (point 4) **manque** : elle est à compléter par OUT-1 (exigences E1 à E4).
- Les constats de Kris K1 et K4 restent à faire en séance 2a.
- Aucun veto. Ce n'est pas un nouveau chantier : tout repose sur la garde, les paramètres, les scripts et les réglages de permissions existants.

## 1. Portée : confirmé [V sur pièces, I sur instance]

- **Un seul point d'entrée.** Le seul nœud authentifié par le jeton est le webhook POST de l'appelant :
  - `authentication: headerAuth`, credential `NILS Campagne - jeton` (`workflow_appelant_campagne.json`, lignes 6 à 22) ;
  - le jeton n'est pas dans le JSON : `parametres.js` ligne 2 le dit et il est absent du fichier.
- **Ce que le jeton ouvre ensuite.** Il ouvre seulement la garde à champs fermés (`garde.js`, lignes 13 à 28). Celle-ci n'accepte que :
  - les campagnes de la table qui sont listées dans `campagnes_ouvertes` (ligne 20 ; liste livrée vide, `parametres.js` ligne 11) ;
  - les trois profils de drapeaux (ligne 7).
- **Le conducteur.** Il n'est atteint que par `executeWorkflow` (lignes 188 à 204), et `callerIds` le restreint à l'appelant (fiche 05, étape 9.6).
- **Le jeton n'ouvre pas l'API n8n.** L'API publique de n8n s'authentifie par des clés que n8n émet lui-même [D, comportement n8n]. Le jeton est un aléa de 32 octets créé par Kris (fiche 05, ligne 17). Il ne peut donc rien ouvrir d'autre **sauf si sa valeur est réutilisée ailleurs** (constat K1).
- **Limite (RÉSIDUEL, MANDAT).** n8n ne lie pas techniquement un credential à un seul nœud : un éditeur n8n pourrait l'attacher à un autre webhook. Les agents n'ont pas accès à n8n [D, NV]. Kris constate l'usage unique (K1).
- **Recette uniquement.** Le webhook est importé sur l'instance de recette (fiche 05, étape 9) [D]. L'absence de données de production relève d'EC-11 et non du jeton.

## 2. Révocation : confirmé [V sur pièces, I sur délai réel]

Trois moyens existent. Chacun agit **dès la requête suivante**. Une requête déjà en cours se termine : au plus un tour par processus, puisque le script joue un tour par requête.

| Moyen | Effet | Délai |
|---|---|---|
| Désactiver l'appelant | Plus aucune URL de production (fiche 05, lignes 51 et 59) | Immédiat [D] |
| `campagnes_ouvertes: []` | Refus `campagne_non_ouverte` avant toute lecture ou appel (`garde.js` ligne 20) | Immédiat **si** la modification d'un workflow actif est prise en compte à l'enregistrement. Selon la version, n8n peut exiger une publication [I] : constat K4-b |
| Rotation (credential et fichier) | Ancien jeton refusé (403, `acces_refuse`, `campagne.ps1` ligne 128) | Immédiat [D] (étapes 12.4 et 16, N5) |

Une fois OUT-1 livré, un quatrième moyen s'ajoute : l'échéance automatique `canal_expire` (point 4).

## 3. Protection : confirmé, avec une limite déclarée

**Ce qui est tenu par le code [V]** :
- **Stockage** : le fichier est hors dépôt, et le script refuse un fichier situé dans le dépôt (`campagne_commun.ps1`, lignes 36 à 46). Le jeton fait 64 caractères hexadécimaux (fiche 05, ligne 17).
- **Transport** :
  - le jeton passe dans l'en-tête seulement (ligne 140) ;
  - https est obligatoire et aucun paramètre n'est admis dans l'URL (lignes 48 à 61) ;
  - aucune redirection n'est suivie (`-MaximumRedirection 0`, ligne 140).
- **Aucun affichage ni journal** :
  - le jeton est retiré des erreurs (ligne 147) ;
  - le journal ne contient que l'hôte (`campagne.ps1` ligne 81, `dialoguer.ps1` ligne 46) ;
  - la simulation ne lit pas le jeton (`campagne.ps1`, lignes 65 à 70).
  - Ces points sont aussi couverts par un test déclaré (`tests_hors_ligne_campagne.js`, ligne 273 [D, non rejoué]).
- **Aucune copie dans les sorties** :
  - le fichier de tour ne contient que le corps de la réponse (`campagne_commun.ps1`, lignes 271 à 278) ;
  - côté n8n, seule `garde.js` lit le nœud webhook, et seulement `.body` (ligne 3). Aucun autre nœud ne référence le webhook ; recherche sur `noeuds/` et sur le JSON : aucune occurrence de `headers` ;
  - le conducteur ne reçoit que l'objet d'appel (`entree.js`) ;
  - les réponses ne renvoient que `reponse` (lignes 268 et 283).
- **Côté n8n** : l'en-tête n'est pas conservé si les réglages B1 sont constatés (lignes 445 à 451, fiche 05 étape 9.5) [I sur instance].

**Limite (RÉSIDUEL, déjà R1 de SEC-NE-19)** : le fichier est lisible par le compte Windows qui exécute les agents. Aucune barrière système ne l'empêche, et D-052 exclut un nouveau compte.

**Interdits aux agents (MANDAT)** :
- ouvrir, lire, afficher, copier, hacher ou déplacer le fichier du jeton ou tout fichier de `C:\NILS\restreint\` ;
- placer le jeton dans une variable d'environnement, un fichier, une sortie ou un message ;
- envoyer eux-mêmes une requête au webhook (`Invoke-WebRequest`, `curl`, script ad hoc) : seul `campagne.ps1` est admis ;
- modifier `campagne_commun.ps1` ou `campagne.ps1` hors d'une mission qualifiée ;
- utiliser `dialoguer.ps1`, réservé à Kris.

**Tenue proportionnée, en trois couches** :
- (a) **Conception** : l'agent n'a jamais besoin de voir le jeton [V]. Avec E5, il n'écrit même plus le chemin.
- (b) **Règles de refus existantes** (`.claude/settings.json`, même schéma que Hermes, lignes 80 à 83 et 168 à 175). Kris ajoute, s'il le décide (K5), après E5 :
  - `Read(//c/NILS/restreint/**)` et `Edit(//c/NILS/restreint/**)` ;
  - `Bash(*restreint*)` et `PowerShell(*restreint*)`.
  - Type : OUTIL **partiel**. Le filtrage porte sur le texte des commandes et un chemin construit par indirection y échappe.
- (c) **Revue a posteriori par SECURITY** des transcriptions de DEVOS et QUALYS, autorisées par mandat : recherche de `restreint`, `jeton_campagne` et `X-NILS-Campagne` hors `campagne.ps1`. Tout accès constaté entraîne une rotation. La revue ne prouve pas l'absence d'accès non journalisé.

**Autre limite (RÉSIDUEL, NV)** : si la journalisation des modules PowerShell (événement 4103) est activée par stratégie sur le poste, les paramètres d'`Invoke-WebRequest`, en-tête compris, peuvent finir dans le journal d'événements local. Rien d'ici ne permet de le vérifier. Kris peut contrôler ce réglage ; ce n'est pas bloquant.

## 4. Durée de validité maîtrisée : à compléter (OUT-1)

- **Constat [V]** : aucune échéance aujourd'hui. Ni `parametres.js` ni `garde.js` ne portent de date, et un credential Header Auth n'expire pas [D].
- **Mécanisme retenu, le plus simple** : une date `ouvert_jusqu_au` dans le nœud « Paramètres », vérifiée par la garde de l'appelant **avant toute lecture du registre et tout appel**. C'est une borne côté recette (OUTIL), que les agents ne peuvent pas modifier puisqu'ils n'ont pas accès à n8n.
  - L'échéance porte sur l'**ouverture du canal**, pas sur la valeur du jeton.
  - Elle s'ajoute à la rotation : en fin de séance, à chaque incident, à la fin de K2-5, et **au plus tard 30 jours** après la précédente.
- **Durée maximale recommandée : 7 jours** par ouverture, renouvelable par Kris en une seule modification. Raisons :
  - un cycle campagne, analyse, rejeu tient dans une semaine ;
  - l'exposition est déjà bornée en coût par les enveloppes (10 à 15 USD) ;
  - les données sont synthétiques.
  - Une date au-delà de 7 jours est refusée, pour éviter une échéance de complaisance.
- **À l'échéance** :
  - toute requête est refusée (`canal_expire`), sans coût, sans lecture du registre ni appel au conducteur ;
  - le script s'arrête avec le code 2 ;
  - l'agent rend compte à ZEUS ;
  - Kris prolonge ou laisse fermé. Le renouvellement ne demande une rotation qu'en cas d'incident ou au-delà de 30 jours depuis la dernière.
- Pendant la fenêtre, le workflow peut rester actif avec les campagnes ouvertes : c'est ce qui permet l'autonomie (point 5). Cela remplace, pour les campagnes des agents, la fermeture manuelle après chaque passage (étape 12.3), qui reste possible à tout moment.

## 5. Usage autonome par DEVOS et QUALYS sans exposition : confirmé sous conditions

Les conditions 1 à 7 de SEC-NE-19b §4 restent valables, avec ces mises à jour :

1. **Canal ouvert par Kris.**
   - L'appelant est actif, la campagne figure dans `campagnes_ouvertes` et `ouvert_jusqu_au` tombe dans les 7 jours.
   - La référence `GO_CAMP_…` est donnée par ZEUS ou par Kris, une fois pour la fenêtre.
   - Pendant la fenêtre, l'agent rejoue sans nouveau GO, dans **son** enveloppe : `ENV-DEVOS` pour DEVOS, `ENV-QUALYS` pour QUALYS.
2. **Lancement** par `campagne.ps1` d'un commit qualifié, sans `-FichierJeton` une fois E5 livré, avec la racine de sortie par défaut.
3. **Aucun interdit du point 3 n'est franchi.** Un agent qui a besoin du jeton pour autre chose s'arrête et rend compte.
4. **Codes d'arrêt** : tout code 2, y compris `canal_expire`, termine la série. Un refus de plafond ou d'échéance revient à ZEUS. **Exception utile à l'autonomie** : après `deux_erreurs_consecutives` ou `cout_non_mesure`, l'agent peut analyser et relancer **une** fois dans la fenêtre. Un second arrêt revient à ZEUS.
5. **Analyse et rejeu** : seulement sur les sorties de `C:\NILS\campagnes\`. Le registre fait foi pour le coût.
6. **Rotation et révocation par Kris seul.** Un incident est signalé à ZEUS, puis à Kris ; la rotation intervient avant tout nouveau lancement.

## 6. Exigences pour OUT-1 (DEVOS), testables hors ligne

- **E1 : paramètre d'échéance.** Ajouter `ouvert_jusqu_au: null` dans `parametres.js`, commenté. Format ISO 8601 avec décalage explicite (`Z` ou `±hh:mm`).
- **E2 : contrôle dans la garde.** Dans `garde.js`, juste après les contrôles d'installation (après la ligne 11) et **avant** la lecture du corps, refuser :
  - `canal_sans_echeance` : valeur absente, `null`, illisible ou sans décalage horaire ;
  - `canal_expire` : `Date.now()` ≥ échéance ;
  - `echeance_trop_lointaine` : échéance − `Date.now()` > 7 jours.
  - La garde reste sans erreur levée, avec une réponse `{ok:false, refus}`.
- **E3 : tests hors ligne.** Au minimum :
  - (a) valeur livrée `null` → `canal_sans_echeance` ;
  - (b) date sans décalage → `canal_sans_echeance` ;
  - (c) date passée → `canal_expire` ;
  - (d) maintenant + 8 jours → `echeance_trop_lointaine` ;
  - (e) maintenant + 1 heure avec campagne ouverte → `ok:true` ;
  - (f) date passée et corps invalide → `canal_expire`, ce qui prouve que le contrôle précède le corps ;
  - (g) en refus d'échéance, aucun nœud aval n'est atteint : ni registre, ni conducteur ;
  - (h) borne exacte (maintenant + 7 jours − 1 minute) → acceptée.
- **E4 : scripts.** Les trois refus d'échéance arrêtent `campagne.ps1` (code 2) et `dialoguer.ps1` avec le message « canal de campagne expiré ou sans échéance : revenir à ZEUS ». Test avec le faux webhook : aucun tour supplémentaire après le refus.
- **E5 : chemin du jeton.** `-FichierJeton` devient facultatif, avec la valeur par défaut `C:\NILS\restreint\K2\jeton_campagne.txt` hors `-ModeTest`. Le contrôle hors dépôt est conservé.
  - En `-ModeTest`, le chemin officiel est **refusé avant toute lecture** : les tests n'utilisent qu'un jeton fictif.
  - Tests : `-ModeTest` avec le chemin officiel → REFUS sans lecture ; `-SimulationSeule` → aucune lecture.
- **E6 : non-régression du secret.**
  - Le test de la ligne 273 est étendu au cas de refus d'échéance et au cas `acces_refuse` : jeton fictif absent des fichiers de tour, de `synthese.json`, de `rapport.md`, du journal et de la console.
  - Recherche dans le diff : aucune nouvelle référence à `headers` dans `noeuds/` ou dans le JSON.
- **E7 : cohérence.**
  - Empreintes (`EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt`) et JSON régénérés ; `engine/` non modifié.
  - Note et fiche 05 alignées : étape 9.2 « renseigner `ouvert_jusqu_au` (≤ 7 jours) » ; étapes 11 et 12 sur la fenêtre ; étape 12.4 « rotation au plus tard tous les 30 jours » ; étape de constat K4 ajoutée.
- **E8 : verrou par enveloppe** (lien avec la mission OUT-1 (b) et N12). La racine des sorties est épinglée à `C:\NILS\campagnes` hors `-ModeTest`, faute de quoi le verrou est contournable. Test : deux processus de la même enveloppe → le second est refusé.

**Bloquantes avant l'usage autonome et l'étape 12** : E1 à E4, plus la qualification QUALYS d'OUT-1. **Non bloquantes** : E5 à E8, mais E5 précède K5. Pour l'étape 11 (dialogue de Kris en sa présence), il est recommandé d'importer directement la version OUT-1.

## 7. À constater par Kris en séance 2a (sans noter de secret)

- **K1** : le credential `NILS Campagne - jeton` n'est sélectionné que dans « Webhook campagne », n'est partagé avec aucun autre projet ni utilisateur, et sa valeur n'est utilisée nulle part ailleurs.
- **K2** : chemin du webhook long et non devinable (étape 9.3) ; réglages B1 et B2 constatés (étapes 9.5 et 9.6).
- **K3** : `ouvert_jusqu_au` renseigné et compris dans les 7 jours.
- **K4** : tests à coût nul, avec `-MaxTours 1`, sur l'appelant actif, **avant** toute ouverture réelle :
  - (a) fichier de jeton fictif → `acces_refuse` ;
  - (b) jeton valide et `campagnes_ouvertes: []` après enregistrement sur le workflow actif → `campagne_non_ouverte`. Ce test prouve que la révocation par paramètre est effective ; s'il échoue, noter si une publication est nécessaire ;
  - (c) échéance passée → `canal_expire`.
  - Les registres doivent rester vides de lignes `tour`.
- **K5** (décision de Kris, après E5) : ajout des règles de refus du point 3 (b) dans `.claude/settings.json`. Les agents ne peuvent pas le faire.
- **K6** : rotation en fin de séance 2a (étape 12.4), puis au plus tard tous les 30 jours et à chaque incident.

## 8. Réserves

- **Bloquantes** (pour l'usage autonome et l'étape 12, pas pour la préparation) :
  - E1 à E4 livrés et qualifiés ;
  - constats K1 et K4 faits sans écart.
- **Non bloquantes** :
  - E5 à E8, K5 ;
  - journalisation des modules PowerShell (point 3) ;
  - R1 et R4 de SEC-NE-19 maintenus : jeton lisible par le même compte, URL passée en paramètre ;
  - N11 et N13 de SEC-NE-19b toujours ouverts.
