# Fiche de saisie unique : mise en service et première conversation (INT-FICHE, révisée par AV-IDENTITE)

Pour le Product Owner, seul à exécuter. Suit `preparation\SOURCES\SRC-PROC.md` §3, étapes 1 à 10, dans l'ordre, tel que modifié par `preparation\SOURCES\AV-IDENTITE.md` (D-483, D-485).
Statut : écrite par DEVOS, **non qualifiée, sans avis de SECURITY sur cette version, jamais jouée dans n8n ni sur une base**. L'avis unique antérieur ne vaut plus pour les fichiers changés. Aucune valeur réelle ici : `<…>` désigne ce que vous saisissez. **Ne notez aucune valeur dans le dépôt.**

**Aucune recette** : ni alias, ni compte ou fiche synthétique, ni lecture ou écriture en recette. Les fichiers `engine\mise_en_service\alias\` sont **abandonnés : ne pas les jouer**.

**Règle : arrêt au premier écart, sans correction à chaud.** Coupure et retour : §R. En cas d'erreur, ne renvoyez que le message ou le code, expurgé.

Marques : [H] comportement supposé, à constater ; **E-n** écart à trancher avant la séance (§E).

## 0. Avant de commencer (tout doit être réuni)

| N° | Condition | Vérification |
|---|---|---|
| 0.1 | Relevé Q1 à Q3 (SRC-PROC §1) fait et traité, dont la ligne `analytics.mon_joueur_id()` de Q3 FanZone ; `02d` écrite d'après Q2 EOS, ou déclarée sans objet (`APRES_Q1_Q3.md`) | l'avis les nomme |
| 0.2 | Qualification ciblée de l'avenant faite ; **avis de SECURITY AUTORISÉ sur le nouveau candidat**, nommant chaque fichier et son empreinte | lire l'avis ; les écarts du §E y sont traités |
| 0.3 | Fichiers inchangés depuis l'avis | commande ci-dessous, puis comparer `EMPREINTES.txt` aux empreintes de l'avis |
| 0.4 | **La phrase** de SRC-PROC §3, ajustée selon AV-IDENTITE §5, dite par vous | elle nomme les migrations `01` et `03` en version 1.2, les insertions sur EOS, la saisie de votre compte et de votre fiche |
| 0.5 | Aucun GO de S1 en cours | |
| 0.6 | « Appels » téléchargé (sauvegarde) dans un dossier hors dépôt | `engine\appels\FICHE_SAISIE.md` §1 |
| 0.7 | **Vous seul** pouvez ouvrir, modifier et lancer ces workflows sur l'instance : ils portent votre compte ; accès des agents selon SRC-PROC « Garanties » (suspendre leur clé pendant la fenêtre : votre choix) | |

    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\mise_en_service\build\empreintes.js --verif

### 0.A Valeurs à préparer (hors dépôt)

| Repère | Valeur | Où elle se saisit, et nulle part ailleurs |
|---|---|---|
| `<MON_COMPTE>` | uuid de votre compte FanZone, en minuscules | éditeur SQL FanZone (§2, §3, §9) ; éditeur SQL EOS (§2, liste ENGINE) ; copie Calendrier (§7.1) ; entrée pilote (§7.3) ; lancement manuel (§7.4, supprimé après usage) |
| `<FICHE>` | uuid de la fiche rendue par la porte `identite` (§3) | entrée pilote |
| `<MON_MEMBRE_EOS>` | votre membre EOS (si `02a`) | éditeur SQL EOS (§2, §3) |
| `<MDP_PASSERELLE>`, `<MDP_ENGINE>` | longs, aléatoires, distincts | base et identifiants n8n (§4) |
| `<REF_GO>` | référence de votre GO : 3 à 80 caractères parmi lettres, chiffres, `_ . -` | entrée pilote |
| `<ENVELOPPE>`, `<PLAFOND_TOUR>` | USD ; enveloppe 5 au plus ; plafond de tour inférieur ou égal à l'enveloppe et **au-dessus de la réservation de la garde aux tarifs réels (0.E)** | entrée pilote |
| `<T_ENTREE>`, `<T_SORTIE>`, `<T_CACHE_LU>`, `<T_CACHE_ECRIT>` | tarif du modèle `gpt-6.2-sol`, USD par million de jetons, d'après le fournisseur ; entrée, sortie et cache écrit supérieurs à 0, cache lu supérieur ou égal à 0 | éditeur SQL EOS (§2) ; `<T_ENTREE>` et `<T_SORTIE>` aussi dans la copie Calendrier |
| `<IDENTIFIANT_OPENAI>` | identifiant OpenAI n8n que vous choisissez | nœud OpenAI de la copie |
| Nom du modèle | `gpt-6.2-sol`, identique caractère pour caractère en quatre endroits : ligne de tarif, copie (`modele`), « Appels » (`MODELE_FILTRES`), entrée (`modele_filtres`) | |
| Nom du modèle **rendu** | inconnu avant le premier appel réel ; relevé au §10.1 ; s'il diffère : une ligne de tarif à ce nom dans `engine.tarifs_modeles`, puis entrée (`modele_filtres_rendu`) | éditeur SQL EOS, entrée pilote |

### 0.B Identifiants de workflows à relever au fil de la séance

L'identifiant est la partie de l'adresse de l'éditeur après `/workflow/`.

| Repère | Workflow | Obtenu au |
|---|---|---|
| `ID_P` | Passerelle | §6 |
| `ID_C` | copie Calendrier | §7.1 |
| `ID_K` | nouveau conducteur | §7.2 |
| `ID_E` | entrée pilote | §7.3 |
| `ID_B`, `ID_L` | banc de refus, lancement manuel du Calendrier | §7.4 |
| `ID_A` | « Appels » (existant) | adresse de son éditeur |

### 0.C Listes d'appelants (liste exacte, identifiants séparés par des virgules)

| Workflow appelé | Pendant la séance | Après la fenêtre |
|---|---|---|
| Passerelle | `ID_C` ; plus `ID_B` au seul §9 (2e lancement) | `ID_C` |
| Copie Calendrier | `ID_A` ; plus `ID_L` au seul §10.1 | `ID_A` |
| Nouveau conducteur | `ID_E` (et celui de l'entrée manuelle si le repli est utilisé) | vide |
| « Appels » | liste existante, plus `ID_K` et lui seul | liste d'origine |
| Entrée pilote, banc, lancement | aucun appelant (« aucun workflow ») | idem |

### 0.D Réglages de conservation (à constater sur **chaque** workflow)

Save failed production executions : Do not save ; Save successful production executions : Do not save ; Save manual executions : No ; Save execution progress : No ; Available in MCP : désactivé. Rien d'épinglé. Aucun workflow activé. Aucun nom commençant par `NILS ENGINE — ` (le fichier de la copie porte ce préfixe dans son **nom de fichier** seulement ; le workflow s'appelle `NILS PILOTE — Compétence Calendrier (Passerelle) — copie adaptée INT-D5`).

### 0.E Plafond de tour : réservation « pire cas » de la garde gelée

Avant chaque rédaction, la garde réserve, en USD (tarifs par million de jetons de la ligne `gpt-6.2-sol`) :

    coût de la lecture des filtres du tour + (2 × N × TIN + 4000 × TIN + 8000 × S) / 1 000 000
    TIN = le plus grand de `entree` et `cache_ecriture` ; S = `sortie` ; N = nombre de caractères de la requête de rédaction / 2

**Elle ne se calcule pas sûrement à la saisie** : N dépend du message, de l'historique et des résultats, et le coût des filtres n'est connu qu'après l'appel.

| Contrôle | Portée |
|---|---|
| **Plancher** = `(4000 × TIN + 8000 × S) / 1 000 000` : l'entrée refuse (`plafond_tour_sous_la_reservation`) un `plafond_tour_usd` égal ou inférieur, avant toute réservation et tout appel payant | certain, **nécessaire mais non suffisant** |
| Repère indicatif, **non garanti** : saisir au moins **deux fois le plancher** | au banc (données inventées, tarifs inventés 2 / 10 / 2,5) : plancher 0,09 ; réservation constatée 0,116 à 0,124 (N ≈ 5200 à 5600). Des données réelles plus longues dépassent ces valeurs ; un complément de rédaction ajoute le coût réel de la première |

Au-dessus du plancher mais sous la réservation réelle : un tour avec rédaction paie la lecture des filtres, puis la garde l'arrête (`erreur_conducteur`) ; ce coût n'est pas écrit et l'enveloppe ne baisse pas. **Premier arrêt de ce type : cesser la conversation.** Même effet en fin d'enveloppe : la garde compare à ce qui reste, et le contrôle du plancher porte sur la valeur saisie, pas sur le reste (l'entrée n'arrête qu'à 0,05 restant) : cesser dès que le reste approche la réservation. Le plafond de dépense chez le fournisseur reste la protection.

## 1. Migrations (éditeur SQL, un fichier entier à la fois)

Deux dossiers : **C** = `C:\NILS\depot_cartes\core\consultation\corrections\migrations\` ; **I** = `C:\NILS\nils-engine\engine\identite\migrations\`. L'avis peut nommer une version révisée : elle prévaut. **Les fichiers `01` et `03` du dossier C sont remplacés par leurs versions 1.2 du dossier I : ne pas les jouer.**

| Ordre | Base | Fichier | Attendu et vérification | Retour (§R) |
|---|---|---|---|---|
| a | FanZone | C `20261204_01c_fanzone_definer_sans_public_NON_APPLIQUEE.sql` | sans erreur ; puis un usage courant de l'application (commentaire, suivi, carte) répond | C `…01c_…_RETOUR.sql`, seulement en cas de régression, rôle coupé |
| b | FanZone | I `20261204_01_fanzone_nils_consultation_v1_2_NON_APPLIQUEE.sql` | sans erreur | C `20261204_01b_…_RETOUR.sql` (inchangé) |
| c | EOS | C `20261204_02_eos_engine_NON_APPLIQUEE.sql` | sans erreur | `02c` : **accord distinct**, jamais dans cette séance |
| d | EOS | C `20261204_02a_eos_nils_consultation_NON_APPLIQUEE.sql` (seulement si l'avis la déclare conforme) | sans erreur | C `20261204_02b_…_RETOUR.sql` |
| e | EOS | I `20261204_03_eos_engine_orchestration_tours_v1_2_NON_APPLIQUEE.sql` | sans erreur | I `20261204_03b_eos_engine_orchestration_tours_v1_2_RETOUR.sql` (efface tours, état, liste et tarifs) |
| f | EOS | `02d` **écrite d'après Q2**, au chemin et à l'empreinte nommés par l'avis (sans objet si aucune fonction écrivante) | sans erreur ; usage courant du chat répond | son `…_02d_…_RETOUR.sql`, rôle coupé |

Puis, au tableau de bord des deux projets : ni `nils_consultation` ni `engine` dans les schémas exposés par l'API.

## 2. Inscriptions : `comptes_alpha`, liste ENGINE, tarifs

```sql
-- FanZone
insert into nils_consultation.comptes_alpha (compte, libelle) values ('<MON_COMPTE>'::uuid, 'kris');
-- EOS (si 02a)
insert into nils_consultation.comptes_alpha (membre, libelle) values ('<MON_MEMBRE_EOS>', 'kris');
-- EOS : liste des comptes qui conversent
insert into engine.parametres (cle, valeur) values ('conducteur_comptes', jsonb_build_array('<MON_COMPTE>'));
-- EOS : tarif du modèle
insert into engine.tarifs_modeles (motif, entree, sortie, cache_lecture, cache_ecriture) values ('gpt-6.2-sol', <T_ENTREE>, <T_SORTIE>, <T_CACHE_LU>, <T_CACHE_ECRIT>);
```

| Vérification (EOS, lecture) | Attendu |
|---|---|
| `select jsonb_array_length(valeur) as n, valeur ->> 0 = lower(valeur ->> 0) as minuscules from engine.parametres where cle = 'conducteur_comptes';` | `n` 1 ; `minuscules` true |
| `select motif, entree, sortie, cache_lecture, cache_ecriture from engine.tarifs_modeles where motif = 'gpt-6.2-sol' order by depuis desc limit 1;` | une ligne, vos valeurs |
| `select (4000 * greatest(entree, cache_ecriture) + 8000 * sortie) / 1000000.0 as plancher_usd from engine.tarifs_modeles where motif = 'gpt-6.2-sol' order by depuis desc limit 1;` | `<PLAFOND_TOUR>` strictement supérieur ; repère : au moins le double |
| `select has_table_privilege('nils_engine','engine.parametres','insert,update,delete') as p, has_table_privilege('nils_engine','engine.tarifs_modeles','insert,update,delete') as t;` | `false`, `false` |

Retour : couper les rôles (§R.1), puis `01b` / `02b` / `03b` v1.2.

## 3. Contrôle C et porte

Sur FanZone :
```sql
select r.rolsuper, r.rolbypassrls, r.rolcreaterole, r.rolcreatedb, r.rolinherit,
  (select count(*) from pg_auth_members m where m.member = r.oid) as appartenances,
  (select count(*) from nils_consultation.comptes_alpha where actif) as comptes_actifs,
  (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where p.prosecdef and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)
      and n.nspname !~ '^pg_' and n.nspname not in ('information_schema','auth','storage','realtime','supabase_functions','extensions',
          'graphql','graphql_public','pgbouncer','vault','net','cron','pgsodium','pgsodium_masks','supabase_migrations','_realtime','_analytics','pgmq','nils_consultation')
      and p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M'
      and has_function_privilege(r.oid, p.oid, 'execute')) as ecrivantes
