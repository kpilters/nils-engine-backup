# QUAL-GR : qualification des scripts du lot A du graphe EOS (D-230, D-241, D-242)

QUALYS, 03/12/2026, mandat ZEUS, doctrine MAINT-01. Local seulement : aucun accès à n8n ni à une base, aucun commit, aucune correction. [V] vérifié ici ; [D] déclaré (source) ; [NE] non exécuté ; [H] hypothèse.

## 0. Verdict

**REFUSÉ**, pour un seul motif bloquant (E-QG-1, §5) : l'installation charge dans `nils_reglages.note` trois textes qui ne viennent pas des sources aux SHA-256 de `GR-02` §4.5. Aucun document n'en donne l'origine et aucun contrôle ne les vérifie. C'est contraire à `SEC-GR-CHANTIER` §4 point 8. Tout le reste est conforme en statique : 176 tests livrés et 163 contrôles indépendants, 0 échec, cinq JSON aux empreintes attendues.

La correction est bornée. Après régénération, il faudra **requalifier toute la série**, puisque les empreintes changeront.

Indépendance : QUALYS tourne sur le même compte Windows que l'auteur des scripts. La séparation tient aux outils, à la méthode et au mandat, pas à une isolation technique.

## 1. Objet, contrat, intégrité

Contrat appliqué : `SEC-GR-CHANTIER_avis.md` §4, `SEC-GR-REVUE.md`, `GR-02_plan_installation.md` §4.5, `L-1_catalogue.md`, `SEC-DEPOT.md` §5. Fins de ligne : `C:\NILS\nils-engine\.gitattributes` = `* -text` [V, Read]. Aucun réglage Git n'a été lu et aucune commande `git` n'a été lancée.

SHA-256 au début et à la fin de la mission : **identiques** [V]. Les 8 candidats sont égaux à `GR-03` quater Q4.

