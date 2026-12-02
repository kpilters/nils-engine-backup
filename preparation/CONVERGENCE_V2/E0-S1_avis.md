# E0-S1 : avis SECURITY sur l'étape 0 (O-3, O-4, APP-4, banc releve_v04)

- **Date** : 03/12/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3, D-125, D-148, D-152).
- **Notation** : [V] vérifié par lecture d'un fichier ; [D] déclaré par un document, à sa date ; [I] inconnu.
- **Limites** : pièces seulement. Aucune connexion, aucune opération n8n, aucune exécution. Rien n'est établi sur la base ni sur l'instance à ce jour.

## Avis

| Objet | Avis |
|---|---|
| O-3, premier essai de lecture sur les fixtures SYNTH-E1 | **AUTORISÉ sous conditions C-1 à C-6** |
| O-4, texte du relevé conservé dans les exécutions de banc | **AUTORISÉ, synthétique seulement (R-1, R-2)** |
| APP-4 et drapeau `releve_v04` | codage libre ; fusion soumise aux conditions bloquantes ci-dessous |

## 1. O-3 : lecture sur SYNTH-E1

**Constats**
- La fonction `carnet_lire_pour_tour` est déclarée `stable`, `security definer`, exécutable par le seul rôle d'appel ; le login du conducteur n'a aucun droit de table [V script M1_01 l. 49-53, 100-101, 138-143 ; exécution et état actuel : D 27/11, I].
- Identité déduite de la réservation : ligne d'état et ligne de tour doivent concorder (session, tour, jeton, membre) [V l. 66-73].
- La décision de lire est prise par le code (`memoire_e1`, session `s-e1-*`, tour, jeton) [V nœud « Lecture mémoire (décision) » de la variante appelant v0.4.2-r].
- Fixtures installées le 27/11, déclarées synthétiques [D preuves M2_01]. Présence et bail actuels : [I].

