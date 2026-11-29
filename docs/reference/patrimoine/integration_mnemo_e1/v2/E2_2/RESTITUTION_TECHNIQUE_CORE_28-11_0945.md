# Restitution technique CORE — 28/11/2026 ~09:45 (mandat « Gel C5, R3/P2, corrections L6 »)
Rien d'exécuté en écriture. Lectures seules sur EOS Recette (catalogue, carnet : structure des lignes ; `supervision.ia_tarifs`) et sur l'exécution n8n 247207 (réponse brute OpenAI). E0 non rejoué. Empreintes : `SHA256_E2-2_PREPARATIONS_28-11_v8.txt`.

## 1. Prototype figé
Dossier `CONDUCTEUR_28-11/GEL_C5_v0_1_1/` + `SHA256_GEL_C5_v0_1_1.txt` : module v0.1.1 `6f8b301c…` (et v0.1.0 `62723048…`), nœud n8n tel que déposé `fded8199…`, export du workflow inactif `crSYXfMwpLb9zhEN` version `ea0847e1…` (`792622d8…`, 45 nœuds, inactif), banc `86fc2115…`, résultats des deux passes, trois corpus, script d'équivalence, `ENVIRONNEMENT.txt` (Node, pglast, commandes).
Contrôle de reproductibilité depuis le dossier gelé : passe 2 **identique hors durées** (40/40, 9/9, 30/38, 0 invariant violé) ; équivalence nœud/module : 87 cas, 0 écart, sortie neutre sans drapeau.

## 2. Harnais R3 prêt (`HARNAIS_R3/`)
`harnais_r3_v0_1.js` (`880956f0…`) + `validation_n2_v0_1.js` (`6789ff36…`) + `FORMAT_ENTREE_R3.md` (`6c20d309…`).
- Accepte : multitour, identité authentifiée simulée, fiche active, portées de **lecture** et d'**écriture** séparées, fiches accessibles ou non, état initial (engagements et statuts, restrictions, session), questions et propositions en attente par tour, état imposé par tour.
- Restitue par tour : propositions (nature, rang, plafond, valeur, restriction, référent), décision N2 (proposable / abstention + motif, portée), ambiguïté, annulation, motif d'abstention, éléments masqués par les droits.
- Vérifie l'empreinte du module gelé avant de tourner (arrêt sinon) ; **refuse tout fichier contenant des attendus** (vérifié) ; écrit l'empreinte de l'entrée et de la sortie pour dépôt **avant** communication des attendus.
- Essai de forme sur un cas synthétique CORE (pas un cas R3) : 4 tours rejoués ; écriture hors portée → abstention `portee_non_autorisee_en_ecriture` ; fiche non lisible masquée.
- Limite : le harnais n'applique aucune écriture entre les tours ; l'état ne change que si le banc le fournit.

## 3. P2-a : protocole complet et budgété (dossier conducteur v4 §24)
87 tours, 87 à 261 appels `gpt-6.2-sol` (attendu 87 à 120) ; tarifs `supervision.ia_tarifs` ; entrée facturable = entrée − cache lu − cache écrit (vérifié sur la réponse brute 247207 : 2 461 = 1 300 + 1 161 + 0) ; coût calculé 0,0107 et 0,0225 USD par tour observé ; **plafond strict 3,00 USD** ; arrêts et métriques listés. Constat : 0 jeton lu en cache sur les 3 appels observés malgré l'écriture. L'appelant isolé est spécifié, **pas créé** (création d'un workflow sur GO). P2-b suspendu.

## 4. M2-02 / U-01 / U-03 (dossier v4 §23)
Textes, contextes et attendus exacts ; contradiction exposée ; trois options ; **aucun attendu modifié**.

## 5. Corrections L6 r8 (`L6_r8_28-11/`)
SQL `86c5d4a1…` : P3, P5, P6, P8 + `nils_qualif_empreinte` ; document `283082ad…` (référence, propriété, test pour 11 corrections, scénario 100/101/102/103 déroulé sur le code).
- **A** identité : UUID v4 serveur, stable aux révisions et au rejeu ; désignations sémantiques refusées.
- **B** P6 : défaut réel corrigé — r5 à r7 vidaient **tous** les engagements de la fiche, y compris plus récents que l'ordre. Désormais : sentinelle (tour, rang), suppression seulement sur `applique`, `obsolete`/`doublon` ne suppriment rien, verrou consultatif exclusif/partagé, atomicité, aucune heure.
- **D** qualification liée à (membre, fiche, objet, opération, statut cible, tour, rang) ; un report ne peut pas autoriser un abandon ou une réactivation ; étendu à P5, P6, P3 (reprise).
- **P9 : blocage de conception déclaré** (lignes sans rang, sources partielles, blocs sans provenance, `oubli_avant` horaire) ; P9 r7 retirée ; trois voies de sortie à arbitrer.

## 6. Séquencement 2a-ter
Installation (voies anciennes ouvertes) → validation → nouvelle baseline B1 ratifiée par SECURITY → fermeture (2f puis 2a-ter, seulement si l'oubli total légitime a un remplacement) → recette → activation. Les fichiers 2a-ter actuels ne sont pas joués en l'état (précondition `dc43dfd1…` invalidée dès l'installation).

## 7. EOS PROD — périmètre exact de lecture demandé (lot 2e), à instruire
Lecture seule, session sans écriture (`begin read only`), aucune ligne rendue, aucune donnée de joueur :
1. Liste des colonnes `fiche_id` (schéma, table, type) dans `information_schema.columns` (catalogue).
2. Pour chaque table trouvée : nombre de valeurs non nulles ; nombre hors prédicat 2e r6 ; nombre contenant `|` ; nombre en majuscules ; longueur maximale ; nombre égal à `_compte`. Agrégats uniquement.
3. Formes des valeurs hors prédicat, **masquées** (chiffres → N, lettres → A, 3 premières formes distinctes au plus), jamais les valeurs.
Aucune autre lecture.

## 8. Blocages résiduels
P9 (conception) ; R3 (corpus JEV, attendu) ; P2-a (GO, création de l'appelant) ; arbitrage M2-02/U-01/U-03 ; inventaire N-1 (W3, fonctions Edge) ; lecture EOS PROD (autorisation) ; ratification E0 par SECURITY avant G2 ; L6 suspendu.
