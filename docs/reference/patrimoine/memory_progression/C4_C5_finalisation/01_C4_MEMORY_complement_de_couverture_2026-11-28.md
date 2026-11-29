# C4 — MEMORY — Complément de couverture (28/11/2026)

Statut : lecture seule. Aucun SQL, aucune écriture en base, aucun appel Cloud, aucune nuit. Ne remplace pas `C4_MEMORY_inventaire_W3_et_scripts_origine_o1_2026-11-28.md` (conservé tel quel) : il le complète.

## 1. Conclusion
1. **Dans le dossier `03_MEMORY_PROGRESSION`, un seul script exécutable peut encore produire un appel réel à une ancienne signature : `phase_a_longitudinal.py`** (4 copies, sha256 `9ec704c0154aae0d…`, identique dans les manifestes R2G v2.3 et pilote v2.4). Il appelle `carnet_oublier(4 arguments)` (L152, L169). Il n'appelle pas `objectif_declarer`.
2. **Aucun fichier lu ne contient `as o1`.** L'origine des deux appels `objectif_declarer(4) … as o1` (service_role) n'est donc **pas établie** côté MEMORY. Éléments transmis à CORE au §6.
3. **Fait nouveau** : `mnemo_kit/outils/mnemo.py` (kit v0.1, 25/11) contient `select public.carnet_oublier(%s,%s)` (2 arguments, signature supprimée par le rejeu du 26/11). Il ne peut plus aboutir ; il n'est pas l'origine des appels `o1` (pas d'alias, mauvaise signature).
4. **Aucune preuve de couverture W3 n'existe** tant que le scan v2 n'a pas été exécuté par Kris. Rien n'est présenté ici comme preuve de ce qui se trouve sur le W3.

## 2. Méthode et chiffres (à relire, pas à croire)
- Lus intégralement : **353 fichiers texte** du dossier (hors le sous-dossier `C4_C5_cloture` produit hier par MEMORY) + **63 membres** de 5 archives `.tgz` extraites à part.
- Types : py 104, ps1 4, sql 35, md 126, txt 11, json 61, diff 6, tgz 5, sha256 1.
- **115 fichiers** contiennent au moins un des mots `objectif_declarer`, `carnet_oublier(_ligne)`, `reinitialiser` (mot-clé large, la majorité sont des documents ou des tests).
- Fichiers `.py`/`.ps1` contenant `carnet_oublier` ou `objectif_declarer` (14) : voir §3.
- **Écart avec « 270 entrées » de CORE : non réconcilié.** Mon décompte (353 + 63) n'est pas le sien ; je ne sais pas ce que CORE a compté (fichiers, dossiers, ou un filtre). À demander à CORE (§6).
- **Exclusions réelles** : 8 fichiers `.pyc` stagés (bytecode). Test sur chaînes imprimables : `mnemo_kit/outils/__pycache__/mnemo.cpython-313.pyc` contient 3 occurrences (même contenu que `mnemo.py`) ; les 7 autres : 0. Les `.pyc` ne sont donc ni lus comme code ni ignorés. (Le résumé précédent annonçait 17 ; le décompte stagé actuel est 8.)
- Les archives `.tgz` n'ont pas été comptées comme « entrées » séparées : leurs membres ont été lus un par un.

## 3. Appelants exécutables (py / ps1)
| Fichier | Nature | Ancienne signature atteignable ? |
|---|---|---|
| `C5_run/phase_a_longitudinal.py` (+ copies candidat_v0_2_1/2/3) | script de phase A, **exécutable** | **oui** : `carnet_oublier` 4 args (service ou mnemo_nuit selon DSN) |
| `C5_run/candidat_v0_2_{1,2,3}/test_*oubli*.py` | tests sur base simulée | non (aucune base) |
| `C5_run/deploiement_w3/verifier_connexion_mnemo_r2v34.py`, `C5_run/verifier_droits_complement_mnemo.py` | vérification de droits (lecture catalogue / `has_function_privilege`) | non (ne les appellent pas) |
| `pilote_v2_4/pilote_v2_4/verifier_connexion_mnemo_e2.py`, `qualification_integree_e2.py` | pilote v2.4.1 | non (le pilote n'appelle jamais `carnet_oublier` 4 args : test C16) |
| `pilote_v2_4/banc/banc_non_regression_v2_4.py` | banc (L315 : C16) | non (assertion de non-appel) |
| `C5_run/deploiement_w3/Scan_consommateurs_w3.ps1` | scan v0 | non (motif de recherche) |
| `mnemo_kit/outils/mnemo.py` | kit v0.1 historique | appel 2 args : **signature supprimée**, échec garanti |
| Rejeu SQL `REJEU_COMPLET` L33, L559 | 3 args `objectif_declarer`, rôle postgres, données synthétiques | autre groupe pg_stat (postgres ×3) |

## 4. Conditions pour que `phase_a_longitudinal.py` s'exécute encore
Il faut simultanément : (a) lancement manuel `python .\phase_a_longitudinal.py --de N --a M` ; (b) `MNEMO_DSN` valide + `pgpass.conf` ; (c) `import mnemo_v0_2 as M` résolu (modules voisins) ; (d) tours `SYNTH-MEM-R2-N1..N7` présents en base ; (e) rôle autorisé à exécuter `carnet_oublier(4)` : aujourd'hui `mnemo_nuit` et `service_role`, jusqu'au lot 2a (C-9). Effet **réel** aujourd'hui avec `--de 4 --a 7` : oubli sur carnet synthétique A/F1 (`obj2`). Après 2a : refus de permission, aucune écriture (auto-neutralisation fonctionnelle, mais l'échec serait mal lu comme une régression).
Aucun planificateur, ni lanceur, ni `.bat`, ni appel depuis un autre script du dossier n'a été trouvé. Les tâches planifiées Windows et les profils Hermes ne sont pas visibles depuis ici : c'est le rôle du scan.

## 5. Neutralisation opérationnelle — préparée, NON réalisée
Ordre proposé (chaque étape demande GO de Kris et versionnement, aucun manifeste historique n'est modifié) :
1. Ne rien supprimer ni modifier : `phase_a_longitudinal.py` figure dans trois manifestes ratifiés (sha `9ec704c0…`). Toute modification changerait le hash et casserait les preuves.
2. Après le scan et le lot 2a : proposer un **nouveau manifeste** (pilote v2.4.2 ou jalon documentaire) qui ne liste plus ce script, et déplacer une copie vers `archives_non_executables/` avec sa preuve de hash. Les anciens manifestes restent intacts comme preuves historiques.
3. Garde de lancement possible (hors scripts ratifiés) : un `LISEZMOI_NE_PAS_EXECUTER_phase_a.md` à côté, sans toucher au fichier.
4. Contrôle post-neutralisation : le banc (C16) continue de passer et `pg_stat_statements` n'augmente plus `carnet_oublier(4)`.

## 6. Pour CORE : identifier les deux appels `o1`
- Aucun fichier MEMORY ne contient `as o1`. Les appels psycopg de MEMORY n'ont pas d'alias.
- Texte pg_stat : `select public.objectif_declarer($1,$2,$3,$4::jsonb) as o1`, rôle service_role, ×2, depuis le 25/11 16:32 UTC. Forme paramétrée côté serveur ; ne discrimine pas le client.
- Corroboration seulement : la déclaration S0 du 27/11 (PREUVES_S0 : un appel pour R2, un pour R2G, `service_role`, retours true/true) **correspond en nombre (2) et en rôle** ; son texte SQL exact est à comparer à `o1`. La phase A (26/11) ne déclare pas via cette voie (« engagements obj1/obj2 déclarés par la voie CORE »).
- À faire par CORE : comparer le texte SQL de S0 avec `o1`, vérifier `stats_since`, et dire si le 25/11 16:32 précède S0 (si oui, S0 ne peut pas être l'origine d'appels antérieurs).
- À demander : définition de « 270 entrées ».

## 7. Preuves intactes
Manifestes R2G v2.3 et pilote v2.4.1, `scenario_E2a.json`, moteur `mnemo_v0_2_3_candidat.py` (06ec31b7…), banc 202/202 : non modifiés. Empreintes recalculées ce jour :
- mnemo_v0_2_3_candidat.py 06ec31b774cc9a4cbdc7965dc03fe88612bf2965587b8a2fbca2e86df3cfc59b
- qualification_integree_e2.py 9ee0ec9d07c3212c48abd25b4b1d40d4fcae6f085b03d5f88c7a3b2a9677dc13
- verifier_connexion_mnemo_e2.py 822e2181f47cf4de226a4be869da74303dd74d11c4fe63447dccc98b45853640
- scenario_E2a.json 13f900569e364440d641611ef1bf4281b4a0dbe70fc6ebcf27f7d79caa058642
- banc_non_regression_v2_4.py d14bce4a821943bea200df3e0ee5336c6fa6761543e48570931ac453d6948ce0
- mnemo_kit/outils/mnemo.py 79e7c8ccd22bdd060524f6928c6a61c7bbaad3c65289304c62c367943f1042ce
