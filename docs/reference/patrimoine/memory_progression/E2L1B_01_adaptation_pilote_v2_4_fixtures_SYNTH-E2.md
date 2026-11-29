# E2 / Lot 1 bis — Adaptation du pilote v2.4 aux fixtures SYNTH-E2 (27/11/2026, 23:10)

Statut : **préparation, rien n'est construit, installé ni exécuté.** Lecture seule du code (dossier `C5_run`) et de la base EOS Recette. Aucune modification de base, aucune nuit, aucun appel Cloud. D0-v1 inchangé. Destinataires : CORE et SECURITY.

## 1. USAGE (ce que cela change)

Pour exclure les anciennes fixtures R2, R2G et FICHE-CORE de `mnemo_v_tours` **sans perdre les preuves**, le pilote doit d'abord pouvoir travailler sur SYNTH-E2. Aujourd'hui il ne le peut pas : son préfixe, ses fiches, son scénario et sa table d'autorisation sont écrits en dur pour R2 et R2G. Le passage tient en **six remplacements dans un seul fichier** (le pilote), plus une nouvelle référence de manifeste. Le moteur Mnémo (candidat v0.2.3) n'a **aucune** dépendance à un préfixe : il n'est pas touché.

Conséquence voulue : après le lot 1 bis, le pilote v2.3 ne trouvera plus aucun tour (il s'arrêtera), et les sept nuits R2G ne seront plus rejouables en base. Leurs preuves restent intactes (tours, carnets, journaux, registre d'ordre, qualifications ; seule la vue les masque). La régression du v2.3 reste rejouable **dans le banc d'essai** sans base.

## 2. Dépendances résiduelles R2 / R2G relevées (pilote v2.3, 22 791 octets, SHA-256 `9c6a447a…2f79`)

| # | Ligne | Dépendance | Effet avec SYNTH-E2 | Traitement v2.4 |
|---|---|---|---|---|
| D-1 | 43-45 | `PREF` par défaut `SYNTH-MEM-R2` ; comptes `PREF-A`, `PREF-B` | Refus si le préfixe n'est pas SYNTH-… (accepté pour SYNTH-E2) mais comptes à créer sous ce nommage | Préfixe lu **dans le fichier de scénario** (haché), contrôlé par motif `SYNTH-E2-[A-Za-z0-9-]+` en exécution réelle |
| D-2 | 46, 137 | Fiches littérales `SYNTH-FICHE-F1/F2/F3` | **Bloquant** : la vue candidate exclut `fiche_id ~* '^synth-fiche'` ; SECURITY impose des UUID canoniques en minuscules ou `_compte` pour E2 | Fiches lues dans le scénario (UUID canoniques fournis par CORE) ; refus si une fiche correspond au motif d'exclusion |
| D-3 | 97 | `session_id like 'PREF-N%'` (concaténation SQL) | Nommage des sessions imposé `SYNTH-E2-N<k>` ; ne doit pas commencer par `s-e1-` ni `synth-e1-` | Requête paramétrée ; nommage vérifié par le pilote avant tout lancement |
| D-4 | 136, 162 | Scénario en dur : `OUBLIS_ATTENDUS` (F1/N4 « Joue le dimanche », F3/N4 « Joue le lundi »), `TEXTE_READMIS` « Joue le lundi. » avec empreinte `14e86984…` en commentaire | Sans objet pour E2 | Déplacé dans le scénario ; le scénario R2G est conservé **à l'identique** pour la régression du banc |
| D-5 | 172, 177, 189, 266 | Numérotation N1…N7 et préconditions R2G (S0, S1, S2, « cinq carnets R2G », rejeu 2) | Le jeu E2 aura ses propres nuits et préconditions | Préconditions par cas (`--cas`) définies dans le scénario, comparées par empreintes exactes (livrable E2M0-03, P-3) |
| D-6 | 283-284 | Table d'autorisation `(déterministe, SYNTH-MEM-R2)`, `(gemma, SYNTH-MEM-R2G)` | **Bloquant** : un lancement sur SYNTH-E2 est refusé par construction | Autorisation lue dans le scénario ; `gemma` sur SYNTH-E2 seulement sous GO de nuit ; `déterministe` conservé pour le banc |
| D-7 | 21-24 | Nom du manifeste `REFERENCE_SHA256_R2G.txt` codé dans le contrôle d'intégrité | Un manifeste v2.4 de nom différent serait ignoré | Nom porté par une constante unique ; manifeste v2.4 **distinct** (20 lignes, 17 fichiers inchangés avec leurs SHA-256 d'origine) |
| D-8 | 2-4, 13-14 | Docstring et textes de refus mentionnant R2/R2G | Cosmétique, mais trompeur dans un message d'arrêt | Mis à jour |

