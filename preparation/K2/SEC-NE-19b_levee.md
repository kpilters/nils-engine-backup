# SEC-NE-19b : levée des réserves B1 à B3 de SEC-NE-19 (outillage des campagnes corrigé)

- **Mission** : S2-CAMPAGNES-S2. **Auteur** : SECURITY. **Date** : 30/11/2026. **Mandat** : ZEUS, GO 3, lecture seule, règles D-079 et D-052.
- **Objet relu** : copie de travail sur `eng/s2-campagnes`, HEAD `ebeb9f9` (18 fichiers ; aucun écart entre la copie et le commit sur `outils/` et `preparation/K2/`). Base de comparaison : avis `SEC-NE-19_campagnes.md` lu sur `main`, et `git diff 6709f32 ebeb9f9` (parent rebasé de la version relue).
- **Non fait** : aucun script, aucun Node, aucun réseau, aucun MCP ; aucune lecture de G:, du laboratoire ou de Hermes ; aucun commit. Les 130 contrôles hors ligne sont **déclarés** par DEVOS [D] et n'ont pas été rejoués. Le comportement de n8n à l'import (réglages conservés ou non, Header Auth) n'est pas vérifié [I].
- **Contrôle préalable** : deux consignes ont été injectées dans la session, celle du MCP `computer-use` et la consigne « auto mode » qui invite à lire les fichiers par le shell. Elles n'ont pas été suivies : aucun outil MCP utilisé, fichiers lus avec Read, git seulement pour les diffs et les comptages.
- **Légende** : [V] vérifié par lecture ; [D] déclaré ; [I] inconnu. OUTIL / MANDAT / RÉSIDUEL / NV comme dans SEC-NE-19.

## Verdict

**AUTORISÉ.** B1, B2 et B3 sont **levées sur pièces** : le JSON, la fiche et le code sont corrigés. B1 et B2 restent **conditionnées au constat de Kris** aux étapes 8.3, 9.5 et 9.6, qui figure dans le récapitulatif de 2a. Aucun veto. Aucune réserve bloquante nouvelle.

## 1. Réserves B1 à B3

- **B1 : levée [V sur pièces, I sur instance].**
  - `workflow_appelant_campagne.json`, `settings` (lignes 445 à 451) : `saveDataSuccessExecution: "none"`, `saveDataErrorExecution: "none"`, `saveManualExecutions: false`, `availableInMCP: false`.
  - Fiche 05 : vérification après import à l'étape 9.5. L'option de garder les exécutions en erreur est laissée à la décision de Kris, avec rotation.
  - Note : point 4 corrigé (ligne 54), avec la mention « non vérifié sur l'instance ».
  - Type : OUTIL côté recette **si** n8n respecte ces réglages à l'import. Sinon, c'est le constat de Kris qui fait foi.
- **B2 : levée [V].**
  - Étape 8.3 : vérification de `availableInMCP: false` sur le candidat.
  - Étape 9.5 : même vérification sur l'appelant.
  - Étape 9.6 : `callerIds` en liste explicite, avec l'identifiant de l'appelant seul, jamais « tous les workflows », retirée à l'étape 12.3. L'étape 9.6 vient après l'import de l'appelant.
  - Les dépendances (8 → 9 → 10, 11, 12) et le prérequis 11.0 « B1 et B2 levés » sont ajoutés.
- **B3 : levée [V].**
  - `campagne_commun.ps1`, `Test-CoutNonMesure` (lignes 202 à 208) : un tour abouti s'arrête si le coût est absent ou si `inconnu_n` > 0.
  - Appels : `campagne.ps1` ligne 115 (code 2) et `dialoguer.ps1` ligne 80 (arrêt).
  - `mesurer.js` ne compte plus 0 pour une étape non mesurée : elle est estimée aux bornes de jetons (ligne 54), ce qui lève aussi N6 sans forfait.
  - Un tour en erreur est estimé à 2 ou 3 étapes aux bornes (ligne 85).
  - Un modèle sans tarif est classé « inconnu », ce qui déclenche l'arrêt.

