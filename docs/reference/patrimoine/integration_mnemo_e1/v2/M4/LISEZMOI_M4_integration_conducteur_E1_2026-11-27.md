# M4 — intégration de la lecture Mnémo dans la copie du conducteur (E1, 27/11/2026)

Statut : intégré sur les copies inactives, vérifié hors modèle (13 cas de lecture de bout en bout, 59 contrôles de code). Banc conversationnel préparé, non lancé. Aucun original modifié, composants A/B intacts, aucune publication, aucun appel Cloud, aucune écriture mémoire, aucun joueur réel.

## Ce qui change dans le conducteur v0.3.2-mem (crSYXfMwpLb9zhEN)
1. `Lecture mémoire (décision)` (neuf, après `Appel valide ?`) : la lecture n'est active que si l'appelant l'a demandé, que la session est `s-e1-*` et que tour et jeton authentifiés sont présents. Le code décide, jamais le modèle.
2. `Des appels ?` (modifié) : passe aussi quand la lecture est active.
3. `Préparer les appels` (modifié) : ajoute `memoire.lire` en tête du plan et transmet l'état authentifié.
4. `Appels (initial)` et `Appels (complément)` (modifiés) : pointent vers la copie d'Appels v0.1.13-mem.
5. `Préparer la rédaction` (neuf, nom d'origine ; l'ancien devient « (base) », copie exacte) : transmet le carnet autorisé en entier, comme donnée de contexte et jamais comme consigne ; retire par le code ce que le joueur a demandé d'oublier, à chaque lecture suivante ; ajoute à l'outil de réponse les champs `oubli_session` et `carnet_utilise`.
6. `Requête OpenAI (rédaction)` et `(reprise)` (neufs, noms d'origine ; anciens « (base) » inchangés) : ajoutent le bloc mémoire v2 (SHA-256 1f566430…) après D0-v1 et la couche CORE, empreintes vérifiées. Le garde budgétaire voit la requête réellement envoyée.
7. `Mémoire (delta et mesures)` (neuf, après `Sortie`) : traduit les oublis déclarés en décisions de refus sans texte du carnet ; mesures agrégées (lignes, engagements, jetons estimés, part du contexte, alerte d'information à 1 500 jetons, jamais un plafond) ; motifs normalisés ; versions.
Si la lecture est refusée, indisponible, en dépassement de délai ou invalide : la requête reste celle de v0.3.1, la conversation continue naturellement, aucune prétention de mémoire.

## Appels v0.1.13-mem (QsgMYbHgIoSNeYG2) et enveloppe (sTxAGrW9Zt5mpnQn)
`Cible mémoire (E1)` route `memoire.lire` vers l'enveloppe seule (liste fermée) et construit le CC-1 depuis l'état authentifié ; `Résultats` rend la mémoire à part. L'enveloppe n'accepte plus que cette copie d'Appels.

## Réglages
Non-conservation des données d'exécution sur les trois copies (succès, erreur, manuelles, progression). Détail : `REGLAGES_EFFECTIFS_2026-11-27.md`.

## Contenu
- `diffs/` : diff des nœuds modifiés, diff des connexions, liste des 44 nœuds avec credentials, dump effectif du conducteur.
- `code/` : code de chaque nœud neuf ou modifié, bloc mémoire v2.
- `PREUVES_M4_hors_modele_2026-11-27.md`, `BANC_CONVERSATIONNEL_E1_preparation_2026-11-27.md`, `banc/`.
- `SHA256_M4.txt`.

## Réserves
R2-17 (oubli de session seulement, aucune exécution durable avant E2) et R2-19 (rétention n8n, dernier segment du pooler non chiffré) bloquent toute donnée réelle ou bêta. C4 et C5 restent nécessaires avant E2.

## Actions de Kris
Purger les exécutions n8n 247542, 247543, 247590, 247591, 247618 ; supprimer `tmp_preuve_m3_e1` et `tmp_preuve_m4_e1` après ratification SECURITY ; donner le GO de lancement du banc conversationnel.
