# 23 — Branchement du graphe putting, v1 « éclaireur » (16/11/2026)

## Décisions de Kris
- GO branchement du putting (16/11, 21:21 et 21:30), après vérification de la règle d'intention à blanc et correction des deux bugs de fil (clé de session Edge Function, tuiles fantômes front).
- Compte de test unique : le compte Fanzone de Kris. Pour tous les autres joueurs, rien ne change.

## 1. L'interrupteur (fait, EOS)
Migration `kg_reglage_branchement` :
- Table `kg_reglage` (une ligne) : `graphe_secteurs_actifs = ['putting']`, `comptes_test = ['[UUID-MASQUE]']` (uuid Fanzone de Kris, celui que porte `conv` = `fz-<uuid>__<joueur>`). RLS activée, aucun accès anon/authenticated.
- Fonction `kg_graphe_actif(p_membre_id, p_secteur) → boolean` (security definer, stable).
Vérifié : `kris+putting → true`, `autre+putting → false`, `kris+petit_jeu → false`.

## 2. Principe de la v1
Le graphe est consulté **dans le sous-workflow « Conseil de jeu » uniquement** ([ID-WF-CONSEIL-MASQUE], v0.23 publiée), seulement quand :
- le joueur est dans `comptes_test`, et
- la fiche retenue par la compréhension est du secteur `putting`.

Correspondance déjà en place côté graphe : chaque nœud symptôme porte `attributs.fiche` = code `conseil_fiches` (PUT-00 … PUT-17) — le code de fiche EST l'identifiant du symptôme. Aucune nouvelle détection à construire.

Intention passée à `kg_consulter` (v1, approximation assumée) : `sentrainer` si l'action décidée est `exercice` (ou si le message demande un exercice), sinon `comprendre`. La règle d'intention complète (Jev → `kg_intention`) reste la référence de mesure à blanc ; son câblage dans la chaîne est la v2.

## 3. Modifications n8n (Conseil de jeu v0.23 → v0.24)

### a) « Contenus » (postgres) — +4 champs dans `p.j`, +1 colonne
Champs ajoutés au JSON construit dans l'expression :
- `membre` : uuid extrait de `$('Demande').first().json.conv` (`/^fz-([0-9a-f-]{36})/`),
- `secteur` : `$('Décider').first().json.fiche?.secteur`,
- `symptome` : `$('Décider').first().json.fiche?.code`,
- `intention` : `'sentrainer'` si `action === 'exercice'` ou message demande un exercice, sinon `'comprendre'`,
- `kg_questions` : `etat.kg?.questions || []` (ids `Q-…` déjà posées),
- `kg_causes` : causes retenues — si la compréhension dit `reponse_a_la_question_de_la_fiche` (`r1`/`r2`…) et que `etat.kg?.reponses` du tour précédent existe, les `causes` de la réponse choisie, cumulées avec `etat.kg?.causes`.

Colonne ajoutée :
```sql
(select case when (p.j->>'symptome') is not null
             and public.kg_graphe_actif(p.j->>'membre', p.j->>'secteur')
        then public.kg_consulter(p.j->>'intention', p.j->>'symptome',
               (select nullif(array_agg(x), '{}') from jsonb_array_elements_text(p.j->'kg_causes') x),
               (select nullif(array_agg(x), '{}') from jsonb_array_elements_text(p.j->'kg_questions') x),
               p.j->>'membre')
        end) as graphe
```

### b) « Préparer la rédaction » (code) — le graphe commande le fond
- `dossier.graphe = C.graphe` quand présent (sinon absent — aucun changement pour les autres joueurs).
- Une règle ajoutée au contrat : « Si « graphe » est présent, il commande le fond de ta réponse. S'il donne une action « question », c'est cette question-là que tu poses, dite à ta façon, avec ses réponses comme choix. S'il donne une cause, une action ou un exercice, ce sont eux que tu retiens, plutôt que ceux des autres sources. Ses règles (« regles ») s'imposent, notamment ce qu'il interdit de conclure. »
- `graphe` repassé dans la sortie du nœud pour « Sortie conseil ».

