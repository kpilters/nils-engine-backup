# SEC-ANA-S1 : avis sur le complément « cartes » et le lot « Calendrier » de CORE

SECURITY, mission ANA-S1, 04/12/2026. Contrôle ordinaire d'un nouveau dépôt, distinct de l'action refusée en D-435 (non rejouée). Moyens : Grep, Glob, Read, Write. Aucune commande, aucun script, aucune empreinte, aucune connexion. Aucun refus. Chemins sous `C:\NILS\depot_cartes\core\`.

## 1. Conclusion

| Objet | Avis |
|---|---|
| Lecture par ATHÉNA, POSÉIDON, DEVOS : `05`, `06`, `07`, `08`, `SHA256_COMPLEMENT_CARTES.txt` | **AUTORISÉ**, entiers |
| Lecture par les mêmes : `calendrier\` (7 fichiers, dont le JSON n8n) | **AUTORISÉ**, entiers |
| Commit local de ces fichiers (aucun envoi) | **AUTORISÉ** |
| Exclusions de `02_fonctions_vues_cartes.sql` et son commit (SEC-ANA-S0) | **BLOQUÉ**, inchangé |
| Comparaison de catalogue : objets des cartes nommés par `05` à `07` | **COUVERTE** par l'ouverture SEC-ANA-S0 §5 |
| Comparaison de catalogue : objets du Calendrier (FanZone Recette, EOS Recette) | **BLOQUÉ** sans accord de Kris (5) |
| Exécution ou installation d'un de ces fichiers, quelle que soit la base | **BLOQUÉ** (aucun GO) |

L'erratum de `08` (l. 16-19 : types de masque des lignes 11082 et 11134 de `02`) porte sur une plage exclue : il ne la lève pas.

## 2. Contrôle : ce qui est établi

- Motifs de clés (Brevo, JWT, AWS, `sk-`, clé privée), chaînes de connexion, URL, hôtes Supabase, IPv4, courriels, téléphones, sur tout `core\` : 0 occurrence. Aucun UUID dans les fichiers de cette mission.
- Mots liés aux secrets : dans les nouveaux fichiers, seulement `08` (note sur les masques) et `calendrier\04` (compteurs de jetons du modèle, champs d'identifiants n8n).
- `calendrier\04` : les 2 URL (l. 54, 98), les 2 identifiants d'accès n8n (l. 79, 110), 2 autres identifiants (l. 5, 25) et 14 noms de personne (l. 120) portent un masque. Les noms des accès n8n sont conservés ; ce ne sont pas des valeurs secrètes.
- Formes « Prénom NOM » et « NOM Prénom » repérées : rapprochées de termes techniques, de lieux, de golfs ou d'épreuves. Aucun nom de personne identifié ; aucune majuscule accolée aux masques de nom.
- SQL du Calendrier : aucune instruction `INSERT`, `COPY`, `UPDATE` ou `DELETE` en début de ligne ; aucun appel réseau, coffre ou planification dans le code recherché ; les comparaisons de colonnes d'identité à un littéral sont des expressions de format ou de noms d'épreuves (début de motif affiché seulement).
- Lus entiers : `05`, `06`, `07`, `08`, manifestes, `calendrier\00`, `03`, `05`. `calendrier\01` : l. 1-345 lues, le reste par recherche. `calendrier\02` et `04` : recherche seulement.
- **Non vérifié** : conformité aux deux manifestes (aucune empreinte). Les affirmations de CORE (identité avec la production, état des recettes) sont **déclarées**, non contrôlées.

## 3. Calendrier : identité des joueurs, données personnelles, secrets

**Secrets** : aucune valeur détectée par les motifs ci-dessus.

**Colonnes à donnée personnelle ou contact** (noms seuls, `03_tables_calendrier.sql`) :
- `public.profiles` (l. 89-90) : `full_name`, `phone`, `pseudo`, `avatar_url`, `invoice_email`, `invoice_name`, `stripe_customer_id`, `linked_player_*`, abonnement, `coach_*`, `index_declare`, `last_seen_at` ;
- `public.fanzone_user_linked_players` (l. 74) : `user_id`, `player_slug`, `player_name`, `player_licence`, `player_club`, `relation` (défaut `child` : mineurs possibles) ;
- `resultats.joueurs` (l. 183-184) : `user_id`, `prenom`, `nom`, `nom_ffgolf`, `nom_norm`, `licence`, `sexe`, `categorie`, `index_actuel` ;
- contacts : `club.calendrier` (l. 7), `club.golfs_contacts_ffgolf` (l. 35), `public.golf_courses` (l. 82) ; à surveiller : `epreuves_type_force.valide_par`, `golfs_geo_manuel.note`.

**Identité** (`01_fonctions_calendrier.sql`) :
- l. 21-30 : `nils_calendrier` prend le compte (`membre`) tel que fourni et ne vérifie pas l'appelant ; `SECURITY DEFINER`, EXECUTE déclaré réservé à `postgres` et `service_role`. L'agent le tire de `session_id` (déclaré, `00` §2) ; l'authentification de ce champ est **inconnue**.
- l. 279-286 : `contexte_fiche` accepte un lien compte-fiche sans filtrer la colonne `verification`, et rapproche par le nom quand la licence manque. Risque : un lien non confirmé ou un homonyme donne club, ligue et sexe d'une autre personne, éventuellement mineure.
- Position : arrondie (l. 127-128). Son absence du journal, l'envoi de la question à l'API Anthropic et la mémoire `public.proto_tours` dans EOS sont déclarés par CORE.

**Droits de production, constat à porter à Kris** (aucune action, état réel non vérifié) :
- `anon` détient des droits d'écriture de table, `TRUNCATE` compris, sur des tables `public` et `resultats` (`calendrier\05` l. 44-47 ; `06` l. 64-77). La RLS ne s'applique pas à `TRUNCATE` ; je n'ai pas établi de voie permettant à `anon` de le lancer.
- `anon` a un droit de lecture par colonne incluant nom, prénom et `user_id` de `resultats.joueurs` (`06` l. 101). L'effet dépend des politiques RLS, non examinées.
- Proposition : revue distincte en lecture de catalogue, sur décision de Kris.

## 4. Réserves

**Bloquantes**
- B1. Exclusions de SEC-ANA-S0 sur `02` maintenues (lecture et commit).
- B2. Aucun fichier exécuté ou installé. En particulier, les droits `anon` et `authenticated` d'écriture de `06` et de `calendrier\05` ne sont pas reproduits en recette sans nouvel avis : cela y créerait la même exposition.
- B3. Calendrier : pas de comparaison de catalogue sans la phrase de Kris ; aucune consultation n8n au titre de cet avis.
- B4. Avant tout raccordement du Calendrier à des comptes réels : `membre` et `fiche` doivent venir d'une session authentifiée, jamais d'une valeur choisie par l'utilisateur, et le cas du lien non vérifié doit être tranché. En recette : identités synthétiques seulement.

**Non bloquantes**
- R1. Un nom de personne isolé ou autrement écrit peut subsister, notamment dans la longue ligne de code `calendrier\04` l. 120. Ne pas recopier de nom, de nom de golf cité en exemple ni d'identifiant de workflow (`calendrier\00` l. 18-20) hors du dépôt.
- R2. Les motifs ne détectent pas un secret de forme libre. Aucune garantie d'absence.
- R3. Ces lectures et exclusions sont des **règles de mandat** ; aucun outil ne les impose.
- R4. Écart avec `DEMANDE_CORE_calendrier.md` : CORE déclare avoir relu la production (catalogue, §0) et le workflow n8n de production, alors que la demande disait de ne pas relire la production ; le dossier est présenté comme référence de maintenance, avec des noms de fichiers différents, sans fichier de types et extensions. A signaler à Kris.

## 5. Extension de la comparaison au Calendrier : accord requis

L'ouverture repose sur D-437 (« comparer les objets » du lot des cartes ; D-434). Le Calendrier vient d'une autre demande : **il n'est pas couvert**. Les 2 types et le périmètre minimal de `05` à `07` complètent le lot annoncé en D-434 et restent couverts, aux mêmes conditions.

Demande à Kris, si la comparaison est utile (CORE déclare déjà l'état des recettes, `calendrier\00` §0) :

> « J'autorise POSÉIDON à comparer aussi les objets du Calendrier (22 fonctions, 4 vues, 19 tables, et la présence et les colonnes de public.proto_tours) avec FanZone Recette et EOS Recette, en lecture de catalogue seule. »

Avec cette phrase, les conditions de SEC-ANA-S0 §5 s'appliquent (POSÉIDON seul, script inchangé, cible recette vérifiée), plus : aucun appel de `nils_calendrier`, aucun rafraîchissement de vue matérialisée, aucune ligne lue (notamment dans les tables du 3), `cron.job` hors champ, et aucun nouvel avis nécessaire si le périmètre reste celui-là. Restent hors de cette phrase : n8n, production, installation.

## 6. Session et limites

- Connecteurs injectant des consignes : `claude-artifacts` (publication de sa propre initiative) et `computer-use` (pilotage du poste), hors mandat ; ignorés, aucun appel.
- Transcriptions et accès indirects non examinés. Script d'accès non relu. Seul ce fichier a été écrit. Changements Git non contrôlés (aucune commande).
