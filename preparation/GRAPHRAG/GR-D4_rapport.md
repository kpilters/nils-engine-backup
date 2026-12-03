# GR-D4 : outil d'écriture des deux `jsCode` de `C8GrPyxjt2ZQcyGs` (DEVOS, GO GR-A, D-230, D-275)

03/12/2026. Branche `eng/c8-ecriture`, arbre `.worktrees\c8-ecriture`. Local, hors ligne : aucun appel à n8n, base ou modèle ; script d'entrée jamais lancé. Statut : livré, à qualifier par QUALYS puis revoir par SECURITY avant fusion (script d'accès neuf). DEVOS ne prononce pas de recette.

## 1. Réalisation

Script nouveau et étroit. **Aucun outil existant modifié** : `appels_lire_commun.ps1` et `n8n_acces_commun.ps1` sont chargés tels quels (lecture, clé et adresse aux emplacements constants, verrou, journal, motifs de secret). Aucun contrôle existant élargi ni affaibli. Notice : `outils\C8_NOEUDS_LISEZMOI.md`.

| Fichier neuf | SHA-256 |
|---|---|
| `outils\c8_noeuds.ps1` | `de8cdea55015e1b1cb879d8a7dc6ce6f618c2039ffa7852ab9ec56a3a559c21d` |
| `outils\c8_noeuds_commun.ps1` | `c6314c8bd056447d4de172cbbc7396e465c8eab013dac240f5fa348170da7387` |
| `outils\C8_NOEUDS_LISEZMOI.md` | `928f4686484e5322bb980293a133e3f75ff6378c8e0b3d3f5aba059e6cfa16da` |
| `preparation\AGENTS\appels\tests_hors_ligne_c8_noeuds.ps1` | `17d18503e012299b61f81e57ca4cabc20fa49f14e28b51c83550ba4a50714374` |
| `preparation\GRAPHRAG\GR-D4_rapport.md` | ce rapport |

Chargés, inchangés : `appels_lire_commun.ps1` `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` ; `n8n_acces_commun.ps1` `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78`.

Codes portés (inchangés) : `lire_appel_cc1.js` `275ad9e281fc133163681bb82bd119878a8761ad726b1ff6c64ed9b69d5a6676` ; `sortie_cc2.js` `6444a4b24934364477a70a3b4feb1fc01937896b5597c2d4e15e7d2048f75314`. « Avant » attendus en ligne : `dfd8259d85b87d72f7b66bf64e383fb27b08a0254809cc61b0964d4141e48448` ; `048ee8c494dbbcc69b09e5c19e87b4a0f281b1056da6f147d6e8db2696c257be`.

## 2. Garanties imposées par le code

| Garantie | Moyen |
|---|---|
| Une seule cible, deux nœuds | constantes ; aucun paramètre de cible, de nœud, de code, d'URL ou de clé |
| Verbes | `GET` et `PUT` seuls ; aucun chemin d'activation, de dépublication ni de suppression |
| Simulation par défaut | un `GET` ; corps construit et vérifié en mémoire ; aucune sauvegarde ni écriture distante (verrou et ligne de journal locaux) |
| Code écrit | fichiers du dépôt à l'empreinte fixée, contrôlés avant toute requête |
| Avant écriture | `-EtatAttendu` ; inactif, non publié, non archivé, sans données épinglées ni statiques ; deux nœuds uniques, type `code`, JavaScript, empreintes « avant » en direct |
| Reste inchangé | `PUT` : `name`, `nodes`, `connections`, `settings` recopiés de la lecture, seules les deux valeurs `jsCode` remplacées ; corps revérifié (codes d'avant remis : identique à la lecture) |
| Relecture | nœuds (credentials compris) égaux au corps envoyé ; nom, liaisons, réglages, archive, étiquettes égaux à l'avant ; inactif, non publié |
| Sauvegarde | avant écriture, sous `C:\NILS\apports\APPELS\sauvegardes\`, sans écrasement, empreinte affichée ; motif de secret : ni fichier ni écriture |
| Arrêt | un seul `PUT` par lancement ; tout écart : code 4, aucune autre écriture |
| Restauration | ne peut poser que les deux codes à l'empreinte « avant » ; le reste en direct doit égaler la sauvegarde, sinon refus |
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

Dernier passage : **64 tests, 0 échec** (constantes 3, simulation 2, refus 27, nominal 3, écarts 15, restauration 13, sorties 1). Analyse syntaxique PowerShell des trois scripts : 0 erreur ; ASCII.

Mise au point : premier passage 43 échecs, défaut de mon code (liste de défauts vide comptée comme un défaut), corrigé dans le code ; deuxième passage 1 échec, simulation neuve trop large (elle altérait aussi un troisième nœud, d'où un refus C10 correct), corrigée dans le test sans changer l'attendu.

Les codes « avant » des tests sont inventés : les constantes sont d'abord vérifiées, puis remplacées en mémoire. Le test crée une clé et une adresse **fictives** dans son dossier temporaire (`scratchpad\grd4\`), supprimé en fin de passage.

## 4. Non exécuté, limites

- Rien sur l'instance : état actuel de `C8…` (publié ou non, empreintes des codes en ligne), acceptation du `PUT`, conservation à l'octet des codes (fin de ligne finale comprise), réglages ou champs que l'instance ajouterait. Un `C8…` actif ou publié sera refusé : l'outil ne dépublie pas.
- Copie de lecture non ouverte par DEVOS (non nommée au mandat). Le contrôle `-CopieLue` (empreintes « avant », forme, corps, motifs de secret, en mémoire) est écrit mais **non exécuté** : à lancer par QUALYS sur la copie que ZEUS désignera.
- Transport réel, script d'entrée, autres suites (outils existants non modifiés), tests JS des deux nœuds : non rejoués.
- Code 1 après `PUT` refusé : établi par une relecture à l'état inchangé ; la cause du refus n'est pas établie.
- GR-PUB-C8 : publication après écriture ; tout `-EtatAttendu` relevé avant l'écriture devient caduc.
