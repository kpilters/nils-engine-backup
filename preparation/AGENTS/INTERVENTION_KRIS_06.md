# Intervention n° 6 de Kris : séance unique d'activation de l'autonomie (n8n, PostgreSQL de recette, agents)

- **Pour** : Kris. **Établie par** : ZEUS, 30/11/2026, d'après SEC-NE-26d, SEC-NE-27d, SEC-NE-27e, SEC-NE-27f et les qualifications QUALYS (D-112 et suivantes).
- **Objet** : la seule intervention manuelle nécessaire pour que HÉPHAÏSTOS, POSÉIDON et QUALYS travaillent ensuite sans toi.
- **Durée estimée** : 45 à 60 minutes.
- **Règles** :
  - toutes les commandes sont tapées **par toi, dans ta propre fenêtre Windows PowerShell**, pas dans Claude ;
  - aucune commande ne passe par un dialogue slash ;
  - en cas d'écart, **ne rien corriger** : arrêter, puis transmettre à ZEUS le numéro d'étape, l'attendu et l'obtenu, **sans aucun secret** (ni clé, ni mot de passe, ni hôte, ni URL).
- **Ce que tu acceptes en connaissance de cause** (D-112, SEC-NE-26, SEC-NE-27) :
  - les agents et les scripts tournent sous ton compte Windows. Les scripts contrôlent les opérations, mais un script modifié pourrait lire la clé (R1) ;
  - « seul HÉPHAÏSTOS écrit dans n8n » et « QUALYS en lecture » sont des **règles de mandat** ;
  - la seule borne technique qui résiste à tout est côté base : les droits des rôles PostgreSQL et leur absence en production.

## Ordre de la séance

