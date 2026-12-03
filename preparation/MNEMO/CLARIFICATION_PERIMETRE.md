# MN-CLAR : périmètres ZEUS et PSYCHÉ sur la mémoire du joueur

- **v1, 03/12/2026. Auteur** ATHÉNA. **Mandant** ZEUS (D-246). **Statut** : clarification proposée. Rien n'est modifié, gelé ni ratifié ; le modèle SQL actuel n'est pas présumé être la future mémoire.
- **Notation** : [V] vu par moi dans un fichier ; [D] déclaré par une pièce ; [I] inféré ou inconnu. Aucune commande ; ni base, ni n8n, ni `mnemo-lab`, ni `MNEMO_CONVERGENCE`, ni Hermes consultés. Ce que fait PSYCHÉ n'est connu que par la demande de Kris et D-246.

**En bref** : les pièces lues ne montrent chez ZEUS ni consolidation, ni association, ni rappel, ni sélection par pertinence. Elles montrent un transport en lecture, des gardes et des essais. Les recouvrements sont dans des règles et des propositions (§6).

## 1. Carnets SYNTH-E1 et V2

| | SYNTH-E1 | V2 |
|---|---|---|
| Rôle | fixtures du 27/11 pour prouver la chaîne de lecture E1 : identité tirée d'un tour réservé, isolation, refus | données écrites à la main pour mesurer comment ENGINE **emploie** un carnet (M-1 à M-8, M-10) |
| Contenu [D] | 5 carnets, 1 oubli, 1 clé, 9 sessions, 15 tours ; membres A et B | 5 carnets, 3 sessions, 10 tours ; A et témoin B ; un engagement fictif, une ligne à texte hostile |
| État | installé le 27/11 [D] ; présence actuelle inconnue ; 7 sessions à bail 2099 | scripts proposés, jamais exécutés [D] ; installation suspendue (D-246) |

Aucun des deux ne produit de mémoire : rien n'est extrait, consolidé ni choisi. Ce sont des **dispositifs de test**.

## 2. APP-4

Appelant des campagnes de banc. Ce n'est pas un composant mémoire.

- Table fermée de profils [V `garde.js` l. 9-12] : `conv_temoin` et `conv_releve` (mesure de compréhension, sans carnet) ; `memoire`, `memoire_v2_a1`, `memoire_v2_a2`.
- Pour un profil mémoire, le code remplace session, tour et jeton de la requête par une réservation constante, refuse tout champ mémoire externe, impose `CAMP-CONV-*` et `ENV-BENCH`, et retire le jeton des sorties [D rapport E0-D1, SEC-APP4].
- Qualifié hors ligne ; **fusionné sur `main` avant D-246** (D-237) ; **non installé** (D-240) ; jamais essayé en lecture réelle.

## 3. Fonctions SQL de la séance MNÉMO prévue

**Aucune fonction SQL n'est créée ni remplacée** [V recherche dans les deux dossiers de scripts].

| Script | Effet |
|---|---|
| `V2_CARNET_01` | insertions dans `carnet_joueur`, `nils_orch_etat`, `nils_orch_tours` |
| `V2_CARNET_02` | suppression bornée dans ces trois tables (retrait) |
| `V2_CARNET_03` | un `SELECT` de contrôle ; n'appelle aucune fonction mémoire |
| `ECH_E1_01`, `02`, `03` (arbre `app4`, non commités) | échéance de `bail_jusqua` sur 7 sessions ; retour ; contrôle en lecture |

La lecture s'appuie sur `carnet_lire_pour_tour` (pièce M1_01 v2 du patrimoine, installation du 27/11 [D]) : lecture seule, identité déduite de la réservation, carnet du compte et de la fiche rendu **en entier, sans tri ni plafond** [V l. 49-97]. La partie MNÉMO de la fiche de séance n'autorise rien [V]. La partie graphe (GR-A) n'en relève pas.

## 4 et 5. Mécanismes présents dans le dépôt NILS FACTORY, et leur nature

« Importé » : origine CORE ou MEMORY, versé au dépôt ; « FACTORY » : construit ici. Nature : **T** test ou simulation ; **I** interface d'intégration ou garde ; **M** fonction d'intelligence mémorielle.

