# PROC-UNIQUE : mise en service et première conversation

## Ce que Kris devra faire
1. Dire la phrase d'accord du §C.
2. En une séance : empreintes sur votre poste ; **vérifier que votre compte mène à votre fiche (bloquant)** ; migrations, inscriptions, contrôles, mots de passe, purge.
3. Dans votre n8n : imports, « Appels », essais de refus, calendrier, conversation, remise en état.
4. À part, sans attendre ENGINE : INC-DROITS (urgent, avec ses propres phrases).

---

**Statut : procédure de mise en service (D-499). Aucun SQL essayé.** Remplace `AVIS-UNIQUE` §2 après l'avenant identité (D-483). Seul opérateur : Kris. Rien sans la phrase du §C.

**Avis.** SECURITY : `preparation\SOURCES\AVIS-UNIQUE-2B.md` ; il règle les points marqués [S] et prévaut sur `AVIS-UNIQUE-2` partie A. QUALYS : `QUAL-INT.md` §16 à §22 et `QUAL-F1.md` ; ils règlent les points [Q]. Analyse du relevé : `engine\releve_prod\ANALYSE.md`.

**pg_net (FanZone)** : classé « à corriger », inscrit au backlog ; le préalable A1 est réuni à ce titre. Ni requête `FZ_NET`, ni phrase d'arbitrage, ni coupure obligatoire.

**INC-DROITS** : incident FanZone distinct. Ce qui suit remplace les consignes de relevé et d'ajustement du paragraphe INC-DROITS du §A : geste B fait, jouez la variante « après B » du geste 2 et son retour ; geste B non fait, la `01c` de CORE. Aucun nouveau relevé n'est exigé pour ENGINE. Geste C : après la `01c`.

**Publication (geste 10)** : seulement si n8n l'exige, pour la Passerelle, la copie, « Appels » et le conducteur, chacun avec sa liste d'appelants ; jamais l'entrée, le banc ni le lancement ; puis dépublication.

**Non fait par les agents** : `empreintes.js --verif` et `essais_mise_en_service.js` (commandes refusées), et le contrôle des colonnes de `releve_prod\sql\01`.

## Précisions de lecture (D-502) : elles priment sur les passages qu'elles nomment