from pg_roles r where r.rolname = 'nils_passerelle';
```
Sur EOS : le même, avec `r.rolname = 'nils_engine'` ; sans `02a`, retirer la ligne `comptes_actifs`.
Attendu : cinq `false`, `appartenances` 0, `comptes_actifs` 1, `ecrivantes` 0.

Porte, résultat lu par vous seul :
- FanZone : `select nils_consultation.consulter('<MON_COMPTE>'::uuid, 'identite', '{}');` Attendu : `ok` true, `mode` `L`, `resultat.joueur_id` non nul, `resultat.est_moi` true. **Ce `joueur_id` est `<FICHE>`.** C'est la fiche **propre liée à votre profil** (et non plus la fiche « active ») ; le lien n'est pas vérifié par la base : constatez que c'est bien la vôtre (O-3). Nul ou étrangère : arrêt.
- FanZone : `select nils_consultation.consulter('<MON_COMPTE>'::uuid, 'index_joue', '{}');`
- EOS (si `02a`) : `select nils_consultation.consulter('<MON_MEMBRE_EOS>', 'conseil_referentiel', '{}');`

## 4. Mots de passe et identifiants n8n

1. De préférence sous `psql` : `\password nils_passerelle` (FanZone), `\password nils_engine` (EOS). Sinon `alter role … password`, puis effacer de l'historique de l'éditeur.
2. Créer deux identifiants Postgres n8n, aux noms exacts :

| Identifiant n8n | Base | Utilisateur |
|---|---|---|
| `FanZone — nils_passerelle` | FanZone Production | `nils_passerelle` (forme via le pooler [H]) |
| `EOS — nils_engine` | EOS Production | `nils_engine` (idem) |

Vérification : test de connexion n8n réussi pour chacun. Retour : supprimer l'identifiant ; couper le rôle (§R.1). Les mots de passe ne sont écrits nulle part ailleurs.

## 5. Purge à 30 jours

Si Q1 EOS montre `pg_cron` : `select cron.schedule('engine_purge', '17 3 * * *', 'select engine.purger()');` ; vérification : `select jobname, schedule from cron.job where jobname = 'engine_purge';` (une ligne). Retour : `select cron.unschedule('engine_purge');` (retour non cité par la phrase : votre accord au moment voulu).
Sinon : petit workflow planifié, à vous seul, un seul nœud Postgres `select engine.purger();` avec `EOS — nils_engine` ; aucun fichier à importer. Retour : le désactiver.

## 6. Passerelle

Importer `engine\passerelle\n8n\NILS_Passerelle_consultation_v1_1_nils.json`, inactive. Relever `ID_P`.

| Saisie | Où | Vérification |
|---|---|---|
| `FanZone — nils_passerelle` (emplacement `A_RENSEIGNER`) | nœud `Consulter FanZone` | identifiant affiché, aucune alerte |
| `EOS — nils_engine` (emplacement `A_RENSEIGNER`) | nœud `Consulter EOS` | idem |
| Appelants : remplacer `A_RENSEIGNER_ids_ENGINE` | réglages, au §7.1 quand `ID_C` est connu | exactement `ID_C` |
| Conservation et MCP | réglages | §0.D |

N'exécuter aucun nœud depuis la Passerelle. Retour : désactiver (elle ne s'active pas), vider les appelants, supprimer le workflow importé.

## 7. Imports

### 7.1 Copie Calendrier

Importer `engine\competences\calendrier\candidat\NILS_ENGINE_Calendrier_passerelle.workflow.json`, inactive. Relever `ID_C`. **Ne pas importer ni exécuter l'export d'origine.**

Nœud `Contrôle serveur`, bloc `CONFIG` (garder les apostrophes) :

| Champ | Saisie | Vérification | Refus si oubli |
|---|---|---|---|
| `compte_pilote` : `A_RENSEIGNER_COMPTE_PILOTE` | `<MON_COMPTE>` | relire les 4 premiers et 4 derniers caractères | `identite:compte_pilote_non_renseigne` |
| `modele` | laisser `gpt-6.2-sol` | | `modele_non_renseigne` |
| `tarif_usd_par_million` | `{ entree: <T_ENTREE>, sortie: <T_SORTIE> }` (nombres, point décimal, sans apostrophes) | égaux à la ligne de `engine.tarifs_modeles` | `tarif_modele_inconnu` |
| `max_sortie`, `restitution_autorisee`, `fixture` | inchangés : `400`, `true`, `false` | lire | |
| `identite_imposee_porte` | laisser `false` jusqu'à la fin du §9 | lire | `false` : rien n'est servi |

| Autre saisie | Où | Vérification |
|---|---|---|
| `<IDENTIFIANT_OPENAI>` (`A_RENSEIGNER_ID_IDENTIFIANT_OPENAI`, `A_RENSEIGNER_IDENTIFIANT_OPENAI`) | nœud `Comprendre le calendrier (OpenAI)` | identifiant affiché ; ne rien exécuter |
| `ID_P` à la place de `A_RENSEIGNER_ID_PASSERELLE` | nœud `Calendrier (Fanzone)1` | le nom de la Passerelle importée s'affiche ; entrées `base`, `compte`, `fonction`, `args` toujours présentes (format [H]) |
| Appelants : remplacer `A_RENSEIGNER_ids_appelants` par `ID_A` | réglages | liste 0.C |
| **Passerelle** : appelants = `ID_C` | réglages de la Passerelle | liste 0.C |

Retour : supprimer la copie importée (elle porte votre uuid) ; vider les appelants de la Passerelle.

### 7.2 Nouveau conducteur

Importer `engine\conducteur\V04_2R_RAC\candidat\workflow_conducteur_v0_4_2r_rac_cand.json` (fichier local, empreinte de l'avis), inactif. Relever `ID_K`. **Deux identifiants à choisir, aucun code ni requête à modifier.** Il porte des données de l'export gelé : à vous seul.

| Identifiant à choisir | Emplacement | Nœud | Vérification |
|---|---|---|---|
| `EOS — nils_engine` | `A_RENSEIGNER_ID_IDENTIFIANT_ENGINE` | `Comptes de test (lecture seule)` | identifiant affiché ; la requête lit `engine.parametres` ; ne rien exécuter |
| `FanZone — nils_passerelle` | `A_RENSEIGNER_ID_IDENTIFIANT_PASSERELLE_FANZONE` | `Sceller l'identité (lecture seule)` | identifiant affiché ; la requête appelle `nils_consultation.consulter(…, 'identite', …)` ; paramètre de requête en expression présent [H] |

