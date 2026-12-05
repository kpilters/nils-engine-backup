# AV-IDENTITE : lectures d'identité vers la cible à deux bases (ID-DEV, D1 à D5)

DEVOS, 04/12/2026. Contrat : `preparation\SOURCES\AV-IDENTITE.md` ; D-483, D-485. **Non qualifié, sans avis de SECURITY sur cette version, non importé, aucun SQL exécuté.** Local, hors ligne, valeurs inventées. Aucun commit.

## Ce qui change
| Pièce | Changement |
|---|---|
| Conducteur | deux nœuds gelés, sur `parameters.query` et `credentials` seuls (`V04_2R_RAC\src\avenant_identite.js`, appliqué à l'assemblage ; export gelé intact) |
| Conducteur, « Préparer la rédaction » (v0.4) | O-2 : compte et fiche remplacés par `[identifiant]` dans toute chaîne de la requête au modèle ; sinon forme fermée ; sinon exception |
| `migrations\` | `01` v1.2 (entrée `identite` de la porte), `03` v1.2 (table `engine.tarifs_modeles`), retour `03b` v1.2 ; `01b` de CORE inchangé |
| Entrée pilote | `compte_pilote`, `fiche_pilote` ; tarifs lus dans `engine` avec l'identifiant de l'état (sept nœuds) |
| Copie Calendrier | compte constant seul ; `alias_pilote`, `rendre_alias_a_appels`, `alias_rendu` et `filtres.membre` retirés |
| Lancement manuel | compte du Product Owner ; à supprimer après usage (O-5) |
| `mise_en_service\alias\` | **abandonné**, fichiers conservés |

## Reproduire (Node 22.22.3, un programme par commande, depuis `C:\NILS\nils-engine\engine\`)
    identite\build\assembler_migrations.js
    conducteur\V04_2R_RAC\build\assembler_noeuds.js
    conducteur\V04_2R_RAC\build\assembler_candidat_rac.js
    entree_pilote\build\assembler_entree.js
    competences\calendrier\build\assembler_enveloppe.js --reprise
    mise_en_service\build\assembler_bancs.js
    mise_en_service\build\empreintes.js
    identite\tests\essais_identite.js
    conducteur\V04_2R_RAC\tests\run_tests_candidat.js --sans-banc
    conducteur\V04_2R_RAC\tests\essais_avenant.js
    entree_pilote\tests\essais_entree.js
    competences\calendrier\tests\essais_enveloppe.js --sans-export
    mise_en_service\tests\essais_mise_en_service.js
    experimentation\banc\essais.js
    experimentation\banc\conversation.js

Résultats de DEVOS : identité 9/9 ; candidat 19/19 (sans banc) ; gardes et K3 10/10 ; entrée 21/21 ; copie 28/28 et 1 non exécuté ; mise en service 16/16 ; banc assemblé 20/20 ; état 15/15 ; Passerelle v1.1 10/10.
Candidat conducteur : sha256 `8b9b4b8f8f169a98aa8916fe458071aa123ebf62b9b3e8af1e6b09374d06d63b` (précédent `973d1ae0…`). « Appels » et Passerelle : empreintes inchangées.

## Non exécuté
- **Aucun SQL** : migrations 1.2, leurs droits, aller puis retour, requêtes des deux nœuds, requête de tarifs, requêtes de la fiche : **non essayés** sur PostgreSQL. Le banc compare leur texte à l'octet et imite leur effet.
- n8n : nœud Postgres à deux instructions avec paramètre répété, expression de paramètre, références `$('…')` : non éprouvés.
- Copie Calendrier : **réassemblée sans l'export d'origine** (chemin non fourni au mandat) par `--reprise` : seuls deux codes de `src` et la note changent ; avant reprise, les deux codes de la copie précédente étaient égaux à leurs sources. À rejouer avec l'export : `assembler_enveloppe.js "<export>"` puis `essais_enveloppe.js "<export>"` (même fichier attendu).
- `V04_2R_RAC\banc\`, `tests\run_tests.js`, groupe « chaîne » du candidat ; essais d'« Appels », `essais_d1`, `essais_d2`, `analyse_carte`.
- `empreinte_corps` de `analytics.mon_joueur_id()` (AV-IDENTITE §6) : calcul non fait.

## Attendus d'essai changés (par le contrat ; à contrôler par QUALYS)
- Candidat : « 43 gelés identiques » devient 41, 2 gardes, 2 lectures d'identité.
- Alias : essais remplacés (copie : trois ; banc : « alias rendu », « fiche synthétique vers le modèle » devient O-2 ; refus « compte réel présenté » devient sans objet).
- Mise en service, essai 9 : plancher d'emplacements 14 devenu 13, avec liste des emplacements disparus et attendus.
- Requête de tarifs : `engine.tarifs_modeles`.
- Banc, admission : cas neufs ; motif de la liste `tous` = celui du nœud gelé (`liste_pilote_generique_refusee`).

## Limites
- O-3 : fiche propre liée au profil, lien non vérifié par la base. O-6 : libellé `sceau.source` inexact, constante historique conservée.
- `membre` = `pilote-` + 8 caractères du compte, écrit dans `engine` ; non transmis aux modèles (constat du banc).
- Le masquage porte sur la forme exacte (casse indifférente) du compte et de la fiche ; une forme tronquée ou réécrite ne serait pas reconnue.
- Protections touchées (identité, masquage, droits SQL) : **revue de SECURITY avant fusion**.
