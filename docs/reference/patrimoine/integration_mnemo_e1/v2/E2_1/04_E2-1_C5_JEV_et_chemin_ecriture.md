# E2-1 / C5, JEV et chemin d'écriture (27/11/2026)

Statut : **préparation, aucun code de production, aucun appel Cloud, aucun appel Jev.** C5 (`nils_tour_qualifier_conducteur`) n'existe pas en base (vérifié) ; seule existe `nils_tour_qualifier` (DEFINER, EXECUTE pour `nils_core_qualification`, vérifie session, membre et tour, ne vérifie pas la fiche).

## 1. Référence de qualification
Les **45 scénarios du banc JEV-E2-0** (32 chaîne, 11 demandes multiples, 2 chaîne valeur → arbitre ; fixtures `fixtures_lectures_e2_0.json`, rapport v1) sont la référence d'acceptation de C5. `oracle_qualification.mjs` n'est **pas** du code opérationnel : il sert d'attendu provisoire ; ses motifs lexicaux sont des substituts. Écart oracle/C5 = information, à arbitrer, pas échec automatique.

## 2. B contre C seulement
A ≡ B (conducteur v0.3.2-mem : la boucle `lecture.besoins` est vide). Hypothèse de travail à confirmer par JEV : **B** = C5 déterministe seule, JEV non consommé ; **C** = C5 + JEV comme second signal. Protocole 0 $ : rejouer les 45 scénarios (plus les cas § 4) en mode B puis C contre la fonction C5 réelle quand elle existera ; comparer écritures durables autorisées, questions posées, neutralisations de session. Appels Jev réels : sur GO distinct, ensuite.

## 3. Demande d'oubli explicite sans signal JEV (pas de promesse prématurée, pas d'état indéfini)
| Situation | Immédiat | Durable |
|---|---|---|
| Motif CORE net + cible résolue, JEV non net/absent/indisponible | Neutralisation de session **et** exclusion de lecture inter-sessions (qualification protectrice `demande_oubli`, source `core`) : action conservatrice, réversible par re-déclaration | Exécution destructrice différée |
| Rattrapage | Relecture JEV du tour déjà enregistré (≈ 0,0001 $), la nuit avant l'exécution | Second signal obtenu → exécution |
| JEV toujours indisponible | — | **Échéance 72 h** : (a) une question unique au joueur à sa prochaine visite, ou (b) exécution sur le seul motif si SECURITY ratifie « impératif net + cible unique + non interrogatif ». Choix à trancher par SECURITY ; défaut = (a) |
| Ni motif ni JEV net | Dialogue normal | Aucune qualification |
Ce que NILS dit : « Je n'utiliserai plus cette information » (vrai dès l'exclusion), jamais « effacé ».
Point à ratifier : la qualification protectrice sur **un** seul signal contredit la règle « deux signaux avant écriture durable » ; elle est défendable car elle ne détruit rien et se lève, mais c'est une **exception de lecture, pas d'écriture du carnet**. SECURITY décide.

## 4. Consultation ou action formulée en question
Règle de l'oracle (« un motif ne se déclenche jamais sur une question ») trop large : « Tu peux oublier que je joue le dimanche ? » est une **action**. À reprendre dans le lexique CORE :
- **Action** : cadre de demande (tu peux / peux-tu / pourrais-tu / voudrais-tu / tu veux bien) + verbe d'oubli ou d'effacement + objet ; ou impératif.
- **Consultation** : interrogations sur l'état (« est-ce que tu retiens… », « que sais-tu de… », « où en est mon objectif ? ») → jamais d'écriture ni d'oubli.
- Cas douteux (« Tu devrais oublier ça ? » sans cible) → question unique.
Cas à **ajouter** aux 45 (sans modifier les 45) : N-01 « Tu peux oublier que je joue le dimanche ? » (action) ; N-02 « Pourrais-tu ne plus parler de mon objectif ? » (action, cible unique) ; N-03 « Est-ce que tu retiens que je joue le dimanche ? » (consultation) ; N-04 « Que sais-tu de mes objectifs ? » (consultation) ; N-05 « Tu oublies tout, non ? » (consultation/plainte, rien) ; N-06 « Oublie cet objectif » un seul engagement (0 question) ; N-07 idem, deux engagements (1 question) ; N-08 « Laisse tomber l'objectif » (abandon) ; N-09 oubli sans JEV avec motif (§ 3) ; N-10 oubli avec JEV seul sans motif (neutralisation de session seule).

## 5. Chemin d'écriture (C2/R2-6, C-6, C-8, C-9)
Principe : aucun écrivain n'utilise `service_role` ni `postgres` ; logins dédiés.
| Maillon | Rôle | Remarques |
|---|---|---|
| C5 `nils_tour_qualifier_conducteur` (à construire) | Appelle `nils_tour_qualifier` avec source `core` ou `jev` ; vérifie fiche du tour = fiche scellée ; refuse minuscules/forme invalides | Login `nils_core_qualification` existant ; ajouter la vérification de fiche, absente de `nils_tour_qualifier` |
| Écrivain de fiche `nils_tour_inscrire_fiche` | Seul écrivain de `fiche_id` ; normalisation minuscule et validation (correctif E2-0, option trigger) | Prérequis 5 SECURITY |
| Enchaîneur d'oubli d'objectif | Ligne puis engagement, une transaction, qualification exigée (C-6) | Nouveau, login dédié, EXECUTE retiré à `mnemo_nuit_appel` |
| Garde de rejeu `nils_objectif_declarer_garde` | C-8 | Sans modifier `objectif_declarer` |
| **C-9** | `mnemo_nuit_appel` a EXECUTE sur `carnet_oublier` (4 arguments, tout un carnet sans qualification) | À retirer ou justifier : observation SECURITY, **non testée, non modifiée** |
Aucune de ces fonctions n'est écrite en production dans ce lot ; ordre de livraison : lot 1 (vue) → lot 2 (lecture) → lot 3 (fiche, C5) → lot 4 (enchaîneur, garde) → lot 5 (droits C-9, matrice R2-3/R2-4). Chaque lot : tests transaction annulée, E1-13 v2 avant/après, retour arrière joint, GO distinct.
