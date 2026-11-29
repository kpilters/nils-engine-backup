# E2-0 / Livrable 5 — Index unique R-1 à R-8 et R2-1 à R2-19 ; blocages E2 synthétique et bêta (27/11/2026)

Auteur : NILS CORE. Sources : verdicts SECURITY (confirmation finale avant lancement, levée B3, B4, ratification finale E1 du 27/11 soir, clôture R2G). Aucune modification. Les écarts à mon rapport de clôture du 27/11 sont signalés et corrigés ici.

## 1. Règles d'exploitation R-1 à R-8 (numérotation officielle de SECURITY)

Décision SECURITY du 27/11 : R-1 à R-5 selon la **confirmation finale avant lancement**, R-6 et R-7 selon **B3**, R-8 selon **B4**.

| Règle | Contenu officiel | Source | Statut E1 | Ma numérotation du rapport de clôture (à corriger) |
|---|---|---|---|---|
| R-1 | Interruption : un lot « démarré » sans « terminé » n'est ni relancé ni effacé ; Kris inscrit une ligne `termine` au coût conservateur et un arrêt explicite | Confirmation finale | Non déclenchée | Identique |
| R-2 | Pas de rejeu sans contrôle : aucune ligne du registre n'est supprimée ; un rejeu exige un contrôle de registre distinct confirmé par SECURITY | Confirmation finale | Respectée (2 rejeux encadrés) | Fusionnait R-2 et R-3 |
| R-3 | Le workflow appelant reste inactif, manuel, sans conservation ; ses données statiques ne sont jamais persistées | Confirmation finale | Respectée | Que j'avais en R-4 |
| R-4 | La correspondance « Conversation L<lot>-<k> = scénario » n'est jamais versée dans NILS SHARED | Confirmation finale | Respectée (table privée) | **Absente de mon tableau** |
| R-5 | Empreintes E1-13 avant et après chaque lot, écart = arrêt | Confirmation finale | Respectée (6 exécutions) | Identique |
| R-6 | Lecture humaine de E1-04 et E1-07 après le lot 2 et avant le lot 3 | B3 | Respectée | Identique |
| R-7 | E1-13 v2 avant et après chaque lot ; tout `egal_*` faux = arrêt ; sonde éventuelle avant le lot 1 | B3 | Respectée | Que j'avais mêlée à R-5 |
| R-8 | Rejeu interrompu : pas de relance ; Kris inscrit `rejeu_termine` | B4 | Non déclenchée | Identique |

Action : le rapport consolidé de clôture est à corriger sur ces numéros (tableau R-1 à R-8 et § 9). Aucune règle n'a été enfreinte (verdict SECURITY du 27/11).

## 2. Réserves R2-1 à R2-19

Légende : « E2 » = bloque l'écriture synthétique (E2 synthétique) ; « Bêta » = bloque l'ouverture à des joueurs réels (cercle fermé) ; « Réel » = bloque toute donnée réelle. Source : clôture R2G du 27/11 pour R2-1 à R2-15 ; verdict SECURITY du 27/11 soir pour les statuts.

