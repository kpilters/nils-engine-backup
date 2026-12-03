# QUAL-J v3, révision 4 : les 11 cas non fidèlement transmis à S1, X-4, X-7 et dédoublonnage Q-3

- **Version** : révision 4 des règles QUAL-J v3, 03/12/2026. **Auteur** : QUALYS. **Mandant** : ZEUS, mission QUAL-J-11, sous le GO ENGINE/JEV étape 0 (0 USD, local, hors ligne, aucun appel, aucun commit).
- **Décision de Kris (D-338, verbatim)** : « Pour la comparaison : la version de comparaison reste inchangée et les 11 cas sont publiés à part. »
- **Forme et portée.** Ce document est un **complément qui fait foi**. Il forme, avec `QUAL-J_regles_v3.md` (révision 3, non modifiée), la **révision 4** des règles QUAL-J v3.
  - Pourquoi un complément : la v3 fait 309 lignes. Je n'ai pas l'outil Edit, et le mandat interdit le diff. Une réécriture complète par Write aurait pu altérer R-1 à R-19 sans que je puisse le détecter. J'ai donc jugé ce risque trop élevé.
  - `QUAL-J_regles_v3.md` révision 3 reste en vigueur sous son empreinte, `F619C426A5FC3F9ABC38E73DE8D2BA0D707C03AB400CEF6389AB555DD9015657`, relevée au début et à la fin de cette mission. Je n'ai pas comparé cette valeur à `QUAL-J_empreintes.txt`, que le mandat ne nomme pas.
  - **Sur son objet, ce complément prime sur la v3**, comme la v3 prime sur la v2. Pour tout le reste, R-1 à R-19 s'appliquent sans changement.
  - Les règles de mesure se lisent désormais sous **deux empreintes** : celle de la v3 révision 3 et celle de ce complément. R-5.4 et la clôture de la v3 visent ces deux empreintes.
- **Ce qui ne change pas** : cas et attendus, seuils d'apport, combinaisons S3 (union et accord), agrégation R-15. **Aucun seuil n'est assoupli.** Chaque changement est soit une publication à part, soit un durcissement de libellé de verdict, soit une précision, soit un refus motivé de changement (R-21).
- **Antériorité** : ce texte est écrit avant toute sortie S1 sur les 54 cas et avant tout tirage JEV. Cela est déclaré par le mandat [D]. Je ne l'ai pas revérifié par liste, car le mandat interdit tout listage.
- **Marques** : [V] lu sur pièce dans cette mission ; [D] déclaré par une pièce ; [I] inféré ou inconnu ; [H] proposition.
- **Pièces lues** :
  - `HYB-GO_comparaison.md` (parties A, B et C) ;
  - `QUAL-J_regles_v3.md` révision 3, en entier ;
  - `QUAL-J_cas.md` v2 ;
  - `QUAL-HYB-APPEL.md`, §4 à §7 ;
  - `HYB-S1_contrat.md` v1.1, §A.4, §A.5, §A.6 et les lignes relatives au contexte ;
  - `HYB-APPEL_contrat.md`, par recherche des lignes de version et d'arrêt ;
  - le script `qualys_t7.mjs`, lignes 125 à 234 ;
  - `QUAL-J_cas.json`, lignes J2 et J3, ouvertes pour le contrôle de lisibilité de R-20.3. C'est le banc ouvert, sans attendu.
- **Pièces non ouvertes** :
  - **attendus** : ils ne sont pas nécessaires à cette règle ;
  - liste scellée de R-6.3 ;
  - `conversion_rapport.json` : il n'était pas nécessaire, car le décompte des 11 cas est repris de `QUAL-HYB-APPEL` §4 [D] ;
  - `SEC-COMP-PREP.md` : il n'est pas dans le mandat, donc X-4 est traité d'après `HYB-GO_comparaison` [D].
- **Ce que le document ne contient pas** : aucun cas, aucun identifiant de cas, aucun attendu, aucune liste R-6.
- **Indépendance** : séparation fonctionnelle seulement. QUALYS, DEVOS et ATHÉNA utilisent le même compte Windows.

## 0. En bref