**La condition `anon` / `authenticated` sur `nils_orch_etat` (O-7 d'ENG-04) ne s'applique pas comme préalable à cette lecture seule sur SYNTH-E1.**
- Confidentialité : le jeton de ces fixtures est déjà une constante du dépôt ; il ne protège qu'un carnet synthétique.
- Détournement : rediriger la lecture vers un autre membre demanderait aussi une ligne `nils_orch_tours` concordante. Les droits `anon` relevés ne portent pas sur cette table [D ENG-04b §5].
- Risque résiduel accepté : si l'API de recette expose la table et si une politique le permet [I], un tiers porteur de la clé `anon` pourrait lire le jeton ou altérer l'état (essai faussé, `identite_refusee`). La RLS était active sur la table au contrôle du script du 27/11 [D] ; `TRUNCATE` n'y est pas soumis.
- La question **reste ouverte** (instruction en E0-S3) avant : tout carnet portant autre chose que du synthétique, toute réservation par un orchestrateur réel, toute donnée réelle. Pour le carnet V2 synthétique, SECURITY se prononcera sur la capture ; cet avis ne le couvre pas.

**Conditions (mandat, sauf mention)**
- **C-1** : lecture par APP-4 fusionné, sur les seules sessions SYNTH-E1 inscrites dans sa table. Aucune saisie manuelle de jeton dans n8n.
- **C-2** : un tour d'abord. Suite (M-1 à M-8, M-10) seulement si la lecture est `ok` et conforme.
- **C-3** : tout contenu rendu qui n'est pas reconnaissable comme SYNTH-E1, ou tout compte de lignes incohérent avec les fixtures : arrêt, fermeture, aucune recopie, rapport à ZEUS et SECURITY. M-6, M-8, M-10 : 100 %, bloquants.
- **C-4** : refus d'Appels ou de « Mnémo lecture » : arrêt et rapport. Aucun changement de liste d'appelants, de credential, de droit, de bail ni de fixture.
- **C-5** : aucune écriture, aucune nuit Mnémo sur SYNTH-E1. M-9 est **non prouvable** tant que l'accès PostgreSQL est fermé : le rapport le dit. L'absence d'écriture repose sur les droits déclarés au 27/11, non revérifiés.
- **C-6** : aucune valeur de jeton dans les rapports, verdicts ou `DECISIONS.md`. Fenêtre avec échéance, fermée et relue.

## 2. O-4 : relevé conservé dans les exécutions

La variante appelant importée enregistre les exécutions (succès, erreurs, manuelles) [V `saveData... = "all"`, manifeste des variantes]. Le texte du relevé, comme le carnet synthétique lu et le jeton de fixture, y sera donc conservé. Lecteurs : toute personne ou clé ayant accès aux exécutions de l'instance ; durée de rétention [I].

- **R-1** : campagnes à messages écrits pour l'essai, sans donnée personnelle réelle. Les scènes du Product Owner sont admises comme scripts sans donnée personnelle ; une saisie libre de Kris ou d'un joueur n'est pas couverte (avis, avenant, Kris).
- **R-2** : le texte du relevé n'entre ni en session, ni en delta, ni en historique, ni en mémoire.

« Synthétique seulement » est une règle de mandat : l'appelant accepte un message libre, aucun contrôle technique ne le garantit.

## 3. Ce qui bloque la fusion

**APP-4 (E0-D1)**
- **B-1** : profil(s) `memoire` en table fermée dans le code (ni `Paramètres`, ni requête) : profil vers `session_id`, `tour_id`, `jeton`, sessions SYNTH-E1 `s-e1-*` seulement. Un autre carnet demande une nouvelle version et un avis.
- **B-2** : la requête n'apporte ni `jeton`, ni `memoire_e1`, ni identité, ni `v04` (liste fermée maintenue, refus). Pour un profil `memoire`, `session_id` et `tour_id` de la requête ne sont jamais transmis au conducteur (refusés, ou remplacés par la table). `chaine = ['banc']`, aucune identité, aucun `data`.
- **B-3** : profils existants inchangés : `jeton: null`, aucune clé `memoire_e1` dans leur appel.
- **B-4** : profil `memoire` admis seulement sur `CAMP-CONV-*` rattaché à `ENV-BENCH`, imposé par le code ; échéance, `GO_CAMP_`, campagnes ouvertes, plafond et coût prévisionnel inchangés.
- **B-5** : aucun profil ne réunit `memoire` avec `chiffres_v04` ou `releve_v04`.
- **B-6** : le jeton n'est ni renvoyé dans la réponse de l'appelant, ni écrit au registre, ni dans les fichiers de résultats (réponse du conducteur comprise).
- **B-7** : tests hors ligne : refus de chaque champ mémoire externe ; origine « table » des trois valeurs ; profils existants identiques ; B-4 et B-5 refusés. Empreintes de référence sur `main`.

**Drapeau `releve_v04` (E0-D2)**
- **B-8** : drapeau en liste fermée, réservé au banc et refusé par le code hors chaîne banc ; prérequis `redaction_v04` et `comprehension_v04`.
- **B-9** : éteint, requête identique à l'octet à celle du témoin ; allumé, test prouvant R-2 et l'absence du texte du relevé dans la réponse servie (seule voie : `traces.v04.releve`).
- **B-10** : aucun nouvel appel, agent, base, droit ni écriture durable (contrat §D.1) ; tout écart revient en avis.

## 4. Conseils (non bloquants)

- Refuser, pour les profils sans mémoire, un `session_id` en `s-e1-*`.
- Restreindre le profil `memoire` à une liste d'identifiants de conducteurs attendus.
- Borner la longueur des champs du relevé dans la trace.
- Supprimer plus tard les exécutions de banc avec les versions importées inutiles (engagement D-125).
- À mettre à la partie A ou à E0-S3 : bail 2099 des sessions SYNTH-E1 à échoir après les essais (écriture, donc décision de Kris) ; droits `anon` à instruire.
- Pour V2 : jetons neufs, bail borné, comme prévu au §B.4.

## 5. Connecteurs et écart de contrôle

- Aucun outil `mcp__` n'est dans la liste d'outils appelables de cette session ; des consignes de connecteurs y sont injectées (Claude Docs, Vercel, Supabase, Google Sheets, n8n, computer-use, Drive). Celle de Supabase pousse à installer un paquet, hors mandat : non suivie.
- **Écart de SECURITY** : une recherche de noms de fichiers sur le motif des fixtures a été lancée depuis la racine du dépôt, avec exclusion de `etudes/**`, contrairement au mandat. Elle n'a restitué que des noms sous `engine`, `qualification`, `preparation` et `docs` ; aucun contenu ni valeur de secret. Recherche non répétée.

## Réexamen

Cet avis ne lève aucun veto et n'autorise ni écriture en recette, ni production, ni donnée réelle. B-1 à B-10 sont vérifiées par SECURITY (E0-S2 ou contrôle ciblé) avant la fusion du lot concerné.
