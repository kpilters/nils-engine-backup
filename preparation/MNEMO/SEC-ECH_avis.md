# SEC-ECH : avis SECURITY sur l'échéance du bail SYNTH-E1 (B-8)

03/12/2026. SECURITY, mandat ZEUS (D-248, D-250, D-255), doctrine MAINT-01. Local et statique : aucun n8n, base, modèle, commit ni `git config`. [V] vérifié ce jour ; [D] déclaré ; [I] inféré ; [NV] non vérifié. Avis de gouvernance, pas un blocage système.

## 1. Avis

| Objet | Avis |
|---|---|
| Script d'échéance SYNTH-E1 (7 fichiers du §2) | **AUTORISÉ SOUS CONDITIONS. B-8 est levée** sur ces seuls octets |
| Commit sur `main` des 7 fichiers et de `QUAL-MN-01-bis.md` | **AUTORISÉ** aux conditions du §5 |
| Geste de Kris en EOS Recette (essai, contrôle, exécution, contrôle) | **AUTORISÉ** après K-1 à K-3, jusqu'au 17/12/2026 inclus |
| Retour arrière `ECH_E1_02` | autorisé sur anomalie seulement, essai annulé d'abord |
| Carnet V2, toute autre action MNÉMO | **hors mandat, non autorisé ici** (MN-A en sommeil, D-248) |

Fondement : D-248, A-2 [D, DECISIONS] : « échéance du jeton SYNTH-E1 préparée seule, avec revue SECURITY, pour ma séance SQL ». Ce GO couvre la préparation et le geste de Kris lui-même. Il ne donne aucun accès distant à un agent. Il remplace, pour ce seul objet, la condition « après les tours SYNTH-E1 » de `SEC-MN-CHANTIER` (O-6, K-M2) [I] ; la vérification des dépendances demandée par Kris est faite dans son périmètre (D-250).

## 2. Empreintes (SHA-256) [V]

