# SEC-A1 : avis SECURITY avant fusion de l'annulation d'APP-4 (D-248, D-259, D-261)

03/12/2026. Arbre `C:\NILS\nils-engine\.worktrees\revert-app4`, commit `835717596a03af44d455e840b6a343c0abb585ce`, parent `7817b14`. [V] vérifié ; [D] déclaré ; [I] inféré ; [NV] non vérifié. Avis de gouvernance, pas un blocage ni une protection système.

## Avis

**Fusion locale sur `main` : AUTORISÉE sous conditions C-1 à C-4.** Aucune écriture n8n, SQL ou distante n'est couverte.

## Constats

- [V] Le commit touche 9 fichiers, tous sous `preparation\K2\campagnes\` : 7 modifiés, 2 tests retirés (16 ajouts, 416 retraits), conformes à l'inventaire de ZEUS.
- [V] `git diff` de `5128fd9` au commit : aucun écart sous `preparation\K2` ; sous `outils`, seuls les 3 fichiers de publication de `C8…` (GR-PUB-C8), conservés.
- [V] Les 7 SHA-256 recalculés égalent la notice ; appelant `132ea86652c3b80f31d66c76fd55e7760ae3c9a2c4cb1ae022ec95fe186e768d`, référence APP-3 de `PROCEDURE_AGENTS.md`.
- [V] `main` est à `b7e2c07` ; depuis le parent : `DECISIONS.md`, un rapport GRAPHRAG, deux fichiers HYBRIDE. Aucun fichier commun, rien sous `preparation\K2`, `outils` ni `.gitattributes`.
- [V] `garde.js` revient à la version antérieure à APP-4. Aucun script d'accès, réglage, politique ni définition d'agent n'est touché.
- Secrets : [V] aucun contenu neuf face à `5128fd9` pour les 9 chemins ; la notice ne porte que des empreintes et des commits. Aucun diff affiché.
- [D DEVOS] suites 344 et 1366 sans échec. Non rejouées par SECURITY.

## Effet sur E19 et les fenêtres de GR-A

- [V code, procédure] E19 et C3 lisent leurs références sur `refs/heads/main`. Après fusion, `main` redevient APP-3 : `modifier` et `publier` d'un appelant APP-3 ne sont plus refusés pour ce motif ; un candidat APP-4 le sera. `depublier` reste possible.
- [I] P-0 de `GR-06` et la condition « APP-4 installé avant toute fenêtre » perdent leur cause à la fusion (A-1, D-248). MN-A reste en sommeil.
- La fusion n'ouvre aucune fenêtre : les autres conditions de GR-A (SEC-GR-CHANTIER, SEC-GR-FINAL, SEC-PUB-C8, B-d à B-f, O-5, échéance du 10/12) restent entières.
- [D D-240] APP-4 n'a pas été installé. [NV] état actuel de l'appelant sur l'instance : à constater par la voie script avant la première fenêtre ; refus E19 ou écart : arrêt.

## Conséquences

**CODES E15** : [V] `CODES_ADMIS_E15.txt` hors du commit et égal à `5128fd9` ; aucun `require(` dans `campagnes\noeuds`. Aucun effet.

**Jetons, emplacements sur `main` après fusion**
- Table de l'appelant : [V] `preparer.js` et `codes_noeuds_campagne.json` ne contiennent plus aucun UUID. [I] `workflow_appelant_campagne.json` (UUID présents, non affichés) ne porte plus la table : il égale la version antérieure à APP-4.
- M2_01 : [I] restent les 7 fichiers de patrimoine de la liste fermée (SEC-APP4-Q §2.3) ; les trois chemins `campagnes` admis « hors dossier » ne valent plus pour `main`. Empreintes et occurrences non recontrôlées.
- V2 : [V, comptes seuls] les deux applications `V2_CARNET_01` gardent 5 lignes à UUID chacune (SEC-APP4 : 2 constantes, 3 fiches) ; les deux retraits, 1 ligne chacun.
- Les valeurs restent dans l'historique Git, sur `eng/v2-app4`, dans les arbres qui la portent [I] et, pour SYNTH-E1, en base. L'annulation ne les révoque pas. L'échéance SYNTH-E1 (SEC-ECH) reste le geste utile. Aucune suppression ni rotation demandée.
- [NV] UUID présents ailleurs (rapports de `CONVERGENCE_V2`, `MNEMO\QUAL-MN-01-bis.md` : 1 ligne) : nature non examinée, fichiers non touchés par le commit.

**Test du carnet V2** : [V lecture, l. 60-67] `carnet_v2\tests_hors_ligne_carnet_v2.js` attend la table APP-4 dans l'appelant et lit les deux tests retirés. [I] Il échouera sur `main` (non exécuté). Ce n'est pas une régression de la garde ; ne pas l'affaiblir ni le déclarer vert.

**Reprise future** : [I] l'annulation est faite par fichiers et `eng/v2-app4` est déjà dans l'ascendance de `main` : refusionner cette branche ne rétablirait pas APP-4, ou le rétablirait partiellement avec de nouveaux commits. Or E19 prend `main` pour référence, quelle qu'elle soit. Toute reprise : lot explicite, QUALYS, avis neuf.

## Conditions et réserves

**Bloquantes**
- **C-1** : verdict QUALYS favorable sur ce commit (D-248). Un échec du test carnet V2 dû à la seule cause ci-dessus doit y être nommé ; tout autre échec bloque.
- **C-2** : fusion locale sans affichage de diff. Conflit, ou nouveau changement de `main` sous `preparation\K2`, `outils` ou `.gitattributes` : retour en contrôle.
- **C-3** : après fusion et avant tout usage, `git diff --quiet 5128fd9 main -- preparation/K2` sort en 0 et l'appelant garde l'empreinte `132ea866…` ; résultat consigné.
- **C-4** : aucune fenêtre au titre de ce seul avis ; constat de l'appelant ci-dessus d'abord.

**Non bloquantes** : test carnet V2 en échec attendu (traitement à décider) ; notice `A1_annulation.md` et cet avis non commités ; arbres encore en APP-4 à ne pas employer comme source d'une fenêtre ; jetons subsistants.

Retour arrière : annuler la fusion (décision de ZEUS) ; cela rétablirait APP-4 comme référence et P-0.

## Limites

- Accès locaux : Git (`log`, `show --name-status`, `status`, `diff` en noms et comptes, `rev-parse`), sept empreintes, la notice, `EMPREINTES_…` (empreintes seules), extraits du test carnet V2, avis et procédure cités, `DECISIONS.md` ; recherches limitées à des sous-dossiers, en comptes pour les UUID.
- Non fait : tests, n8n, base, modèle, commit, fusion, `git config`. Ni G:, Hermes, `etudes\ATLAS-E02`, ni dossier restreint. Traces d'accès aux corpus réservés ou aux identifiants de Hermes non examinées.
- Aucun refus d'outil.
- Connecteurs : notices `claude-artifacts` (pousse à publier sans demande) et `computer-use` (pilotage du poste), hors mandat, non suivies ; aucun outil `mcp__` appelé.
