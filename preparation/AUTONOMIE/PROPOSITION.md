# Proposition unique : autonomie opérationnelle et Alpha permanente

ZEUS, 04/12/2026 (D-505). **Proposée, non accordée, rien appliqué.** Conception non essayée, sans avis de SECURITY. Faits d'accès lus ce jour : `.claude\settings.json`, définitions `hephaistos` et `poseidon`, `outils\N8N_ACCES_LISEZMOI.md`, `outils\PG_ACCES_LISEZMOI.md`, `preparation\MAINTENANCE\DOC_CLAUDE_CODE.md`.

## 1. Ce qui manque aujourd'hui

- Bases : l'accès d'écriture des agents se limite aux deux recettes.
- n8n : le script ne touche que les workflows « NILS ENGINE — » étiquetés ; il ne crée aucun identifiant, n'exécute rien, et sa liste de nœuds ne comprend pas le déclencheur de conversation. La clé ouvre toute l'instance, partagée avec le chat actuel : la protection du chat n'y est qu'une règle du script.
- Claude Code : aucune règle n'autorise les scripts d'accès ; le contrôle automatique juge chaque appel (trois refus « Unauthorized Access » sur ce chantier).

## 2. Changements permanents

| N° | Changement | Détail | Nature de la protection |
|---|---|---|---|
| C1 | **Instance n8n dédiée à ENGINE** | Neuve, ne contenant que les identifiants d'ENGINE ; HÉPHAÏSTOS y a la gestion complète des workflows ; copie propre d'« Appels » ; entrée de conversation publiée, réservée au compte de Kris | Le chat actuel est hors d'atteinte : autre instance, autre clé |
| C2 | **Rôle de déploiement EOS** | Propriétaire du seul schéma `engine` ; migrations, purge, listes, tarifs, traces | Droits de la base |
| C3 | **Rôle de déploiement FanZone** | Propriétaire du seul schéma `nils_consultation` (la porte) ; aucune écriture sur les tables métier | Droits de la base pour l'écriture. **Limite : qui écrit la porte peut élargir ce qu'elle lit**, y compris pour d'autres comptes, dans la limite des droits accordés au rôle. Compensation : avis SECURITY sur tout changement de la porte |
| C4 | **Lecture pour améliorer** | Traces de conversation d'ENGINE (compte de Kris seul, 30 jours) ; lecture métier pseudonymisée (ACC-FACTORY, déjà préparée, D-488) | Rôles en lecture seule |
| C5 | **Scripts d'accès protégés et règles explicites** | Scripts stables placés dans un dossier que les agents ne peuvent pas modifier (`C:\NILS\acces\`) ; règles `allow` étroites sur ces seuls scripts ; description de l'environnement au réglage utilisateur ; témoins après application | Explicite, sans mode sans contrôle. Documenté, **non essayé** : aucune règle ne garantit l'absence de refus. Même compte Windows : pas d'isolation parfaite |
| C6 | **GO ALPHA permanent** | Migrations dans `engine` et `nils_consultation`, workflows, imports, publications, tests, bancs, diagnostics, corrections, déploiements et retours arrière sur C1 à C3, dans le budget modèle mensuel (plafond existant) | Remplace les GO par opération |

**Portée par agent** : ZEUS pilote, lit les états et enchaîne ; aucun accès direct neuf. DEVOS écrit, assemble, livre. HÉPHAÏSTOS : n8n d'ENGINE (C1). POSÉIDON : C2, C3, C4. QUALYS : bancs et lecture ; porte un verdict sur les changements d'identité ou de droits, banc automatique pour le reste. SECURITY : changements de protections, de droits, de la porte, et risques Critiques.

**Restent à Kris** : tables métier, droits et corps des fonctions de FanZone hors `nils_consultation` ; nouveaux utilisateurs ; secrets et clés ; plafond de dépense ; réglages `.claude` et scripts protégés (rares) ; irréversible ; incidents FanZone.

## 3. Conditions antérieures à modifier explicitement

- **D-376** : ne s'applique plus à l'environnement ENGINE dédié (avis écrit permanent de SECURITY au lieu d'un avis par candidat). Elle reste entière ailleurs.
- **D-450 / exécutions** : sur l'instance dédiée, conservation 30 jours au plus, **lisible par les agents** pour le diagnostic.
- **Identité** : la Factory peut manipuler l'identifiant du compte et de la fiche de Kris dans la configuration d'ENGINE, sans les écrire au dépôt.
- **Entrée** : publiée en permanence, authentifiée.
- **QUALYS avant fusion** : satisfaite par le banc automatique pour les changements sans identité ni droits.

## 4. La procédure actuelle, avec ces accès

| Gestes de `PROC-UNIQUE` | Ensuite |
|---|---|
| 0 empreintes | Factory |
| 1 « c'est ma fiche » | première requête de l'installation unique (Kris), puis plus rien |
| 2 migrations, 3 inscription | installation unique (Kris) pour ce qui exige l'administrateur ; ensuite Factory |
| 4, 5 contrôles et porte | Factory |
| 6 mots de passe, identifiants | Kris, une fois |
| 7 purge, 8 passerelle, 9 imports, 10 « Appels », 11 essais | Factory |
| 12 calendrier, conversation | Kris, en golfeur |
| 13 remise en état | supprimé |

## 5. Interventions de Kris, une seule fois

1. La phrase du §6.
2. Appliquer le lot de réglages (règles explicites, scripts protégés, blocs D-491 et D-505, correction de `zeus.md`).
3. Créer l'instance n8n dédiée et sa clé ; y saisir l'identifiant OpenAI ; plafond de dépense.
4. Coller deux fichiers d'installation (un par base), préparés à partir des migrations déjà qualifiées et des rôles C2, C3 ; poser les mots de passe.

## 6. Accord

« J'accorde le principe de la proposition AUTONOMIE : instance n8n dédiée à NILS ENGINE ; rôles de déploiement limités aux schémas engine sur EOS et nils_consultation sur FanZone, sans écriture sur les tables métier, en sachant que celui qui écrit la porte peut élargir ce qu'elle lit ; lecture des traces d'ENGINE de mon compte et lecture métier pseudonymisée ; règles explicites sur des scripts protégés ; GO ALPHA permanent ; et les modifications de D-376, D-450, de l'identité, de l'entrée et de la qualification décrites au §3, pour le seul environnement ENGINE. J'autorise la préparation locale et un avis de SECURITY. Rien n'est installé sans l'installation unique que je ferai moi-même. »

## 7. Après l'accord

Une mission DEVOS (fichiers d'installation, politiques des scripts, copie d'« Appels », entrée de conversation ; aucune reconstruction), une revue ciblée de QUALYS, un avis de SECURITY, puis l'installation unique. La convergence MNÉMO et le raccordement des compétences suivent dans l'environnement permanent.
