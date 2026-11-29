# Lot 2e — protocole de l'essai annulé : réservation du préfixe « _ » (CORE, 28/11/2026)

**Statut : PRÉPARÉ, NON EXÉCUTÉ, NON RATIFIÉ.** Aucun essai sans ratification SECURITY du fichier et GO distinct de Kris. Aucune application persistante.

## 1. Fichier
`LOT2e_ESSAI_ANNULE_prefixe_reserve_NON_LANCE.sql` — SHA-256 `a03477991a48648c1de89be433cfc498ce5e1c52b797c72136042ec6073283f4`. Un seul bloc `DO`, terminé par une exception (résultat dans le message ; même forme que l'essai 2a, pas de `99_FIN`, pas de dépendance à E0). Analyse syntaxique SQL et PL/pgSQL : sans erreur (parseur PostgreSQL). Non joué.

## 2. Objet et contrat
Pièce P4 de l'ébauche L6 : `alter table public.nils_orch_tours add constraint nils_orch_tours_fiche_reservee_chk (voir « Révision r3 » ci-dessous : prédicat positif)`. Contrainte distincte du lot 2d (amendement A-2), compatible avec D7 de 2d (`_compte` reste acceptée). Retour arrière : `drop constraint` (testé dans l'essai).

Table de vérité du prédicat, évaluée en lecture seule sur la base le 28/11 (aucune écriture) : NULL accepté ; `_compte` accepté ; `_x`, `_`, `_COMPTE`, `_compte2` refusés ; `FICHE-CORE-A1`, `SYNTH-FICHE-F1`, un UUID accepté. **Limites assumées** : la chaîne vide et `' _compte'` (espace initial) sont acceptées : la réservation porte sur le premier caractère, pas sur la forme de l'identifiant.

## 3. État initial relevé en lecture seule le 28/11 (les mêmes conditions arrêtent l'essai)
57 tours ; fiche_id : 3 NULL, 3 `_compte`, aucune autre valeur commençant par « _ » (les 51 autres : UUID et FICHE-CORE-*, SYNTH-FICHE-F1/F2/F3) ; 64 contraintes dans `public`, la seule CHECK de `nils_orch_tours` porte sur `statut` ; aucun trigger utilisateur ; `id` généré : les fixtures utilisent `OVERRIDING SYSTEM VALUE` (ids 9200301-9200309, libres au 28/11), séquence 88 inchangée. Propriétaire `postgres`.
**Empreinte des contraintes de départ** : `69dde66c…` aujourd'hui, ou `379d73d7…` si le lot 2d est appliqué avant (le fichier accepte les deux et consigne laquelle) ; **l'empreinte après ajout n'est pas calculable sans exécuter** (`pg_get_constraintdef` produit le texte) : elle est « à constater » dans le message, jamais présentée comme attendue.

## 4. Séquence et critères
| Phase | Contenu | Réussite |
|---|---|---|
| Préconditions | 57 tours ; 64 contraintes ; empreinte 69dde66c ou 379d73d7 ; séquence 88 ; 0 valeur « _ » hors `_compte` ; 3 `_compte` / 3 NULL ; ids fixtures libres ; contrainte absente | sinon arrêt, aucune application |
| AVANT | insertion de `_x` acceptée (absence de réservation), puis retirée | acceptée ; sinon « défaut absent à expliquer » |
| Ajout | la contrainte est ajoutée dans la transaction | 65 contraintes ; validée ; lignes existantes inchangées (md5 des lignes hors fixtures identique) ; définition contient `_compte` |
| T1–T5 | `_compte` accepté ; `_x`, `_`, `_COMPTE`, `_compte2` refusés (23514, bonne contrainte) ; NULL accepté ; trois identifiants ordinaires acceptés | tous conformes |
| T6 | UPDATE vers `_x` refusé, vers `_compte` accepté | conforme |
| T7 | les 57 lignes d'origine inchangées (md5) ; séquence 88 | conforme |
| Retrait | fixtures supprimées, contrainte supprimée | empreinte des contraintes = valeur de départ ; lignes identiques |
| Fin | exception `RESULTAT_ESSAI_2E_PREFIXE_RESERVE` : rollback forcé | `verdict_essai = CONFORME`, `conditions_d_arret_declenchees = []` |

## 5. Verrous et effets
`ADD CONSTRAINT` prend un verrou exclusif sur `nils_orch_tours` jusqu'au rollback ; `lock_timeout 3 s` posé avant ; précondition : aucune session d'écriture (`pg_stat_activity`) ; si le verrou n'est pas obtenu : arrêt, relance hors activité, jamais avec un délai plus long. Effets non transactionnels : statistiques (`pg_stat_statements` +entrées ; ligne 21 sans objet), aucune séquence consommée (ids explicites), 0 trigger utilisateur, 0 publication, 0 pg_cron/pg_net (relevé ligne 23), aucun appel externe.