| # | Objet | Statut | E2 | Bêta | Réel |
|---|---|---|---|---|---|
| R2-1 | `service_role` garde EXECUTE sur `engagement_changer_statut`, `carnet_signaux_ouverts`, `carnet_oublier`, `objectif_declarer` | Ouverte | **Oui** (lever ou cadrer par écrit) | Oui | Oui |
| R2-2 | `nils_ordre_purger_compte` ne purge pas `carnet_signaux` | Ouverte | Non | Oui | Oui |
| R2-3 | Droits élargis de `nils_ordre_proprietaire` | Ouverte, condition C3 | **Oui** | Oui | Oui |
| R2-4 | ROLES_08 avec MEMORY présent | Partiellement levée, condition C3 | **Oui** | Oui | Oui |
| R2-5 | Consommateurs de l'ancienne signature d'`objectif_declarer` (n8n, VPS) | Ouverte, condition C4 | **Oui** | Oui | Oui |
| R2-6 | Arbitrage `mnemo_ecriture` / `nils_ordre_appliquer_mnemo`, format de fiche | Ouverte, condition C2 (lecture tenue, écriture non arbitrée) | **Oui** | Oui | Oui |
| R2-7 | Scripts en un seul bloc DO, contrôle d'atomicité | Règle permanente | Règle | Règle | Règle |
| R2-8 | `service_role` peut effacer le carnet de tout joueur (`carnet_oublier` à 4 arguments) | Ouverte | Non | Oui | Oui |
| R2-9 | `postgres` membre permanent de `service_role` | Ouverte (non relevée le 27/11) | Non | Oui | Oui |
| R2-10 | Charge envoyée au modèle non conservée ; texte oublié lu par le modèle | Ouverte | Non | Si modèle Cloud | Oui |
| R2-11 | Empreintes d'attente et d'oubli : données pseudonymisées devinables | Ouverte | Non | Oui | Oui |
| R2-12 | Contrôles sur lignes visibles sous le vrai login | Règle permanente (levée pour R2G) | Règle | Règle | Règle |
| R2-13 | Levée d'un oubli non journalisée (compteur `oublis_retires` à 0) | Ouverte, comportement ratifié | Non | Oui | Oui |
| R2-14 | Attestation `--readmission-ratifiee` déclarative | **Fermée** avec le pilote R2G ; leçon reprise en C5 | Non | Non | Non |
| R2-15 | Console non capturée, pas de compteur d'appels | Ouverte. **Capture de console exigée pour E2** ; compteur et charge hachée avant donnée réelle | **Capture : oui** | Oui | Oui |
| R2-16 | **Définition non retrouvée** dans les verdicts relus par SECURITY ni par CORE | **À reconstituer** | ? | ? | ? |
| R2-17 | « Oublie ça » limité à la conversation en cours ; pas d'oubli durable | Ouverte ; objet d'E2a | Non (c'est l'objet d'E2) | **Oui** | Oui |
| R2-18 | Injection par texte de joueur | Levée pour E1 ; à revoir avant bêta | Non | **Oui** | Oui |
| R2-19 | Purge des exécutions 247542 et 247543 ; limite du credential de lecture | Ouverte (non vérifiable par SECURITY) | Non | **Oui** | **Oui** |

Notes : R2-16 et R2-19 ne sont pas définis dans les verdicts relus : **R2-19 est repris du libellé de mon rapport de clôture**, R2-16 n'a pas de définition connue de moi. **Action : retrouver ou redéfinir R2-16 avec SECURITY avant toute ratification de l'index.** Aucune définition inventée ici.

## 3. Prérequis de sécurité pour E2 synthétique (verdict SECURITY du 27/11 soir, § 5)

| # | Prérequis | Statut | Qui | Dans E2-0 |
|---|---|---|---|---|
| 1 | Exclusion de SYNTH-E1 de `mnemo_v_tours` et preuve par comptage sous le login de nuit | **Non fait** : 14 tours E1 visibles aujourd'hui | CORE → SECURITY | Projet préparé (livrable 3) |
| 2 | Chemin d'écriture arbitré par écrit (R2-6, C2) : ni `service_role` ni `postgres`, logins dédiés | Ouvert | CORE → SECURITY | Non |
| 3 | Matrice des droits retestée (C3 : R2-3, R2-4) | Ouvert | SECURITY, CORE | Non |
| 4 | R2-1 levée ou cadrée ; C4 (inventaire) ; C5 (qualification vérifiable) | Ouvert | CORE, Kris (VPS) | Spécification de C5 : réponse JEV |
| 5 | Décision écrite sur la fiche ; UUID minuscules pour E2 | En préparation | CORE → SECURITY | Livrables 1 et 2 |
| 6 | Capture de console par nuit, hachage du pilote et du manifeste revérifié, comptes SYNTH-E2-* distincts | À prévoir | CORE, MEMORY | Non |
| 7 | Nouvelle référence d'empreintes E1-13 pour E2 (SYNTH-E1 reste gelée) | À construire | CORE | Non |
| 8 | GO de Kris : un par nuit Mnémo, un par appel Cloud | Non donné | Kris | Non |
| 9 | Sonde v3 sur GO distinct avant le premier vrai jeton (sinon prérequis bêta) | À qualifier | SECURITY, CORE | Non |
| 10 | Jev M5 et chaîne d'identité | Cette livraison | CORE, JEV | Réponse JEV, livrables 1 et 2 |

## 4. Blocages E2 synthétique vs bêta vs données réelles

| Niveau | Bloque |
|---|---|
| **E2 synthétique** | Prérequis 1 à 8 ci-dessus (et 9 si de vrais jetons) ; R2-1, R2-3, R2-4, R2-5, R2-6, capture R2-15 |
| **Bêta (cercle fermé)** | R2-1 complète, R2-2, R2-8, R2-9, R2-13, R2-17, R2-18, R2-19 ; code de l'écrivain de fiche, contrainte et contrôle d'appartenance ; générateur de jetons éprouvé ; `requete_id` opaque ; affichage et consentement ; réserves d'isolation du 26/11 |
| **Données réelles** | R2-10, R2-11, R2-15 (compteur d'appels, charge hachée), R2-19, `requete_id` opaque, segment pooler non chiffré avec certificat non vérifié, identifiants historiques |

Aucune réserve de bêta ne bloque E2 synthétique, hors le prérequis de sécurité listé.

## 5. Nettoyages (rappel, états du 27/11 soir)

N1 non vérifiable par SECURITY ; **N2 non fait** (6 exécutions conservées) ; **N3 fait** (confirmé) ; N4 et N5 en attente de décision ; N6 non vérifié ; N7 constaté ; N8 à corriger avant un nouveau banc ; retour arrière complet de l'installation E1 **à ne pas lancer** avant la décision sur E2 (ordre : couper puis supprimer le credential de lecture, puis M1_01, puis M2_01).