**Hors pilote (ne dépendent d'aucun préfixe)** : moteur `mnemo_v0_2_3_candidat.py` (`COMPTE="_compte"` seulement), `oubli_ligne.py`, `garde_sources.py`, `minimiser.py`, `consignes.py`. `verifier_connexion_mnemo_r2v34.py` ne contient aucun préfixe (il vérifie des signatures et des droits). `phase_a_longitudinal.py` contient `SYNTH-MEM-R2-N3` en dur, mais **n'est appelé ni par le pilote ni par le moteur** (0 référence) : conservé tel quel dans le manifeste, non lancé en E2 (voir aussi le dossier C-9).

## 3. Ce qui, dans la vue candidate, protège le futur pilote (relevés du 27/11)

- Vue actuelle : 54 tours visibles, tous synthétiques ; SYNTH-E2 : **0 tour**, aucun carnet ; membres non synthétiques : 0. Après le lot 1 bis la vue sera **vide** jusqu'à la création des comptes SYNTH-E2 : comportement voulu.
- Séquence des tours : dernière valeur **88**, prochaine **89**. Les ceintures d'identifiants de la vue candidate (41-88, 9 000 001-9 000 099, 9 100 001-9 100 099) n'atteignent donc pas les futurs tours E2 **tant qu'on n'insère pas d'identifiants explicites** dans ces plages. Marge réelle : **zéro** sur la borne 88 ; à noter pour CORE si la séquence est réinitialisée ou si des fixtures reçoivent des identifiants manuels.
- Règles de nommage SYNTH-E2 qui découlent de la vue candidate (à imposer dans le scénario et à contrôler par le pilote) :
  1. `membre_id` : `synth-e2-…` (la liste blanche est insensible à la casse) ;
  2. `fiche_id` : UUID canonique en minuscules ou `_compte` ; jamais `synth-fiche…`, `fiche-core…`, `synth-e1…` ;
  3. `session_id` : `SYNTH-E2-N<k>` ; jamais `s-e1-…` ni `synth-e1-…` ;
  4. identifiants de tours générés par la séquence (≥ 89) ou, si manuels, hors des trois plages exclues ;
  5. aucune valeur NULL dans `membre_id`, `fiche_id`, `session_id` (condition SECURITY : `coalesce(col !~* motif, true)`), sauf `fiche_id` NULL déjà exclu par la vue.

## 4. Cahier d'adaptation (extension minimale du v2.3, un seul fichier de code)

Compléments au cahier E2M0-03 (P-1 à P-5 inchangés) :

| # | Changement | Taille |
|---|---|---|
| P-6 | **Scénario externalisé** : un fichier JSON haché au manifeste porte préfixe, fiches, nuits, oublis attendus, textes de ré-admission, préconditions et autorisations (D-1 à D-6). Deux scénarios fournis : `scenario_R2G.json` (reproduit exactement les valeurs du v2.3, banc seulement) et `scenario_E2a.json` (SYNTH-E2, à valider avec CORE). | Moyenne |
| P-7 | **Contrôle de nommage** avant tout lancement réel : membre, fiche et session respectent les cinq règles du § 3 ; sinon arrêt avec la règle violée. | Petite |
| P-8 | **Requête paramétrée** pour le plafond par session (D-3) ; docstring et messages mis à jour (D-8) ; constante unique pour le nom du manifeste (D-7). | Petite |
| P-9 | **Refus explicite** si le scénario R2/R2G est choisi hors banc (détection : la vue ne montre plus de tour R2/R2G ; le pilote s'arrête avec le message « jeu archivé, preuves conservées »). | Petite |

Tests du banc (hors base, hors Cloud) à ajouter à ceux de E2M0-03 : (a) régression R2G byte-identique avec `scenario_R2G.json` ; (b) scénario E2 avec fiche `synth-fiche-x` : refus ; (c) session `s-e1-1` : refus ; (d) préfixe `SYNTH-E1` : refus ; (e) tour sans `fiche_id` : arrêt signalé ; (f) vue vide : arrêt « aucun tour » sans erreur de clé (le v2.3 lève aujourd'hui un `KeyError` sur `nuits[…]`, L284 : à corriger en message clair).

## 5. Ordre des opérations proposé (aucune n'est lancée)

1. CORE dépose les fixtures SYNTH-E2 (comptes, fiches UUID, sessions) **ou** en fixe le nommage ; SECURITY ratifie.
2. MEMORY produit le pilote v2.4, les deux scénarios, le manifeste v2.4 et le banc ; SECURITY valide **avant** installation.
3. Kris confirme que R2/R2G n'est plus rejoué (condition posée par SECURITY au lot 1 bis).
4. Lot 1 bis (vue) sous GO distinct, transaction annulée d'abord ; comptage 54 → 0 puis test d'un tour SYNTH-E2 visible.
5. Vérification Hermes sur W3, puis première nuit E2 sous GO de Kris.

Rien ne bloque 1 et 2 aujourd'hui. Ils n'attendent que le nommage des fixtures.

## 6. Points à trancher

- **CORE** : nommage définitif des fiches SYNTH-E2 (UUID générés par CORE, ou liste fournie) et qui crée les tours.
- **SECURITY** : accepter que le pilote refuse lui-même un nommage contraire à la vue (P-7) comme ceinture supplémentaire.
- **Kris** : confirmer que R2/R2G n'est plus rejoué (déclencheur du lot 1 bis).

## 7. Limites

Je n'ai pas lu le dossier installé sur W3 (`C:\NILS\mnemo\v0_2_3`), seulement la copie déposée dans NILS SHARED ; ses SHA-256 sont ceux de `REFERENCE_SHA256_R2G.txt`. Le scénario E2 est une proposition : il dépend du nommage des fixtures et du dossier de cas E2M0-01.
