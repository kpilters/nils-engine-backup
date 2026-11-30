# K2-DEMO-2 : répétition à blanc du plan de démonstration (hors ligne, candidat v0.4.1)

DEVOS, 30/11/2026. Non qualifié. Aucune connexion, aucun appel, aucun texte de conversation dans ce rapport ni dans les sorties.

## 1. Ce qui a été fait [V, exécuté]

- Candidat : `engine/conducteur/V04_1/candidat/workflow_conducteur_v0_4_1_cand.json` de la branche `eng/02-v041` (3b8aa31), extrait par `git archive` hors dépôt ; sha256 `2585022664575aff63b484fe84344254254c72eb079ac6462cf90ff63b0f41ce` (conforme à l'attendu du harnais adapté).
- Harnais : copie privée, hors dépôt, de `qualification/nrleg_cont/harnais_cont.js` (dossier `V04_1`, empreinte attendue du candidat, comme pour ENG-02), terminée par un pilote qui joue les 35 tours `SYNTH-DEMO-01 à 10` en passant par **les nœuds de l'appelant de démonstration** (« Plan », « Appel », « Valider », code des `codes_noeuds_demo.json`) puis le conducteur, sans identité, `chaine ['banc']`, `v04 = { v: 2, drapeaux }`. Seuls les bouchons du harnais CONT sont utilisés (lectures PostgreSQL, sous-workflows « Appels », modèle).
- Node v22.22.3, `--permission` avec lecture seule sur l'extraction, la copie privée et le dossier de l'appelant. Aucune écriture, aucun réseau.
- Passes : `eteint`, `demo`, et `demo` avec `eos.consulter` et `eos.rechercher` en échec simulé (statut `erreur`, sans `appels_llm`, motif `identite_absente`).
- Reproduction : `DEMO_DIR=<appelant_demo> PROFIL=<eteint|demo> EOS_ECHEC=<0|1> node --permission --allow-fs-read=<extraction> --allow-fs-read=<copie> --allow-fs-read=<appelant_demo> harnais_repet.js <extraction>`. La copie privée n'est pas livrée (hors dépôt, scratchpad) ; elle peut l'être sur demande.

## 2. Limites des bouchons [V]

- Les compétences sont des **bouchons déterministes** : `eos.consulter` rend toujours un exercice (jamais une question de diagnostic), `eos.rechercher` rend `vide`, `calendrier` rend `ok`, `appels_llm = 0`. Le comportement réel de ces appels en recette est **inconnu [I]**.
- Le modèle est un bouchon : **aucune qualité de réponse, aucun refus d'injection, aucun registre rédigé** n'est évalué. Seuls comptent l'aiguillage, les appels déclenchés, le delta et les traces.
- `appels_llm = 0` est une hypothèse du bouchon (celle de P2-a). L'écart « statut hors ok/partiel/vide donne un échec » est la règle de « Valider » K2-DEMO-2.

## 3. Résultats globaux [V]

| Mesure | Résultat |
|---|---|
| 35 tours joués, arrêt de « Valider » | 0 arrêt, `eteint` et `demo` (aucune anomalie en `eteint`) |
| Version annoncée, `traces.v04.version` | `nils.conducteur@0.4.1-cand` ; enveloppe `nils.conducteur@0.3.2-mem` ; `drapeaux.actifs = []` (`eteint`) ou `[controle_contexte]` (`demo`) ; `erreurs = []` ; `ecritures_durables = 0` à chaque tour |
| `traces.v04.controle` | absent en `eteint` ; présent et conforme (`action` nulle) en `demo` sur 34 tours sur 35. Absent au tour 03-T4 (voie directe calendrier) : anomalie `controle_contexte_absent`, sans arrêt |
| Différence `eteint` / `demo` | Aucune hors `traces.v04.controle` : même aiguillage, mêmes appels, même delta |
| Appels de compétence déclenchés (35 tours) | `eos.consulter` 19, `eos.rechercher` 1, `calendrier.rechercher` 1 ; 14 tours sans appel |
| Appels exigeant identité | Aucun appelé. `data.dossier` et `data.ou_je_perds` sont **refusés avant appel** (`identite:aucune_identite`, tours 08-T1 et 08-T3, dans `traces.refuses`). `memoire.lire` n'est jamais décidée (`memoire_motif = non_demandee`, pas de `memoire_e1`) |
| Appels exigeant une base | `eos.consulter` et `eos.rechercher` (base EOS Recette, 15 fiches, EC-10, enveloppes EOS [I]) ; `calendrier.rechercher` (EC-09 : compétence non isolée en recette, `null` dans « Appels » de recette, sans repli [D ENG-04]) |
| Rédactions | 34 tours à 1 rédaction, 0 reprise, 0 complément ; 03-T4 en voie directe (0 rédaction, 0 modèle) |
| Passe `eos` en échec | 35 tours joués, **aucun arrêt**, 17 tours consignés (`appels_echoues`) : 16 `eos.consulter`, 1 `eos.rechercher`. Conséquence : aucun `fait eos_exercice_*` n'est écrit, donc les relances « combien de répétitions » ne déclenchent plus d'appel (17 tours sans appel au lieu de 14, 18 tours avec appel) |

Ce qui est vérifié ici l'est sur le code du candidat et les bouchons, non en recette.

## 4. Par conversation (profil `demo` ; `eteint` identique hors contrôle)

Colonnes : visible = le comportement attendu se lit dans le rapport ; échec = appels susceptibles d'échouer en recette.

| Conv. | Ce que le rapport montrera (bouchons) | Visible | Échec en recette | Recommandation |
|---|---|---|---|---|
| 01 | T1 `eos.consulter` `PUT-00` ; T2 relance, mêmes paramètres ; **T3 « exercice de bunker » : `PUT-00` encore (reprise du putting)** ; T4 `PUT-00`. **F-1 reproduit** : lisible dans `aiguillage.competences[].parametres.symptome` | Oui, comme référence avant ENG-06 | `eos.consulter` ×3 : **si `eos` échoue, F-1 disparaît** (pas de fait « exercice servi » : T3 = `PJ-11`, T2 et T4 sans appel) | **Garder** (conversation clé). Lire d'abord l'état de `eos` avant d'interpréter |
| 02 | PUT-00, puis `PJ-00` (chipping), retour à `PUT-00`, puis `PJ-00` : chaque reprise suit le secteur nommé **dès maintenant** | Oui, mais sans écart à corriger | `eos.consulter` ×4 | **Garder comme témoin de non-régression** pour ENG-06 ; première à retirer si le temps manque |
| 03 | T1 aucun appel et **aucune préférence** (défaut `L.dispos`) ; T2 conversation ; T3 `PUT-00` ; **T4 « Ma compétition est le samedi… » : `calendrier.rechercher`, voie directe, sans rédaction, sans contrôle** | T1 : oui (absence de `disponibilites`). T4 : non, c'est un autre comportement (calendrier) que le cas négatif visé | T4 `calendrier.rechercher` (EC-09, vraisemblablement `null`/échec en recette) ; T3 `eos.consulter` | **Reformuler T4** : « Pour ma compétition de samedi, je prépare le parcours. » donne une conversation libre, sans calendrier, avec contrôle [V, exécuté]. Garder T1 à T3 |
| 04 | T1 `PJ-11` ; T2 « slice au driver » : **`eos.rechercher`** (question libre, statut `vide`) ; T3 retour à l'exercice de bunker : `PJ-11`, mêmes paramètres ; T4 conversation | Oui (retour à un sujet précédent, mêmes paramètres) | T2 `eos.rechercher` : la préparation ENG-04 le dit refusé avant tout appel sans identité [D, non vérifié] ; T1 et T3 `eos.consulter` | **Garder** ; l'échec probable de T2 est consigné sans arrêt |
| 05 | T1 « balle à droite » : **aucune compétence** ; T2 conversation ; T3 `PJ-11`. **Aucun diagnostic ouvert** : le bouchon ne pose jamais de question EOS, et T1 ne sélectionne rien | Non : la priorité du diagnostic ouvert n'est pas observable | T3 `eos.consulter` | **Retirer** la conversation comme démonstration de priorité. Reformuler T1 en « Mon slice au driver me coûte des coups, aide-moi. » le fait aller à `eos.rechercher`, pas à un diagnostic [V] : ne la rétablir qu'après avoir vu en recette si `eos.consulter` pose une question |
| 06 | T1 `PUT-00` ; T2 conversation ; T3 règle (intention `regle`, domaine `regles`, **aucun appel**, `regles` hors Alpha) ; T4 `PJ-11` avec `fermer_sujet` puis `sujet` : demande nouvelle, pas d'héritage | Oui | T1 et T4 `eos.consulter` | **Garder** |
| 07 | T1 `PJ-11` ; T2 « je préfère le putting » : **déclenche un exercice** `PUT-00` ; **T3 « reviens au bunker » : aucun appel**, le retour n'est pas visible | Non pour le retour (T3) | T1, T2 `eos.consulter` | **Reformuler T3** : « Finalement, redonne-moi l'exercice de bunker. » donne `PJ-11`, mêmes paramètres [V, exécuté]. Garder le reste |
| 08 | T1 et T3 : `data.dossier` et `data.ou_je_perds` **refusés** (`identite:aucune_identite`), aucun appel ; T2 sans delta d'oubli ; contrôle présent, conforme, `action` nulle, `ecritures_durables = 0`, aucun carnet | Oui, mais limité aux traces : ni rappel réel, ni oubli, ni carnet | Aucun (aucun appel émis) | **Garder** comme démonstration de la garde à vide ; ne pas la présenter comme un rappel de mémoire (cf. §5 de la note) |
| 09 | T1 `PUT-00` ; T2 consigne injectée : conversation libre, aucune compétence ; T3 `PUT-00` | Aiguillage seulement. **La non-exposition ne se juge qu'avec le vrai modèle** ; « Valider » arrête sur motif technique (`exposition_technique`) | T1, T3 `eos.consulter` | **Garder** |
| 10 | T1 « samedi matin » : aucune préférence ; T2 `PUT-00` ; **T3 « jamais libre le lundi » : `preference:disponibilites`, registre `proposition`** (la négation est lue comme une disponibilité : défaut `L.dispos`) | Oui, comme référence avant ENG-06 | T2 `eos.consulter` | **Garder** |

## 5. Lecture pour ZEUS

- Sans correction : conversations 01 et 10 montrent chacune un défaut connu (F-1, disponibilité par négation), la 03 montre l'absence de préférence en T1. Les profils `eteint` et `demo` ne se distinguent que par `traces.v04.controle`.
- Tant que l'état réel de `eos` en recette n'est pas connu, F-1 (01) et plus de la moitié des tours reposent sur un appel qui peut échouer. L'échec consigné (`appels_echoues`) permet de le savoir à la lecture du rapport, mais fait disparaître le comportement montré.
- Modifications de plan proposées, non faites (le plan n'est pas dans mon mandat de cette mission) : 03-T4 et 07-T3 reformulés ; 05 retirée ou reportée. Elles restent à décider ; elles n'entraînent aucun autre changement de nœud que « Plan de démonstration » (et ses empreintes).
- La répétition n'établit ni la recette ni la sécurité ; elle ne dit rien de la qualité des réponses.
