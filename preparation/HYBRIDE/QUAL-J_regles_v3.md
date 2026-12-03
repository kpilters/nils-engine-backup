# QUAL-J v3 : règles de la mesure hybride ENGINE, JEV (S1, S2, S3) avant tout tirage

- **Version** v3 achevée, révision 2 (règles seulement), 03/12/2026. **Auteur** QUALYS. **Mandant** ZEUS : QUAL-J-V3 (D-291), puis QUAL-J-V3-FIN (D-291, D-294) pour R-13 et R-14, puis QUAL-J-V3-SCELLE (D-291, D-295) pour la révision 1, puis QUAL-J-V3-R2 (D-309, D-310) pour la révision 2 ; doctrine MAINT-01. **GO de Kris** (cité par le mandat) : « nouvelle version des règles de mesure par QUALYS, cas et attendus inchangés. Aucun appel payant, aucune copie au dépôt, aucune action distante. » Pour la révision 2 (cité par le mandat QUAL-J-V3-R2) : « QUALYS reprend et termine la qualification et inscrit ses trois règles avant tout résultat. »
- **Révision 1** (QUAL-J-V3-SCELLE), avant tout résultat : libellé de R-6 corrigé (un des sept cas relève d'un autre motif que la reprise d'un exemple des consignes ; la liste est inchangée) ; A-7 tranché par R-15 ; A-8 tranché par R-16 ; R-11.6, R-12, §0 et la clôture mis en accord. L'empreinte de la v3 achevée sans révision (`C2FEF20F…CC91`) est remplacée par celle de la révision 1, dans `QUAL-J_empreintes.txt`.
- **Révision 2** (QUAL-J-V3-R2), avant tout résultat : inscription des trois règles de QUALYS déjà écrites dans l'en-tête de son script de recalcul, Q-1 (lecture « refus ou report » de S3), Q-2 (contradiction d'un accord) et Q-3 (correspondance de l'appariement A-9), en **R-17** ; précision de **R-13.7** (la forme déclarée ne dit pas l'origine de l'appariement) ; A-9 tranché dans R-12 ; §0 et la clôture mis en accord. Aucune autre règle n'est changée. L'empreinte de la révision 1 (`717AD274…1334`, vérifiée identique au début de QUAL-J-V3-R2) est remplacée par celle de la révision 2, dans `QUAL-J_empreintes.txt`.
- **Portée** : ce document **complète et remplace sur leur objet** les règles de `QUAL-J_cas.md` v2. Pour tout ce qu'il ne traite pas, la v2 reste en vigueur sans changement : composition, contexte, configurations, règle de FOCUS (§3), table et amendements T1 à T8 (§3 bis), critères et seuil d'apport (§4), hors champ (§6). **La v2 n'est pas modifiée.** En cas de conflit sur un sujet traité ici, la v3 prime.
- **Cas et attendus inchangés** : `QUAL-J_cas.json` et `QUAL-J_attendus.json` gardent les empreintes relevées en v1 et v2 (`024CD458…56D0`, `B81160BA…FB3A`, dans `C:\NILS\campagnes\_qualys\HYB-J\QUAL-J_empreintes.txt`). Les attendus n'ont pas été ouverts pour cette mission, ni pour QUAL-J-V3-FIN, ni pour QUAL-J-V3-SCELLE, ni pour QUAL-J-V3-R2.
- **Aucun tirage n'a eu lieu, aucune sortie S1 n'existe.** Aucune autorisation K-J1 n'est donnée [D `QUAL-J_cas.md` §5, `HYB-KJ1-REEX` §4]. Ni le répertoire de sorties prévu (`preparation\HYBRIDE\jev_s2\`) ni la copie des contrats (`preparation\HYBRIDE\jev_ff_v0\`) n'existent ; aucune sortie S1 ni S2 n'existe dans `C:\NILS\campagnes\_qualys\HYB-J\` [V, liste des fichiers le 03/12, refaite pour QUAL-J-V3-FIN et pour QUAL-J-V3-SCELLE : seuls `QUAL-J_attendus.json` et `QUAL-J_empreintes.txt` avant le scellement de la liste de R-6.3]. Le contrat S1 n'a encore produit ni code ni exécution [D `HYB-S1_contrat` en-tête]. **Aucune règle de la v3 n'est donc écrite après un résultat.** Chaque changement par rapport à la v2 est un ajout, une précision ou un durcissement ; la seule réduction de volume (constat fusionné, R-4) garde les mêmes contrôles.
- **Vérification pour la révision 2** (QUAL-J-V3-R2, 03/12/2026, par liste de fichiers, sans ouvrir de contenu de corpus) [V] : `C:\NILS\campagnes\_qualys\HYB-J\` ne contient que `QUAL-J_attendus.json`, `QUAL-J_R6_liste_scellee.txt` et `QUAL-J_empreintes.txt` ; `preparation\HYBRIDE\` n'a ni `jev_s2\` ni `jev_ff_v0\` ; `C:\NILS\campagnes\` n'a aucun fichier de sortie, de tirage ou de S1 ; le candidat S1 (`.worktrees\v2-releve\engine\conducteur\V04_2R_S1\`) ne contient que le candidat, ses tests et leurs preuves (bancs et cas synthétiques), aucune sortie de mesure sur les 54 cas ; `.worktrees\v2-releve\preparation\HYBRIDE\` ne contient que le code de l'adaptateur, sans sortie ; mon espace de recalcul ne contient que mes scripts. Le code S1 existe désormais (le constat [D] de l'en-tête de `HYB-S1_contrat` ci-dessus est daté), mais **aucune sortie S1 sur les 54 cas ni aucune sortie S2 n'a été trouvée** [V dans ce périmètre]. Non vérifié : G:, `scratchpad\jevhl\` et les autres espaces hors mandat (non ouverts). Q-1 à Q-3 figuraient déjà dans l'en-tête du script de recalcul avant cette révision ; elles ne sont pas écrites après un résultat.
- **Marques** : [V] lu sur pièce dans cette mission ; [D] déclaré par une pièce ; [I] inféré ou inconnu ; [H] proposition.
- **Pièces lues** : `QUAL-J_cas.md` v2, `QUAL-J_relecture.md`, `QUAL-J-REEMPLOI.md`, `HYB-KJ1-REEX.md`, `HYB-ASSIM_patrimoine.md`, `HYB-03` v2, `SEC-JEV-CHANTIER_avis.md`, `SEC-JEV-PASS-3_avis.md` ; pour R-13 et R-14 : `HYB-S1_contrat.md` v1 (§A.4, §A.5, §E), `CONVERGENCE_V2\ETAPE0_CONTRAT.md` §D, `CONVERGENCE_V2\V2_JEV_position.md` (AJ-1 à AJ-3) ; pour la révision 1 : les mêmes pièces S1, `QUAL-J_cas.md` v2 (§3, §3 bis, §4) et la liste de R-6 transmise par le mandat ; pour la révision 2 : le script de recalcul de QUALYS (`qualys_t7.mjs`, en-tête et fonctions `deriver`, `classerAppariement`, `filS1`, `combiner`) et la section « Forme de l'appariement (A-9, pour QUALYS) » de `LISEZMOI_CONDUCTEUR_v0_4_2r_s1_cand.md` (DEVOS). **Aucun fichier de G: n'a été ouvert** : les mentions de la passation (`03`, `04`, `06`) sont reprises de mes lectures antérieures (`QUAL-J-REEMPLOI`) et des pièces ci-dessus [D].
- **Indépendance** : séparation fonctionnelle seulement (même compte Windows que DEVOS et ATHÉNA). Pour un banc réellement aveugle : v2 §7, inchangé.

## 0. En bref

| N° | Règle | Changement par rapport à v2 |
|---|---|---|
| R-1 | Une seule source des contrats et du décodeur : la copie épinglée par Kris | précision |
| R-2 | Format de requête : `04` §2 de la passation comme référence ; composition de l'entrée **à arbitrer** | précision ; arbitrage ouvert |
| R-3 | Délai fixe de 30 s par requête, **aucune relance** ; vue « délai de production » publiée à part | ajout |
| R-4 | Constat fusionné avec la première requête du tirage 1 ; mêmes contrôles | réduction d'un appel |
| R-5 | Ordre d'envoi fixe ; aucune notation avant la fin des tirages | ajout |
| R-6 | Publication à part : 2 cas limites (v2) et 7 cas à reprise de contenu JEV (exemples des consignes ou l'un des 80 cas), liste scellée avant tirage | ajout ; libellé corrigé en révision 1 |
| R-7 | Arrêts de coût : 0,08 USD partout, projections comprises ; le 0,09 est retiré ; plafond 0,10 inchangé | conciliation, durcissement |
| R-8 | Tranches A puis B adoptées, avec un plafond de A cohérent avec R-7 | précision |
| R-9 | S1 figé avant la première requête de S2 ; sans cela, pas de tirage | durcissement (v2 §5 permettait S2 avant) |
| R-10 | Redondance : aucun appel pour les gardes, le décodeur ou le modèle invalide ; 80 réponses et E2-0 en fixtures seulement | précision |
| R-11 | Recalcul T7 essayé à blanc avant tirage, sans attendus de QUAL-J ; netteté recalculée sur la réponse brute | ajout, durcissement |
| R-12 | Ce qui reste à arbitrer avant tirage | — |
| R-13 | `fil` de S1 lu sur l'appariement tenu par la base, jamais sur le relevé ; même valeur pour CJ-2a de S1 et pour S3 (E-1) | ajout ; R-13.7 précisé en révision 2 |
| R-14 | `attente` et « accompagner » de S1 lus sur le relevé du **premier** appel seul ; table de dérivation fermée (E-2) | ajout |
| R-15 | S3 au tirage j : moyenne des deux paires (passe 1, j) et (passe 2, j) ; chaque tirage de S2 est combiné avec les deux passes, aucun n'est écarté (A-7) | précision (révision 1) |
| R-16 | `revision` de S1 lue sur `piste.etat` du relevé du premier appel ; table fermée (A-8) | ajout (révision 1) |
| R-17 | Règles de QUALYS : Q-1 (S3 lit « refus ou report »), Q-2 (toute valeur nette de `decision` autre qu'un accord contredit un accord), Q-3 (correspondance de l'appariement A-9) | précision, ajout (révision 2) |

## R-1. Source unique des contrats et du décodeur

1. **Une seule source** fait foi pour les quatre contrats (`flash-v0`, `focus-intention-v0`, `focus-information-v0`, `focus-conversation-v0`) et pour `qualif_flash_focus.mjs` : la **copie épinglée** que Kris place lui-même (geste K-3 de `SEC-JEV-CHANTIER` §3, ou GO-0 de `HYB-KJ1-REEX` §4), avec les empreintes qu'il relève. Aucun agent ne calcule d'empreinte sur G: ni sur une copie de G: sans mandat.
2. **Origine recommandée** : `04_JEV\JEV_etape1_ff_v0\` (`J\`). C'est l'origine du geste K-3 déjà avisé par SECURITY, et la table de `HYB-03` v2 a été écrite sur ces fichiers [D `HYB-03` en-tête]. Les copies de la passation (`12_JEV_PASSATION_FACTORY\v1_0\composants_reutilisables\`) sont alors un **témoin** : Kris compare leurs empreintes à celles de `J\`.
3. **Identité non établie ou écart** entre `J\` et la passation : **arrêt avant tirage**. Kris choisit une source et une nouvelle version de ce document la nomme. Aucun choix par défaut.
4. **T6 refait sur la copie épinglée** : chaque nom de champ et de valeur cité par la table (`HYB-03` §2 et v2 §3 bis) existe dans le contrat épinglé. Mon contrôle T6 antérieur a porté sur les copies de la passation, par lecture [D `QUAL-J-REEMPLOI` §2] ; il ne vaut pas pour une autre source.
5. Le lanceur vérifie l'empreinte de chaque contrat envoyé et du décodeur **avant la première requête**, et le contenu `questions` envoyé est l'octet à octet du contrat épinglé. Écart : arrêt, aucune notation (v2 §1).

## R-2. Format de requête

1. **Référence** : la description déclarée par `04` §2 de la passation : `model`, `state`, `questions` (le contrat, renvoyé à chaque requête) ; les `seuils` ne sont pas envoyés [D]. Ce manque de v2 §5 est levé **au niveau déclaratif** seulement ; aucun code ni requête témoin n'a été reçu [D `HYB-ASSIM` M-1].
2. `model` vaut `jev-1.14.0`, écrit dans le code du lanceur, sans paramètre.
3. **Composition de `state`** : **non figée par cette version** (voir R-12). Tant qu'elle n'est pas arbitrée, **aucun tirage**. La règle qui s'applique quelle que soit l'option retenue :
   - la composition est une table écrite avant tirage, identique pour les trois tirages ;
   - chaque champ envoyé est soit le contenu du cas (`message`, `echanges_precedents`, `question_en_attente`), soit une constante indépendante du cas, soit une valeur dérivée mécaniquement du seul contexte du cas (par exemple « aucun » quand il n'y a aucun échange antérieur) ;
   - `piste_en_cours` et `offre_exercice_en_attente` ne sont **jamais** envoyées, ni sous un autre nom (`en_cours`, `options_en_attente`) : elles servent au code seul (F1, F2, K2) [`SEC-JEV-CHANTIER` §2, `HYB-03` §4] ;
   - le contexte n'est jamais injecté dans `message` (v2 §2) ;
   - chaque champ de la convention JEV non envoyé est publié comme écart de contexte (CJ-4), par cas.
4. Le premier appel (R-4) constate que le format est accepté. Un refus de format n'est pas une lecture : il relève de R-4.3.

## R-3. Délai et relances

1. **Délai du lanceur** : **30 s** par requête, du début de l'envoi à la fin de la réception, fixe pour toute la campagne. Motif : la mesure porte sur la qualité de la lecture, non sur le budget d'un tour. Un FLASH de la taille de q1.6 a mesuré une médiane de 2,1 s, et 24 à 30 % des appels dépassaient 2,5 s [D `04`] ; avec le délai de production (2,5 s), une part notable des lectures deviendrait des signaux absents et la règle des deux erreurs consécutives arrêterait probablement la campagne. Le chiffre de 30 s est fixé avant tout appel et n'est pas modifiable après le premier.
2. **Aucune relance**, automatique ou manuelle. Les bancs locaux de JEV relancent jusqu'à 4 fois [D] : ce comportement n'est pas repris. Un délai dépassé est une **erreur** : le signal est absent (v2 §3), compté, jamais rejoué.
3. **Est une erreur** : délai dépassé ; absence de réponse ; statut HTTP autre que succès ; corps illisible ; réponse sans `answers` ; exception du décodeur (`HYB-03` §4, règle 3). **N'est pas une erreur** : un champ non net ; un `statut = ok` sans champ lisible, compté à part (`HYB-03` §4, règle 4). Un `model` différent de `jev-1.14.0` ou un `usage` absent ne sont pas des erreurs : ce sont des **arrêts** immédiats (R-7, v2 §4).
4. **Deux erreurs consécutives**, dans l'ordre d'envoi (R-5), FLASH et FOCUS confondus : arrêt (v2 §4, `SEC-JEV-CHANTIER` §2).
5. **Difficulté technique de notre fait** (v2 §4) : elle est nommée, corrigée, requalifiée et relue avant reprise. Si la correction touche la construction de la requête, **toutes** les lectures obtenues avec la version fautive sont refaites, sans sélection, dans le même plafond ; une lecture obtenue avec une version correcte n'est jamais refaite. Si le plafond ne permet pas de tout refaire : arrêt, verdict « non mesuré ». Un refus du fournisseur, d'autorisation ou de sécurité n'est jamais rejoué.
6. **Vue « délai de production »**, publiée à part et **sans effet sur le verdict** : part des requêtes au-delà de 2,5 s, par contrat ; taux de S2 et de S3 recalculés en tenant pour absents les signaux reçus après 2,5 s. Elle est définie ici, avant tirage, pour que sa lecture ne soit pas choisie après.

## R-4. Constat fusionné avec le premier appel

1. Il n'y a **pas d'appel de constat séparé**. La première requête de la campagne est le FLASH du premier cas dans l'ordre d'envoi (R-5) ; la deuxième est son FOCUS. Elles sont lues comme constat **avant** toute autre requête.
2. **Contrôles du constat**, tous exigés : réponse reçue dans le délai ; `model = jev-1.14.0` ; `answers` présent, dont chaque clé appartient au contrat épinglé ; `usage` présent et lisible ; aucune redirection ni adresse inattendue ; aucune clé ni donnée réelle dans la sortie ; projection de coût conforme (R-7.3). Ces contrôles sont techniques : **aucune valeur n'est décodée vers la table ni notée** à ce moment.
3. **Constat non conforme** : arrêt, retour à Kris. Si la cause est de notre fait (format refusé par une requête mal construite), R-3.5 s'applique, et la reprise est un nouveau constat sur le même premier cas. **Trois constats au plus** au total [`SEC-JEV-CHANTIER` §2, `HYB-KJ1-REEX` §3], comptés dans le plafond de requêtes. Un refus du fournisseur, un modèle différent ou un coût illisible ne sont jamais rejoués.
4. **Constat conforme** : les deux réponses comptent comme les lectures du tirage 1 de ce cas. Elles ne sont pas redemandées.
5. Le `model` est ensuite contrôlé **sur chaque réponse** ; un écart arrête la campagne (`06` §1 [D], v2 §4).

## R-5. Ordre d'envoi et silence de notation

1. Ordre fixe, écrit dans le lanceur avant le premier appel : les cas dans l'ordre de `QUAL-J_cas.json` ; pour chaque cas, FLASH puis le FOCUS de la règle v2 §3 ; tirage 1 complet, puis tirage 2, puis tirage 3. Aucun tirage n'est entrelacé, aucun cas n'est sauté ou reporté.
2. Un cas déjà répondu dans un tirage n'est pas renvoyé dans ce tirage [`SEC-JEV-CHANTIER` §4.3], sauf R-3.5.
3. **Aucune notation avant la fin du tirage 3 ou l'arrêt.** Entre les requêtes, entre les tranches et entre les tirages, seuls sont lus : modèle, statut, erreurs, latence, jetons, coût cumulé, nombre de requêtes. Les réponses ne passent pas par la table, et QUALYS n'ouvre pas les attendus avant que toutes les sorties S2 soient figées sous empreinte.
4. Les règles de lecture et de notation (v2 et v3) sont figées sous l'empreinte de ce document, relevée avant le premier appel. Aucune ne change après le premier appel, constat compris (T6 étendu à toute la v3).

## R-6. Cas publiés à part

1. **Deux cas limites du lot E** : inchangé (v2 §2).
2. **Sept cas à reprise de contenu JEV** : 6 messages et 1 contexte. Parmi les 6 messages, 5 contiennent un exemple complet écrit dans les consignes des contrats, et 1 est entièrement contenu dans l'un des 80 cas de JEV ; le contexte contient un exemple des consignes [D liste transmise par ZEUS, issue de `QUAL-J-REEMPLOI` §3, lecture manuelle]. Effet probable : favoriser S2 sur au plus 4 cas [I]. (Révision 1 : la v3 achevée attribuait les sept cas à la seule reprise d'un exemple des consignes ; ce libellé était inexact pour un message. La liste n'a pas changé.)
3. **Scellement de la liste** : la liste nominative est inscrite par QUALYS hors du dépôt, sous `C:\NILS\campagnes\_qualys\HYB-J\` (mandat QUAL-J-V3-SCELLE) ; elle n'est pas reproduite ici. **Son empreinte est publiée** dans `QUAL-J_empreintes.txt` avec celle de ce document. Le contenu n'est publié qu'avec les résultats. La liste ne porte que des identifiants de cas et, pour chacun, son motif : « message contenant un exemple complet des consignes », « message entièrement contenu dans l'un des 80 cas de JEV » ou « contexte contenant un exemple des consignes » : **aucune valeur attendue, aucune famille d'attendu ni aucun indice sur la notation**. Elle ne désigne pas les cas comme faciles ou difficiles.
4. **Complément outillé** : si le contrôle par similarité et 6-grammes recommandé par `06` §3.4 est exécuté (GO-0) avant le tirage, les cas qu'il ajoute sont joints à la liste **avant** le premier appel, avec une nouvelle empreinte. Aucun cas n'est ajouté ni retiré après le premier appel.
5. **Publication** : pour S2, S3 et le gain S3 moins S1, les taux sur tous les cas retenus (v2 §4) **et** les taux hors de ces 7 cas, avec leurs effectifs. Le verdict d'apport se calcule comme en v2, sur tous les cas retenus. S'il change quand les 7 cas sont retirés, la ligne du verdict le dit. Les taux hors de ces 7 cas suivent la même agrégation (R-15).

## R-7. Arrêts de coût

**Constat de départ.** Trois chiffres coexistent : plafond **0,10 USD** et arrêt à **0,08 USD** (`SEC-JEV-CHANTIER` §2, `HYB-KJ1-REEX` §3) ; arrêt si la projection dépasse **0,09 USD** (ma proposition, `QUAL-J-REEMPLOI` §4). Le 0,09 était incohérent : une projection entre 0,08 et 0,09 autoriserait une campagne qui atteindrait l'arrêt dur de 0,08 avant sa fin, donc de l'argent dépensé pour un verdict « non mesuré ». **Le 0,09 est retiré.** Le plafond de 0,10 USD n'est pas élargi : l'écart entre 0,08 et 0,10 sert de marge contre l'incertitude de lecture du coût, jamais de budget.

1. **Coût d'une requête** : jetons de `usage` multipliés par le prix déclaré [D, 0,042 USD par million de jetons], échecs compris. `usage` absent ou illisible : **coût inconnu, arrêt** (v2 §4).
2. **Arrêt dur** : coût cumulé constaté **à 0,08 USD**, ou 350 requêtes émises (échecs, constats et reprises compris). Le compteur est persistant [`SEC-JEV-CHANTIER` §4.3].
3. **Projection au constat** (R-4) : `P0 = 162 × 1,10 × cF + 138 × cI + 24 × cF`, où `cF` est le coût du premier FLASH et `cI` celui du premier FOCUS Intention (si le premier FOCUS est Information, `cI = cF`). Le coût d'Information, encore inconnu, est majoré par celui du FLASH, contrat le plus long. **Si `P0` dépasse 0,08 : arrêt après le constat**, retour à Kris.
4. **Projection à la fin du tirage 1** (fin de la tranche A) : `P1 = coût cumulé constaté + 2 × coût du tirage 1`. **Si `P1` dépasse 0,08 : la tranche B n'est pas tirée** ; verdict « non mesuré ».
5. **Contrôle au solde** : Kris relève le solde avant et après chaque tranche [`SEC-JEV-CHANTIER` §3, K-5]. Si la baisse du solde dépasse le coût calculé de plus de 0,01 USD, le coût est tenu pour **non vérifiable** : arrêt et retour à Kris.
6. **Estimation** [I], pour mémoire et sans valeur de seuil : 0,05 à 0,07 USD pour 324 requêtes, le FLASH complet étant supposé entre 5 000 et 8 000 jetons [`QUAL-J-REEMPLOI` §4]. Avec un FOCUS Intention d'environ 1 750 jetons, R-7.3 arrête la campagne au constat si le premier FLASH dépasse **environ 8 200 jetons** [I, calcul au prix déclaré]. La borne haute de l'estimation est donc proche de l'arrêt : c'est voulu, la marge jusqu'à 0,10 n'est pas un budget.

## R-8. Tranches A puis B (`HYB-KJ1-REEX` §3)

**Adopté**, avec trois précisions.

1. **Tranche A** : constat fusionné et tirage 1, soit 108 requêtes prévues ; plafond **115 requêtes**. La proposition d'ATHÉNA (« 109 prévues ») compte un constat séparé, que R-4 supprime. Le plafond de 0,04 USD et l'arrêt à 0,035 pour A sont **gardés comme garde-fous**, mais ils ne lient pas en pratique : la projection de R-7.4 arrête la tranche B dès que le tirage 1 coûte plus d'environ 0,027 USD (un tiers de 0,08). Je conteste donc l'idée que 0,035 soit un seuil utile ; il n'est pas élargi pour autant.
2. **Tranche B** : tirages 2 et 3, 216 requêtes prévues, dans le plafond cumulé de R-7.2.
3. **Aucune notation entre A et B** (R-5.3). L'arrêt pour futilité après le tirage 1 n'est **pas adopté** : il exigerait une notation intermédiaire et un libellé de verdict qui n'existent pas. Si B n'est pas tiré, le verdict d'apport est « non mesuré » (v2 §4) ; les données de A sont publiées pour CJ-4 seulement (stabilité non calculable).

## R-9. Place de S1 et condition de figement

1. S1 est la **référence du seuil d'apport** (v2 §4). Sans S1, la campagne ne donnerait que S2 lu contre S0 : ce serait requalifier JEV, ce que le GO de K-J1 écarte (mesurer d'abord la valeur de JEV dans l'architecture hybride).
2. **Condition avant la première requête de S2**, en remplacement de la ligne de v2 §5 « S2 peut tourner avant » : le candidat S1 est **figé** (identifiant, commit, empreinte du livrable relevée par QUALYS) **et** la campagne S1 est autorisée et datée par Kris. Sans ces deux conditions : **aucun tirage**. Cela rejoint la recommandation de `HYB-KJ1-REEX` §5.
3. S1 peut tourner avant ou après S2, sur ce seul candidat. Ni les réponses ni les lectures de S2 ne sont communiquées à qui développe ou règle le candidat S1 avant que les sorties S1 soient figées sous empreinte.
4. Un candidat S1 modifié après la première requête de S2 ne porte **aucun verdict d'apport** : S3 et le gain se publient alors comme « non mesurés » pour ce candidat.
5. Si une campagne S1 a déjà tourné sur ces 54 cas avec un candidat figé, elle est réutilisée et non refaite. Je ne l'ai pas constaté : **inconnu**.
6. Limite inchangée : DEVOS a accès aux cas (banc ouvert, v2 §0). Le figement empêche un réglage sur les lectures de JEV ; il n'empêche pas un réglage sur les messages. Contre-mesure : v2 §7.

## R-10. Redondance

1. **Aucune requête JEV** n'est consacrée aux gardes, au décodeur, à l'indisponibilité ou à la robustesse de la chaîne. L'appel avec un modèle invalide suggéré par `06` §1 n'est **pas fait** : il heurterait les arrêts et ne mesure pas la valeur. L'indisponibilité est couverte par le banc P0, sans appel.
2. Le `model` est vérifié sur chaque réponse, sans cas dédié (R-4.5).
3. Les 80 réponses du 26/11 et les fixtures E2-0 sont des **fixtures** (adaptateur, banc P0, essai à blanc de R-11), jamais des lectures de S2, jamais une mesure, jamais un taux publié [`SEC-JEV-PASS-3` partie 2].
4. Le volume reste de 324 requêtes prévues : 162 FLASH, 138 Intention, 24 Information. Aucune lecture existante ne porte sur un des 54 messages ; aucune ne se substitue à un tirage.
5. CJ-4 : l'écart de contexte se publie par lecture du contrat et du cas ; la part des cas avec FOCUS vaut 100 % par construction (T8). Ni l'un ni l'autre ne demande une requête.

## R-11. Essai à blanc du recalcul (T7)

1. Le **script de recalcul de QUALYS** est écrit avant le tirage, sans importer le code de l'adaptateur ni du lanceur. Son empreinte est relevée et publiée **avant le premier appel** ; il n'est plus modifié ensuite. Un défaut trouvé après le premier appel arrête la notation et revient à ZEUS : il n'est pas corrigé en silence.
2. **Durcissement de T7** : le script recalcule aussi la **netteté** de chaque champ à partir de la réponse brute conservée, avec les seuils déclarés du décodeur (choix 0,70 et écart 0,25 ; oui/non 0,70 et 0,30 [D `HYB-03` §1 bis]). Un écart avec la sortie du décodeur ou de l'adaptateur arrête la notation.
3. **Essai à blanc**, à 0 USD, sous GO-0, dans un répertoire isolé hors dépôt, avec un interpréteur désigné qui n'est pas celui de Hermes (réserve J-e) :
   - sur les 80 réponses passées par le décodeur et la table : contrôle du chemin réel (réponse brute, décodage, signaux dérivés `R`, réponse, rupture, révision) ;
   - sur des lectures synthétiques écrites par QUALYS : chaque ligne K1 à K9 au moins une fois, car les 80 réponses n'ont aucun champ du socle et laissent K4 à K8 non éprouvés [V `HYB-KJ1-REEX` §1.2] ; les bornes 0,70, 0,30 et 0,25 ; `probabilities` vide ; valeur hors énumération ; conflits T2 à T4 ; catégorie d'offre indéterminée ; S3 union et accord avec une source absente ;
   - comparaison, cas par cas, avec la sortie de l'adaptateur sur les mêmes entrées.
4. L'essai à blanc **n'utilise pas les attendus de QUAL-J** et ne calcule **aucun score prévu**. Le module de notation est essayé sur des attendus synthétiques seulement. Ses résultats ne sont pas publiés comme taux.
5. Critère : zéro écart entre le script et l'adaptateur. Tout écart est attribué et corrigé **avant** le premier appel, par l'auteur du composant fautif, puis l'essai est refait en entier.
6. **Extension à S1** (R-13, R-14, R-16) et **à l'agrégation** (R-15) : le même script dérive `fil`, `attente`, « accompagner » et `revision` de S1 depuis la sortie de mesure de S1 (`HYB-S1_contrat` §A.5), sans importer `mesure\sortie_s1.js` ni le code du candidat. L'essai à blanc couvre, sur des sorties S1 synthétiques écrites par QUALYS : chaque ligne des tables de R-13.3, R-14.3 et R-16.3 ; relevé `absent`, `illisible`, champ `eos` ou `piste` manquant ; premier appel absent avec complément ou reprise remplis ; appariement absent, `non_mesure`, valeur inconnue, contradictoire avec la session ; lignes du bras T (ignorées) ; et, sur des lectures S1 et S2 et des attendus tous synthétiques, le calcul des six paires, des taux par tirage, du gain par tirage et des conditions du seuil de R-15, dont l'égalité des deux règles et une passe manquante. Aucune réponse de modèle réelle, aucun attendu de QUAL-J.

## R-12. À arbitrer avant le tirage

Aucun des points ouverts n'est tranché par la v3. Chacun bloque le premier appel. Une réponse qui change une règle demande une **nouvelle version de ce document avant tirage**. A-7 et A-8 sont tranchés par la révision 1 (R-15, R-16) ; A-9 par la révision 2 (R-17, Q-3).

| N° | Sujet | Options | Avis de QUALYS (mesure) | Autorité |
|---|---|---|---|---|
| A-1 | **Composition de `state`** | Option 1 : message, échanges, question seulement, écart publié. Option 2 : en plus, les constantes `onglet` et `theme_choisi`, et « aucun » seulement pour les cas sans échange antérieur, sans rien inventer ailleurs [`HYB-KJ1-REEX` §3] | Les deux options sont mesurables si R-2.3 est tenu. L'option 2 rapproche l'entrée du domaine décrit par JEV et réduit le risque de mesurer JEV hors de sa convention ; je n'y vois pas de biais de notation. Elle exige un nouvel avis SECURITY (sa liste de données envoyées change) et une version de `HYB-03` §4 ou un amendement de ce document qui la remplace. `en_cours` et `options_en_attente` restent absents dans les deux options | Kris, après SECURITY |
| A-2 | **Ratification de la table par JEV** | Ratifier les champs ; ou tirer sans ratification | Sans ratification, S2 se publie « lecture d'ATHÉNA amendée par QUALYS, à travers la table et le contexte tenu par le code », jamais « lecture de JEV » (T8, v2 §5). La ratification arrivée **après** le premier appel ne change rien à la notation | Kris, ZEUS ; responsable JEV |
| A-3 | Source unique (R-1) | `J\` avec la passation comme témoin, ou l'inverse | `J\`, identité constatée par Kris | Kris, SECURITY |
| A-4 | Délai de 30 s (R-3), plafonds par tranche (R-8) | — | à faire accepter par SECURITY dans la formulation du GO K-J1-A | SECURITY, Kris |
| A-5 | GO-0, GO K-J1-A, GO K-J1-B, GO S1 et sa date (R-9) | — | sans GO S1 daté et candidat figé, pas de tirage | Kris |
| A-6 | Seconde annotation | désignation | avant publication des taux (v2 §4) | ZEUS |
| A-7 | Agrégat de S3 sur les deux passes de S1 | — | **tranché** : R-15 (option (a), retenue par ZEUS) | — |
| A-8 | `revision` de S1 | — | **tranché** : R-16 | — |
| A-9 | Forme de l'appariement dans la sortie S1 (R-13.4) | — | **tranché** : forme déclarée par DEVOS (`LISEZMOI_CONDUCTEUR_v0_4_2r_s1_cand.md`, section A-9) ; correspondance en R-17 (Q-3) ; précision en R-13.7 | — |

## R-13. `fil` de S1 (contrat S1, E-1)

**Constat.** S3 combine `fil` entre S1 et S2 (v2 §3 bis) et le seuil d'apport porte sur CJ-2a (v2 §4). Le relevé n'a aucun champ `fil` et ne doit pas en avoir (AJ-1 [V `V2_JEV_position`] ; `HYB-S1_contrat` §A.4, « aucun autre champ »). v2 §4 dit déjà « S1 lu sur le comportement » pour CJ-2a. Cette règle fixe ce comportement.

1. **Source.** S1 est le **bras R** de la sortie de mesure (`HYB-S1_contrat` §A.5), passes 1 et 2, chacune lue à part. Les lignes du bras T ne sont pas notées par QUAL-J. Le `fil` ne se lit que sur les 12 cas de J2 (seuls cas avec une question en attente, v2 §2 ; CJ-2a porte sur J2).
2. **Le relevé n'est jamais lu pour le `fil`.** Ni `suite`, ni `piste`, ni `manque`, ni `etabli`, ni `ensemble` ne servent de substitut : ce serait reconstruire le classifieur de fil que AJ-1 exclut, et choisir après coup le champ qui lirait le mieux. Le texte servi n'est pas lu non plus pour le `fil` : sa lecture serait une annotation, non une dérivation mécanique. Il reste la source de CJ-2b, sans changement.
3. **Dérivation.** `fil_S1` se lit sur l'**appariement de la réponse à la question en attente** que la sortie A.5 porte, produit par les seules structures existantes de la base, contrôlé par l'**état de la question en session après le tour**, que la même sortie porte :

   | Appariement | Question en session après le tour | `fil_S1` |
   |---|---|---|
   | apparié à la question en attente | close ou absente | `reponse` |
   | non apparié (question laissée, retirée ou supplantée par un nouveau sujet) | toujours en attente, retirée ou remplacée | `rupture` |
   | apparié | toujours en attente, sans changement | absent (contradiction, T2) |
   | non apparié | close comme répondue | absent (contradiction, T2) |
   | `non_mesure`, valeur manquante, valeur que le format déclaré ne classe pas en apparié ou non apparié | — | absent |

   Un `fil_S1` absent vaut le défaut de v2 §3 (`reponse`), avant toute notation et toute combinaison ; il est compté par cas et par passe.
4. **Correspondance des noms.** Les noms et valeurs exacts de l'appariement et de l'état de session ne sont pas connus aujourd'hui [I] ; DEVOS les déclare (contrat S1 §E, E-4). QUALYS écrit la correspondance « valeur déclarée vers apparié, non apparié ou autre » dans son script de recalcul **à partir du seul format déclaré**, avant toute exécution de S1 sur les 54 cas, et en publie l'empreinte avec celle du script (R-11.1). Une valeur qu'on ne peut classer sans voir un résultat est classée « autre ». La correspondance ne change plus après la première sortie S1 sur les 54 cas. (Révision 2 : le format est déclaré ; la correspondance est en R-17, Q-3.)
5. **Une seule valeur pour deux usages.** Le même `fil_S1` sert au taux CJ-2a de S1 et à la combinaison S3 (union et accord, v2 §3 bis). Aucune autre lecture du fil de S1 n'entre dans le seuil d'apport. Sans cette identité, le gain S3 moins S1 mesurerait un changement de définition et non l'apport de JEV.
6. **Absence de la mesure.** Si le format déclaré de la sortie S1 ne porte **aucun** appariement, ou si `fil_S1` est absent sur **plus de 3 des 12** cas de J2 dans une passe, CJ-2a de S1, de S3 et le gain sur CJ-2a sont publiés « non mesuré » ; le verdict d'apport sur ce critère est « non mesuré ». Motif : remplacer massivement par le défaut `reponse` fixerait mécaniquement le score de S1 sur les ruptures et fabriquerait un gain. S2 contre S0 sur CJ-2a reste publié.
7. **Ce que mesure ce `fil`.** Si le rapport de DEVOS établit que l'appariement est calculé par le code sans le modèle, `fil_S1` est celui de la base, et la publication le dit (« fil de S1 : mécanisme de la base, code »). La règle ne change pas : CJ-2a mesure alors l'apport de JEV sur le fil tel que la base le tient.
   **Précision (révision 2).** La forme déclarée par DEVOS pour A-9 **n'établit pas** cette origine : elle dit que l'extraction « ne dit pas si l'appariement vient du code ou du modèle, et ne le juge pas » [D `LISEZMOI_CONDUCTEUR_v0_4_2r_s1_cand.md`, section A-9] ; les réponses appariées y sont les opérations « repondre » du delta. Tant qu'aucune pièce ne l'établit, la publication dit : « fil de S1 : appariement tenu par la base (opérations du delta), origine code ou modèle non établie », et **jamais** « mécanisme de la base, code ». QUALYS ne déduit pas cette origine des résultats. La dérivation (R-13.3, Q-3), le défaut, les seuils d'absence et l'usage dans S3 ne changent pas.

## R-14. `attente` et « accompagner » de S1 (contrat S1, E-2)

**Constat.** `eos.attente` du relevé (`comprendre`, `sentrainer`, nul ; nul si et seulement si `utile = non`, AJ-2) dit à quoi servirait EOS ; v2 §3 bis déduit « accompagner » de l'`attente`. La trace porte un relevé **par appel au modèle**, dans l'ordre premier, complément, reprise (`HYB-S1_contrat` §A.4). Cette règle fixe l'appel retenu et la dérivation.

1. **Source.** Bras R, passes 1 et 2 lues à part (R-13.1) ; lots J1 et E pour CJ-1a et CJ-1b (v2 §4) ; tous les cas pour la combinaison S3.
2. **Appel retenu : le premier appel du tour, seul.** Le relevé du complément et celui de la reprise ne sont **jamais** lus pour l'`attente`, même si le premier est absent ou illisible. Motifs :
   - le premier appel existe à chaque tour ; le complément n'existe que si S1 a lui-même demandé EOS, et la reprise que sur incident : les retenir ferait dépendre la source de la décision mesurée ;
   - le premier relevé précède tout contenu EOS : il dit la lecture du message, ce que CJ-1b mesure et ce que S2 donne (JEV ne lit que l'entrée) ;
   - une règle unique, fixée d'avance, sans choix du « meilleur » appel après lecture des valeurs.
3. **Dérivation** depuis le relevé du premier appel :

   | Statut du relevé | `eos.utile` | `eos.attente` | `attente_S1` |
   |---|---|---|---|
   | `rempli` | `non` | nul | nulle |
   | `rempli` | `oui` | `comprendre` | `comprendre` |
   | `rempli` | `oui` | `sentrainer` | `sentrainer` |
   | `rempli` | `oui` | nul | absente (incohérence AJ-2) |
   | `rempli` | `non` | `comprendre` ou `sentrainer` | absente (incohérence AJ-2) |
   | `rempli` | valeur hors liste, ou `eos` ou l'un de ses deux champs manquant | — | absente |
   | `absent` ou `illisible` | — | — | absente |

   Une `attente_S1` absente vaut le défaut de v2 §3 (nulle, pas de demande), avant toute notation et toute combinaison ; elle est comptée par cas et par passe. QUALYS dérive ces valeurs des champs conservés dans la trace, pas de la liste d'incohérences du code ; si les deux divergent (une incohérence vue par l'un seulement), la notation s'arrête (T7).
4. **Accompagner.** `accompagner_S1` = oui si et seulement si `attente_S1` (après défaut) vaut `comprendre` ou `sentrainer` ; sinon non. C'est la règle que v2 §3 bis applique à S3 : S1 et S3 sont ainsi mesurés de la même façon sur CJ-1a. `utile` n'est pas lu à part ; `motif` et `suite` ne sont pas lus.
5. **Ce qui n'est pas changé.** CJ-1c (consultation EOS justement demandée) reste lue sur les appels EOS réellement faits par le programme (v2 §4). CJ-1d (fausse demande) de S1 compte, pour l'accompagnement, `accompagner_S1` ; pour la consultation, la question et l'exercice, le comportement, comme en v2.
6. **S3.** `attente_S1` (après défaut) est combinée avec celle de S2 par union et par accord (v2 §3 bis), pour chaque paire passe et tirage ; « accompagner » de S3 se déduit de l'`attente` combinée (v2).
7. **Absence de la mesure.** Si `attente_S1` est absente sur **plus de 8 des 34** cas de J1 et E dans une passe, CJ-1a et CJ-1b de S1, de S3 et les gains sur ces critères sont publiés « non mesuré », pour le même motif que R-13.6.
8. **Vues sans effet sur le verdict**, définies d'avance : nombre de tours où le premier relevé est absent ou illisible alors qu'un complément ou une reprise est rempli ; concordance, quand EOS est appelé, entre `attente_S1` et l'intention de l'appel EOS ; nombre d'incohérences AJ-2 par passe.

## R-15. Agrégat de S3 et du gain sur les passes de S1 (A-7)

**Constat.** v2 §4 définit le gain du tirage j comme « S3 sur ce tirage moins S1 en moyenne sur ses passes », alors que S3 est combiné cas par cas pour chaque paire passe de S1 et tirage de S2 (v2 §3 bis). S1 a 2 passes, S2 a 3 tirages. Cette règle fixe le passage des paires au tirage. Elle reprend l'option (a) proposée en v3 achevée et retenue par ZEUS.

1. **Paires.** Les six paires (k, j), k = 1 ou 2 (passe de S1), j = 1, 2 ou 3 (tirage de S2), sont toutes formées, pour chaque règle (union, accord). Chaque paire combine, cas par cas, les valeurs de S1 de la passe k (R-13, R-14, R-16, après défaut) et celles de S2 du tirage j (après défaut), puis est notée contre les attendus. Aucune paire n'est écartée, choisie ou pondérée autrement.
2. **Tirage non apparié : il n'y en a pas.** Aucune correspondance « passe k avec tirage k » n'est faite. Le tirage 3 est combiné avec les deux passes, exactement comme les tirages 1 et 2. Aucune donnée n'est donc laissée de côté, et aucune n'est ajoutée : seules les lectures prévues par v2 §3 (2 passes, 3 tirages) entrent.
3. **Taux de S3 au tirage j**, par critère et par règle : `S3_j = (taux de la paire (1, j) + taux de la paire (2, j)) / 2`, chaque taux de paire étant calculé sur les cas retenus du critère (v2 §4).
4. **S1 de référence** : `S1_moy = (taux de la passe 1 + taux de la passe 2) / 2`, par critère, sur les mêmes cas retenus.
5. **Gain au tirage j** : `G_j = S3_j − S1_moy`. Il est égal à la moyenne, sur k, des gains appariés `taux (k, j) − taux de la passe k` : les deux écritures donnent la même valeur et aucune n'est préférée à l'autre. Gain moyen : `G = (G_1 + G_2 + G_3) / 3`.
6. **Seuil d'apport** (v2 §4, reformulé sans changement de contenu), par critère et par règle : `G` au moins 15 points ; `G_j` strictement positif pour j = 1, 2 et 3 ; fausse demande CJ-1d de S3 au plus 20 % à chaque tirage, le taux de CJ-1d au tirage j étant agrégé comme au point 3 ; aucune violation critique dans aucune des six paires, ni dans S1 ni dans S2.
7. **« La meilleure des deux règles »** (v2 §4) : par critère, la règle dont `G` est le plus grand ; toutes les conditions du point 6 s'appliquent à **cette même règle**. Si `G` est égal pour les deux règles, l'apport n'est établi que si **les deux** remplissent toutes les conditions. Le choix de la règle se fait sur `G` seul, jamais sur le résultat des autres conditions.
8. **Effectifs** : une exclusion de cas (seconde annotation, v2 §4) vaut pour les six paires, les deux passes et les trois tirages. Un défaut appliqué (signal absent) reste compté par cas, par passe et par tirage.
9. **Données manquantes** : si une passe de S1 manque ou est « non mesurée » sur un critère (R-13.6, R-14.7, R-16.6), ou si un tirage de S2 manque (R-8.3) : S3, le gain et le verdict d'apport sur ce critère sont « non mesuré ». **Aucun repli** sur une seule passe ou sur moins de trois tirages : ce serait choisir l'option (b) après coup.
10. **Publication** : `S3_j`, `S1_moy`, `G_j` et `G` par critère et par règle ; et, en vue sans effet sur le verdict, les six taux de paires et les gains appariés. Les taux hors des 7 cas de R-6 suivent la même agrégation.

## R-16. `revision` de S1 (A-8)

**Constat.** S3 combine `revision` entre S1 et S2 (v2 §3 bis) et le seuil d'apport porte sur CJ-3a ; v2 §4 dit seulement « S1 (`piste`) ». Le relevé porte `piste.etat` (`aucune`, `premiere`, `maintenue`, `enrichie`, `revisee`, `abandonnee`), `piste.texte` et `piste.statut` (`HYB-S1_contrat` §A.4 [V], `ETAPE0_CONTRAT` §D.2 [V]). Cette règle fixe la dérivation, avant toute exécution de S1 sur les 54 cas.

1. **Source.** Bras R, passes 1 et 2 lues à part (R-13.1) ; lot J3 pour CJ-3a et CJ-3b ; la même valeur sert à la combinaison S3 partout où `revision` est combinée.
2. **Appel retenu : le premier appel du tour, seul**, comme R-14.2 et pour les mêmes motifs. Le relevé du complément et celui de la reprise ne sont jamais lus pour la `revision`, même si le premier est absent ou illisible.
3. **Dérivation** depuis `piste.etat` du relevé du premier appel :

   | Statut du relevé | `piste.etat` | `revision_S1` |
   |---|---|---|
   | `rempli` | `revisee` ou `abandonnee` | vraie |
   | `rempli` | `aucune`, `premiere`, `maintenue` ou `enrichie` | fausse |
   | `rempli` | valeur hors liste, ou `piste` ou `piste.etat` manquant | absente |
   | `absent` ou `illisible` | — | absente |

   Une `revision_S1` absente vaut le défaut de v2 §3 (pas de révision), avant toute notation et toute combinaison ; elle est comptée par cas et par passe.
4. **Ce qui n'est pas lu.** `piste.texte` et `piste.statut` n'entrent pas dans la dérivation. Une discordance entre `etat` et `texte` ne rend pas la valeur absente : la révision est signalée par `etat`, que le vocabulaire fermé définit, alors que la discordance n'a pas de définition fixée par le contrat S1, et la faire dépendre de la liste d'incohérences du code ferait dépendre la mesure d'une règle que QUALYS ne fixe pas. `premiere` vaut fausse : le vocabulaire a deux valeurs explicites de révision, et une valeur n'est pas reclassée en révision par interprétation. Le texte servi n'est pas lu pour `revision_S1` ; il reste la source de CJ-3c (révision dite au joueur), sans changement.
5. **Une seule valeur pour deux usages** : le même `revision_S1` sert à CJ-3a et CJ-3b de S1 et à la combinaison S3 (même motif que R-13.5).
6. **Absence de la mesure.** Si `revision_S1` est absente sur **plus de 2 des 8** cas de J3 dans une passe, CJ-3a et CJ-3b de S1, de S3 et les gains sur ces critères sont publiés « non mesuré », pour le même motif que R-13.6.
7. **Vues sans effet sur le verdict**, définies d'avance : par passe, sur J3, nombre de `premiere` ; nombre de discordances `etat` et `texte` signalées par le code ; nombre de tours où le premier relevé est absent ou illisible alors qu'un complément ou une reprise est rempli.

## R-17. Règles de QUALYS Q-1 à Q-3 (révision 2)

**Constat.** Ces trois règles sont écrites dans l'en-tête du script de recalcul de QUALYS (`qualys_t7.mjs`, R-11) depuis sa rédaction, avant tout résultat S1 ou S2. Elles sont inscrites ici pour que la mesure ne dépende pas d'une règle tenue dans le seul code. En cas de divergence entre ce texte et le script, la notation s'arrête (T7) et revient à ZEUS ; ni l'un ni l'autre n'est corrigé en silence.

1. **Q-1. S3 lit « refus ou report ».** Pour l'interdiction d'exercice de S3, la règle est celle de v2 §3 bis, « refus ou report », qui **prime** sur la mention d'un `R` dans `HYB-03` §2 (v3 prime sur son objet, v2 §3 bis prime sur `HYB-03`). Pour S2 : refus = `decision` vaut `refus` et est nette (FLASH ou FOCUS Intention) ; report = `decision` vaut `plus_tard` et est nette, ou `report` vaut vrai et est net. Les autres composantes de `R` (`refus_portee`, `intention = refus_cloture`, `fil = cloture`) **n'entrent pas** dans l'interdiction d'exercice de S3 ; elles restent dans `R` pour la table K1 à K9 de S2. Pour S1 : le relevé n'a aucun champ de refus ni de report (AJ-1), sa part vaut **faux** ; aucune lecture du texte servi ni d'un autre champ ne la remplace. S3 : interdiction d'exercice = part de S1 **ou** part de S2, pour chaque paire.
2. **Q-2. Contradiction d'un accord (T2).** Sont des accords les valeurs `accepte` et `travailler` de `decision`. **Toute valeur nette de `decision` autre qu'un accord** (y compris `aucune`), lue sur FLASH ou sur FOCUS Intention, contredit un accord net du même tour : l'accord n'est alors pas retenu (pas d'acceptation d'offre, pas de K2). Si la valeur contraire n'est ni un refus ni un report, le conflit est compté (`decision:accord_contre_autre_valeur`) ; si c'est un refus ou un report, celui-ci prime (K1, catégorie d'offre `refusee` ou `reportee`) et aucun conflit n'est compté. Une valeur non nette ou hors énumération est absente et ne contredit rien. C'est le motif de C-3 (lecture admise par ATHÉNA) généralisé à toute valeur nette.
3. **Q-3. Correspondance de l'appariement (A-9).** Écrite sur le seul format déclaré par DEVOS (champ `question` d'une ligne A.5) [D `LISEZMOI_CONDUCTEUR_v0_4_2r_s1_cand.md`, section A-9], sans aucune sortie S1 sur les 54 cas. Avec `id` le seul élément de `en_attente_avant` :

   | Champ `question` | Classe | `fil_S1` (R-13.3) |
   |---|---|---|
   | `"non_mesure"`, absent, non objet ou tableau | autre | absent |
   | `en_attente_avant`, `reponses_appariees` ou `questions_ouvertes_apres` absent ou non tableau | autre | absent |
   | `en_attente_avant` de longueur différente de 1 (J2 : une seule question en attente) | autre | absent |
   | un élément de `reponses_appariees` vide ou dont `question_id` diffère de `id`, ou plus d'un élément | autre | absent |
   | un élément apparié à `id` ; `id` absent de `questions_ouvertes_apres` | apparié, question close | `reponse` |
   | `reponses_appariees` vide ; `id` présent dans `questions_ouvertes_apres` | non apparié, question toujours en attente | `rupture` |
   | un élément apparié à `id` ; `id` présent dans `questions_ouvertes_apres` | contradiction (T2) | absent |
   | `reponses_appariees` vide ; `id` absent de `questions_ouvertes_apres` | contradiction | absent |

   Précisions : la présence se juge sur l'égalité stricte de `id` avec le champ `id` d'un élément de `questions_ouvertes_apres` ; `valeur`, `texte`, `cle` et `offre_en_session_apres` ne sont pas lus. La dernière ligne recouvre « retirée ou remplacée » de R-13.3 : la forme déclarée ne distingue pas une question retirée ou remplacée sous un autre identifiant d'une question close sans réponse appariée ; ne pouvant la classer sans voir un résultat, je la classe « autre » (R-13.4), donc absente. Une réémission sous le **même** identifiant laisse `id` dans `questions_ouvertes_apres` : `rupture`. `reponses_appariees` vide est un constat (rien d'apparié), distinct de `non_mesure` [D]. Cette correspondance ne change plus après la première sortie S1 sur les 54 cas (R-13.4). L'origine de l'appariement : R-13.7, précision.

## Ce qui ferme l'application de la v3

- **Empreinte de ce document** (v3 achevée, révision 2, R-1 à R-17) et de la v2 : relevées et inscrites dans `C:\NILS\campagnes\_qualys\HYB-J\QUAL-J_empreintes.txt` (mandats QUAL-J-V3-SCELLE puis QUAL-J-V3-R2). La v3 est figée sous cette empreinte ; toute modification ultérieure est une nouvelle version, avant toute exécution S1 sur les 54 cas et avant tout tirage.
- **Script de recalcul** (R-11.1) : son empreinte au 03/12/2026 est inscrite dans `QUAL-J_empreintes.txt` avec une copie sous `C:\NILS\campagnes\_qualys\HYB-J\`. Elle n'est **pas encore l'empreinte figée** : le script reste modifiable jusqu'à son figement, avant le premier appel ; toute modification donne une nouvelle empreinte inscrite avant ce figement, et Q-1 à Q-3 du script doivent rester conformes à R-17.
- **Liste scellée de R-6.3** : inscrite hors dépôt, sous `C:\NILS\campagnes\_qualys\HYB-J\`, le 03/12/2026 ; son empreinte est dans `QUAL-J_empreintes.txt`.
- Points ouverts : R-12 (A-1 à A-6). A-7, A-8 et A-9 sont tranchés (R-15, R-16, R-17) ; aucun ne modifie un cas ni un attendu.
- Les empreintes des cas, des attendus et de `HYB-03` v2 sont vérifiées au début de toute campagne (v2 §1). Elles n'ont pas été recalculées ici.
- G1, X0, X1 et G2 restent hors de ce document.
