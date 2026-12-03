# HYB-COMP : plus court chemin vers la comparaison d'ENGINE avec et sans JEV

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (D-313). **Statut** : proposé. Document seul : aucune exécution, aucun appel, aucun commit, aucun contrat gelé modifié.
- **Marques** : [V] lu sur pièce dans cette mission (aucun état distant ni code constaté) ; [D] déclaré par une pièce ; [E] estimé ; [I] inféré ou inconnu.
- **Cap** (Kris, D-313) [V] : préparer vite l'expérimentation hybride, sans perfectionner JEV ; les 80 réponses servent à l'intégration et à la non-régression ; se rapprocher d'une comparaison fonctionnelle ; GraphRAG poursuivi à part.

## 1. La plus petite comparaison fonctionnelle

**S1 contre S3, selon `QUAL-J` v2 et v3 révision 2, sans nouvelle version des règles** [V], si l'entrée JEV reste `liste_avis` (autre composition : voir §4, K-b).

| Bras | Contenu | Volume figé |
|---|---|---|
| Sans JEV : S1 | ENGINE avec relevé, bras R | 54 cas, 2 passes, 108 tours |
| Avec JEV : S3 | S1 combiné hors ligne avec S2, par union et par accord | six paires (R-15) |
| Lecture JEV : S2 | FLASH et un FOCUS par cas | 54 cas, 3 tirages, 324 requêtes |

| Montre | Ne montre pas |
|---|---|
| sur 54 cas synthétiques, si la décision combinée gagne au moins 15 points sur ENGINE seul (accompagner, `attente`, réponse ou rupture, révision), aux conditions de R-15 | un texte servi différent grâce à JEV : ENGINE ne consomme aucun signal (G2, hors périmètre) |
| stabilité, part non nette, erreurs, latence et coût de JEV (CJ-4) | l'effet sur le graphe (G1) ; la latence d'un tour intégré ; la production |
| conduite d'ENGINE seul sur le texte servi (CJ-1e, 2b, 3c) | la généralisation (banc ouvert, même compte Windows), la valeur pour un golfeur, FOCUS Conversation, une qualification AIG ou R4 |
| JEV lu à travers notre table et le contexte tenu par le code | « JEV brut », ni une lecture ratifiée par JEV |

Limites à publier [V] : effectifs de 12 (J2) et 8 (J3), seuls de grands écarts sont lisibles ; origine de l'appariement du `fil` de S1 non établie (R-13.7) ; un critère peut sortir « non mesuré » (R-13.6, R-14.7, R-16.6) ; copies JEV non identiques de façon prouvée tant que Kris ne les a pas épinglées.

**Rien de plus petit n'existe sous les règles figées** [V]. Exigent une nouvelle version avant tout tirage : moins de cas ou de lots, une passe de S1, moins de trois tirages, notation intermédiaire, arrêt pour futilité, S2 sans S1 daté (R-9.2, R-5.3, R-8.3, R-15.9). À 0 USD, aucune comparaison avec JEV n'est possible : les 80 réponses ne portent sur aucun des 54 messages.

## 2. Étapes, dans l'ordre

Dates [E], sous réserve d'un GO le 04/12 et sans refus d'outil. Effort en jours-agent [E].

