# Demande à SECURITY — CORE — 27/11/2026 — intégration Mnémo, étape E1 (lecture seule, synthétique)
Contexte : arbitrage de Kris du 27/11 11:38 sur le plan E1 v1. Pièces M1/M2 proposées, non exécutées, déposées dans le même dossier.

Merci de vous prononcer sur :
1. **Report de C4 et C5 avant E2** (pas avant E1). E1 est en lecture seule : le conducteur n'appelle ni `objectif_declarer` ni l'écriture de qualification. C4 (inventaire des consommateurs à 3 arguments, n8n/VPS) et C5 (qualification vérifiable) deviennent bloquants à l'ouverture d'E2. Accord, ou conditions ?
2. **Relecture de M1_01** : rôle propriétaire sans connexion avec droits de colonne (19) et 3 policies SELECT `using (true)` limitées à ce rôle ; fonction SECURITY DEFINER, `search_path` vide, exécution réservée à `nils_lecture_appel` ; login `nils_conducteur_lecture` (limite de 2 connexions, timeouts). Points d'attention : (a) identité par session+tour+jeton+bail ; (b) refus générique ; (c) aucune lecture de `carnet_a_confirmer`, oublis, signaux, journal ; (d) le login n'a aucun droit de table.
3. **Relecture de M2_01** : fixtures synthétiques, aucune ligne de registre d'ordre créée, donc pas de nuit Mnémo sur SYNTH-E1 avant E2 ; sessions de test à bail fixe.
4. **Procédure d'identifiant** (voir LISEZMOI) : création sécurisée hors chat, stockage direct dans le credential n8n via pooler de session. Quelle méthode retenez-vous (vérificateur SCRAM côté client ?).
5. **Matrice C3** : confirmer que la partie FanZone (ROLES_08) est un retest de rôles hors E1 lecture.
6. **Amendements de Kris pour E2** (à cadrer, pas à construire) : portée par information avec tour source authentique ; distinction déclaration explicite / hypothèse / propos sur un tiers / restitution du modèle ; pas de confirmation supplémentaire si l'intention explicite est établie (sous votre accord) ; règle des deux signaux à préciser ; neutralisation durable de l'oubli avant consolidation.
Rappel : aucun SQL, aucun appel Cloud avant GO distinct de Kris. Réserve R2-12 (lignes visibles sous vrai login) couverte par le contrôle E-1.
