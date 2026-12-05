# État conversationnel unique sur la migration 03 (INT-V11)

Statut : livré par DEVOS, **non qualifié**. Hors ligne, double en mémoire, données inventées. Aucun SQL exécuté. Remplace le repli INT-D4 (D-458) : `engine.etat`, `engine.sessions`, `engine.journal` et `engine.traces` ne sont ni lus ni écrits.

## Fichiers
- `adaptateur_etat.js` (`nils.passerelle.etat@2-tours`) : requêtes paramétrées vers `engine.tour_reserver`, `tour_tenter`, `tour_valider`, `tour_liberer`, `tour_abandonner`, `tour_inscrire_fiche`, `purger` ; une lecture de `engine.orch_etat` et `orch_tours` ; `preparer*`, `interpreter*`, `traiterTour`. Inséré tel quel dans l'entrée pilote.
- `double_engine.js` : double en mémoire de 03 (fusion de session simplifiée).
- `scenarios.js` : 15 scénarios. `node scenarios.js` (Node 22.22.3). Dernier résultat de DEVOS : 15/15.

## Règles
- Réponses des fonctions de 03 inchangées ; toute autre forme n'est jamais un succès.
- Une écriture passe toujours par une fonction de 03. Le delta est validé et fusionné par la base.
- `client_msg_id` = version d'état lue + empreinte du message : un double envoi donne `doublon_en_cours` (un seul appel) ; un tour échoué se relance avec le même message ; après validation, le même texte ouvre un nouveau tour.
- Écriture non confirmée : ni rejeu, ni libération (le bail de 75 s expire).
- K3 : message et réponse conservés sans identité ni uuid ; delta sans le membre ni l'alias ; fiche masquée dans le delta sauf aux deux emplacements que le conducteur relit (`fiche` d'un élément, `valeur` de `fiche_active`) quand ils valent la constante serveur `contexte.fiche` (INT-X1, à revoir par SECURITY) ; journal réduit à des codes et mesures (ni `lecture`, ni `plan`). `membre_id` porte `pilote-<8 premiers caractères de l'alias>`.
- Historique rendu au conducteur : 6 tours terminés, **réponses vidées** sauf ouverture explicite.
- Purge (K4) : `preparerPurge(jours <= 30)` ; planification par le Product Owner (LISEZMOI des corrections), non fournie ici.

## Limites
- Verrous, concurrence, droits, RLS, passage des paramètres par un nœud n8n : non éprouvés. Les essais PostgreSQL de CORE sur 03 sont déclarés, non rejoués.
- La lecture (version) et la réservation sont deux requêtes : entre les deux, une validation concurrente peut changer la version ; le jeton et la file de 03 restent seuls juges de l'écriture.
- `engine.etat` (migration 02) reste créé et vide ; son retrait est une migration ultérieure.
