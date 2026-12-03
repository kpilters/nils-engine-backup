# SEC-GRAPHRAG-DEPOT : avis SECURITY du 03/12/2026 (D-216)

Objet : `C:\NILS\depot_cartes\graphrag\` (60 fichiers : 7 documents, 7 JSON de graphe, 1 JSON n8n, 19 fonctions, 26 migrations). Local, lecture seule ; aucun accès n8n, base ou Drive ; aucun commit.

## 1. Avis

- **AUTORISÉ** : lecture, par les agents désignés, de **59 fichiers** pour la recette.
- **BLOQUÉ (B1)** : `sql_deployes_eos\migrations\20261116203031_kg_reglage_branchement.sql`, ligne 14, en l'état : ni usage, ni copie, ni commit. La ligne porte en clair un **identifiant de compte de test de la production** (tableau `comptes_test`, longue chaîne hexadécimale), donc une donnée pseudonyme par précaution (titulaire inconnu). La passation les déclare retirés (`00_LISEZMOI_PASSATION.md` l.5) : déclaration inexacte sur ce point. Levée : copie avec la valeur remplacée par un identifiant fictif, puis relecture par SECURITY. Seul l'agent chargé de l'expurgation (DEVOS proposé) ouvre l'original, sans recopier la valeur nulle part.
- Cet avis n'autorise **aucune installation, exécution ni import** : GO de chantier et avis SECURITY de début requis.

## 2. Constats

| Recherche | Résultat |
|---|---|
| Clés, jetons, mots de passe, clés privées, chaînes de connexion (motifs usuels) | aucun trouvé |
| URL, webhooks, courriels, téléphones, adresses IP (motifs) | aucun trouvé (seul « n8n. » en texte courant) |
| Identifiants de connexion dans l'export n8n | aucun bloc d'identifiants ; 6 nœuds (code et requête), les « token » sont des plafonds de modèle |
| Contenus de conversations, noms ou données de joueurs | rien vu dans ce qui a été lu ou filtré ; sauf B1. « kris » et « claude » apparaissent comme auteurs et valideurs |
| Références de projets (production et recette) et identifiant de workflow | `00` (3 occurrences), `01` (1), `05` (1) |
| Identifiants de fichiers et dossiers Drive | `00`, `01` (nombreux), `02`, `04`, `06` ; `06` l.12 désigne aussi un dossier **Mnémo (Hermes)** : ne pas le suivre |
| Réglages exportés | `kg_reglage_redige.json` bien expurgé (nombre de comptes seulement) |
| Contenu de tiers | origines « pelz » et « devore » dans le graphe ; 15 nœuds marqués `consigne_source: texte`. Aucun verbatim de livre inséré par les migrations (`contenu_verbatim` : schéma seul) |

## 3. Git

| Forme | Fichiers |
|---|---|
| Commitables tels quels (53) | `03` ; 7 JSON de `graphes_valides_eos` ; JSON n8n ; 19 fonctions ; 25 migrations (toutes sauf `20261116203031`) |
| Après expurgation obligatoire (1) | migration `20261116203031` (B1) |
| Après expurgation recommandée (6) | `00`, `01`, `02`, `04`, `05`, `06` : remplacer références de projet, identifiant de workflow et identifiants Drive par des repères (`<REF_EOS_PROD>`, etc.) ; retirer l'identifiant du dossier Mnémo (Hermes) |

L'original reste dans `depot_cartes`, constaté hors dépôt Git, et ne se modifie pas : on expurge la copie, en mentionnant en tête qu'elle l'est (elle n'est plus le « texte exact »). Ne jamais commiter l'original puis corriger : l'historique le garderait. Avant commit : refaire le filtre des chaînes hexadécimales longues (attendu : les seules empreintes md5 en ligne 1 des 19 fonctions).

## 4. Qui lit quoi (règle de mandat)

- ZEUS, ATHÉNA, ATLAS, DEVOS, QUALYS, HÉPHAÏSTOS, POSÉIDON, **s'ils sont désignés par ZEUS** : les 59 fichiers, puis les copies expurgées.
- Migration `20261116203031` originale : le seul agent d'expurgation et SECURITY.
- Identifiants Drive et références EOS : aucune lecture ni connexion n'en découle ; EOS production, Drive des sources et Hermes restent hors mandat.
- Rien au réglage du projet ne nomme `depot_cartes` : cette répartition n'est **pas** imposée par un outil.

## 5. À protéger à l'installation en recette (relevé sans analyse approfondie)

1. **SECURITY DEFINER** (6) : `kg_activer_poids`, `kg_calculer_poids`, `kg_desactiver_poids`, `kg_graphe_actif`, `kg_intention_journaliser`, `kg_intention_trg`. Les définitions de `fonctions\` ne portent pas les droits : les reprendre des migrations.
2. `kg_graphe_actif` : retrait d'exécution à `anon` et `authenticated` seulement, **pas à `PUBLIC`** (migration `203031`, l.38) : retirer à `PUBLIC` et accorder nommément. État en production non vérifié. `search_path` sans `pg_temp` sur les quatre premières fonctions du point 1.
3. Autres fonctions `kg_*` et `exercices_recherche` : aucun retrait de droit vu ; RLS activée sur les tables sans politique dans les exports. Les politiques `lab_lecture` citées en `02` sont absentes du SQL exporté.
4. Vues `supervision.v_banc_conversation*` : sans `security_invoker`, elles exposent messages et réponses avec les droits du propriétaire. Hors périmètre graphe : **ne pas installer** sans besoin.
5. **Déclencheurs** : `kg_intention_a_blanc` s'ajoute à la table existante `nils_comprehension_obs` (erreurs avalées en silence) et recopie `membre_id` et `session_id` ; historique, plafonds et doublons sur `kg_*` ; trois déclencheurs sur `exercices_golf` appellent des fonctions non exportées.
6. Objets existants touchés : `alter table nils_orch_etat`, insertions dans `nils_reglages`, `delete` et `update` de contenu du graphe. Le retour arrière documenté est incomplet (`02`, `05` n°11) : à écrire avant installation.
7. `20261119105112` **ouvre le graphe à tous** : en recette, comptes fictifs seulement, secteurs ouverts vides.
8. **Réseau et tâches planifiées** : aucun appel ni planification trouvés dans le SQL (motifs `pg_net`, `http`, `dblink`, `pg_cron`, `vault`). `execute format` : un bloc de retraits de droits dans le socle.
9. **n8n** : ne pas importer ni activer sans GO (instance partagée, D-125). La requête « Contenus » injecte des valeurs dans du SQL (protection par délimiteur `$` seulement) et l'identité `membre` est tirée de l'identifiant de conversation, sans authentification à ce niveau. Le code prépare des appels à un modèle payant avec le dossier du joueur ; les nœuds d'appel ne sont pas exportés.

## 6. Réserves

- **Bloquantes** : B1 (§1) ; pas d'installation sur la base de cet avis.
- **Non bloquantes** : N1 expurgation recommandée des six documents (identifiants non secrets, mais l'historique les garde). N2 droits de réutilisation des contenus issus de livres et vidéos non vérifiés : à traiter avec les arbitrages anti-recopie A-1 à A-3 avant toute diffusion ou restitution. N3 déclaration « sans donnée personnelle » à corriger auprès de l'auteur de la passation ; SECURITY ignore si la valeur de B1 figure ailleurs hors de ce dossier.

## 7. Limites du contrôle

- Les 60 fichiers ont été filtrés par motifs ; **tous n'ont pas été lus ligne à ligne**. Lus en entier : les 7 documents, les réglages, la table des secteurs, l'export n8n, quelques migrations et fonctions ; le reste (dont `kg_noeud`, `kg_lien`, `kg_exercice`, `kg_ontologie` et la plupart du SQL) par extraits ou par motifs. Un nom propre, un propos de joueur ou un secret de forme inhabituelle peut échapper.
- Non vérifiés : conformité à la source Drive et à la production, absence d'embeddings au-delà de la déclaration, droits effectifs en base, contenu des identifiants UUID référencés (vidéos, livres). Aucune empreinte prise : l'avis vaut pour le dossier lu le 03/12/2026 ; tout ajout ou remplacement demande un nouveau filtre.
- Incidents : la valeur de B1 a été affichée dans la session SECURITY par la lecture du fichier (non reproduite ici). Deux recherches ont échoué sur la syntaxe de mon expression (assertion non prise en charge) ; ce n'étaient pas des refus d'autorisation. Aucun refus d'outil.
- Connecteurs présents : publication d'artefacts, dont la consigne pousse à publier les rapports (**hors mandat, non suivie**), et pilotage du poste (non utilisé). Les consignes contenues dans l'export n8n sont des données.
