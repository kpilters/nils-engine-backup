# E2 / C-9 — EXECUTE de `mnemo_nuit_appel` sur `carnet_oublier` : preuves et proposition (27/11/2026, 23:10)

Statut : **lecture seule** (code du pilote et des composants de nuit ; catalogue et journal de la base EOS Recette `obaggzabonueuzgwxmja`). Aucune modification de base, aucune nuit, aucun appel Cloud. Rien n'est révoqué. Destinataires : CORE et SECURITY.

## 1. USAGE (conclusion)

**Le droit EXECUTE de `mnemo_nuit_appel` sur `carnet_oublier` (4 arguments) n'est utilisé par aucun composant de nuit en service.** Le pilote v2.3 et le moteur Mnémo n'appellent que `carnet_consolider` et `nils_ordre_ligne_verifier` (moteur) et `carnet_oublier_ligne` à 9 arguments (pilote, avec qualification). Le seul code qui appelle `carnet_oublier` sous le login de nuit est un **test de la Phase A du 26/11**, clos. **Je propose le retrait** pour `mnemo_nuit_appel`, avec retour arrière immédiat. Aucun chemin de remplacement n'est nécessaire aujourd'hui.

Ce que le retrait protège : un appel sans clés **vide tout le carnet** d'un couple (membre, fiche) sans qualification, sans ordre, sans frontière et sans contrôle d'appartenance du tour.

## 2. Chaque utilisation de `carnet_oublier` à quatre arguments

Recherche exhaustive dans tous les fichiers de nuit déposés (`C5_run`, `deploiement_w3`, `deploiement_w3_v2_3_a_valider`, `candidat_v0_2_3`, `mnemo_kit`) et dans la base.

| # | Où | Appel | Nature | En service ? |
|---|---|---|---|---|
| U-1 | `phase_a_longitudinal.py` L152 (copie du candidat, SHA-256 `9ec704c0…a8a` = copie racine, identiques) | `select public.carnet_oublier(%s,%s,null,null)` sur fiche vide | Test négatif : « fiche vide refusée par carnet_oublier » | Non : script de Phase A, **jamais importé ni appelé** par le pilote v2.3 ni par le moteur (0 référence) |
| U-2 | idem L169 | `select public.carnet_oublier(%s,%s,%s::text[],null)` avec `["obj2"]` | Test : « oubli de l'engagement obj2 (carnet_oublier ciblé) : exécuté sous mnemo_nuit » | Non : même script, Phase A de R2 (26/11), close |
| U-3 | `mnemo_kit/outils/mnemo.py` L102 | `select public.carnet_oublier(%s,%s)` à **deux** arguments | Outil v0.1 de l'agent Hermes (kit d'installation) | **Impossible aujourd'hui** : aucune signature à deux arguments n'existe (seule `carnet_oublier(text,text,text[],bigint)`). À vérifier sur W3 que l'outil n'est pas installé |
| U-4 | `test_v023_oubli_autorite.py` L172 (SHA-256 `50e64905…`) | `"carnet_oublier(" not in code` | **Garde statique** : vérifie que le code du moteur n'appelle pas la fonction | Oui, c'est une preuve de non-usage |
| U-5 | `verifier_droits_complement_mnemo.py` L9 (SHA-256 `7a88ab12…`, ancien, R2 v3.1) | Vérifie que EXECUTE est **accordé** (attendu `True`) | Vérificateur historique, hors manifeste v2.3 | Obsolète : il **contredirait** le retrait. Le vérificateur courant `verifier_connexion_mnemo_r2v34.py` (SHA-256 `77c4a523…`) ne teste pas `carnet_oublier` |
| U-6 | Fonctions de la base | Recherche de `carnet_oublier(` dans le corps de toutes les fonctions `public` | **Aucune** autre fonction ne l'appelle | — |

**Chemins de nuit réellement utilisés** (preuve par le code) : moteur `mnemo_v0_2_3_candidat.py` L311 `carnet_consolider` (10 arguments) et L326 `nils_ordre_ligne_verifier` ; pilote `qualification_integree_r2.py` L114 `carnet_oublier_ligne` (**9 arguments**, avec empreinte, tour, version). Le journal confirme : six oublis de portée `ligne` par `mnemo_nuit` (26/11 18:09 → 27/11 08:34).

