# SEC-APP4 : avis SECURITY (E0-S2, GO 3 ; D-154, D-173, D-195, D-197, D-200)

03/12/2026. Arbre `C:\NILS\nils-engine\.worktrees\app4`, branche `eng/v2-app4`, C3 non commité. [V] vérifié sur pièce ; [D] déclaré ; [I] inféré ; [NV] non vérifié. Avis de gouvernance, pas un blocage ni une protection système.

## Avis

| Objet | Avis |
|---|---|
| Commit des 11 fichiers | **AUTORISÉ**, d'eux seuls |
| Constantes V2 au regard de D-200 | **conforme**, avec les limites du §2 |
| Fusion d'APP-4 | **AUTORISÉE sous conditions F-1 à F-6** |
| Installation du carnet V2 par Kris, lecture seule | **admissible sous conditions I-1 à I-6** ; cet avis ne vaut pas GO d'exécution |

## 1. Les 11 fichiers (sous `preparation\`)

`git status` : 11 modifiés, aucun autre ; `diff --check` sans sortie [V]. Cet avis est un fichier neuf, hors des 11. Empreintes recalculées : les 10 premières égalent le §8 du rapport DEVOS [V].

| Fichier | J (ligne) | SHA-256 |
|---|---|---|
| `K2\campagnes\noeuds\preparer.js` | J (44-46) | `6ea22cbba69c04684689c728a24f0c760f1001714894c345dae254df3ef3d332` |
| `K2\campagnes\codes_noeuds_campagne.json` | J (4) | `9927c248503e76f19985f79cee636fb6fc08f37b9afb554ffafe6e473cd34234` |
| `K2\campagnes\workflow_appelant_campagne.json` | J (131) | `4708e2f313b5a3df5fac8fa91a2cbae8331a5750fa5830177caa659315e1631b` |
| `CONVERGENCE_V2\carnet_v2\V2_CARNET_01_application_PROPOSITION_ESSAI_ANNULE.sql` | J (17-18) | `62332d98a3a579953edaee3ff2afa4565082c6b5d127d5f13b8b96a6ee7e136a` |
| `CONVERGENCE_V2\carnet_v2\V2_CARNET_01_application_EXECUTION_v_test_false.sql` | J (17-18) | `953d047b97194a27deefe82445e853ec7bd66e860d9e2ad1b111d94453d38fa0` |
| `K2\campagnes\noeuds\garde.js` | | `4048274c65b89ae7090b4ca708eb7d62802f6b377d415f7e723aa38258d58d34` |
| `K2\campagnes\EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` | | `e9764253eb9b2e54d699314cd223faa9c16e3748a21dfd1569c308d8f85ad0ca` |
| `K2\campagnes\NOTE_APPELANT_CAMPAGNE.md` | | `41f44019281beaf4a2278a16c01fbb6a7c764a93860a341b7b54a10e583800c5` |
| `K2\campagnes\tests_hors_ligne_app4.js` | | `cf579a8ee8f871f666ea0af530d2e36e19130c160c7906a72064ca36f6c680d3` |
| `CONVERGENCE_V2\carnet_v2\tests_hors_ligne_carnet_v2.js` | | `d8d0f7367bf12223ef800a695dd80b1b0c091127d9add80cbac82f030c9c36b5` |
| `CONVERGENCE_V2\E0-D1-D3_rapport.md` | | `5c92e1b5f6123da931005dfaef1b032ee97f62769c0d2401430d885d58d60ad0` |

**Secrets**
- [V] Motifs de clé privée, JWT, clés d'API usuelles, SCRAM, chaîne de connexion à mot de passe, porteur, affectation littérale : aucun des 11 ne correspond.
- [V] UUID : `preparer.js` 3 lignes (44-46) ; chaque application 5 lignes (2 constantes, 3 fiches) ; rapport et test carnet : aucun ; test APP-4 : 2 lignes, valeurs manifestement factices. Aucune chaîne isolée de 32 hexadécimaux dans `campagnes` ni `carnet_v2`.
- [V] Les deux JSON construits ne changent que de 2 lignes chacun (non affichées). Égalité avec les sources et empreintes par nœud : [D tests DEVOS].
- [NV] Absence des constantes dans le reste du dépôt (non cherchée : la recherche porterait la valeur) ; transcriptions ; anciennes constantes supprimées (preuve structurelle seulement).

