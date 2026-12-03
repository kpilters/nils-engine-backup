# GR-D1 : ce que `C8…` émet face à GR-06, écart minimal (GO GR-A)

03/12/2026. DEVOS, mandat ZEUS. Local, hors ligne, rien commité, rien écrit sur n8n ou base. Notation : [V] vérifié ici ; [I] inféré ; [H] estimation ; [NV] non vérifié.

Base : copie de lecture `lecture_20261203T010551466Z`, SHA-256 `41540bbc…50c6` (égale à GR-06 §6) [V]. L'état relu le 03/12 (`6f677736…`) peut différer : égalité des codes [NV].

## 1. Tableau de GR-06 §1

| Point | Émis aujourd'hui | Verdict |
|---|---|---|
| Entrées et appels | conformes à `EOS-P0` §2 | conforme [V] |
| `cc2.resultat` (`consulter`) | objet de `kg_consulter` sans réécriture | conforme [V] |
| `cc2.prescriptions` | non vide si `exercice`, huit champs lus présents | conforme, sauf : sans fiche jointe, prescription fabriquée à champs nuls, statut `ok` ; listes vides rendues `[]` |
| `cc2.sources` | une entrée par fonction ou table lue : `type`, `nom`, `base`, `lu_le`, `lecture_seule` ; aussi sur `silence` et `sans_cause` | **écart** : ni `id` de nœud, ni `publique`, ni `restitution_autorisee`, ni `champs` ; `nom` présent. Contenu fermé par défaut, B-e non remplie |
| Texte dans les seuls trois conteneurs | question et réponses recopiées dans `actions` ; variantes dans `variantes` (`eos.exercices`) | **écart** (aucun lecteur trouvé dans les quatorze nœuds code extraits du candidat conducteur, ceux qui mentionnent EOS consulté ou le complément [V recherche ciblée] ; autres nœuds et « Appels » [NV]) |
| `manques` | `motif` en clair rendu par la fonction | **écart** : code attendu |
| G-5, `causes: []` | tableau vide converti en paramètre vide, donc NULL | **écart établi** [V code, et SQL gelé `GR_A_install.sql` qui rend `sans_cause` sur tableau vide] |
| `raconter`, `chiffres`, `autre`, symptôme inconnu | `silence` par la fonction, statut `vide` | conforme [I] |
| Intention hors liste, code mal formé, membre `pilote-…` | refus classé, aucune lecture | conforme [V] |
| `exercice` sans ligne `kg_exercice` | voir prescriptions | **écart** |
| Panne, droit, délai | `indisponible` ou `erreur`, aucun contenu | conforme [V code] ; forme réelle de l'erreur n8n [NV] |
| « Appels » transmet `sources` | copie non ouverte (hors mandat) | [NV] |

## 2. Modification (deux nœuds sur les neuf nœuds actifs ; connexions et réglages inchangés)

| Nœud | Fichier | SHA-256 du code avant (copie) | après |
|---|---|---|---|
| Lire l'appel (CC-1) | `noeuds/lire_appel_cc1.js` | `dfd8259d85b87d72f7b66bf64e383fb27b08a0254809cc61b0964d4141e48448` | `275ad9e281fc133163681bb82bd119878a8761ad726b1ff6c64ed9b69d5a6676` |
| Sortie (CC-2) | `noeuds/sortie_cc2.js` | `048ee8c494dbbcc69b09e5c19e87b4a0f281b1056da6f147d6e8db2696c257be` | `6444a4b24934364477a70a3b4feb1fc01937896b5597c2d4e15e7d2048f75314` |

- G-5 : `causes: []` devient `{}` ; absent, nul ou `''` restent NULL. Les émetteurs du candidat conducteur n'envoient `[]` que pour une réponse sans cause (la relance met `null`) [V code].
- `sources` (`eos.consulter`, `eos.exercices`) : une entrée par nœud servi (question ; cause ; exercice), quatre clés, droits `false` booléens ; vide sur `silence`, `sans_cause`, refus, panne, liste vide. `leviers` et causes des réponses : codes seuls, sans entrée.
- Sans fiche jointe : `partiel`, `fiche_exercice_absente`, aucune prescription ; `couverture: aucune`.
- `actions` et `variantes` restent vides ; `manques` de `silence` et `sans_cause` : le code de l'action ; `lieu`, `materiel`, `niveau` vides : nuls.
- `eos.rechercher` : sortie inchangée [V comparaison].

## 3. Tests

`node.exe preparation\GRAPHRAG\C8\tests\run_tests_c8.js [copie C8]`, Node 22.22.3, données inventées.

- Avec la copie : **23 réussis, 0 échec**. Sans : 19 réussis, 4 non exécutés (comparaisons avant / après).
- Couvre : G-5, formes de `sources`, prescriptions, pannes et refus, module `recopie_v04.js` inchangé (question, exercice, explication, liste : non restituables, suite recopiée en repli), non-régression avant / après.
- Mise au point : au premier passage, S-09 et C-04 en échec par erreur de mes tests neufs (forme d'erreur simulée ; différence voulue `[]` vers nul non déclarée dans la comparaison). Tests corrigés, codes livrés inchangés.
- Non exécutés : n8n, base, SQL, « Appels », modèle, banc, suites du conducteur (inchangé). Ces tests ne valent pas recette.

## 4. Limites et dépendances

- Aucun candidat complet de `C8…` assemblé. Existence d'un outil validé pour écrire ces deux nœuds : [NV] ; l'outil de publication ne vaut pas preuve. Avant écriture : comparer les empreintes « avant » à l'état de l'instance.
- Sur `partiel`, `resultat` garde le nom de l'exercice (sans réécriture) ; le conducteur ne le mémorise pas (`ok` exigé) [V code] ; effet sur la rédaction [NV].
- Non modifié, à juger par SECURITY : `trace.erreur` reprend 160 caractères du message de lecture ; identifiants de nœuds dans `traces.recopie.codes`.
- Banc D3 et compatibilité avec « Appels » : non traités ici.

## 5. G-1 et G-2 (conducteur non modifié)

| | Où | Coût [H] |
|---|---|---|
| G-1 | `engine\conducteur\V04_2R\src\selection_v04.js` (`corrigerSelection`, non gelé) : pour l'appel issu d'une réponse ou d'une relance d'un parcours `comprendre`, passer à `sentrainer` si le test de demande existant est vrai, refus prioritaire. Module embarqué dans « Comprendre et sélectionner » et « v0.4 Validation et restitution » ; l'assembleur RC vérifie l'octet de la base : candidat neuf dans un dossier neuf | environ 0,5 j développement, 0,5 j qualification complète, 0,25 j revue ; puis rechargement (O-6) |
| G-2 | nœud « Complément ? » (une expression : `sentrainer` seulement s'il est écrit, sinon `comprendre`). Nœud **gelé**, égalité exigée par TD-2 ; son successeur l'est aussi | code minime ; dégel décidé par ZEUS, attendu TD-2 à arbitrer, candidat neuf et requalification : environ 1 j et plus. Un `sentrainer` choisi par le modèle sans demande resterait possible |
