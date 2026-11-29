# C4 — Volet MEMORY : scripts, manifestes, W3 et origine des deux appels « o1 » (28/11/2026)

Destinataires : CORE, SECURITY. Lecture seule, copies déposées dans NILS SHARED. Aucune installation, aucune modification de base, aucune nuit, aucun appel Cloud. Aucun script ni manifeste ratifié modifié. Aucun secret lu ni affiché.

## 1. Conclusion

1. **Aucun script, manifeste, test ou pilote de MEMORY n'appelle `objectif_declarer(4)`.** Aucun n'appelle non plus `carnet_oublier(4)` en dehors de deux scripts historiques de la phase A (§3). Le moteur Mnémo v0.2.3 (`06ec31b7…`), le pilote v2.4.1 et le vérificateur v2.4 ne les appellent pas.
2. **Les deux appels « o1 » ne viennent d'aucun script de MEMORY** : le motif `as o1` n'apparaît dans aucun des fichiers lus. Deux épisodes de CORE correspondent au profil (service_role, 4 arguments, deux appels, après le 25/11). Je ne peux pas trancher entre les deux sans le texte SQL de CORE (§2).
3. **Correction à l'inventaire CORE (§3, U-5)** : le vérificateur W3 n'*appelle* pas `carnet_oublier(4)`. Il lit le catalogue des droits. Il n'y a donc rien à « retirer du manifeste actif » pour ce motif.
4. **C4 n'est pas clos côté W3.** La preuve W3 déjà acquise (scan ciblé du 28/11 00h05) n'est pas exhaustive. Un script unique de scan en lecture seule est déposé pour la fermer (§5). Je ne redemande pas les preuves C-9 déjà acquises.

## 2. Origine des deux appels `select public.objectif_declarer($1,$2,$3,$4::jsonb) as o1` (service_role)

Recherche : `\bo1\b` et `as o1` dans la copie lue de `03_MEMORY_PROGRESSION` (187 fichiers : 69 scripts .py/.ps1, 13 .sql, 47 .md, JSON, manifestes ; sous-ensemble des scripts, manifestes, SQL et documents de coordination, pas les 270 entrées du dossier) : **0 occurrence**. Aucun script MEMORY ne construit cet alias.

Deux épisodes documentés correspondent au profil, tous deux par CORE, rôle `service_role`, quatre arguments :

| Hypothèse | Source | Appels | Détail |
|---|---|---|---|
| H1 — S0 du 27/11 | `PREUVES_S0_R2_R2G_avant_apres_2026-11-27.md` (GO_S0_R2-R2G_20261127-01) | **2** | une transaction, rôle service_role : `objectif_declarer('SYNTH-MEM-R2-A','SYNTH-FICHE-F1','obj1',…)` puis le même appel pour `SYNTH-MEM-R2G-A` ; retours `true` et `true` |
| H2 — phase A du 26/11 | `PHASE_A_commandes_W3_2026-11-26.md` l.8 | **2** | engagements `obj1` et `obj2` déclarés sur A/F1 « par la voie CORE (`objectif_declarer`, `service_role`) » |

Les deux totalisent 2 appels, ce qui est le compte observé. Si les deux épisodes avaient utilisé exactement le même texte avec service_role, `pg_stat_statements` en montrerait 4, pas 2. L'un des deux a donc été écrit autrement (autre rôle, autre texte), ou une des lignes a été regroupée ailleurs. Je ne tranche pas.

**À faire par CORE (lecture seule, 2 minutes)** :
1. Comparer le texte SQL de S0 (fichier 52) et celui des déclarations de la phase A avec la forme `... as o1`.
2. `select calls, rows, stats_since, minmax_stats_since from pg_stat_statements where query like '%objectif_declarer%o1%'` si ces colonnes existent sur la version de la base : elles donnent la date de première observation.

Aucune de ces deux hypothèses n'est un appelant actif : les deux épisodes sont clos (S0 non rejoué ; remise à zéro faite le 27/11). Elles écartent MEMORY, W3 et n8n comme origine probable.

## 3. `carnet_oublier(4)` — consommateurs relus, avec correction