| N° | Étape | Responsable | Dépend de | Effort | Coût | Fin visée |
|---|---|---|---|---|---|---|
| 1 | Finir l'étape 0 : notice, commit, décodage des 80 réponses ; contrôle ; qualification S1 et adaptateur, essai à blanc T7 (R-11) ; avis sur S1 (B-8 à B-10, J-5, différence de la liste des drapeaux) | DEVOS, SECURITY, QUALYS | D-313, lancé ; résultat [I] | 1,5 | 0 | 07/12 |
| 2 | GO unique (§4) et avis SECURITY de début de chantier | Kris, SECURITY | ce document | 0,25 | 0 | 07/12 |
| 3 | **Moyen d'appel de banc S1** : transmettre drapeaux, historique et session du cas (`entree_cas.js`), relever la sortie A.5 | DEVOS, QUALYS, SECURITY | 2 | 1,75 | 0 | 09/12 |
| 4 | **Lanceur de Kris** et son banc hors ligne ; requêtes préparées par QUALYS (DEVOS ne lit pas les cas) ; compteur, plafonds, tranches, 30 s sans relance | DEVOS, QUALYS, SECURITY | 2 ; composition (O-4) | 1,5 | 0 | 10/12 |
| 5 | **Copies épinglées (E-3)** : Kris copie hors dépôt et relève lui-même les empreintes (source et témoin) ; T6 sur ces copies | Kris, QUALYS, SECURITY | 2 | 0,25 et 30 min de Kris | 0 | 10/12 |
| 6 | **Anti-recopie (O-3)** : avis avant tout import | SECURITY | 1 | 0,25 (portage : 1,5 de plus) | 0 | 08/12 |
| 7 | Candidat S1 figé (commit, empreinte relevée par QUALYS), import en recette, un tour de constat | QUALYS, HÉPHAÏSTOS ; Kris pour la fenêtre | 1, 3, 6 ; emplacement libre | 0,5 | compris en 8 | 11/12 |
| 8 | S1 : 108 tours, sorties figées | QUALYS, HÉPHAÏSTOS | 7 | 0,5 | 1,3 USD, 2,9 au plus [E contrat] ; 3,6 si chaque tour coûte comme le tour B (0,033 [D]) | 14/12 |
| 9 | S2 : tranche A (constat fusionné, tirage 1), puis B | **Kris** | 4, 5 ; S1 figé et daté (R-9.2) ; solde TypeSafe | 1 h de Kris | 0,05 à 0,07 USD | 15/12 |
| 10 | Décodage, T7, S3, seconde annotation, notation, rapport, effacement | QUALYS, annotateur désigné, SECURITY | 8, 9 | 1,5 | 0 | 17/12, hors ligne ensuite si besoin |

S2 peut tourner en même temps que S1 dès que la campagne S1 est autorisée et datée et le candidat figé ; ses lectures restent cachées à DEVOS (R-9.3).

### Dépendances réelles

| Sujet | État | Conséquence |
|---|---|---|
| APP-4 | annulé sur `main` (D-266) [D] ; installation et fusion suspendues (D-246) [V] ; l'appelant constaté est APP-3, inactif, visant un autre conducteur [D] | le blocage des fenêtres a perdu sa cause, mais **aucun moyen établi n'allume `releve_v04`** : étape 3. Si APP-3 ne peut pas transmettre drapeaux et contexte [I], variante minimale, sans carnet ni mémoire |
| Base de S1 | candidat d'étape 2, dont la qualification propre n'est pas établie (S-5 « non qualifiée », `GR-06`) [V] | le verdict de l'étape 1 dit ce qu'il couvre, héritage compris ; 294/313 reste publié |
| Import en recette | emplacement stable partagé avec GraphRAG [I pour S1] ; admission du candidat par « Appels » non établie [I] | GraphRAG garde l'emplacement jusqu'au 10/12 ; S1 importé à partir du 11/12. Si EOS est inatteignable : QUALYS dit avant le tirage quels critères deviennent « non mesurés » |
| Anti-recopie (O-3) | absent de la base [V contrat] | recommandation : SECURITY l'admet absent pour ce banc seul (messages synthétiques, membre de banc, graphe non appelé, aucun lecteur extérieur). Un portage changerait le candidat, imposerait de requalifier, et un repli retire des éléments du `delta` d'où se lit le `fil` [I] |
| Composition de l'entrée (O-4) | ouverte ; les deux variantes sont écrites [D] ; la passation dit « deux derniers échanges » et `options_en_attente`, notre construction diffère (D-306) [D] | bloque l'étape 4 et le premier appel. `options_en_attente` reste non envoyée (R-2.3) ; QUALYS publie l'écart, dont le nombre d'échanges |
| Empreintes (E-3) | interdites aux agents (D-291) ; R-1.1 les confie à Kris [V] | résolu sans nouvelle règle si toute empreinte touchant un contenu JEV (copies, requêtes, réponses) est produite par Kris ou son lanceur ; SECURITY le confirme. Le lanceur se qualifie sur des fichiers fictifs |
| **Contradiction** | le geste K-3 de `SEC-JEV-CHANTIER` copie dans le dépôt ; `HYB-S1` B.1 fait refuser à l'adaptateur tout dossier du dépôt [V] | SECURITY réécrit K-3 vers un dossier hors dépôt avant l'étape 5 |
| Soldes | `ENV-BENCH` 15 USD, « non entamée » à D-152 [D], solde actuel [I] ; TypeSafe environ 1,5 USD au 26/11 [D], actuel [I] ; solde du fournisseur du modèle [I] | relevés avant les étapes 7 et 9 |

