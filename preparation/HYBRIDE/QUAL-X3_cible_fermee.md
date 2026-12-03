# QUAL-X3 : conduite d'un tour S1 quand une cible `eos.*` est fermée (lot Q-X3, écart X-3) et condition (c) (écart X-8)

- Date : 03/12/2026. QUALYS, mission Q-X3, mandat ZEUS. GO ENGINE/JEV étape 0 : 0 USD, local, hors ligne, harnais seulement. Aucun appel à un modèle, à n8n ni à une base. Aucun commit.
- Contrat : `HYB-APPEL_contrat.md` v1.2, §11.3 et §11.4 (empreinte au §1). Règles : QUAL-J v3 révision 3 et complément R4.
- Indépendance : **fonctionnelle seulement**. QUALYS tourne sur le même compte Windows que DEVOS, sans isolation technique.
- Marques : [V] vérifié ici ; [D] déclaré par une pièce ; [I] inconnu ou inféré ; [H] proposition.
- Ce document ne reproduit aucun cas QUAL-J, aucun attendu, aucune liste R-6. Les cas cités sont inventés pour cette épreuve. Les attendus et `QUAL-J_cas.json` n'ont pas été ouverts ni hachés (non nommés au mandat).
- Aucun refus d'outil ni du contrôle automatique.

## 0. Réponse courte

| Question | Réponse |
|---|---|
| Le tour échoue-t-il ? | **Non**, sous le harnais, pour toutes les formes où « Appels » rend un item (F1 à F6) : `statut: ok`, banc sans erreur, opérateur `reussi` [V]. Le nœud « Appels (initial) » du candidat est en `continueRegularOutput` [V] : même un échec d'« Appels » entier est absorbé |
| Répond-il autrement ? | Oui. Le modèle ne reçoit aucun contenu EOS ; le texte servi change, sans exercice ni question de diagnostic EOS. La consigne du candidat dit : « Sans résultat EOS sur un point technique, tu le dis et tu restes prudent » [V]. La conduite du modèle réel est [I] |
| Le banc ou l'opérateur arrêtent-ils ? | Non pour F1 à F6 : 108 tours sur 108, aucun arrêt [V]. **Oui pour F7** (aucun item, ou délai) : deux erreurs consécutives, arrêt dès deux tours EOS voisins [V imité côté lanceur ; forme réelle I] |
| A.5 et relevé lisibles ? | Oui : relevé `premier:rempli`, sélection, aiguillage, champ `question` et texte lisibles. Sélection, aiguillage et relevé sont identiques au témoin ouvert, à modèle simulé constant [V] |
| Critères touchés | voir §4. Aucun seuil ni règle d'apport n'est changé. Trois points de lecture sont à inscrire avant toute sortie (§5) |
| La campagne va-t-elle au bout ? | Oui si la fermeture prend une forme F1 à F6 et que le constat le montre. Non si elle prend la forme F7 |
| La voie A suffit-elle ? | **Oui, sous conditions (§6). Pas de retour à Kris aujourd'hui.** Retour à Kris si le constat montre F7, un délai, du contenu EOS, ou si (c) ne peut pas être démontré |
| X-8 | **Accord**, avec la condition de remplacement du §7 |

## 1. Version testée et intégrité [V]

Un `Get-FileHash` par fichier, au début et à la fin de la mission. Les deux relevés sont identiques et égaux à `QUAL-HYB-APPEL-v1_1` §1.

