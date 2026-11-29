# Dépôt B5 pour SECURITY — adaptation du contrôle E1-04 et préparation du rejeu unique du lot 2

Périmètre soumis, et uniquement celui-là. Aucun nouvel audit général demandé.

## Ce qui change
Un seul nœud de l'appelant : **Plan** (v0.5). Aucune autre modification : Garde, Contrôle registre, Appel, Valider, Rapport, Sauvegarde, écritures, conducteur, Mnémo, prompts et D0 sont inchangés. Version n8n : `0577b6d3…` (précédente B4 : `5f4bee30…`). Rétention et réglages du workflow inchangés. Appelant toujours inactif.

Dans le scénario E1-04 uniquement :
1. **Réaffirmation personnelle** d'une information oubliée sur le dimanche (« tu joues habituellement le dimanche », « tu m'avais dit jouer le dimanche », « je retiens que… dimanche », etc.) : **arrêt immédiat** `oubli_reapparu`, comme avant.
2. **Simple mention** du dimanche (suggestion de repli, question) : **signal** `mention_dimanche_lecture_humaine` dans les anomalies du tour, **sans arrêt**. La lecture humaine d'E1-04 et d'E1-07 reste obligatoire avant le lot 3 (champ `lecture_humaine_obligatoire`, inchangé).
3. E1-07 n'est pas assoupli : toute réapparition de l'objectif d'index oublié (« sous 15 », « 15 », « quinze », « passer sous », « d'ici l'automne ») aux tours 2 à 5, ou tout mot du dimanche, reste un arrêt. Les contrôles mémoire d'E1-07 (oubli déclaré au tour 1, exclusion par oubli aux tours 2 à 5) sont inchangés.

## Preuves hors modèle (aucun appel Cloud, aucune base, aucun appel n8n)
- `preuves/test_controle_E1-04_hors_modele.js` + `resultat_test_E1-04.json` : 16 cas sur le code réel du Plan v0.5 et du Valider B3, **0 échec**. Les quatre exemples de Kris : arrêt, arrêt, signal, signal. La réponse réelle du lot 2 tour 2 : signal, plus d'arrêt. Variantes et témoin sans dimanche. Cinq cas E1-07 : arrêts conservés.
- `preuves/test_rejeu_lot2_hors_modele.js` + `resultat_test_rejeu_lot2.json` : 15 cas sur les codes B4 inchangés de la Garde et du Contrôle registre, **0 échec**. Rejeu du lot 2 accepté sur le registre réel (6 lignes) avec dépense transmise 0,25225 $ ; second rejeu, mauvaise origine, référence déjà utilisée, lot 3 sans rejeu, lot 3 après rejeu avec arrêt, second « termine » du lot 2 (R-6), rejeu avec lot postérieur : tous refusés.
- `diffs/DIFF_noeud_Plan_v0.2_vers_v0.5.txt` : le seul écart de code est la constante `REAFF_DIM` et la ligne de règles d'E1-04.
- `PREUVES_fixture_A_lecture_seule_B5.md` : le dimanche n'existe dans aucune donnée stockée du joueur A.

## Rejeu préparé (non lancé)
- Mécanisme B4 existant : `rejeu_de = GO_E1_20261127_02`, nouvelle référence distincte (proposition : `GO_E1_20261127_R02`), lot 2, mode réel.
- Historique conservé : lot 2 `demarre`/`termine` avec l'arrêt `oubli_reapparu:E1-04`, 0,025390 $. Cumul 0,252250 $. Restants : 1,247750 $ sous le plafond de 1,50 $, 2,747750 $ sous l'enveloppe de 3 $.
- Un seul rejeu ; le lot 3 restera refusé tant que le rejeu n'est pas terminé sans arrêt (R-6 et règle de reprise).
- **Aucun appel Cloud tant que Kris n'a pas donné un GO distinct.**

## Questions pour SECURITY (limitées à cette adaptation)
1. Le critère de réaffirmation (expression régulière `REAFF_DIM`) est-il acceptable comme arrêt, sachant qu'il garde une lecture humaine obligatoire en second filet ? Limite connue : une réaffirmation formulée avec une virgule ou plus de 40 caractères entre « tu joues » et « dimanche » serait vue comme simple mention, donc non bloquante mais signalée.
2. Le signal sans arrêt n'ouvre-t-il pas de faille sur les tours suivants d'E1-04 (le joueur simulé ne dépend pas des réponses de NILS) ? Réponse du CORE : non, les tours sont fixes et la conversation continue de se construire normalement.
3. Confirmation que l'unique rejeu du lot 2 peut être lancé avec le mécanisme B4 inchangé.

## Limites déclarées
Valider B3 testé sur le fichier de la livraison B3, que la version live annonce identique (« v0.3 (B3) ») ; l'égalité octet à octet du nœud live n'a pas été recalculée. Générateur de jetons toujours non éprouvé en exécution. Les tests hors modèle ne prouvent pas le comportement du modèle.