| # | Partie | Fiche détaillée à suivre | Corrections de cette page |
|---|---|---|---|
| 1 | Contrôle de branche et **empreintes** (tout d'abord) | cette page, §A | — |
| 2 | **E0** : outils clients PostgreSQL 17 (Command Line Tools seuls) | `preparation\AGENTS\pg_acces\FICHE_KRIS_SEANCE_PG.md`, § E0 | — |
| 3 | **n8n** : tag, renommage, clé, dépôt, politique, contrôle | `preparation\K2\n8n_acces\FICHE_KRIS_SEANCE_N8N.md`, étapes 1 à 6 | §B |
| 4 | **PostgreSQL de recette** : dossier, G1 certificat, G2 rôles (EOS puis FanZone), G3 paramètres, G4 politique, contrôle de présence | `FICHE_KRIS_SEANCE_PG.md`, de « Création du dossier » à « Contrôle de présence » | §C |
| 5 | **C1** : vider le presse-papiers (Win+V, « Effacer tout ») | — | — |
| 6 | **Agents** : E1 à E4 (empreintes, sauvegarde, copie, redémarrage) | `preparation\AGENTS\SEC-NE-27_agents_et_acces_pg.md`, § e.4 | §D |

## §A. Contrôle de branche et empreintes (avant tout)

```powershell
git -C C:\NILS\nils-engine branch --show-current
git -C C:\NILS\nils-engine status --short outils preparation\AGENTS preparation\K2
```

**Attendu** :
- `main` ;
- puis aucune ligne, ou seulement des fichiers que ZEUS t'a signalés comme non suivis. Une ligne commençant par ` M` sur un fichier de `outils` = **arrêt**.

```powershell
Set-Location C:\NILS\nils-engine
Get-FileHash -Algorithm SHA256 outils\n8n_acces.ps1, outils\n8n_acces_commun.ps1, preparation\K2\n8n_acces\CODES_ADMIS_E15.txt, preparation\K2\n8n_acces\politique_modele.json, preparation\K2\campagnes\workflow_appelant_campagne.json, preparation\K2\campagnes\EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt, outils\pg_acces.ps1, outils\pg_acces_commun.ps1, outils\pg_acces_preparer.ps1, outils\pg_acces_preparer_commun.ps1, outils\pg_acces\autorises.json, preparation\AGENTS\pg_acces\ROLES_EOS_RECETTE.sql, preparation\AGENTS\pg_acces\ROLES_FANZONE_RECETTE.sql, preparation\AGENTS\pg_acces\ROLES_EOS_RECETTE_RETOUR.sql, preparation\AGENTS\pg_acces\ROLES_FANZONE_RECETTE_RETOUR.sql, preparation\AGENTS\pg_acces\ROLES_URGENCE_RECETTE.sql, preparation\AGENTS\pg_acces\politique_pg_modele.json, preparation\AGENTS\hephaistos.md, preparation\AGENTS\poseidon.md | Format-Table Hash, Path -AutoSize
```

Compare chaque valeur à cette table, **en ignorant la casse**. Ce sont les seules valeurs qui font foi : les fiches détaillées ont été écrites avant les derniers cycles, et leurs champs d'empreintes sont remplacés par cette table. Une seule différence = **arrêt**, pas de clé, pas de rôle.

| Fichier | SHA-256 attendu | Avis |
|---|---|---|
| `outils\n8n_acces.ps1` | `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` | SEC-NE-26d |
| `outils\n8n_acces_commun.ps1` | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` | SEC-PUB-415 (D-128, après la séance ; avant : `d5b6eff5…`) |
| `CODES_ADMIS_E15.txt` | `ef4d937b524d4a338924e75bb1b5ea6dfa437d0840f144366911964b222c5863` | OPS-02 (D-116, après la séance ; avant : `1e5aac46…`) |
| `politique_modele.json` (n8n, avant complétion) | `463a8671237652a4f3c36f4c8b3260b2a45201b074dd9c9df4db6d02a9815dd8` | SEC-NE-26d |
| `workflow_appelant_campagne.json` | `132ea86652c3b80f31d66c76fd55e7760ae3c9a2c4cb1ae022ec95fe186e768d` | SEC-NE-26f (réglages D-113) |
| `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` | `698fa5d20f168ff945fa233c4115931a3eff928042c6cebcbd886c0f2eebb1e8` | SEC-NE-26d |
| `outils\pg_acces.ps1` | `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` | SEC-NE-27d |
| `outils\pg_acces_commun.ps1` | `556704b8e223ed4b088c14ce26d9498486ac5883fbfd4e68aaa0a7fe813d3d22` | SEC-V2-ACCES (D-162, après la séance ; avant : `a15a2e12…`, `e4ee3254…`, `62f76d9d…`) |
| `outils\pg_acces_preparer.ps1` | `c3d947fdd6c196c1dbb48effc95518de519173804c57301990fd9321eb0830c1` | SEC-NE-27d |
| `outils\pg_acces_preparer_commun.ps1` | `9e98b0eab98735416f044e3287e683ced180175961ca1d9b9f7f5e995e309e89` | SEC-NE-27d |
| `outils\pg_acces\autorises.json` | `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719` | SEC-NE-27d |
| `ROLES_EOS_RECETTE.sql` | `12e01883cbea0f4f1270c94cc69d24a1a156dcc84df1853d991715cf6dbd2ace` | SEC-NE-27d |
| `ROLES_FANZONE_RECETTE.sql` | `fd041e0d98e51d8545ad6746b637c995692680178cfd0b60b16989864da375c1` | SEC-NE-27d |
| `ROLES_EOS_RECETTE_RETOUR.sql` | `c70b10ab04c913fe3c725a30eafe96538c6dcc6d8035aa5bd772c0cfdbf55f40` | SEC-NE-27d |
| `ROLES_FANZONE_RECETTE_RETOUR.sql` | `bf11d82a2d7fa36bf061c79ea6de1caf838f0ac80507739d5fbba49695508962` | SEC-NE-27d |
| `ROLES_URGENCE_RECETTE.sql` | `19ba7283a44d2d8353c3470a8701c8a6123a91fc2246b4aeb3d759e21c1b125a` | SEC-NE-27d |
| `politique_pg_modele.json` | `968253b7ea43c17ecac3d48fe35148c92d6e4b7541060394f69dede1618e8ac7` | SEC-NE-27d |
| `preparation\AGENTS\hephaistos.md` | `02e3b4464d90560820df7f9c553eb40905d2a0d95802afbf8817e6f76f9f688a` | SEC-NE-27f |
| `preparation\AGENTS\poseidon.md` | `f17589879d53d99043c5dc9f85fd9ed5b02673b585a4ed919611427dc75c6ce0` | SEC-NE-27f |

## §B. Corrections à la fiche n8n

1. **Point 3 de « Avant de commencer »** : les empreintes des deux scripts sont celles de la table du §A, déjà comparées. Ne crée la clé que si elles sont identiques.
2. **Étape 2 : renomme et tague uniquement l'appelant de campagne en service** (`4U4zWJNCNq1GNvk3`), avec le préfixe exact `NILS ENGINE — ` et le tag `nils-engine`.
   - Les candidats v0.4.2 et v0.4.2-r **ne sont pas encore importés**. HÉPHAÏSTOS les créera lui-même par le script (étapes 12 bis et 12 ter).
   - Le candidat v0.4.1 déjà importé (`9RK9O2DbtINKm12l`) reste hors du périmètre : ne le tague pas.
3. **Étape 2, réglages de l'appelant (règle D-113)** : enregistrement des exécutions **réussies, en erreur et manuelles : activé** (et non plus « ne pas enregistrer »). `availableInMCP` reste à `false`, et `callerPolicy` n'est jamais « any ». La fiche n8n a été mise à jour dans ce sens. N'ouvre pas l'écran des exécutions devant un agent : n8n y conserve l'en-tête du jeton de campagne (limite acceptée en D-113).
4. **Étape 3 : échéance de la clé.** Choisis le **28/02/2027 au plus tard**, la même date que l'expiration des rôles PostgreSQL. Si l'interface ne le permet pas, choisis une date antérieure.
5. **Étape 6, contrôle** : `lister` doit afficher **un seul** workflow (l'appelant) et `1 workflow(s) dans le perimetre.`

## §C. Corrections à la fiche PostgreSQL

1. **« Contrôle de la branche » et « Étape V »** : déjà faits au §A. Ne les refais pas.
2. **G2** : exécute d'abord le SQL d'EOS dans le projet **EOS Recette**, puis celui de FanZone dans **FanZone Recette**. Vérifie le nom du projet en haut de l'éditeur avant chaque exécution. Signale-moi tout `WARNING`, sans le contenu.
3. **G3** : l'hôte, le port et la référence que tu saisis restent dans `C:\NILS\restreint\pg\`. Ne me les transmets pas.

## §D. Agents (E1 à E4 de SEC-NE-27e § e.4)

- **Avant E2**, ferme toutes les sessions Claude ouvertes sur le projet, y compris celle-ci.
- **E1 et E3** : compare les deux fichiers d'agents aux empreintes de la table du §A (SEC-NE-27f).
- **E4** :
  1. relance l'application ;
  2. ouvre une **nouvelle** session sur `C:\NILS\nils-engine` ;
  3. écris-moi seulement : « Séance 06 terminée, constat E4 », suivi de ton récapitulatif.

## Récapitulatif à m'envoyer (sans secret)

- §A : branche `main` ; toutes les empreintes identiques (oui ou non, sinon lesquelles) ;
- E0 : `psql --version` ;
- n8n :
  - étapes 1 à 6 faites ;
  - date d'échéance de la clé ;
  - champs de la politique complétés (tag, jeton, table, compétences, 4e credential : oui ou non, ou « entrée retirée ») ;
  - résultats de l'étape 6 (un workflow, puis un `REFUS E8`) ;
- PostgreSQL :
  - G1 à G4 faits ;
  - `NOTICE` ou `WARNING` éventuels (texte du message, sans valeur) ;
  - quatre fichiers présents ;
- C1 fait ;
- E1 à E3 conformes.

## Après la séance (sans toi)

1. **ZEUS fait le constat E4** et le consigne : `hephaistos` et `poseidon` sont proposés, aucun outil `mcp__` n'est proposé.
2. **HÉPHAÏSTOS** vérifie les références sur `main`, puis lance `lister`.
3. **POSÉIDON** lance `verifier` et `verifier_ecriture` sur EOS Recette et FanZone Recette. **QUALYS** lance `verifier` en lecture.
4. **SECURITY** rend un avis d'activation court, d'après les journaux.
5. **HÉPHAÏSTOS** crée les candidats v0.4.2 et v0.4.2-r et met à jour l'appelant sur place (12 bis, 12 ter). Ensuite, **QUALYS** joue les campagnes :
   - QR-01, sa part réservée et l'étalonnage de M8 sur v0.4.2 ;
   - QR-02 et sa part réservée sur v0.4.2-r.

   Tu reçois ensuite les comparatifs v0.4.1 → v0.4.2 → v0.4.2-r.
