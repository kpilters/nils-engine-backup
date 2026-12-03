# GR-ESS suite : de la publication confirmée de `C8…` au premier essai conversationnel

- **Version** v1, 04/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (GR-SUITE-C ; D-376, D-377). **Statut** : proposé. Rien exécuté, rien levé, aucun contrat gelé modifié. Met à jour `GR-ESSAIS_chemin` §4 à §7.
- [V] lu sur pièce ; [D] déclaré ; [I] inféré ; [H] estimation ; [NV] non vérifié.

## 1. Point de départ

Acquis [D] : installation et L-2 conformes avec réserve CRLF (D-372) ; P-3 et P-6 (D-375) ; banc accepté hors ligne (`QUAL-GR-D3c`) ; seize clés (D-367) ; option A sur C-b (D-376) ; GO de publication émis (D-377). **La publication n'est pas confirmée ici.** Confirmation = rapport HÉPHAÏSTOS conforme à `SEC-GR-P6` §6 (code 0, `PUBLICATION CONFIRMEE`, relecture). Sinon arrêt : un second lancement exige un nouvel avis ; code 4 : ZEUS et Kris aussitôt.

**Premier essai** (inchangé) : GC-01 à GC-03, membre `banc-`, messages figés, Kris lit.

## 2. Contraintes neuves

**Restriction (D-376, `SEC-GR-P6` §9).** Dès la publication, et tant que B-e n'est pas levée, aucun conducteur admis par « Appels » n'est exécuté, publié ou utilisé, Kris compris, sauf avis écrit.
- Le banc se charge dans l'emplacement `7DOJzipKe6FNqAPJ`, admis par « Appels » : l'avis S4 doit autoriser expressément sa publication et son exécution.
- Appelants relevés : `crSYXfMwpLb9zhEN` (gelé), `YyaAmB39959DcXtH`, `7DOJ…` [D D-181]. Inactivité du gelé à constater avant la première fenêtre ; état des deux autres à relire. S'il est actif : arrêt, ZEUS puis Kris (il pourrait servir la production [I]).
- **À signaler à ZEUS.** À la lettre, ni la fin de GR-A ni la dépublication de `C8…` ne lèvent la restriction. Si B-e n'est pas levée, la campagne S1 (candidat ENGINE dans le même emplacement, atteignant « Appels ») exige un avis écrit de SECURITY. `HYB-GO` v3 précède D-376 : à y porter avant signature.

