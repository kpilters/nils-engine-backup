# INT-CONV : première conversation intégrée (Calendrier historique par la Passerelle, conducteur commun)

v1, 04/12/2026, ATHÉNA, mandat ZEUS (D-446, D-450). **Statut : proposé.** Complète `SRC-INT` et prévaut sur lui aux seuls points du §9. Rédaction seule : aucune exécution, aucun GO, aucun contrat gelé modifié, aucun code §8 neuf.
Marques : [V] lu au dépôt ou dans un export ce jour, non exécuté ; [D] déclaré par une pièce ; [H] hypothèse ; [I] inconnu.

## 0. Conclusion

1. La conversation est atteignable sans solution concurrente. Manquent : le candidat conducteur assemblé, l'entrée pilote, la cible Calendrier d'« Appels », le scellement de l'identité du conducteur, l'état dans `engine`.
2. **Nouveau, non vu par `SRC-INT`** : le nœud gelé « Sceller l'identité » appelle `_nils_fiche_active_compte` sur **FanZone Recette** et la liste des comptes pilotes est lue en **EOS Recette** [V `ENG-04\ECARTS…v1` I-01 à I-03]. Les sources de production seules ne suffisent donc pas à converser. Arbitrage I-ID (§2.2).
3. **Candidat** : constructible sans toucher à `V04_2R_RC\candidat\`, depuis l'export gelé et les sources (§3). Il faut une phrase du Product Owner ; le refus D-394 reste entier.
4. **Le report de S1 retire un des motifs du blocage G6, il ne le lève pas** : ordre neuf du Product Owner et avis neuf de SECURITY.
5. Repli d'état sans migration `03` : **acceptable pour la première conversation à un compte**, pas au-delà (§6).

## 1. Chaîne visée et état des composants

```
Product Owner (session n8n) -> entrée pilote -> conducteur RAC -> « Appels » -> Calendrier (copie) -> Passerelle -> consulter('calendrier')
                                  \-> engine.sessions / etat / journal / traces (EOS Production)