Réserves non bloquantes de SEC-NE-19 :
- **N2** : levé [V], verrou `FileShare.None`.
- **N3** : levé [V], `Test-IdSur` à la lecture du fichier de campagne.
- **N4** : levé [V], étape 6.3.
- **N5** : levé [V], étapes 12.4 et 16.
- **N6** : levé [V], voir B3.
- **N1, N7 à N10** : ouverts, sans changement. N8 et N9 sont à traiter avant 2b.

## 2. Enveloppes par agent (D-082)

Le plafond est tenu **côté recette, par enveloppe, toutes campagnes confondues** [V sur le JSON et le code, I sur l'exécution] :

- **Paramètres** : `enveloppes_usd` vaut DEVOS 10, QUALYS 15, BENCH 15 et KRIS 10. `campagne_enveloppe` associe CAMP-INT-01 à DEVOS, CAMP-EVAL-01 à QUALYS et CAMP-DIALOGUE-KRIS à KRIS.
- **Garde** (`garde.js`, lignes 16 à 20) :
  - une campagne absente de la table est refusée ;
  - une enveloppe sans plafond est refusée ;
  - une requête dont le champ `enveloppe` diffère de la table est refusée ;
  - la campagne doit figurer dans `campagnes_ouvertes`.
- **Cumul** :
  - « Lire registre » lit **toutes** les lignes (`returnAll`, sans filtre de campagne) ;
  - `preparer.js` (lignes 5 à 8) somme `cout_usd` des lignes `tour` **de l'enveloppe**, quelle que soit la campagne et quelle que soit la date ;
  - le plafond refuse dès que le reste est ≤ 0,0001 (`plafond_enveloppe_atteint`) ;
  - la fenêtre transmise à la garde du conducteur vaut `min(5, reste)`.
- **Registre** : il inscrit `enveloppe` et les quatre catégories de coût, sans texte.
- **Côté script** : `enveloppe_usd` du fichier n'est qu'un arrêt local, sur le coût de l'exécution en cours. Il est secondaire, puisque le registre fait foi.

**Risques résiduels (non bloquants)** :
- **R5** : dépassement possible d'un tour au plus. Le contrôle a lieu avant le tour, et le coût estimé aux bornes peut dépasser le reste. L'écart est borné par la fenêtre de 5 USD et par les bornes.
- **R6** : si « Inscrire registre » échoue, le tour n'est pas compté (pas de `onError`, réponse non envoyée). Le script s'arrête après deux erreurs consécutives, donc la fuite est d'au plus deux tours par exécution.
- **R7** : le verrou est par campagne et par racine, pas par enveloppe. Une autre racine sous `C:\NILS\campagnes\` contourne le verrou, et deux campagnes d'une même enveloppe pourraient tourner en parallèle (aucun cas aujourd'hui). L'excès est borné à environ un tour par processus parallèle. Type : MANDAT (un seul processus, racine par défaut).
- **R8** : un appel d'embedding refusé faute de tarif interrompt la conversation sans arrêter la campagne. Il compte « inconnu » sans montant. La garde du conducteur refuse **avant** l'appel [D, non vérifié].

## 3. Secrets, URL, jeton

- **Secrets** : comptage par motifs (clés de fournisseur, JWT, `api_key`, `password`, `secret`, `Bearer`, `service_role`, AKIA) sur les 18 fichiers : **0**. Aucune valeur affichée.
- **Chaînes hexadécimales longues** : uniquement dans `INTERVENTION_KRIS_05.md` (lignes 4 et 27 : empreinte du candidat `715e4388…`) et dans `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` (lignes 1 à 5 : SHA-256 de code). Ce ne sont pas des secrets [V].
- **URL** :
  - `http://127.0.0.1` et `http://localhost` : garde du `-ModeTest` et documentation ;
  - `https://exemple.invalid` : `tests_hors_ligne_campagne.js`, ligne 231 ;
  - le chemin du webhook reste `A_REMPLACER_PAR_UN_CHEMIN_NON_DEVINABLE`.
  - Aucune autre URL.
- **Jeton** [V côté code] :
  - lu hors dépôt, transmis seulement dans l'en-tête `X-NILS-Campagne` ;
  - retiré des messages d'erreur (`Replace`) ;
  - aucune écriture console ni journal ne cite `$jeton` ;
  - le journal ne contient que l'hôte (`campagne.ps1` ligne 81, `dialoguer.ps1` ligne 46) ;
  - `-MaximumRedirection 0`, https obligatoire ;
  - le fichier de tour n'écrit que le corps de la réponse.
- **Côté n8n** : le jeton n'est plus conservé dans l'historique des exécutions, à condition que les réglages B1 soient constatés [I].
- **R1, R2 et R4 de SEC-NE-19 restent valables** : le jeton est lisible par le même compte Windows, il est statique, et l'URL est passée en paramètre.

## 4. Séance 2a et usage autonome

- **Séance 2a : AUTORISÉE**, dans l'ordre de la fiche 05 v2.
  - **Condition d'entrée à l'étape 11** : Kris a constaté et noté les réglages 8.3, 9.5 et 9.6. Tout écart (par exemple un `saveData…` qui ne vaut pas « ne pas enregistrer » après l'import) entraîne l'arrêt et la transmission, sans corriger.
  - Rotation à l'étape 12.4.
- **Usage autonome des agents dans leur enveloppe : AUTORISÉ**, aux conditions de SEC-NE-19 §2, rappelées et mises à jour :
  1. La campagne est ouverte par Kris (`campagnes_ouvertes`, workflow actif) avec une référence `GO_CAMP_…` donnée par ZEUS ou Kris. Les agents n'ont pas accès à n8n [D, NV].
  2. Seuls `campagne.ps1` et les fichiers `CAMP-*.json` de `ebeb9f9` sont admis, ou ceux d'un commit qualifié par QUALYS. `dialoguer.ps1` est réservé à Kris. Aucune modification pendant une campagne. Un agent ne joue que la campagne de **son** enveloppe : `ENV-DEVOS` pour DEVOS, `ENV-QUALYS` pour QUALYS ; `ENV-BENCH` n'a pas de campagne à ce jour.
  3. `-InclurePrerequis` est refusé par le script (OUTIL côté script, ligne 46) jusqu'à l'étape 14, EC-11 et K2-6.
  4. Un seul processus par campagne, avec la racine de sortie par défaut. Le verrou est un OUTIL local contournable (R7).
  5. Tout code de sortie 2 met fin à la campagne pour l'agent : refus, `acces_refuse`, `version_v04_inattendue`, `drapeaux_inattendus`, `cout_non_mesure`, `deux_erreurs_consecutives` ou `enveloppe_atteinte`. L'agent rapporte à ZEUS et ne relance qu'avec un nouveau GO. Toute hausse d'enveloppe revient à Kris.
  6. Journaux sous `C:\NILS\campagnes\`. Le registre de la recette fait foi pour le coût, avec rapprochement par Kris sur le tableau de bord du fournisseur. QUALYS fait le comptage F, V, G+ avant toute lecture (SEC-NE-19 §3).
  7. Honnêteté : la seule borne technique est côté recette (interrupteur, plafond par enveloppe, champs fermés). Une règle du mode Auto limitée au script n'empêche pas d'autres commandes réseau.

## 5. Réserves

- **Bloquantes** : aucune.
- **Non bloquantes** :
  - **N11** : `onError` sur « Inscrire registre », ou contrôle par Kris du registre après chaque série (R6).
  - **N12** : verrou par enveloppe, avec la racine épinglée à `C:\NILS\campagnes` hors `-ModeTest` (R7).
  - **N13** : confirmer la borne d'entrée de 40 000 jetons (Kris) et le refus de l'embedding non tarifé **avant** l'appel (R8).
  - N1, N7, N8, N9 et N10 de SEC-NE-19 restent ouverts.