### c) « Sortie conseil » (code) — l'état du dialogue graphe
Quand `Pr.graphe` existe :
- `etat.kg = { questions: (anciennes + [graphe.question_id si action=question]), causes: kg_causes du tour, reponses: graphe.reponses (pour relier la réponse du joueur au tour suivant) }`.
- `graphe_utilise: true` dans la sortie journalisée (`proto_conseil_journal.sortie`) pour le banc.

### Ce qui ne change pas
- « Décider », « Comprendre », « Vérifier », la relecture, le journal : intacts.
- Branche « Sortie question » (question d'entrée de la fiche) : intacte — les questions d'entrée des fiches et du graphe coïncident par construction (`attributs.question_entree`).
- Tous les joueurs hors `comptes_test` : `graphe` vaut null, dossier et contrat strictement inchangés dans leur effet.

## 4. Retour arrière
- n8n : republier la v0.23 (`[UUID-MASQUE]`).
- EOS : `update kg_reglage set graphe_secteurs_actifs = '{}'` (l'interrupteur coupe tout sans toucher au workflow).

## 5. Après publication
Banc des 5 situations en chaîne complète sur le compte de Kris : temps complet, tokens, orientation, qualité, continuité — comparé aux mêmes situations sans graphe (interrupteur coupé).

## Limites assumées de la v1 (pour la v2)
- Intention approchée par l'action du Conseil, pas encore par `kg_intention` (Jev) — mesurée à blanc en parallèle.
- Seules les questions d'entrée et une étape de départage sont suivies dans `etat.kg` ; les chaînes de plus de deux questions s'appuient sur le cumul `causes`/`questions` et restent à éprouver au banc.
- Le niveau joueur, lieu, index, matériel ne sont pas encore passés à `kg_consulter` (paramètres prévus, null en v1).

---

## Journal du branchement (16/11/2026, soirée)

Versions publiées du Conseil de jeu (`[ID-WF-CONSEIL-MASQUE]`) :
- **v0.24** `f931a000` — branchement initial (2 nœuds « Préparer le graphe » / « Injecter le graphe », colonne `graphe` dans « Contenus », état kg dans « Sortie conseil »).
- **v0.24.1** `3431b462` — correctif `from p` manquant dans la colonne graphe (la consultation faisait échouer « Contenus » → repli agent).
- **v0.24.2** `a1bf5908` — appariement de la réponse du joueur par texte normalisé (la compréhension rend le texte, pas r1/r2) ; garde : une question du graphe déjà posée n'est jamais reposée.
- **v0.24.3** `d1672c5d` — l'état kg se lit et s'accumule depuis `etat_prec` (journal) : « Décider » reconstruit `etat` et laissait tomber `kg`.
- **v0.24.4** `bfb7971b` — la colonne graphe joint consigne/critère/variantes de `kg_exercice` ; règle rédacteur : l'exercice du graphe se donne avec sa consigne, chiffres compris, jamais un autre.

**Validation en prod (compte de Kris, 21:57–22:00)** :
« ils passent près du trou » → cause C-PUT-ATTENTES retenue, explication, pas de question reposée (5,7 s) ; « tu as un exercice ? » → EX-PUT-23 désigné (5,4 s) ; « donne-moi un exercice pour ça » → consigne EX-23 restituée fidèlement (10 putts à 4 m, repère ~2/10 quel que soit l'index, critère sans jugement). Chaîne complète symptôme → départage → cause → exercice sourcé : **fonctionnelle**.

**Retour arrière** : republier v0.23 `d42c06b7` ou vider `kg_reglage.graphe_secteurs_actifs`.

## Reste à faire
- Banc des 5 situations en chaîne complète (temps, tokens, orientation, qualité, continuité), graphe actif vs coupé ; un tour à 12,1 s observé pendant les essais, à surveiller.
- v1.1 : servir les repères chiffrés du graphe aux questions de chiffres (intention `chiffres` → repère EX-23 et consorts).
- v2 : intention par `kg_intention` (Jev) au lieu de l'approximation par l'action ; niveau/lieu/index/matériel passés à `kg_consulter` ; élargissement des comptes de test puis des secteurs (petit jeu).
