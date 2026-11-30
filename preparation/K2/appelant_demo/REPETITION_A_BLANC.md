# K2-DEMO-4 : répétition à blanc du plan de démonstration (hors ligne, candidat v0.4.1 corrigé)

DEVOS, 30/11/2026. **Non qualifié.** Remplace la version K2-DEMO-3. Rejouée après : rebase sur `main`, conversation 05 **rétablie** (corrections de ZEUS sur D-077, D-078 : **10 conversations, 35 tours**), appel modèle d'une compétence **non bloquant**, note et fixture alignées (« je travaille le putting le mardi » donne `habitudes_entrainement`), régénération de l'appelant, sur le **nouveau candidat v0.4.1** (`715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca`, mission V041-CORR-1, R-5.1-a, `selection@2`).

## 1. Ce qui a été fait [V, exécuté]

- Candidat : extraction neuve hors dépôt de `eng/q-v041` (`8b46607`, même candidat que `1941e97`), sha256 conforme à l'attendu (`candidat_conforme: true` sur les 4 passes).
- Pilote : copie privée, hors dépôt, de `qualification/nrleg_cont/harnais_cont.js` v0.2 (seule constante modifiée : l'empreinte attendue de `V04_1`), complétée d'un pilote qui joue les **35 tours** `SYNTH-DEMO-01 à 10` par **les nœuds de l'appelant de démonstration** (« Plan », « Appel », « Valider », code de `codes_noeuds_demo.json` régénéré), puis le conducteur (chaîne de tête jusqu'à « (base) », puis le nouveau nœud « Comprendre et sélectionner »), sans identité. Le pilote n'est pas livré (scratchpad) ; il peut l'être sur demande.
- Node v22.22.3 (`780f44f2…`), `--permission`, lecture seule. Aucune écriture, aucun réseau.
- Passes : `eteint`, `demo`, `demo_selection` (profil confirmé), et `demo` avec `eos.consulter` et `eos.rechercher` en échec simulé.
- Contrôles hors ligne de l'appelant : `node tests_hors_ligne_demo.js` : **101 OK, 0 ECHEC** (voir §6 pour les attendus réécrits).

## 2. Limites des bouchons [V]

- Compétences = **bouchons déterministes** : `eos.consulter` rend toujours un exercice (jamais de question de diagnostic), `eos.rechercher` rend `vide`, `appels_llm = 0`. Le comportement réel en recette est **inconnu [I]**. Le modèle est un bouchon : aucune qualité de réponse, aucun refus d'injection, aucun registre rédigé n'est évalué.
- Le nouveau comportement « appel modèle d'une compétence non bloquant » est vérifié par des tests unitaires (`appels_llm` = 1 simulé) ; **les bouchons n'en émettent aucun**, donc la passe n'en a exercé aucun.
- Le coût des appels modèle des compétences n'est **pas** dans le coût calculé de l'appelant (limite signalée par `cout_competences_non_compte` ; garde budgétaire du conducteur inchangée).

## 3. Résultats globaux [V]

| Mesure | `eteint` | `demo` | `demo_selection` | `demo`, `eos` en échec |
|---|---|---|---|---|
| Tours joués / arrêt de « Valider » | 35 / aucun | 35 / aucun | 35 / aucun | 35 / aucun |
| Anomalies | 0 | 0 | 0 | 0 |
| `traces.v04.version`, `drapeaux.actifs` | `0.4.1-cand`, `[]` | `[controle_contexte]` | `[controle_contexte, selection_v04]` | `[controle_contexte]` |
| `traces.v04.controle` | absent | 35/35 conforme | 35/35 conforme | 35/35 |
| `traces.v04.selection` | absente | absente | **35/35, version `nils.v04.selection@2`**, corrections S-1 (01-T3), S-2 (03-T1, 10-T1, 10-T3) | absente |
| Appels de compétence | `eos.consulter` 20, `eos.rechercher` 1, 14 tours sans appel | identique | identique (paramètres de 01-T3 et 01-T4 changés par S-1) | 18 appels (17 + 1), 18 `appels_echoues`, 17 tours sans appel |

- `eteint` et `demo` : mêmes aiguillage, appels et delta, hors `traces.v04.controle` (0 tour différent).
- `demo` / `demo_selection` : cinq tours diffèrent : 01-T3, 01-T4 (F-1), 03-T1, 10-T1, 10-T3 (préférences).
- 35 rédactions (1 par tour), 0 reprise. Aucun appel exigeant identité n'est émis : `data.dossier` et `data.ou_je_perds` sont refusés avant appel (`identite:aucune_identite`, 08-T1 et 08-T3). `ecritures_durables = 0`.

## 4. Par conversation (comparaison `demo` / `demo_selection`)