Un appel `Get-FileHash` par fichier, arbre `C:\NILS\nils-engine\.worktrees\app4`, dossier `preparation\CONVERGENCE_V2\echeance_synth_e1\`. Les sept sont **égales au §2 de `QUAL-MN-01-bis.md`**.

| Fichier | SHA-256 |
|---|---|
| ECH_E1_01_echeance_PROPOSITION_ESSAI_ANNULE.sql | 89a36c327550d9bb3a858b4871b1742989be8b9022386870bb0c9fadc0ba69e2 |
| ECH_E1_01_echeance_EXECUTION_v_test_false.sql | f169098db6ba37890978393bd41bc9cfe83c08536643de1f61cf7a6fbb4acc12 |
| ECH_E1_02_retour_PROPOSITION_ESSAI_ANNULE.sql | 9d1db4d5cddfb16ed90e460ddea38848f5b7be340ab0bca56be3c9c27d90d1dd |
| ECH_E1_02_retour_EXECUTION_v_test_false.sql | 5be1f6a29ba16af1d09ffd2ad01f5c3acfda148286e98a4ed9a55c0c40f24b11 |
| ECH_E1_03_controle_LECTURE_SEULE.sql | 5847498573a493c781098cadc22551db0a37d23e3a935bef3c673d05057cedf5 |
| LISEZMOI.md | 7fdfb8bb2622c24cb92f24d015e0917a714371453847faf36bd124ff225d0517 |
| tests_hors_ligne_echeance_e1.js | 76a1f79f636bc077b8e2bd914652c53f09ee36417f76a5af289682a74d1f034a |

Pièce jointe au commit : `preparation\MNEMO\QUAL-MN-01-bis.md` (arbre) : `93941e4e5bdf58d306a05697375cda2bd176ced0a72e71aa04ef2f226d7d29e1`.

## 3. Constats (lecture intégrale des 7 fichiers) [V au texte]

| Point | Constat |
|---|---|
| Portée de l'écriture | un seul `update`, colonne `bail_jusqua` de `public.nils_orch_etat`, borné par les 7 identifiants, leur membre et l'ancienne valeur exacte. Les 7 identifiants sont ceux d'`A2_dependances_SYNTH-E1.md`. Leur égalité à `M2_01` est [D QUALYS] |
| Gardes | marqueur de recette, identité EOS Recette, rôle `postgres`, nature de la table, absence de déclencheur et de règle ; comptes exacts ; aucune autre session SYNTH-E1-A/B au bail en cours |
| Transaction | un seul bloc `do` ; contrôles d'empreinte des sessions et de 10 autres tables ; `TEST_ANNULE` levé en dernier |
| Essai et exécution | différence lue : la ligne `v_test` (l. 11 pour 01, l. 8 pour 02) ; différence d'une seule ligne établie par QUALYS [D] |
| Contrôle 03 | une requête en lecture ; aucune colonne de jeton |
| Famille | membres `SYNTH-E1-A/B` seulement : les trois fichiers du geste ne dépendent pas du carnet V2, abandonné de la séance |
| Secrets | recherche sur le dossier : aucune valeur de forme uuid, clé JWT, clé `sk-`, URL de base ou mot de passe ; aucun résultat. Messages : comptes, rôle, code d'erreur seulement. `QUAL-MN-01-bis.md`, lu en entier : aucune valeur de secret vue |
| Fins de ligne | `.gitattributes` = `* -text` sur `main` et dans l'arbre `app4` : octets conservés au commit |
| Dépendances | aucune connue dans le dépôt et le catalogue EOS Recette [D POSÉIDON, D-250] |

## 4. Conditions du geste de Kris

**Réserves bloquantes**

| N° | Condition |
|---|---|
| K-1 | les fichiers sont commités sur `main` aux empreintes du §2, et ZEUS le confirme à Kris. À chaque étape, Kris revérifie l'empreinte |
| K-2 | Kris confirme qu'à sa connaissance plus rien n'a besoin de lire ces comptes (Q-1 à Q-4 d'`A2-DEP` : Hermes, PSYCHÉ, n8n, tâches du poste, requêtes enregistrées, supervision). Doute : pas d'exécution |
| K-3 | **ne plus réserver ni lancer de tour sur les 7 sessions** (aucun essai en cours non plus). Cela vaut aussi pour les 2 tours M-7 prévus au GO MN-A. Motif : `nils_tour_reserver` et `nils_tour_tenter` nommant une session échue déclenchent le ménage [D A2-DEP §3] ; le retour arrière s'arrêterait alors. C'est une règle de conduite : aucun outil ne l'impose |
| K-4 | ordre : essai (`TEST_ANNULE`), contrôle (`BAIL_2099_EN_PLACE`), exécution une fois, contrôle (`ECHEANCE_CONFORME`, `en_cours` = 0). Tout écart : arrêt, aucune réparation |

Le détail et les messages attendus sont dans `preparation\GRAPHRAG\SEANCE_SQL_KRIS.md`, partie 2.2. J'y ai ajouté le contrôle en lecture seule après l'essai (étape B), prévu par l'en-tête de `ECH_E1_03`.

**Réserves non bloquantes (risque résiduel)**

- Aucun PostgreSQL n'a analysé ni exécuté ces scripts [NV]. L'essai annulé est la première épreuve.
- Hypothèse UTC [NV] : si elle est fausse, `STOP` sans écriture.
- Après l'échéance, les jetons de fixture ne sont ni changés ni révoqués. Ils restent dans la base et dans des fichiers du dépôt. Un porteur des droits `service_role` ou `postgres` pourrait rouvrir un bail [I]. L'échéance réduit l'exposition, elle ne la supprime pas.
- Droits `anon` et `authenticated` sur `nils_orch_etat` (E0-S1) : inchangés, hors mandat.
- Le refus effectif par la fonction de lecture après échéance restera non prouvé (M-7 non exécuté).
- E-8 non entièrement levée : Hermes, PSYCHÉ, instance n8n non examinés (d'où K-2).
- Une empreinte de référence ancienne ou un contrôle manuel antérieur sur ces sessions ne concordera plus [I, A2-DEP].
- E-5 (QUALYS) : le test ne fige pas le texte de l'empreinte `e0`. Le candidat est conforme à la lecture.
- Le `LISEZMOI` décrit encore l'ordre avec le carnet V2 et le GO MN-A : périmé sur ce point ; la fiche de séance prévaut. Ne pas le modifier sans nouvelle qualification (l'empreinte changerait).
- Le test livré porte à la l. 29 un motif contenant les premiers caractères communs des jetons de fixture. Ce n'est pas une valeur de jeton.

## 5. Commit sur `main` : AUTORISÉ

1. Périmètre : les 7 fichiers du §2, `QUAL-MN-01-bis.md`, le présent avis et la fiche de séance. Ajout par chemins nommés.
2. **Copie des fichiers seuls** : ni fusion, ni avance de branche, ni `cherry-pick` de `eng/v2-app4` (APP-4 est en cours d'annulation, A-1). Rien du dossier `campagnes\` ni `QUAL-MN-01.md`, non examinés ici.
3. Après copie, empreintes sur la copie principale égales au §2 ; sinon l'autorisation tombe.
4. Aucun envoi Git distant.
5. Non bloquant : le test livré lit `M2_01` et les deux `V2_CARNET_01` sur l'arbre où il tourne (présents ce jour sur `main`, noms seulement [V]). Si l'annulation d'APP-4 retire le carnet V2, ce test ne passera plus sur `main`.

## 6. Garanties, connecteurs, contrôles et écarts

- **Imposé par un outil** : rien de nouveau. Les gardes SQL arrêteraient le script (au texte, non éprouvé). K-1 à K-4 sont des règles de mandat et de conduite.
- **Non exécuté** : test livré (il lit `M2_01`, que je n'ouvre pas) ; son résultat 183/0 est [D QUALYS]. État de la recette non lu. Traces et transcriptions non examinées. Statut Git des fichiers de l'arbre non relevé.
- **Connecteurs de la session** : `claude-artifacts` (pousse à publier sans demande : hors mandat, non suivi) ; `computer-use` (pilotage du poste : hors mandat, non utilisé).
- **Accès** : les 7 fichiers ; `QUAL-MN-01-bis.md` ; `A2_dependances_SYNTH-E1.md` ; `SEANCE_SQL_KRIS.md` ; `SEC-MN-CHANTIER_avis.md` (l. 1 à 112) ; `DECISIONS.md` (extraits) ; les deux `.gitattributes` ; listages de noms sous des sous-dossiers ; sept empreintes plus celle de QUALYS ; un `git diff` de la seule fiche (partie 1 inchangée [V]). `M2_01` non ouvert. Aucun jeton affiché. Ni G:, Hermes, `etudes\ATLAS-E02`, ni dossier restreint.
- **Mon écart** : une recherche de nom `.gitattributes` lancée sur la racine de l'arbre `app4`, contre la consigne ; un seul nom rendu, aucun contenu. Deux appels de lecture ont échoué sur une limite de taille et une erreur de syntaxe de motif (pas des refus) ; ils ont été corrigés.
- **Refus d'outil** : aucun.
- **Écritures** : ce fichier et la partie 2 de `SEANCE_SQL_KRIS.md` (titre de la partie, 2.1 marqué abandonné, 2.2 rédigé). Aucun commit.
