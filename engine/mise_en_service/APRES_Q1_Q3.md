# Après les relevés Q1 à Q3 : ce qui reste à écrire, et comment (INT-FICHE)

Équipe, local, sans production. **Aucun contenu de `02d` n'est écrit à ce jour** : il viendra du seul CSV Q2 EOS.

## 1. Entrées
Les six CSV rendus par le Product Owner (SRC-PROC §1), placés hors de tout dossier suivi tant qu'ils n'ont pas été relus (noms, droits, booléens, empreintes, texte d'une fonction ; aucune ligne métier, aucun secret).

## 2. Contrôles, dans l'ordre

| Relevé | Contrôle | Écart |
|---|---|---|
| Q1 FanZone, EOS | `lecture_seule` = `on` ; aucun homonyme ; aucun `public_create=true` sur `public` ou `extensions` ; aucune table métier en `relation_public` ; aucune `envoi_public` ; noter `pg_cron` (choix du §5 de la fiche) et les `role_connexion` | pas de migration sur la base |
| Q2 FanZone | commande 3.1 | pas de `01c` : régénérer `01c` et son retour (cas connu : geste B d'INC-DROITS, retirer les deux signatures). Le script **compare**, il ne régénère pas `01c` |
| Q3 FanZone | 35 signatures du précontrôle de `01` (version 1.2, `engine\identite\migrations\` : précontrôle inchangé) ; `definer` vrai, propriétaire `postgres` ; `sql_dyn` et `sortant` faux (sauf `nils_requete`) | pas de `01` avant lecture |
| Q3 FanZone, ligne `analytics.mon_joueur_id()` (AV-IDENTITE §6 : elle fonde la porte `identite`) | présente, `definer` vrai, propriétaire `postgres`, `sql_dyn` et `sortant` faux ; `empreinte_corps` égale au md5 du corps lu dans la pièce `core\02` (**calcul local non fait dans ID-DEV** : reste à faire) | écart de corps ou de fins de ligne : arrêt, lecture par l'équipe ; pas de `01` |
| Q2 EOS | commande 3.2 | sans arrêt : matière de `02d` |
| Q3 EOS | empreintes `kg_consulter` `71b9d9b4f83f1a2cd85c6d67628ec6e8`, `kg_apparier` `8547d04fe97c734b6ad4cb7865031fa7`, `kg_graphe_actif` `188870cd87ce7a0e06da1a50510eac2c` ; autres `kg_*` comparées ; `match_coach_chunks_hybrid` présente et son texte lu ; `sql_dyn`, `sortant` faux | `02a` différée et relue ; `02`, `03` (version 1.2) et le Calendrier non retenus |
| Q3 EOS, avenant | rien de propre à l'avenant : `engine.parametres` et `engine.tarifs_modeles` sont créés par les migrations | |

## 3. Commandes (Node épinglé, un programme par commande)

3.1

    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\mise_en_service\build\generer_02d.js fanzone "<Q2_FanZone.csv>" "C:\NILS\depot_cartes\core\consultation\corrections\migrations\20261204_01c_fanzone_definer_sans_public_NON_APPLIQUEE.sql" "C:\NILS\depot_cartes\core\consultation\corrections\RELEVE_M1_fanzone_definer_public.csv"

3.2

    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\mise_en_service\build\generer_02d.js eos "<Q2_EOS.csv>" "C:\NILS\nils-engine\engine\mise_en_service\apres_q"

## 4. Méthode de génération de `02d`

- Format exigé : CSV à virgules, en-tête exact `fonction,declencheur,ecrit_m1,ecrit_probable,usage_public,anon,acl`. Toute forme inattendue arrête sans écrire (booléen, ACL, signature à guillemets, doublon, `PUBLIC` absent).
- Retenues : `ecrit_m1` vrai et `declencheur` faux, comme la partie 2 du fichier `02d` de CORE.
- Aller : précontrôle (fonction présente, `SECURITY DEFINER`, fonction et non procédure, **ACL égale à celle du CSV**) ; accès nommés à `anon`, `authenticated`, `service_role` ; retrait à `PUBLIC` ; contrôle ; tout en une transaction.
- Retour : réaccorde `PUBLIC`, retire les seuls accès nommés absents de l'ACL du CSV (règle de CORE).
- Aucune ligne retenue : « sans objet », aucun fichier ; l'étape 1.f de la fiche disparaît.

## 5. À relire à la main avant l'avis (SECURITY)

1. Lignes `ecrit_probable` seules : listées, **non traitées**. Une écriture non textuelle leur échapperait.
2. Rôles qui ne tenaient leur accès que de `PUBLIC`, hors les trois nommés : **Q2 ne dit pas qui appelle ces fonctions**. La requête d'appelants de la partie 1 du `02d` de CORE (`pg_stat_statements`) n'est pas dans SRC-PROC ; Q1 ne donne que les rôles à connexion. À décider : relevé complémentaire (nouvel accord) ou risque accepté.
3. Déclencheurs écartés : listés par la commande.
4. Liste des fonctions à `anon` vrai : `02d` le leur conserve (comme `01c`).
5. Le SQL produit n'a **jamais été essayé sur PostgreSQL**.

## 6. Ensuite, à écrire ou mettre à jour
1. Placer les deux fichiers `02d` au chemin définitif ; ajouter leurs chemins dans `build\empreintes.js` (aller au premier groupe, retour au deuxième) ; si l'avis nomme une `02a` révisée, remplacer son chemin ; relancer `empreintes.js`.
2. Reporter nom et empreinte de `02d` au §1.f de la fiche (la fiche change : relancer `empreintes.js` ensuite).
3. Corriger E-1 (fiche §E) si ZEUS l'ouvre, par une mission sur l'entrée.
4. QUALYS (un passage), puis avis unique de SECURITY.