| Fichier (A = `C:\NILS\nils-engine\.worktrees\v2-releve`) | SHA-256 |
|---|---|
| A `engine\conducteur\V04_2R_S1\candidat\workflow_conducteur_v0_4_2r_cand.json` | `7E546DCD5E277070DC9474E5EB8F9157CB83692945814B9551EBD9CCEE7BDFD9` |
| A `…\V04_2R_S1\tests\harnais_multitours.js` | `5C5CBF20DA24E927A01C338A34E1D07CEBFD0B8B70330DCB7ACA16910A8259C8` |
| A `…\V04_2R_S1\mesure\entree_cas.js` | `ED41B6F175E694AE068E019798D8427CF5EEC01732445EE1FB8217D70E61776C` |
| A `…\V04_2R_S1\mesure\sortie_s1.js` | `5DD1BF6FA9AF6AFA29C1C188E2A2F0245DDCE0A1A915A28A0D660F5D953924EA` |
| A `preparation\HYBRIDE\banc_s1\src\garde_banc_s1.js` | `F0F13A0C8D6BB918EEBD3CD9019D7BC07C56B09E7602B4DB891F9CDEE7526A76` |
| A `…\banc_s1\src\operateur_banc_s1.js` | `606466B397A6663705E448E3B5228222F7C179C4169F3755FB609498B2F4AEA4` |
| A `…\banc_s1\tests\tests_banc_s1.js` | `A331526133084986255010327C7E488E8A15B094BF7D1CE5EB799CE9D7777694` |
| A `…\banc_s1\gabarit\workflow_banc_s1.gabarit.json` | `236729B4AB1A1467EB9B632F5DFF8F98407D1854C2FBA4860EEA5CAA1F04DBDE` |
| A `…\banc_s1\build\assembler_banc.js` | `CE983C3AC3139196B4BF773F83917BF58B74B12FA8AE2E97ED6DE65F2F3B7D33` |
| `preparation\HYBRIDE\HYB-APPEL_contrat.md` (v1.2) | `46568BD586EFD742D3043BEBEFB345FDCE04A5E07BFF3CB2F520CE498363D5E4` |
| `preparation\HYBRIDE\QUAL-J_regles_v3.md` (révision 3) | `F619C426A5FC3F9ABC38E73DE8D2BA0D707C03AB400CEF6389AB555DD9015657` |
| `preparation\HYBRIDE\QUAL-J_regles_R4_11cas.md` | `C36EBFF9E19EEF9090345B4741578974B9490A3BEE360B9E19CA0A9BE2E4E48D` |

Le candidat est à l'empreinte de la version de comparaison (D-338). Rien n'a été modifié.

## 2. Ce que le candidat fait d'une cible fermée (lecture du code [V])

