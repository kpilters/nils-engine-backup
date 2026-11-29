# ADDENDUM 03 — C4 : verdict W3 final (MEMORY, 28/11/2026)

Auteur : MEMORY (préparation et tests hors base ; aucun accès base). Destinataires : CORE, SECURITY. Kris : GO.
Rapport brut v3 (non modifié) : `RESULTAT_scan_C4_w3_v3_20261128_020639.txt`, verdict brut **`COUVERTURE_V3 : INCOMPLETE`** (inchangé, voir §6).
Contraintes tenues : aucun scan, aucune v4, aucune écriture base, aucun REVOKE, aucun droit modifié, moteur v0.2.3 (sha 06ec31b7…) et pilote v2.4.1 inchangés, aucun appel Cloud, aucune preuve altérée, aucune écriture Hermes.

## 0. Conclusion

1. **Périmètre W3 : aucun appelant actif des anciennes signatures n'a été trouvé.** Le seul code qui les appelle réellement est `phase_a_longitudinal.py` (5 copies, historique, jamais planifié). Aucune tâche Windows, aucun cron Hermes, aucun profil ne le référence.
2. **Le verdict brut INCOMPLETE tient à une seule cause : `.deleted`** (le script v3 a traité ce dossier comme un profil et son `cron list` a échoué, code 2). Ce n'est pas un trou de lecture de fichiers. Je ne le requalifie pas en COMPLETE.
3. **Verdict argumenté MEMORY : « W3 acquis avec réserves nommées »** (§7). C'est une proposition à SECURITY, pas une ratification.
4. **Origine des deux `o1`** : l'hypothèse « S0 du 27/11 » est abandonnée au vu de la chronologie CORE (§5). MEMORY ne détient pas le texte SQL ; l'hypothèse H2 (déclarations CORE de la phase A, 26/11 ~18:03 UTC) reste une hypothèse.
5. **Neutralisation de `phase_a`** : procédure préparée (§4), **non exécutée**, GO distinct requis. Un point nouveau en §4.2 : le banc du pilote v2.4.1 hérite du fichier (`HERITES`) et 4 tests historiques l'importent, donc **ne pas modifier le contenu des copies** ; neutraliser par statut documenté (position CORE) ou par retrait d'exécution sur W3 uniquement.
6. **Erratum de ma propre analyse (§3.7)** : la qualification automatique de l'historique PowerShell a classé à tort des `Select-String` en « requête SQL ». Corrigé ici, sans v4.

## 1. Preuves acquises (faits)

| # | Fait | Source |
|---|---|---|
| P1 | 98 061 lectures, 33 sous-dossiers Hermes terminés, 0 interrompu, 0 refus d'accès | rapport v3 §1, §7 |
| P2 | 5 gros fichiers Hermes + 1 `.codex` lus avec `-LireGros` : 0 occurrence | rapport v3 §7 |
| P3 | 5 scripts ciblés CONFORMES au manifeste : moteur 06ec31b7…, phase_a 9ec704c0…, qualification_integree_r2 9c6a447a…, test_v023 50e64905…, verifier_connexion_r2v34 77c4a523… | rapport v3 §3 |
| P4 | 202 tâches Windows lues, 0 occurrence C4 | rapport v3 §4 |
| P5 | `hermes cron list` code 0 pour default, argos, iris, maat, mnemo, ptah, thot ; dossier cron INCHANGÉ | rapport v3 §6 |
| P6 | Historique PowerShell : lignes 836/837, 880, 891, 914, 915, 916, 1145, 1151, 1178 qualifiées mécaniquement (§3.6) | rapport v3 §5 |
| P7 | `pg_stat_statements` EOS Recette (CORE, 28/11) : 1 entrée `o1`, `service_role`, `calls = 2`, `stats_since = 2026-11-26 18:03:18 UTC` | CORE, C4_RAPPORT_CONSOLIDE §1 |
| P8 | 0 occurrence de `as o1` dans 187 fichiers MEMORY, 185 workflows n8n, 1 288 fichiers W3 (v2) | CORE, même rapport |
| P9 | Les 5 copies de `phase_a` ont le même sha 9ec704c0… (archives, MEMORY, W3) | CORE §3 et rapport v3 |
| P10 | 17 `.pyc` cpython-314 de `C5_run/__pycache__` lus par MEMORY (chaînes extraites) : 0 occurrence de `objectif_declarer`, `carnet_oublier`, `as o1`, `phase_a_longitudinal`. Horodatages internes 25/11 17:46 à 26/11 13:18 UTC. Les 7 `.pyc` cpython-313 non lus | MEMORY, cette session |
| P11 | `Deployer_candidat_v023.ps1` L9–10 exclut `phase_a` du déploiement | lu |

