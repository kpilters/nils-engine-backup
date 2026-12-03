# SEC-GR-COPIE : avis SECURITY du 03/12/2026 (D-217, D-230)

Objet : `docs\reference\graphrag\passation_v1_0\` avant commit. Local, lecture seule ; aucun accès n8n ou base ; `git config` non utilisé.

## Avis : commit AUTORISÉ, le dossier entier tel que listé au manifeste

Soit 62 fichiers : les 61 listés et `MANIFESTE_SHA256.txt` (SHA-256 `4839a54a211e1121348a3c7634a2920dfc4a2ce3685eb222dc81d1799ae65266`). **B1 est levé pour cette copie.** L'avis ne couvre aucun autre chemin non suivi du dépôt, et ni installation, exécution, import, ni poussée distante. Tout fichier modifié ou ajouté le rend caduc pour ce fichier.

## Vérifié

- Empreintes : les 61 recalculées (pas seulement un échantillon), 0 écart ; aucun fichier hors manifeste ; les 53 « identiques » égaux aux originaux de `depot_cartes`, les 7 « expurgés » différents.
- Migration `20261116203031` : lue ; face à l'original, une ligne de commentaire ajoutée et seule la ligne 14 modifiée (valeur fictive en ligne 15 de la copie).
- B1 : valeur comparée en mémoire, non affichée ; absente (entière et ses 12 premiers caractères) des 76 fichiers de `docs\reference\graphrag`, `preparation\GRAPHRAG` et `DECISIONS.md`.
- Six documents expurgés : relus ; les différences avec les originaux sont l'en-tête et des remplacements par repères ; aucun des 54 jetons retirés (12 caractères ou plus) ne subsiste dans la copie ; identifiant Mnémo retiré (`06`, l.14).
- Secrets (motifs : clés, jetons, mots de passe, chaînes de connexion, URL, courriels, téléphones, IP, références de projet) : aucun trouvé. Seules longues chaînes hexadécimales hors manifeste : les 19 empreintes en ligne 1 des fonctions. Les UUID vus sont dans des références de contenu (`cible_ref`, `exercices_golf`, SQL du graphe) ; aucun sur une ligne citant un membre, un compte ou une session.
- Git : rien d'indexé, aucun fichier du dossier ignoré, attribut `-text` : pas de conversion de fins de ligne attendue (la réserve du `LISEZMOI_VERSEMENT` sur ce point ne se pose pas selon `check-attr`).

## Réserves (aucune bloquante pour ce commit)

- N3 maintenue : la mention « Sans secret ni donnée personnelle » (`00`, l.7) reste dans la copie et était inexacte pour l'original (B1) ; à faire corriger par l'auteur de la passation. SECURITY **ne certifie pas** la copie « sans donnée personnelle » : le prénom « kris » y figure comme auteur ou valideur, et le contrôle repose surtout sur des motifs.
- N2 maintenue : droits de réutilisation des contenus issus de livres et vidéos non vérifiés ; arbitrages A-1 à A-3 avant diffusion ou restitution.
- Mention « texte exact » (`00`) : fausse pour la migration expurgée ; l'en-tête et le `LISEZMOI_VERSEMENT` le disent.

## Limites

- Tous les fichiers « identiques » n'ont pas été relus ligne à ligne ; un nom propre ou un secret de forme inhabituelle peut échapper.
- B1 non recherchée ailleurs (reste du dépôt, historique Git, autres espaces). L'original la contient toujours dans `depot_cartes` : ne pas le commiter.
- Règle de gouvernance : cet avis n'est pas un blocage technique d'un ajout hors liste. Ajouter le seul chemin `docs/reference/graphrag/passation_v1_0/`.
- Connecteurs présents : publication d'artefacts (sa consigne pousse à publier : hors mandat, non suivie) et pilotage du poste (non utilisé). Aucun refus d'outil.
