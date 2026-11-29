# M4 — preuves hors modèle (27/11/2026)

Aucun appel Cloud, aucun appel payant, aucune écriture mémoire, aucun joueur réel. Données SYNTH-E1 seulement. Les trois copies restent inactives.

## 1. Conformité et empreintes (avant et après)
| Contrôle | Résultat |
|---|---|
| Copies conformes aux originaux avant modification | oui (35 nœuds du conducteur identiques à v0.3.1 hors les 4 nœuds modifiés et les 5 nœuds neufs ; trois nœuds renommés « (base) » sans changement de paramètres ni de connexions) |
| D0-v1 | SHA-256 fd850d0d…c456b3 présent à l'identique dans les deux nœuds « (base) », vérifié avant et après |
| Couche CORE | SHA-256 25cc3092…378035 identique avant et après |
| Bloc mémoire v2 | SHA-256 1f566430…24ae785 (2 026 caractères), intégré dans les deux nœuds neufs ; vérifié à chaque requête (échec franc sans appel si l'empreinte diffère) |
| Requête de modèle | instructions = D0 + couche CORE + bloc (bloc ajouté seulement quand une lecture mémoire est active) ; gpt-6.2-sol, effort medium, 4 000 jetons de sortie, store false vérifiés par le code |
| Originaux | conducteur v0.3.1 et Appels v0.1.12 non modifiés |

## 2. Chemin de lecture de bout en bout (copie d'Appels -> enveloppe -> base, login dédié)
Banc temporaire (archivé), 13 cas, résultats agrégés dans la table `tmp_preuve_m4_e1` (aucun texte de carnet, aucun jeton).

| Cas | Attendu | Obtenu |
|---|---|---|
| 01 A fiche 1 | ok, fiche + compte, 1 engagement, 3 tours non consolidés | ok · 3 lignes + 1 engagement · compte 1 ligne · tnc 3 |
| 02 A fiche 2 | ok, fiche 2 seule | ok · 1 + 1 |
| 03 A sans fiche | ok, compte seul | ok · fiche absente · compte 1 |
| 04 A compte seul | ok, compte seul | ok |
| 05 B fiche 1 | ok, rien de A | ok · 2 + 1 |
| 06 session B, jeton de A | refus | refus identite_refusee |
| 07 état authentifié absent | refus sans lecture | refus etat_authentifie_absent (0 ms) |
| 08 session hors périmètre | refus | refus session_hors_perimetre_e1 |
| 09 délai dépassé (budget 1 ms) | indisponible, conversation poursuivie | indisponible delai_depasse |
| 10 réponse invalide | erreur sans transmission | erreur cc2_invalide |
| 11 bail expiré | refus | refus identite_refusee |
| 12 tour terminé | refus | refus identite_refusee |
| 13 jeton rejoué | refus | refus identite_refusee |

13 cas sur 13 conformes ; appels de modèle 0 ; le jeton n'apparaît dans aucune réponse ; seul `requete_id` (identifiant technique session:tour construit par le conducteur) contient la session, jamais transmis au modèle.

## 3. Contrôles de code hors n8n (59 sur 59)
Préparation du carnet (23) : carnet transmis entier, aucun filtre ni quota ni troncature, injection traitée comme donnée, statuts non nominaux sans effet sur la requête, oubli de session appliqué à chaque lecture suivante (par clé et par empreinte de texte). Requêtes modèle et adaptateur (16) : D0 et couche intactes, bloc ajouté, garde budgétaire voit la requête réelle, références inconnues refusées. Décision, delta, mesures, cible (20). Sources et sorties dans `banc/tests_locaux_hors_n8n/`.

## 4. Limites assumées
- Le conducteur lui-même n'a pas été exécuté de bout en bout : son déclencheur n'est pas exécutable par l'outil, et un tour complet atteindrait le modèle. Le banc conversationnel E1 le fait, sur GO.
- Les exécutions n8n 247590, 247591 et 247618 (banc temporaire) ont été conservées pendant le diagnostic : 247591 et 247618 contiennent du carnet synthétique SYNTH-E1. À purger, comme 247542 et 247543.
- `tmp_preuve_m3_e1` et `tmp_preuve_m4_e1` : à supprimer par Kris après ratification SECURITY.