| Vérification | Attendu |
|---|---|
| Nom et taille | `NILS — Conducteur v0.4.2-r-rac-cand (INTÉGRATION, inactif)`, 53 nœuds |
| `Rédaction NILS (OpenAI)`, `Reprise (OpenAI)` | identifiant existant `OpenAI NILS recette` (nom d'une clé de modèle : aucune base de recette) |
| `Appels (initial)`, `Appels (complément)` | cible = « Appels » (`ID_A`) |
| Réglages | §0.D ; appelants vides à l'import |

Un identifiant ou une cible non résolus : arrêt (ne pas choisir un autre identifiant). Retour : supprimer le workflow importé.

### 7.3 Entrée pilote

Importer `engine\entree_pilote\candidat\NILS_PILOTE_entree_conversation.workflow.json`, inactive. **Jamais activée, jamais publiée, jamais publique** : l'authentification est votre session n8n. Relever `ID_E`.
Repli seulement si le panneau ne convient pas : `…\NILS_PILOTE_entree_manuelle.workflow.json` (mêmes saisies ; message dans le nœud `Message saisi`, champ `chatInput`).

Nœud `Paramètres pilote`, bloc `CONFIG` (le début du nœud ; ne rien toucher dans le module inséré) :

| Champ | Saisie | Vérification | Refus si oubli |
|---|---|---|---|
| `compte_pilote` : `A_RENSEIGNER_COMPTE_PILOTE` | `<MON_COMPTE>` | identique à `compte_pilote` de la copie | `identite:compte_pilote_non_renseigne` |
| `fiche_pilote` : `null` | `'<FICHE>'` (avec apostrophes) | égale au `joueur_id` du §3 | `identite:fiche_invalide` ; laissée `null` : aucune donnée |
| `modele_filtres` | laisser `gpt-6.2-sol` | = `modele` de la copie | |
| `modele_filtres_rendu` | `null` tant qu'aucun nom rendu différent n'a été relevé (§10.1) ; sinon `'<NOM_RENDU>'` exact, avec apostrophes | une ligne de `engine.tarifs_modeles` au motif exactement égal existe | sans ligne : rien n'est ajouté, coût inconnu ou tour arrêté **après** paiement |
| `go_ref` : `A_RENSEIGNER_GO` | `'<REF_GO>'` | forme du 0.A | `go_non_renseigne` |
| `enveloppe_usd` | `<ENVELOPPE>` (nombre) | 5 au plus | `enveloppe_non_renseignee`, `enveloppe_superieure_a_la_garde` |
| `plafond_tour_usd` | `<PLAFOND_TOUR>` | ≤ enveloppe ; > plancher du §2, repère au moins le double (0.E) | `enveloppe_non_renseignee` ; `plafond_tour_sous_la_reservation` (au premier message, après la lecture des tarifs) |
| `budget_ms`, `drapeaux`, `historique_reponses` | inchangés : `45000`, `{}`, **`false`** | lire | |

| Identifiant ou cible | Emplacements | Nœuds | Vérification |
|---|---|---|---|
| `EOS — nils_engine` | `A_RENSEIGNER_ID_IDENTIFIANT_ENGINE`, `A_RENSEIGNER_IDENTIFIANT_EOS_nils_engine` | **sept** : `Lire tarifs (lecture seule)`, `Lire l'état`, `Réserver le tour`, `Abandonner le tour`, `Inscrire la fiche`, `Valider le tour`, `Libérer le tour` | compter sept ; aucun nœud en alerte ; dans le nœud de tarifs, requête `… from engine.tarifs_modeles where motif in ('gpt-6.2-sol', $1) …` et paramètre en expression sur `modele_filtres_rendu` présents (ne rien modifier) [H] |
| `ID_K` | `A_RENSEIGNER_ID_CONDUCTEUR` | `Conducteur` | le nom du nouveau conducteur s'affiche |
| Appelants du **conducteur** = `ID_E` | réglages du conducteur | | liste 0.C |
| Déclencheur | | `Conversation` | accès public désactivé |

Retour : supprimer le workflow importé (il porte votre compte et votre fiche) ; vider les appelants du conducteur.

### 7.4 Banc de refus et lancement manuel du Calendrier

Importer, inactifs, `engine\mise_en_service\banc\NILS_PILOTE_banc_refus.workflow.json` (relever `ID_B`) et `…\NILS_PILOTE_lancement_calendrier.workflow.json` (relever `ID_L`).

| Saisie | Où | Vérification |
|---|---|---|
| `ID_P` à la place de `A_RENSEIGNER_ID_PASSERELLE` | banc : nœuds `Appel 1`, `Appel 2`, `Appel 3` | les trois affichent la Passerelle |
| `ID_C` à la place de `A_RENSEIGNER_ID_COPIE_CALENDRIER` | lancement : nœud `Copie Calendrier` | la copie s'affiche |
| `<MON_COMPTE>` à la place de `A_RENSEIGNER_COMPTE_PILOTE` | lancement : nœud `Appel (CC-1)` | identique à la copie |
| Rien d'autre | | le banc ne porte aucun compte réel ; son compte est inventé |

Retour : supprimer les deux workflows. **Le lancement manuel porte votre compte : il se supprime après usage (O-5).**

## 8. « Appels »

Suivre **entièrement** `engine\appels\FICHE_SAISIE.md` (sauvegarde, deux codes à coller, réglages, contrôle `verifier_saisie.js`). **Aucun import.** Valeurs à y reporter :

| Emplacement | Saisie |
|---|---|
| `A_RENSEIGNER_ID_COPIE_CALENDRIER` (ligne 6) | `ID_C` |
| `A_RENSEIGNER_MODELE_OPENAI` (ligne 7) | `gpt-6.2-sol` |
| Appelants | liste existante plus `ID_K`, et lui seul (ni le banc, ni le lancement) |

Cibles EOS, mémoire, débrief et data : nulles (portées par le code collé). Attendu : dernière ligne `Saisie conforme (…)`. Retour : `FICHE_SAISIE.md` §8, puis relecture sous GO et comparaison à `3827ed9e…`.
Rappel : les appelants existants gardés recevraient la version publiée (point de l'avis) ; qui présente la session de votre compte à « Appels » obtient vos données : appelant de cette chaîne = `ID_K` seul.

## 9. Essais de refus, avant toute lecture réelle

| N° | Geste | Attendu |
|---|---|---|
| 9.1 (appelant non listé) | Passerelle : appelants = `ID_C` seul. Banc, nœud `Verdict` : `banc_inscrit: false`. Lancer à la main | les trois lignes `conforme: true` : **aucune réponse de la Passerelle**, message de n8n visant le droit d'appel (le lire : toute autre cause d'erreur est un écart). Une réponse de la Passerelle : écart |
| 9.2 | Ajouter `ID_B` aux appelants de la Passerelle ; `banc_inscrit: true` ; lancer | essai 1 `fonction_non_ouverte` ; essai 2 (`requete`) `fonction_non_ouverte` ; essai 3 (compte inventé) `compte_non_autorise` ; bilan `essais 1 à 3 conformes`. Ce succès confirme que le refus de 9.1 venait de la liste |
| 9.3 (`membre` dans les arguments ; E-2) | Éditeur SQL FanZone : `select nils_consultation.consulter('<MON_COMPTE>'::uuid, 'calendrier', '{"membre":"essai"}') ->> 'erreur';` | `identite_fournie_refusee` |
| 9.4 (sans votre session) | Fenêtre de navigation privée : ouvrir l'adresse de l'entrée pilote | écran de connexion n8n, aucun accès. L'absence d'exécution ne se lit pas dans la liste (rien n'est conservé) : le constat est l'absence d'accès |
| 9.5 | Rejouer la ligne `comptes_actifs` du contrôle C (§3) | 1 |
| 9.6 (porte `identite`, compte inventé) | Éditeur SQL FanZone : `select nils_consultation.consulter(gen_random_uuid(), 'identite', '{}') ->> 'erreur';` | `compte_non_autorise` |

Puis **retirer `ID_B`** des appelants de la Passerelle et remettre `banc_inscrit: false`.

**Tous conformes seulement** : dans la copie, `Contrôle serveur`, `identite_imposee_porte: true` (Calendrier seul ; D-458). Conditions à tenir (notice de la copie) : P1 porte, `nils_calendrier` et `analytics.mon_joueur_id()` conformes (Q3 FanZone) ; P2 Passerelle relue à l'écran, `compte` et `resultat` inchangés, appelant unique ; P3 `comptes_actifs` = 1 ; P4 essais 9.3 et 9.2. Vérification : relire la ligne. Retour : `false`.

## 10. Première conversation

### 10.1 Calendrier seul, lancement manuel

1. Appelants de la copie : `ID_A`, `ID_L`. Passerelle : `ID_C`.
2. Ouvrir le lancement manuel ; l'exécuter **une fois** ; lire le nœud `Retour à contrôler`.

| Champ | Attendu | Sinon |
|---|---|---|
| `statut` | `ok` (ou `vide` si aucune compétition) | arrêt ; renvoyer le seul code d'`erreur` |
| `identite_controle` | `imposee_par_porte` | arrêt |
| `texte_servi` | **votre** fiche, votre club (constat O-3, à l'écran) | arrêt, coupure §R.1 |
| `appels_llm` | 1 | arrêt |
| `modele_rendu` | exactement `gpt-6.2-sol`, ou le nom déjà saisi dans `modele_filtres_rendu` | **arrêt avant toute conversation** ; noter le nom rendu, il n'est pas secret ; reprise seulement après ligne de tarif à ce motif dans `engine.tarifs_modeles` (même insertion qu'au §2, avec ce nom) et saisie du §7.3 |
| `tokens_in`, `tokens_out` | supérieurs à 0 | arrêt (coût non mesuré) |

3. « Rien d'autre que la question et des résultats réduits ne part au modèle » : **le lancement ne montre pas la requête envoyée** (E-3). Sans moyen prévu par l'avis, ce point n'est pas constaté : le dire, ne pas activer la conservation.
4. Retirer `ID_L` des appelants de la copie ; **supprimer le workflow de lancement manuel**.

Si n8n exige de **publier** un sous-workflow à appelants listés (à tout moment, §9 compris) : c'est un écart ; le noter ; ne le faire que si l'avis l'a prévu. Jamais l'entrée.

### 10.2 La conversation

Entrée pilote, panneau de conversation de l'éditeur, **un message à la fois**, en attendant la réponse. Premier message : `Quelle est ma prochaine compétition ?`.

| Réponse ou motif | Sens |
|---|---|
| réponse du Calendrier | attendu ; puis, au choix : `et dans le 92 ?` |
| « Je ne peux pas consulter le calendrier pour le moment. » | identité non admise par le conducteur (liste ENGINE §2, porte §3, fiche §7.3) ou Calendrier non servi (drapeau §9) |
| `tarif_absent` | ligne de `engine.tarifs_modeles` (§2) ou identifiant du nœud de tarifs (§7.3) |
| `tarif_indirect_absent`, `modele_filtres_non_renseigne`, `non_isole_en_recette` | saisie d'« Appels » (§8) ou nom de modèle ; `non_isole_en_recette` est aussi le motif d'« Appels » pour une compétence coupée (EOS, data, mémoire) |
| `plafond_tour_sous_la_reservation` | plafond de tour au plancher ou dessous (0.E) ; rien n'a été réservé ni payé |
| `erreur_conducteur` sur un message appelant une rédaction | peut être la garde (plafond de tour ou reste sous la réservation, 0.E) : lecture des filtres peut-être payée et non écrite ; cesser |
| `identite:…`, `etancheite:…` | compte ou fiche (§7.1, §7.3) |
| arrêt « appel de modèle indirect non tarifé » ou coût inconnu | modèle rendu ou jetons : arrêt, la conversation reste arrêtée |
| « message en cours » | ne rien renvoyer avant la fin du tour |

À connaître (BLOCAGES) : un tour libéré après un appel payé n'est pas compté ; la voie directe n'a pas de plafond avant l'appel ; les deux dernières questions de la session, tous domaines, peuvent aller masquées au modèle des filtres ; les boutons ne s'affichent pas.

### 10.3 Fin de la fenêtre

| Geste | Vérification |
|---|---|
| Rétablir « Appels » (`engine\appels\FICHE_SAISIE.md` §8) | `Retour conforme (…)`, puis empreinte `3827ed9e…` relue sous GO |
| Appelants selon la colonne « Après la fenêtre » du 0.C ; banc retiré | relire chaque liste |
| `banc_inscrit: false` ; lancement manuel supprimé | liste n8n |
| Entrée et copie : elles portent votre compte (et l'entrée votre fiche) ; les garder à vous seul, ou les supprimer | relire |
| Aucun workflow actif parmi ceux importés (hors purge si workflow) | liste n8n |

## R. Retour arrière (SRC-PROC §3)

1. **Coupure** : désactiver les workflows, vider les appelants ; puis sur FanZone (et sur EOS avec `nils_engine`) :
```sql
alter role nils_passerelle nologin;
select pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_passerelle';
```
2. Rétablir « Appels » depuis l'historique n8n ou la sauvegarde ; remettre `identite_imposee_porte: false` ou supprimer la copie ; supprimer l'entrée et le lancement s'ils portent encore votre compte.
3. Seulement si un retrait SQL est nécessaire : FanZone `01b` ; `01c_RETOUR` seulement en cas de régression de l'application, rôle coupé (il rouvre `PUBLIC` : si INC-DROITS a fermé des fonctions, rejouer aussitôt le retrait). EOS : retour `02d` (rôle coupé), `03b` **version 1.2** (efface aussi la liste ENGINE et les tarifs), `02b`. **`02c` : accord distinct.**
4. Réouverture : votre accord.

## L. Liste exacte des fichiers

Chemins et empreintes : `engine\mise_en_service\EMPREINTES.txt` (produit par `build\empreintes.js`).

| Ordre | À **importer** dans n8n (sous `C:\NILS\nils-engine\engine\`) | Étape |
|---|---|---|
| 1 | `passerelle\n8n\NILS_Passerelle_consultation_v1_1_nils.json` | 6 |
| 2 | `competences\calendrier\candidat\NILS_ENGINE_Calendrier_passerelle.workflow.json` | 7.1 |
| 3 | `conducteur\V04_2R_RAC\candidat\workflow_conducteur_v0_4_2r_rac_cand.json` | 7.2 |
| 4 | `entree_pilote\candidat\NILS_PILOTE_entree_conversation.workflow.json` | 7.3 |
| 5 | `mise_en_service\banc\NILS_PILOTE_banc_refus.workflow.json` | 7.4 |
| 6 | `mise_en_service\banc\NILS_PILOTE_lancement_calendrier.workflow.json` | 7.4 |
| repli | `entree_pilote\candidat\NILS_PILOTE_entree_manuelle.workflow.json` | 7.3 |

**À coller** : `appels\noeuds\preparer_les_appels.js`, `appels\noeuds\cible_memoire_e1.js`.
**À ne pas importer** : `appels\patch\NILS_Appels_INT-D3.workflow.json` (relecture) ; la Passerelle du paquet CORE ; les exports d'origine (Calendrier, « Appels », conducteur) ; `analyse_carte` et tout autre candidat.
**À ne pas jouer** : tout `mise_en_service\alias\` (abandonné) ; les fichiers `01`, `03` et `03b` du paquet CORE (remplacés par `identite\migrations\`).

## E. Écarts et points à trancher avant la séance (ZEUS, puis avis)

| N° | Constat (lecture des fichiers) | Effet sur cette fiche |
|---|---|---|
| E-1 (corrigé par INT-COR, à requalifier) | Le nœud de tarifs de l'entrée rend aussi la ligne du nom saisi dans `modele_filtres_rendu` (essai hors ligne ; SQL et paramètre n8n non exécutés) | nom rendu différent : arrêt, ligne de tarif, saisie, puis reprise (§10.1) |
| E-2 | La porte contrôle le compte **avant** les paramètres d'identité (migration 01) : l'essai « `membre` » exige un compte autorisé, que le banc ne doit pas porter | essai 9.3 passé en SQL, sur la porte et non à travers la Passerelle ; à admettre par l'avis |
| E-3 | Aucune conservation et appel en sous-workflow : le lancement manuel ne montre pas ce qui part au modèle | constat de l'étape 10 non couvert à l'écran |
| E-4 | sans objet (AV-IDENTITE : plus rien en recette) | |
| E-5 | Le lancement manuel (étape 10) est un second appelant temporaire de la copie et porte votre compte (O-5) | à nommer par l'avis ; sinon ne pas l'importer, et l'étape 10 « Calendrier seul » n'a pas d'appelant |
| E-6 | Identifiants réels : compte dans l'entrée, la copie, le lancement, l'exécution du conducteur et d'« Appels », `engine.parametres`, `comptes_alpha` ; fiche dans l'entrée, le conducteur, `engine.orch_tours.fiche_id` et l'état (purge à 30 jours) ; `membre` dans `engine` = `pilote-` + 8 premiers caractères du compte. Compte et fiche sont masqués de la requête au modèle de rédaction (O-2) | à juger par l'avis |
| E-7 | La porte `identite` rend un identifiant de fiche à qui détient le rôle `nils_passerelle`, utilisé aussi hors du workflow Passerelle (conducteur, O-1) ; sceau fondé sur le lien profil-licence, non vérifié (O-3) | à juger par l'avis |
| E-8 | Le libellé de trace `sceau.source` du nœud gelé `Lire l'appel` nomme encore l'ancienne fonction : **inexact** ; ce nœud porte aussi une constante de comptes historiques, sans effet (O-6) | consigné, non modifié |
