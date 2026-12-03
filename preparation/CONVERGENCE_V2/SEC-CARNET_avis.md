# SEC-CARNET : avis SECURITY avant commit du carnet fictif (GO 3, D-173, D-186, D-194, D-195)

03/12/2026. Arbre `C:\NILS\nils-engine\.worktrees\app4`, branche `eng/v2-app4`, non commité. [V] vérifié sur pièce ; [D] déclaré ; [NV] non vérifié.

## Avis : commit AUTORISÉ, des quatorze fichiers ci-dessous et d'eux seuls

C'est un avis de gouvernance. Il n'autorise ni fusion, ni application SQL, ni accès distant. La condition du blocage `SEC-V2-REFUS_avis.md` §3 (génération à l'exécution) est remplie [V].

## A.1 Liste exacte (sous `preparation\`)

`git status` : 8 modifiés et 6 neufs, aucun autre [V]. Empreintes recalculées ce jour ; les 13 premières égalent le §8 du rapport DEVOS [V].

| Fichier | J | SHA-256 |
|---|---|---|
| `K2\campagnes\noeuds\preparer.js` | J (l. 43) | `21d629f235c4af3ca276d9738636e1d2970921ce5d0e6adc161bacb0c7d71300` |
| `K2\campagnes\codes_noeuds_campagne.json` | J (l. 4) | `4e22c26b54e598c28730bd39413d30a95db617371db3d1983975c9f813df33d6` |
| `K2\campagnes\workflow_appelant_campagne.json` | J (l. 131) | `d3cabf4cf7a102ef7b60c69b21f3e205eaf2cd1dbe12d9f0ae9c4488ee7a6555` |
| `K2\campagnes\EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` | | `135a8eac6427c38f6b78087abc911f0913d4b5d4b7c840dd15dc8c1e3ece1b8d` |
| `K2\campagnes\NOTE_APPELANT_CAMPAGNE.md` | | `6b4d1d494e38a6c444016f91c4d6e233d6a1b63b70186bcd4cb4c77f9e3392e6` |
| `K2\campagnes\tests_hors_ligne_app4.js` | | `e373acd443c58eefc60be9168c4bc387821ec8734609cbd7d462f9b96aa950c0` |
| `K2\campagnes\tests_hors_ligne_app4_acces.ps1` | | `3785f7e3c9f50fe444bf514622164028bad82e310de05a69bcffa24d01877666` |
| `CONVERGENCE_V2\carnet_v2\V2_CARNET_01_application_PROPOSITION_ESSAI_ANNULE.sql` | | `9603f4c2cd4ac60d4a21ce39d9ca25695ab70a949c88c4e2df94111c0571af3b` |
| `CONVERGENCE_V2\carnet_v2\V2_CARNET_01_application_EXECUTION_v_test_false.sql` | | `41ffbe8801af44fdfb4a8d2c1ee38b1103a68b8fa1225cb09ebd3101ec29802f` |
| `CONVERGENCE_V2\carnet_v2\V2_CARNET_02_retrait_PROPOSITION_ESSAI_ANNULE.sql` | | `26a496379b7ec2efd14bd3aaef4bb14e7e5acd5735e304171bb1e59e6cf02f6f` |
| `CONVERGENCE_V2\carnet_v2\V2_CARNET_02_retrait_EXECUTION_v_test_false.sql` | | `abcdfad0a8cf98538d0ef6153771c96adbc02bcb09e018ef29e621fc12db1a4f` |
| `CONVERGENCE_V2\carnet_v2\V2_CARNET_03_fumee_lecture.sql` | | `70c9550df2fa70723429e77277a7280302614f69cbf787c9d6bfdbd56171d55c` |
| `CONVERGENCE_V2\carnet_v2\tests_hors_ligne_carnet_v2.js` | | `b0e803268c80a07b9b81fa9de6b059478d1da95af57011e64489fde550cceaa9` |
| `CONVERGENCE_V2\E0-D1-D3_rapport.md` | | `84ec428aa717a21a432e0c680a495eff4e38df2cd69f528ee815caccfcd0da98` |

## A.2 Secrets et jetons

- [V] Motifs (clé privée, jeton JWT, clés d'API usuelles, vérificateur SCRAM, chaîne de connexion avec mot de passe, en-tête porteur) : aucun résultat sur `preparation\K2\campagnes` et `preparation\CONVERGENCE_V2` de l'arbre. Affectation littérale de mot de passe, clé ou secret : aucune sur les fichiers du lot de `campagnes` ni dans `carnet_v2`.
- [V] Jeton de la fixture M2_01 : présent dans les trois fichiers J aux lignes citées ; absent, sous sa forme à tirets, des onze autres (tests par classes de caractères). Aucune chaîne de 32 hexadécimaux isolée dans `campagnes`, `carnet_v2` ni le rapport. Les diffs des trois fichiers J n'ont pas été affichés. Égalité avec la source M2_01 : [D] test DEVOS, source non lue ici.
- [V] Trois anciens jetons V2 : dans `carnet_v2`, les seuls UUID littéraux sont les identifiants de fiche ; aucun UUID ajouté ailleurs dans le lot hors la ligne J et une valeur manifestement factice du test `.ps1`. Leur valeur n'étant pas connue de moi, la preuve est structurelle. Transcriptions et fichiers temporaires : [NV].
- [V] Génération à l'exécution : trois `gen_random_uuid()` dans le seul bloc `declare` des deux versions d'application ; chaque variable ne sert qu'à sa déclaration et aux deux insertions ; aucun `raise` ne la cite. Comportement PostgreSQL : [NV].

## A.3 B-1 à B-7 (`E0-S1_avis.md` §3, exigées par `SEC-D173.md` §B.6)

| N° | Constat [V lecture du code] | Avis |
|---|---|---|
| B-1 | table `RESERVATIONS` dans « Préparer l'appel », profil `memoire`, session `s-e1-a-f1` ; ni Paramètres ni requête | conforme |
| B-2 | liste fermée des champs ; session, tour et jeton de la table remplacent la requête ; chaîne `banc` | conforme |
| B-3 | autres profils : `jeton: null`, pas de `memoire_e1` ; comparaison à APP-3 dans le test [D résultat] | conforme |
| B-4 | `CAMP-CONV-*` imposée sur `ENV-BENCH`, seconde barrière ; échéance, GO, ouverture et plafond maintenus | conforme |
| B-5 | refus dans la garde et dans la préparation | conforme |
| B-6 | expurgation avant toute lecture puis sur la sortie finale (réponse et registre) | conforme ; exécutions n8n conservent le jeton (admis) |
| B-7 | tests présents ; empreintes de référence sur la branche seulement | conforme pour le commit ; à constater sur `main` à la fusion |

## A.4 Scripts SQL (texte lu, jamais exécutés)

- Gardes [V] : marqueur de recette, identité EOS Recette, rôle `postgres` ; essai annulé par défaut ; la version d'exécution ne diffère que par `v_test` [V `diff`].
- Écritures [V] : application, insertions dans `carnet_joueur`, `nils_orch_etat`, `nils_orch_tours` seulement ; arrêt si un identifiant existe ; contrôle des empreintes R2, SYNTH-E1, registres et droits. Ni droit, ni rôle, ni objet.
- Retrait [V] : suppressions aux identifiants exacts dans les trois mêmes tables ; arrêt si écriture inattendue. Fumée : un seul `SELECT`, comptes et booléens.

## A.5 Cinq tests statiques neufs

[V lecture] Générateurs dans la seule application ; une variable par session en cours ; seuls UUID = identifiants de fiche et aucune chaîne de 32 hexadécimaux ; variables jamais dans un `raise` ; aucune valeur de M2_01 reprise (source lue à l'exécution). Ils correspondent au texte des scripts lus. Contrôles par motifs, non une preuve PostgreSQL. Résultats 28/0 et autres suites : [D DEVOS], non rejoués (aucun interpréteur autorisé ici) ; mutation des tests non éprouvée.

## Réserves

**Bloquantes pour le commit** : aucune.

**Conditions du commit (bloquantes)** : fichiers nommés un à un, un programme par commande ; tout fichier dont l'empreinte diffère revient en contrôle ; aucune valeur de jeton dans le message ; diffs des trois J non affichés.

**Bloquantes pour la suite** : fusion subordonnée à QUALYS puis SECURITY (B-7 sur `main`) ; application SQL en recette par Kris seul, sur relecture et GO distincts, non donnés ici.

**Non bloquantes**
1. Les contrôles d'existence et le retrait ne visent pas, pour `SYNTH-V2*`, `carnet_a_confirmer`, `carnet_signaux`, `nils_ordre_evenements` ni `nils_tour_qualification` par membre (certaines sont comparées globalement). Sans nuit Mnémo, risque faible ; à compléter avant toute capture sur V2.
2. Le code admet toute session `s-e1-*` dans la table : la limite à SYNTH-E1 tient à son contenu, à l'empreinte et à la relecture.
3. Le registre porte la session et le tour de la requête, non ceux de la table [D rapport §9.10].
4. Ne pas installer le carnet V2 avant la décision du §B, sous peine de retrait puis réinstallation.

## B. Constance d'un jeton V2 : voie proposée, décision de Kris nécessaire

**Voie la plus simple (D-125)** : traiter les jetons des sessions V2 à lire comme M2_01, en constantes de fixture synthétiques.
- DEVOS écrit des valeurs visiblement synthétiques, distinctes de M2_01 et des identifiants de fiche, dans les deux versions d'application et dans la table fermée de l'appelant (un profil par session réellement lue), d'où l'appelant construit.
- Mêmes règles B-1 à B-7 ; bail de 14 jours conservé ; retrait inchangé ; aucune relecture en base, aucune saisie dans n8n, aucun mécanisme neuf.
- Le test « seuls UUID = identifiants de fiche » et ceux des générateurs sont remplacés par un contrôle des emplacements admis : changement d'attendu à dire, puis QUALYS et SECURITY.

**Pourquoi Kris** : la qualification de `SEC-D173.md` §B ne couvre que M2_01 et `SEC-V2-REFUS_avis.md` §3 impose le retour à SECURITY et Kris. Rien n'est implémenté.

**Écartées** : saisie par Kris dans n8n (refusée par E19 et C-1) ; fichier hors dépôt injecté à la construction (mécanisme neuf, empreintes non reproductibles) ; valeur dérivée d'une graine publique (constante déguisée, qui échapperait au contrôle). **Sans décision** : essais mémoire sur la seule fixture SYNTH-E1 déjà couverte.

**Risque résiduel** : valeur lisible au dépôt et dans les exécutions de banc ; elle n'ouvre rien sans le rôle d'appel [D E0-S1]. La question des droits `anon` sur `nils_orch_etat` reste ouverte ; cette voie ne couvre ni capture ou écriture sur V2, ni donnée réelle.

**Phrase proposée** : « En recette et pour le seul carnet synthétique V2, j'accepte que les jetons de ses sessions de test soient des constantes de fixture, écrites dans les scripts d'application et dans la table fermée de l'appelant, aux mêmes conditions que le jeton M2_01 ; ce ne sont pas des secrets d'authentification. Aucune autre valeur, aucune donnée réelle. »

## Limites, connecteurs et écart propre

- Connecteurs dont les notices sont injectées : `claude-artifacts` (pousse à publier sans demande) et `computer-use` (pilotage du poste). Hors mandat, non suivies ; aucun outil `mcp__` appelé ni proposé dans ma liste.
- Aucun refus d'outil ; un programme par appel ; aucun accès n8n, base, modèle ; aucun fichier sous `.claude` lu ; `V04_2R_RC` ni lu ni contrôlé ; aucun commit ni changement de branche.
- **Écart SECURITY** : mes tests de localisation par motifs ont affiché, dans mes sorties d'outil, quelques caractères de tête (préfixe structuré) du jeton M2_01, jamais la valeur entière ; rien n'en est recopié ici.
- Traces d'accès aux corpus réservés ou à Hermes : non examinées dans ce passage.