```

| Composant | Existe | Manque | Qui |
|---|---|---|---|
| Passerelle et migrations | paquet CORE [D] ; banc local en cours (INT-D1, D2) | corrections M1 à M5, application, mise en service (gestes A, B, C de `SRC-REV`) | CORE ; Product Owner |
| Enveloppe Calendrier | export déposé [V] ; adaptation en cours (INT-D5, non lue) | identité selon I-ID | DEVOS |
| Conducteur | raccordement fusionné, trois codes de nœuds, constantes éteintes [V] | workflow assemblé, profil allumé | DEVOS (INT-D6) |
| « Appels » | workflow en recette | cible Calendrier, `session_id` ; **définition absente du dépôt et des quatre exports** [V] | Product Owner (export) ; DEVOS (INT-D3) |
| Entrée pilote | `preparation\K2\appelant_demo\` (boucle multitour, fusion du delta, garde de coût ; sans identité) [V notice] | entrée interactive avec identité | DEVOS (INT-D7) |
| État des tours | tables `engine.*` écrites dans la migration `02`, non appliquée [V] | application ; mécanique de tour (`03`) | Product Owner ; CORE |
| Identité scellée, liste pilote | mode `compte_pilote` et liste `conducteur_comptes` [V `CC1_CC2` §3] | compte admis et fiche scellable (I-ID) | Product Owner |

Avant la mise en production, seuls les bancs hors ligne sont possibles : aucune répétition en ligne synthétique du Calendrier n'est établie.

## 2. Entrée pilote authentifiée

### 2.1 Forme

| Voie | Authentification | Publication | Avis |
|---|---|---|---|
| **E-1 : déclencheur de conversation n8n, accès public coupé, workflow jamais activé, utilisé depuis le panneau de conversation de l'éditeur** | session n8n du Product Owner | aucune pour l'entrée ; exécution en essai manuel de la chaîne [H : sous-workflows non publiés admis en essai manuel, à constater] | **retenue** |
| E-1b : déclencheur manuel, message saisi dans un nœud (forme de l'appelant de démonstration) | idem | idem | repli certain, moins jouable |
| E-2 : conversation hébergée avec authentification utilisateur n8n [H : option disponible sur son instance] | compte n8n | toute la chaîne publiée (D-129) | plus tard (mobile) |

Webhook à chemin secret, connaissance d'un uuid, `comptes_alpha` : ne sont pas une authentification [V `SRC-REV` A.2]. E-1 ne vaut que si le Product Owner confirme être seul à pouvoir ouvrir et modifier ces workflows sur l'instance, agents compris (B4, B5) [I].

Exigences (INT-D7) : identité en constante serveur, jamais tirée du message ni du modèle ; `identite.mode = compte_pilote`, `v04 = {v:2, drapeaux:{}}`, `chaine ['orchestrateur']`, sans `memoire_e1` ; `garde_budget` avec tarifs (tarif absent : refus) ; état et historique selon §6 ; aucune conservation d'exécution ; nom hors du préfixe des ateliers accessibles aux outils des agents. Les conditions exactes d'admission pilote (`jeton`, `data_autorisee`) sont [I] : à établir au banc avec valeurs inventées, `D1\extraction\03.js` restant exclu de mes lectures.

### 2.2 I-ID (ouvert : Product Owner, puis SECURITY) : quelle identité le conducteur scelle-t-il ?

| Option | Principe | Coût et risque |
|---|---|---|
| A. identité réelle en recette | le Product Owner inscrit son compte dans `conducteur_comptes` et rend sa fiche scellable en FanZone Recette | conforme à la lettre de CC-1 ; identifiants réels dans des bases que des agents lisent ; non couvert par la phrase P-7 |
| **B. alias pilote dédié (recommandé)** | le conducteur scelle un compte **synthétique réservé** ; la copie Calendrier, et elle seule, associe cet alias au compte réel, **constante serveur saisie à l'écran** ; en retour elle contrôle le membre rendu contre cette constante puis rend à « Appels » le membre attendu | aucun identifiant réel hors de la copie et de la Passerelle ; conforme à `SRC-REV` B4 (compte constant côté serveur) ; s'écarte de CC-1 §1 (revérification en base) : note de contrat avec I-2 ; qui présente l'alias à « Appels » obtient les données : alias jamais réutilisé par un banc, appelant unique |

Dans les deux cas la traduction du membre en retour est nécessaire : le conducteur en mode pilote dérive `membre_eos` du compte [V `PROFILS_TEST_RECETTE` R-4], la Passerelle impose le compte comme membre [V migration `01`]. Alias ou session différents : refus sans lecture. B demande qu'un compte synthétique avec fiche active, libre de tout banc, existe ou soit créé par le Product Owner [I].

## 3. Conducteur chargeable

Faits [V] : `V04_2R_RC\build\assembler_candidat.js` ne change, par rapport à `V04_2R`, que le nom et le code de « v0.4 Validation et restitution » ; ce nœud est de toute façon remplacé par RAC. `V04_2R` se construit depuis l'export gelé `CONDUCTEUR_28-11\GEL_C5_v0_1_1\export_conducteur_*.json` (commande dans son LISEZMOI). `V04_2R_RAC\build\assembler_noeuds.js` fournit les trois codes, anti-recopie comprise.

**Voie G (recommandée, INT-D6)** : un script **neuf** sous `V04_2R_RAC\build\` reprend la transformation de `V04_2R` à partir du seul export gelé et des sources, avec les trois codes RAC, et écrit un fichier neuf sous `V04_2R_RAC\`.
- Interdits : ouvrir, hacher, mesurer ou parser `V04_2R_RC\candidat\*` ; lancer l'assembleur `V04_2R_RC` ou, en place, celui de `V04_2R` ; produire une version intermédiaire portant le code de validation RC ; comparer à l'empreinte `477a9fae…` ou réutiliser ses codes E15.
- Mon appréciation : c'est la construction ordinaire d'un candidat neuf, pas le résultat de l'action refusée. Limite honnête : hors des trois nœuds remplacés, son contenu sera par construction celui du candidat RC, et trois refus ont touché des scripts neufs autour de définitions de workflows (D-393, D-394, D-413). **Je ne tranche pas seule** : phrase proposée au Product Owner : « J'autorise la construction du candidat de raccordement depuis l'export gelé et les sources du dépôt, sans ouvrir ni reproduire le fichier du candidat V04_2R_RC ; D-394 reste entier. » Elle ne lève aucun contrôle : au premier refus, arrêt, sans autre outil.
- L'export gelé porte l'identifiant du compte historique et un prénom [D `SEC-RAC-DP` §3] : le fichier produit reste local, non commité sans avis, et ce compte ne sert pas (`SEC-RAC-S2` §4).

**Si G est refusée ou non accordée** (voie H, geste du Product Owner, aucun agent ne lit rien) : il duplique à l'écran, dans un workflow neuf inactif, le conducteur chargé à l'emplacement [D D-427] et y colle les trois codes que DEVOS lui remet allumés. Limite : candidat non relisible en entier par QUALYS ni SECURITY, qui ne jugent que les trois codes ; l'emplacement n'est pas modifié.

**Profil proposé** (allumage non couvert par `SEC-RAC-S2`) : `pluriel_calendrier`, `relance_calendrier`, `boutons_calendrier`, `merite_repli`, `restitution_gabarit` actifs ; `merite_soi` éteint jusqu'au §8.2. Aucun comportement conversationnel n'est figé : ce profil se change par une nouvelle empreinte.

## 4. « Appels »

| Objet | Contenu |
|---|---|
| Moyen | même workflow, version suivante. Aucun outil n'écrit ses nœuds [V `RAC-A1` §9] : **saisie à l'écran par le Product Owner** d'un code fourni par DEVOS (plus court qu'un outil neuf, A-9) |
| Cible Calendrier | `WF` et `RECETTE_IDS` de « Préparer les appels » : identifiant de la copie adaptée, connu à son import, saisi à l'écran |
| CC-1 | `RAC-A1c` §2 : `session_id` = `identite.session_fanzone` ; `parametres = {message}` ; `contexte.historique_calendrier` réduit aux **questions** (réponses vidées : K3 et X-2 ; l'enveloppe lit les questions [D]) |
| Contrôle retour, appel indirect | `filtres.membre` et refus de mélange `fixture`/réel conservés ; modèle des filtres et `tarifs_indirects`, tarif absent : refus |
| Autres cibles | pour cette version, proposé : nulles pour `eos`, `memoire`, `debrief`, `data` (puis `data` au §8.1). Le graphe devient injoignable par ce candidat [H] ; une question de golf sera dite indisponible. **Ouvert (Product Owner, SECURITY)** |
| Appelants, réglages | ajout du seul nouveau conducteur ; conservation coupée pendant l'essai |
| Sauvegarde | **avant toute saisie** : le Product Owner télécharge « Appels » (sauvegarde et source de DEVOS, seul export manquant) ; état de référence `3827ed9e…beb` [D D-383, D-389] |
| Retour | restauration de la version antérieure (historique n8n, à défaut la sauvegarde), appelant retiré, relecture par `appels_lire` sous GO : égalité à `3827ed9e…`, tout écart nommé [I : effet d'une restauration sur l'empreinte] |

**Effet du report de S1** :
- `SEC-RAC-S1` G6 repose sur trois motifs (§2.3) : B-e exige « Appels » à `3827ed9e…` (L-7), la fenêtre du banc le relit, S1 en dépend. S1 reportée et fenêtre tenue (D-427) ; **L-7 et B-e restent** (qualification reportée, D-431). La seconde porte du §2.3 est ouverte : « nouvel ordre du Product Owner avec avis neuf ».
- `RAC-A1` §9 « aucune écriture avant la clôture de S1 » devient sans terme. Avenant proposé (contrat non gelé) : « S1 étant reportée (D-450), « Appels » peut être modifié avant tout GO de S1, sauvegarde faite, et revient à son empreinte antérieure avant tout GO de S1 ou toute reprise de B-e. » **Ouvert (Product Owner).**

## 5. D-376 : candidat concerné et avis écrit unique

Candidat : **le seul nouveau workflow conducteur du §3**, admis par la version d'« Appels » du §4 ; ni `crSYX…`, ni l'emplacement, ni un autre. D-376 reste inchangée : elle vise l'exécution, la publication et l'usage, Product Owner compris.

Un seul avis SECURITY, demandé quand les fichiers sont qualifiés, avant tout import à données réelles :

| N° | À couvrir |
|---|---|
| 1 | « sauf avis écrit » de D-376 pour ce candidat, son profil de constantes, sa voie de construction (G ou H) ; anti-recopie présent |
| 2 | G6 (version d'« Appels », cibles nulles, retour), G8 (admission), G9 (exécution et conversation) ; effet sur L-7 et B-e |
| 3 | entrée pilote : authentification réelle, B4, B5 ; I-ID, valeur commune `banc-conducteur` (`SEC-RAC-S1` §3), contrôle de la fiche par la Passerelle à la place de `_nils_fiche_active_compte` |
| 4 | exécutions (D-113, D-450) : proposé, **aucune conservation** (réussite, erreur, manuelle, progression) sur entrée, conducteur, « Appels », enveloppe, Passerelle ; accès des agents à l'instance et à ces workflows, connecteur coupé |
| 5 | K3 : ce qui part vers OpenAI (lecteur de filtres, rédaction, historique des réponses réelles dans les tours suivants) ; X-2 ; sens de « position » dans K3 (lieu ou rang), à confirmer par le Product Owner pour le Mérite |
| 6 | `restitution_autorisee: true` pour son propre calendrier (A-8) ; texte d'origine tierce servi mot pour mot (`SEC-RAC-S2` §2 point 1) ; C-09 acceptée pour son compte (D-450) ; **N-1** (douleur sans renvoi vers un professionnel), à trancher par le Product Owner avant tout joueur réel, lui compris |
| 7 | repli d'état du §6 et dépendances de recette (configuration, alias) |

Un changement de constante, de code ou de cible demande un avis neuf ; l'avis peut couvrir d'avance `data.analyse_carte` et le Mérite si leurs fichiers sont prêts, sans retenir le Calendrier.

## 6. État des tours, tarifs, comptes

**Repli sans migration `03`** (requiert la migration `02`, geste B sur EOS) : lire `engine.etat`, appeler, puis écrire seulement si `tour` est inchangé.
- Acceptable si : un compte, conversation par le panneau de E-1, un message à la fois ; zéro ligne mise à jour : delta non appliqué, dit au joueur, aucun rejeu ; identifiant de session ENGINE distinct de la session d'identité ; journal au nécessaire (K3), ni retour brut ni identité ; purge prévue avant J+30 (K4).
- Non couvert : double envoi (deux appels payés), jeton, bail, `client_msg_id`, validation du delta par la base (la fusion de référence de l'appelant de démonstration est un code de banc).
- **Non acceptable** : second compte, E-2, entrée publiée, mémoire. Note d'interprétation de CC-1/CC-2 §3 nécessaire. Fin du repli : `03` livrée. **Ouvert (I-3, Product Owner).**

| Dépendance à la recette | Qui lit | Première conversation |
|---|---|---|
| tarifs `supervision.ia_tarifs` (EOS Recette) | **l'appelant**, pas le conducteur [V `ENG-04` I-06] | l'entrée reprend le nœud existant ; acceptable comme configuration |
| `supervision.comptes_test`, `kg_reglage.conducteur_comptes` (EOS Recette) | conducteur, nœud gelé | maintenir ; alias seul (B) ; ne rien remplacer ni vider [V `EOS_RECETTE_PLAN`] |
| `_nils_fiche_active_compte` (FanZone Recette) | conducteur, nœud gelé | maintenir ; fiche de l'alias (B) |

Aucun retrait de recette avant un équivalent désigné. À demander à CORE, sans bloquer : le lieu cible de ces trois lectures.

## 7. Ordre

**Maintenant, sans CORE ni production** (agents, fichiers locaux) : INT-D5 (en cours) ; INT-D4 (état, `SRC-INT` §6, avec le repli du §6) ; INT-D6 (après la phrase du §3) ; INT-D7 ; INT-D8 ; INT-D9 ; QUALYS au fil de l'eau. INT-D3 dès l'export d'« Appels ».

| Ordre | Geste du Product Owner (réduits à quatre moments) | Débloque |
|---|---|---|
| 1 | **un message** : I-ID ; phrase du §3 ; ordre pour « Appels » et avenant du §4 ; cibles nulles ; N-1 ; repli du §6. Plus **un téléchargement : « Appels »** | INT-D3, D6, D7, D5 final |
| 2 | gestes A et B de `SRC-REV` (production, après M1 à M5 de CORE) ; compte et fiche d'alias en recette si absents | Passerelle, `engine` |
| 3 | après l'avis unique : une séance n8n (geste C) : import des copies et de l'entrée, identifiants, constante, `callerIds`, aucune conservation, « Appels » ; refus attendus, puis **lancement manuel du Calendrier seul**, puis la conversation | première conversation |
| 4 | retour d'« Appels » à la fin de la fenêtre qu'il fixe | L-7, S1 |

Aucun nouveau téléchargement des quatre exports déposés. Décision distincte avant le 10/12 : dépublication de `C8…` (D-431).

### Mandats DEVOS (local, sans réseau, modèle ni donnée réelle ; QUALYS qualifie ; arrêt au premier refus ; aucun fichier de `V04_2R\`, `V04_2R_RC\`, du paquet CORE ou des exports modifié)

| Mandat | Faire | Critères vérifiables | Prérequis |
|---|---|---|---|
| INT-D3 | patch d'« Appels » (§4) et fiche de saisie avec retour | CC-1 du §4 par `cc1_calendrier.js` ; session conversationnelle sentinelle et réponses d'historique absentes ; cibles listées, autres nœuds inchangés ; aucun identifiant réel dans les livrables | export d'« Appels », pinData/staticData vides et sans secret, contrôlés avant lecture |
| INT-D6 | voie G : assembleur neuf et candidat avec le profil du §3 | 45 nœuds gelés identiques à l'export gelé ; trois nœuds = codes RAC au profil ; autres nœuds v0.4 = sources `V04_2R` ; inactif, appelants vides, aucune conservation ; constantes éteintes : codes = `candidat\noeuds` ; aucun accès à `V04_2R_RC\candidat\` | phrase du §3 |
| INT-D7 | fichier d'entrée E-1 (et variante E-1b) dérivé de l'appelant de démonstration, dans un dossier neuf | identité venant de la seule constante ; message portant un uuid ou « je suis X » : identité inchangée ; tarif absent : aucun appel ; conflit de tour : delta non appliqué ; aucun webhook, `active:false`, conservation coupée | I-ID ; adaptateur INT-D4 |

## 8. Compétences suivantes

Contrôle avant lecture des deux exports [V recherche par motifs] : `pinData` vide, `staticData` absent, aucun motif de secret, d'URL ni de courriel (recherche non exhaustive). **Constats sur les originaux** : disponibles au connecteur, conservation des réussites activée, appelants « même propriétaire » ; l'export Mérite porte un identifiant de connexion non marqué recette, et un nœud de gabarit contient des noms en commentaire (non reproduits). Ne pas les exécuter tels quels ; avis à demander avant tout commit d'une copie.

### 8.1 INT-D8 : `data.analyse_carte`

- **Faire** (copie) : supprimer les deux nœuds Postgres ; Passerelle `{base:'fanzone', compte, fonction:'analyse_carte', args:{date?}}` ; compte selon I-ID ; les quatre autres `data.*` : `indisponible`, motif `capacite_non_raccordee` ; normalisation M2 inchangée à l'octet.
- **Adaptations indispensables** : `resultat.statut` `aucune_fiche_liee` ou `fonction_non_ouverte` intercepté **avant** la normalisation, qui le rendrait `vide` « aucune carte » [V] ; `trace` sans identifiant de joueur ni texte d'erreur SQL (les deux y figurent [V]) ; `sources[].restitution_autorisee` booléen explicite (absent [V]) ; `lecture_seule: true` ; connecteur coupé, aucune conservation, appelant « Appels » seul.
- **Critères** : identité absente ou autre : refus sans appel ; date invalide : refus ; chaque retour du tableau `SRC-INT` §1.2 ; sentinelles (identifiant, message SQL) absentes ; `chiffres_citables` identiques à ceux de l'original sur retour inventé.
- **[I], au premier appel réel** : l'original appelle la fonction avec le rôle `service_role`, la Passerelle avec `authenticated` [V] : acceptation à constater (CORE). La base choisit la fiche du compte ; aucun identifiant de joueur n'est rendu à contrôler.

### 8.2 INT-D9 : Mérite « soi seul » (après D8)

- **Faire** (copie) : supprimer les deux nœuds Postgres ; entrée admise exactement `{sujet:'soi', nature:'situation'}` (`RAC-A1c` §4) ; Passerelle `merite` (mode A) avec fiche **constante** `{intention:'MY_RANKING', sujet:{type:'moi'}}` [H : effet en base] et question fixe ; gabarit « Format merite » inchangé.
- **Adaptations indispensables** : avant le gabarit, retirer le nom du sujet pour obtenir la forme « Tu » ; refuser (`indisponible`) toute sortie portant un tableau de joueurs ou un nom ; retirer choix, suggestions, `actions` de récupération de fiches, `journal_id`, `suivi`, `lignes`, `sujet`, `options` ; écritures déclarées 0 (annulées par la Passerelle), `lecture_seule: true` ; erreurs sans texte SQL ; `restitution_autorisee` explicite ; `engine.journal` écrit par l'entrée, jamais par la copie.
- **Critères** : champ ajouté, autre sujet, nom en paramètre : refus sans appel ; statuts `ok`, `nc`, `a_preciser` (rendu `partiel`, sans bouton), `vide`, refus ; sentinelle de tiers et de nom absente de toute sortie ; 0 écriture.
- **Allumage** : `merite_soi` exige `restitution_gabarit` ; couvert par l'avis du §5 (copie de `nils_merite` bloquée par `SEC-RAC-S1` G11 pour la recette ; la voie Passerelle est un objet distinct à juger).

## 9. Contradictions et arbitrages (tous ouverts), à porter par ZEUS

| N° | Point | Proposition | Qui |
|---|---|---|---|
| I-ID | identité scellée en recette contre sources de production (absent de `SRC-INT` ; touche INT-D5 en cours) | option B | Product Owner, SECURITY, CORE |
| K-1 | `SRC-INT` §3 : tarifs « lus par le conducteur » ; `ENG-04` : lus par l'appelant | retenir `ENG-04` | ZEUS |
| K-2 | `RAC-A1` §9 contre I-1 | avenant du §4 | Product Owner |
| K-3 | `SRC-INT` §2.2 suppose levé par I-1 l'obstacle d'« Appels » | G6 reste (§4) | ZEUS, SECURITY |
| G/H | construction du candidat | phrase du §3 | Product Owner |
| I-2, I-3, I-5, A-8, N-1 | déjà ouverts | §2.2, §6, §5 | selon `SRC-INT` §8 |

## 10. Limites

Rien n'est exécuté. Non lus : `engine\passerelle\` et la copie Calendrier en cours, la définition d'« Appels », « Lire l'appel » et le SQL des nœuds gelés d'identité (connus par `ENG-04`), l'état n8n et des bases. Les comportements de n8n marqués [H] décident de E-1 : si l'essai manuel n'exécute pas la chaîne non publiée, la publication entre dans le geste C et dans l'avis. Aucune date promise.