## 2. Qualification des occurrences

### 2.1 `.deleted` (profiles et racine Hermes)
- **Fait** : `hermes … cron list` sur `.deleted` → code 2, pas de dossier cron. `profiles\.deleted` contient 1 fichier, 0 éligible à la lecture, pas de dossier cron.
- **Fait (documentation Hermes)** : les noms de profil sont alphanumériques plus `-` et `_` ; un nom commençant par `.` n'est pas un nom de profil valide ; `profile delete` supprime le dossier du profil. Aucun document ne décrit `.deleted`.
- **Qualification** : **dossier d'archive très probable, pas un profil opérationnel** (nom invalide, absence de cron, contenu = 1 fichier non éligible). **Non prouvé** : son contenu n'a pas été lu. Confirmation définitive = Kris lit le nom de ce fichier (pas son contenu) ; sinon réserve R-1.
- **Effet** : seule cause de `cronOk=false`, donc du verdict brut INCOMPLETE.

### 2.2 Occurrence Ptah (`profiles/ptah/Claude outputs/PLAN_EXECUTION_ARCHITECTURE_CIBLE_v1_2.md:87`, `objectif_declarer`)
- **Fait** : fichier `.md` dans un dossier de sorties de Claude. Même famille que `Downloads\PLAN_EXECUTION_ARCHITECTURE_CIBLE_v1_3.md:87` (v2), déjà qualifié documentaire (ADDENDUM 02). Les sauvegardes de journal Hermes (lignes 138, 171, 278) sont aussi documentaires.
- **Qualification** : **documentaire** (plan d'architecture). Contenu de la ligne non relu par MEMORY ; qualification fondée sur le type de fichier, le dossier et la ligne identique en v1_3. Un `.md` n'est exécuté par aucun planificateur.

### 2.3 Six tâches Windows de contexte
`\Hermes_Gateway`, `\NILS Calendrier mensuel 1`, `\NILS Calendrier mensuel 2`, `\NILS Calendrier quotidien`, `\NILS_Merite_Jeudi`, `\NILS_Merite_Vendredi` (état Ready).
- **Fait** : aucune des 6 ne contient d'occurrence C4 (0 sur 202). Le contenu de leurs actions n'a pas été affiché.
- **Inférence (non prouvée)** : Gateway = démarrage de l'atelier Hermes ; calendriers et Mérite = scrapers/imports sans lien avec Mnémo. Dépendances indirectes possibles : la Gateway lance les agents Hermes, dont les crons ont été listés (P5, 0 motif). Un script appelé indirectement par un agent dépasserait ce que la chaîne tâche → commande montre : couvert par la lecture des 33 sous-dossiers Hermes (P1) et non par la lecture de chaque script métier.
- **Qualification** : **hors périmètre C4, sans lien démontré**.

### 2.4 Exclusions et erreurs d'inventaire non intégrées au compteur final
| Élément | Nature | Traitement |
|---|---|---|
| 71 fichiers secrets Hermes + 1 `.codex` | chemins listés, jamais lus (volontaire) | **Exclusion justifiée** (secrets). Risque résiduel R-2 |
| 1 point de réanalyse non suivi (`cache\pnpm\store\v11\projects\902e795e…`) | cache de paquets | Exclusion justifiée, R-3 faible |
| Inventaire `C:\NILS` plafonné à 400 fichiers (`venv_mnemo` l'a saturé) | **erreur d'inventaire** : les 5 scripts ciblés ont été vérifiés par hash direct, pas par l'inventaire | Non intégré au compteur ; R-4 |
| Types hors 21 extensions lues | exclusion de conception | R-5 |
| Console v2 non vue par MEMORY | trace manquante | v2 conservé, rapport original intact (sha 0c14ae89…) ; R-6 |

### 2.5 Pas de confusion avec les relances postérieures au v3
Après le v3, Kris a retapé les deux commandes `phase_a` : **les deux ont échoué avant exécution** (script absent du dossier courant). Ces nouvelles entrées d'historique sont **postérieures** au scan v3 et distinctes des lignes 836/837. Elles ne prouvent ni n'infirment rien sur les lancements historiques. Aucune connexion base n'a pu en résulter.

### 2.6 Historique PowerShell : lignes 915 et 916, et lancements 836/837
- **836 et 837** : forme « lancement probable » `phase_a_longitudinal.py --de 1 --a 3` et `--de 4 --a 7`. **Probables lancements historiques**, sans horodatage (PSReadLine n'en a pas), **non prouvés comme réussis**. Ils correspondent aux deux étapes de la phase A de la nuit du 26/11 décrites dans `PHASE_A_commandes_W3_2026-11-26.md` ; la concordance est temporelle et documentaire, pas une preuve d'exécution. Seul le lot `--de 4` atteint `carnet_oublier` (L169, `k == 4`), ce qui est compatible avec l'appel unique observé (`carnet_oublier(4)` `mnemo_nuit` ×1).
- **914** : commande `Copy-Item` mentionnant `phase_a` (copie du fichier vers W3).
- **915 et 916** : mentions dont le premier mot est masqué par le script (longueurs 69 et 53, aucun indicateur de secret). Elles suivent la copie 914. **Nature non établie** (contrôle ou lancement lié à la copie). Ne pas conclure davantage ; aucun contenu exposé.

### 2.7 Correction de classification (`Select-String`)
Le classifieur du script v3 (`^(select|psql)\b`, insensible à la casse) a étiqueté `requete_ou_psql` les lignes 880, 891, 1145, 1151, 1178 dont le premier mot est **`Select-String`**, c'est-à-dire des **recherches dans des fichiers**, pas des requêtes SQL. **Correction : ces 5 lignes sont des commandes de recherche de fichiers.** 880, 891, 1145 et 1178 portent un indicateur `secret_possible` : leur contenu n'est ni affiché ni transmis. Pas de v4 ; le défaut est consigné ici.

## 3. Risques résiduels (nommés)

| Id | Risque | Gravité | Fermeture |
|---|---|---|---|
| R-1 | `.deleted` non lu (archive probable) | faible | Kris donne le **nom** du fichier ; ou SECURITY accepte la qualification |
| R-2 | 72 fichiers secrets non lus | faible, volontaire | accepté ; n8n/secrets hors C4 (note secrets n8n chez SECURITY) |
| R-3 | 1 point de réanalyse non suivi | très faible | accepté |
| R-4 | Inventaire `C:\NILS` plafonné | faible | 5 scripts vérifiés par hash direct |
| R-5 | Extensions non lues (hors 21) | faible | accepté, nommé |
| R-6 | Console v2 non vue | faible | v3 couvre le même périmètre en plus large |
| R-7 | Texte SQL exact des `o1` non archivé | nul sur le risque, non prouvable | baseline CORE `calls = 2` à relire avant 2c-bis |
| R-8 | Appels dynamiques hors W3 (2 workflows Fanzone, `chat-analyse`) | à fermer **hors W3** | CORE/Antigravity, pas MEMORY |

## 4. Procédure de neutralisation de `phase_a_longitudinal.py` — PRÉPARÉE, NON EXÉCUTÉE

**Prérequis** : GO distinct de Kris + ratification SECURITY du traitement. Aucun REVOKE, aucun droit, aucune base.

### 4.1 Inventaire des cinq copies et références

| Catégorie | Chemin | État |
|---|---|---|
| Copie déployée W3 | `C:\NILS\mnemo\v0_2_3\phase_a_longitudinal.py` | conforme manifeste (mtime 26/11 21:31 UTC), listée aux manifestes W3 (`REFERENCE_SHA256_R2G.txt` L10, `SHA256_deploiement.txt` L9) |
| Copie de travail MEMORY | `C5_run/phase_a_longitudinal.py` | working copy |
| Archives | `C5_run/candidat_v0_2_1/`, `_v0_2_2/`, `_v0_2_3/` | preuves historiques |
| Références manifestes (lecture seule) | `pilote_v2_4/pilote_v2_4/REFERENCE_SHA256_E2.txt` L10 ; `C5_run/deploiement_w3/REFERENCE_SHA256_R2G.txt` L10 ; `C5_run/deploiement_w3_v2_3_a_valider/REFERENCE_SHA256_R2G.txt` L10 | **jamais modifiées sans versionnement** |
| Dépendances d'import / test | `test_v023_oubli_autorite.py` L7 (import ; `P.modele_deterministe` L89, 100, 247, 254) ; `test_v022_oubli_autorite.py` L7 ; `test_oubli_redeclaration.py` L7 | importent le fichier |
| Dépendance banc | `pilote_v2_4/banc/banc_non_regression_v2_4.py` L8 : `phase_a_longitudinal.py` dans `HERITES` (copié dans l'espace du banc 202/202) | **nouveau point** |
| Fonction équivalente | `qualification_integree_e2.py` L268 et `qualification_integree_r2.py` définissent leur propre `modele_deterministe` | indépendant de phase_a |

### 4.2 Stratégie (alignée sur la décision CORE « historique, ne plus lancer »)
- **Principe** : ne **jamais** modifier le contenu d'une copie (le hash est une preuve historique, la copie W3 est dans le manifeste ratifié, le banc en hérite, 4 tests l'importent).
- **Copies archivées (3), copie MEMORY, références manifestes** : **aucune action**. Statut documentaire « historique — ne plus lancer ».
- **Copie W3 déployée** : deux options, au choix de SECURITY :
  - **N-A (recommandée)** : aucune modification du fichier ; statut documentaire + note d'usage dans un **nouveau** document ; le risque est nul tant que le script n'est pas lancé (module `mnemo_v0_2` absent de `C:\NILS\mnemo\v0_2_3`, à vérifier). Après le lot 2a (C-9) l'appel L169 échouera de toute façon par permission.
  - **N-B** : sur W3 uniquement, **déplacer** (non supprimer) le fichier vers `C:\NILS\mnemo\v0_2_3\_historique\` : le manifeste W3 (`SHA256_deploiement.txt` L9) ne serait plus conforme, donc exige un **nouveau manifeste versionné** (jalon pilote v2.5), pas une retouche. À ne faire qu'à ce jalon.
- **Imports/tests** : tant que le fichier reste en place dans les copies de travail, rien ne casse. En N-B, `test_v023` (import) ne doit pas être lancé depuis le dossier W3 déployé (il ne l'était pas : tests exécutés dans `C5_run`).

### 4.3 Contrôles avant / après (si GO N-B ou note d'usage)
1. **Avant** : `Get-FileHash -Algorithm SHA256` des 5 copies = `9ec704c0154aae0d2435d73ab343a261eb784534ba9337a0ae6014ec273bff1a` ; hash des 3 manifestes ; hash `mnemo_v0_2_3_candidat.py` = `06ec31b774cc9a4cbdc7965dc03fe88612bf2965587b8a2fbca2e86df3cfc59b`.
2. **Après** : mêmes hashs pour tout ce qui ne bouge pas ; en N-B, le fichier déplacé a le même hash dans son nouvel emplacement ; manifestes originaux inchangés (hash identiques) ; nouveau manifeste versionné à côté.
3. **Non-régression hors base** : `test_v023_oubli_autorite.py` depuis `C5_run/candidat_v0_2_3/` ; banc 202/202 (référence historique, pas validation du futur contrat C5) ; aucun accès base ; aucune sortie vers `EOS`.
4. **Retour arrière** : restauration depuis NILS SHARED (copie `C5_run/candidat_v0_2_3/phase_a_longitudinal.py`) vers l'emplacement W3, vérification du hash, nouveau contrôle des manifestes.
5. **Interdits pendant l'opération** : aucune exécution du script, aucune ouverture de connexion, aucune écriture Hermes.

## 5. Coordination CORE

### 5.1 Origine des deux appels `select public.objectif_declarer($1,$2,$3,$4::jsonb) as o1` (service_role)
- **Chronologie CORE (fait)** : `stats_since` = 26/11 18:03:18 UTC ; 1re écriture de nuit `mnemo_nuit` 18:05:38 ; oubli ciblé de `obj2` 18:09:51. Le bloc S0 du 27/11 (00:57:16 UTC) est un `do $d$…$d$` exécuté par `postgres` et n'est pas compté ligne à ligne ; si S0 avait utilisé le même texte, le compteur serait de 4, il est de 2.
- **Réexamen de mon hypothèse « S0 = origine »** : **abandonnée** (antérieur de 6 h 54 min à S0). Ma lecture précédente ne datait pas l'entrée `pg_stat_statements`.
- **Hypothèse H2 retenue** (CORE, non prouvée au niveau du texte) : déclaration de `obj1`/`obj2` de la phase A du 26/11 par la session CORE, sous `service_role`. MEMORY confirme de son côté : les fichiers MEMORY ne contiennent pas `as o1` ; la phase A MEMORY dit « par la voie CORE ». **Hors périmètre MEMORY** : seul CORE peut comparer le texte SQL / journal de session.
- **Mon rôle** : ne pas affirmer l'origine au-delà de H2 ; baseline `calls = 2` à relire avant tout GO 2c-bis.

### 5.2 `mnemo_v_tours` : écart entre définition documentaire et vue déployée
- **Constat CORE (fait)** : la vue vivante n'a **aucun** `coalesce` ; seuls les tours `'_compte'` y figurent (40 lignes) ; les tours à `fiche_id` NULL (9000009, 9000010, 9100012) n'y figurent pas.
- **Constat MEMORY (fait, fichiers source)** : `coalesce(t.fiche_id,'_compte')` figure dans `00_APPLICATION_CONSOLIDEE_ATOMIQUE.sql` L51/53, `31_R2_v3_3_RETOUR_ARRIERE_v2/v3_NON_APPLIQUE.sql` L96–106, `34_R2_v3_3_BANC_DIFFERENTIEL_*` ; ces fichiers sont **marqués non appliqués** ou à blanc. L'écart vient donc de fichiers source non appliqués, non de la base vivante : **mon « fait A » (NULL lu comme `_compte`) était vrai du SQL source et faux de la base**. Je le corrige : à ne plus invoquer comme comportement déployé.
- **Impact sur mon document 04 (`PORTEE_COMPTE`)** : lecture A (NULL = `_compte`) **non fondée sur la base vivante** ; seule la lecture « `_compte` explicite » l'est. Je n'écris pas de nouveau contrat. Correction documentaire à intégrer au contrat unifié CORE ; doc 04 reste en l'état (trace) et cet addendum le supersede sur ce point.

### 5.3 C5
En attente du **contrat unifié CORE** (JEV-C5-M2 + contributions MEMORY). Aucun contrat autonome, aucune modification du moteur ni du pilote. Mnémo n'aura aucune hypothèse NULL=`_compte`.

## 6. Verdict brut v3 (non modifié)
`COUVERTURE_V3 : INCOMPLETE` provient de `cronOk=false` pour `.deleted` (§2.1). Il est conservé tel quel dans le rapport, le script v3 (sha c0fe945b…) et ce document. Aucun COMPLETE n'est déclaré.

## 7. Verdict argumenté sur le périmètre W3
**Proposition MEMORY : acquis avec réserves nommées (R-1 à R-6), 0 appelant actif trouvé.**
- Pour : 98 061 lectures, 0 interruption, 0 refus ; 202 tâches, 0 occurrence ; 7 profils Hermes `cron list` sans motif ; scripts ciblés conformes ; seul appelant réel = phase_a historique ; 17 `.pyc` lus propres.
- Contre / limites : `.deleted` non vérifié, secrets non lus, inventaire plafonné, appels dynamiques hors W3 non résolus (R-8).
- **Ce que ce verdict ne dit pas** : rien sur Fanzone/n8n (hors W3), rien sur le texte SQL des `o1`, rien sur l'absence d'appel futur.

## 8. Conditions pour que SECURITY statue
1. Accepter la qualification de `.deleted` (ou obtenir le nom du fichier de Kris).
2. Accepter les exclusions justifiées (§2.4) comme réserves, sans les compter dans le compteur.
3. Choisir N-A ou N-B pour la copie W3 de `phase_a` (§4.2).
4. Acter l'erratum `Select-String` (§2.7) et l'erratum « fait A » (§5.2).
5. CORE : fermer R-7/R-8 (texte `o1`, 2 workflows Fanzone, `chat-analyse`) avant 2c-bis.

## 9. Actions restantes et GO
| Action | Porteur | GO requis |
|---|---|---|
| Ratifier le verdict W3 proposé | SECURITY | oui |
| Nom du fichier `.deleted` (facultatif) | Kris | non |
| Exécuter la neutralisation `phase_a` (N-A ou N-B) | W3 / Kris | **GO distinct** |
| Lot 2a (C-9 retrait `carnet_oublier` pour `mnemo_nuit`) | CORE | GO Kris + SECURITY |
| Lot 2c-bis (REVOKE des deux pour `service_role`) | CORE | **bloqué** jusqu'à C4 clos, R-7 relu, R-8 fermé |
| Contrat C5 unifié | CORE (+ JEV-C5-M2) | MEMORY attend |
| Hermes journal/registre | CORE (réconciliation centralisée) | projet plein, lignes préparées non écrites |

MEMORY se met en attente du verdict SECURITY, des arbitrages CORE et du GO opérationnel.
