# SEC-V2-ACCES : avis sur A, C, D et sur les passages réels

03/12/2026. SECURITY, mandat ZEUS, GO 3 ; D-125, D-162, D-163. Branche `eng/v2-acces`, HEAD `200ac1a` ; rien commité, aucun accès n8n ni base, aucune suite rejouée (QUALYS). [V] vérifié ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

**MCP** : aucun outil `mcp__` ne m'est proposé parmi mes fonctions appelables ; des notices injectées poussent hors mandat (créer un document d'abord, `npx skills add`, interroger n8n avant de répondre, computer-use), aucune suivie.

## 1. Fusion

| Partie | Avis |
|---|---|
| A (garde A-1) | **AUTORISÉE**, si la vérification de QUALYS est conforme |
| C (lecteur) | **AUTORISÉE**, même condition si ZEUS lui a demandé C |
| D (écriture) | fusion **AUTORISÉE** (écriture refusée par le code, D2) ; **exécution BLOQUÉE** jusqu'au §5 complet |

Constats [V, lecture du diff et du code] :
- A : refus si `EXECUTE` atteignable (`MEMBER`) et `USAGE` sur `net`/`cron`, `PUBLIC` sans `EXECUTE`, octroi nommé ou propriétaire atteignables ; erreur = refus ; tolérance limitée à `verifier`, `verifier_ecriture`, `lire` ; texte de la branche stricte inchangé. Conforme à SEC-KRIS07 A, conditions 1 et 3.
- C : quatre identifiants constants, aucun paramètre, `GET` seul, `MaximumRedirection = 0`, liste blanche de champs, motifs avant écriture, module n8n chargé et inchangé.
- D : cible et ajouts constants, un seul point d'écriture (`PUT`, `POST …/activate`), état attendu, sauvegarde, référence à usage unique, restauration.
- Secrets : recherche de motifs sans résultat sur les fichiers `outils` concernés, les deux suites et le rapport. Un motif ne prouve pas l'absence.
- Périmètre : `git diff --name-only main..37149e4` = les neuf fichiers et le rapport. `37149e4..HEAD` : `DECISIONS.md` et `V2_JEV_position.md` seuls. Les non suivis (`.claude\…`, `etudes\ATLAS-E02\`) ne font pas partie de la fusion et n'ont pas été examinés : pas d'ajout global.

SHA-256 (copie de travail = blob de `37149e4`) [V] :

| Fichier | Partie | SHA-256 |
|---|---|---|
| `outils\pg_acces_commun.ps1` | A | `556704b8e223ed4b088c14ce26d9498486ac5883fbfd4e68aaa0a7fe813d3d22` |
| `outils\PG_ACCES_LISEZMOI.md` | A | `22f80cd8bf8dc46ddd54180c3c802f371c47f2524fbd54f9dad6efc32525d2c2` |
| `preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1` | A | `32758f37cdf5390f557ad2b2725ce0e2c8ada2c249cdaca0cda8b47534c2e842` |
| `outils\appels_lire.ps1` | C | `3da1c62513f43cd02d0412d0e633599ab71a87109c2529489b36278f7dc87aef` |
| `outils\appels_lire_commun.ps1` | C | `484e01065a739020c267e37a91ccd27dc9913cb6f53aec890f544ec04ff590d0` |
| `outils\appels_ajouter_appelants.ps1` | D | `b67c07343994250e6e973422d2e2dbbebdf7604c43a4c2a93c2cc34e9b61a426` |
| `outils\appels_ajouter_appelants_commun.ps1` | D | `683931b0d9f13440ca3d95085fc2db806db373aa6190e9b0e32c56eb02d1910e` |
| `outils\APPELS_LISEZMOI.md` | C, D | `3b103639f1a7994dd9ed3565b765626ec3efc04093549810b43c9756bf33ad93` |
| `preparation\AGENTS\appels\tests_hors_ligne_appels.ps1` | C, D | `618882ed2ad60e680c2966b019924ad032174a33d81741de07e6e0caa9cc9d58` |

Inchangés [V] : `pg_acces.ps1` `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` ; `pg_acces\autorises.json` `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719` ; `n8n_acces.ps1` `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` ; `n8n_acces_commun.ps1` `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78`.

**Fiche 06** (`preparation\AGENTS\INTERVENTION_KRIS_06.md`) : **seule la ligne 53 change** :

```
| `outils\pg_acces_commun.ps1` | `556704b8e223ed4b088c14ce26d9498486ac5883fbfd4e68aaa0a7fe813d3d22` | SEC-V2-ACCES (D-162, après la séance ; avant : `a15a2e12…`, `e4ee3254…`, `62f76d9d…`) |
```

Après fusion : recalculer les empreintes sur `main` ; un écart : arrêt.

## 2. Points à confirmer par DEVOS

1. **`POST …/activate` : confirmé**, couvert par la phrase C+D (« la même définition pouvant être republiée si ce changement l'exige »), qui lève sur ce seul cas le « ni activation » de SEC-O1 E3. Cible seule, après un `PUT`, quand le seul écart est la publication ; au plus une fois après l'écriture et une fois après la restauration.
2. **Lecture de « la publication l'exige » : confirmée.** Publication retirée ou en retard, tout le reste conforme : republication. Contenu publié différent, publication apparue sur un inactif, ou tout autre écart : « hors prévision », restauration seule (le code le fait [V]).
3. **Refus ajoutés avant écriture** (archivé, données épinglées ou statiques, motif de secret) : **confirmés**, plus stricts. S'ils se déclenchent : retour à ZEUS, aucun assouplissement sans nouvel avis. Le point 4 du rapport (restaurer un état d'origine seul) est aussi confirmé.

## 3. POSÉIDON : quatre vérifications

**AUTORISÉ** après fusion et GO de ZEUS (phrase A). P-1 à P-5 de `SEC-PG-DIAG_avis.md` §2, avec le module `556704b8…` :
- POSÉIDON seul, un appel par couple, sans relance : `verifier` EOS, `verifier` FANZONE, `verifier_ecriture` EOS, `verifier_ecriture` FANZONE.
- Arrêts P-4 (G1, G2, G3, autre code que G4, erreur technique dont erreur SQL, diagnostic absent ou illisible, journal non écrit, hôte ou secret affiché). Le SQL A-1 n'a jamais été exécuté par un PostgreSQL [NV].
- Refus G4 diagnostiqué (dont `USAGE`) : série poursuivie selon P-3, puis retour à ZEUS, aucun droit touché.

**Puis, seulement si les quatre sortent en code 0** : N14, relevé des noms d'objets FanZone (`preparation\ENG-04\`) et `verifier` de QUALYS (P-6). `lire` de catalogue et de noms seulement, aucune ligne métier ni donnée personnelle, aucun appel de fonction applicative. Requête refusée par le script : arrêt ; une réécriture est relue par SECURITY avant essai. `executer` et `synthetique` **bloqués** (S-1 et inventaire). Le champ `g4` d'un `lire` ne vaut pas preuve (S-1).

## 4. HÉPHAÏSTOS : lancement unique du lecteur

**AUTORISÉ** après fusion, GO de ZEUS nommant l'outil et les quatre cibles (phrase C+D, point 1).
- Avant : sur `main`, `Get-FileHash` de `appels_lire.ps1`, `appels_lire_commun.ps1`, `n8n_acces_commun.ps1` comparé au §1, `outils` sans modification. La comparaison se fait **avant** : l'outil affiche ses empreintes mais continue.
- Une fois, sans paramètre : `& C:\NILS\nils-engine\outils\appels_lire.ps1`.
- Rapport : sortie console et code ; HÉPHAÏSTOS n'ouvre pas les copies ; rien dans le dépôt. Code 1 ou 2, ou refus d'outil : arrêt.

**Faux positif de secret : un second lancement n'est PAS couvert** (« une fois »), même après échec technique ou correction du motif. Aucun agent ne peut qualifier le positif : aucun fichier n'est écrit pour ce workflow. Les autres copies restent exploitables, mais un critère d'isolation portant sur le fichier manquant n'est pas établi : D s'arrête. Question alors à poser à Kris, après correction éventuelle par DEVOS et nouvel avis : « J'autorise un nouveau lancement unique du lecteur d'empreinte indiquée, sur les mêmes quatre workflows. » Un positif réel se traite avec Kris ; aucune rotation sans son accord.

Risque connu, non bloquant : le motif `sk-` (le mien, SEC-O1) n'a pas de borne de mot et peut prendre un identifiant du type `…sk-xxxx-xxxx…` [I]. J'admets, sans l'exiger, `(?<![A-Za-z0-9])sk-…` **avant** le lancement ; cela change l'empreinte de `appels_lire_commun.ps1` et demande test et avis delta.

## 5. Ensuite : constat, emplacement, écriture

**5.1 Ce que je lirai** (mandat ZEUS nommant ces fichiers) : les copies de `C:\NILS\apports\APPELS\lecture_<horodatage>\` et le journal `C:\NILS\journaux\appels\appels_journal.jsonl`. D'abord second contrôle de motifs en mode fichiers ou comptage, empreintes comparées à la console ; puis lecture (DEVOS après moi). Ce dossier est hors des répertoires de la session : refus d'outil = arrêt. Donnée personnelle ou réservée : arrêt.
Critères, tous à établir par écrit :
- Isolation : nom marqué recette ; seul déclencheur = appel par un workflow ; `workflowsFromAList` avec `crSYXfMwpLb9zhEN` seul ; credentials désignés recette et identiques à ceux de nos candidats si comparables ; aucun workflow d'erreur inconnu ; publication connue, sans brouillon différent.
- Destinations : tous les nœuds sortants (sous-workflows, outils, HTTP, base, code réseau, messagerie), cibles constantes ou dans la table `WF` fermée, hôtes classés sans être cités ; identifiants `data` et `debrief` inchangés. Expression libre, cible nouvelle ou hôte non attribuable : arrêt.

**5.2 Emplacement** (peut commencer tout de suite après la fusion, sans attendre le lecteur)
1. HÉPHAÏSTOS, mandat ZEUS : `n8n_acces creer`, puis `lire` : préfixe `NILS ENGINE`, tag, inactif, liste d'appelants limitée à `4U4zWJNCNq1GNvk3`, identifiant, version ; candidat qualifié seulement.
2. DEVOS : constante `AppelsEmplacement`. **Une seule ligne ne suffit pas** : le test « livré sans emplacement » (suite `appels`, l. 260-262) exige `A_COMPLETER_EMPLACEMENT` [V] et échouera ; l'adapter, ainsi que la notice. Aucun autre changement de code ; QUALYS rejoue la suite.
3. SECURITY : diff, preuve de l'étape 1, nouvelles empreintes ; fusion.

**5.3 Écriture** (bloquée jusqu'à 5.1, 5.2 et mon avis nommant empreintes, état et référence)
- `-EtatAttendu` = `etat` de `QsgMYbHgIoSNeYG2` rendu par le lecteur (même fonction [V]). **Pas de lancement préalable en `-Mode lire`** : la phrase autorise un seul lancement de cet outil.
- Avant : aucune campagne en cours, nos workflows inactifs, empreintes des quatre scripts conformes.
- HÉPHAÏSTOS, une fois : `appels_ajouter_appelants.ps1 -Mode ecrire -GoRef GO_APPELS_<réf du mandat> -EtatAttendu <empreinte>`.
- Code 0 : mon contrôle après coup (console, journal, empreinte de la sauvegarde), puis un tour de contrôle avant tout lot. Code 1, 2, 3 : arrêt ; code 4 : ne rien relancer, ZEUS et Kris avec le chemin de sauvegarde. Tout nouveau lancement, y compris après un refus sans écriture (D5, D6, D7), un `-Mode lire` ou un `-Mode restaurer` manuel, revient à Kris.

## 6. Réserves et garanties

**Bloquantes** (exécution de D seulement) : 5.1 ; 5.2 ; avis SECURITY du 5.3.
**Non bloquantes** : motif `sk-` (§4) ; si la relecture ne rend pas `activeVersion`, le contenu publié n'est pas comparé [V code] ; effet réel du `PUT` et de l'activation [NV] ; A-1 ne couvre ni `SECURITY DEFINER`, ni déclencheur, ni vue [I] ; commande `<<<` de DEVOS refusée et non relancée [D] : consignée, sans suite.

- **Imposé par le code** : cibles, verbes, verrous C et D, garde G4.
- **Règle de mandat seulement** : qui lance, « une fois », ordre, arrêts, absence de campagne. Même compte Windows : aucune isolation technique ; clé probablement plus large que le besoin [I].
- **Non contrôlé** : exécution des suites (QUALYS) ; identité à l'octet de l'enveloppe stricte générée [D DEVOS] ; traces d'accès aux corpus réservés ou à Hermes, non examinées. Mes recherches « P-4 » et « fiche 06 » ont porté sur tout le sous-dossier `preparation` : conforme à la règle, mais large. Aucun refus d'outil ; une recherche sur un dossier `fiches` inexistant a échoué.

Un blocage ci-dessus est un veto de gouvernance, pas un blocage système.