1. **Le geste 1 passe avant toute requête, à chaque fenêtre.** La requête `en_retard` (geste 7) ne se joue jamais avant lui ; à la première fenêtre, seulement après les gestes 2 et 7. Aux fenêtres suivantes, l'ordre est : geste 1, puis la réouverture du geste 13 s'il y a eu coupure de fin de séance, puis `en_retard`.
2. **Geste B d'INC-DROITS fait, avant ou après la `01c` : ne jouez jamais le `01c_RETOUR` de CORE**, même là où le geste 2 le nomme. Le §D prévaut.
3. **Un retour ne se joue que sur régression ou sur écart**, jamais à la suite de l'aller.
4. **Préalable A3** : « avis et addendum » désigne `AVIS-UNIQUE-2B` (avec `AVIS-UNIQUE-2` §A.3 et §A.5 pour `02d` et les fichiers `sql\`) ; aucun autre addendum n'est attendu. Seuls les fichiers qu'il nomme se jouent. L'empreinte de ce document n'y figure pas (geste 0).
5. **INC-DROITS au §A** : le paragraphe qui demande de rejouer `Q2.sql` et d'attendre un addendum ne s'applique plus.
6. **Fiches** : un renvoi écrit au §A compte comme un renvoi, ainsi que les passages de la fiche que le passage renvoyé désigne pour ses réglages. `<FICHE>` n'est établie qu'au geste 5 ; sa saisie dans l'entrée, au geste 9, reprend cette valeur. Aucun de ces renvois ne dispense des gestes 1 et 5. Un passage déclaré périmé au §E ne se suit jamais, même désigné par un renvoi. Ce point ne retire rien au paragraphe « Prévalence » du §A : aucun passage d'une fiche n'en change l'ordre des gestes 1 et 5, et la fiche §3 ne se joue pas.

## A. Préalables (tous réunis, sinon on ne commence pas)

| N° | Condition |
|---|---|
| A1 **[S]** | Blocage Q1 FanZone levé par écrit (`ANALYSE.md` §1). Si la levée passe par un fichier SQL neuf, cette procédure est à compléter |
| A2 **[Q]** | Avenant identité qualifié. Après tout refus et relivraison, les empreintes changent |
| A3 **[S]** | Avis et addendum AUTORISÉS nommant chaque fichier et son empreinte : ceux de `engine\mise_en_service\EMPREINTES.txt` et de `engine\releve_prod\EMPREINTES_RELEVE.txt`. Conducteur : sha256 `8b9b4b8f8f169a98aa8916fe458071aa123ebf62b9b3e8af1e6b09374d06d63b` **[Q]** |
| A4 **[S]** | La phrase du §C, dite par vous |
| A5 | Fiche §0.5 à 0.7 : aucun GO de S1 ; « Appels » sauvegardé hors dépôt (`engine\appels\FICHE_SAISIE.md` §1) ; vous seul ouvrez ces workflows. Plafond de dépense posé chez le fournisseur du modèle |

**INC-DROITS** (indépendant, urgent, avec ses propres phrases : `preparation\SECURITE\INC-DROITS_plan.md`) : au relevé, le geste B **n'était pas fait**. Si vous le faites avant la séance : rejouez ensuite `preparation\SOURCES\releve\Q2.sql` sur FanZone et rendez le CSV ; l'équipe ajuste `01c` et son retour, addendum. Sinon `01c` s'arrêtera de lui-même.

**Fiches de saisie** : `C:\NILS\nils-engine\engine\mise_en_service\FICHE_SAISIE_PO.md` (« fiche ») et `C:\NILS\nils-engine\engine\appels\FICHE_SAISIE.md`. **Là où ce document diffère, il prévaut** (§E). Valeurs à préparer : fiche §0.A, hors dépôt.

**Prévalence.** Ce document prévaut sur les deux fiches en tout point, que le passage figure ou non au §E. Des fiches, on ne suit que les passages auxquels un geste renvoie. Aucun passage d'une fiche ne dispense des gestes 1 et 5, n'en change l'ordre ni ne permet de saisir `<FICHE>` autrement qu'au geste 5.

**Règles de séance.** Arrêt au premier écart, sans correction à chaud. Un fichier modifié après l'avis : arrêt. De l'import de la copie à la fin de la fenêtre, aucun GO n8n à un agent (clé des agents suspendue : conseillé). Ne renvoyez que codes et messages expurgés ; aucune valeur, aucun mot de passe, aucune capture avec donnée. SQL : coller dans l'éditeur du bon projet, remplacer les repères `<…>` **dans l'éditeur seulement**, ne pas enregistrer la requête.

## B. Gestes, dans l'ordre

### 0. Empreintes (poste, PowerShell)
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\mise_en_service\build\empreintes.js --verif
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\releve_prod\build\empreintes_releve.js --verif

Attendu, première commande : `22 fichiers conformes à EMPREINTES.txt`. Seconde commande : **un seul** écart, la ligne de `PROC-UNIQUE.md` (document complété après le relevé des empreintes, non recalculé) ; elle sort alors en erreur, c'est attendu. Tout autre écart, ou une commande qui échoue autrement : arrêt, sans contournement.

Si le geste B d'INC-DROITS est fait, en plus :

    Get-FileHash -Algorithm SHA256 -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\20261204_01c_fanzone_definer_sans_public_apres_B_NON_APPLIQUEE.sql","C:\NILS\nils-engine\engine\releve_prod\20261204_01c_fanzone_definer_sans_public_apres_B_RETOUR.sql" | Format-List Hash,Path

Attendu : les deux valeurs d'`AVIS-UNIQUE-2B` §3 (majuscules indifférentes). Arrêt sinon.

### 1. ÉTAPE BLOQUANTE : votre compte mène à VOTRE fiche **[S]**
Avant toute migration et toute lecture par la chaîne. Où : éditeur SQL **FanZone**.

    Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\sql\01_fanzone_verif_ma_fiche.sql" -Raw -Encoding UTF8 | Set-Clipboard

Attendu : **une seule ligne**, `fiches_trouvees` = 1, vos prénom, nom, licence et ligue. Notez hors dépôt l'identifiant `fiche`.
**Arrêt** : aucune ligne, plusieurs, ou un seul élément qui n'est pas le vôtre. Rien d'autre n'est fait ; ne corrigez pas la donnée ; signalez « rattachement non conforme », sans valeur. Retour : sans objet (lecture).
**Arrêt aussi** si la requête est en échec (erreur, ou repère `<MON_COMPTE>` non remplacé). Ce geste est la première requête de la séance sur une base. Tant qu'il n'a pas rendu « c'est moi », ne faites aucune autre requête, aucune migration, aucun appel de la porte et aucune saisie de `<FICHE>`.

### 2. Migrations (un fichier entier à la fois)

| | Base | Copie (PowerShell) | Attendu | Retour (§D) |
|---|---|---|---|---|
| a, si B **non fait** | FanZone | `Get-Content -LiteralPath "C:\NILS\depot_cartes\core\consultation\corrections\migrations\20261204_01c_fanzone_definer_sans_public_NON_APPLIQUEE.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | sans erreur ; puis un usage courant de l'application (commentaire, suivi, carte) répond | `01c_RETOUR` de CORE, sur régression seulement |
| a, si B **fait** | FanZone | `Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\20261204_01c_fanzone_definer_sans_public_apres_B_NON_APPLIQUEE.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | idem | retour « après B », sur régression seulement |
| b | FanZone | `Get-Content -LiteralPath "C:\NILS\nils-engine\engine\identite\migrations\20261204_01_fanzone_nils_consultation_v1_2_NON_APPLIQUEE.sql" -Raw -Encoding UTF8 \| Set-Clipboard` **[Q]** | sans erreur | `01b` |
| c | EOS | `Get-Content -LiteralPath "C:\NILS\depot_cartes\core\consultation\corrections\migrations\20261204_02_eos_engine_NON_APPLIQUEE.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | sans erreur | `02c` : **accord distinct** |
| d | EOS | `Get-Content -LiteralPath "C:\NILS\nils-engine\engine\identite\migrations\20261204_03_eos_engine_orchestration_tours_v1_2_NON_APPLIQUEE.sql" -Raw -Encoding UTF8 \| Set-Clipboard` **[Q]** | sans erreur | `03b` v1.2 |
| e | EOS | `Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\20261204_02d_eos_definer_sans_public_NON_APPLIQUEE.sql" -Raw -Encoding UTF8 \| Set-Clipboard` **[S]** | sans erreur ; le chat répond ; l'évaluation du laboratoire sera constatée à son prochain usage | retour `02d`, rôle coupé |

Une seule des deux lignes « a ». Si elle s'arrête d'elle-même, l'état n'est pas celui supposé : arrêt, signaler.

**Jamais `02a` ni `02c` ; rien du dossier `releve_prod\genere_brut\` ; pas les `01`, `03`, `03b` ni le `02d` « RELEVE_ET_GENERATION » de CORE.** Puis, au tableau de bord des deux projets : ni `nils_consultation` ni `engine` dans les schémas exposés par l'API. Arrêt : toute erreur (chaque fichier est une transaction : rien n'en est appliqué [non essayé]) ; ne pas passer au suivant.

### 3. Inscriptions
| Base | Copie | Attendu |
|---|---|---|
| FanZone | `Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\sql\02_fanzone_inscription.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | 1 ligne insérée |
| EOS (liste ENGINE **et** tarif) | `Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\sql\03_eos_inscriptions.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | sans erreur |
| EOS, vérification | `Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\sql\04_eos_verif_inscriptions.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | `n` 1, `minuscules` true, `lignes_tarif` 1, `ecrit_parametres` et `ecrit_tarifs` false ; `plancher_usd` : votre plafond de tour au moins le double (fiche §0.E) |

Aucune insertion dans `comptes_alpha` sur EOS. Retour : §D.

### 4. Contrôle C (avant tout mot de passe)
    Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\sql\05_fanzone_controle_C.sql" -Raw -Encoding UTF8 | Set-Clipboard
    Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\sql\06_eos_controle_C.sql" -Raw -Encoding UTF8 | Set-Clipboard

Attendu : une ligne par base ; cinq `false` ; `appartenances` 0 ; `ecrivantes` **0** ; sur FanZone `comptes_actifs` **1**. Arrêt : tout autre résultat ; pas de mot de passe.

### 5. ÉTAPE BLOQUANTE (suite) : la porte rend la même fiche
FanZone :

    Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\sql\07_fanzone_porte_identite.sql" -Raw -Encoding UTF8 | Set-Clipboard

Attendu : `ok` true, `mode` `L`, `resultat.est_moi` true, `resultat.joueur_id` **égal à l'identifiant noté au geste 1**. C'est `<FICHE>`. Arrêt et coupure (§D) sinon.
Alors seulement, première lecture de données :

    Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\sql\08_fanzone_porte_index.sql" -Raw -Encoding UTF8 | Set-Clipboard

Attendu : `ok` true, votre index, lu par vous seul. Aucun appel de la porte sur EOS.

### 6. Mots de passe et identifiants n8n
Fiche §4, inchangée : `\password` sous `psql` de préférence ; identifiants `FanZone — nils_passerelle` et `EOS — nils_engine`. Attendu : test de connexion réussi. Retour : supprimer l'identifiant, couper le rôle.

### 7. Purge à 30 jours **[S]**
EOS n'a pas `pg_cron` : **ne pas utiliser `cron.schedule`**. Dans votre n8n, un workflow neuf `NILS PILOTE — purge engine` : un déclencheur planifié quotidien, un nœud Postgres « Execute Query » `select engine.purger();`, identifiant `EOS — nils_engine` ; réglages de conservation et MCP de la fiche §0.D. L'exécuter une fois à la main, puis **l'activer** (une planification inactive ne purge rien ; seule activation de cette chaîne, à nommer par SECURITY).
Attendu : réponse portant `jours` = 30. Arrêt : erreur. Retour : désactiver. Tant que `nils_engine` est coupé, la purge échoue.

Le workflow porte ces deux nœuds seulement ; le texte `select engine.purger();` est exact, sans expression, paramètre ni argument ; aucun autre déclencheur ni appelant. Réponse sans `jours` = 30 : ne pas activer. Conseillé au début de chaque fenêtre, éditeur EOS : `select count(*) as en_retard from engine.orch_tours where cree_le < now() - interval '31 days';` attendu 0.

### 8. Passerelle
Fiche §6 et §0.D. Importer `C:\NILS\nils-engine\engine\passerelle\n8n\NILS_Passerelle_consultation_v1_1_nils.json`, inactive. Attendu et retour : fiche §6.

### 9. Imports **[Q]**
Fiche §7.1 à §7.4, tous inactifs :
- copie : `…\engine\competences\calendrier\candidat\NILS_ENGINE_Calendrier_passerelle.workflow.json` (compte réel ; `identite_imposee_porte` reste `false`) ;
- conducteur : `…\engine\conducteur\V04_2R_RAC\candidat\workflow_conducteur_v0_4_2r_rac_cand.json`, **deux identifiants** : `EOS — nils_engine` (`Comptes de test (lecture seule)`) et `FanZone — nils_passerelle` (`Sceller l'identité (lecture seule)`) ; 53 nœuds ;
- entrée : `…\engine\entree_pilote\candidat\NILS_PILOTE_entree_conversation.workflow.json` (compte, `<FICHE>` du geste 5 ; jamais activée ni publiée) ;
- `…\engine\mise_en_service\banc\NILS_PILOTE_banc_refus.workflow.json` et `…\NILS_PILOTE_lancement_calendrier.workflow.json`.

(`…` = `C:\NILS\nils-engine`.) Arrêt : identifiant ou cible non résolus. Retour : supprimer les workflows importés, vider les appelants.

### 10. « Appels »
`engine\appels\FICHE_SAISIE.md` §1 à §7, avec les valeurs de la fiche §8. Attendu : `Saisie conforme (…)`. **Ensuite seulement, retirer de la liste tous les appelants sauf `ID_K`** (liste d'origine notée avant). Publier seulement si n8n l'exige **[S]**. Retour : `FICHE_SAISIE.md` §8.

### 11. Essais de refus, avant toute lecture par n8n
Fiche §9.1, §9.2 et §9.4 dans n8n. §9.3 et §9.6, FanZone :

    Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\sql\09_fanzone_refus.sql" -Raw -Encoding UTF8 | Set-Clipboard

Attendu : `membre_fourni` = `identite_fournie_refusee` ; `compte_invente` = `compte_non_autorise`. §9.5 : rejouer le geste 4 FanZone, `comptes_actifs` 1.
Puis retirer `ID_B`, `banc_inscrit: false`, relire la Passerelle à l'écran (`compte` et `resultat` inchangés, appelant `ID_C` seul). **Tout conforme seulement** : `identite_imposee_porte: true` dans la copie. Retour : `false`.

### 12. Calendrier seul, puis conversation
1. Fiche §10.1 : lancement manuel, **une fois**. Attendu : tableau de la fiche ; `texte_servi` = **votre** calendrier et votre club. Fiche qui n'est pas la vôtre : **coupure**. Nom de modèle rendu différent : arrêt ; ligne de tarif à ce nom (même table), saisie fiche §7.3, couverte par la phrase **[S]**. Puis **supprimer** le workflow de lancement.
2. Fiche §10.2 : entrée pilote, un message à la fois. Premier `erreur_conducteur` sur une rédaction : cesser. Cesser quand le reste d'enveloppe approche la réservation.

### 13. Fin de fenêtre
Fiche §10.3 : « Appels » rétabli et sa liste d'origine, `Retour conforme (…)` ; dépublier ce qui a été publié ; vider les appelants du conducteur ; banc et lancement supprimés ; **la purge reste active**. Conseillé, non obligatoire : couper `nils_passerelle` entre deux séances (première commande du §D.1). Réouverture, seulement après cette coupure de fin de séance et après contrôle que n8n est dans l'état prévu, éditeur FanZone : `alter role nils_passerelle login;`. Après une coupure pour écart : nouvel accord. La relecture d'empreinte d'« Appels » à `3827ed9e…` est faite par l'équipe, en lecture seule, sous GO de ZEUS.

## C. Phrase d'accord (AVIS-UNIQUE-2B)
« J'autorise la mise en service décrite dans PROC-UNIQUE, par moi-même, avec les seuls fichiers nommés par AVIS-UNIQUE-2B : en production, la lecture par moi de mon rattachement à ma fiche, avant tout ; sur FanZone la migration 01c (celle de CORE si le geste B d'INC-DROITS n'est pas fait, la variante « après B » s'il l'est) et la migration 01 version 1.2, sur EOS les migrations 02, 03 version 1.2 et 02d, retraits compensés à PUBLIC compris ; l'inscription de mon seul compte sur FanZone, et sur EOS de mon compte dans la liste ENGINE et des lignes de tarif, nom rendu compris ; mes essais de la porte et de refus ; les mots de passe posés par moi seul ; la purge à 30 jours par un workflow planifié activé, qui efface définitivement, et son retrait ; la coupure des rôles, la réouverture par moi après une coupure de fin de séance, et en cas d'écart les retours 01b, 01c correspondant, 02d et 03b, jamais 02c, et sans 02a ; dans mon n8n, que je suis seul à ouvrir et modifier, les imports, mon compte et ma fiche saisis par moi seul, « Appels » réservé au nouveau conducteur le temps de la fenêtre puis rétabli et relu en lecture seule sous GO de ZEUS, la publication seulement si n8n l'exige, jamais de l'entrée, puis la dépublication, les essais de refus, mon calendrier et la conversation sur mon seul compte, sans conservation d'exécution et sans accès d'agent. J'accepte que ma question, mes questions précédentes masquées et des résultats réduits partent vers OpenAI, que le golf, la ville, la ligue et le nom d'une épreuve puissent révéler mon club ou porter un nom de personne, et que cet envoi ne soit pas constaté à l'écran. Je prends acte que pg_net est reclassé « à corriger » : cette mise en service ne retire pas à nils_passerelle l'accès au schéma net hérité de PUBLIC. »

## D. Retour arrière
1. **Coupure** : désactiver les workflows, vider les appelants, puis :

       Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\sql\90_fanzone_coupure.sql" -Raw -Encoding UTF8 | Set-Clipboard
       Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\sql\91_eos_coupure.sql" -Raw -Encoding UTF8 | Set-Clipboard

   (le second seulement si `02` est appliquée). Attendu : sans erreur.
2. Rétablir « Appels » ; supprimer copie, entrée et lancement s'ils portent votre compte.
3. SQL **seulement si nécessaire**, rôle coupé :

| Retour | Base | Copie | Effet |
|---|---|---|---|
| `01b` | FanZone | `Get-Content -LiteralPath "C:\NILS\depot_cartes\core\consultation\corrections\migrations\20261204_01b_fanzone_nils_consultation_RETOUR.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | retire porte, liste et rôle |
| `01c_RETOUR` de CORE | FanZone | `Get-Content -LiteralPath "C:\NILS\depot_cartes\core\consultation\corrections\migrations\20261204_01c_fanzone_definer_sans_public_RETOUR.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | **seulement si le geste B n'a jamais été fait** ; sur régression ; rouvre `PUBLIC` |
| `01c` retour « après B » | FanZone | `Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\20261204_01c_fanzone_definer_sans_public_apres_B_RETOUR.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | **dès que B est fait**, avant ou après la `01c` ; sur régression ; ne touche pas les deux fonctions de B. La consigne « rejouer le retrait » de la fiche §R.3 est sans objet |
| `02d` retour | EOS | `Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\20261204_02d_eos_definer_sans_public_RETOUR.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | rouvre `PUBLIC` sur 8 fonctions |
| `03b` v1.2 | EOS | `Get-Content -LiteralPath "C:\NILS\nils-engine\engine\identite\migrations\20261204_03b_eos_engine_orchestration_tours_v1_2_RETOUR.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | efface tours, état, liste ENGINE et tarifs ; désactiver la purge |

`02c` : accord distinct. Réouverture après coupure pour écart : votre accord.

## E. Passages périmés des fiches et pièces (ne pas les suivre)

| Pièce, passage | Périmé | À faire à la place |
|---|---|---|
| fiche, en-tête, §0.4, §R titre | renvois à `SRC-PROC` §3 et à sa phrase | ce document, phrase du §C |
| fiche §0.1 | `02d` « à écrire » | écrite : `engine\releve_prod\` |
| fiche §0.3 | la seule commande `empreintes.js` | geste 0 (les deux) ; `EMPREINTES.txt` ne nomme pas `02d` |
| fiche §1, lignes d et f | `02a` ; `02d` sans chemin | geste 2 |
| fiche §2 | insertion EOS dans `comptes_alpha` ; retour `02b` | geste 3 ; §D |
| fiche §3 | porte EOS `conseil_referentiel` | aucune porte EOS ; gestes 1 et 5 ajoutés |
| fiche §5 | branche `pg_cron` | geste 7 |
| fiche §0.C et §8 | « Appels » : liste existante plus `ID_K` | après `Saisie conforme`, `ID_K` seul (geste 10) |
| fiche §0.D « Aucun workflow activé » | sans la purge | sauf la purge (geste 7) |
| fiche §R.3, §L | `02b` ; liste sans `releve_prod` | §D ; geste 2 |
| fiche §L « À importer », colonne Étape | numéros de `SRC-PROC` | gestes 8, 9 |
| `EMPREINTES.txt` | ligne `02a` et retour `02b` | hors fenêtre |
| `AVIS-UNIQUE` §1.4, §2 ; `SRC-PROC` §3 ; `APRES_Q1_Q3.md` §6 | alias, recette, anciens fichiers, anciennes empreintes | ce document et l'avis à venir |
| `mise_en_service\alias\` | tout | abandonné : ne rien jouer |
| fiche §0.A ligne `<FICHE>` ; §3 porte `identite` et `index_joue` ; §7.3 « égale au `joueur_id` du §3 » | constat « c'est bien la vôtre » sans attributs ; lecture `index_joue` sans condition | gestes 1 et 5 : `<FICHE>` = identifiant noté au geste 1, rendu égal par la porte (`07`) ; `08` seulement après `07` conforme |

## F. Non établi
Tout SQL (jamais exécuté) ; comportement de n8n (publication, appelants en lancement manuel, planification, pooler) ; état des bases depuis le relevé ; état d'INC-DROITS après le relevé ; colonnes de `sql\01` ; les deux commandes refusées ; empreinte de ce document après report ; besoin réel des rôles de laboratoire sur les 8 fonctions de `02d`.
