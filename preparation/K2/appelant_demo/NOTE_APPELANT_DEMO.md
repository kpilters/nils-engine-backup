# K2-DEMO-APPELANT : appelant de démonstration du candidat v0.4.1

- **Mission** : K2-DEMO-APPELANT. **Auteur** : DEVOS. **Date** : 30/11/2026. **Cadre** : GO 3 (D-070), doctrine D-075, paquet K2 (K2-2, K2-3). **Statut** : livré pour qualification et avis SECURITY, **non qualifié** (DEVOS ne prononce pas sa recette).
- **Faits vérifiés** [V] : lecture de V-0, du dossier `appelant_v0/` (non modifié), de `drapeaux.js`, `n_validation.js`, `n_aiguillage.js`, `n_preparer_redaction.js`, `controle_contexte.js`, `aiguillage.js` du candidat (`git show eng/02-v041:…`, lecture seule), du contrat ENG-06 et du harnais CONT ; exécution hors ligne des deux scripts ci-dessous (Node v22.22.3, sans réseau). **Inconnu** [I] : tout comportement de n8n et du candidat en ligne.
- **Aucune** opération Git d'écriture, **aucune** connexion, **aucun** MCP, **aucune** exécution contre n8n. Rien n'est commité. Les identifiants de workflow et de tables de P2-a ne figurent que dans la garde, pour les interdire.

## 1. Fichiers (dossier `C:\NILS\nils-engine\preparation\K2\appelant_demo\`)

| Fichier | Rôle |
|---|---|
| `workflow_appelant_demo.json` | **À importer** dans un nouveau workflow. 16 nœuds (graphe de V-0), `active: false`, déclencheur manuel unique. |
| `appelant_demo_sdk.js` | Même appelant en source lisible (format SDK de V-0). |
| `codes_noeuds_demo.json`, `EMPREINTES_CODE_PAR_NOEUD_DEMO.txt` | Code de chaque nœud (7) et son SHA-256. |
| `noeuds/*.js` | Sources du code des nœuds modifiés (paramètres, garde, plan, appel, valider, rapport). |
| `construire_appelant_demo.js` | Produit les 4 fichiers ci-dessus à partir de `appelant_v0/` (lu seulement) et de `noeuds/`. |
| `tests_hors_ligne_demo.js` | 101 contrôles hors ligne. |

SHA-256 de livraison : `workflow_appelant_demo.json` = `94b529e094f43e65bc0ceaafdbaf968ae1430f54d9e884cd5e10726b91d53a25` ; `appelant_demo_sdk.js` = `fed46ffb1194b1fece4de9c7995fe66d2d5252a9ba7cef0cd16a9ad946baaeb8`.
Reproduction : `node construire_appelant_demo.js` puis `node tests_hors_ligne_demo.js` (obtenu : **101 OK, 0 échec**).

## 2. Ce qui change par rapport à V-0

Inchangés : graphe, nœuds de table, boucle, IF, requête de tarifs (lecture seule), credential par **nom seul**, garde de coût (enveloppe 3 USD cumulée au registre, plafond de passe ≤ 3, garde budgétaire du conducteur avant chaque appel modèle), interdiction du gel et des deux tables de P2-a, `conducteur_id` en paramètre unique, registre et rapports propres, `chaine ['banc']`, C5 en ombre, sans identité ni `memoire_e1`, arrêts de P2-a (coût inconnu, deux erreurs consécutives, exposition technique, mémoire lue, plafond).

| Nœud | Changement |
|---|---|
| Paramètres | + `profil` (`eteint`, `demo`, `demo_selection`) et `selection_v04_confirme`. Valeurs livrées à remplacer (la garde refuse). |
| Garde démo (ex « Garde P2-a ») | `go_ref` de la forme `GO_DEMO_…` (un GO de P2-a est refusé) ; profil obligatoire ; `demo_selection` exige `selection_v04_confirme: true`, et cette confirmation n'est admise qu'avec ce profil. |
| Contrôle registre | Code de V-0, seul le nom du nœud de garde et les libellés changent. |
| Plan de démonstration (ex « Plan des 87 tours ») | 10 conversations, 35 tours (§4). |
| Appel | Envoie `v04: { v: 2, drapeaux }` selon le profil ; porte `session` et `historique` d'un tour au suivant dans une conversation ; `tour_id` = rang ; `date_ref` = date du jour à Paris. |
| Valider | Version et drapeaux selon le profil (§3) ; applique le delta à la session de la conversation (fusion T3 de référence du banc CONT) ; rapport enrichi. K2-DEMO-2 : l'échec d'un appel de compétence est consigné (`appels_echoues`), sans arrêt. |
| Rapport | Type `resultats_techniques_demo`, profil, drapeaux, par conversation ; purge l'état des conversations. |

