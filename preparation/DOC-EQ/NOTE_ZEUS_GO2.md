# Note de ZEUS à Kris : reprise documentaire et conditions du GO 2

29/11/2026, GO 0. Sources : `DOC-EQ-1_passations_et_patrimoine.md`, `DOC-EQ-2_AR1_MNEMO.md` (ATHÉNA, lecture de G: sous exclusions, rien d'exclu ouvert) ; D-049, D-052, D-053.

**Verdict : les conditions du GO 2 peuvent être réunies tout de suite, sur deux décisions de Kris** (projet D-054 ci-dessous). Aucune passation n'est nécessaire au GO 2. Il reste 7 questions ciblées, qui ne bloquent que des lots précis, plus tard.

## 1. Ce qu'attendaient les passations

| Disponible dans la documentation | Manquant bloquant (lot visé) | Manquant complémentaire |
|---|---|---|
| Architecture et état du conducteur v0.4.0-cand : `V04_28-11`, LISEZMOI, 25 fichiers pour 25 lignes de manifeste [V] | **I3, contrat R4/AIG v2 seulement** : l. 83 et 392 (motif « naissance ») contiennent-elles une donnée réelle ? (QR-C1, ou examen par Kris) | État final des travaux CORE hors de S (QR-C4) |
| Empreintes de gel : contrat v0.4 `461dccd6…03f2af` (manifestes v3 à v5), export gelé `792622d8…6f86394`, candidat `daf83f8b…`, R4/AIG v2 `41dc385e…`, harnais R3 `880956f0…` [D manifestes] → **P-15 levé** | **Exécution d'I4** (déjà sous veto) : version de Node, fichiers lus et écrits (QR-C2) ; 97 tests sans entrées R3 ? (QR-C3, B9) | Empreinte complète de D0-v1 [I] (pas une entrée des lots) |
| Contrats, phasage, ordre des GO, verdicts de SECURITY du 28/11, décisions de convergence | **I5 et `M4\banc\`** : classement CORP-01 écrit, fichier par fichier (QR-J1) | — |
| Copies MNEMO A et B : listes, manifestes, provenance (DOC-EQ-2) | **I5, contrat q1.6** : introuvable par nom (QR-J2) | — |
| Quatre entrées d'I2 (a) présentes, manifeste LEGACY de 31 lignes [D] | **I2 (b)**, hors chemin critique : méthode d'assainissement des six exports (QR-L1, B6) | — |
| MEMORY, SKILLS, GOLF INTELLIGENCE, TRAJECTOIRE, SECURITY : rien d'indispensable ne manque | — | — |

**Non confirmable aujourd'hui [I]**, et sans effet sur un import de fichiers : états de n8n et de Supabase, tâches programmées, travaux non déposés.

## 2. AR-1 : recommandation

**Retenir la copie A (`01_CORE\INTEGRATION_MNEMO_E1\`) comme référence pour tout I1**, avec les règles d'application R-1 à R-5 de DOC-EQ-2 §3.

- **Pourquoi** : A est la seule copie conforme aux manifestes de CORE, selon les noms et les valeurs déclarées (M4 : 28/28 contre 3/28 ; E2-0 : 6/6 contre 5/6 ; ARBITRAGE v5 et C4 Fanzone présents dans A seulement). Aucune révision de CORE n'est plus avancée dans B. Ce qui n'existe que dans B, ce sont des verdicts, des copies de MEMORY et des pièces SECURITY hors du lot. C'est conforme à A4 de DECISIONS v4.
- **Règles** :
  - R-1 : la demande d'arbitrage M1/M2 de SECURITY est prise dans B, seule copie qui l'a ;
  - R-2 : les fichiers de MEMORY viennent de leurs originaux, `03_MEMORY_PROGRESSION` ;
  - R-3 : les verdicts de SECURITY ne sont pas importés ;
  - R-4 : un fichier commun dont l'empreinte est égale est un `DOUBLON` ; différente, il est `DIVERGENT` ;
  - R-5 : les exclusions s'appliquent quelle que soit la copie.
- **Avis de ZEUS** : le fichier `HERMES_lignes_preparees_FANZONE_C4…` passe en `DIFFERE`. Hermes reste hors de NILS FACTORY.
- **Confirmation en I1** (précisions de Kris) : les empreintes calculées en I1 confirment ce choix. En cas d'écart avec un manifeste, l'import du fichier est suspendu et l'écart est présenté à Kris. Une absence de manifeste est signalée sans extrapolation. Un cas est déjà connu : le manifeste MEMORY de B cite un fichier `HERMES_…C4_C5` introuvable sous ce nom.

## 3. Projet de décision (à confirmer par Kris)

> **D-054. Reprise documentaire : modification de D-049 A3 ; AR-1**
> - **A3.1 modifiée** : la condition « réception de la passation CORE » est remplacée par **l'équivalence documentaire** établie par DOC-EQ-1. La même équivalence remplace la passation CORE dans la condition d'import n8n de D-044. Le statut des entrées R3 et l'autorisation explicite de Kris restent requis pour cet import.
> - **A3.2 (AR-1)** : la copie A fait foi pour I1, avec les règles R-1 à R-5 de DOC-EQ-2. C'est un choix de référence documentaire, confirmé par empreinte en I1 : un écart suspend l'import des fichiers concernés et remonte à Kris ; une absence de manifeste est signalée sans extrapolation. Le fichier `HERMES_lignes_preparees_FANZONE_C4…` est `DIFFERE`. Kris arrête cette référence sur la proposition d'ATHÉNA, à la place de la proposition de CORE prévue par P-14.
> - **A3.3** : acquise (D-053).
> - **Principe permanent** : la documentation est la source principale de connaissance. Les sessions historiques sont des sources complémentaires exceptionnelles, sollicitées seulement pour une information indispensable et introuvable, avec au plus cinq questions par session.
> - **GO 2** : son déclenchement reste explicite. Il prend effet sur la seule confirmation de Kris.

## 4. Questions indispensables restantes (un seul envoi, au moment utile)

- **CORE** : QR-C1 (I3, voir ci-dessous) ; QR-C2 et QR-C3 (avant l'exécution d'I4) ; QR-C4, complémentaire, que je propose d'abandonner.
- **JEV** : QR-J1 (CORP-01) ; QR-J2 (contrat q1.6).
- **LEGACY** : QR-L1 (B6, hors chemin critique).
- Texte exact : `DOC-EQ-1` §3.

**Proposition pour QR-C1** : tu examines toi-même les l. 83 et 392 du contrat commun v2, hors de Claude, et tu réponds oui ou non. Deux lignes à lire, c'est plus rapide qu'un aller-retour avec CORE. I3 avance alors sans CORE.

Les autres questions ne bloquent aucun lot avant l'exécution d'I4. Elles peuvent partir en un seul envoi.

## 5. Après le GO 2

1. ZEUS revérifie PG-7 : aucun dépôt distant, aucun crochet Git.
2. DEVOS : I0 (socle, `.gitattributes`, `outils/integrite/`).
3. Kris copie en quarantaine, selon la voie V1, les fichiers d'I1 et d'I3. DEVOS calcule les empreintes et réconcilie.
4. QUALYS vérifie.
5. I4 (import des fichiers du conducteur) suit. Son exécution attend QR-C2, QR-C3 et QR-J1.

**Correction de ZEUS** : la vérification des secrets U2 (AR-3), que j'avais placée avant ta première copie, n'est pas un prérequis du lot I. Les fichiers U2 sont exclus des listes d'import. La rotation des secrets relève de l'hygiène de la production, et elle reste au backlog.