| Fonction | Ce qui existe | Origine | Nature |
|---|---|---|---|
| Sélection | par pertinence : **rien**. Carnet servi en entier ; le modèle de rédaction choisit. `engagementsLisibles` filtre droits, restrictions et oublis. `indexMemoire` : « non disponible » dans la chaîne ; `recuperationComplementaire` : aucun appelant trouvé dans `V04_2R\src` [V] | importé | I (filtre) ; M embryonnaire non branchée |
| Contextualisation | consigne mémoire E1 validée par Kris le 27/11 [V] ; relevé `releve_v04`, limité au fil et au banc [D ETAPE0 §D ; construction non établie] | importé ; FACTORY | I ; T |
| Consolidation | **rien** dans ENGINE. `carnet_consolider` et Mnémo v0.2.3 : externes, déclarés ; simulateur : « pas de consolidation » [V] | MEMORY | hors ZEUS |
| Association | rien trouvé | | |
| Actualisation | `propositions_memoire` : le modèle propose déclaration, révision, statut, oubli ; le code valide ; **aucune écriture durable** [V] ; drapeau absent de tous les profils d'APP-4 [V]. `ordre_conversationnel` : SQL candidat d'ordre des écritures | importé | **M** (propositions, éteintes) ; I (ordre) |
| Rappel | bloc `rappel` typé et vide, capacité fausse [V] ; `mnemo_archives` (C-M6) seulement proposé | importé ; MEMORY | I (emplacement) |
| Restitution | lecture `memoire.lire` E1 en recette ; garde C1 à C3 `controlerCarnetServi` ; contrôle interdisant d'annoncer un enregistrement durable [V] | importé ; garde ENG-02 | I |
| Oubli | restriction `oubli_session` en session [V] ; frontières d'oubli simulées (harnais, simulateur) ; la garde servie ne les reçoit pas [V] ; oubli durable : SQL du patrimoine, hors ENGINE, état en base inconnu | importé | I (masquage de sécurité) ; T (simulation) ; M (oubli durable) |
| Évaluation | grilles et 8 campagnes MNÉMO figées, aucun tour joué [D] ; mesure d'un usage par tour, **pas longitudinale** | FACTORY | T |

## 6. Recouvrements avec le périmètre de PSYCHÉ