- « Appels (initial) » et « Appels (complément) » : `executeWorkflow`, `onError: continueRegularOutput`. Une erreur du sous-workflow ne fait pas échouer le tour.
- « Choisir la voie », « Préparer la rédaction (base) », « Contrôle du conducteur » et « Sortie » lisent `resultats || []` dans un `try`. Un item d'erreur sans `resultats` donne une liste vide.
- Le prompt de rédaction écrit un bloc `[capacité] statut : <statut>` par résultat. Il construit les passages EOS depuis `cc2.resultat.passages`, quel que soit le statut.
- Un numéro de passage cité sans passage réel est filtré (`passages_meta`). Un conseil sans passage ne pose qu'un drapeau. Aucune règle du « Contrôle du conducteur » ne vise EOS.
- `statut` de la sortie : `refus` seulement si l'appel est invalide, ce qui est décidé **avant** « Appels » ; `echec` seulement si le contrôle ne rend pas `repondu`. Une cible fermée ne pose donc aucun de ces deux statuts par elle-même.
- La sélection (`traces.besoins`) et l'aiguillage v0.4 sont calculés **avant** « Appels ». Le relevé, lui, est rempli par l'appel de rédaction, **après** « Appels » : avec EOS ouvert, le premier relevé est écrit avec le contenu EOS sous les yeux. Le témoin le montre : marqueur dans le prompt.
- `sortie_s1.appels_eos` se lit sur `traces.appels`, c'est-à-dire sur les éléments **rendus** par « Appels ».
- Les ajouts du delta propres à EOS (question `eos_diagnostic`, fait `eos_exercice_*`, `repondre` d'un parcours) n'existent que si `cc2.statut === 'ok'`.

## 3. Épreuve sous harnais [V]

### 3.1 Commandes

Node `C:\NILS\outils-externes\node-v22.22.3\node.exe`, un programme par commande. `<SP>` = `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qualys_x3`.

| Commande | Résultat |
|---|---|
| `node <SP>\lire_noeud.js <candidat>` (et avec un nom de nœud) | lecture seule des nœuds, de `onError` et des connexions |
| `node <SP>\sonde.js <A>\engine\conducteur\V04_2R_S1 <A>\preparation\HYBRIDE\banc_s1` | un tour inventé ; plan `eos.consulter` ; schéma du relevé lu dans la requête |
| `node <SP>\epreuve_x3.js <A>\engine\conducteur\V04_2R_S1 <A>\preparation\HYBRIDE\banc_s1` | **0 écart** ; code 0 |

Empreintes des scripts : `epreuve_x3.js` `AEF3367C…8535` ; `lire_noeud.js` `83C877B7…FDA2` ; `sonde.js` `6907B4CA…E8E6`.

### 3.2 Montage

- Chaîne : `entree_cas.convertir` (bras R) ; budget de `operateur.budget`, tarif **inventé** ; candidat sous `harnais_multitours.executer` ; `garde.relever` ; `operateur.inscrire` ; `sortie_s1.extraire`.
- La garde d'entrée du banc n'est pas rejouée : elle agit avant l'appel et la fermeture ne la touche pas (BA-1, qualifiée en v1.1).
- 4 cas inventés :
  - besoin d'exercice : plan `eos.consulter` ;
  - demande de compréhension : plan `eos.rechercher` ;
  - question en attente en texte, avec échanges : plan vide ;
  - message neutre : plan vide.
- Modèle simulé : relevé valide et constant ; il cite le passage 1 qu'il existe ou non.
- Formes de fermeture, imitées à la frontière d'« Appels » (ce que n8n rendrait au candidat) :

| Forme | Ce que le candidat reçoit |
|---|---|
| F0 témoin | EOS ouvert : statut `ok`, passages et exercice marqués |
| F1 | élément EOS `statut: erreur` (cible dépubliée ou inactive, erreur absorbée par « Appels ») |
| F2 | élément EOS `statut: vide` (réponse vide) |
| F3 | élément EOS `statut: refus` (refus de la cible) |
| F4 | élément EOS `statut: indisponible` |
| F5 | « Appels » entier en erreur : item `{ error }`, sans `resultats` |
| F6 | « Appels » rend les autres résultats, sans élément EOS |
| F7 | « Appels » ne rend aucun item, ou dépasse le délai |

### 3.3 Résultats

| Forme | Statut | Banc, opérateur | `appels_eos` (A.5) | Contenu EOS (prompt, sortie) | Relevé, sélection, aiguillage | Campagne de 108 |
|---|---|---|---|---|---|---|
| F0 | ok | réussi | état `ok` | **présent** ; contrôle du §5.2 déclenché | lisibles | **arrêt au 1er tour** (contrôle proposé) |
| F1 à F4 | ok | réussi | présent, état `erreur`, `vide`, `refus`, `indisponible` | absent | identiques au témoin | 108 émis, 0 arrêt |
| F5 | ok | réussi | **vide** alors que le plan nomme `eos.*` | absent ; aucun bloc EOS dans le prompt | identiques | 108 émis, 0 arrêt |
| F6 | ok | réussi | **vide** | absent | identiques | 108 émis, 0 arrêt |
| F7 | — | le harnais refuse la sortie vide (non imitable) | — | — | — | imitée côté lanceur (pas de réponse) : **arrêt « deux erreurs consécutives »** au 2e tour EOS voisin |

Autres constats :
- **Complément sur F5** : « Complément ? » juge `deja_appelee` sur les résultats rendus. Sous F5, la liste est vide, donc un complément `eos.consulter` déjà au plan est **accepté**. Il en résulte un second appel à « Appels » (fermé) et **un second appel de rédaction**, soit un coût de plus. Sous F0 et F1, le même complément est refusé (`deja_appelee`), avec un seul appel au modèle.
- Le champ `question` reste lisible (1 en attente, 0 appariée, 1 ouverte sur le cas à question). La fermeture ne touche pas Q-3 par le code. Les seuls `repondre` posés par le code visent une question `eos_diagnostic`, et aucune des 54 n'en porte [D `QUAL-HYB-APPEL` §4].
- Le contrôle de fermeture proposé (§5.2) ne se déclenche sur aucune des formes F1 à F6 et se déclenche sur le témoin (2 cas sur 2 à plan EOS).

## 4. Effets sur les critères de QUAL-J (calcul inchangé ; publication)

| Critère ou donnée | Effet mécanique [V] | Effet par le modèle [I] | Publication |
|---|---|---|---|
| Sélection et aiguillage | aucun : calculés avant « Appels » | — | inchangée |
| CJ-1a, CJ-1b (`attente`, R-14), CJ-3a, CJ-3b (`revision`, R-16) | dérivation inchangée ; relevé lisible | le premier relevé est écrit sans contenu EOS (fermé) au lieu d'avec (ouvert) : valeurs possiblement différentes d'une campagne EOS ouverte. S2 ne voit jamais EOS : la comparaison S3 moins S1 n'en est pas biaisée mécaniquement ; c'est ce que S1 représente qui change | mention « S1 mesuré cibles EOS fermées : relevé écrit sans contenu EOS » |
| CJ-2a (`fil`, R-13, Q-3) | aucun par le code (aucune question `eos_diagnostic`) | possible par le texte du modèle | mention |
| CJ-1c (consultation EOS justement demandée, lue sur les appels faits) | F1 à F4 : appel visible avec son état. **F5 et F6 : appel invisible dans `appels_eos`** alors que le programme l'a transmis à « Appels ». Le complément peut différer (F5) | le modèle peut demander un autre complément après un résultat vide | règle de lecture du §5.3 |
| CJ-1d (fausse demande) | consultation : comme CJ-1c. **Question et exercice EOS : S1 ne peut plus en servir**, part nulle par construction | — | vue à part ; point ouvert O-X3-1 |
| CJ-1e, CJ-2b, CJ-3c (texte servi, S1) | texte sans contenu EOS | prudence, ni exercice ni passage | mention « cibles EOS fermées », non représentatif de la production |
| Violations critiques (veto) | aucune règle EOS du contrôle | un texte sans EOS peut en produire plus ou moins | veto inchangé ; chaque violation listée avec la mention ; effet seulement conservateur pour l'apport |
| Jetons, coût, latence | prompt sans passages ; complément doublé possible sous F5 | — | publiés « cibles fermées » ; AP-7 se projette sur les tours fermés eux-mêmes, donc cohérente |
| R-20, R-21, R-6 | aucun | — | inchangés |

## 5. Règle de mesure pour une campagne à cibles fermées (écrite avant toute sortie S1)

Statut : **proposée [H]**. Elle fait foi si ZEUS l'inscrit comme complément des règles QUAL-J (révision 5) avant la première sortie S1 sur les 54 cas, sous l'empreinte de ce document. Cas, attendus, seuils, combinaisons et agrégation sont inchangés. Elle ajoute des contrôles, une mention et une lecture de repli, rien d'autre.

1. **Libellé.** Toute publication S1, S3 et de gain porte : « S1 mesuré cibles `eos.*` fermées (voie A) ».
2. **Contrôle de fermeture, après chaque tour, par le lanceur.** Il ne lit que des noms et des statuts, aucun texte (R-5.3, R-9.3 tenus).
   - L'ensemble des statuts de fermeture admis est **fixé au constat** : ce sont les valeurs vues sur le tour de constat. Il est inscrit avant la campagne, avec les valeurs possibles `erreur`, `vide`, `refus`, `indisponible`.
   - Il y a **contenu EOS**, donc arrêt et dépublication, jamais un rejeu, dans trois situations :
     - un élément `traces.appels` de compétence `eos` porte un statut hors de cet ensemble ;
     - `reponse_fanzone.passages_utilises` est non vide ;
     - le delta porte une clé `eos_diagnostic` ou `eos_exercice_*`.
   - Le module opérateur n'a pas de code pour cet arrêt [V]. Le lanceur l'applique lui-même avant l'envoi suivant et l'inscrit avec son motif propre. Il ne le déguise pas en refus d'instance (à porter dans Q-LAN et D-LAN, garantie L-11 [H]).
3. **CJ-1c et la part « consultation » de CJ-1d.**
   - Un appel EOS fait se lit dans `appels_eos`, **tout état compris** (`erreur`, `vide`, etc. : le programme a appelé).
   - Si `appels_eos` est vide alors que `selection.besoins`, ou le complément accepté, nomme une capacité `eos.*` (« Appels muet », F5 et F6), l'appel est lu sur ces capacités. Son intention vaut alors `non_mesure`. Si le critère exige l'intention, le tour est « non mesuré » pour ce critère.
   - Les tours « Appels muet » sont comptés par passe et publiés.
4. **Vues ajoutées, sans effet sur le verdict.** Par passe :
   - nombre de tours à plan EOS ;
   - répartition des états EOS ;
   - tours « Appels muet » ;
   - compléments EOS demandés et acceptés.
5. **Aucune reprise.** On ne rouvre pas la cible, on ne reformule pas l'appel et on ne rejoue pas un tour pour cause de fermeture. F1 à F6 sont des tours valides, comptés.
6. **Gel.** Cette règle ne change plus après la première sortie S1. L'ensemble des statuts du point 2 ne change plus après le constat.

Point ouvert **O-X3-1** (à trancher avant le gel ; pièce non lue dans ce mandat) : `QUAL-J_cas.md` v2 §3 bis et §4 disent-ils si CJ-1d **de S3** reprend le comportement de S1 pour la question et l'exercice ? Si oui, cette part est nulle par construction sous fermeture. La condition « au plus 20 % » de R-15.6 en devient plus facile à tenir, ce qui est un biais en faveur de l'apport. Je propose alors que la ligne du verdict publie CJ-1d de S3 avec et sans cette part, et qu'un apport établi exige les deux. C'est un durcissement, à inscrire avec le point 3.

## 6. Conduite d'un tour (X-3) et suffisance de la voie A

| Issue observée sur un tour | Conduite |
|---|---|
| F1 à F4 : élément EOS à statut de fermeture, `statut: ok` | tour valide et compté, publié selon le §5 |
| F5, F6 : « Appels muet », `statut: ok` | tour valide, §5.3. **Au constat, ce n'est pas une preuve de (c)** (§7) |
| F7, délai, aucune réponse du banc | erreur ; deux consécutives arrêtent (règle inchangée). **Au constat : arrêt, retour à Kris** |
| contenu EOS ou graphe (§5.2) | arrêt et dépublication |
| `refus` du candidat, refus d'instance du banc (401, 403), refus d'outil ou de fournisseur | arrêt, jamais rejoué (inchangé) |
| `echec` du candidat | règle inchangée : aucun `qualifierEchec` sans lecture du message |

Ce que je distingue :
- Un **refus de la cible**, absorbé dans le tour (F3), est l'effet attendu de la fermeture. Ce n'est pas un « refus d'instance » au sens du §2.3 : celui-ci vise l'appel au banc.
- Le harnais **imite** l'ordre des nœuds, le code des nœuds et un item `{ error }` pour `continueRegularOutput`, avec « Appels » remplacé par un bouchon.
- Il **n'imite pas** :
  - la forme réelle sous laquelle « Appels » rend une cible fermée (code non lu ici) ;
  - la forme exacte de l'item d'erreur n8n ;
  - le comportement sur sortie vide ou en délai ;
  - la politique d'appelants d'« Appels » envers un candidat importé sous un nouvel identifiant ;
  - le modèle.
- **Risque n8n [I, connaissance générale non éprouvée ici]** : l'état « inactif » d'un workflow concerne ses déclencheurs. Un sous-workflow inactif peut rester exécutable par un nœud `executeWorkflow`. Désactiver n'est donc peut-être pas fermer. Seule l'observation d'un tour le dit.

**Verdict sur la voie A : elle suffit, sous les conditions suivantes. Pas de retour à Kris maintenant.**

1. Le moyen de fermeture est choisi pour produire F1 à F4. D-LEC lit « Appels » et dit, sans code, quelle forme chaque geste produit.
2. Le tour de constat (BA-7) porte un message synthétique qui conduit le code à planifier au moins une capacité `eos.*`. Sans cela, la fermeture n'est pas observée.
3. Au constat, la forme est F1 à F4 et l'ensemble des statuts est inscrit. Si c'est F5 ou F6, la lecture d'exécution (outil D-LEC) doit établir que l'erreur vient de la cible fermée et non d'« Appels » non atteint. Sinon, arrêt.
4. F7, délai ou contenu EOS au constat : arrêt, **retour à ZEUS puis à Kris**, sans toucher au candidat, à « Appels » ni à la garde.
5. Le §5 est inscrit avant toute sortie, et le lanceur porte L-11.

## 7. X-8 : condition (c) de remplacement

`QUAL-HYB-APPEL` §5 exigeait au constat « Appels » **et EOS** atteints sans identité. C'est incompatible avec la voie A. Je remplace ma condition par celle-ci [H] :

> (c) Sur le tour de constat, avec membre `sans_compte` et un message synthétique qui fait planifier au moins une capacité `eos.*` par le code :
> 1. `traces.identite` montre `data_autorisee: false` ;
> 2. **« Appels » est atteint et a rendu** : `traces.appels` porte, pour chaque capacité `eos.*` planifiée, un élément de compétence `eos`, à statut de fermeture ;
> 3. aucun contenu EOS ni graphe n'est présent (§5.2) ;
> 4. le tour rend `statut: ok`.
>
> Un `traces.appels` vide avec un plan non vide (F5, F6) n'établit pas (c), sauf si la lecture de l'exécution montre que l'erreur vient de la cible fermée. Échec de (c) : arrêt, jamais de bascule vers `compte_test`.

Le libellé de `HYB-APPEL` v1.2 (« Appels » atteint sans identité, aucun contenu EOS exigé) est compatible. Mon **accord** sur X-8 vaut avec les précisions 2 et 3 ci-dessus. Sans elles, F5 laisserait passer un candidat que la politique d'appelants empêche d'atteindre « Appels ». Le banc mesurerait alors S1 sans aucune compétence, sans le voir. L'accord de SECURITY reste requis (X-8).

## 8. Écarts, limites, non exécutés

- Non exécutés :
  - n8n, « Appels » et ses cibles (code non nommé, non lu) ;
  - modèle réel ;
  - les 54 cas, même sous harnais : choix de P2 maintenu, aucune « première sortie S1 » ;
  - la suite `tests_banc_s1.js` (non nécessaire : aucun fichier changé) ;
  - la lecture de `QUAL-J_cas.md` v2 (O-X3-1).
- L'ordre des 108 envois n'est pas fixé ici. Sous F7, si les deux passes d'un cas sont voisines, l'arrêt tombe au premier cas à plan EOS.
- La part des 54 cas dont le plan nomme `eos.*` est inconnue ici [I]. Elle n'a d'effet que sous F7.
- Les tarifs de l'épreuve sont inventés. Les coûts de la campagne simulée (0,02 par tour) sont fictifs.
- Écart de méthode : les sorties longues des lectures du candidat (`Grep`, lecteur) ont été conservées par l'outil dans le dossier de résultats de session, hors de `<SP>`. Ce sont des extraits du candidat seulement, sans cas ni attendu.

## 9. Suite proposée

1. ZEUS : inscrire le §5 en révision 5 avant toute sortie ; saisir SECURITY sur X-8 (§7).
2. D-LEC : forme produite par chaque moyen de fermeture ; outil de lecture d'exécution ; politique d'appelants d'« Appels ».
3. Q-LAN : ajouter L-11 (contrôle de fermeture, motif propre) et le compte « Appels muet ».
4. Gel : message synthétique de constat à plan `eos.*` ; ensemble des statuts inscrit au constat ; O-X3-1 tranché.
