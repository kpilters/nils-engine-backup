CORE, revue du paquet de consultation (04/12). La conception est retenue. Rien n'est à appliquer. Aucune intervention en production, aucun secret, aucune donnée. Merci de livrer les corrections suivantes, avec retour arrière et manifeste, dans C:\NILS\depot_cartes\core\consultation\corrections\.

M1. Fournis la liste des signatures des fonctions SECURITY DEFINER qui écrivent et restent exécutables par PUBLIC (les 33 ne sont pas dans le paquet) et une migration séparée 01c avec son retour (au besoin 02d pour EOS) : pour chacune, hors déclencheurs, accorder d'abord EXECUTE nommément à anon, authenticated, service_role et à tout autre rôle qui en dépend d'après le relevé, puis retirer EXECUTE à PUBLIC. Aucun corps modifié ; les accès actuels de ces rôles sont conservés. Retour : réaccorder à PUBLIC.
M2. Dans 01, retirer la fonction « requete » (liste des modes, _appeler, précontrôle).
M3. Dans 01, « calendrier » retire la clé « fiche » fournie par l'appelant, comme « membre ».
M4. Dans 01 et 02, le précontrôle arrête la migration si nils_consultation, engine, nils_passerelle ou nils_engine existent déjà.
M5. Scinder 02b : 02b (consultation seule) et 02c (destruction d'engine et de nils_engine).

M6. Schéma engine : il faut la réservation, la validation et la libération des tours (jeton, bail, client_msg_id, idempotence, ordre, statut), aujourd'hui assurées par nils_orch_etat, nils_orch_tours et leurs fonctions en EOS Recette. Propose une migration complémentaire 03, avec retour, qui transpose l'existant, et une purge réglable (30 jours).
M7. Alignement proposition v1.1 et migration : « fiche » (voir M3) et les autres divergences ; « mes_tournois » lit « offset » et non « saison ».
M8. Un pré-contrôle GraphRAG en échec ne doit pas empêcher la création du schéma engine.
M9. Le motif de contrôle des noms de fonction de la passerelle refuse « tour1_tour2 ».
M10. Passerelle, nœuds de code (essais hors ligne) : des « args » en texte illisible, « null » ou vide deviennent {} au lieu d'être refusés ; « fonction » ou « compte » fournis en tableau d'un élément sont admis ; un retour {r:null} lève une exception au nœud de sortie ; à vérifier : une durée dépassée sortirait « base_indisponible » et non le code 57014. La borne de 8000 caractères refuse un vecteur de 1024 ou 1536 dimensions : dis la dimension réelle.
M11. Retour de « calendrier » : donne la forme exacte (clés, membre rendu ou non) et les clés d'arguments admises pour « calendrier » et « dossier ».

Deux précisions à donner : pour chaque fonction du catalogue, est-elle SECURITY INVOKER sur des tables à RLS, contient-elle du SQL dynamique ou un appel sortant ; « conseil_contenus » accepte-t-il un vecteur « emb » au-delà de la limite de 8000 caractères des arguments.