### Échéances

- **G1, 10/12** : non tenable [E]. G1 demande GraphRAG publié (P-3 et P-6 manquent [V]), S1 et S3. Je propose de le sortir de ce chantier ; l'échéance n'est pas prolongée par ce document.
- **S2, 17/12** (date de l'avis `SEC-JEV-CHANTIER`, GO non accordé) : possible mais sans marge réelle [E]. Points de retour à Kris : candidat non figé le 11/12, ou S2 non commencé le 15/12.

## 3. Retirer ou différer

| Sans fausser S1 contre S3 | Ce qui manquera, à publier |
|---|---|
| G1, G2, `kg_intention` | tout effet sur le graphe et le texte servi |
| bras T, X0, X1, CJ-5 | effet du relevé sur ENGINE réel, latence ajoutée, apport d'EOS. R-13.1 ne note que le bras R [V] |
| portage anti-recopie (si SECURITY l'admet) | rien sur la décision ; interdit de servir ce candidat hors banc |
| réintégration d'APP-4, carnet V2, mémoire | rien |
| ratification de la table par JEV, demandes M-1 à M-5, q1.7, FOCUS Conversation | S2 publié comme « lecture d'ATHÉNA amendée » (A-2, T8) |
| contrôle outillé de non-reprise (R-6.4, conditionnel), second corpus aveugle | taux publiés aussi hors des 7 cas |
| réglage de la table sur les risques des 80 réponses ; instruction du cas incohérent des invariants au-delà de ce que SECURITY indiquera | un constat ouvert, sur corpus consommé |

**Ne peut pas l'être** sous les règles figées : décodage des 80 et essai à blanc à zéro écart (R-11), script T7 figé, S1 figé et daté avant S2, 3 tirages, 2 passes, 54 cas, silence de notation, seconde annotation avant publication.

Ambiguïté à lever (ZEUS, QUALYS) : R-12 dit que chacun de ses points bloque le premier appel, A-6 compris, mais A-6 ne vise que la publication [V]. Désigner l'annotateur à l'étape 2 évite le sujet.

## 4. GO unique proposé et arbitrages

### Arbitrages indispensables (**ouverts**, Kris)

| Id | Question | Recommandation |
|---|---|---|
| K-a | GO unique ci-dessous, dates et enveloppes | accorder |
| K-b | composition de l'entrée JEV (O-4) | `convention_constantes` : coût faible, hors chemin critique, et un « apport non établi » sera moins imputable à une entrée appauvrie. Exige un nouvel avis SECURITY et, avant tirage, une nouvelle version : `HYB-S1` O-4 cite `HYB-03` et `QUAL-J_cas.md`, R-12 A-1 admet un amendement de la v3 [V, rédactions à concilier par ZEUS ; je propose la révision 3 de la v3, `HYB-03` intact sous son empreinte]. Si l'avis ou la révision manque au 10/12, retour à Kris ; `liste_avis` est le choix rapide, sans nouvelle version de `HYB-03` |
| K-c | moyen d'appel de S1 | variante minimale de banc, sans réintégrer APP-4 |
| K-d | G1 | hors de ce GO ; décision après le verdict S3 |
| K-e | source des contrats (A-3) et ratification (A-2) | `JEV_etape1_ff_v0` avec la passation comme témoin, empreintes relevées par Kris ; écart : arrêt. Tirer sans ratification, en le publiant |
| K-f | consigne du relevé (O-2) | confirmer le texte repris mot pour mot, au gel |

O-3 revient à SECURITY ; il ne remonte à Kris que si le portage est exigé. La seconde annotation revient à ZEUS.

### Texte à signer (à mettre en forme par SECURITY, sans élargissement)

> « J'accorde le GO de chantier HYB-COMP : comparaison d'ENGINE avec et sans JEV, en recette seulement, sur les 54 cas synthétiques de QUAL-J.
> **Périmètre** : développement local d'un moyen d'appel de banc et du lanceur JEV ; après qualification et avis SECURITY, import du candidat S1 figé dans l'emplacement de recette désigné, après les fenêtres GraphRAG, publication le temps de mes fenêtres seulement ; campagne S1 de 108 tours, au plus tard le 15/12/2026 ; lectures JEV par le lanceur que j'exécute avec ma clé dédiée, au plus tard le 17/12/2026 ; S3, notation et rapport hors ligne. Entrée JEV : [convention avec constantes / liste de l'avis].
> **Enveloppes** : S1, 130 tours au plus échecs et constats compris, 3,50 USD sur `ENV-BENCH`, arrêt à 3,00. JEV, 350 requêtes et 0,10 USD, arrêt à 0,08 ; tranche A, 115 requêtes, 0,04 USD, arrêt à 0,035 ; tranche B seulement si les constats techniques et la projection de R-7 le permettent, sans notation entre les deux.
> **Essais exigés** : bancs hors ligne du moyen d'appel et du lanceur (clé fictive, chaque arrêt), recalcul à blanc sans écart, drapeau éteint égal à la base, un tour de constat S1, constat JEV fusionné.
> **Retour arrière** : sauvegarde avant toute écriture ; restaurer d'abord l'appelant, puis le conducteur ; refermer et lister ; je révoque ma clé ; copies temporaires effacées ; aucune fusion sans qualification. Les envois à JEV sont irréversibles.
> **Arrêts** : tout refus d'outil, de fournisseur ou de garde ; ceux de `SEC-JEV-CHANTIER` et de QUAL-J ; empreinte, version ou modèle différent ; coût inconnu ou plafond atteint ; deux erreurs JEV consécutives ; sur S1, deux erreurs consécutives, membre non de banc, contenu EOS ou graphe non prévu, donnée réelle ou secret.
> Aucune production, aucune donnée réelle, aucun SQL, aucune mémoire, aucun G1 ni G2, aucun nouveau code ou compétence. »

Les plafonds S1 (130 tours, 3,50 et 3,00 USD) et la date du 15/12 sont des propositions [E] ; les chiffres JEV sont ceux de l'avis et de la v3 [V].

## 5. Option `releve_v04` désactivée : différence avec la base

| Cas | Comportement [D DEVOS, D-311 ; non vérifié ici] |
|---|---|
| clé absente | aucun écart au-delà de la version de la liste des drapeaux et de l'identité du candidat |
| `releve_v04:false` écrit | **accepté** par S1, **refusé** par la base (`v04:drapeau_inconnu`) ; le déclencheur rend alors l'appel reçu avec cette clé |
| clé écrite à faux, hors banc | [I] : à déclarer et tester par DEVOS |

**Au regard de A.3** [V] : « à drapeaux égaux » ne peut comparer que la clé absente, la base ignorant ce nom. La clause ne dit rien de la clé écrite à faux, et la liste des différences admises ne la nomme pas. Je la qualifie d'**ambiguïté contractuelle** née de l'ajout d'un nom à la liste fermée (A.2), non de défaut établi. S1-2 reste tenu pour la clé absente ; pour la clé écrite, l'égalité « des sorties » à l'octet ne l'est pas à cause de l'écho.

**Précision proposée à A.3** (version 1.1 ou décision tracée de ZEUS, non appliquée) : « Éteint s'entend clé absente. Écrite à faux, la clé est acceptée par la nouvelle version seule ; le seul écart avec la clé absente est sa présence dans l'appel rendu par le déclencheur ; requête au modèle, texte, session, delta et décisions sont identiques. Hors banc : comportement à écrire après la déclaration de DEVOS. » QUALYS vérifie ces égalités et le compte des écarts.

**Conséquences** : un appelant qui écrit la clé, même à faux, ne doit jamais viser la base ; au retour arrière, l'appelant est restauré avant le conducteur ; un éventuel bras témoin omet la clé. Sans effet sur le bras R, qui l'écrit à vrai.

## Écarts d'exécution (ATHÉNA)

- `DECISIONS.md` : outre les recherches ciblées, quatre lectures par plages de lignes avec Read (environ 1944-1965, 2084-2113, 2882-2981, 3050-3254), au-delà du « Grep ciblé » du mandat.
- Constat de tenue : les trois dernières lignes lues sous D-313 relèvent de SEC-GR-P4 et n'ont plus leur titre. Non corrigé.
- Aucun refus, aucun Glob, aucune recherche sur un dossier. `QUAL-J_cas.json`, attendus, G:, code et branches : non ouverts.
