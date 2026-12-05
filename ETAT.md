# ETAT — NILS ENGINE (état courant)

Tenu par ZEUS. [V] vérifié ; [D] déclaré ; [I] inconnu. Historique : `preparation\ARCHIVES\` et `DECISIONS.md`.

## Règles permanentes (à appliquer à chaque session ; à ne pas archiver)

- **D-491, sécurité proportionnée** (`preparation\MAINTENANCE\DOCTRINE_NILS_FACTORY.md` §8) : constats classés **Critique** (destruction, altération non autorisée de données réelles, divulgation de secrets, accès illégitime aux comptes) / À corriger / Durcissement. **Seul le Critique bloque.** ZEUS rappelle la grille dans chaque mandat SECURITY et arbitre le non critique. Contrôles automatiques, protections essentielles et accord de Kris pour la production : inchangés.
- Inscription dans `zeus.md` et `security.md` : textes prêts (`preparation\MAINTENANCE\D-491\`), à appliquer par Kris après relecture de SECURITY. **Pas encore fait.**

- **D-505, autonomie opérationnelle** (doctrine §9) : la Factory développe, teste, déploie dans ses accès ; Kris teste en golfeur et n'est sollicité que pour le stratégique, le fonctionnel, l'architecture majeure, les accès que lui seul accorde et le critique ou irréversible. Aucun accès nouveau avant accord, avis et application.
- **D-506** : Kris veut un chat ENGINE permanent. Aucun accès d'agent en production : rien de `PROC-UNIQUE` n'est jouable par la Factory aujourd'hui. **Point de reprise : ALPHA-C (athena) en cours, puis DEVOS ; **ACCORD d'accès donné (D-507)** ; GO Alpha permanent actif seulement après avis SECURITY sans Critique et installation unique de Kris.** Contrat `CONTRAT_ALPHA.md` livré (D-508) ; ALPHA-A et ALPHA-B suspendues sur deux refus (D-509, D-510). **D-512 : analyse d'organisation remise ; atelier isolé recommandé ; la demande D-511 est en pause jusqu'au choix de Kris. Aucune délégation en cours.** Ancien point de reprise (D-511), si le palliatif est choisi : Kris applique `preparation\AUTONOMIE\autoMode_fragment.txt` au réglage utilisateur, redémarre, puis dit la phrase de `SEC-REGLAGE.md` §4. Alors : témoin, puis relance A et B aux conditions du §2 (actions refusées et effets exclus ; sous-dossier temporaire neuf ; premier nouveau refus : arrêt), contrat `CONTRAT_ALPHA.md` v2, arbitrages D-508.** Ensuite QUALYS, SECURITY, installation.

- **D-513 (priorité actuelle)** : retrouver le chat de recette (v0.4.2-r) et reprendre les essais ; attend le GO de recette de Kris, puis avis court SECURITY, puis HÉPHAÏSTOS. Chantiers Alpha permanente et atelier en pause.

## Cap (D-446, D-458)

- Sources uniques : FanZone Production (métier), EOS Production (connaissances) ; passerelle commune (patrimoine repris de CORE, passation close) ; schéma `engine` dans EOS ; cible : deux projets Supabase.
- Priorité : première conversation fonctionnelle, avant la comparaison S1 (reportée). Ordre : Calendrier, Analystes, Index, Mérite, EOS et GraphRAG.
- Aucune modification de production ni migration sans accord explicite.

## Où en est la première conversation

- **D-483 : architecture cible dès la première conversation** : alias et lectures de recette abandonnés. Avenant identité développé hors ligne (D-487), candidat conducteur `8b9b4b8f…06d63b`. Rien importé, appliqué ni exécuté.
- **Sept relevés de production déposés par Kris (D-489)** [V présence].
- REL-AN livré (D-490) : EOS sans blocage ; FanZone : `pg_net` signalé, portée en instruction (SEC-NET) ; projet `PROC-UNIQUE.md`.
- **D-491 : sécurité proportionnée** (doctrine §8) : seul le « Critique » bloque.
- ID-Q livré (D-493) : avenant accepté hors ligne, un point refusé (F-1, vérification bloquante du rattachement).
- SEC-NET livré (D-494) : `pg_net` écrit « BLOQUÉ » avant la grille D-491, **à reclasser** ; non levé d'ici là. `02d`, SQL et purge admis sous conditions.
- ID-F1 : second refus (D-498). **D-499** : finalisation sans modifier la fiche ni rejouer ; `PROC-UNIQUE` prévaut ; contrôles refusés « non faits ».
- **D-501 : SECURITY autorise sous conditions** (`AVIS-UNIQUE-2B`) ; `pg_net` « à corriger ». QUALYS : F-1 acceptable après report (D-500).
- **D-503 : procédure remise à Kris** (`preparation\SOURCES\PROC-UNIQUE.md`). F-1 accepté, SECURITY sans Critique. **Reste sa phrase (§C) et sa séance.** Aucune délégation en cours.
- **D-504 : mise en service validée, guidage pas à pas dans la conversation.** Point de reprise : préparatifs et phrase présentés ; phrase attendue ; aucun geste joué. `PROC-UNIQUE` figée à `0e97945e…96de`.
- Après la séance : relecture d'« Appels » sous GO de ZEUS, consignation (codes, durées, coût), backlog sécurité, commit sur branche, puis convergence MNÉMO.
- REL-01c livrée (D-496). Ensuite : correction et contrôle ciblé QUALYS de F-1, une passe courte de SECURITY (candidat, reclassement, phrase, variantes `01c`, blocs D-491), procédure finale. Aucun nouveau cycle.
- Accès Factory : préparé hors ligne (D-488), qualification après la première conversation. Puis convergence avec MNÉMO.
- **Principe (Kris)** : adapter directement le gelé incompatible, pas de provisoire.
- `AVIS-UNIQUE.md` (candidat `973d1ae0…`) est périmé : ne pas suivre son §2.

## En attente de Kris

1. **La séance de mise en service** (`PROC-UNIQUE`), après la phrase du §C.
2. Hors ENGINE (D-491) : INC-DROITS A et B (geste B non fait au relevé) ; INC-BREVO.
3. Avant le 10/12 : dépublication de `C8…` ; option : règle de refus sur `03.js` ; verdict du lecteur S1 (D-408) si la comparaison reprend.

## Restrictions

- D-376 : entière tant que SECURITY n'a pas rendu un avis écrit pour le nouveau candidat.

## Git [D]

- `main` ; non commités : suivi, `engine\passerelle\`, `competences\`, `appels\`, `entree_pilote\`, `experimentation\`, `mise_en_service\`, conducteur RAC (candidat exclu), `preparation\SOURCES\`, `SECURITE\`, `RACCORD\ANA\`. À porter sur une branche. Ne pas commiter `.claude\*`, `etudes\ATLAS-E02`, `.worktrees`, `RACCORD\D1\extraction\03.js`.

## Budget [D]

`ENV-QUALYS` 5,936486 USD sur 15 ; plafond OpenAI 50 USD par mois ; plafond de dépense à poser chez le fournisseur avant la séance.
