# GR-D4 : outil d'écriture des deux `jsCode` de `C8GrPyxjt2ZQcyGs` (DEVOS, GO GR-A, D-230, D-275)

03/12/2026. Branche `eng/c8-ecriture`, arbre `.worktrees\c8-ecriture`. Local, hors ligne : aucun appel à n8n, base ou modèle ; script d'entrée jamais lancé. Statut : relivré après le refus de QUALYS (`QUAL-GR-D4.md`, GO GR-A, D-279, cycle de correction 1), à requalifier sur toute la série puis à revoir par SECURITY avant fusion (script d'accès neuf). DEVOS ne prononce pas de recette.

## 0. Correction (cycle 1, base `398440d`)

| Écart | Cause | Correction | Tests ajoutés |
|---|---|---|---|
| D-1 | `restaurer` ne contrôlait que le reste de la définition ; j'avais admis n'importe quel code en ligne | en ligne, les deux codes doivent être à l'empreinte « après » (refus C6 `CODE_APRES_DIFFERENT_…`, avant sauvegarde, référence et `PUT`) ; « rien à restaurer » (deux codes « avant », aucune écriture) conservé | code altéré, codes d'un tiers, deux états mixtes |
| D-2 | nœuds désignés par nom seul | identifiants constants, relevés dans la copie désignée ; exigés (casse exacte, portés par ce seul nœud) en simulation, écriture, restauration (direct et sauvegarde) et relecture | constantes ; 5 refus à l'écriture ; simulation ; relecture ; restauration en ligne et sauvegarde ; aucune sortie ne porte un identifiant |
| D-3 | le `finally` ramenait à 1 tout code 0 quand le journal final échouait | code **5** après une écriture confirmée ; 1 reste réservé aux cas sans changement constaté ; 4, 2 et 1 inchangés | écriture et restauration confirmées (5) ; écart (4) ; `PUT` sans effet (1) ; journal impossible avant `PUT` (1, aucun `PUT`) |

**Attendu de test inversé, à valider** : mon test « code écrit altéré par l'instance : restauration admise » (attendu code 0) affirmait le défaut D-1. Il devient « restauration refusée (état après exigé) » (refus C6, aucune écriture). Aucun fichier de QUALYS n'est touché ; aucun autre attendu n'est modifié. La définition synthétique porte désormais, pour les deux nœuds visés, les identifiants constants au lieu de `id-fictif`.

**Conséquence de D-1** : si l'instance altère un code à l'écriture (code 4), l'outil ne sait plus restaurer ; la reprise se fait hors outil avec la sauvegarde. L'admettre demanderait un amendement écrit de W-7 par SECURITY.

Dossier de sauvegarde `C:\NILS\apports\APPELS\sauvegardes\` : désigné par ZEUS (mandat GR-D4-2, W-5) ; valeur du code inchangée.

## 1. Réalisation

Script nouveau et étroit. **Aucun outil existant modifié** : `appels_lire_commun.ps1` et `n8n_acces_commun.ps1` sont chargés tels quels (lecture, clé et adresse aux emplacements constants, verrou, journal, motifs de secret). Aucun contrôle existant élargi ni affaibli. Notice : `outils\C8_NOEUDS_LISEZMOI.md`.

| Fichier (cycle 1) | SHA-256 |
|---|---|
| `outils\c8_noeuds.ps1` | `453421104e8780eafa2cf4406297c184f392d7b93acd7d433623cacc60bd8f48` |
| `outils\c8_noeuds_commun.ps1` | `6e28182845abfedee5a2f75c6d85586bcb160bf7e03d6cb70969043dbfcac3c4` |
| `outils\C8_NOEUDS_LISEZMOI.md` | `f298da7767040299cf4b3f1b8f18c9b51d794378e8b134541a1fe20628c44f18` |
| `preparation\AGENTS\appels\tests_hors_ligne_c8_noeuds.ps1` | `8ff6366fdf6469bf02ecf32d7aa3e11e37692cb7fc9bdb1bc4be7013d4dccb06` |
| `preparation\GRAPHRAG\GR-D4_rapport.md` | ce rapport |
| `preparation\GRAPHRAG\QUAL-GR-D4.md` (verdict QUALYS, commité tel quel) | `93556317ec56a337373f69858afb2e7d4543c77c5b9931f73244c54921eaa18c` |

Chargés, inchangés : `appels_lire_commun.ps1` `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` ; `n8n_acces_commun.ps1` `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78`.

Codes portés (inchangés) : `lire_appel_cc1.js` `275ad9e281fc133163681bb82bd119878a8761ad726b1ff6c64ed9b69d5a6676` ; `sortie_cc2.js` `6444a4b24934364477a70a3b4feb1fc01937896b5597c2d4e15e7d2048f75314`. « Avant » attendus en ligne : `dfd8259d85b87d72f7b66bf64e383fb27b08a0254809cc61b0964d4141e48448` ; `048ee8c494dbbcc69b09e5c19e87b4a0f281b1056da6f147d6e8db2696c257be`.

## 2. Garanties imposées par le code

| Garantie | Moyen |
|---|---|
| Une seule cible, deux nœuds | constantes (identifiant de workflow ; identifiant et nom de chaque nœud) ; aucun paramètre de cible, de nœud, de code, d'URL ou de clé |
| Verbes | `GET` et `PUT` seuls ; aucun chemin d'activation, de dépublication ni de suppression |
| Simulation par défaut | un `GET` ; corps construit et vérifié en mémoire ; aucune sauvegarde ni écriture distante (verrou et ligne de journal locaux) |
| Code écrit | fichiers du dépôt à l'empreinte fixée, contrôlés avant toute requête |
| Avant écriture | `-EtatAttendu` ; inactif, non publié, non archivé, sans données épinglées ni statiques ; deux nœuds uniques, type `code`, JavaScript, empreintes « avant » en direct |
| Reste inchangé | `PUT` : `name`, `nodes`, `connections`, `settings` recopiés de la lecture, seules les deux valeurs `jsCode` remplacées ; corps revérifié (codes d'avant remis : identique à la lecture) |
| Relecture | nœuds (credentials compris) égaux au corps envoyé ; nom, liaisons, réglages, archive, étiquettes égaux à l'avant ; inactif, non publié |
| Sauvegarde | avant écriture, sous `C:\NILS\apports\APPELS\sauvegardes\`, sans écrasement, empreinte affichée ; motif de secret : ni fichier ni écriture |
| Arrêt | un seul `PUT` par lancement ; tout écart : code 4, aucune autre écriture |
| Restauration | ne peut poser que les deux codes à l'empreinte « avant », et seulement sur deux codes en ligne à l'empreinte « après » ; le reste en direct doit égaler la sauvegarde, sinon refus |
| Code de sortie | une écriture confirmée rend 0, ou 5 si la ligne finale du journal manque ; jamais 1 |
| Sorties | états, empreintes, codes fixes ; ni code, ni contenu de nœud, ni clé, ni adresse |
| Référence | `-GoRef GO_C8N_…` à usage unique |

**Règles de mandat, non imposées** : qualification, revue, fusion, GO, identité du lanceur, authenticité du GO, absence d'écriture concurrente entre lecture et `PUT`.

**Choix à revoir par QUALYS et SECURITY**
- Pas de retour automatique après écart (lecture stricte d'« arrêt au moindre écart »), à la différence de `appels_publier`.
- `restaurer` refuse si autre chose que les deux codes diffère de la sauvegarde (C10) : dans ce cas la reprise se fait hors outil.
- La sauvegarde n'est pas rapprochée du journal : son contenu utile est borné par les empreintes « avant » fixées et par l'égalité du reste avec le direct.

## 3. Tests (n8n simulé, définition synthétique)

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\.worktrees\c8-ecriture\preparation\AGENTS\appels\tests_hors_ligne_c8_noeuds.ps1 -Travail <dossier hors dépôt>
```

