# QUAL-MAINT : qualification du paquet de maintenance

03/12/2026. QUALYS, mandat ZEUS (GO 3, D-210). Rien n'a été appliqué au réglage réel.

## Verdict

**Remise à Kris REFUSÉE en l'état.** Deux écarts à la doctrine dans les définitions préparées (E1, E2) et un chemin critique du script non qualifiable sans artifice (N1). Après correction : requalification complète, pas seulement des points corrigés.

## Version testée

Empreintes SHA256 de `preparation\MAINTENANCE\` identiques avant et après (21 entrées, avant le présent fichier). Entre autres :
`appliquer_maintenance.ps1` C9EFA81C…9627CEC ; `reglage_projet.json.prepare` 296648B3…AD403523 ; `PROCEDURE_MAINTENANCE.md` D7A39434…D4EEF ; `DOCTRINE_NILS_FACTORY.md` E4CCDBC7…F6B6763.
Liste complète : `<scratchpad>\qual-maint\candidat_avant.txt` et `candidat_apres.txt` (dossier temporaire de session, non durable).

## 1. Script (arborescences factices, fichiers synthétiques écrits par QUALYS)

Lecture préalable : un seul chemin fixe, la valeur par défaut `-Racine 'C:\NILS\nils-engine'` ; tous les autres sont dérivés de `$Racine` (`.claude`, `preparation\MAINTENANCE\maintenance_v1`, `preparation\temoin_maint1.*`, `.worktrees\TEMOIN_MAINT1`). Aucun réseau, aucun réglage utilisateur. `-Racine` toujours fourni lors des essais ; script lancé en place (version exacte du candidat).

| Cas | Résultat |
|---|---|
| Verifier, arbre conforme | CONFORME ; inventaire avant/après identique (30 entrées) : aucune écriture |
| Verifier, dérive devos (2 au lieu de 1) + sauvegarde préexistante | NON CONFORME, 2 écarts, code 1 |
| Verifier, réglage préparé JSON invalide | NON CONFORME, « illisible » |
| Verifier, comptes 35/2/213 | NON CONFORME, comptes signalés |
| Appliquer sans confirmation | revérifie, puis « Confirmation non recue… rien n'a ete modifie » ; inventaire identique |
| Appliquer sur arbre en dérive | refus avant confirmation |
| RetourArriere sans confirmation | refus, inventaire identique |
| Temoins | 4 témoins créés et affichés ; second lancement refusé (« Existe deja ») |
| Nettoyer, cas nominal | 4 témoins et dossiers vides retirés ; seul reste `.worktrees` vide (existe déjà dans le dépôt réel) |
| Nettoyer, témoin altéré + fichier étranger | fichier altéré et fichier étranger conservés, dossiers non vides conservés, code 1 |
| Sortie de `-Racine` | aucune : réel vérifié après essais (aucun `*maint1*` sous `preparation`, aucun `TEMOIN_MAINT1`, aucun `*MAINT1*` sous `.claude`) |

**N1, non exécuté** : la confirmation `SESSIONS FERMEES` se tape au clavier ; elle ne peut être fournie sans artifice (redirection ou substitution de `Read-Host`). Non qualifiés : Appliquer jusqu'au bout (sauvegardes, copie, contrôles), retour arrière automatique sur écart, RetourArriere réussi, Ctrl+C. Relus seulement : logique cohérente (contrôle des sauvegardes par empreinte avant toute restauration). La procédure dit encore « jamais exécuté » : à corriger en « essayé sur arborescence factice, hors application et retour arrière ».

Limites du contrôle de dérive (lecture) : il compte les lignes actuelles perdues et `Compare-Object` ignore la casse ; une dérive de même nombre ou de casse seule passe.

## 2. Fichiers préparés

- JSON analysé (ConvertFrom-Json, PowerShell 5.1) : réglage préparé valide, **36/2/213**, aucun doublon, aucune `allow` reprise en `ask`/`deny`, mode sans contrôle désactivé ; bloc utilisateur valide, 3/3 ; bloc de la procédure identique au fichier (12 lignes, ordre compris).
- Réglage réel (Read et Grep seulement, pas d'analyse JSON par terminal, mandat) : 168 entrées `deny`. Copie préparée : les 168 identiques (relecture ligne à ligne, décalage constant de 42 lignes), virgule ajoutée après `"PowerShell(*nils-scraper*)"`, 45 ajouts (41 `Read`, 2 `EncodedCommand`, `Invoke-Expression`, `iex`). **Aucun refus actuel retiré.** Aucune règle `allow` de commande.
- Différences, définitions et Skill (relecture Read ; lignes retirées / ajoutées) :

| Fichier | Retirées | Ajoutées |
|---|---|---|
| zeus | 15, 25, 27, 50, 65 | `autoCompactWindow` ; relecture ciblée ; `ETAT.md` court + archives ; motifs Kris (retire « migration de base », « workflow n8n distant » ; ajoute droits, données personnelles, protections, ouverture de chantier, distant hors GO) ; limite distante ; chaîne sans SECURITY systématique ; section « Doctrine de fonctionnement » |
| security | 12, 13, 42 | `autoCompactWindow` ; périmètre « sensible » ; pas de passage obligé en local ; secrets contrôlés si accès, identifiants ou données ; proportion ; arrêt au refus |
| athena, atlas | aucune | `autoCompactWindow` |
| devos | 26 | `autoCompactWindow` ; conduite au refus ; autonomie locale et relecture avant commit ; bonnes pratiques de terminal |
| qualys | 32 | `autoCompactWindow` ; empreintes début/fin ; autonomie locale et refus |
| hephaistos, poseidon | 28, 29 | `autoCompactWindow` ; GO de chantier ; refus ; interdits réduits ; terminal |
| zeus-delivery-review | 12, 14 à 19, 25, 40 | chaîne renumérotée, SECURITY conditionnel ; conditions de fusion ; empreinte fusionnée ; reprise ciblée ; moments des empreintes |

Toutes annoncées par SEC-MAINT01 au niveau de la catégorie. En-têtes (`tools`, `disallowedTools`, `model`), veto de SECURITY, indépendance de QUALYS, Hermes, production : inchangés.

**Écarts à la doctrine (motifs du refus)**
- **E1** : « un programme par commande » est **maintenu** par la doctrine (§2, validé par Kris D-195) pour toute commande qui écrit à distance, **supprime ou réécrit**. DEVOS et QUALYS le présentent comme simple bonne pratique ; HÉPHAÏSTOS et POSÉIDON ne le rendent obligatoire que pour l'écriture distante. Seul ZEUS le transcrit (et encore : « réécrit l'historique » au lieu de « réécrit »).
- **E2** : la conduite après refus de ZEUS omet deux conditions de la doctrine §3 : « le motif affiché n'évoque rien de cela » (c) et « le nouveau mandat nomme l'action et son effet comme exclus ».

Non bloquant : le niveau 3 de ZEUS ne cite pas `etudes\ATLAS-E02` ni l'écriture sur G: (tenus par le réglage). L'`ask` de la réserve du banc n'est essayé (T4) que dans un arbre `.worktrees`, pas dans le dépôt principal. Seul `banc_qr\reserve` est en `ask` sous `qualification\**` ; l'existence d'autres corpus réservés n'est pas vérifiée (hors mandat). `autoCompactWindow` : non vérifié.

## 3. Nombres de lignes attendus

Script 5/3/0/0/1/1/2/2 et Skill 9 : **conformes** aux différences relevées. Réglage : une seule ligne actuelle absente (`"PowerShell(*nils-scraper*)"`), conforme. À recalculer après correction de E1 et E2.

## 4. Procédure pour Kris

Suivable pour les étapes 1 à 5 : commandes à copier, résultat attendu, arrêt au rouge, retour arrière. Faiblesses : la partie facultative A (édition JSON au Bloc-notes, variables PowerShell) dépasse un usage non technique, sans moment d'exécution indiqué ; « non conforme » renvoie à l'étape 5, qui renvoie au nettoyage déjà fait (sans danger) ; mention « jamais exécuté » à mettre à jour (N1).

## Reproduire

Outil QUALYS `qual-maint\outils\qm.ps1` (dossier temporaire de session) : `-Action Generer -Variante conforme|derive|json|comptes`, puis
`powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\appliquer_maintenance.ps1" -Mode <Mode> -Racine "<arbre factice>"`, inventaires `-Action Inventaire` et `-Action Comparer`.

Indépendance : fonctionnelle seulement (même compte Windows). Aucun commit, aucune écriture sous `.claude`, aucun outil `mcp__`, aucun refus d'outil rencontré.
