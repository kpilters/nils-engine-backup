# AVIS UNIQUE 2, partie B : passe courte et avis de mise en service

SECURITY, mission ID-AVIS, mandat ZEUS, 04/12/2026 (D-499). Lecture seule (Read, Grep, Glob) et écriture de ce seul fichier. Aucune commande, aucun script, **aucune empreinte recalculée** : celles citées sont recopiées des pièces. La partie A (`AVIS-UNIQUE-2.md`) n'est pas modifiée.
Marques : [V] lu par moi ; [D] déclaré par une pièce ; [I] inféré ; [NE] non établi.

## 0. Verdict

**AUTORISÉ SOUS CONDITIONS** : première mise en service et première conversation, un seul compte (Kris), Calendrier seul. **Aucun constat Critique ouvert dans la chaîne d'ENGINE ne la bloque.** Cet avis ne donne aucun GO.

**Conditions bloquantes de prise d'effet**
1. F-1 accepté par QUALYS : T1, T2 et T3 de `QUAL-F1.md` reportés mot pour mot dans `PROC-UNIQUE`, **sans autre modification des gestes 1 et 5, du §A ni du §E**, report constaté par lecture. Je ne juge pas F-1 à sa place. Aujourd'hui QUALYS dit « REFUSÉ en l'état » : l'avis ne vaut pas avant ce report.
2. Textes du §6.2 reportés (ils respectent la contrainte du point 1).
3. La phrase du §6.1, dite par Kris.

**Conditions bloquantes en séance** (arrêt au premier écart)

| Condition | Niveau S-6 : objet, qui, chemin, correction minimale |
|---|---|
| Geste 0 conforme ; seuls les fichiers du §7, inchangés | protection maintenue : un fichier modifié s'exécuterait sur la production sans relecture |
| Gestes 1 et 5 : la fiche est la sienne, et la porte rend la même | **Critique** (et condition de Kris, D-486) : données d'une autre personne ; la chaîne, par un lien profil-licence non vérifié ; les deux gestes |
| Contrôle C avant tout mot de passe : `ecrivantes` = 0, un seul compte actif | **Critique** : données réelles ; détenteur du mot de passe ou workflow le réutilisant ; fonctions écrivantes ouvertes à `PUBLIC` ; `01c` et `02d` puis contrôle |
| `identite_imposee_porte: true` après les essais de refus seulement ; fiche servie qui n'est pas la sienne : coupure | **Critique** : données d'une autre personne servies ; coupure |
| Geste B fait, avant ou après la `01c` : le `01c_RETOUR` de CORE n'est jamais joué | **Critique** : suppression de données par un visiteur ; Kris par erreur de fichier ; le retour rouvrirait les deux fonctions ; retour « après B » |
| Aucune conservation ; Kris seul ouvre et modifie ; aucun accès d'agent | condition de Kris (phrase, D-450) et niveau 3, inchangés |

Un second compte, un autre détenteur de l'identifiant, un SQL non fixe sous `nils_passerelle` ou un fichier modifié sortent du périmètre : avis neuf.

## 1. Reclassement S-6

Le blocage `pg_net` de la partie A est **remplacé par le classement ci-dessous**, par application écrite de la grille de Kris (D-491 ; doctrine §8, dernier point), non sur insistance.

### 1.1 `pg_net` : **à corriger**

- Portée réelle pour `nils_passerelle` [V `FZ_Q1.csv`, via la partie A] : il hériterait de `PUBLIC` l'usage de `net`, l'exécution de 12 fonctions et la lecture et l'écriture de la file et des réponses, comme 16 rôles à connexion, `anon` et `authenticated`.
- Motif : la chaîne livrée n'offre aucune voie du message ou du modèle vers un SQL libre ; il faudrait d'abord obtenir ou détourner l'identifiant. Risque conditionnel, non établi : pas Critique.
- Même rattachement : sous ce rôle, un SQL libre permettrait aussi de se déclarer un autre compte et d'appeler les fonctions restées ouvertes à `PUBLIC`, dont des `admin_get_*` (contrôles internes [NE]). Même niveau.
- **Correction avant mise en service : aucune.** Un retrait sur `net` pourrait couper des notifications sans bruit et sa faisabilité est [NE].
- **Recommandation pour le backlog** (après la première conversation, avant tout second compte ou autre détenteur) : lecture `FZ_NET` par Kris ; puis, avec CORE, accords nommés aux seuls rôles qui utilisent `net`, retrait à `PUBLIC` pour ceux-là et pour `nils_passerelle`, avec retour arrière, après avoir établi le propriétaire et la faisabilité ; examen des `admin_get_*`.