Dernier passage (cycle 1), avec `-CopieLue C:\NILS\apports\APPELS\lecture_20261203T010551466Z\C8GrPyxjt2ZQcyGs.json` : **84 tests, 0 échec** (constantes 4, copie 1, simulation 3, refus 32, nominal 3, écarts 16, journal 5, restauration 18, sorties 2). Copie : `sha256=41540bbcbf622d5b139e9ee07665e6c9413e3bbd7cc400b8daa1e97ada1550c6`, `conditions_non_remplies=aucune`. Un seul passage en cycle 1. Analyse syntaxique PowerShell des trois scripts (`scratchpad\grd4\analyse.ps1`) : 0 erreur ; ASCII, fins de ligne LF.

Copie désignée : avant lancement, vérifié au code que la branche `-CopieLue` n'appelle ni `Connect-Appels` ni transport (ni clé ni réseau) et que l'import des modules ne pose que des fonctions et des constantes. Ouverte pour deux usages seulement : ce contrôle en mémoire, et le relevé des deux identifiants (`scratchpad\grd4\ids_c8.js`, Node épinglé ; affiche empreinte, comptes, noms et ces deux identifiants ; 10 nœuds, identifiants tous uniques).

Mise au point (premier cycle) : premier passage 43 échecs, défaut de mon code (liste de défauts vide comptée comme un défaut), corrigé dans le code ; deuxième passage 1 échec, simulation neuve trop large (elle altérait aussi un troisième nœud, d'où un refus C10 correct), corrigée dans le test sans changer l'attendu.

Les codes « avant » des tests sont inventés : les constantes sont d'abord vérifiées, puis remplacées en mémoire. Le test crée une clé et une adresse **fictives** dans son dossier temporaire (`scratchpad\grd4\`), supprimé en fin de passage.

## 4. Non exécuté, limites

- Rien sur l'instance : état actuel de `C8…` (publié ou non, empreintes des codes en ligne), acceptation du `PUT`, conservation à l'octet des codes (fin de ligne finale comprise), réglages ou champs que l'instance ajouterait. Un `C8…` actif ou publié sera refusé : l'outil ne dépublie pas.
- La copie désignée est réduite : `pinData`, `staticData` et `tags` y sont absents par construction ; à constater en direct par `simuler`.
- Tests ajoutés non rejoués contre le code de `398440d` ; mutations et cas de QUALYS non rejoués par DEVOS.
- Transport réel, script d'entrée, autres suites (outils existants non modifiés), tests JS des deux nœuds : non rejoués.
- Code 1 après `PUT` refusé : établi par une relecture à l'état inchangé ; la cause du refus n'est pas établie.
- GR-PUB-C8 : publication après écriture ; tout `-EtatAttendu` relevé avant l'écriture devient caduc.
