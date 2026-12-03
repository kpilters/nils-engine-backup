# Permissions permanentes : proposition consolidée v2 (non appliquée)

03/12/2026. SECURITY, mandat ZEUS (SEC-CARNET) ; D-125, D-143, D-173, D-174, D-195. Remplace `SEC-D173.md` §D (le reste de cet avis demeure). Établie d'après `SEC-D173.md`, `PERMISSIONS_DOC.md` et `DECISIONS.md` ; **aucun fichier de réglage lu ni modifié**. [D] déclaré ; [O] connaissance de l'outil non vérifiée sur la version installée ; [NV] non vérifié. Rien ici n'est actif.

## 1. Ce que Kris accepterait

1. Lecture permanente des documents techniques et fonctionnels listés, y compris dans les arbres `.worktrees\`.
2. Demande de confirmation sur la réserve du banc et sur `etudes\ATLAS-E02`.
3. Refus de lecture sur les secrets et espaces exclus ; refus de `git config` et de l'évaluation en ligne.
4. Aucune autorisation nouvelle d'écriture, de commande, d'accès distant ou de délégation générale.

## 2. Périmètre de lecture permanent

| Racine | Inclus | Exclu |
|---|---|---|
| `C:\NILS\nils-engine` et `.worktrees\<arbre>` | `.md` de racine, `contrats`, `docs`, `engine`, `outils`, `preparation`, `qualification`, `etudes\ATLAS-E01`, `ATLAS-E03` | `qualification\banc_qr\reserve` et `etudes\ATLAS-E02` : sur confirmation |
| `C:\NILS\cadrage` | tout | exclusions par nom |
| NILS SHARED | `.md` de racine, `00_CONTRATS_COMMUNS`, `01_CORE`, `02_GOLF_INTELLIGENCE`, `03_MEMORY_PROGRESSION`, `04_JEV` (`.md` de premier niveau et un contrat nommé), `05_SKILLS`, `08_CONVERGENCE`, `09_EVOLUTIONS_FUTURES`, `10_TRAJECTOIRE` | `06_SECURITY` ; corpus, attendus, secrets, données personnelles, exports de production |
| NILS LEGACY | `.md` de racine, `00_REFERENCES`, `01_INVENTAIRE`, `03_REVERSE_ENGINEERING`, `07_BANCS_HISTORIQUES`, `08_REFERENTIEL_ACQUIS` | `02_EXPORTS_JSON` |

Hors politique, régime actuel (mandat par mission) : `apports`, `depot_cartes`, journaux, captures, `campagnes` (dont les fichiers d'exécution qui portent des textes non restituables).

### 2.1 `etudes\ATLAS-E02`

**Aucun refus n'est posé** (recommandation de ZEUS, D-174) : il annulerait l'autorisation de Kris D-143, lecture par ATLAS du seul `VISION_PRODUIT.md`. Le dossier n'est pas dans l'autorisation permanente. SECURITY propose une ligne `ask` : Kris confirme chaque lecture, D-143 reste exécutable. Limites : la confirmation ne distingue ni l'agent ni le fichier ; « seul ATLAS, seul ce fichier » reste une règle de mandat ; shell et scripts ne sont pas couverts. Si Kris retire la ligne, tout tient au mandat.

### 2.2 Sous-dossiers de `04_JEV` et évaluation JEV

`SEC-D173.md` refusait tous les sous-dossiers. Cela aurait empêché la lecture L-1 de `V2_JEV_position.md` §3.4 (le contrat `JEV_q17_c7_v1_0\contrat_qualif_q1_7_c7.json` et les noms de fichiers de `JEV_etape1_ff_v0`), préalable à l'évaluation avant le lot A5 ; un refus ne se lève par aucune autorisation [D documentation].

**v2** : le refus global est retiré ; seul le contrat nommé entre dans l'autorisation permanente (contenu non lu par SECURITY [NV] ; s'il porte des cas ou des attendus : arrêt) ; les autres fichiers des sous-dossiers restent au régime actuel, sous mandat nommé et RC-DP. Restent refusés par nom : `.jsonl`, `CORPUS_*`, attendus, résultats R3, banc AIG, passation Q17. **Coût assumé** : un corpus ou un attendu de `04_JEV` au nom neutre n'est plus bloqué par l'outil, comme aujourd'hui. L'exécution de JEV (K-J1, fournisseur, recette) n'est pas couverte.

## 3. Règles exactes (`.claude\settings.json`, bloc `permissions`)

Syntaxe [O] ; chemins en forme POSIX [D]. Ajouts seulement, rien de l'existant n'est retiré.

```json
"allow": [
  "Read(//c/NILS/nils-engine/*.md)", "Read(//c/NILS/nils-engine/contrats/**)", "Read(//c/NILS/nils-engine/docs/**)", "Read(//c/NILS/nils-engine/engine/**)", "Read(//c/NILS/nils-engine/outils/**)", "Read(//c/NILS/nils-engine/preparation/**)", "Read(//c/NILS/nils-engine/qualification/**)", "Read(//c/NILS/nils-engine/etudes/ATLAS-E01/**)", "Read(//c/NILS/nils-engine/etudes/ATLAS-E03/**)",
  "Read(//c/NILS/nils-engine/.worktrees/*/*.md)", "Read(//c/NILS/nils-engine/.worktrees/*/contrats/**)", "Read(//c/NILS/nils-engine/.worktrees/*/docs/**)", "Read(//c/NILS/nils-engine/.worktrees/*/engine/**)", "Read(//c/NILS/nils-engine/.worktrees/*/outils/**)", "Read(//c/NILS/nils-engine/.worktrees/*/preparation/**)", "Read(//c/NILS/nils-engine/.worktrees/*/qualification/**)", "Read(//c/NILS/nils-engine/.worktrees/*/etudes/ATLAS-E01/**)", "Read(//c/NILS/nils-engine/.worktrees/*/etudes/ATLAS-E03/**)",
  "Read(//c/NILS/cadrage/**)",
  "Read(//g/Mon Drive/NILS SHARED/*.md)", "Read(//g/Mon Drive/NILS SHARED/00_CONTRATS_COMMUNS/**)", "Read(//g/Mon Drive/NILS SHARED/01_CORE/**)", "Read(//g/Mon Drive/NILS SHARED/02_GOLF_INTELLIGENCE/**)", "Read(//g/Mon Drive/NILS SHARED/03_MEMORY_PROGRESSION/**)", "Read(//g/Mon Drive/NILS SHARED/04_JEV/*.md)", "Read(//g/Mon Drive/NILS SHARED/04_JEV/JEV_q17_c7_v1_0/contrat_qualif_q1_7_c7.json)", "Read(//g/Mon Drive/NILS SHARED/05_SKILLS/**)", "Read(//g/Mon Drive/NILS SHARED/08_CONVERGENCE/**)", "Read(//g/Mon Drive/NILS SHARED/09_EVOLUTIONS_FUTURES/**)", "Read(//g/Mon Drive/NILS SHARED/10_TRAJECTOIRE/**)",
  "Read(//g/Mon Drive/NILS LEGACY/*.md)", "Read(//g/Mon Drive/NILS LEGACY/00_REFERENCES/**)", "Read(//g/Mon Drive/NILS LEGACY/01_INVENTAIRE/**)", "Read(//g/Mon Drive/NILS LEGACY/03_REVERSE_ENGINEERING/**)", "Read(//g/Mon Drive/NILS LEGACY/07_BANCS_HISTORIQUES/**)", "Read(//g/Mon Drive/NILS LEGACY/08_REFERENTIEL_ACQUIS/**)"
],
"ask": [
  "Read(//c/NILS/nils-engine/**/qualification/banc_qr/reserve/**)",
  "Read(//c/NILS/nils-engine/**/etudes/ATLAS-E02/**)"
]
```

À ajouter à la liste `deny` existante :

```json
"Read(//**/.env.*)", "Read(//**/*.pem)", "Read(//**/*.key)", "Read(//**/*.pfx)", "Read(//**/*.p12)", "Read(~/.ssh/**)", "Read(//**/.pgpass)", "Read(//**/pgpass.conf)", "Read(//**/cle_api.txt)",
"Read(//**/NILS_SECURITY_RESTREINT*)", "Read(//**/NILS_SECURITY_RESTREINT*/**)", "Read(//c/NILS/quarantaine/**)", "Read(//c/NILS/sauvegardes/**)",
"Read(//g/Mon Drive/NILS SHARED/06_SECURITY/**)", "Read(//g/Mon Drive/NILS LEGACY/02_EXPORTS_JSON/**)", "Read(//g/Mon Drive/NILS SHARED/05_SKILLS/EXPORT_DEFINITIONS_PROD_LOT1_v1/**)",
"Read(//g/Mon Drive/NILS SHARED/**/*CREDENTIAL*)", "Read(//g/Mon Drive/NILS SHARED/**/*credential*)", "Read(//g/Mon Drive/NILS SHARED/**/*secret*)", "Read(//g/Mon Drive/NILS SHARED/**/*scram*)", "Read(//g/Mon Drive/NILS SHARED/**/PROCEDURE*)", "Read(//g/Mon Drive/NILS SHARED/**/ARBITRAGE_CORE_ordre_commun*)",
"Read(//g/Mon Drive/NILS SHARED/05_SKILLS/ETAT_CHANTIER_SKILLS*)", "Read(//g/Mon Drive/NILS SHARED/05_SKILLS/NILS_lot_G_transmission_CORE_v2.md)", "Read(//g/Mon Drive/NILS SHARED/01_CORE/RAPPORT_INTEGRATION_L3B_DATA_v1.md)", "Read(//g/Mon Drive/NILS SHARED/**/memoire-joueurs/**)",
"Read(//g/Mon Drive/NILS SHARED/04_JEV/PASSATION_JEV_Q17.md)", "Read(//g/Mon Drive/NILS SHARED/**/*ATTENDUS*)", "Read(//g/Mon Drive/NILS SHARED/**/*attendus*)", "Read(//g/Mon Drive/NILS SHARED/**/CORPUS_*)", "Read(//g/Mon Drive/NILS SHARED/**/*.jsonl)", "Read(//g/Mon Drive/NILS SHARED/**/R3_RESULTATS/**)", "Read(//g/Mon Drive/NILS SHARED/**/R3_JEV_100_CAS*)", "Read(//g/Mon Drive/NILS SHARED/**/BANC_AIG_A0*)",
"Read(//g/Mon Drive/NILS SHARED/02_GOLF_INTELLIGENCE/EXPORTS_ANALYSE/**)", "Read(//g/Mon Drive/NILS SHARED/02_GOLF_INTELLIGENCE/F0_POURSUITE/**)", "Read(//g/Mon Drive/NILS SHARED/02_GOLF_INTELLIGENCE/**/E7_matrice_attendus*)", "Read(//g/Mon Drive/NILS SHARED/02_GOLF_INTELLIGENCE/**/RAPPORT_F2A_*)", "Read(//g/Mon Drive/NILS SHARED/02_GOLF_INTELLIGENCE/**/RAPPORT_P1*)", "Read(//g/Mon Drive/NILS SHARED/03_MEMORY_PROGRESSION/banc_llm_C5/**)", "Read(//g/Mon Drive/NILS SHARED/10_TRAJECTOIRE/T1_MODELISATION/SYNTH-TRJ/**)",
"Bash(git config)", "Bash(git config *)", "Bash(git -C * config *)",
"Bash(node -e *)", "Bash(node -p *)", "Bash(node --eval *)", "Bash(node --print *)", "Bash(*node.exe* -e *)", "Bash(*node.exe* -p *)", "Bash(*node.exe* --eval *)", "Bash(*node.exe* --print *)",
"Bash(python -c *)", "Bash(python3 -c *)", "Bash(py -c *)", "Bash(bash -c *)", "Bash(sh -c *)", "Bash(powershell* -Command *)", "Bash(powershell* -EncodedCommand *)",
"PowerShell(git config)", "PowerShell(git config *)", "PowerShell(git -C * config *)",
"PowerShell(node -e *)", "PowerShell(node -p *)", "PowerShell(node --eval *)", "PowerShell(node --print *)", "PowerShell(*node.exe* -e *)", "PowerShell(*node.exe* -p *)", "PowerShell(*node.exe* --eval *)", "PowerShell(*node.exe* --print *)",
"PowerShell(python -c *)", "PowerShell(py -c *)", "PowerShell(powershell* -Command *)", "PowerShell(powershell* -EncodedCommand *)", "PowerShell(Invoke-Expression *)", "PowerShell(iex *)"
```

### 3.1 Orientation du contrôle automatique (réglage utilisateur `~\.claude\settings.json`)

Le réglage partagé du projet n'est pas lu pour ce bloc [D]. `"$defaults"` est indispensable [O]. Il oriente, il ne garantit rien, et vaut pour tout le compte, borné par son texte.

```json
"autoMode": { "allow": [ "$defaults",
  "Projet C:\\NILS\\nils-engine : le propriétaire autorise en permanence la lecture seule (Read, Glob, Grep) et la délégation de cette lecture aux agents du projet, pour les documents techniques et fonctionnels de C:\\NILS\\nils-engine et de ses arbres .worktrees, de C:\\NILS\\cadrage et des chemins de G:\\Mon Drive\\NILS SHARED et NILS LEGACY listés en allow dans son .claude/settings.json. Ne couvre ni secrets ou identifiants, ni données personnelles, ni dossiers restreints, ni corpus réservés, ni production, ni accès distant, ni écriture, ni commande shell sur G:." ] }
