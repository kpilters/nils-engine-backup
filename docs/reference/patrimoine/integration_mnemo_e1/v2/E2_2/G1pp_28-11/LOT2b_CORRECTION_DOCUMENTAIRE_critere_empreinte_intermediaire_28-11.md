# Lot 2b — correction documentaire du critère « empreinte `corps_fonctions` intermédiaire » (28/11/2026)

Aucun fichier SQL modifié. Le fichier d'essai `LOT2b_TESTS_T1_T8_TRANSACTION_ANNULEE_apres_SECURITY.sql` (SHA-256 `5ce30088…`) reste tel que SECURITY l'a relu.

## Constat (verdict SECURITY §5.1)
Le §4.2 de `DOSSIERS_ESSAIS_ANNULES_28-11_r2.md` (SHA-256 `f6082fdd…`) liste parmi les critères d'arrêt de l'essai 2b : « empreinte `corps_fonctions` intermédiaire ≠ `c1eda0bc…` ». Le fichier d'essai ne calcule aucune empreinte après la correction du corps : ce critère n'est pas évaluable par l'essai.

## Correction retenue (première option du verdict : retrait du critère)
1. Le critère « empreinte `corps_fonctions` intermédiaire ≠ `c1eda0bc…` » est **retiré des critères d'arrêt** de l'essai 2b.
2. Il est remplacé par deux éléments qui existent réellement :
   - la **simulation en lecture seule** déjà reproduite par SECURITY le 28/11 : `corps_fonctions` avec le nouveau corps = `c1eda0bccd18ed2d1d46d0a72afd9943` (md5 du nouveau corps `f8dbb847c65d38ac10d7c8604d7b1ddb`) ; elle documente l'attendu **après application**, pas un contrôle de l'essai ;
   - le contrôle **après rollback** : `corps_fonctions` = `f1f214b98cfa8258a9d2f134967287fc`, identique à la référence initiale.
3. `c1eda0bc…` reste la valeur attendue au relevé **après application persistante** du lot 2b, sous GO distinct. Elle est « calculée par simulation, à constater », non établie par un essai.
4. Critères d'arrêt de l'essai 2b maintenus : un test APRÈS faux ; T1, T2 ou T5b vrais en phase AVANT (défaut N-1 absent : à expliquer) ; écart aux invariants du §4.2 du dossier ; erreur de permission (restituée, non corrigée en séance). Préalable : E0 conforme.
5. Compléments du verdict §4.2 et §4.3, à lire avec cette correction : la ligne 21 du relevé commun est **informative, jamais un critère d'arrêt** (attendu 2b : +1, peut être +2) ; l'essai 2b ne pose pas de `lock_timeout` (non bloquant, précondition « aucune session d'écriture » maintenue) ; T8c reste hors essai annulé.

## Portée
Document seulement. Le dossier `DOSSIERS_ESSAIS_ANNULES_28-11_r2.md` n'est pas réécrit : cette note le complète et prévaut sur son §4.2 pour ce seul critère. Un éventuel r3 du dossier pourra l'intégrer à la prochaine révision.