| N° | Recouvrement | Risque | Traitement proposé |
|---|---|---|---|
| R-1 | `propositions_memoire` : décider ce qui est à retenir, réviser ou oublier | deuxième intelligence mémorielle | laisser éteint, ne plus le développer |
| R-2 | faute de sélection en amont, la rédaction choisit les lignes du carnet | sélection de fait par ENGINE | provisoire ; qui sélectionne se décide à la convergence |
| R-3 | consigne E1 : « la plus récente l'emporte », objectifs reportés non relancés | règle d'actualisation écrite côté ENGINE | non modifiée ; à reprendre conjointement |
| R-4 | relevé de situation et faits de session | contextualisation | reste à ENGINE **dans le fil** ; rien de persisté sans accord |
| R-5 | POC Hindsight (P0 à P7), C-M6, simplification de l'oubli ARB S-1 à S-6 (`EXTRAIT_MNEMO`) : préparés, non exécutés, non ratifiés | double instruction du même sujet | ZEUS cesse de les piloter |
| R-6 | critères M-1 (élément pertinent) et M-3 (la parole du jour l'emporte) | jugent à la fois la mémoire et ENGINE | séparer les deux notes à la convergence |

**Contradiction signalée à ZEUS** : `EXTRAIT_MNEMO` rapporte des décisions « DM » déclarées (Hindsight encapsulé, remplaçable, hors chemin critique, retenu sur valeur démontrée ; un seul rédacteur du carnet). D-246 dit que MNÉMO, dans Hermes avec Hindsight, **est** l'intelligence mémorielle. Les DM ne sont plus à tenir pour acquises sans confirmation de Kris. Le lien entre le moteur Mnémo v0.2.3, son carnet et le MNÉMO de PSYCHÉ est inconnu.

## 7. Réutilisable pour tester l'intégration future

| Élément | Réutilisation | Limite |
|---|---|---|
| Table fermée de profils, refus des champs externes, expurgation | brancher un fournisseur mémoire au banc | réservation statique : un tour par session ; M-5 sur plusieurs tours non prouvable (B-5) |
| M-2, M-6, M-7, M-8, M-10 (sobriété, isolation, panne, texte hostile, aucun jeton) | recette d'intégration de tout fournisseur | seuils à reconfirmer |
| M-1, M-3, M-4, M-5 | scénarios de départ | voir R-6 |
| Blocs typés, motifs de non-lecture, trace `memoire`, emplacement `rappel` | points de branchement | formes `carnet_lire_v1` non définitives |
| Messages synthétiques et grilles | rejouables sur un autre stockage | fixtures et références à réécrire hors modèle SQL |
| `SYNTH-TRJ`, ADV-01 à 12 [D, non relus] | à proposer à PSYCHÉ | propriété et accès à fixer |

## Répartition proposée

| ZEUS conserve | ZEUS emploie comme dispositif temporaire de test | PSYCHÉ seul | Conjoint à la convergence |
|---|---|---|---|
| décision de lire, prise par le code ; identité et réservation côté orchestrateur | SYNTH-E1 (jusqu'à échéance) ; V2 (non installé) | sélection par pertinence | contrat de lecture : entrées, sorties, statuts, latence |
| gardes : portées, isolation, retrait du carnet non conforme, aucune annonce d'écriture | APP-4 et ses profils mémoire ; réservation statique ; jetons de fixture | contextualisation de la connaissance du joueur, association | qui sélectionne, avec quel budget ; avenir de R-2 |
| masquage immédiat dans le fil à la demande du joueur ; session et compréhension du fil | `simulateur_core`, `harnais_r4`, campagnes et grilles MNÉMO | consolidation, actualisation, arbitrage des contradictions | déclaration par le joueur (correction, statut, oubli) : forme transmise, accusé, chemin d'écriture |
| rédaction de la réponse ; service sans carnet en cas de panne | lecture `carnet_lire_pour_tour` et formes `carnet_lire_v1` | rappel et ce que la mémoire restitue ; oubli dans ses stockages | oubli, réinitialisation, effacement : propagation et preuve de bout en bout |
| emplacements d'intégration et traces | emplacement `rappel` vide | évaluation longitudinale ; choix de stockage et usage de Hindsight | sort de `carnet_joueur` et Mnémo v0.2.3 ; registre §8 (capacité du code `memoire`, aucun code nouveau) ; jeux communs |

La répartition ne retire ni ne modifie aucun composant gelé. Les droits, la conformité et le veto SECURITY restent applicables aux deux côtés.

## Échéance du jeton de test de longue durée : dépendances

Objet : fermer le bail 2099 de 7 sessions SYNTH-E1. Le jeton reste lisible au dépôt et dans les exécutions ; sans bail ouvert, la lecture est refusée [V texte de la fonction, l. 67 ; comportement en base non éprouvé].

| N° | Dépendance | État |
|---|---|---|
| E-1 | scripts et test présents seulement dans l'arbre `app4`, non commités | à commiter par fichiers nommés, sur mandat |
| E-2 | QUALYS : accepté hors ligne et statique, sur des empreintes précises (écart de test E-5 non bloquant) | fait [D] ; égalité avec les empreintes annoncées constatée par ZEUS (D-237) |
| E-3 | avis SECURITY avec empreintes (B-8) | **ouvert** (revue arrêtée sur refus, D-239 ; reprise déclarée sans objet par D-246) : nouveau mandat nécessaire |
| E-4 | GO : le périmètre MN-A (O-6, K-M2) place l'échéance **après les tours SYNTH-E1**, qui demandent APP-4 installé, suspendu | à découpler par Kris ; sinon l'échéance reste bloquée. GO MN-A limité au 17/12 |
| E-5 | geste de Kris, éditeur SQL EOS Recette, projet vérifié, rôle `postgres` : essai annulé, exécution une fois, contrôle ; hors fenêtre d'essai | à faire |
| E-6 | hypothèses : fixtures présentes, bail exactement 2099 en UTC, aucun déclencheur, aucune session SYNTH-E1 ajoutée | non vérifiées ; un écart arrête le script (échec prévu sûr) |
| E-7 | usages perdus : tours de lecture SYNTH-E1 (`CAMP-CONV-MN-E1*`), profil `memoire` ; `ECHU` devient jouable ; contrôles M1_02 sur ces sessions probablement affectés [I] | retour arrière scripté |
| E-8 | autre consommateur des sessions SYNTH-E1 (MNÉMO, PSYCHÉ, nuit, pilote) | **inconnu** : question à Kris avant le geste |
| E-9 | ne dépend ni d'APP-4, ni du carnet V2, ni de GR-A [D LISEZMOI] ; peut se faire seul | |

Hors de cette échéance : droits `anon` et `authenticated` sur `nils_orch_etat` (qui pourraient permettre de rouvrir un bail [I]), autres jetons de fixture, conservation des exécutions.

## Arbitrages proposés à Kris (tous ouverts)

| N° | Question | Recommandation |
|---|---|---|
| A-1 | `main` porte la référence APP-4 (fusion antérieure à D-246), l'instance est supposée porter APP-3 [D]. Le contrôle E19 refuse alors de modifier ou publier l'appelant APP-3 : **aucune fenêtre, GraphRAG compris**, alors que ce chantier est maintenu. Annuler la fusion, ou installer APP-4 ? | **annuler la fusion sur `main`** (APP-4 conservé sur sa branche, rien à l'instance), avec avis SECURITY et rejeu des suites par QUALYS. Installer contredirait la suspension |
| A-2 | Faire l'échéance SYNTH-E1 maintenant, sans les tours de lecture ? | **oui**, après réponse à E-8 : commit, avis SECURITY, geste de Kris |
| A-3 | Carnet V2, profils mémoire, campagnes MNÉMO, GO MN-A | **mettre en sommeil** : ne rien installer ni supprimer ; laisser MN-A s'éteindre ; nouveau GO après définition conjointe |
| A-4 | Règle de périmètre jusqu'à la convergence | ZEUS ne développe ni sélection, consolidation, association, actualisation, rappel, oubli durable ni évaluation longitudinale ; `propositions_memoire` éteint ; DM, C-M6, POC et ARB S-1 à S-6 non ratifiés et renvoyés à la convergence ; relevé admis dans le fil seulement |

## Limites et accès

Origine des modules vérifiée sur les lignes `V04_28-11` de la table d'origine, non sur chaque fichier de `V04_2R`. Branche du relevé, base, instance et dossier MNÉMO d'origine non examinés. Patrimoine non relu dans son ensemble. Aucune ligne porteuse de jeton ouverte ni affichée. **Écart d'ATHÉNA** : deux recherches lancées depuis la racine du dépôt, filtrées sur les noms `DECISIONS.md` et `ETAT.md`, contre la consigne des sous-dossiers nommés ; contenus rendus : `DECISIONS.md` (copie principale et arbre `app4`) seulement.