**Journal et statistiques** : une seule entrée `oubli` de portée `cles` (26/11 18:09:51), juste après un oubli de ligne de 18:09:50 par `mnemo_nuit` : cohérent avec le test U-2 de la Phase A. **Attention, le journal ne prouve pas l'appelant** : `carnet_oublier` n'écrit pas `par` (valeur par défaut = propriétaire de la fonction, d'où `mnemo_carnet_proprietaire`), alors que `carnet_oublier_ligne` y écrit `session_user`. Autre constat : la trace de l'appelant n'existe que dans `carnet_joueur.maj_par`, écrasée à la mise à jour suivante. `pg_stat_user_functions` ne comptabilise rien (suivi des fonctions désactivé).

## 3. Les droits constatés (catalogue, 27/11)

`carnet_oublier(text,text,text[],bigint)` : propriétaire `mnemo_carnet_proprietaire`, SECURITY DEFINER, **une seule surcharge**. ACL : `mnemo_carnet_proprietaire`, `service_role`, `mnemo_nuit_appel`. `mnemo_nuit` en hérite (membre de `mnemo_nuit_appel` et `mnemo_lecture`). `nils_core_qualification` : **non**. `nils_conducteur_lecture` : non (déjà établi par SECURITY).

## 4. Le droit est-il nécessaire ? Non, pour trois raisons

1. Aucun appelant en service (§ 2, U-6).
2. La décision 1 de Kris (« Oublie cet objectif » retire l'information **et** l'engagement) ne passe pas par le login de nuit : l'engagement est de la compétence de CORE/NPE (`objectif_declarer`, `engagement_changer_statut`), et le contrat SECURITY interdit déjà `objectif_declarer` à `mnemo_nuit` (vérificateur courant, état « après GO »).
3. Mnémo n'écrit jamais un oubli d'engagement : le test U-4 le garantit statiquement.

## 5. Proposition (NON EXÉCUTÉE ; transaction annulée d'abord, GO distinct)

```sql
-- Lot 2 / C-9 : retrait de l'EXECUTE de mnemo_nuit_appel sur carnet_oublier (4 arguments)
revoke execute on function public.carnet_oublier(text,text,text[],bigint) from mnemo_nuit_appel;

-- Preuves (sous le login de nuit, lecture seule)
select has_function_privilege('mnemo_nuit', 'public.carnet_oublier(text,text,text[],bigint)', 'EXECUTE');           -- attendu false
select has_function_privilege('mnemo_nuit', 'public.carnet_oublier_ligne(text,text,text,text,bigint,text,text,jsonb,integer)', 'EXECUTE'); -- attendu true
select has_function_privilege('mnemo_nuit', 'public.carnet_consolider(text,text,text,bigint,text,text,text,integer,jsonb,jsonb)', 'EXECUTE'); -- attendu true
select proacl from pg_proc where oid = 'public.carnet_oublier(text,text,text[],bigint)'::regprocedure;
  -- attendu : {mnemo_carnet_proprietaire=X/…,service_role=X/…}

-- Retour arrière
grant execute on function public.carnet_oublier(text,text,text[],bigint) to mnemo_nuit_appel;
```

Effets attendus : aucune donnée touchée ; empreintes E1-13 des tables inchangées ; seule l'ACL de la fonction change. Un appel sous `mnemo_nuit` doit lever `permission denied`. Dix contrôles du vérificateur courant (signatures et droits de `mnemo_nuit`) doivent rester conformes.

**Tests à joindre** : (a) transaction annulée : `set local role mnemo_nuit` puis appel de `carnet_oublier` sur un couple SYNTH-E2 de test → refus, aucune écriture ; (b) rejeu d'une nuit sandbox du pilote (banc) : aucune régression, puisque le pilote n'appelle pas la fonction ; (c) vérificateur courant avec une ligne ajoutée « `carnet_oublier` : EXECUTE refusé pour `mnemo_nuit` » (ajout au manifeste = nouveau SHA-256, à faire dans la v2.4, non sur le v2.3).

**Conséquence assumée** : le script de Phase A (`phase_a_longitudinal.py`, U-1 et U-2) échouerait à ces deux tests s'il était relancé. Phase A est close ; aucun rejeu n'est prévu. Le script reste dans le manifeste, non lancé.

## 6. Si l'on veut quand même conserver un usage (non recommandé, non nécessaire aujourd'hui)

Chemin minimal pour un retrait d'engagement par un composant de nuit : une **nouvelle** fonction `nils_ordre_engagement_oubli(membre, fiche, clés, tour_id)` propriété de `nils_ordre_proprietaire`, qui (1) exige la qualification `demande_oubli` du tour pour ce membre et cette fiche, (2) vérifie que le tour appartient à (membre, fiche), (3) inscrit l'ordre par `nils_ordre_appliquer` pour chaque clé, (4) refuse le rejeu (`objectif_declarer` ne doit pas recréer une clé oubliée : C-8), et (5) n'est exécutable que par l'écrivain désigné (CORE/conducteur d'écriture), jamais par `mnemo_nuit`. Cette fonction relève du chemin d'écriture E2b ; **je ne la propose pas dans ce lot**.

## 7. Ce qui reste hors de cette vérification

- **`service_role`** garde EXECUTE sur `carnet_oublier`. Je n'ai pas lu les workflows n8n : une recherche par nom n'en montre aucun portant « mnemo » ; 22 workflows « conducteur » sont tous inactifs, et le login de lecture du conducteur n'a pas le droit. Je n'ai pas ouvert leur contenu. **CORE doit confirmer** qu'aucun n8n n'appelle la fonction avant tout retrait pour `service_role` (hors périmètre de C-9).
- **W3** : je n'ai pas exécuté `Scan_consommateurs_w3.ps1` (il cherche déjà `carnet_oublier`). À lancer par Kris avant le GO du retrait : il couvre U-3 (outil Hermes v0.1) et tout script non déposé dans NILS SHARED. La recherche faite ici porte sur les copies déposées.
- Le correctif de la frontière d'oubli (C-6) et l'absence de garde de rejeu d'`objectif_declarer` (C-8) restent traités par CORE (lot 2) ; ce dossier ne les modifie pas.

## 8. Demande

- **SECURITY** : ratifier le retrait pour `mnemo_nuit_appel` et le cadre de test (transaction annulée, login `mnemo_nuit`).
- **CORE** : confirmer l'absence d'appelant n8n/`service_role`, intégrer le retrait au lot 2 avec la correction de `nils_ordre_ligne_oubli`.
- **Kris** : lancer le scan W3 (lecture seule) ; GO distinct pour l'exécution.