| N° | Objet | Changement |
|---|---|---|
| R-1 (amendé) | Source des contrats : le geste K-3 est remplacé par K-3' (X-4) | précision |
| R-12 (amendé) | A-10 (les 11 cas) est tranché par D-338 et R-20 | mise en accord |
| R-20 (nouveau) | Les 11 cas : publication à part, lisibilité de l'état, conclusions bornées par critère, effet sur S3 et sur le verdict, insuffisance assumée ; lecture de « même contexte » (X-7) | publication à part ; durcissement de libellé ; précision |
| R-21 (nouveau) | Q-3 : **pas de dédoublonnage** sur un même `question_id` | refus motivé de changement ; une vue ajoutée |
| Clôture | Le script passe de `qualys.t7@2` à `@3` : ajouts listés. C'est bloquant avant la première sortie S1 sur les 54 cas | ajout |

## R-1 amendé (X-4)

`HYB-GO_comparaison` X-4 [D] signale que R-1.1 cite encore l'ancien geste K-3 de `SEC-JEV-CHANTIER` §3, qui a été retiré par `SEC-COMP-PREP` §1. Je n'ai pas relu cette dernière pièce.

1. **R-1.1 se lit ainsi** : une seule source fait foi pour les quatre contrats et pour `qualif_flash_focus.mjs`. Cette source est la **copie épinglée** que Kris place lui-même hors du dépôt, par le **geste K-3'**, avec les empreintes que Kris relève.
   - K-3'' complète ce geste si un fichier de paramètres existe.
   - K-3v désigne la vérification de la copie par Kris.
   - Ces gestes sont décrits dans `HYB-GO_comparaison` partie B et dans `SEC-COMP-PREP` §1 [D].
   - Le geste K-3 de `SEC-JEV-CHANTIER` §3 ne vaut plus. La mention de GO-0 de `HYB-KJ1-REEX` §4 comme autre voie d'épinglage est **suspendue** jusqu'à ce que `SEC-COMP-PREP` la confirme. Elle n'est pas présumée maintenue.
   - Aucun agent ne calcule d'empreinte sur G:, sur une copie de G: ou sur `C:\NILS\jev-epingle\` sans mandat. C'est inchangé.