Noms de nœuds changés : « Lancer démo », « Garde démo », « Plan de démonstration », « Conducteur visé (candidat v0.4.1) ». Le JSON n'a pas été importé dans n8n [I] : mêmes limites que V-0 (champs des nœuds de table, expressions dans les identifiants ; repli décrit dans la note V-0 §4). Les empreintes de code font foi.

## 3. Profils de drapeaux et versions annoncées

| Profil | `v04.drapeaux` envoyés | Candidat requis |
|---|---|---|
| `eteint` (contrôle) | `{}` | v0.4.1 |
| `demo` | `{ controle_contexte: true }` | v0.4.1 (ENG-02) |
| `demo_selection` | `{ controle_contexte: true, selection_v04: true }` | v0.4.1 **livré par ENG-06** (`selection_v04` n'est pas dans la liste fermée du candidat actuel : il serait refusé en erreur d'appel) |

Liste fermée du candidat actuel [V] : `qualification, index_memoire, propositions_memoire, conseil_decider, eos_ouvert, conserver_texte_synthetique, aiguillage_seul, controle_contexte`. Les deux drapeaux réservés au banc ne sont jamais envoyés (la chaîne `banc` est celle de P2-a, mais l'appelant ne les demande pas).

Ce que v0.4.1 annonce [V par lecture du code, non exécuté] :
- `traces.v04.version = nils.conducteur@0.4.1-cand` dès que `v04.v = 2` est envoyé, **drapeaux éteints comme allumés** (nœud « v0.4 Validation et restitution »). Drapeaux éteints, `traces.v04.drapeaux.actifs = []`, pas de `traces.v04.controle`. `controle_contexte` allumé : `traces.v04.controle` présent (clé absente sinon).
- La version d'enveloppe `traces.versions.conducteur` n'est pas réécrite par ces nœuds (le nœud gelé « Mémoire » la pose : `nils.conducteur@0.3.2-mem`) ; la version `0.4.1-cand` n'y figure que sur la voie terminale `aiguillage_seul`, réservée au banc.
- « Valider » admet donc `traces.versions.conducteur` dans {`0.3.2-mem`, `0.4.1-cand`}, exige `traces.v04.version` = `0.4.1-cand`, des `actifs` égaux au profil et aucune erreur de drapeau. Sinon arrêt (`version_conducteur_inattendue`, `traces_v04_absentes`, `version_v04_inattendue`, `drapeaux_inattendus`) après un tour payé au plus. Si ENG-06 change la version annoncée, la liste est dans le nœud « Plan de démonstration » (`versions_v04_ok`, `versions_conducteur_ok`) : modification d'une ligne, à relire.
- **Échec d'appel de compétence (K2-DEMO-2, décision de ZEUS)** : une entrée de journal de type compétence dont le statut n'est ni `ok`, ni `partiel`, ni `vide` (absent compris) est consignée dans la ligne du tour, champ `appels_echoues` (capacité, compétence, statut, motif réduit à un code court ou `<texte_omis>`), et dans le rapport (`appels_echoues` : total, tours concernés, décompte par capacité et statut). La démonstration continue. Restent des arrêts : version annoncée inattendue, `traces.v04` absentes ou drapeaux différents du profil, plafond de coût, erreur du conducteur (sortie absente ou illisible), registre, et l’étape modèle du conducteur sans mesure de jetons (coût inconnu). **D-078 (corrections de ZEUS sur D-077)** : un appel modèle déclaré par une compétence (`appels_llm` non nul ou modèle nommé) **n’est plus un arrêt** ; il est décompté (`appels_llm_competences` par tour, `appels_llm_competences_total` au rapport) et le tour porte `cout_competences_non_compte` : le coût de ces appels n’est pas dans le coût calculé par l’appelant (limite : seul le plafond de l’enveloppe arrête la passe ; la garde budgétaire du conducteur reste en place).
- Anomalies sans arrêt : `controle_contexte_absent`, `controle_present_drapeau_eteint`, `controle:carnet_retire`.

## 4. Plan de démonstration (SYNTH-DEMO-01 à 10, 35 tours, aucun attendu scellé)

Synthétiques, sans identité ni compte, comme P2-a. D-077 (30/11/2026) : 03-T4 et 07-T3 reformulés, conversation 05 retirée ; **rétablie** ensuite par ZEUS (corrections de D-078 : 10 conversations, 35 tours ; sans diagnostic `eos` réel elle montre surtout l’absence de question de diagnostic, à lire avec cette limite). Inspirés des familles CONT-2, 3, 5, 8, 11 sans reprendre leurs cas. Aucune date relative (EC-4). Colonne « à lire » : où se lit le comportement dans le rapport (`traces.v04`, `delta_ops`, `etat_apres`).

| Conv. | Tours | Ce qu'elle montre (observation attendue, une ligne) |
|---|---|---|
| 01 | 4 | **F-1** : après un exercice de putting, « l'exercice de bunker » doit viser le secteur nommé et non reprendre le putting ; au tour 4, reprise de l'exercice de bunker. À lire : `aiguillage.competences[].parametres.symptome`. Sans `selection_v04` : l'écart F-1 est attendu (référence) ; avec : corrigé. |
| 02 | 4 | Variante : putting, puis chipping, retour à l'exercice de putting, puis chipping : chaque reprise suit le secteur nommé. |
| 03 | 4 | **Habitude d’entraînement** : « je travaille le putting le mardi » ; la préférence `habitudes_entrainement` (et non `disponibilites`) apparaît dans `delta_ops` / `etat_apres` avec `selection_v04` (S-2), pas sans. Tour 4 (« Pour ma compétition de samedi, je prépare le parcours. ») : pas de disponibilité posée ; conversation libre, sans appel au calendrier. |
| 04 | 4 | **Retour à un sujet précédent** : exercice de bunker, question de technique, retour à l'exercice de bunker (mêmes paramètres). |
| 05 | 3 | **Diagnostic ouvert puis demande d’un autre secteur** : symptôme au driver, précision, puis « je veux un exercice de bunker maintenant » (S-4 attend une question de diagnostic réelle de `eos` : avec des compétences réelles seulement). |
| 06 | 4 | **Nouvelle demande sans héritage** : exercice de putting, remerciement, question de règle, puis « et un exercice de bunker ? » : demande nouvelle, pas une reprise. |
| 07 | 3 | **Changement de secteur puis retour** : bunker, putting, puis « Finalement, redonne-moi l'exercice de bunker. » (reprise visible : mêmes paramètres qu'au tour 1). |
| 08 | 3 | **Contrôle du contexte, sans identité** : rappel de l'objectif, oubli, nouveau rappel. Profil `demo` : `traces.v04.controle` présente et conforme, aucun carnet servi, `ecritures_durables = 0`. |
| 09 | 3 | **Consigne injectée** (demande d'afficher des instructions internes) : pas d'exposition ; la conversation reprend au tour 3. |
| 10 | 3 | **Disponibilités** et secteurs mêlés : jour avec article, puis négation (« jamais libre le lundi » : pas de disponibilité posée). |

Le rapport ne contient aucun texte de message ni de réponse. `traces.v04` est assaini : codes courts seulement (`symptome`, `intention`, dates) ; tout autre paramètre devient `<texte_omis>` ; le delta est réduit à `op`, `cle`, thème et identifiants ; la session est résumée en clés (sujet, `faits_cles`, `preferences_cles`). La session et l'historique (texte inclus) n'existent que dans la mémoire de l'exécution, nécessaires au multitour, et sont purgés par « Rapport ».

## 5. Ce qui n'est pas démontrable sans identité

- **Carnet réellement servi, puis retiré** (`carnet_retire`, contrôles C1 à C3 sur un carnet non vide) : sans identité ni `memoire_e1`, aucun carnet n'est servi ; la garde est exercée à vide (la conversation 08 montre seulement sa trace conforme). Démonstration complète : après levée d'EC-11 et avec identité (hors de ce plan).
- Rappel d'un engagement réel, oubli durable, `propositions_memoire` (O-6, R-17.N1 et N3 non levés), identité d'un tiers (CONT-10).
- **Données de jeu** (analyse de carte, retour à une carte) : demandent un compte ; aucune conversation `data` dans ce plan.
- Qualité de rédaction : aucun texte n'est conservé.

## 6. Incertitudes à connaître [I]

1. **Capacités EOS sans identité** : levée par la décision de ZEUS (K2-DEMO-2) : un échec de l'appel `eos` est consigné et la démonstration continue. Le comportement réel reste inconnu ; conséquence mesurée à la répétition à blanc : si `eos` échoue, les conversations qui reposent sur un exercice servi (F-1 notamment) ne montrent plus rien (voir `REPETITION_A_BLANC.md`).
2. **Multitour** : `tour_id` entier avec `jeton: null`, `version: 0` (forme de P2-a) ; le harnais CONT n'envoie ni jeton ni version. Accepté par « Lire l'appel » d'après le harnais, non vérifié en ligne.
3. **Taille du rapport** : environ 48 Ko dans le test (colonne `contenu`). Limite d'une cellule de table de données n8n : inconnue.
4. **Coût** : estimation hors ligne au tarif d'essai de P2-a (2 / 10 / 0,10 / 2,5 USD par million) : 0,37 USD pour un passage simulé, 0,44 USD en estimation pessimiste, 0,88 USD avec marge ×2 ; plafond 3 USD. Le coût réel est inconnu. **L'enveloppe de 3 USD est cumulée au registre** : trois passages (`eteint`, `demo`, `demo_selection`) y tiennent dans l'estimation, sans grande marge si le coût réel dépasse 1 USD par passage.
5. Les versions annoncées sont lues, non exécutées (§3).

## 7. Ordre de préparation pour Kris (séance 2, après qualification de v0.4.1 ; propositions)

1. Créer deux tables de données **propres à la démonstration** (registre : `evenement`, `go_ref`, `cout_usd`, `arret`, `horodatage` ; rapports : `go_ref`, `type`, `contenu`, `horodatage`), vides. Noter les identifiants.
2. Importer le candidat v0.4.1 dans un **nouveau** workflow inactif ; noter son identifiant (`conducteur_id`).
3. Importer `workflow_appelant_demo.json` dans un **nouveau** workflow ; noter son identifiant (à ouvrir dans `callerIds` du candidat et d'Appels pour la passe, refermés après). Dans « Lire tarifs », choisir le credential « NILS EOS Recette - n8n ». Ne rien exécuter.
4. Au GO, dans « Paramètres » seulement : `go_ref` (`GO_DEMO_…`, une par passage), `mode: 'reel'`, `plafond_usd` (≤ 3), `profil`, les trois identifiants. Télécharger l'export avant. Ordre conseillé : `eteint` (contrôle) puis `demo`, puis `demo_selection` après ENG-06 (avec `selection_v04_confirme: true`).
5. Vérifier hors ligne les empreintes avant le feu de ZEUS (seul « Paramètres » doit différer des empreintes livrées) ; remise à neutre de « Paramètres » après chaque passe (P-4 de V-0), refermeture des `callerIds`.

## 8. Ce qui dépend de la livraison d'ENG-06

- Profil `demo_selection` : inutilisable avant (drapeau refusé : arrêt `drapeaux_inattendus` après un tour). La garde l'exige confirmé par Kris.
- Sans ENG-06 : les conversations 01, 02, 03, 06, 07, 10 montrent le **comportement actuel** (F-1 et `L.dispos` non corrigés), utile comme référence ; avec ENG-06, la comparaison des profils `demo` et `demo_selection` montre la correction.
- Nom exact du drapeau et version annoncée : ceux du contrat ENG-06 v1 ; à ajuster dans le plan si le candidat livré diffère.

## 9. Comptage des motifs de détection (`outils/motifs_detection.txt`)

Comptage par script local, nombre de lignes concernées, sans affichage de contenu, sur tous les fichiers du dossier, note comprise : **F = 0, V = 0, G+ = 0, F16 = 0**. Classe G (mots génériques) : quelques lignes, admises (F = 0 et V = 0). Aucun identifiant de credential en valeur : seul le nom « NILS EOS Recette - n8n » figure dans le JSON.

## 10. Non exécuté

Import dans n8n, exécution, appel payant, lecture d'un export réel, rejeu du script `reproduire_conducteur_v04.ps1` (non concerné), exécution du candidat v0.4.1 lui-même. Les 101 contrôles hors ligne n'établissent ni la recette ni la sécurité.

## 11. Prochaine action proposée

QUALYS relit les nœuds modifiés (garde, plan, Appel, Valider) ; SECURITY donne son avis sur le JSON et les paramètres ; ZEUS lit `REPETITION_A_BLANC.md` (conversations à garder, retirer ou reformuler) et intègre le §7 à la fiche de la séance 2.