| Fichier (`preparation\GRAPHRAG\scripts\`) | SHA-256 |
|---|---|
| `GR_A_essai.sql` | `c656ce957659176d91b13dd11d0ac1b098fb3e589a44e4119a2e4b5c240d9a76` |
| `GR_A_install.sql` | `8e02f0da9afbca17aacf5fe4c937d67d1b646ab0ce769cbf45ca3c7c9ff23e78` |
| `GR_A_retrait.sql` | `8dad0083b89605238f3fd6d2b24a55e477b048285c7396dbb5f6d4c29710552a` |
| `GR_A_fidelite.sql` | `a909e3b9d8f4deda9fc85fab235f1c35d014351843f1c95b921fa5acc5546a1f` |
| `GR_A_fermeture.sql` | `df0542ab719cb14a14b00582f59f5aa0a4e8853f0c79fd1310882510bbfc428a` |
| `generer_GR_A.ps1` | `d2e97c82e5723b44e95ca71fcbe0f24260eea643e8f9992e2dc335e3d027e575` |
| `tests_statiques_GR_A.ps1` | `59563cef87c90a22b6c94fbf33489bfe6974dd1ca24acf6dc42aaed46859f5db` |
| `GR_A_etat_L1.json` | `49a41c4801ee2f2e38dcf06f59f45afbb3dad7ef1c7afd54aa8c1d0ec0873573` |

Contrat, au début et à la fin : `GR-02` `9ee4f2f83bf2da30f838411ce0ad29125b8eec65b2a43db18e643004a61a8aba` ; `GR-03` `2a14a5ae4fb197a5544bc3903b2569db5b75a7b270049baeac9227d26a264406` ; `L-1` `34f6a118b8df930eec8499b26b493a02023b9bf444db41398445d038490d1a69` ; `SEC-DEPOT` `34cece22e21e669aa2908cc2cc27ce457581f9e8f234e68948eb7528ca4b9fe1` ; `SEC-GR-CHANTIER` `b528867db1fe42d4828a17ad209a77b31a592981a84be23b39cdabd962d4231a` ; `SEC-GR-REVUE` `17bbbbf60baf1b374f2fba053a488628d1231ffe279f9ce1830d482daca0caad`. Outil `lire` : `pg_acces.ps1` `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd`, `pg_acces_commun.ps1` `556704b8e223ed4b088c14ce26d9498486ac5883fbfd4e68aaa0a7fe813d3d22`, égaux à ceux de L-1.

## 2. Les cinq JSON sources (`C:\NILS\depot_cartes\graphrag\graphes_valides_eos\`)

Les cinq chemins ont été nommés un par un, sans aucune recherche. **Les cinq SHA-256 sont égaux à `GR-02` §4.5** [V] :

| Fichier | SHA-256 | Octets |
|---|---|---|
| `kg_noeud.json` | `b177d6d3bda43d644af603958c0619c96a84109ac4662f6534183a753c82cbe9` | 134282 |
| `kg_lien.json` | `9fec50015699ac9b0344e7dfd097df93620f875d350cc9f1a1e4dfd9d9044134` | 284645 |
| `kg_exercice.json` | `213ac22afe88a0f924806473529a837559f60b4c3cd2699932c05149286af582` | 71497 |
| `kg_ontologie.json` | `12a82a3dc5b65622cbdc465c0acac55e68e10e19e74977fed65745053e929b9e` | 567 |
| `kg_nils_reglages.json` | `fbe834536e011f349d736b0cc4d132e9623db96616c586ee60f2fe66e0af2450` | 276 |

Je n'ai calculé aucune empreinte de fonction et n'ai repris aucune commande refusée.

## 3. Tests livrés rejoués

`tests_statiques_GR_A.ps1 -Travail <scratchpad>\qualgr\tests` : **176 contrôles, 0 échec, code 0** [V]. Cela couvre la régénération identique des cinq sorties, les variantes, les refus du générateur et le contrôle de texte de `lire`.

## 4. Contrôles indépendants (163, 0 échec)

Script : `qual_gr_indep.py`, en Python, sans appel au générateur. Il a d'abord signalé 9 échecs, tous des faux positifs de mes filtres, examinés un par un : libellés « SECURITY DEFINER » des contrôles d'absence, insertions dans les tables temporaires de photographie `gr_a_*`, noms de politiques. Après correction des filtres : 0 échec.

| Domaine | Constat [V] |
|---|---|
| Fidélité des données | Les cinq littéraux `$nils_kg$` sont égaux aux sources, en texte normalisé (LF, sans espaces aux bords) et en objets JSON. **Les md5 des nœuds, liens et exercices ont été recalculés depuis les JSON** par la formule de §4.5 et sont égaux à `GR-02` (`f09a4723…`, `05ae0ed9…`, `34432b3c…`). Ils sont présents dans C1, R1 et la fidélité |
| Chargeabilité | 224 nœuds `valide` ; 707 liens dont 704 `valide` et 3 `retire` ; 83 exercices (33 putting, 50 petit jeu). Toutes les colonnes non nulles sont renseignées. Les contrôles de type, statut, `valide_par`, secteur, lieu, niveau et matériel passent, ainsi que les clés étrangères et l'index unique `kg_lien_unique`. Consigne la plus longue : 59 mots, avec ou sans espace insécable. Ontologie complète. Aucune clé hors des colonnes cibles |
| Essai contre installation | Tronc commun identique octet pour octet. L'installation se termine par `commit` et son `select`. L'essai contient le corps du retrait à l'identique, puis E1, E2, un seul `rollback` et aucun `commit` |
| Gardes | G0, G0b, G1 et G2 passent avant toute modification. Une seule transaction |
| Droits | `revoke` et RLS sur les 10 tables et 4 séquences avant les données. `revoke` immédiatement après chacune des 6 fonctions. 21 `grant`, dont 8 tables au connecteur et 10 au rôle de lecture, et `EXECUTE` sur les 3 fonctions de service. 18 politiques `SELECT`, avec `statut = 'valide'` pour nœuds et liens côté connecteur. Aucun droit sur `kg_historique`, `kg_ontologie` ni `conseil_secteurs` au connecteur. 5 déclencheurs `kg_*`, posés après le chargement |
| Interdits | Ni `CASCADE`, ni réseau, ni planification, ni extension, ni vue, ni rôle, ni `SECURITY DEFINER`, ni ordre sur un schéma. Aucun ordre de modification sur `kg_reglage`, `nils_orch_etat`, `objectif_cellule` ou `s_npe` : ces tables ne font l'objet que de photographies internes et d'une lecture d'existence (R1, admise) |
| Retrait | 8 tables supprimées dans l'ordre des clés étrangères. 5 déclencheurs, puis 6 fonctions supprimées par signature. 7 colonnes retirées, égales aux 7 colonnes ajoutées. Les 3 politiques posées sur des tables préexistantes sont retirées. `revoke` du connecteur seul. Secteurs supprimés dans la limite de la trace. R1 et R1b passent avant la première suppression, R2 et R3 après |
| Fermeture | Exactement les 11 retraits des droits accordés au connecteur, encadrés par G0, G0b, G1, F1, F2 et F3. Un seul `commit` |
| Secrets | 0 occurrence dans les 8 fichiers pour : mot de passe, jeton, JWT, clé, chaîne de connexion, courriel, IPv4, téléphone, IBAN, credential n8n et identifiants de workflow connus. Aucun identifiant opaque long hors des données. Les 203 UUID sont tous issus des sources |
| Données personnelles | Aucune donnée de joueur. Seul membre cité : `banc-gr-a`. Les champs d'auteur ne portent que l'identifiant du propriétaire du projet et celui de l'assistant de rédaction (4 valeurs, non reproduites) |
| État L-1 | `GR_A_etat_L1.json` concorde avec `L-1` §2 : colonnes, propriétaire, RLS, index, politiques, droits filtrés et clé référente (`aa` = aucune action) |

`GR_A_fidelite.sql` face à `pg_acces.ps1 lire`, hors connexion [V] :
- 10 863 caractères, sous la limite P1 de 100 000 ;
- aucune barre oblique inverse (P9) ;
- `Test-PgTexteSql -Operation lire` **admet** le texte lu par `ReadAllText`, comme dans la commande prévue ;
- les motifs P10 bruts ne trouvent rien ;
- une seule instruction, sans lecture de `kg_reglage`. Les mots d'écriture qui apparaissent ne sont que des littéraux de privilèges.

## 5. Écarts

**E-QG-1 (bloquant).** `GR_A_install.sql` (l. 19657 à 19659) et `GR_A_essai.sql` insèrent la colonne `note` des trois lignes de `nils_reglages` depuis `GR_A_etat_L1.json` (`notes_reglages`). Les cinq sources ne contiennent que `cle` et `valeur`.
- Aucune pièce du dossier n'indique la provenance de ces textes. Le générateur dit lui-même ne lire aucune migration.
- Ni C1 (`EXCEPT` sur `cle, valeur`) ni la fidélité ne contrôlent cette colonne.
- La note de `graphe_apprentissage` se termine par « ; bornes », ce qui suggère une recopie tronquée [H].
- Elle porte un prénom, celui du propriétaire du projet, et non celui d'un joueur.

Pistes de correction (non faites ici) :
- soit charger `note` à nul : les sources n'en portent pas ;
- soit produire une source de ces textes, la faire admettre par SECURITY et les contrôler dans C1 et la fidélité.

Ensuite : régénérer, rejouer les tests, publier les nouvelles empreintes, puis requalifier toute la série.

**Non bloquants**
1. `GR_A_fermeture.sql` n'est éprouvé ni par l'essai ni autrement [D GR-03 Q2]. Je le qualifie seulement en statique : il reste un repli à relire avant usage.
2. `GR-02` §4.5 « intention inconnue lève une exception » : `lire` rendra un code non nul, ce qui constitue un arrêt du GO. Le cas B03 est donc séparé (§6). Sans dérogation écrite de ZEUS, il reste couvert par C2 seulement : le corps exécuté est égal au fichier source, qui contient la levée [V texte].
3. La L-2 tourne sous `nils_poseidon_lecture`, dont la politique est `true`. Le filtrage RLS `valide` du rôle `n8n_recette_eos`, et l'absence d'`USAGE` sur `extensions` pour ce rôle, ne seront établis qu'au banc.
4. Les départages par ordre de texte (`order by … id` sous `en_US.UTF-8`) concernent des identifiants de même préfixe et à chiffres de largeur fixe. Les attendus ont été calculés sous deux ordres, binaire et approché `en_US`, et concordent sur tous les cas retenus.

## 6. L-2 : cas de comportement figés avant exécution, et grille

Oracle : `oracle_l2.py`. Il réimplante `kg_consulter`, `kg_classer_exercices` et `kg_niveau` à partir de leur texte dans `GR_A_install.sql`, appliqué aux JSON. Hypothèses : tables de joueur vides, apprentissage inactif, `questions_max` = 2.

Les 41 symptômes rendent tous `question` sur leur `question_entree`. Les 39 causes ont toutes au moins un exercice. Les attendus ne dépendent que des sources et des fonctions, figées par empreinte : les publier ne compromet aucun banc.

Exécution prévue après une installation conforme et la fidélité à 100 % : `& 'C:\NILS\nils-engine\outils\pg_acces.ps1' -Agent QUALYS -Operation lire -Cible EOS -Requete ([System.IO.File]::ReadAllText('<fichier>'))`, avec le texte ci-dessous enregistré en UTF-8 sans BOM, fins de ligne LF (SHA-256 du fichier figé : `195090bd76d724492bc7863ed068974359134e9aa1e68bd32b981ef5239348af`). Le contrôle de texte de `lire` l'admet hors connexion [V].

```sql
-- QUAL-GR L-2 comportement (fige avant execution). Lecture seule, membre fictif banc-qual-gr. Une instruction.
select cas, obtenu from (
 select 'B01' as cas, public.kg_consulter('raconter', null) ->> 'action' as obtenu
 union all select 'B02', public.kg_consulter('sentrainer', 'PUT-00', array[]::text[], null, 'banc-qual-gr') ->> 'action'
 union all select 'B04', (select concat_ws('|', r ->> 'action', r ->> 'question_id', r ->> 'questions_restantes', (select string_agg(g, '/' order by g collate "C") from (select (select string_agg(c, ',' order by c collate "C") from jsonb_array_elements_text(e -> 'causes') c) as g from jsonb_array_elements(r -> 'reponses') e) z)) from (select public.kg_consulter('sentrainer', 'PUT-00', null, null, 'banc-qual-gr') as r) x)
 union all select 'B05', (select concat_ws('|', r ->> 'action', r ->> 'question_id', r ->> 'questions_restantes', (select string_agg(g, '/' order by g collate "C") from (select (select string_agg(c, ',' order by c collate "C") from jsonb_array_elements_text(e -> 'causes') c) as g from jsonb_array_elements(r -> 'reponses') e) z)) from (select public.kg_consulter('sentrainer', 'PJ-00', null, null, 'banc-qual-gr') as r) x)
 union all select 'B06', (select concat_ws('|', r ->> 'action', r ->> 'cause', r ->> 'etat_cause', r ->> 'hypothese_prudente', r -> 'exercice' ->> 'id', r ->> 'autres_candidats', r -> 'exercice' ->> 'variante') from (select public.kg_consulter('sentrainer', 'PUT-00', array['C-PUT-PENTE'], array['Q-PUT-OU'], 'banc-qual-gr') as r) x)
 union all select 'B07', (select concat_ws('|', r ->> 'action', r ->> 'cause', r ->> 'etat_cause', r ->> 'hypothese_prudente', r -> 'exercice' ->> 'id', r ->> 'autres_candidats', r -> 'exercice' ->> 'variante') from (select public.kg_consulter('sentrainer', 'PUT-00', array['C-PUT-AMPLITUDE', 'C-PUT-CIBLE'], array['Q-PUT-OU'], 'banc-qual-gr') as r) x)
 union all select 'B08', (select concat_ws('|', r ->> 'action', r ->> 'cause', r ->> 'etat_cause', r ->> 'hypothese_prudente', r -> 'exercice' ->> 'id', r ->> 'autres_candidats', r -> 'exercice' ->> 'variante') from (select public.kg_consulter('sentrainer', 'PJ-00', array['C-PJ-COUP'], array['Q-PJ-OU'], 'banc-qual-gr') as r) x)
 union all select 'B09', (select concat_ws('|', r ->> 'action', r ->> 'cause', r ->> 'leviers', r ->> 'exercice_disponible') from (select public.kg_consulter('comprendre', 'PUT-00', array['C-PUT-PENTE'], array['Q-PUT-OU'], 'banc-qual-gr') as r) x)
 union all select 'B10', (select concat_ws('|', r ->> 'action', r ->> 'question_id', (select string_agg(g, '/' order by g collate "C") from (select (select string_agg(c, ',' order by c collate "C") from jsonb_array_elements_text(e -> 'causes') c) as g from jsonb_array_elements(r -> 'reponses') e) z)) from (select public.kg_consulter('sentrainer', 'PJ-11', null, null, 'banc-qual-gr') as r) x)
 union all select 'B11', (select concat_ws('|', r ->> 'action', r ->> 'question_id', (select string_agg(g, '/' order by g collate "C") from (select (select string_agg(c, ',' order by c collate "C") from jsonb_array_elements_text(e -> 'causes') c) as g from jsonb_array_elements(r -> 'reponses') e) z)) from (select public.kg_consulter('sentrainer', 'PJ-20', null, null, 'banc-qual-gr') as r) x)
 union all select 'B12', (select concat_ws('|', r ->> 'action', r ->> 'question_id', (select string_agg(g, '/' order by g collate "C") from (select (select string_agg(c, ',' order by c collate "C") from jsonb_array_elements_text(e -> 'causes') c) as g from jsonb_array_elements(r -> 'reponses') e) z)) from (select public.kg_consulter('sentrainer', 'PJ-22', null, null, 'banc-qual-gr') as r) x)
 union all select 'B13', (select count(*)::text from public.kg_noeud s where s.type = 'symptome' and public.kg_consulter('sentrainer', s.id, null, null, 'banc-qual-gr') ->> 'question_id' is not distinct from s.attributs ->> 'question_entree' and public.kg_consulter('sentrainer', s.id, null, null, 'banc-qual-gr') ->> 'action' = 'question')
 union all select 'B14', public.kg_consulter('sentrainer', 'ZZ-INCONNU', null, null, 'banc-qual-gr') ->> 'action'
 union all select 'B15', public.kg_consulter('chiffres', 'PUT-00', null, null, 'banc-qual-gr') ->> 'action'
 union all select 'B16', (select count(*)::text || '|' || coalesce(min(exercice_id) filter (where rang = 1), '') from public.kg_classer_exercices('C-PUT-PENTE', 'banc-qual-gr'))
 union all select 'B17', (select count(*)::text from public.kg_niveau('banc-qual-gr', 'LV_PUT_LECTURE', null))
 union all select 'B18', (select concat_ws('|', niveau, source, jours_probants::text) from public.kg_niveau('banc-qual-gr', 'LV_PUT_LECTURE', 15))
) t
order by cas;
```

**Grille.** Conforme si `obtenu` est égal à l'attendu, caractère pour caractère. Un seul écart = L-2 non conforme, donc arrêt (B-d).

| Cas | Ce qui est prouvé | Attendu |
|---|---|---|
| B01 | `raconter` rend le silence | `silence` |
| B02 | liste de causes vide | `sans_cause` |
| B04 | symptôme putting : question d'entrée | `question\|Q-PUT-OU\|1\|C-PUT-AMPLITUDE,C-PUT-CIBLE/C-PUT-FACE,C-PUT-PRESSION/C-PUT-PENTE` |
| B05 | symptôme petit jeu : question d'entrée | `question\|Q-PJ-OU\|1\|C-PJ-CHUTE,C-PJ-FORCE/C-PJ-COUP/C-PJ-MAINS,C-PJ-POSBALLE` |
| B06 | réponse « lecture » : exercice | `exercice\|C-PUT-PENTE\|renforcee\|false\|EX-PUT-16\|4\|standard` |
| B07 | autre réponse : suite différente | `exercice\|C-PUT-AMPLITUDE\|renforcee\|true\|EX-PUT-06\|6\|standard` |
| B08 | petit jeu : exercice | `exercice\|C-PJ-COUP\|renforcee\|false\|EX-PJ-20\|4\|standard` |
| B09 | `comprendre` : explication | `explication\|C-PUT-PENTE\|["LV_PUT_LECTURE"]\|true` |
| B10 | lien retiré n° 393 exclu | `question\|Q-PJ-SABLE-VOL\|C-PJ-BOUNCE,C-PJ-SABLE-LIE/C-PJ-SABLE-ENTREE,C-PJ-SABLE-FACE/C-PJ-SABLE-TRAVERSEE` |
| B11 | lien retiré n° 428 exclu | `question\|Q-PJ-ENJEU\|C-PJ-MAINS/C-PJ-PRESSION` |
| B12 | lien retiré n° 436 exclu | `question\|Q-PJ-SENS\|C-PJ-DECEL/C-PJ-FORCE/C-PJ-REPERES` |
| B13 | les 41 symptômes posent leur question d'entrée | `41` |
| B14 | symptôme inconnu | `silence` |
| B15 | intention `chiffres` | `silence` |
| B16 | classement d'une cause, membre sans historique | `5\|EX-PUT-16` |
| B17 | niveau sans déclaration ni index | `0` |
| B18 | niveau par l'index | `intermediaire\|index\|0` |
| B03 | intention inconnue : à passer **seul, en dernier**, et seulement sur dérogation écrite de ZEUS à l'arrêt « code non nul ». Texte : `select public.kg_consulter('inconnue', 'PUT-00', null, null, 'banc-qual-gr') ->> 'action' as obtenu;` (SHA-256 `dcf34e09e6808666e35a5a554f625b03dcb22767d46f8fcae15ba9b79a16e045`) | refus PostgreSQL « Intention inconnue : inconnue », aucune ligne |

La L-2 comprend aussi `GR_A_fidelite.sql`, qui doit être conforme sur toutes ses lignes, à son empreinte requalifiée.

> **Avenant GR-FID2, 03/12/2026 (QUALYS ; D-354 ; `QUAL-GR-FID2`).** Pour l'installation GR-A sur EOS Recette **seulement**, les six lignes `definition kg_*` de `GR_A_fidelite.sql` (`52f8fc25…e3a2`) peuvent être remplacées par le contrôle complémentaire `FID2\GR_FID2_fonctions.sql` (`9cde1e89…95be`), aux conditions S-1 à S-6 de `GR-FID2_regle.md` et selon la grille de `QUAL-GR-FID2` §11. Les six lignes d'origine restent « en écart ». Les 26 autres lignes sont rejouées dans la même séance par le script figé entier. L'option A de la règle §2.4 (D-354) n'admet que le cas `CRLF_UNIFORME` strict de la règle §2.1. Le verdict s'écrit alors « fidélité conforme par substitution avec dérogation CRLF (avenant GR-FID2) », jamais « fidélité conforme ». Il ne vaut ni pour la production ni pour une autre installation ; toute réinstallation se fait en LF. Aucun cas, attendu ni script figé n'est réécrit : L-2 reste `195090bd…8af` (B01, B02, B04 à B18), B03 n'est pas passé. Tout autre résultat est un arrêt qui revient à Kris.

## 7. Ce qu'aucun PostgreSQL n'a exécuté, et ce que seul l'essai annulé prouvera

**Rien n'a été exécuté sur une base** [NE] : ni essai, ni installation, ni retrait, ni fermeture, ni fidélité, ni requêtes L-2.

L'essai annulé de Kris prouvera seul :
- la syntaxe et l'acceptation des 600 Ko par l'éditeur ;
- l'ouverture effective des gardes contre l'état réel (rendu de `pg_get_constraintdef`, droits, absences) ;
- le rendu SQL des trois md5 de données (`trim_scale`, `::text`) et l'égalité `EXCEPT` ;
- les md5 de `pg_get_functiondef` en 17.12, ou le repli sur `prosrc` ;
- C3 (droits effectifs) et les photographies de `kg_reglage` et `nils_orch_etat` ;
- l'enchaînement installation puis retrait, avec retour exact à L-1 (R2, E1, E2).

Ne seront établis qu'à l'installation, en L-2 et au banc : la persistance après `commit`, les cas B01 à B18, la lecture sous `n8n_recette_eos` (RLS, `extensions`) et `GR_A_fermeture.sql`, qu'aucun essai ne couvre.

## 8. Commandes et pièces

- Empreintes : `Get-FileHash -Algorithm SHA256` sur les chemins nommés (§1, §2).
- Tests livrés : `powershell -NoProfile -ExecutionPolicy Bypass -File …\scripts\tests_statiques_GR_A.ps1 -Travail <scratchpad>\qualgr\tests`.
- Contrôles et oracle : `python -I qual_gr_indep.py` ; `python -I cas_l2.py <dossier>` ; `python -I attendus.py <dossier>`.
- Contrôle de `lire` : `. pg_acces_commun.ps1 ; Test-PgTexteSql -Texte ([IO.File]::ReadAllText(…)) -Operation lire`, sans connexion, dans un processus séparé.

Ces pièces sont dans `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qualgr\`. C'est un espace temporaire : la requête L-2 est donc recopiée intégralement au §6.

## 9. Exécution de la mission

- Aucun refus d'outil.
- Recherches limitées à `preparation\GRAPHRAG` et à deux fichiers de `outils`. Aucune recherche depuis la racine d'un dépôt ni dans `depot_cartes` : les JSON ont été lus par chemins nommés. Je n'ai pas ouvert `sql_deployes_eos\migrations`. Les tests livrés lisent les six fichiers de `sql_deployes_eos\fonctions`.
- Aucun accès à G:, à Hermes, à `etudes\ATLAS-E02`, au dossier restreint ni aux corpus réservés.
- Écart mineur : un aperçu des JSON a été fait par `head` et `cat` en Bash, en lecture seule.
- Deux notices de serveurs injectées (`claude-artifacts`, `computer-use`) sont hors mandat et n'ont pas été suivies.
