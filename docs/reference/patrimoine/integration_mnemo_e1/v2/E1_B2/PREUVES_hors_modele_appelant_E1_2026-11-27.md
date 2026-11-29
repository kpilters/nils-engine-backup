# Preuves hors modèle — appelant E1 v0.2 (aucun appel Cloud, aucun modèle)

Méthode : les six blocs de code de l'appelant sont exécutés localement avec un conducteur factice qui renvoie des sorties de la forme réelle (versions, étapes mesurées, mesures de mémoire). Fichiers : `preuves/banc_hors_modele_appelant_E1.js` et `preuves/resultat_banc_hors_modele.json`.

| Contrôle | Résultat |
|---|---|
| Lots 1 à 4 avec réponses neutres : 12 + 9 + 10 + 10 = 41 tours, aucun arrêt, coût simulé du lot de 0,13 à 0,17 $ | conforme |
| E-2 : champs transmis au conducteur, identiques à chaque tour : budget, chaine, client_msg_id, date_ref, garde_budget, historique, jeton, memoire_e1, message, moteur_cognitif, session, session_id, tour_id, v, version. Ni identité, ni simulation, ni auth_memoire | conforme |
| Oubli réapparu (mot interdit au tour 3 de E1-04) : le scénario s'arrête, le tour 4 n'est pas joué, le banc continue | conforme |
| Fuite d'un joueur vers l'autre (E1-02) : arrêt de tout le lot, 7 tours non joués | conforme |
| Coût réel au-delà du plafond de 1,5 $ : arrêt après 2 tours | conforme |
| Coût inconnu (étape non mesurée) : arrêt après 1 tour | conforme |
| Jeton affiché dans une réponse : arrêt « exposition technique » | conforme |
| E-5 : rapports technique et conversations sans jeton, session, identifiant de tour, version ni empreinte | conforme |
| Étiquettes des conversations tirées au sort (« Conversation L2-1 », « L2-2 »), correspondance dans une sortie séparée à ne pas partager | conforme |

Les « anomalies » que le banc relève avec des réponses neutres (par exemple « oubli_non_declare ») sont voulues : elles prouvent que les règles « exige » se déclenchent quand la réponse ne contient pas ce qui est attendu.

## Ce que ces preuves ne montrent pas
Elles ne prouvent rien sur la qualité des réponses du modèle, qui n'est mesurée qu'au lancement. Le texte posé dans n8n a été relu après dépôt (nœuds, connexions, réglages) mais pas comparé caractère par caractère à ces sources : SECURITY peut relire le workflow dans n8n.
