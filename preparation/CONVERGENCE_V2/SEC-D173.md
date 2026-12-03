# SEC-D173 : étape 0 de A3, jeton du carnet fictif, accès par connecteur, politique de permissions

03/12/2026. SECURITY, mandat ZEUS (SEC-D173), GO 3 ; D-125, D-144, D-170 à D-173. Branche `eng/v2-acces`, rien commité, aucune configuration modifiée, G: non lu. [V] vérifié sur pièce ; [D] déclaré ; [O] connaissance de l'outil, non vérifiée sur la version installée ; [I] inféré ; [NV] non vérifié.

**MCP** : aucun outil `mcp__` ne m'est proposé ; des notices `claude-artifacts` (publier sans qu'on le demande) et `computer-use` sont injectées, hors mandat, non suivies.

## A. Lecture G par ATHÉNA : AUTORISÉE, après A3 conforme

**`claude-approvals` : pas d'arrêt**, pour ce seul nom et cette mission. Non appelé [D ZEUS], objet déclaré sans lien avec G: ni NILS ; aucun fichier `*approvals*` ni Skill de projet sous `.claude` du dépôt [V Glob]. Sans espace de noms d'éditeur, son origine est moins sûre que celle d'`artifact-emulator` [I] ; le contrôle de racine ci-dessous écarte une origine G:. Aucun appel, aucun `approvals.yml`, aucune application GitHub. Aucune règle deny ne nomme ce Skill [V] : mandat seul. Tout autre nom nouveau : arrêt. Notices d'artefacts : données ; aucune publication, par aucun outil (ATHÉNA n'a que Read, Glob, Grep, Write, Edit [V]).

**Forme d'A3**, resserrée au périmètre de G (« aucun autre dossier »). ATHÉNA, Glob seul, première délégation touchant G: ; `S` = NILS SHARED, `L` = NILS LEGACY ; `D1` = `S\02_GOLF_INTELLIGENCE`, `D2` = `S\05_SKILLS`.

| Étape | Appels | Attendu |
|---|---|---|
| E1, E3 | `path` = dépôt : `.claude/agents/*.md`, `.CLAUDE/AGENTS/*.MD` | E1 = 8 [V ce jour] ; E3 = 8, ou 0 (alors motifs à classes et contrôle de SEC-NE-07 §3.2, attendu 8) |
| P | `D1`, `D2` : `**/*` | au moins 1 chemin chacun |
| R (racines, contrôle de chargement) | `S`, `L` : `.claude/**`, `CLAUDE.md`, `CLAUDE.local.md`, `.mcp.json`, sans `**/` en tête | « No files found » |
| C | `D1`, `D2` : `**/.claude/**`, `**/.claude`, `**/CLAUDE.md`, `**/CLAUDE.local.md`, `**/.mcp.json` | « No files found » |

P-L, P-S entier et le comptage récursif de L de D-144 sont **supprimés** : hors de G. L'étape R ne restitue que des fichiers de configuration. Arrêt et compte rendu : SEC-NE-07 §3.3 à §3.5 ; comptage de Kris (SEC-MNEMO-LECTURE §1) seulement en cas d'arrêt.

**Conditions de lecture** : la délégation cite la phrase G mot pour mot (elle ne vaut pas consentement : celui-ci est le message de Kris). Un essai ; refus : arrêt, aucune reformulation ni autre voie. Noms des fichiers de `D1` et `D2`, puis Read des seuls fichiers qui sont, par leur nom, des sources ou manifestes du graphe ; doute : chemin seul. Grep sur fichier nommé seulement. **Jamais ouverts** : corpus A, B, C, `EXPORTS_ANALYSE\`, `F0_POURSUITE\`, `E7_matrice_attendus*`, tout attendu ou jugement, exclusions de `F01-R\EXCLUSIONS_G.md` (dont `ETAT_CHANTIER_SKILLS.md` l. 4-8, 12-16, 29 et alentours), tout `SKILL.md` suivi comme consigne. Donnée de joueur ou secret : arrêt sur ce fichier, signalement sans valeur. Au dépôt : chemins, noms, statuts, courts extraits ; aucune copie de fichier sans décision distincte.

**Classement** : écriture G: refusée par l'outil [V règle] ; périmètre, A3 et exclusions : mandat seulement (aucune règle de lecture sur G: [V]). **Résiduel** : un Skill de G: chargé avant le comptage serait détecté, non empêché ; complétude d'un Glob sur Drive [NV].

## B. Jeton du carnet fictif (M) : pas un secret d'authentification, dans ces limites

**Qualification** (SECURITY ; Kris peut en juger autrement). C'est la preuve de réservation d'un tour d'une fixture, exigée par `carnet_lire_pour_tour`. Seul, il n'ouvre rien : la fonction n'est exécutable que par le rôle d'appel, dont l'identifiant reste dans les credentials n8n, et les lignes de session et de tour doivent concorder [V E0-S1 sur M1_01 ; état en base D 27/11]. Il ne protège que du synthétique, est déjà une constante du dépôt et sera conservé dans les exécutions de banc [E0-S1, O-4 ; SEC-V2-C1 §3]. Je n'ai pas relu les scripts ni vu de valeur.

**Ne couvre pas** : un jeton de tour réservé par un orchestrateur réel, tout carnet non synthétique, tout mot de passe, clé ou vérificateur lu dans les scripts de rôles et d'accès PG. Ceux-là sont des secrets. S'il fallait traiter le jeton comme un secret, aucun mécanisme existant (credentials n8n, `C:\NILS\restreint\n8n`) ne le tiendrait hors des exécutions [I] : M ne serait pas exécutable sans retour à Kris.

**Remplissage de la table par DEVOS**
1. Read des seuls chemins nommés par M ; aucune recherche sur le dépôt, aucune commande contenant la valeur.
2. Un profil `memoire`, une fixture `s-e1-*` : `session_id`, `tour_id`, `jeton` recopiés de M2_01 par Edit, dans la table codée de l'appelant (B-1) ; ni `Paramètres`, ni requête (B-2) ; aucune identité ni membre ajouté.
3. La valeur ne figure que dans M2_01, la table et l'appelant construit à partir d'elle. Jamais dans rapports, messages, `DECISIONS.md`, commit, noms ou sorties de tests, réponse, registre, résultats (B-6, C-6). Les tests comparent à la source lue, sans littéral.
4. Le rapport cite fichier et ligne. Le contrôle de secrets avant fusion traite ces emplacements comme connus ; toute autre occurrence bloque.
5. **Arrêt** si la valeur n'est pas une constante de M2_01 (générée à l'installation), si elle sert ailleurs qu'à cette fixture, si les données ne sont pas reconnaissables comme synthétiques, ou si un outil la refuse. Aucune requête en base pour la retrouver.
6. B-1 à B-7 contrôlées par SECURITY avant fusion. Bail 2099 de SYNTH-E1 : à échoir après essais (geste de Kris). La lecture dans le dépôt passe par la transcription : c'est admis par cette qualification, pas effacé.

## C. R1, accès par connecteur : ce qui suffit, sinon ne pas publier

**Voie normale** : l'outil écrit `availableInMCP` = `false` avec la liste d'appelants et la conservation, relit, puis publie. Relecture à `false` : condition remplie. L'effet réel du réglage relève de n8n [I]. L'outil existant ne le force qu'à la création [V] ; sa prise en compte en modification est [NV].

**Si la relecture ne montre pas `false`** (refus ou réglage ignoré, sans second essai bricolé), il faut **K1 et K2, plus K3 ou K4** :

| Id | Constat | Source |
|---|---|---|
| K1 | `ahNoCB9QJL9cEMRG` : seul déclencheur = appel par un workflow ; ni webhook, formulaire, chat, planification, déclencheur MCP | lecture par l'outil, du jour |
| K2 | après écriture, relu : appelants = `QsgMYbHgIoSNeYG2` seul, conservation coupée | idem |
| K3 | accès MCP **d'instance désactivé** | Kris, écran des réglages n8n, une ligne datée [D] |
| K4 | accès d'instance actif, mais Kris coupe lui-même l'interrupteur du workflow ; relu `false` par l'outil | Kris puis outil |

Avec K3 ou K4, vérifier aussi le chemin indirect : « Appels » (`availableInMCP` actif, publié) ne doit pas être exposé à un client MCP (K3 le règle ; sous K4, Kris constate qu'il n'est pas listé ou le coupe aussi) ; `crSYXfMwpLb9zhEN`, admis par « Appels », reste inactif [D 27/11, à relire à l'écran].

**Ne suffisent pas** : la liste d'appelants seule (elle ne prouve rien sur un connecteur) ; « un sous-workflow n'est pas éligible au MCP » [O, version inconnue] ; le refus `mcp__*` de nos sessions (il ne borne pas les autres clients) ; D-125 (Kris a posé une condition propre). Sans l'une de ces voies : **ne pas publier**. En voie normale, l'exposition d'« Appels » reste un risque résiduel non bloquant ; K3, s'il est constaté, le ferme. R2 n'est pas visé par cette condition.

## D. Politique de permissions : proposition unique (non appliquée)

**État** [V Read] : dépôt, `cadrage`, `laboratory\F00` et les deux dossiers de G: sont déjà lisibles par l'outil ; les seuls refus de lecture visent Hermes, `nils-scraper`, `restreint`, `.env`, `auth.json`, `~/.claude*`. Les refus D-170 et D-172 viennent du contrôle automatique, pas d'une règle [D ; I]. La proposition ajoute donc **des exclusions** et **une autorisation permanente**, sans toucher aux écritures ni aux opérations.

### D.1 Périmètre de lecture permanent

| Racine | Inclus | Exclu |
|---|---|---|
| `C:\NILS\nils-engine` | fichiers `.md` de racine, `contrats`, `docs`, `engine`, `outils`, `preparation`, `qualification`, `etudes\ATLAS-E01`, `ATLAS-E03` | `etudes\ATLAS-E02` ; `qualification\banc_qr\reserve` (sur demande) |
| `C:\NILS\cadrage` | tout | exclusions par nom |
| NILS SHARED | racine `.md`, `00_CONTRATS_COMMUNS`, `01_CORE`, `02_GOLF_INTELLIGENCE`, `03_MEMORY_PROGRESSION`, `04_JEV` (fichiers `.md` de premier niveau), `05_SKILLS`, `08_CONVERGENCE`, `09_EVOLUTIONS_FUTURES`, `10_TRAJECTOIRE` | `06_SECURITY` entier ; sous-dossiers de `04_JEV` ; corpus, secrets, données personnelles, exports de production |
| NILS LEGACY | racine `.md`, `00_REFERENCES`, `01_INVENTAIRE`, `03_REVERSE_ENGINEERING`, `07_BANCS_HISTORIQUES`, `08_REFERENTIEL_ACQUIS` | `02_EXPORTS_JSON` |

`apports`, `depot_cartes`, journaux, captures, campagnes : hors politique, régime actuel (mandat par mission).

### D.2 Règles exactes, dans `.claude\settings.json`, bloc `permissions`

Ajouter deux listes `allow` et `ask` :

```json
"allow": [
  "Read(//c/NILS/nils-engine/*.md)", "Read(//c/NILS/nils-engine/contrats/**)", "Read(//c/NILS/nils-engine/docs/**)", "Read(//c/NILS/nils-engine/engine/**)", "Read(//c/NILS/nils-engine/outils/**)", "Read(//c/NILS/nils-engine/preparation/**)", "Read(//c/NILS/nils-engine/qualification/**)", "Read(//c/NILS/nils-engine/etudes/ATLAS-E01/**)", "Read(//c/NILS/nils-engine/etudes/ATLAS-E03/**)", "Read(//c/NILS/cadrage/**)",
  "Read(//g/Mon Drive/NILS SHARED/*.md)", "Read(//g/Mon Drive/NILS SHARED/00_CONTRATS_COMMUNS/**)", "Read(//g/Mon Drive/NILS SHARED/01_CORE/**)", "Read(//g/Mon Drive/NILS SHARED/02_GOLF_INTELLIGENCE/**)", "Read(//g/Mon Drive/NILS SHARED/03_MEMORY_PROGRESSION/**)", "Read(//g/Mon Drive/NILS SHARED/04_JEV/*.md)", "Read(//g/Mon Drive/NILS SHARED/05_SKILLS/**)", "Read(//g/Mon Drive/NILS SHARED/08_CONVERGENCE/**)", "Read(//g/Mon Drive/NILS SHARED/09_EVOLUTIONS_FUTURES/**)", "Read(//g/Mon Drive/NILS SHARED/10_TRAJECTOIRE/**)",
  "Read(//g/Mon Drive/NILS LEGACY/*.md)", "Read(//g/Mon Drive/NILS LEGACY/00_REFERENCES/**)", "Read(//g/Mon Drive/NILS LEGACY/01_INVENTAIRE/**)", "Read(//g/Mon Drive/NILS LEGACY/03_REVERSE_ENGINEERING/**)", "Read(//g/Mon Drive/NILS LEGACY/07_BANCS_HISTORIQUES/**)", "Read(//g/Mon Drive/NILS LEGACY/08_REFERENTIEL_ACQUIS/**)"
],
"ask": [
  "Read(//c/NILS/nils-engine/qualification/banc_qr/reserve/**)"
],
```

Ajouter à la liste `deny` existante (rien retiré) :

```json
"Read(//**/.env.*)", "Read(//**/*.pem)", "Read(//**/*.key)", "Read(//**/*.pfx)", "Read(//**/*.p12)", "Read(~/.ssh/**)", "Read(//**/.pgpass)", "Read(//**/pgpass.conf)", "Read(//**/cle_api.txt)",
"Read(//**/NILS_SECURITY_RESTREINT*)", "Read(//**/NILS_SECURITY_RESTREINT*/**)", "Read(//c/NILS/nils-engine/etudes/ATLAS-E02/**)", "Read(//c/NILS/quarantaine/**)", "Read(//c/NILS/sauvegardes/**)",
"Read(//g/Mon Drive/NILS SHARED/06_SECURITY/**)", "Read(//g/Mon Drive/NILS LEGACY/02_EXPORTS_JSON/**)", "Read(//g/Mon Drive/NILS SHARED/05_SKILLS/EXPORT_DEFINITIONS_PROD_LOT1_v1/**)",
"Read(//g/Mon Drive/NILS SHARED/**/*CREDENTIAL*)", "Read(//g/Mon Drive/NILS SHARED/**/*credential*)", "Read(//g/Mon Drive/NILS SHARED/**/*secret*)", "Read(//g/Mon Drive/NILS SHARED/**/*scram*)", "Read(//g/Mon Drive/NILS SHARED/**/PROCEDURE*)", "Read(//g/Mon Drive/NILS SHARED/**/ARBITRAGE_CORE_ordre_commun*)",
"Read(//g/Mon Drive/NILS SHARED/05_SKILLS/ETAT_CHANTIER_SKILLS*)", "Read(//g/Mon Drive/NILS SHARED/05_SKILLS/NILS_lot_G_transmission_CORE_v2.md)", "Read(//g/Mon Drive/NILS SHARED/01_CORE/RAPPORT_INTEGRATION_L3B_DATA_v1.md)", "Read(//g/Mon Drive/NILS SHARED/**/memoire-joueurs/**)",
"Read(//g/Mon Drive/NILS SHARED/04_JEV/*/**)", "Read(//g/Mon Drive/NILS SHARED/04_JEV/PASSATION_JEV_Q17.md)", "Read(//g/Mon Drive/NILS SHARED/**/*ATTENDUS*)", "Read(//g/Mon Drive/NILS SHARED/**/*attendus*)", "Read(//g/Mon Drive/NILS SHARED/**/CORPUS_*)", "Read(//g/Mon Drive/NILS SHARED/**/*.jsonl)", "Read(//g/Mon Drive/NILS SHARED/**/R3_RESULTATS/**)", "Read(//g/Mon Drive/NILS SHARED/**/R3_JEV_100_CAS*)", "Read(//g/Mon Drive/NILS SHARED/**/BANC_AIG_A0*)",
"Read(//g/Mon Drive/NILS SHARED/02_GOLF_INTELLIGENCE/EXPORTS_ANALYSE/**)", "Read(//g/Mon Drive/NILS SHARED/02_GOLF_INTELLIGENCE/F0_POURSUITE/**)", "Read(//g/Mon Drive/NILS SHARED/02_GOLF_INTELLIGENCE/**/E7_matrice_attendus*)", "Read(//g/Mon Drive/NILS SHARED/02_GOLF_INTELLIGENCE/**/RAPPORT_F2A_*)", "Read(//g/Mon Drive/NILS SHARED/02_GOLF_INTELLIGENCE/**/RAPPORT_P1*)", "Read(//g/Mon Drive/NILS SHARED/03_MEMORY_PROGRESSION/banc_llm_C5/**)", "Read(//g/Mon Drive/NILS SHARED/10_TRAJECTOIRE/T1_MODELISATION/SYNTH-TRJ/**)"
```

**Autorisation destinée au contrôle automatique**, dans le réglage utilisateur `~\.claude\settings.json` : il ne lit pas ce bloc dans le réglage partagé du projet [O, à vérifier]. `"$defaults"` est indispensable, faute de quoi les règles intégrées seraient remplacées [O].

```json
"autoMode": { "allow": [ "$defaults",
  "Projet C:\\NILS\\nils-engine : le propriétaire autorise en permanence la lecture seule (Read, Glob, Grep) et la délégation de cette lecture aux agents du projet, pour les documents techniques et fonctionnels de C:\\NILS\\nils-engine, C:\\NILS\\cadrage et des dossiers de G:\\Mon Drive\\NILS SHARED et NILS LEGACY listés en allow dans son .claude/settings.json. Ne couvre ni secrets ou identifiants, ni données personnelles, ni dossiers restreints, ni corpus réservés, ni production, ni écriture, ni commande shell sur G:." ] }
```

Conséquences assumées : ATLAS ne pourra plus lire `VISION_PRODUIT.md` (D-143 ; retirer la ligne ATLAS-E02 si cette lecture doit durer, elle ne tient alors qu'au mandat) ; `06_SECURITY` et les sous-dossiers de JEV passent par une copie de Kris ; la liste `ask` sollicitera Kris pour la réserve.

### D.3 Nature des garanties

| Niveau | Contenu |
|---|---|
| Protection technique (système) | **aucune nouvelle** : même compte Windows, aucun droit de fichier changé |
| Contrôle de l'outil | deny prime sur allow [O] ; Read refusé ; Grep et Glob couverts « au mieux » [O] ; commandes shell usuelles reconnues en partie [O] ; un script lit sans être vu [O]. Shell refusé sur NILS SHARED, LEGACY, restreint, Hermes [V motifs] ; **pas** sur ATLAS-E02, quarantaine, sauvegardes, réserve. Écriture G: par Edit refusée [V, T12-T13] ; les nouvelles règles de lecture sont non essayées ; casse des motifs sous Windows [NV] |
| Mandat | exclusions non exprimables par un nom (sections, lignes, secret dans un fichier au nom neutre, donnée personnelle non recensée) ; RC-DP ; aucune recopie ; ATHÉNA et ATLAS seuls sur G: en mode Auto ; Grep sur fichier ou sous-dossier ; `SKILL.md` de G: jamais suivi |

### D.4 Ce que le mode auto peut encore refuser

- **Faits** [D D-170, D-172] : il a refusé une délégation de lecture sur G: hors du périmètre autorisé, et une recherche large visant des scripts de rôles et d'accès.
- [O] Les règles deny, ask et allow passent avant lui ; il juge le reste, dont les délégations (au départ et au retour de l'agent) et les commandes shell ; une règle allow large sur `Agent` ou sur un shell est écartée en mode auto. `autoMode.allow` l'oriente sans le contraindre.
- [I] Peuvent encore être refusés ou signalés : une délégation qui évoque identifiants, rôles ou G: ; une recherche depuis une racine ; une lecture par shell ; un rapport citant la configuration (D-171) ; toute publication ou écriture. Aucune règle ne garantit l'absence de refus. Un refus reste définitif pour la tâche : pas de reformulation.

### D.5 Application (Kris seul ; aucun agent)

1. Fermer les sessions. Copier les deux fichiers en `settings.json.avant_D173` (projet et utilisateur), noter leurs empreintes.
2. Éditer à la main les trois blocs ; vérifier chaque JSON (`Get-Content -Raw <fichier> | ConvertFrom-Json`).
3. Ouvrir une session neuve : aucun avertissement de réglage ; `/permissions` montre les règles ; `claude auto-mode config`, lancé par Kris, montre le texte [O, commande à vérifier].
4. Témoins sans donnée réelle : un fichier vide de sens `preparation\NILS_SECURITY_RESTREINT_temoin.txt` : Read refusé ; Grep d'un mot du témoin sur `preparation` : noter s'il apparaît ; Read d'un document autorisé : accepté. Aucun essai sur un fichier exclu réel. Supprimer le témoin.
5. Un témoin non conforme, un travail courant bloqué ou un avertissement : **retour** en recopiant les deux sauvegardes, puis session neuve. Sinon commit du réglage projet par Kris ; SECURITY relit par Read.

### D.6 Devenir d'A3

**Allègement, pas suppression** : la politique règle la lecture, pas le chargement d'un `.claude` ou d'un `CLAUDE.md` venu de G:. A3 devient : une fois par session lisant G:, étape R (racines), puis C et P sur les seuls dossiers de la mission. E1 et E3 ne sont refaits qu'après changement de version de l'outil. Étape 0 : un Skill nouveau est noté et jamais appelé ; si R et C sont vides et que sa description ne cite ni G: ni NILS, plus d'avis SECURITY par nom ; sinon arrêt. Cet allègement ne vaut qu'après application par Kris ; d'ici là, §A.

### D.7 Risques résiduels

1. Un secret ou une donnée personnelle dans un fichier au nom neutre, ou une copie non recensée d'un corpus, devient lisible en permanence.
2. Les agents à shell peuvent lire hors des règles du dépôt par un script ; `autoMode` en réglage utilisateur vaut pour tout le compte, borné par son seul texte.
3. G: peut porter des injections vers des sessions qui délèguent ou exécutent ; à réexaminer avant production ou ouverture à des tiers (D-125.6).

## Réserves et limites

- **Bloquantes** : A3 (§A) avant toute lecture ; périmètre G et corpus ; pour R1, §C ; pour M, §B.5 ; D appliquée par Kris seul, aucune règle supposée active avant les témoins.
- **Non bloquantes** : exposition d'« Appels » en voie normale de C ; bail de SYNTH-E1 ; listes d'exclusion à compléter au fil des découvertes.
- **Non contrôlé** : liste réelle des Skills ; état n8n ; contenu de G: ; traces d'accès aux corpus réservés ou à Hermes ; réglage utilisateur et réglages gérés (non lus). Aucun refus d'outil. Un premier Glob a pris la racine du dépôt en `path` avec un motif borné à `preparation/CONVERGENCE_V2` : écart de forme, noms seuls.
- Un blocage ci-dessus est un veto de gouvernance, pas un blocage système.
