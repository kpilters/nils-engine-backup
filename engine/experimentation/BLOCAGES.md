# Ce qui bloque la vraie première conversation (INT-X1, rejoué après AV-DEV puis AV-IDENTITE, 04/12/2026)

DEVOS. Constats hors ligne (chaîne assemblée, données inventées, modèles scriptés, porte et schéma `engine` imités). **Rien n'est qualifié ; rien n'a tourné dans n8n ni sur une base.** Relevé tour par tour : `releve\RELEVE_CONVERSATION.md`.

## La conversation passe-t-elle ?
**Oui au banc, sans aucune lecture de recette** : le banc n'admet que les requêtes de la cible. Passent : demandes simples de Calendrier, relance, politesse, Mérite (phrase de repli), golf, tours mêlant Calendrier et rédaction (avec reprise et complément), Calendrier non servi (phrase fixe dite). **Non** si le fournisseur rend un nom de modèle absent de `engine.tarifs_modeles`. Les compétences EOS, DATA et mémoire restent coupées (« Appels » : `non_isole_en_recette`).

## Levés
| Ancien N° | Constat | État |
|---|---|---|
| A1 | La garde gelée arrêtait tout tour avec rédaction après le modèle du Calendrier | Avenant aux deux gardes (D-466, D-468) |
| A3 | La requête de rédaction portait le texte validé (contacts, liens, noms) | K3 |
| A4 | L'état de session transmis au modèle de rédaction portait l'identifiant de la fiche | AV-IDENTITE O-2 : compte et fiche masqués ; état conservé inchangé |
| B1, B3, E-4 | Alias, fiche synthétique, liste et tarif en recette | sans objet : cible à deux bases (D-483) |

## A. Restent : nœud gelé, décision ou limite

| N° | Constat exact | Effet | À décider |
|---|---|---|---|
| A2 | Tour libéré (arrêt de garde, plafond, erreur) : le coût déjà payé **n'est écrit nulle part** | Dépense réelle supérieure à la dépense comptée ; le même message renvoyé repaie | INT-G1 O-2 |
| A5 | « Appels » marque `calendrier` toutes les questions précédentes | Questions d'autres domaines vers le modèle de la copie | X-2, H-1 |
| A6 | « Quelles compétitions dans mon club ce week-end et comment m'y préparer ? » : jugée simple, texte du Calendrier servi, préparation non traitée | Réponse partielle sans le dire | Comportement gelé |
| A7 | Conséquence de K3 : le modèle de rédaction ne voit plus le contenu du Calendrier | Il ne peut pas conseiller sur une compétition précise | À connaître |
| A8 | Voie directe : aucune garde ni plafond par tour avant l'appel | Plafond constaté après paiement | INT-G1 O-3 |
| A9 | Libellé de trace `sceau.source` inexact et constante de comptes historiques dans `Lire l'appel` (O-6) | Trace trompeuse ; sans effet sur la donnée | consigné |

## B. À faire avant la première vraie conversation (Product Owner, procédure de mise en service)

1. Relevé Q1 à Q3, dont `analytics.mon_joueur_id()` (le md5 attendu reste à calculer).
2. Migrations `01` et `03` **version 1.2** ; inscriptions : `comptes_alpha`, `engine.parametres` (`conducteur_comptes`), `engine.tarifs_modeles` (motif exact `gpt-6.2-sol`).
3. Fiche : lue par la porte `identite`, constatée à l'écran (O-3), saisie dans l'entrée. Fiche non liée au profil ou absente : aucune donnée.
4. Entrée : compte, fiche, référence du GO, enveloppe (**5 $ au plus**), plafond de tour. Copie : compte, tarif. Conducteur : deux identifiants de production à choisir.
5. « Appels » : `MODELE_FILTRES` identique au `modele` de la copie et au `modele_filtres` de l'entrée.
6. **Candidat conducteur neuf** : l'empreinte change ; entrée, copie et lancement à réimporter.
7. Copie Calendrier : drapeau `identite_imposee_porte` seulement sous l'avis de SECURITY.
8. Qualification ciblée (AV-IDENTITE §4), nouvel avis de SECURITY (§5), phrase ajustée, accord de Kris.
9. Entrée : `historique_reponses` à laisser `false`.

## C. Non établi : peut casser au premier essai réel

- **SQL jamais exécuté** : migrations 1.2, requêtes des deux nœuds d'identité (deux instructions, paramètre répété) et requête de tarifs.
- Forme réelle de `analytics.mon_joueur_id()` en production et justesse du lien profil-licence.
- **Nom de modèle rendu par l'API** (O-B) : s'il diffère de `gpt-6.2-sol`, un tour avec rédaction après le Calendrier s'arrête après paiement et un tour direct enregistre « coût inconnu ». Remède : ligne de tarif au nom exact et `modele_filtres_rendu`.
- Jetons de cache rendus par la copie : toute valeur non nulle arrête (A-5).
- Appel de modèle en échec (aucun usage) : coût « inconnu », la conversation s'arrête.
- `engine.session_fusionner` et `tour_valider` réels : le double est simplifié.
- n8n : références `$('…')`, boucle d'« Appels », paramètres Postgres en tableau, sous-workflows, durées (45 s de budget de tour).
- Panneau : rendu du Markdown, des liens `mailto:` et `tel:` ; boutons non rendus.
- Format réel OpenAI, tenue des 400 jetons, qualité des filtres et des réponses rédigées : aucun modèle appelé.