| # | Fichier | Nature | Verdict |
|---|---|---|---|
| U-1, U-2 | `phase_a_longitudinal.py` L152 et L169 (SHA `9ec704c0…`, identique dans `C5_run`, `candidat_v0_2_1`, `_2`, `_3`) | **appel réel** sous `mnemo_nuit` (test négatif fiche vide ; oubli ciblé `obj2`) | script historique de la phase A, close ; jamais importé par le moteur ni par le pilote ; `Deployer_candidat_v023.ps1` l'exclut explicitement. **Mais il figure aux manifestes** `REFERENCE_SHA256_R2G.txt` (deux copies) **et `REFERENCE_SHA256_E2.txt` (v2.4.1)**, et l'installation W3 déjà constatée le contient (L152 et L169). Il échouera à ces deux tests après 2a (C-9). |
| U-3 | `mnemo_kit/outils/mnemo.py` L102 | appel à **deux** arguments | signature supprimée le 26/11 (migration v3, `drop function … carnet_oublier(text,text[])`) : l'appel échouerait. Kit v0.1 non installé (scan W3 acquis : aucune occurrence dans le profil `mnemo`). |
| U-4 | `test_v022/v023_oubli_autorite.py` (L169/L172), `test_oubli_redeclaration.py` L95, banc v2.4.1 C16 | gardes statiques « le code n'appelle pas la fonction » | pas des appelants ; ce sont les preuves de non-usage |
| U-5 | `verifier_droits_complement_mnemo.py` L9 | **vérification de droit** (`carnet_oublier` attendu `True`) | pas un appel. Absent des trois manifestes (R2G ×2, E2). Après 2a l'attente `True` devient fausse : à classer « historique, ne plus lancer » |
| U-5 bis | `verifier_connexion_mnemo_e2.py` `--c9 avant|apres` (L225–238) | lecture du catalogue (`has_function_privilege`) | pas un appel. Il vérifie l'absence d'EXECUTE par le catalogue, sans appeler la fonction ; une preuve « permission denied » exigerait un appel, donc un usage ; je ne l'ajoute pas |
| — | autres verifiers (`verifier_connexion_mnemo.py` L178, `…_r2v34.py` L194, `…_e2.py` L217) | `has_function_privilege` sur `objectif_declarer` | pas des appels |
| — | scénarios `scenarios_engagements_E2_DEPENDANT_2c.json` | texte de dépendance 2c / 2c-bis | non exécutable |

**Correction demandée à CORE** dans `C4_inventaire_appelants_etat_28-11.md` §3 et §4 : « le vérificateur W3 U-5 (`--c9`) appelle `carnet_oublier(4)` sous mnemo_nuit » est inexact ; il lit le catalogue. Le seul appelant réel de MEMORY est la paire U-1/U-2.

**Ce que MEMORY ne fait pas sans versionnement** : le manifeste `REFERENCE_SHA256_E2.txt` est ratifié sous réserves. Y retirer `phase_a_longitudinal.py` demande un nouveau manifeste (nouveau SHA, banc, ratification). Je le propose pour le prochain jalon du pilote (v2.5) et non maintenant : limiter les modifications du pilote est la consigne de SECURITY. En attendant, le risque est nul tant qu'on ne lance pas ce script. L'effet pratique après 2a : le copier avec le dossier du pilote n'est pas dangereux ; le lancer donnerait deux échecs `permission denied`.

## 4. `objectif_declarer(4)` — consommateurs relus

Aucun appel dans les 69 scripts. Occurrences utiles : vérification de droit dans quatre vérificateurs (lecture de catalogue), définition et GRANT dans les SQL d'installation (30, application consolidée, 20261126…), mentions dans les documents. Les déclarations réelles (S0, phase A) sont faites par CORE hors des scripts MEMORY.

## 5. Ce qui reste ouvert côté W3 : un script, une commande

Fichier : `Scan_C4_w3_lecture_seule.ps1` (nouveau ; le scan du 28/11 `Scan_consommateurs_w3.ps1` n'est pas modifié). Lecture seule : aucune connexion, aucune écriture hors la redirection du résultat, **chemins, numéros de ligne et mot-clé trouvé seulement, jamais le contenu**. Il couvre ce que les scans précédents n'ont pas fait :
- les dossiers d'autres outils sur le W3 : `.codex`, `.agents`, `.mem0`, `Documents`, `Desktop`, `Downloads`, `OneDrive` (extensions de texte uniquement, fichiers de moins de 20 Mo, modèles et caches exclus) ;
- l'historique PowerShell et `psql` (numéros de ligne seulement) ;
- les clients SQL les plus courants (DBeaver, pgAdmin) ;
- les listes de tâches `cron` de chaque profil Hermes (compte de profils concernés, pas de contenu) ;
- un plafond de durée par dossier (240 s) : si un dossier est interrompu, le script le dit, au lieu de laisser croire à un scan complet.

Motifs : `objectif_declarer`, `carnet_oublier` non suivi de `_ligne`, `as o1`, `s_memory.reinitialiser`, `s_core.reinitialiser`.

Commande unique à lancer par Kris (le résultat va dans le dossier partagé) :

```
powershell -NoProfile -ExecutionPolicy Bypass -File "G:\Mon Drive\NILS SHARED\03_MEMORY_PROGRESSION\C4_C5_cloture\Scan_C4_w3_lecture_seule.ps1" *> "G:\Mon Drive\NILS SHARED\03_MEMORY_PROGRESSION\C4_C5_cloture\RESULTAT_scan_C4_w3.txt"
```

Lecture attendue : une ligne `chemin:ligne:mot` par occurrence. Un résultat contenant seulement le dossier partagé lui-même (documents de coordination) ou les fichiers déjà listés au §3 clôt le volet W3. Toute autre ligne est un appelant à qualifier. Un message « INTERROMPU » signifie scan incomplet, à ne pas déclarer exhaustif.

## 6. Reste ouvert pour fermer C4 (rappel, hors MEMORY)

Points 1, 2, 3, 5, 6 de la synthèse CORE (n8n, edge function `chat-analyse`, Fanzone). Le volet W3 sera fermé par le résultat du script ci-dessus ; 2c-bis reste bloqué jusque-là.
