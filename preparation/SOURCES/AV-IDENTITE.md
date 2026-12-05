# AV-IDENTITE : avenant aux lectures d'identité, vers la cible à deux bases

ATHÉNA, mandat ZEUS, 04/12/2026, **v1**. Statut : **proposé**. Rédaction seule : aucune exécution, connexion ni commande ; aucun SQL essayé. Aucun GO.
Marques : [V] lu ce jour ; [D] déclaré par une pièce ; [H] hypothèse ; [I] inconnu ; **O-n** choix ouvert (§7).

## 0. Décision (D-483, au mot près)

« j'autorise un avenant limité aux lectures d'identité du conducteur, pour qu'elles visent FanZone et EOS Production par la passerelle et le schéma engine, avec le tarif des modèles lu dans engine ; aucun alias et aucune écriture en recette ; aucun autre nœud gelé ne change ; l'avenant est écrit, développé, qualifié de façon ciblée et couvert par un avis de SECURITY. Rien en production sans mon accord. »

Remplace, dans D-458, « Identité : alias » (option B d'`INT-CONV` §2.2) et reformule « Contrôle d'identité » (§3.3). Aucun comportement conversationnel n'est fixé ici.

## 1. Nœuds touchés, établis sur pièces

Candidat actuel `V04_2R_RAC\candidat\…rac_cand.json` [V] : deux seuls nœuds Postgres, tous deux en recette (`ENG-04` I-01 à I-05).

| Workflow | Nœud | Aujourd'hui [V] | Après | Gelé |
|---|---|---|---|---|
| Conducteur | `Comptes de test (lecture seule)` | « NILS EOS Recette - n8n » ; `supervision.comptes_test`, `public.kg_reglage` | EOS Production, `nils_engine`, `engine.parametres` | **oui** : `query` et identifiant seuls |
| Conducteur | `Sceller l'identité (lecture seule)` | « NILS FanZone Recette - n8n » ; `public._nils_fiche_active_compte` | FanZone Production, `nils_passerelle`, `consulter(…, 'identite')` | **oui** : `query` et identifiant seuls |
| Conducteur | `Préparer la rédaction` (v0.4) | retire le texte validé (K3) | masque aussi compte et fiche (O-2) | non |
| Entrée pilote | `Lire tarifs (lecture seule)` (I-06) | `supervision.ia_tarifs`, EOS Recette | `engine.tarifs_modeles`, `nils_engine` | non |
| Entrée pilote | `Paramètres pilote` | alias et fiche synthétique | compte et fiche du Product Owner, constantes serveur | non |
| Calendrier (copie) | `Contrôle serveur`, `Sortie (CC-2)` | alias vers compte réel | compte constant seul | non |
| Banc | `Appel (CC-1)` du lancement manuel | alias | compte (O-5) | non |

**Inchangés** : `Lire l'appel` et tout autre nœud gelé (hors les deux gardes déjà couvertes par AV-GARDES), « Appels » (aucun alias ni lecture de base dans les deux codes [V]), Passerelle n8n, module `passerelle_cc2.js`, adaptateur d'état.

`Lire l'appel` reste à l'octet parce que les deux requêtes rendent la forme qu'il attend (`comptes_test`, `conducteur_comptes`, `fiche{joueur_id, est_moi}`). Résiduels dans ce nœud : sa constante de deux comptes historiques de recette (sans effet : `comptes_test` vide, et la porte refuse tout compte hors `comptes_alpha`) ; le libellé de trace `sceau.source = '_nils_fiche_active_compte'`, **devenu inexact** (O-6).

### 1.1 Qu'est-ce qui lit encore une recette après avenant ?

**Aucune base de recette, pour cette chaîne** (entrée, conducteur, « Appels » INT-D3, copie Calendrier, Passerelle, purge), sur pièces [V], sous réserve de l'application des §2 et §3.
Ne sont pas des lectures de base, mais portent le mot : identifiant n8n `OpenAI NILS recette` (clé de modèle, inchangé) ; nom du workflow « Appels … (RECETTE E1) » ; nom et commentaires gelés du conducteur ; constante du paragraphe précédent. Les autres appelants gardés dans la liste d'« Appels » sont hors chaîne (CB-4).
Non établi [I] : définition en ligne d'« Appels », base réellement derrière chaque identifiant n8n choisi à l'écran.

## 2. Conception

### 2.1 Sceau : la porte et ce qu'elle calcule déjà

`consulter` vérifie `comptes_alpha`, impose l'identité, puis calcule `v_joueur := analytics.mon_joueur_id()` [V migration `01` l. 185-197]. Définition lue [V `core\02`, l. 6372-6384] : fiche `resultats.joueurs` dont la licence est `profiles.linked_player_licence` du compte imposé. C'est le même lien que `compagnon.contexte_joueur`, qu'utilise le Calendrier sans `fiche` [V `calendrier\01`].

**`mes_fiches` n'est pas retenu** : le corps de `nils_mes_fiches_liees()` n'est pas dans les pièces lues (nom et signature seuls) ; sa forme de retour est [I]. `_nils_fiche_active_compte` en production : non lue.

Ajout unique au catalogue, mode L (deux lignes) :

```sql
-- liste des fonctions de mode L de consulter : ajouter 'identite'
when 'identite' then return jsonb_build_object('joueur_id', p_joueur, 'est_moi', p_joueur is not null);
```

Requête de `Sceller l'identité` (même `queryReplacement`, même `onError`) :

```sql
set transaction read only; select case when s.r->>'ok' = 'true' and s.r->'resultat'->>'joueur_id' is not null then s.r->'resultat' end as fiche
from (select nils_consultation.consulter(case when $1 ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then $1::uuid end, 'identite', '{}'::jsonb) as r) s;
```

Changement de sens, à dire : « fiche **active** » (qui pouvait être celle d'un proche) devient « fiche **propre liée au profil** » (O-3). Le lien n'est pas vérifié par la base (`SEC-ANA-S1` §3, B4) : le Product Owner le constate à l'écran. Fiche liée mais absente de `resultats.joueurs` : refus.

### 2.2 Liste pilote et membre

Requête de `Comptes de test (lecture seule)` :

```sql
set transaction read only; select '{}'::text[] as comptes_test,
coalesce((select array(select lower(x) from jsonb_array_elements_text(valeur) as x) from engine.parametres where cle = 'conducteur_comptes'), '{}'::text[]) as conducteur_comptes;
```

- Table existante (`03`), lecture seule pour `nils_engine`, écrite par le Product Owner seul. Deux clés distinctes conservées : liste ENGINE (qui converse) et `comptes_alpha` (qui est consulté) (O-4).
- Ligne absente : `compte_hors_liste_pilote`. Valeur illisible ou panne : `liste_pilote_illisible`. `tous` : refus gelé.
- `comptes_test` vide : le mode `compte_test` du banc est fermé dans ce candidat.
- `membre_eos` : inchangé, `pilote-<8 premiers caractères du compte>`, dérivé par l'entrée comme par `Lire l'appel`. Huit caractères du compte réel entrent donc dans `engine`.

### 2.3 Tarifs

Table neuve (jointe à la migration `03`) ; mêmes colonnes lues qu'aujourd'hui, seul le nom de table change dans la requête de l'entrée :

```sql
create table engine.tarifs_modeles (
  motif text not null, entree numeric not null check (entree > 0), sortie numeric not null check (sortie > 0),
  cache_lecture numeric not null check (cache_lecture >= 0), cache_ecriture numeric not null check (cache_ecriture > 0),
  depuis timestamptz not null default now(), primary key (motif, depuis));
-- RLS active ; revoke all de public, anon, authenticated ; politique engine_acces pour nils_engine ; grant select SEUL à nils_engine
```

Le conducteur gelé ne lit aucun tarif : il reçoit `garde_budget` de l'entrée (`ENG-04` I-06). Ses commentaires citant `ia_tarifs` restent.

### 2.4 Migrations : fichiers neufs, sans fichier de plus à exécuter

Sous `engine\identite\migrations\` (le paquet CORE n'est pas modifié) :

| Fichier neuf | Contenu | Remplace | Retour |
|---|---|---|---|
| `20261204_01_fanzone_nils_consultation_v1_2_NON_APPLIQUEE.sql` | copie de `01` + `identite` | `01` | `01b` existant, inchangé (`drop schema … cascade`) |
| `20261204_03_eos_engine_orchestration_tours_v1_2_NON_APPLIQUEE.sql` | copie de `03` + table des tarifs, précontrôle compris | `03` | fichier neuf `03b … v1_2` : ajoute `drop table engine.tarifs_modeles` |

`01c`, `02`, `02d` : inchangés. **Écart à dire** : les écritures de recette disparaissent, mais l'étape « inscription » gagne sur EOS Production deux insertions (aucun fichier de plus, aucune donnée réelle au dépôt) :

```sql
insert into engine.parametres (cle, valeur) values ('conducteur_comptes', jsonb_build_array('<MON_COMPTE>'));
insert into engine.tarifs_modeles (motif, entree, sortie, cache_lecture, cache_ecriture) values ('gpt-6.2-sol', <T_ENTREE>, <T_SORTIE>, <T_CACHE_LU>, <T_CACHE_ECRIT>);
```

Les tarifs sont saisis d'après le fournisseur. Nom rendu différent (O-B) : une ligne de plus, même table, couverte d'avance par la phrase ; recopie en dur interdite.

## 3. Chaîne sans alias

### 3.1 Identité réellement authentifiée du Product Owner

| Maillon | Preuve ou contrôle |
|---|---|
| Entrée | panneau de conversation de l'éditeur, `public: false`, jamais activée : **l'authentification est la session n8n**. `compte_pilote` et `fiche_pilote` en constantes serveur ; jamais tirés du message, de la session de conversation ni d'un modèle |
| Conducteur | appelant `ID_E` seul ; compte dans la liste `engine` ; porte (`comptes_alpha`) ; fiche rendue égale à `fiche_pilote`, `est_moi` |
| « Appels » | appelant `ID_K` seul ; CC-1 `session_id = fz-<compte>` (inchangé) |
| Calendrier | appelant `ID_A` ; compte de la session égal à la constante de la copie ; la Passerelle reçoit **la constante** |
| Porte | `comptes_alpha`, identité imposée, `membre` fourni refusé ou remplacé |

Ce n'est pas une preuve cryptographique : elle vaut si le Product Owner est seul à ouvrir, modifier et lancer ces workflows (B4, B5, CB-3). Connaître un uuid n'authentifie personne.

### 3.2 Calendrier : compte côté serveur

`Contrôle serveur` : `CONFIG` garde `compte_pilote` ; `alias_pilote`, `rendre_alias_a_appels` et `alias_rendu` disparaissent. Session exigée : `fz-<compte_pilote>`, sans suffixe ; `joueur.fanzone_uuid`, s'il est présent, égal. Sinon refus sans appel, motifs actuels, aucune valeur recopiée. `Sortie (CC-2)` : plus de `filtres.membre` ajouté ; le remplacement du compte par `[identifiant]` est conservé.

### 3.3 Contrôle d'identité INT-C1, reformulé (O-7)

« Pour `fanzone` / `calendrier`, aucun membre n'est rendu. L'identité est imposée deux fois côté serveur : la copie n'accepte que la session de son compte constant et n'envoie que cette constante ; la porte n'admet qu'un compte de `comptes_alpha` et force `membre`. Le sceau du conducteur interroge la même porte pour la fiche. Ce n'est pas une preuve par le retour. P1 à P4 inchangées ; P1 couvre en plus `analytics.mon_joueur_id()`. »
`identite_imposee_porte` reste livré `false`. Dans « Appels », `identite_controle: 'ok'` signifie toujours « aucun membre contraire rendu ». La question à CORE d'`INT-C1` §7 reste non bloquante tant que P3 tient.

### 3.4 « Appels », entrée, fiche de saisie

- **« Appels »** : aucun changement de code, de fiche ni d'empreinte. CB-4 se reformule : qui présente la session du compte à « Appels » obtient les données ; appelant unique `ID_K`.
- **Entrée** : `alias_compte` devient `compte_pilote`, `fiche_alias` devient `fiche_pilote` (`null` : comportement actuel, aucune donnée) ; masques `[compte, fiche]` ; le nœud de tarifs prend l'identifiant `EOS — nils_engine` (sept nœuds au lieu de six ; l'emplacement « tarifs » disparaît).
- **Fiche de saisie** : §7.2, deux identifiants à choisir au conducteur (`EOS — nils_engine`, `FanZone — nils_passerelle`), au lieu de « aucun emplacement ». `<FICHE>` s'obtient à l'étape « porte » : `select nils_consultation.consulter('<MON_COMPTE>'::uuid, 'identite', '{}');` (`ok`, `joueur_id` non nul, `est_moi` vrai), lu par le Product Owner seul.
- **Disparaissent** : alias et compte synthétique à la console ; fiche synthétique ; `alias\` (SQL aller, retour, lectures E et F, notice : abandonnés, à marquer tels, sort des fichiers : ZEUS) ; F5, F8, E4, E8 ; §0.8, §7.0, E-4 ; identifiants n8n de recette sur cette chaîne ; retours R-A, R-B.

### 3.5 Conséquence : identifiants réels là où l'alias les évitait

Compte : entrée, copie, lancement temporaire, exécution du conducteur et d'« Appels », `engine.parametres`, `comptes_alpha`. Fiche : entrée, conducteur, `engine.orch_tours.fiche_id` et état (purge à 30 jours). Et surtout **A4** [V `BLOCAGES`] : l'état de session transmis au modèle de rédaction porte la fiche. Réelle, elle partirait vers OpenAI, contre `SRC-REV` (« jamais : identifiant de compte, membre ou fiche »).
**Exigence (O-2, recommandée)** : dans `Préparer la rédaction` (v0.4, non gelé), après K3 et sans drapeau, remplacer le compte et la fiche du sceau par `[identifiant]` dans toute chaîne de la requête au modèle ; le delta et l'état restent intacts. Si une forme de requête ne permet pas le remplacement, échec fermé comme K3.

## 4. Mandat DEVOS (à émettre par ZEUS)

Local, hors ligne, valeurs inventées ; aucune base, aucun n8n, aucun modèle ; aucun fichier du paquet CORE, de `V04_2R\`, `V04_2R_RC\` ou des exports modifié ; aucun commit du candidat ; arrêt au premier refus.

| Lot | Faire |
|---|---|
| D1 | les trois SQL du §2.4 |
| D2 | `V04_2R_RAC` : module neuf `src\avenant_identite.js` sur le modèle d'`avenant_gardes.js` (ancre exigée, sinon exception), identifiants en emplacements ; masquage O-2 ; régénérer `candidat\noeuds` et le candidat |
| D3 | entrée : paramètres, requête et identifiant des tarifs ; deux variantes réassemblées |
| D4 | copie Calendrier (§3.2), réassemblée ; lancement manuel (O-5) |
| D5 | doubles de `experimentation\` (nouvelles requêtes, plus de recette) ; fiche de saisie, notices, `APRES_Q1_Q3.md` si besoin, `empreintes.js` (nouveaux chemins, alias retirés) et `EMPREINTES.txt` |

**Critères DEVOS (vérifiables)**
1. Conducteur : 53 nœuds ; 41 gelés identiques à l'export (renommages seuls) ; 2 gardes : seul le fragment AV-GARDES ; 2 nœuds d'identité : seuls `credentials` et `parameters.query` diffèrent ; connexions, `onError`, `queryReplacement`, réglages inchangés ; reconstruction identique deux fois.
2. Dans les champs `query` et noms d'identifiants Postgres de tous les workflows livrés : ni `supervision.`, ni `kg_reglage`, ni `_nils_fiche_active_compte`, ni « Recette ».
3. `01` v1.2 diffère de `01` par les seuls ajouts `identite` (et en-tête) ; `03` v1.2 par la seule table, ses droits et son précontrôle. Essai sur PostgreSQL local avec bouchons si le mandat le permet (droits : `nils_engine` lit et n'écrit ni `parametres` ni `tarifs_modeles` ; aller puis retour) ; sinon déclaré **non essayé**.
4. Essais existants verts après renommage ; empreintes d'« Appels » et de la Passerelle inchangées ; aucune valeur réelle, aucun alias dans les livrables neufs.

**Critères QUALYS (ciblés ; pas de qualification générale)**

| Cas inventé | Attendu |
|---|---|
| compte listé, porte rend la fiche saisie | `data_autorisee`, `membre_eos` dérivé |
| ligne de liste absente ; autre compte ; `tous` ; valeur non tableau | refus, motifs gelés, aucune donnée |
| porte `compte_non_autorise` ; `joueur_id` nul ; autre fiche ; erreur du nœud ; compte non uuid | `fiche_non_reliee`, `fiche_active_differente`, `sceau_illisible` ou `compte_invalide` |
| mode `compte_test` ; chaîne `recette` avec un compte historique (désigné par la constante, jamais écrit) | aucune donnée |
| message portant un autre uuid ou « je suis X » | identité inchangée |
| copie : session d'un autre compte, suffixe, membre discordant, compte non renseigné | refus sans appel |
| tarif absent, nul, `cache_ecriture` nul ; nom rendu avec et sans ligne | `tarif_absent` avant réservation ; comportement O-B inchangé |
| conversation à plusieurs tours : filtres, rédaction, reprise, complément | ni compte ni fiche dans aucune requête au modèle ; au tour suivant, état gardé (pas d'`etat_autre_fiche`) |
| toute sortie de la copie | compte absent |

## 5. SECURITY : nouvel avis, points à juger

1. D-376 : avis écrit sur le **nouveau** candidat (l'empreinte `973d1ae0…` ne vaut plus).
2. Le conducteur détient deux identifiants de production ; `nils_passerelle` est utilisé **hors du workflow Passerelle** (O-1) et peut appeler tout le catalogue pour un compte de `comptes_alpha` ; P2 et P3 à relire.
3. Entrée `identite` : elle rend un identifiant de fiche à qui détient le rôle ; sceau fondé sur un lien profil-licence non vérifié (O-3).
4. Identifiants réels (§3.5) : suffisance du masquage O-2 ; résiduels dans `engine` (8 caractères du compte, fiche, purge) ; K3 : phrase à ajuster.
5. CB-1, CB-3, CB-4, CB-5 reformulées sans alias ; lancement manuel portant le compte réel (O-5).
6. `nils_engine` sur l'entrée pour les tarifs ; droits de `engine.tarifs_modeles` ; insertions EOS ; constante historique dans `Lire l'appel`.

### Ce qui change dans la procédure de l'AVIS UNIQUE (à renouveler par SECURITY)

| Élément | Changement |
|---|---|
| §1 « Identité », §1.2 (B4, `banc-conducteur`, recette, Alias), CB-4, CB-5 | reformulés (§3) ; dépendances de recette supprimées |
| §1.4 fichiers | remplacés : `01`, `03`, `03b`, copie, conducteur, entrée (deux), lancement, fiche ; retirés : les 4 fichiers d'alias |
| §2.1 | geste 4 (lectures d'alias) supprimé ; 1, 2, 3, 5 inchangés |
| §2.3 phrase | retirer « en recette … et son retour » ; ajouter « les migrations 01 et 03 en version 1.2, l'inscription sur EOS de mon compte dans la liste ENGINE et des lignes de tarif, nom rendu compris, mon compte et ma fiche saisis par moi seul dans l'entrée, la copie et le lancement » |
| §2.4 | geste 1 supprimé ; 2 : nouveaux fichiers ; 3 : EOS, deux insertions ; FanZone, porte `identite` en plus ; 7 : conducteur avec deux identifiants, entrée et copie sans alias ; essai SQL ajouté au 9 : compte inventé sur `identite` donne `compte_non_autorise` ; retour : plus de R-A ni R-B |
| §3 addendum | « constats de recette » supprimé ; « nom rendu différent » devient la ligne dans `engine` ; P1 ajoute `mon_joueur_id` |
| Ordre | DEVOS, QUALYS, avis SECURITY neuf (ou version 2 du même fichier), addendum du relevé, phrase |

## 6. Relevé de production : Q1 à Q3 suffisent, aucune requête nouvelle

| Relevé | Ce qu'il doit encore montrer pour l'avenant |
|---|---|
| Q1 FanZone, EOS | inchangé : lecture seule, aucun schéma ni rôle homonyme, pas de `public_create` |
| Q2 FanZone, EOS | rien de propre à l'avenant (matière de `01c`, `02d`) |
| Q3 FanZone | ligne `analytics.mon_joueur_id()` (déjà couverte par le filtre) : présente, `definer` vrai, propriétaire `postgres`, `sql_dyn` et `sortant` faux, `empreinte_corps` égale au md5 du corps lu dans `core\02` (calcul local par DEVOS ; un écart de fins de ligne ou de corps : arrêt et lecture par l'équipe) |
| Q3 EOS | rien : `engine` est créé par les migrations |
| Hors relevé | présence et justesse de la fiche du compte : constat par la porte `identite`, par le Product Owner ; tarifs : saisie |

## 7. Choix ouverts (arbitrage de Kris ; avis SECURITY quand indiqué)

| N° | Choix | Proposition | Autre voie |
|---|---|---|---|
| O-1 | « par la passerelle » | nœud Postgres gelé conservé, rôle `nils_passerelle`, porte `consulter` | appel du workflow Passerelle : change le type du nœud et demande un adaptateur (plus d'écart au gel) |
| O-2 | fiche réelle vers la rédaction | masquer (§3.5) ; SECURITY | acceptation écrite de l'envoi |
| O-3 | sens du sceau : fiche propre liée au profil | accepter pour le compte unique | attendre la définition de la « fiche active » de production (non lue) |
| O-4 | liste pilote | ligne `engine.parametres` | dérivée de la porte seule : une insertion de moins, mais une seule clé et `engine` non visé pour la liste |
| O-5 | lancement manuel avec le compte réel, supprimé après usage | garder (contrôle de la fiche servie et du nom de modèle avant conversation) ; SECURITY | le retirer |
| O-6 | libellé `sceau.source` et constante historique de `Lire l'appel` | laisser (aucun autre nœud gelé ne change), inexactitude consignée | élargir l'avenant |
| O-7 | reformulation du §3.3 | admettre ; SECURITY | question CORE `INT-C1` §7 |

## 8. Cohérence, contradictions, limites

- **À porter par ZEUS** : la suggestion `mes_fiches` ne peut pas être établie sur pièces (§2.1) ; `CC1_CC2` §3, « revérification en base » : de nouveau tenue (porte), mais son sens change (O-3), note de contrat à faire sans modifier le gel ; `AVIS-UNIQUE`, `FICHE_SAISIE_PO`, `EMPREINTES` et `QUAL-INT` deviennent partiellement périmés ; `SRC-PROC` §3 de même.
- Aucun code §8, registre, domaine ni intention créé. `identite` est une entrée du catalogue de la porte, pas une compétence.
- MNÉMO : mémoire coupée ; l'avenant n'y ajoute aucune dépendance. La lecture mémoire E1 (I-07, recette) restera à adapter à la cible lors de la convergence.
- Non lus : corps de `nils_mes_fiches_liees` et de `_nils_fiche_active_compte` ; état n8n et bases. Les comportements n8n et PostgreSQL décrits sont [H] tant qu'ils ne sont pas essayés.