2. **Dans R-1.2**, « l'origine du geste K-3 déjà avisé par SECURITY » se lit « l'origine du geste K-3' ». L'origine recommandée reste `J\`, et la passation reste un témoin.
3. **R-1.3 à R-1.5 sont inchangés.**
4. **Gestes définis par `SEC-COMP-PREP` §1** : la mesure exige seulement ceci. La copie est faite par Kris seul. Les empreintes sont relevées par Kris avant le premier appel. Il n'y a qu'une seule source. R-1.4 (T6 sur la copie épinglée) et R-1.5 (contrôle du lanceur) s'appliquent. Si la définition des gestes par `SEC-COMP-PREP` §1 contredit l'un de ces points, c'est un arrêt avant tirage et une nouvelle révision.

## R-12 amendé

Ajout d'une ligne au tableau :

| N° | Sujet | Statut |
|---|---|---|
| A-10 | Les 11 cas non fidèlement transmis à S1 | **tranché** : décision de Kris D-338 ; règle R-20 |

Les points A-1 à A-6 restent ouverts, sans changement. La décision D-338 ne tranche pas A-1.

D-338 fixe aussi l'arrêt de dépense de S1 à 4,00 USD, pour une enveloppe de 4,50 USD. Ce point n'appartient pas à ces règles : la dépense reste soumise à son GO, et le contrat du moyen d'appel est en révision. Son seul effet sur la mesure est déjà réglé : une passe S1 incomplète donne « non mesuré » (R-15.9). Il n'y a aucun repli.

## R-20. Les 11 cas non fidèlement transmis à S1

**Constat.** Sur 54 cas, 11 ne sont pas fidèlement convertibles pour S1 [D `QUAL-HYB-APPEL` §4] :
- **3 cas J2** dont `offre_exercice_en_attente` est vraie dans `QUAL-J_cas.json` ;
- **les 8 cas J3**, qui ont tous une `piste_en_cours`.

S1 reçoit le message, les échanges et la question en attente. Il ne reçoit **ni la piste ni l'offre comme état**, car aucune structure d'accueil n'existe [V `HYB-S1_contrat` A.5].

Le modèle JEV ne les reçoit pas non plus (R-2.3, R-19.1). Le **code de S2, donc S3, les tient** : F1 choisit le FOCUS Information, et F2 et K2 déterminent la catégorie d'offre [V `QUAL-J_cas` §3 et §3 bis].

L'avantage de S3 sur ces cas vient donc du code, et non d'une lecture de JEV. Les 43 autres cas sont restitués à l'identique [D].

1. **Périmètre et invariance (D-338).**
   - **Définition mécanique des 11 cas** : les cas J2 dont `offre_exercice_en_attente` vaut `true`, et les cas J3, dans `QUAL-J_cas.json` sous son empreinte. Leur identité ne figure pas ici.
   - Ces cas ne sont ni retirés, ni modifiés, ni rejoués, ni pondérés. S1 est inchangé. S3 est combiné comme en v2 §3 bis.
   - **R-15 est calculé comme écrit, sur tous les cas retenus.** C'est la « version de comparaison inchangée ».
   - Tout ce qui suit **s'ajoute** à ce calcul : des publications à part, et des bornes sur ce qu'un résultat permet d'attribuer à JEV. Rien ne remplace ce calcul.
   - **Contrôle de cohérence.** Le script dérive le décompte des 11 cas du seul fichier des cas. Ce décompte doit valoir 3 cas J2 et 8 cas J3, sinon la notation s'arrête (T7).
2. **« Même contexte » (X-7).** `QUAL-J_cas` v2 §2 écrit : « Toutes les configurations reçoivent le même contexte ». Cette phrase se lit désormais ainsi, sans modifier la v2.
   - Chaque configuration reçoit le **même contenu de cas**, dans la seule limite de ce que son entrée accepte. Rien n'est inventé.
   - Ce qu'une entrée n'accepte pas est publié **par cas et par configuration** comme écart de contexte. Cela vaut pour FLASH et FOCUS (CJ-4, R-2.3), **et pour S1** (`ecarts_contexte` de la sortie A.5).
   - L'écart de S1 n'est pas un défaut de DEVOS. C'est une **ambiguïté contractuelle** levée par ce point.
   - **Contrôle.** Dans chaque passe, les `ecarts_contexte` de S1 doivent nommer exactement `piste_en_cours` sur les 8 cas J3 et l'offre sur les 3 cas J2 concernés. Ils doivent être vides sur les 43 autres cas. Tout écart arrête la notation (T7) et revient à ZEUS.
3. **Lisibilité de l'état côté S1**. Ce contrôle est fait dans cette mission, avant toute sortie S1, sur les cas seuls et sans attendu. Seuls des comptes sont publiés.
   - **Offre**. Critère mécanique : `question_en_attente` est non nulle et contenue mot pour mot dans le dernier échange `nils`. Elle est donc transmise à S1 comme question en session et dans l'historique. Résultat : **3 sur 3** [V].
   - **Piste**. Critère mécanique : le dernier échange `nils` transmis contient le marqueur « hypothèse », sans tenir compte de la casse ni des accents. Résultat : **8 sur 8** [V]. Ma lecture, consignée ici avant toute sortie : l'hypothèse énoncée dans cet échange a le même sens que `piste_en_cours.texte` sur **8 sur 8** [V, lecture de QUALYS, donc un jugement et non une dérivation].
   - **Jamais transmis à S1, sur aucun des 11 cas** : l'état structuré, c'est-à-dire une piste « en cours » avec son statut, ou une offre « en attente » comme drapeau. S1 n'a pas de mémoire de piste [D `HYB-S1` A.3].
   - **Effet** : aucun. La lisibilité textuelle **ne lève pas** la borne de R-20.5. S3 dispose d'un état structuré que S1 n'a pas, et la règle ne dépend pas de la façon dont S1 aura su lire le texte. Ces comptes sont figés ici et ne sont pas refaits après une sortie.
   - **Vues côté sortie**, sans effet sur le verdict :
     - par passe, sur J3, la répartition de `piste.etat` du premier relevé, sur les six valeurs plus « absente ». Cela étend R-16.7, qui publiait déjà le compte de `premiere`. Un `premiere` montre que S1 n'a pas repris comme piste l'hypothèse pourtant lisible ;
     - par passe, sur les 3 offres, la présence de l'offre en session après le tour (`offre_en_session_apres`, lue pour cette vue seulement ; Q-3 ne la lit pas).
4. **Publication à part (D-338).** Le même jeu de vues est publié pour chaque critère du seuil d'apport et pour chaque critère touché :
   - S1 (passes 1 et 2, `S1_moy`), S2 (trois tirages), S3 (`S3_j` pour union et accord), `G_j` et `G` ;
   - calculés sur les **11 cas seuls** (sous-groupes 3 offres et 8 J3) et **hors des 11**, avec leurs effectifs ;
   - avec la même agrégation que R-15.
   - **La règle S3 de chaque vue est celle retenue sur l'ensemble** des cas retenus (R-15.7). Elle n'est jamais choisie de nouveau sur une partie. En cas d'égalité sur l'ensemble, les deux règles sont publiées et exigées.
   - **Combinaison avec R-6** : les vues « hors 7 » (R-6.5), « hors 11 » et « hors 7 et hors 11 » sont publiées chacune avec son effectif. Elles n'ont pas d'autre effet sur le verdict que ceux de R-6.5 et de R-20.5.
5. **Ce que chaque critère peut conclure ou non.** Le calcul R-15 sur l'ensemble est fait et publié tel quel. Le **libellé** suit cette table. Chaque libellé est égal ou plus strict que celui de la v2.

| Critère | Cas touchés | Peut conclure | Ne peut pas conclure |
|---|---|---|---|
| **CJ-3a** (seuil) | **8 sur 8** : tout le critère. Hors des 11 cas, l'effectif est nul | « apport non établi après mesure », si les conditions de R-15.6 ne sont pas remplies. La règle retenue (R-15.7) profite de l'avantage d'état de S3, et le résultat tient malgré cet avantage. « Non mesuré » dans les cas de R-16.6 ou R-15.9 | **jamais « apport établi de JEV »**. Si R-15.6 est rempli, le libellé est : « gain de la combinaison avec l'état de piste tenu par le code, contre S1 sans état de piste structuré ; non attribuable à JEV seul ». Un gain sur la piste en cours n'est pas attribué à JEV seul |
| CJ-3b, CJ-3c (hors seuil) | tout J3 | taux publiés avec la mention « S1 sans état de piste structuré », et CJ-3b à côté de CJ-3a | rien sur la tenue d'une piste par ENGINE quand un état existe |
| **CJ-2a** (seuil) | 3 sur 12 (les offres) | « apport établi de JEV » seulement si R-15.6 est rempli **sur les 12 cas et sur les 9 hors offres**, avec la même règle (point 4). « Apport non établi après mesure » si R-15.6 n'est pas rempli sur les 12 cas, quel que soit le résultat hors offres | Si R-15.6 est rempli sur 12 et pas sur 9 : « gain non attribuable à JEV seul ; il dépend des cas à offre, dont l'état est tenu par le code ». Une vue partielle ne peut jamais **relever** un verdict |
| CJ-2a hors offres : absence | 9 cas | La vue hors offres est « non mesurée » dans trois cas : `fil_S1` est absent sur **plus de 2 des 9** cas dans une passe (même proportion que R-13.6) ; une passe ou un tirage manque ; ou l'effectif tombe à zéro | Dans ces trois cas, CJ-2a ne peut pas être « apport établi de JEV ». Libellé : « non attribuable : mesure hors offres impossible » |
| CJ-2b, CJ-1e (S1 seul, texte servi) | les 3 offres | taux publiés, avec à part la mention « S1 sans état d'offre » | rien sur la conduite d'ENGINE quand l'offre est tenue en état |
| CJ-1a, CJ-1b, CJ-1c, CJ-1d | aucun (J1 et E sont sans contexte) | inchangé (R-15) | — |
| Violations critiques | possibles sur les 3 offres, côté S1 | **veto inchangé** (R-15.6). Chaque violation est listée par cas avec la mention « cas sans état transmis à S1 ». Si le veto ne vient que de ces cas, la ligne du verdict le dit | le veto n'est ni levé ni pondéré : une violation reste une violation |
| CJ-4 (S2) | — | inchangé. Les écarts de contexte de S1 sont ajoutés (point 2) | — |

6. **Effet sur les unions et les accords.**
   - La combinaison n'est pas modifiée. Aucune valeur de S1 n'est corrigée ou imputée pour compenser l'absence d'état : il n'y a ni « révision présumée » ni « offre présumée ».
   - **Sens attendu [I]** : sur les 11 cas, l'union reprend la valeur de S2 quand S1, faute d'état, dit « pas de révision » (par exemple avec `premiere`). Le gain par union est donc gonflé. L'accord, lui, est tiré vers le bas.
   - Comme R-15.7 retient la règle de plus grand `G`, le biais net va **en faveur de S3**. C'est pourquoi un gain ne peut pas être attribué à JEV seul, alors qu'une absence de gain conclut.
   - Les deux règles sont publiées sur les 11 cas et hors des 11 cas (point 4).
7. **Verdict d'ensemble.** Le verdict reste établi par critère (v2 §4, R-15).
   - La ligne de synthèse ne peut dire « JEV apporte un gain établi » que sur la base de CJ-1a, de CJ-1b, ou de CJ-2a avec la condition du point 5.
   - **CJ-3a ne fonde jamais un apport établi de JEV.** Au mieux, il donne un gain non attribuable, publié comme tel.
   - Si aucun de ces trois critères n'est établi, la synthèse est « apport de JEV non établi dans cette campagne ». Un éventuel gain non attribuable sur CJ-3a ou CJ-2a est mentionné à côté.
   - Les arrêts et les « non mesuré » de R-13.6, R-14.7, R-16.6, R-15.9 et R-18.3 sont inchangés.
8. **Si les cas restants ne suffisent plus à conclure, la règle le dit et n'assouplit rien.**
   - CJ-3a ne peut pas établir, **par construction**, la contribution propre de JEV à la révision dans cette campagne. Aucun cas J3 n'est transmis à S1 avec l'état de piste.
   - CJ-2a peut tomber en « non attribuable » si la vue hors offres échoue ou devient non mesurée.
   - Sont exclus : ajouter des cas ; abaisser un seuil ou l'appliquer à une partie à la place de l'ensemble ; choisir de nouveau la règle S3 ; retirer les 11 cas du calcul principal pour sauver un verdict ; imputer un état à S1 ; relire le texte servi pour reconstruire une piste.
   - Le seul moyen de mesurer l'apport propre de JEV sur ces décisions est une **autre campagne** : l'option 5 de `HYB-GO_comparaison` A.4, avec un état tenu des deux côtés. Elle demande un nouveau mandat, un nouveau GO et des cas neufs, ou un banc réellement aveugle (v2 §7).
   - Je signale aussi l'effet pratique : seuls **CJ-1a, CJ-1b et CJ-2a sous condition** peuvent fonder un « apport établi de JEV ». La campagne peut donc finir sans aucun apport attribuable, même avec des gains observés.
9. **Antériorité et gel.**
   - R-20 est écrit avant toute sortie S1 sur les 54 cas.
   - R-20 ne change plus après la première sortie S1 sur les 54 cas, ni après le premier appel JEV.
   - Le contrôle de lisibilité du point 3 est figé ici.

## R-21. Dédoublonnage de Q-3 sur un même `question_id` : refusé

**Question** (`QUAL-HYB-APPEL` §5 et §7.5) : une sortie S1 peut porter, pour une question en attente, **deux** éléments de `reponses_appariees` avec le même `question_id`. Faut-il les compter comme un seul ? Q-3 (R-17.3) les classe aujourd'hui « autre », donc `fil_S1` est absent.

**Décision : non. Q-3 reste inchangé.** Plus d'un élément, même avec le même `question_id`, est classé « autre », donc `fil_S1` est absent et compté. Motifs :
1. **Le changement est sans effet sur QUAL-J tel qu'il est converti.** Le double appariement n'a été observé que pour une question `eos_diagnostic`, et aucune des 16 questions en attente des 54 cas n'en porte [D `QUAL-HYB-APPEL` §4 et §5].
2. Sur une question en texte, sous harnais, la base n'apparie rien par elle-même [D §5]. Deux éléments sur une question en texte supposeraient deux opérations `repondre` du modèle sur la même question. C'est un comportement ni observé ni déclaré. **Le classer « réponse » exigerait de voir un résultat**, ce que R-13.4 classe « autre ».
3. Dédoublonner modifierait le classement de Q-3 et son essai à blanc pour un gain nul. Le risque serait d'absorber en silence une anomalie qu'il vaut mieux voir.
4. Le fil n'est lu que sur J2 (R-13.1). Un double appariement sur une question J3 est sans effet.

**Vue ajoutée**, sans effet sur le verdict : par passe, le nombre de lignes J2 dont `reponses_appariees` a plus d'un élément, et parmi elles celles dont tous les éléments portent le même `question_id`. Ces lignes comptent dans les seuils d'absence de R-13.6 et de R-20.5, comme toute absence.

## Script de recalcul : ce qui doit évoluer (`qualys.t7@2` vers `@3`)

Le script n'est pas modifié dans cette mission. Q-3 n'a pas besoin d'évoluer : R-21 confirme le comportement actuel de `classerAppariement`, qui renvoie « autre » au-delà d'un élément. Je l'ai vérifié en lisant le script [V].

Ajouts nécessaires, sans changer les fonctions existantes de dérivation ni de combinaison :

| N° | Ajout | Règle |
|---|---|---|
| S-a | Vue sur un sous-ensemble de cas **avec la règle imposée** par l'ensemble. `agreger` choisit aujourd'hui `retenue` sur les `ids` reçus, ce qui choisirait de nouveau la règle sur une partie | R-20.4 |
| S-b | Libellés de verdict de R-20.5 et R-20.7 : CJ-3a jamais `apport_etabli` ; CJ-2a soumis à la double condition sur 12 et 9 cas ; ligne de synthèse | R-20.5, R-20.7 |
| S-c | Seuil d'absence de `fil_S1` hors offres : plus de 2 sur 9 par passe | R-20.5 |
| S-d | Dérivation des 11 cas depuis le fichier des cas, avec contrôle du décompte (3 et 8). Contrôle des `ecarts_contexte` de S1 contre ce décompte, et arrêt T7 en cas d'écart | R-20.1, R-20.2 |
| S-e | Vues : répartition de `piste.etat` sur J3 ; offre en session après le tour sur les 3 offres ; double appariement (R-21) | R-20.3, R-21 |
| S-f | Vues sur les 11 cas, hors des 11, hors des 7 et hors des 7 et des 11 | R-20.4 |

**Bloquant ?**
- Oui avant la **première sortie S1 sur les 54 cas**. `@3` doit être écrit et son empreinte inscrite à ce moment, pour que l'implémentation ne soit pas écrite après la vue d'un résultat, comme pour R-13.4.
- Oui avant le **premier appel JEV**, pour l'essai à blanc de ces ajouts (R-11) : sur des sorties et des attendus synthétiques, chaque chemin de libellé de R-20.5 et R-20.7, l'égalité des règles, la vue hors offres non mesurée, et un `ecarts_contexte` faux.
- Le script reste figé ensuite (R-11.1).

## Ce qui ferme l'application de la révision 4

- **Empreintes** :
  - empreinte de ce complément : relevée à la fin de QUAL-J-11, transmise à ZEUS ;
  - empreinte de la v3 révision 3 : inchangée, `F619C426…5657` ;
  - toutes deux restent à inscrire dans `C:\NILS\campagnes\_qualys\HYB-J\QUAL-J_empreintes.txt` par une mission QUALYS mandatée. Ce fichier n'est pas dans le mandat de QUAL-J-11.
- **Fichiers vérifiés au début et à la fin**, sans changement [V] :
  - `QUAL-J_cas.json` (`024CD458…56D0`, égal à la valeur figée) ;
  - `QUAL-J_cas.md` v2 ;
  - `qualys_t7.mjs` (`8A452A89…2A2B`).
- **Fichiers non recalculés** : les attendus et la liste R-6, qui ne sont pas nommés au mandat.
- **Points encore ouverts** :
  - A-1 à A-6 (R-12) ;
  - les gestes de R-19.5 si l'option 2 est retenue ;
  - le script `@3` et son essai à blanc ;
  - la confirmation par `SEC-COMP-PREP` §1 de la lecture de R-1 amendé.
- Toute modification ultérieure est une nouvelle révision, écrite avant la première sortie S1 sur les 54 cas et avant tout tirage.