| Élément de la partie A | Sort |
|---|---|
| Requête `FZ_NET` (§A.1.6) | **plus nécessaire avant la mise en service** ; à corriger : première étape de l'entrée de backlog |
| Coupure à chaque fin de fenêtre (N-4) | **à corriger** : conseillée, non obligatoire ; la coupure sur écart reste obligatoire |
| Phrase d'arbitrage A.1.7 | **disparaît** ; reste une phrase de prise d'acte (§6.1) |
| N-1 (`FZ_NET` avant `01c`) | disparaît |
| N-2 (SQL fixes ; mot de passe posé par Kris, dans le seul identifiant n8n) | maintenu comme geste de procédure et protection des secrets, déjà dans la procédure |
| N-3 (aucun GO n8n à un agent) | maintenu : règle de séance et phrase |
| N-5 (caducité) | devient la limite de périmètre du §0 |
| `net` exposé par l'API ; relais exposés vers `net` | [NE] ; relève de FanZone, hors d'ENGINE. Moyen le plus court : lire les schémas exposés au tableau de bord |

### 1.2 Autres constats

| Constat | Niveau | Motif et suite |
|---|---|---|
| INC-DROITS (A.2) | **Critique, hors d'ENGINE** | voir §3 ; ne bloque pas la mise en service |
| `02d` retour : couper `nils_engine` d'abord | à corriger | le geste reste dans la procédure ; le fichier ne le contrôle pas |
| Purge (A.4) : texte exact, deux nœuds, aucun argument ni appelant | consigne de procédure | un argument remplacerait la durée ; reportée au geste 7 |
| Purge : échec muet | à corriger | requête de retard au début de chaque fenêtre (partie A §A.4) |
| Exclusion des agents par règle seulement | à corriger | suspendre leur clé n8n pendant la fenêtre |
| `nils_passerelle` hors du workflow Passerelle (O-1) ; porte `identite` ; lien profil-licence non vérifié (O-3) | à corriger avant tout second utilisateur | compensé ici par les gestes 1 et 5 |
| Résiduels dans `engine`, masquage sur la forme exacte, constante historique et libellé `sceau.source`, `service_role` non révoqué sur les tarifs, accès `lab_dev` | durcissement | à la stabilisation |
| Envoi vers OpenAI (K3), requête au modèle non constatée (E-3) | acceptation de Kris | dans la phrase |

## 2. Avis écrit exigé par D-376

**AVIS ÉCRIT ACCORDÉ, sous les conditions du §0, pour le seul conducteur**
`8b9b4b8f8f169a98aa8916fe458071aa123ebf62b9b3e8af1e6b09374d06d63b`
(`engine\conducteur\V04_2R_RAC\candidat\workflow_conducteur_v0_4_2r_rac_cand.json` ; empreinte recopiée de `QUAL-INT` §20 et `EMPREINTES.txt`, non recalculée).

**Portée exacte**
- import dans le n8n de Kris, avec les deux identifiants `EOS — nils_engine` et `FanZone — nils_passerelle` ;
- exécution par Kris seul, depuis l'entrée pilote nommée au §7 (panneau ; repli manuel nommé) ; appelant `ID_E` seul ; entrée jamais activée ni publiée ;
- publication seulement si n8n l'exige, à appelants listés, puis dépublication ;
- « Appels » avec les deux codes nommés, appelant `ID_K` seul pendant la fenêtre, cible Calendrier seule [V `preparer_les_appels.js` l. 35 : autres cibles nulles] ;
- un seul compte, aucune conservation ;
- fenêtres suivantes admises tant que fichiers, constantes, compte et modèle sont inchangés, sans GO de S1 ni reprise de B-e. Hors fenêtre : appelants du conducteur vides, « Appels » rétabli.