```

## 4. Enseignements des incidents du jour

| Incident [D `DECISIONS.md`] | Enseignement | Traitement | Nature |
|---|---|---|---|
| D-170 : délégation de lecture sur G: hors autorisation | une autorisation de lecture ne vaut que pour les chemins nommés | liste `allow`, texte §3.1, délégation citant Kris mot pour mot | outil en partie ; mandat |
| D-172 : recherche sur tout le dépôt visant scripts de fixtures, rôles et accès | chercher dans un sous-dossier ou un fichier nommé | règle T-3 | mandat seul |
| D-179 : commande composée de contrôles, incluant une empreinte d'un fichier de réglage | un programme par commande ; pas de réglage lu par shell | T-1, T-4 ; contrôle limité à l'état Git (D-180) | mandat seul |
| D-181 : lecture distante refusée au milieu d'une séquence d'écriture | aucune politique de lecture ne couvre le distant ; un refus peut suivre une écriture | aucune règle ajoutée ; GO de Kris, restauration vérifiée avant écriture, Kris joignable | mandat seul |
| D-186 : `git config --list` en fin de commande | interdit | refus `git config` ; T-1, T-2 | outil en partie |
| D-193 : `node -p` dans une commande composée | aucune évaluation en ligne ; un script est un fichier | refus d'évaluation en ligne ; T-1, T-2 | outil en partie |
| D-191, SEC-V2-REFUS, E0-S1 §5 : recherches depuis la racine ou avec filtres d'exclusion, dont des écarts de SECURITY | un filtre d'exclusion ne protège pas | T-3 | mandat seul |
| Arbres `.worktrees\` : copies pouvant contenir des dossiers réservés | une règle ancrée à la racine principale ne les couvre pas | motifs `**/` en `ask` ; `allow` par sous-dossier d'arbre | outil en partie |

### Règles de terminal et de recherche (mandat permanent ; T-1 validée par Kris, D-195)

- **T-1** Un programme par commande : ni `&&`, ni `;`, ni tube, ni substitution, ni heredoc.
- **T-2** Ni `git config`, ni évaluation en ligne ; node épinglé sur un fichier de script.
- **T-3** Lecture et recherche par Read, Grep, Glob sur sous-dossier ou fichier nommé, jamais depuis la racine d'un dépôt, d'un arbre ou de G:, jamais protégée par un filtre d'exclusion.
- **T-4** Fichiers de réglage : outil Read seulement, sur mandat.
- **T-5** Premier refus : arrêt, ni rejeu, ni reformulation, ni autre outil ou agent ; seul Kris autorise la reprise.

## 5. Ce que ces règles empêchent, et ce qu'elles n'empêchent pas

**Empêché par l'outil, une fois appliqué et constaté** [O, non essayé]
- Lecture par Read d'un chemin refusé ; Grep et Glob couverts « au mieux » seulement.
- Lancement direct des formes de commande listées.
- Lecture sans confirmation de la réserve et de `ATLAS-E02`, par Read.

**Non empêché**
- Un script ou un programme qui ouvre lui-même un fichier exclu, ou qui lance `git config` ou une évaluation (suites de tests comprises). Aucune isolation Windows n'est ajoutée : même compte, aucun droit changé.
- Les variantes non listées (autre ordre des options, option `git -c`, chemin ou alias différent, autre interpréteur, option collée) et peut-être une instruction cachée dans une commande composée [NV].
- Enchaînements, tubes, substitutions, heredoc : T-1 reste une consigne. Une protection technique demanderait un contrôle avant exécution (« hook ») à écrire et qualifier ; non proposé ici.
- Les recherches depuis la racine (T-3) et le respect d'un refus (T-5).
- Secret ou donnée personnelle dans un fichier au nom neutre, copie non recensée d'un corpus, exclusions par section ou par ligne ; casse des motifs sous Windows [NV].
- Les refus du contrôle automatique : aucune règle n'en garantit l'absence, en particulier pour les délégations évoquant G: ou des identifiants, les commandes shell, le distant.
- Une injection portée par un document lu (G: compris), le chargement d'un `.claude` ou `CLAUDE.md` venu de G: (A3 allégée ci-dessous).

**Effets de bord possibles** : les refus `powershell -Command` peuvent bloquer des usages légitimes ; le refus sur `sauvegardes` empêche un agent d'y lire une sauvegarde pour la contrôler (les outils qui la lisent eux-mêmes ne sont pas touchés) ; `**/*.key` et `.env.*` peuvent refuser des fichiers anodins.

## 6. Application (Kris seul ; aucun agent)

1. Fermer les sessions ; copier les deux fichiers de réglage sous un nom `.avant_PERM2` et noter leurs empreintes.
2. Ajouter à la main les blocs §3 et §3.1 ; vérifier que chaque fichier reste un JSON lisible.
3. Session neuve : aucun avertissement de réglage ; `/permissions` montre les règles.
4. Témoins sans donnée réelle : un fichier témoin vide de sens, de nom visé par un refus, sous `preparation` (Read refusé ; noter si Grep sur `preparation` le restitue) ; lecture d'un document autorisé acceptée ; au même emplacement dans un arbre `.worktrees`, même résultat. Sur demande expresse de Kris, une évaluation en ligne sans effet (`node -p 1`) pour constater le refus. Aucun essai sur un fichier exclu réel. Supprimer les témoins.
5. Témoin non conforme, travail courant bloqué ou avertissement : restaurer les deux copies, session neuve. Sinon commit du réglage projet par Kris ; SECURITY relit par Read.

**A3 après application** : une fois par session lisant G:, contrôle des racines, puis recherche de configurations dans les seuls dossiers de la mission (`SEC-D173.md` §A et §D.6). D'ici là, §A inchangé.

## 7. Réserves

- **Bloquantes** : aucune règle réputée active avant application par Kris et témoins ; aucun agent ne modifie un réglage ; cette politique n'ouvre ni corpus, ni production, ni distant, ni écriture.
- **Non bloquantes** : syntaxe et portée des motifs à constater ; listes à compléter au fil des découvertes ; à réexaminer avant production ou ouverture à des tiers (D-125).