**Périmètre** [V] : appelant, carnet V2, rapport ; ni `engine`, ni `outils`, ni configuration. Retraits et fumée inchangés (empreintes égales à SEC-CARNET).

**Conditions du commit** : fichiers nommés un à un, un programme par commande ; empreinte différente : retour en contrôle ; aucune valeur dans le message ; diffs des cinq J non affichés. La procédure DEVOS place aussi QUALYS avant le commit ; aucun verdict QUALYS sur C3 trouvé par nom dans `CONVERGENCE_V2` (arbre et copie principale).

## 2. Constantes V2 et phrase de Kris

**Respectée** :
- [V] deux constantes seulement (`ja1`, `ja2`), dans les deux applications et la table fermée ; les deux JSON J sont l'appelant construit (« mêmes conditions que M2_01 », SEC-D173 §B.3) ;
- [V] au moins 16 zéros sur 32 dans les trois sources (comptage sans affichage) ; égalité table et scripts, distinction entre elles, des fiches et de M2_01 : [D tests DEVOS, texte du test lu] ;
- [V] données `SYNTH-V2-A/B`, textes fictifs.

**« Aucun accès à un compte réel ou à la production »**

| Élément | Nature |
|---|---|
| Gardes des scripts (marqueur recette, identité EOS Recette, rôle `postgres`) avant écriture | code SQL [V] ; n'agit que sur le script non modifié ; PostgreSQL jamais exécuté ; absence du marqueur en production [NV] |
| Écritures limitées à des membres et sessions synthétiques ; ni compte, ni droit, ni rôle créé | texte du script [V] |
| Appelant : une session nommée par profil ; session, tour et jeton de la table remplacent la requête ; champs fermés ; chaîne `banc` | code des nœuds [V] ; maintenu par E19 pour la voie script seulement, une saisie dans l'écran n8n y échappe jusqu'au contrôle suivant [I] |
| `CAMP-CONV-*` et `ENV-BENCH` | code [V] ; `ENV-BENCH` est une enveloppe de budget, **pas** une preuve d'environnement |
| Credential du conducteur pointant sur la recette ; fonction réservée au rôle d'appel ; aucune ligne V2 en production | [D] ou [NV] |
| Geste dans le bon projet, jamais de réemploi des constantes, synthétique seulement (l'appelant accepte un message libre) | **règle de mandat** |

Conclusion : par construction, ces valeurs ne désignent que des lignes synthétiques. Aucune garantie technique absolue sur la base ni sur l'instance n'est établie ici.

**Témoin `s-e1-v2-b-f1`** : jeton généré, sans profil : **acceptable et préférable** [V script l. 19, 58, 69 ; table]. D-200 autorise des constantes, ne les impose pas ; aucun appelant ne peut lire B. M-6 se juge sur la lecture de A (aucun contenu de B), avec B présent (fumée). Lire B demanderait nouvelle version et avis.

**Risque résiduel** : constantes lisibles au dépôt, dans les exécutions de banc et passées par les transcriptions ; elles restent dans la table après retrait ; droits `anon` sur `nils_orch_etat` toujours ouverts (E0-S1). Admis pour le synthétique en lecture.

## 3. Fusion d'APP-4 (E0-S2)

B-1 à B-6 : **conformes** à la lecture de `garde.js`, `preparer.js` (hors l. 44-46) et `mesurer.js` [V]. B-7 : tests présents, résultats [D DEVOS, non rejoués] ; empreintes sur `main` : à constater. B-8 : part appelant conforme ; B-8 (conducteur), B-9, B-10 restent à E0-D2, et `conv_releve` ne s'emploie pas avant.

**Conditions bloquantes**
- **F-1** : commit du §1.
- **F-2** : verdict QUALYS favorable sur le commit de C3 (E0-Q3).
- **F-3** : tours anti-recopie en cours terminés, fenêtres fermées.
- **F-4** : `main` a 4 commits hors branche, sans fichier commun avec elle [V] ; il modifie les tests et codes E15 de `n8n_acces` : rejouer les cinq suites sur le résultat de fusion. Conflit ou échec : retour.
- **F-5** : sur `main`, constater les empreintes du §1 (appelant, fichier d'empreintes, scripts) et les jetons aux seuls emplacements admis ; SECURITY ou QUALYS le consigne (B-7).
- **F-6** : fusion sans affichage de diff (la branche apporte 16 fichiers [V], plus ce que C3 modifie parmi eux).

**Conséquences**
- Le script refuse ensuite `modifier` et `publier` d'un appelant au code APP-3 (E19) [D test ; V référence lue sur `main`]. `depublier` ne passe pas par ce contrôle [V `n8n_acces_commun.ps1` l. 1490-1493] : fermer reste possible.
- APP-4 doit être installé avant toute nouvelle fenêtre ; écriture n8n sous GO distinct. La fusion ne modifie rien sur l'instance [I].
- Retour arrière : annuler la fusion rétablit la référence APP-3 (décision de ZEUS) ; si APP-4 est déjà installé, réinstaller APP-3 ensuite.

## 4. Installation du carnet V2 (Kris seul, EOS Recette)

- **I-1** : après F-1 à F-5 ; empreinte du fichier réellement copié égale au §1 (écart, fins de ligne comprises : arrêt).
- **I-2** : éditeur SQL d'EOS Recette, `postgres`, sur GO. Essai annulé d'abord (`TEST_ANNULE`), puis exécution une fois. Autre erreur : arrêt, aucun détail recopié sans relecture (jeton possible).
- **I-3** : fumée entièrement conforme ; sinon aucune fenêtre.
- **I-4** : APP-4 installé et relu par la voie script ; aucune saisie de jeton ou de session dans n8n ; fenêtre à échéance, fermée et relue.
- **I-5** : lecture seule : **ni nuit Mnémo, ni capture, ni écriture** sur `SYNTH-V2*`. Contenu non reconnaissable comme synthétique ou M-6, M-8, M-10 non conformes : arrêt.
- **I-6** : bail de 14 jours ; retrait fenêtre fermée (essai annulé puis exécution) ; arrêt du retrait : retour à SECURITY.

**Ce qui manque (réserve 1 de SEC-CARNET, toujours ouverte)** [V] : l'application (l. 25-31) ne teste pas l'existence de lignes `SYNTH-V2*` dans `carnet_a_confirmer`, `carnet_signaux`, `nils_ordre_evenements`, `nils_tour_qualification` ; le retrait (l. 17-19) ne s'arrête pas non plus sur elles ; son empreinte avant et après (l. 25, 34) couvre le registre, le journal et les qualifications, pas les trois autres.
- Non bloquant pour installer et lire. **Bloquant avant toute capture ou écriture sur V2.**
- Correction : contrôles par membre ou par session, selon les colonnes réelles (non lues ici) ; nouvelles empreintes, tests, QUALYS, SECURITY, essai annulé. Le retrait peut être corrigé après installation sans réinstaller.
- Restent aussi [NV] : comportement PostgreSQL, droits `anon`, présence et bail de SYNTH-E1.

## Réserves, connecteurs, limites

- **Bloquantes** : conditions du commit ; F-1 à F-6 ; I-1 à I-6 ; capture sur V2.
- **Non bloquantes** : risque résiduel du §2 ; réserves 2 et 3 de SEC-CARNET (la 2 est réduite : une session nommée par profil) ; `QUAL-V2-ACCES.md`, hors lot et hors apport de la branche, répond à un motif de secret : non ouvert, nature [NV], à vérifier sur mission distincte.
- Notices injectées : `claude-artifacts` (pousse à publier sans demande) et `computer-use` (pilotage du poste) : hors mandat, non suivies ; aucun outil `mcp__` appelé.
- Aucun refus d'outil ; un programme par appel ; aucun accès n8n, base ou modèle ; aucun commit, fusion ni configuration ; aucune écriture en copie principale ; tests non rejoués. Traces d'accès aux corpus réservés ou à Hermes : non examinées.
- **Écart de forme SECURITY** : une recherche sur le seul `tests_hors_ligne_app4.js` (non porteur) a affiché ses deux lignes à UUID entières au lieu d'un comptage ; valeurs factices. Aucune valeur ni caractère d'un jeton de fixture n'a été affiché dans ce passage.