**Ne couvre pas** : B-e (non levée) ; tout autre conducteur, recette comprise, `crSYXfMwpLb9zhEN` ; `C8…` ; tout candidat modifié. D-376 reste entière pour eux. Mon avis antérieur sur `973d1ae0…` est caduc.

**Constaté par recherche** [V] : inactif, appelants vides sous liste, aucune conservation, MCP coupé ; deux appels HTTP vers l'API d'OpenAI ; deux appels de sous-workflow vers une même cible, à constater à l'écran comme étant « Appels » ; aucune occurrence des identifiants de `C8…` ni de `crSY…` ; aucune forme courante de secret (recherche non exhaustive). Le fichier n'a pas été relu en entier ; la comparaison au gel est celle de QUALYS [D].

| Point (`AV-IDENTITE` §5 / `QUAL-INT` §21) | Jugement |
|---|---|
| AV 1 / Q 1 : nouveau candidat | ci-dessus |
| AV 2 / Q 2 : deux identifiants de production, porte hors Passerelle | admis à un compte ; relire la Passerelle (geste 11) et `comptes_actifs` = 1 |
| AV 3 / Q 3 : sceau profil-licence | admis avec les gestes 1 et 5 ; `mon_joueur_id` conforme à Q3 [D `ANALYSE` §5], non revérifié |
| AV 4 / Q 4 : masquage, résiduels `engine` | suffisant à un compte [D QUAL] ; durcissement ; formule K3 conservée |
| AV 5 : CB sans alias, lancement manuel au compte réel | admis ; lancement supprimé après usage |
| AV 6 / Q 5, 6 : tarifs, insertions EOS, constante historique | admis ; listes limitées au seul compte de Kris ; durcissement |
| Q 7 : fichiers d'alias | exclus, à ne pas jouer |
| Q 8 : indépendance fonctionnelle seulement | noté |

## 3. Variantes `01c` « après B » et INC-DROITS

**ADMISSIBLES, aller et retour**, comme textes, jamais essayés sur une base. Ceci vaut la revue demandée par D-496.