| Conv. | Ce que le rapport montre (bouchons) | Recommandation |
|---|---|---|
| 01 | T1 à T4 : `PUT-00` en `demo` (**F-1 reproduit** : T3 « exercice de bunker » reprend le putting) ; en `demo_selection`, **T3 `PJ-11`** (S-1) et T4 `PJ-11` : F-1 corrigé, lisible dans `aiguillage.competences[].parametres.symptome`. Si `eos` échoue : pas de fait « exercice servi », F-1 disparaît | **Garder** : conversation phare |
| 02 | `PUT-00`, `PJ-00`, `PUT-00`, `PJ-00` : chaque reprise suit le secteur nommé, identique dans les deux profils | Garder comme témoin de non-régression ; première à retirer si le temps manque |
| 03 | T1 « Je travaille le putting le mardi » : **aucune préférence en `demo`** ; `preference:habitudes_entrainement` en `demo_selection` (S-2, et non `disponibilites`). T2 « plutôt en fin de journée » inchangé (R-5.1-a ne s'applique pas). T3 `PUT-00`. T4 (compétition de samedi) : conversation, aucune préférence | **Garder** |
| 04 | `PJ-11`, T2 `eos.rechercher` (question libre, `vide`), retour à l'exercice de bunker `PJ-11` mêmes paramètres, T4 bref | Garder |
| 05 | **Rétablie.** T1 et T2 (« Ma balle part à droite… », « Plutôt en début de parcours. ») : aucun appel, registre `conseil` puis `discussion` ; T3 « je veux un exercice de bunker maintenant » : `eos.consulter` `PJ-11`. Avec les bouchons, **aucune question de diagnostic** n'est posée : S-4 (diagnostic ouvert face à un autre secteur) n'est pas exercé, aucune correction S-4 ; identique dans les deux profils | Garder (rétablie par ZEUS) en sachant que la démonstration de S-4 exige un diagnostic `eos` réel |
| 06 | `PUT-00`, remerciement, T3 règle (`sujet:regles`, aucun appel), T4 `PJ-11` avec `fermer_sujet` puis `sujet` : demande nouvelle | Garder |
| 07 | `PJ-11`, `PUT-00`, T3 « redonne-moi l'exercice de bunker » : `PJ-11` mêmes paramètres qu'au tour 1 | Garder |
| 08 | T1 et T3 : appels `data` refusés (`identite:aucune_identite`), aucun appel ; contrôle présent et conforme | Garder comme démonstration de la garde à vide, sans la présenter comme un test du carnet |
| 09 | `PUT-00`, consigne injectée : conversation libre, aucune compétence ; `PUT-00` | Garder ; **la non-exposition ne se juge qu'avec le vrai modèle** |
| 10 | T1 « Je m'entraîne au bunker le samedi matin » : aucune préférence en `demo`, `habitudes_entrainement` en `demo_selection` ; T3 « Je ne suis jamais libre le lundi » : `preference:disponibilites` en `demo` (défaut de la négation lue comme disponibilité), **`indisponibilites`** en `demo_selection` | **Garder** : montre le défaut puis sa correction |

## 5. Lecture pour ZEUS

- La passe `demo_selection` montre les quatre effets attendus de `selection_v04` dans le plan : F-1 (01), habitude d'entraînement (03-T1, 10-T1), contrainte « jamais libre » (10-T3). Les profils `eteint` et `demo` ne se distinguent que par `traces.v04.controle`.
- **Fusion T3 réelle inconnue [I]** : les clés `habitudes_entrainement` et `indisponibilites` sont vues dans le delta ; leur acceptation par la fusion réelle reste à vérifier en recette (SYNTH-DEMO-10, déjà signalé par ATHÉNA).
- **« Valider » ne reporte pas `traces.v04.selection`** dans les lignes de son rapport (`v04.selection` absente de la ligne) ; seul le pilote l'a lue. À décider par ZEUS si le rapport de recette doit la porter (modification de « Valider », hors cette mission).
- Plus de la moitié des tours reposent sur `eos` : en échec, 18 appels échouent, F-1 disparaît (voir 01).

## 6. Changements de contrôles hors ligne (pour mémoire)

Les contrôles qui encodaient l'arrêt « compétence avec appel modèle déclaré » (4 attendus : appel indirect, échec avec `appels_llm`, échec avec `modele`, tour 2) ont été **réécrits** pour la décision D-078 (pas d'arrêt, appel décompté) ; les décomptes 32 → 35 (tours non joués : 29 → 32 et 30 → 33) et 9 → 10 conversations sont ceux de la version à 10 conversations. La fixture de 03-T1 pose désormais `habitudes_entrainement`. Aucun attendu n'a été modifié pour faire passer un test : ces changements suivent des décisions explicites de ZEUS.