## 6. Avant / après et critères d'arrêt
Relevé commun + E1-13 v2 avant (conformes) et après (session distincte) : identiques hors ligne 20. Arrêt : une précondition fausse ; un test faux ; verrou non obtenu ; contrainte d'origine ≠ valeur après retrait ; fixtures restantes (9200301-9200399) ou 65 contraintes après rollback = **incident bloquant** (restitution immédiate, aucune correction manuelle, aucune relance). Ordre : après les essais 2a, 2b, 2d et avant L6 ; GO distinct.

## 7. Ce que l'essai démontre et ne démontre pas
Il démontre le comportement de la contrainte sur la table réelle et son retrait sans effet. Il ne démontre rien sur le conducteur, JEV, la portée compte (L6 P1/P3) ni sur les écrivains directs de `nils_orch_tours` hors W3/Fanzone : la contrainte refuserait leurs valeurs « _ » ; le relevé de ces écrivains n'est pas rouvert (périmètre fermé).


## Révision r3 (arbitrage CORE 28/11 03:46) — validation POSITIVE du format des identifiants de fiche
**Constat qui invalide la révision r2** : le prédicat par exclusions (`~ '^[^[:space:]_][^[:space:]]*$'`) accepte, vérifié en lecture seule sur la base le 28/11, 15 variantes à risque : espace de largeur nulle (U+200B), BOM (U+FEFF), trait d'union conditionnel (U+00AD), caractère de contrôle (BEL), « ＿compte » à pleine chasse, tiret insécable (U+2011), lettre cyrillique A, « É » latin, chiffre pleine chasse, emoji, séquences combinantes (NFD). Seuls les blancs POSIX sont refusés (U+00A0, U+2028, tabulation, CR, LF le sont aussi ici ; selon la locale ils ne le seraient pas tous). Une liste d'exclusions ne peut pas être exhaustive : r2 est **retirée**.
**Format légitime réel (faits)** : `recette_fiches_eos.fiche_id` est de type `uuid` ; les valeurs réelles présentes sont des UUID minuscules `e1a10000-…`, `e1b10000-…` ; le registre et P3 comparent l'identifiant en égalité stricte (sensible à la casse) ; `_compte` est la portée compte ; les identifiants de recette synthétiques sont `FICHE-CORE-*`, `FICHE-MEM-*`, `SYNTH-FICHE-*`. Une ligne historique volontaire (tour 9100015, session `s-e1-a-maj`, `E1A10000-…` en majuscules) teste la comparaison stricte.
**Prédicat positif (profil Recette)** :
```
check (fiche_id is null or (length(fiche_id) <= 64 and (
        fiche_id = '_compte'
     or fiche_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
     or fiche_id ~ '^(FICHE-[A-Z0-9]+(-[A-Z0-9]+)*|SYNTH-FICHE-[A-Z0-9]+)$'))) not valid
```
**Profil Production** (à ratifier séparément, hors périmètre de cet essai) : seules les deux premières alternatives (`_compte`, UUID minuscule) ; les identifiants synthétiques n'y ont pas lieu d'être.
**NOT VALID** : 56 lignes sur 57 sont conformes ; la 57e (tour 9100015) est en majuscules. Sans réécriture silencieuse, la contrainte est ajoutée `not valid` : elle contrôle les insertions et mises à jour futures, pas les lignes existantes. Sa validation complète exige une décision sur cette ligne (conserver comme fixture, ou la réécrire sous GO distinct) ; l'essai constate (T3e) que `validate constraint` échoue sur elle.
**Règles** : NULL accepté à la réservation, jamais comme portée d'écriture (P1 `with check (fiche_id is not null)` et refus `fiche_absente` dans les fonctions) ; aucune normalisation ; casse significative ; au plus 64 caractères ; `$` n'accepte pas de saut de ligne final en syntaxe PostgreSQL.
**Essai** (`LOT2e_ESSAI_ANNULE_prefixe_reserve_NON_LANCE.sql`, nouveau hash au manifeste) : T3d refuse exactement 35 valeurs (taille de la liste contrôlée par l'essai) (blancs, espaces parasites, tabulation, CR/LF, insécable, ZWSP, BOM, trait d'union conditionnel, BEL, pleine chasse, tiret insécable, cyrillique, accent latin, chiffre pleine chasse, chiffre arabe, combinants, emoji, U+2028, UUID majuscule, UUID à caractère hors hexadécimal, 64+ caractères) ; T3e constate l'échec de la validation sur la ligne historique ; la contrainte est ajoutée `not valid` (`convalidated = false` attendu) ; retrait et empreintes identiques à l'initial.
**Dépendance à la locale et limites** : le prédicat positif n'utilise ni `[[:space:]]` ni classe dépendant de la locale ; les plages `[0-9a-f]`, `[A-Z0-9]` sont ASCII par construction du motif, mais leur interprétation par le moteur de classement n'a été vérifiée que sur cette base (PostgreSQL 17.12, encodage UTF-8) ; à re-vérifier avec la même table de contrôle sur toute autre base avant ratification de production. Les variantes Unicode non listées sont refusées par construction (liste blanche), non par énumération.