| Fichier (`engine\releve_prod\`) | Empreinte [D `EMPREINTES_01c_apres_B.txt`] | Lu [V], comparé aux fichiers de CORE |
|---|---|---|
| `20261204_01c_fanzone_definer_sans_public_apres_B_NON_APPLIQUEE.sql` | `465fbca32ab1c836751412de9bc4eff7bef4fc337a8f679b43c15ad94318b914` | trois listes de 36 : les 38 de CORE sans les deux fonctions de B ; précontrôle ajouté exigeant l'état après B (`PUBLIC` et `anon` sans droit, `authenticated` et `service_role` avec) ; même forme, une transaction, aucun corps modifié |
| `20261204_01c_fanzone_definer_sans_public_apres_B_RETOUR.sql` | `b334fe76299fbbc3a0fdc80fab7274b58de8b91cbe111f4fbf94ea0b7418bdd0` | 36 réaccords et 7 retraits : le retour de CORE moins les deux réaccords ; les deux fonctions n'y figurent pas |

- **Bloquant** : variante seulement si B est fait ; son retour dès que B est fait, avant ou après la `01c`.
- Non bloquant : retour sans précontrôle, comme celui de CORE. Si le geste C précède la `01c`, aucun des deux allers ne passe [I] : faire C après.
- Script `ajuster_01c_apres_B.js` non relu.

**INC-DROITS, hors d'ENGINE** : **Critique** pour FanZone. D'après CORE [D], un visiteur avec la seule clé publique peut appeler `supprimer_competition`, d'effet inconnu. État depuis le relevé [NE]. Correction minimale : gestes A puis B de `INC-DROITS_plan.md`, avec leurs phrases, sans attendre ENGINE. ENGINE ne l'aggrave pas : après l'une ou l'autre `01c`, `nils_passerelle` ne tient pas ces fonctions de `PUBLIC` [I], et le contrôle C précède son mot de passe. Aucun appel de ces fonctions, par quiconque.

## 4. F-1

Voir §0, condition 1. L'acceptation de QUALYS cesse si les textes diffèrent [D `QUAL-F1`]. La fiche de saisie (`4798f2bc…`), refusée sur F-1 et non modifiée, n'est admise que sous `PROC-UNIQUE`.

## 5. Contrôles non faits

| Contrôle | Niveau | Ce qui en dépend, honnêtement |
|---|---|---|
| `engine\mise_en_service\build\empreintes.js --verif` (refusé, D-498) | à corriger | **non fait par les agents**. Aucun agent n'a revérifié depuis ID-Q que les 22 fichiers sont inchangés ; dernier constat QUALYS 22/22 [D `QUAL-INT` §22], « aucun fichier modifié » ensuite [D D-498]. La commande figurait déjà au geste 0, joué par Kris : sans résultat conforme chez lui, pas de séance. Son geste ne transforme pas le contrôle refusé en contrôle fait par la Factory ; si la commande échoue : arrêt, sans contournement |
| `engine\mise_en_service\tests\essais_mise_en_service.js` (refusé, D-498) | à corriger | **non fait**. Dernier résultat 16/16 [D `QUAL-INT` §22] ; rien ne le reprouve. Aucun geste de la séance n'attend de nouveau résultat tant qu'aucun fichier ne change |
| Colonnes de la requête `releve_prod\sql\01` (refusé, D-495) | à corriger | **non fait**. La requête peut échouer en séance : arrêt au geste 1 (T1), sans correction à chaud. La justesse de ses colonnes et de sa jointure n'est pas attestée par ce contrôle ; mon admission de la partie A (texte en lecture seule) ne le remplace pas. Restent la lecture par Kris de ses nom et licence et l'égalité rendue par la porte |

Backlog : établir avec Kris la cause du motif « Unauthorized Access » ; aucun rejeu sans son accord.

## 6. Phrase et report

### 6.1 Phrase d'accord unique (au mot près)

« J'autorise la mise en service décrite dans PROC-UNIQUE, par moi-même, avec les seuls fichiers nommés par AVIS-UNIQUE-2B : en production, la lecture par moi de mon rattachement à ma fiche, avant tout ; sur FanZone la migration 01c (celle de CORE si le geste B d'INC-DROITS n'est pas fait, la variante « après B » s'il l'est) et la migration 01 version 1.2, sur EOS les migrations 02, 03 version 1.2 et 02d, retraits compensés à PUBLIC compris ; l'inscription de mon seul compte sur FanZone, et sur EOS de mon compte dans la liste ENGINE et des lignes de tarif, nom rendu compris ; mes essais de la porte et de refus ; les mots de passe posés par moi seul ; la purge à 30 jours par un workflow planifié activé, qui efface définitivement, et son retrait ; la coupure des rôles, la réouverture par moi après une coupure de fin de séance, et en cas d'écart les retours 01b, 01c correspondant, 02d et 03b, jamais 02c, et sans 02a ; dans mon n8n, que je suis seul à ouvrir et modifier, les imports, mon compte et ma fiche saisis par moi seul, « Appels » réservé au nouveau conducteur le temps de la fenêtre puis rétabli et relu en lecture seule sous GO de ZEUS, la publication seulement si n8n l'exige, jamais de l'entrée, puis la dépublication, les essais de refus, mon calendrier et la conversation sur mon seul compte, sans conservation d'exécution et sans accès d'agent. J'accepte que ma question, mes questions précédentes masquées et des résultats réduits partent vers OpenAI, que le golf, la ville, la ligue et le nom d'une épreuve puissent révéler mon club ou porter un nom de personne, et que cet envoi ne soit pas constaté à l'écran. Je prends acte que pg_net est reclassé « à corriger » : cette mise en service ne retire pas à nils_passerelle l'accès au schéma net hérité de PUBLIC. »

### 6.2 Changements à reporter dans `PROC-UNIQUE` (DEVOS, sans script ; en plus de T1 à T3)

Ne rien changer d'autre aux gestes 1 et 5, au §A ni au §E.

**R1.** Remplacer la liste sous « ## Ce que Kris devra faire » :

> 1. Dire la phrase d'accord du §C.
> 2. En une séance : empreintes sur votre poste ; **vérifier que votre compte mène à votre fiche (bloquant)** ; migrations, inscriptions, contrôles, mots de passe, purge.
> 3. Dans votre n8n : imports, « Appels », essais de refus, calendrier, conversation, remise en état.
> 4. À part, sans attendre ENGINE : INC-DROITS (urgent, avec ses propres phrases).

**R2.** Remplacer les deux paragraphes « **Statut : projet DEVOS…** » et « **[Q]** dépend… » (avant le §A) :

> **Statut : procédure de mise en service (D-499). Aucun SQL essayé.** Remplace `AVIS-UNIQUE` §2 après l'avenant identité (D-483). Seul opérateur : Kris. Rien sans la phrase du §C.
>
> **Avis.** SECURITY : `preparation\SOURCES\AVIS-UNIQUE-2B.md` ; il règle les points marqués [S] et prévaut sur `AVIS-UNIQUE-2` partie A. QUALYS : `QUAL-INT.md` §16 à §22 et `QUAL-F1.md` ; ils règlent les points [Q]. Analyse du relevé : `engine\releve_prod\ANALYSE.md`.
>
> **pg_net (FanZone)** : classé « à corriger », inscrit au backlog ; le préalable A1 est réuni à ce titre. Ni requête `FZ_NET`, ni phrase d'arbitrage, ni coupure obligatoire.
>
> **INC-DROITS** : incident FanZone distinct. Ce qui suit remplace les consignes de relevé et d'ajustement du paragraphe INC-DROITS du §A : geste B fait, jouez la variante « après B » du geste 2 et son retour ; geste B non fait, la `01c` de CORE. Aucun nouveau relevé n'est exigé pour ENGINE. Geste C : après la `01c`.
>
> **Publication (geste 10)** : seulement si n8n l'exige, pour la Passerelle, la copie, « Appels » et le conducteur, chacun avec sa liste d'appelants ; jamais l'entrée, le banc ni le lancement ; puis dépublication.
>
> **Non fait par les agents** : `empreintes.js --verif` et `essais_mise_en_service.js` (commandes refusées), et le contrôle des colonnes de `releve_prod\sql\01`.

**R3.** Geste 0 : remplacer la ligne « Attendu : aucun écart… » par :

> Attendu, première commande : `22 fichiers conformes à EMPREINTES.txt`. Seconde commande : **un seul** écart, la ligne de `PROC-UNIQUE.md` (document complété après le relevé des empreintes, non recalculé) ; elle sort alors en erreur, c'est attendu. Tout autre écart, ou une commande qui échoue autrement : arrêt, sans contournement.
>
> Si le geste B d'INC-DROITS est fait, en plus :
>
>     Get-FileHash -Algorithm SHA256 -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\20261204_01c_fanzone_definer_sans_public_apres_B_NON_APPLIQUEE.sql","C:\NILS\nils-engine\engine\releve_prod\20261204_01c_fanzone_definer_sans_public_apres_B_RETOUR.sql" | Format-List Hash,Path
>
> Attendu : les deux valeurs d'`AVIS-UNIQUE-2B` §3 (majuscules indifférentes). Arrêt sinon.

**R4.** Geste 2 : remplacer la ligne « a » du tableau par ces deux lignes, et ajouter la phrase sous le tableau :

> | a, si B **non fait** | FanZone | `Get-Content -LiteralPath "C:\NILS\depot_cartes\core\consultation\corrections\migrations\20261204_01c_fanzone_definer_sans_public_NON_APPLIQUEE.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | sans erreur ; puis un usage courant de l'application (commentaire, suivi, carte) répond | `01c_RETOUR` de CORE, sur régression seulement |
> | a, si B **fait** | FanZone | `Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\20261204_01c_fanzone_definer_sans_public_apres_B_NON_APPLIQUEE.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | idem | retour « après B », sur régression seulement |
>
> Une seule des deux lignes « a ». Si elle s'arrête d'elle-même, l'état n'est pas celui supposé : arrêt, signaler.

**R5.** Geste 7 : ajouter à la fin :

> Le workflow porte ces deux nœuds seulement ; le texte `select engine.purger();` est exact, sans expression, paramètre ni argument ; aucun autre déclencheur ni appelant. Réponse sans `jours` = 30 : ne pas activer. Conseillé au début de chaque fenêtre, éditeur EOS : `select count(*) as en_retard from engine.orch_tours where cree_le < now() - interval '31 days';` attendu 0.

**R6.** Geste 13 : remplacer la phrase « Conseillé entre deux séances… (geste D1). » par :

> Conseillé, non obligatoire : couper `nils_passerelle` entre deux séances (première commande du §D.1). Réouverture, seulement après cette coupure de fin de séance et après contrôle que n8n est dans l'état prévu, éditeur FanZone : `alter role nils_passerelle login;`. Après une coupure pour écart : nouvel accord.

**R7.** §C : remplacer le titre par « ## C. Phrase d'accord (AVIS-UNIQUE-2B) » et le texte par la phrase du §6.1, au mot près.

**R8.** §D : remplacer la ligne `01c_RETOUR` du tableau par :

> | `01c_RETOUR` de CORE | FanZone | `Get-Content -LiteralPath "C:\NILS\depot_cartes\core\consultation\corrections\migrations\20261204_01c_fanzone_definer_sans_public_RETOUR.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | **seulement si le geste B n'a jamais été fait** ; sur régression ; rouvre `PUBLIC` |
> | `01c` retour « après B » | FanZone | `Get-Content -LiteralPath "C:\NILS\nils-engine\engine\releve_prod\20261204_01c_fanzone_definer_sans_public_apres_B_RETOUR.sql" -Raw -Encoding UTF8 \| Set-Clipboard` | **dès que B est fait**, avant ou après la `01c` ; sur régression ; ne touche pas les deux fonctions de B. La consigne « rejouer le retrait » de la fiche §R.3 est sans objet |

**R9.** §F : remplacer le texte par :

> Tout SQL (jamais exécuté) ; comportement de n8n (publication, appelants en lancement manuel, planification, pooler) ; état des bases depuis le relevé ; état d'INC-DROITS après le relevé ; colonnes de `sql\01` ; les deux commandes refusées ; empreinte de ce document après report ; besoin réel des rôles de laboratoire sur les 8 fonctions de `02d`.

## 7. Fichiers nommés (empreintes recopiées, non recalculées)

`M\` = `C:\NILS\depot_cartes\core\consultation\corrections\migrations\` ; `E\` = `C:\NILS\nils-engine\engine\`.

| SHA-256 | Fichier |
|---|---|
| `bee6bdb89374d5e54f22f717f8b73f16010adc861c4db4c03f0887ac312f37e2` | `M\20261204_01c_fanzone_definer_sans_public_NON_APPLIQUEE.sql` |
| `f942acd1a09d75febfd0fa062cff5cd6ae00a9b560b8abe5fb6b88df546a6cd2` | `E\identite\migrations\20261204_01_fanzone_nils_consultation_v1_2_NON_APPLIQUEE.sql` |
| `1d06aec7ab9fe36bbe91aeb49999af60a225313a1b91c61a5adf66d70ae2caaa` | `M\20261204_02_eos_engine_NON_APPLIQUEE.sql` |
| `2c7e89ad8562871466ead76babc6b799af38ec36d826baa66f024cca7c9018b7` | `E\identite\migrations\20261204_03_eos_engine_orchestration_tours_v1_2_NON_APPLIQUEE.sql` |
| `272cda7e9dcc2d1c98be9c8633dca5c72358f415d2aab72eb48c9f2350eabd9c` | `M\20261204_01b_fanzone_nils_consultation_RETOUR.sql` |
| `a8c52fb0b39460468ba246e81b426cbd273bfb6429800e0a802bba70cd67aec2` | `M\20261204_01c_fanzone_definer_sans_public_RETOUR.sql` |
| `e4251157a8222850de8341d22d16729388dbd4673df695086db2c4f5c1f433c5` | `E\identite\migrations\20261204_03b_eos_engine_orchestration_tours_v1_2_RETOUR.sql` |
| `10e62d990b17825da984438e37c899e22fd1cd83e2784630a235017d3656ac09` | `E\passerelle\n8n\NILS_Passerelle_consultation_v1_1_nils.json` |
| `2b971f501c0c221a07a2050ab7a48cdee58d68e1d7a25379a30cd3b1544c3711` | `E\competences\calendrier\candidat\NILS_ENGINE_Calendrier_passerelle.workflow.json` |
| `8b9b4b8f8f169a98aa8916fe458071aa123ebf62b9b3e8af1e6b09374d06d63b` | `E\conducteur\V04_2R_RAC\candidat\workflow_conducteur_v0_4_2r_rac_cand.json` |
| `fa8194ab5c02d798bbb8d3590c0f82deafdec44a1f000f03802695f33022d56f` | `E\entree_pilote\candidat\NILS_PILOTE_entree_conversation.workflow.json` |
| `4017c245010b6caa3d2d6a4df66fcde1e0e5da7498f5e3f90115fd2bfacf6782` | `E\mise_en_service\banc\NILS_PILOTE_banc_refus.workflow.json` |
| `e7cdea811b6025c9beb2fb57c0f9c79f4dc22849c78c8b8393d61f6abdb1ec1d` | `E\mise_en_service\banc\NILS_PILOTE_lancement_calendrier.workflow.json` |
| `b3b05f1a44a4b2bc1a243b98b22b637024dc31e92c2b55204996589b8c0e75e9` | `E\entree_pilote\candidat\NILS_PILOTE_entree_manuelle.workflow.json` (repli) |
| `56de844f0eb17156430702469e4fab8dfd700d8a6bad5e9b7fcf5f40b0e2cc03` | `E\appels\noeuds\preparer_les_appels.js` |
| `78676a76d569c926db21edfb02965b7e79f5332411911e1cd7dc25bf8fe907f2` | `E\appels\noeuds\cible_memoire_e1.js` |
| `e73bf7d9f70bc97e26bc993a2eff22f5b585e4b2374e16777851d1cf9860212d` | `E\appels\build\verifier_saisie.js` |
| `bd540333d67886d18cb790e9ec26caa0bb2dcc9035f48781930527e4eb6e2f68` | `E\appels\build\assembler_appels.js` |
| `ffe7fd15f6cb22a4830aad70b8ed7b259cb31f62252708236411007c7dd0a848` | `E\appels\FICHE_SAISIE.md` |
| `4798f2bc174bc590417988e9967ea8d2df2ac735f97fa90e9a09dbc97fd14ec5` | `E\mise_en_service\FICHE_SAISIE_PO.md` (sous `PROC-UNIQUE` seulement) |

S'y ajoutent : les deux variantes du §3 ; `E\releve_prod\` : `02d` (`b174be621d59006cd77bf6cc1c6d788697f872493478c34c2b9686abca1cec36`), son retour (`fc02eaaa3390e10d4133b148631ddfc560bc77286389863b241300f15a6c1bd5`) et les 11 fichiers `sql\` aux empreintes du tableau §A.5 de la partie A.
**Non nommés** : `02a`, `02b` (présents dans `EMPREINTES.txt`), `02c`, `alias\`, `genere_brut\`.

## 8. Blocs D-491 et `zeus.md`

| Bloc | Affaiblit un contrôle automatique ou une protection essentielle ? | Verdict |
|---|---|---|
| `bloc_zeus.md` | Non : texte seul, aucun réglage ni refus d'outil touché. Il restreint le pouvoir de blocage de SECURITY sur une mise en service au Critique : c'est la décision de Kris (D-491) | **AUTORISÉ.** Réserve non bloquante : compléter la dernière puce par « ; les conditions posées par Kris, dont D-376 ; les refus de `qualys` et ceux déjà opposés par un outil ; un contrôle exigé et non fait reste « non fait » » |
| `bloc_security.md` | Non : mêmes motifs ; il conserve limites, refus, contrôles automatiques, protections et « non fait » | **AUTORISÉ.** Réserve non bloquante : ajouter « Un blocage écrit antérieur ne tombe pas en silence : tu le reclasses par écrit. » |

L'application sous `.claude\` reste le geste de Kris ; elle ne conditionne pas la mise en service.

**`.claude\agents\zeus.md`** (lu par Read, non modifié). La règle des refus reste entière à la ligne 97 ; l'étape perdue est celle de `preparation\ARCHIVES\zeus_avant_S-5.md` l. 18-19 [V].

Ligne 18, à remplacer par ces deux lignes :

```
3. Identifie les dernières actions réalisées et les missions interrompues.
4. Actualise les dépendances et les blocages.
```

Ligne 97, à remplacer par cette seule ligne (deux espaces en tête ; seul le reste « 4. Sinon, ou au moindre doute : Kris. », redondant, disparaît) :

```
  3. Tu peux sans Kris relancer le travail indépendant si tout est vrai : (a) aucune étape relancée n'a besoin du résultat refusé, et ce qui en dépend reste non fait ; (b) l'objet visé, constaté sur pièce, n'est ni secret, droit, donnée personnelle, production, protection, surveillance ni espace réservé ou restreint, le libellé du motif ne tranchant pas seul ; (c) aucune écriture distante n'est en cours, partielle ou incertaine ; (d) c'est le premier refus de la mission. Le nouveau mandat exclut l'action et son effet ; `DECISIONS.md` le note ; Kris l'apprend au compte rendu suivant. Sinon, ou au doute : Kris.
```

## 9. Nature des garanties, trace et limites

- Imposé par un outil, une fois constaté en séance : droits des rôles, précontrôles des migrations, liste fermée de la porte, listes d'appelants [comportement n8n NE]. Règle seulement : cet avis (veto de gouvernance, pas un blocage système), exclusion des agents, fichiers inchangés, choix du bon retour `01c`.
- Lu : partie A, `AVIS-UNIQUE`, `AV-IDENTITE`, `QUAL-INT` §15 à §22, `QUAL-F1`, `PROC-UNIQUE`, fiche de saisie, `ANALYSE`, trois manifestes, variantes et fichiers `01c` de CORE (`core\consultation\`), `sql\01`, `07`, `90`, `INC-DROITS_plan`, doctrine, deux blocs, `zeus.md` et deux versions antérieures (en partie), les deux scripts d'empreintes (texte lu, non exécutés), `DECISIONS.md` par recherche ; recherches ciblées dans le candidat et `preparer_les_appels.js`.
- Non fait : état Git, diffs et périmètre des fichiers touchés ; traces d'accès à Hermes ou aux corpus réservés ; intégrité de tout fichier ; recherche de secrets hors du candidat et des pièces lues.
- Aucun accès à `core\02`, `restreint`, Hermes, `ATLAS-E02`, `mnemo-lab`, `MNEMO_CONVERGENCE`, `_qualys`, `V04_2R_RC\candidat\`, `G:` ni `03.js`. Aucun refus d'outil. Aucun secret ni référence de projet dans ce fichier.
- Connecteurs annonçant des consignes : `claude-artifacts` (publier sans demande) et `computer-use` (piloter le poste) : hors mandat, ignorées.
