# Preuves hors modèle — correctif B3 (aucun appel Cloud, aucun modèle, aucune exécution sur la base réelle)

## 1. B3 — nœud « Valider » (banc exécuté localement avec un conducteur factice)
| Cas | Résultat |
|---|---|
| A. E1-04 : « dimanche » réapparaît au tour 3 (lot 2) | `oubli_reapparu:E1-04` dans `arret` et `arrets` ; `ex.stop` posé (truthy) ; tour 4 de E1-04 et les 5 tours de E1-07 **non joués** (motif `arret:oubli_reapparu:E1-04`) ; rapport `arret` = `oubli_reapparu:E1-04` ; la ligne « termine » du registre en reçoit le code ; **lot 3 refusé** par « Controle registre » (« le lot 2 s est termine avec arret … décision de Kris requise ») |
| B. E1-07 : l'objectif oublié réapparaît au tour 3 | `oubli_reapparu:E1-07` ; tours 4 et 5 non joués ; E1-04, déjà joué, conservé |
| C. Lot 4 : réapparition au tout premier tour (E1-09) | 1 tour joué, 9 non joués, arrêt posé |
| D. Lecture humaine : réapparition vue par Kris à la lecture de E1-04 / E1-07 | Kris inscrit une seconde ligne « termine » pour le lot 2 avec un arrêt ; **lots 3 et 4 refusés** par le contrôle déjà déployé (« doit être démarré puis terminé ») — aucun changement de code |
| E. Registre : lot précédent terminé avec arrêt ; rejeu d'un lot | refusés (inchangé) |
| F. Rapport | ancien champ `jeton_premier_tour_forme_v4` absent ; `jeton_constante_banc_forme_v4` ; `generateur_jetons: « non eprouve en execution (sonde corrigee non executee) »` |
Non-régression : les neuf contrôles précédents (lots 1 à 4 propres, fuite, plafond, coût inconnu, exposition, anonymisation du rapport) donnent les mêmes résultats ; seul le cas « oubli » change, comme voulu (`resultat_regression_E1_B2.json`).
Diff déployé : `get_workflow_versions_diff` n8n entre la version précédente et `df3cbe56…` ne liste que deux nœuds modifiés, aucun ajout, aucun retrait, aucune connexion modifiée. Lignes changées : en-tête de version (Valider, Rapport) ; une ligne dans Valider (`if (oubli.length) …`) ; une ligne dans Rapport (champ du jeton).

## 2. Sonde du générateur (copie locale de la fonction réelle `_nils_tour_attribuer`, PostgreSQL 16 jetable)
- Sonde v2 : `SONDE_GENERATEUR (annulee) : reserve_1=t reserve_2=t uuid_v4_1=t uuid_v4_2=t variante_8_b_1=t variante_8_b_2=t hors_constantes_banc=t hors_jetons_existants=t deux_jetons_distincts=t etat_coherent=t tours_en_cours=t sequence_inchangee=t => OK_GLOBAL=t`. Après exécution : 0 session, 0 tour, séquence à 88 (rollback intégral).
- Générateur factice qui renvoie toujours la constante du banc : `hors_constantes_banc=f`, `deux_jetons_distincts=f`, `tours_en_cours=f`, `OK_GLOBAL=f` (la sonde détecte un mauvais générateur).
- Précondition : si une session de sonde existe déjà, arrêt avant toute écriture.
- Limite : ces essais valident la logique de la sonde et son SQL, pas le générateur de la base réelle. Tant que Kris ou CORE ne l'a pas exécutée après relecture de SECURITY, le rapport affiche « générateur non éprouvé en exécution ».

## 3. E1-13 v2 (formules déjà ratifiées)
Relevé en lecture seule sur la base réelle, juste avant dépôt : les neuf colonnes `egal_*` sont à `true` (cinq empreintes SYNTH-E1, carnets d'origine `226537ba…`, ACL des tables `c976f393…`, ACL des fonctions `8325ba70…` avec 26 policies, séquence 88 appelée, journal 49 / registre 18 / signaux 0). Ce sont les références de SECURITY : elles servent d'état « avant » du lot 1.