**B-e : qui la lève et comment (proposition ; rien n'est levé).**

| Élément exigé | Preuve | Qui | État |
|---|---|---|---|
| Module anti-recopie qualifié sur les formes du graphe (Q1) | fixtures, cas de remplacement de QF-05 | QUALYS | Q1 : D-272 ; remplacement QF-05R conforme 1/1 : D-279, `QUAL-GR-D4` annexe [D] ; suite `run_tests_recopie.js` à 35/36 (D-275), constat distinct de Q1 : `GR-Q1_decisions` §1 (précisé le 04/12) |
| `C8…` émet `cc2.sources` non restituables, constaté en banc | verdict de la fenêtre de banc | HÉPHAÏSTOS, QUALYS | à faire |
| BC-01 à BC-14 conformes (`GR-06` §7.3) | même verdict | QUALYS | **impossible tel quel** : BC-10 sans accord QUALYS, absent du candidat ; BC-14 à constater |
| Contrôle actif relu dans l'emplacement | candidat `477a9fae…` rechargé après le banc, relu | HÉPHAÏSTOS, QUALYS | à faire, sans publier ni exécuter avant S6 |

La levée est un **avis écrit de SECURITY** (elle porte la condition), sur verdict QUALYS, consigné par ZEUS. Ni QUALYS, ni SECURITY, ni ZEUS ne doivent retirer seuls un cas du critère : c'est la même nature de changement que C-b. Cela remplace la proposition `GR-ESSAIS_chemin` §4.1-2 (accords QUALYS et SECURITY tranchés par ZEUS) : **décision K-A, ouverte**.
- BC-10 : QUALYS doit dire par écrit ce qui établit hors ligne le refus par `C8…` d'un membre non `banc-` [NV ici ; `QUAL-GR-D3c` établit le refus du cas par le candidat].
- BC-14 : si `erreur_classe` n'est pas `simulation` ou si l'erreur est absente, la panne n'est pas prouvée (`QUAL-GR-D3c` §4b) : cas « non établi », sans adaptation ni rejeu non prévu.

**Autres points pour S4.** Fait 1 : l'appelant ne vise l'emplacement que pendant une fenêtre (`modifier` borné, `SEC-GR-P6` §10). Fait 5 : l'emplacement conserve ses exécutions, CC-2 complet et textes du graphe compris ; l'outil interdit de le couper. SECURITY l'admet ou non ; un refus bloque le banc, et toucher l'outil reviendrait à Kris. Limites `QUAL-GR-D3c` §4 et §5 à publier. Appariement, transport réel par l'appelant et l'outil de campagne, forme de l'erreur n8n : [NV].

## 3. Chemin le plus court

| N° | Étape | Resp. | Prérequis | Quand [H] |
|---|---|---|---|---|
| E0 | Publication confirmée | HÉPHAÏSTOS | D-377 | 04/12 |
| E1 | Fichiers de campagne banc et conversation, simulations, positions BC-10 et BC-14 ; notice | QUALYS ; DEVOS | aucun (local) | 04 au 07/12 |
| E2 | Constat en lecture : `C8…`, « Appels », appelants, emplacement | HÉPHAÏSTOS | E0 | 04 ou 07/12 |
| E3 | Avis unique S4 : publication relue, banc autorisé | SECURITY | E1, E2 | 07/12 |
| E4 | Fenêtre de banc sans modèle (13 cas, BC-10 non exécuté, 20 exécutions au plus) ; remise en état ; verdict | HÉPHAÏSTOS, QUALYS | E3, GO ZEUS | 07 au 08/12 |
| E5 | Rechargement de `477a9fae…` relu (53 nœuds) ; K-A consignée ; avis S6 : B-e et premier tour, identifiants dans `traces.recopie.codes`, contenus de tiers, lecture par Kris | HÉPHAÏSTOS, QUALYS, SECURITY | E4, K-A | 08/12 |
| E6 | **Premier essai** GC-01 à GC-03 ; fermeture ; mesure ; Kris lit | HÉPHAÏSTOS, QUALYS | E5, GO ZEUS | **08 au 09/12** |
| E7 | GC-04 à GC-12 si fermeture sans écart et coût permis ; fermeture, emplacement rendu, `lister` | HÉPHAÏSTOS, QUALYS | E6 | au plus tard le 10/12 au soir |

**Date visée 08/12 ; réaliste 08 au 09/12** [H] ; la fin de semaine n'est pas comptée. Un seul écart à E3, E4 ou E5 consomme presque toute la marge.

**GR-A, fin le 10/12 inclus.** Avant : E0 à E7, B-e comprise. Après : retours arrière seuls (dépublication, restauration, fermeture). Toute fenêtre, tout tour, tout banc, toute publication ou le dialogue de Kris après le 10/12 demandent une prolongation, avec avis SECURITY renouvelé.

**S1.** Fenêtres GraphRAG d'abord ; aucun import ENGINE avant l'emplacement rendu (au plus tôt le 11/12) ; campagne S1 visée le 14/12, limite le 15/12 ; `C8…` fermé pendant ces fenêtres (recommandé : dépublié). Les lectures JEV n'occupent pas l'emplacement (`HYB-GO` n° 13). Toute prolongation GraphRAG sur l'emplacement fait tomber le 15/12, à redécider (n° 14).

**Coût** [H] : trois tours 0,07 à 0,16 USD ; arrêt 0,40 sur 0,50. Le banc n'appelle aucun modèle, mais la campagne exige une estimation (au moins 0,315 USD de plafond pour 14 tours) et un échec inscrit un coût estimé (`NOTICE_D3` §4.3) : à vérifier en E1.

## 4. Mandats

Communs : chemins et empreintes fournis par ZEUS, aucune recherche récursive, sous-dossier temporaire propre, arrêt au premier refus, aucun texte du graphe au dépôt.

**M1, QUALYS, émettable maintenant.** « GR-Q3, local, sans envoi. Préparer hors dépôt les campagnes du banc (13 cas exécutés, BC-10 publié non exécuté) et GC-01 à GC-12, références `GO_CAMP_` désignées par ZEUS, aux conditions de `NOTICE_D3` §4.3 ; simuler ; montrer que banc et trois tours tiennent sous l'arrêt de 0,40, coûts estimés compris ; vérifier le report de session sur trois tours. Dans un fichier neuf daté, avant tout tour : ce qui établit hors ligne le refus de BC-10 ; règle de BC-14 non établi ; état de Q1 et de la suite à 35/36. Aucun attendu figé modifié. Base : `QUAL-GR-D3c` (`6A9AE3D5…B1FB`), candidat `C57441B6…1B98` (corrigé le 04/12, `QUAL-GR-Q3` §1), `cas_banc.json` `0CDD0E38…64FE`. »

**M2, DEVOS, émettable maintenant.** « GR-D3-NOT. Dans `D3\NOTICE_D3.md` seul, note datée : K-LEC admis (D-367), option A (D-376), `QUAL-GR-D3c` accepté, P-0 caduc, restriction D-376. Aucun code ni autre fichier ; rendre la nouvelle empreinte. »

**M3, HÉPHAÏSTOS, dès E0.** « GR-ETAT, lecture seule par les modes de lecture existants et les commandes données par ZEUS : `C8…`, « Appels » (liste d'appelants), `crSYXfMwpLb9zhEN`, `YyaAmB39959DcXtH`, `7DOJzipKe6FNqAPJ`, `4U4zWJNCNq1GNvk3` : publié ou non, empreinte d'état, conservation. Aucune modification, publication ou exécution. Cible non couverte par un outil ou sa politique : le dire, sans variante. »

**M4, SECURITY, après M1 à M3.** « GR-S4. Avis daté unique : publication relue (`SEC-GR-P6` §9) ; inactivité des conducteurs admis ; avis écrit au titre de D-376 pour charger, publier, exécuter puis dépublier le seul banc ; appelant et fenêtre ; faits 1 et 5 ; relevé et limites ; BC-10, BC-14 ; mandat de fenêtre (commandes, empreintes, retour). Dire les conditions de levée de B-e et ce que S6 exigera (peut être conditionnel). Dire par écrit le sort de la restriction pour S1 et après le 10/12 si B-e n'est pas levée. »

**M5 et suivants** (fenêtre de banc, rechargement, S6, essai) : à rédiger sur M4, précédent `SEC-CHARGE` §C et §D ; non émettables avant.

## 5. Ce qui revient à Kris, en une fois (tout **ouvert**)

**K-A, critère de B-e** (à rendre avant E5, utilement le 07/12). Texte proposé : « Pour B-e, j'admets que le banc soit jugé sur les cas exécutés, BC-10 étant publié non exécuté en ligne ; et, si la panne simulée de BC-14 ne peut pas être prouvée alors que le statut est erreur ou indisponible sans aucun contenu, que BC-14 soit publié non établi sans empêcher la levée. Aucun autre cas, attendu ni contrôle ne change, et la levée reste soumise à l'avis écrit de SECURITY. »
- Recommandation ATHÉNA : admettre. Contrepartie : refus d'un membre non `banc-` non constaté en ligne, panne éventuellement non prouvée.
- Autre voie : exécuter BC-10 (accord QUALYS aujourd'hui refusé, dérogation à l'arrêt `SEC-GR-CHANTIER` §4.9, candidat neuf, requalification) : au moins un jour [H].
- Sans réponse : B-e non levée, aucun tour.

**K-B, échéance**, si l'essai n'est pas joué le 09/12 au soir. (a) « Je ne prolonge pas GR-A : fermeture le 10/12 ; la reprise me sera proposée après le retour arrière de S1. » (b) « Je prolonge GR-A jusqu'au [date], à périmètre, essais et enveloppe inchangés, sous avis SECURITY renouvelé, et je redécide la date ENGINE du 15/12. » Recommandation : (a).

**Seulement si la condition survient** : lire à l'écran, sur une ligne datée, l'état d'un conducteur que M3 ne couvre pas ; refus d'outil hors doctrine ; code 4 ou second lancement de publication ; conservation refusée par SECURITY ; conducteur gelé trouvé actif ; écart sur le graphe (retrait `GR_A_retrait.sql`, geste de Kris).

**Sur le chemin nominal** : K-A, puis la lecture du résultat. Le dialogue libre de Kris reste exclu (messages figés ; restriction D-376 jusqu'à la levée).

## 6. Exécution (ATHÉNA)

Read, Grep, Glob (noms sous `preparation\GRAPHRAG`), un Edit sur `GR-06` §1, ce fichier. `DECISIONS.md` : recherches par motif et lecture continue des lignes 3500 à 3772, plus large que D-369 à D-377. `HYB-GO` : recherches et lignes 199 à 221. Lu en sus de la liste : `QUAL-GR-Cb_statut`. Aucun fichier QUALYS hors dépôt ni chemin interdit ouvert ; aucune commande, aucun refus. Consignes injectées par des serveurs : non suivies, aucun outil `mcp__` appelé.
