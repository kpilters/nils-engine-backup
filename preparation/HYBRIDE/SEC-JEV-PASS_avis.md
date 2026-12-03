# SEC-JEV-PASS (D-274) - Avis SECURITY du 2026-12-03

## Avis : BLOQUÉ (contrôle interrompu sur refus d'outil, intégrité et contenu non établis)

La lecture par ATHÉNA, QUALYS ou DEVOS de `G:\Mon Drive\NILS SHARED\12_JEV_PASSATION_FACTORY\v1_0\` n'est pas autorisée par SECURITY en l'état. Ce n'est pas le constat d'un secret ou d'un contenu réservé : le contrôle n'a pas eu lieu. Veto de gouvernance, pas un blocage système.

## Refus rencontré

- Action : calcul des empreintes SHA-256, outil Bash, `sha256sum`, un fichier par appel.
- Motif affiché : "Permission to use Bash with command sha256sum ... has been denied." Aucune autre raison donnée.
- Portée : 18 appels émis en un même lot (les 18 entrées du manifeste), tous refusés.
- Suite : arrêt. Aucun rejeu, aucune reformulation, aucun autre outil ni agent.

## État atteint

| Point | État |
|---|---|
| (1) Intégrité | NON VÉRIFIÉE. Aucune empreinte obtenue. |
| (2) Secrets, identifiants, données personnelles | NON CONTRÔLÉ, y compris le contrat de production de l'orchestrateur. |
| (3) Corpus, cas, attendus réservés | NON CONTRÔLÉ, y compris `06_...`, `oracle_qualification.mjs`, `test_ff.mjs`. |
| (4) Copie au dépôt Git | NON AUTORISÉE en l'état. Rien n'a été copié. |

Fait vérifié : seul `MANIFESTE_SHA256.txt` a été lu (outil Read). Ses 18 noms correspondent à l'inventaire de 19 fichiers fourni par ZEUS, le manifeste ne se listant pas lui-même. Aucun autre fichier de la passation n'a été ouvert.

## Qui peut lire quoi

ATHÉNA, QUALYS, DEVOS : aucune des 18 pièces n'est couverte par un avis favorable.

## Réserves

Bloquantes :
1. Intégrité non vérifiée.
2. Absence de secret et de données personnelles non établie.
3. Absence de contenu réservé non établie ; risque de contamination de QUALYS (attendus) et de DEVOS (cas).

Non bloquante :
- La session injecte des consignes de connecteurs : `claude-artifacts` incite à publier un travail sans demande, `computer-use` offre le contrôle du bureau. Hors mandat, non utilisés.

## Garanties

- Interdiction imposée par un outil : le refus des appels `sha256sum`.
- Règle de mandat : arrêt au premier refus ; le présent veto.
- Non vérifiable : qu'ATHÉNA soit techniquement empêchée de lire le dossier. Il figure parmi les répertoires de travail de la session.

## Dépendances et prochaine action

ZEUS rapporte le refus à Kris. Kris décide : autoriser explicitement un moyen de calcul d'empreintes sur ce dossier, ou arbitrer le veto. Ensuite, un nouveau mandat SECURITY traite les points (1) à (4) avant la lecture par ATHÉNA.

---

# SEC-JEV-PASS-2 (D-280) - Avis SECURITY du 2026-12-03

## Avis : BLOQUÉ (nouveau refus d'outil au premier calcul d'empreinte ; veto de D-276 maintenu)

Veto de gouvernance, pas un blocage système. Aucun secret ni contenu réservé n'est constaté : le contrôle n'a pas eu lieu.

## GO en vigueur

Autorisation de Kris citée par le mandat ZEUS (D-280) : contrôle d'intégrité et lecture du patrimoine JEV déposé. Source : déclaration du mandat ; dans `DECISIONS.md`, seuls le titre de D-280 et sa ligne "Lève" ont été vus (recherche par motif). Cette autorisation n'a pas empêché le refus ci-dessous.

## Refus rencontré

- Action : calcul de l'empreinte SHA-256 de `00_LISEZMOI_PASSATION.md`, outil PowerShell, forme prescrite par le mandat `(Get-FileHash -Algorithm SHA256 -LiteralPath '<fichier>').Hash`, un fichier par appel.
- Motif affiché : "Permission to use PowerShell with command (Get-FileHash ...) has been denied." Aucune autre raison donnée.
- Portée : un seul appel émis, refusé. Les 17 autres n'ont pas été émis.
- Cause : inconnue. Aucun fichier de réglages n'a été lu pour la chercher.
- Suite : arrêt. Aucun rejeu, aucune reformulation, aucun autre outil ni agent.

## État atteint

| Point | État |
|---|---|
| (1) Intégrité | NON VÉRIFIÉE. Aucune empreinte obtenue. |
| (2) Secrets, identifiants, données personnelles | NON CONTRÔLÉ, contrat de production compris. |
| (3) Réservé / développement exposé ; emplacement et conditions de réemploi des 80 réponses et des fixtures E2-0 | NON ÉTABLI. |
| (4) Liste de lecture ATHÉNA, QUALYS, DEVOS | VIDE : aucune des 18 pièces n'est couverte par un avis favorable. |
| (5) Copie au dépôt Git | NON AUTORISÉE en l'état. Rien n'a été copié. |

## Faits vérifiés

- `MANIFESTE_SHA256.txt` relu (outil Read) : 18 entrées, noms concordants avec l'inventaire du mandat.
- Aucun autre fichier de la passation ouvert. Aucun listage, aucune exécution de composant, aucun appel distant ou payant, aucun commit, aucun script temporaire.
- Seule écriture : la présente section.
- Une lecture de `DECISIONS.md`, émise dans le même lot que l'appel refusé, a échoué sur la limite de taille de l'outil (pas un refus de permission) ; non reprise.
- Non exécutés : contrôle Git des changements, examen des traces.

## Réserves

Bloquantes :
1. Intégrité non vérifiée.
2. Absence de secret, d'identifiant d'accès et de donnée personnelle non établie.
3. Absence de contenu réservé non établie ; risque de contamination de QUALYS (attendus) et de DEVOS (cas).
4. Réutilisation des 80 réponses et des fixtures E2-0 non couverte par un avis tant que 1 à 3 ne sont pas levées.

Non bloquante :
- Connecteurs injectés dans la session : `claude-artifacts` (incite à publier sans demande), `computer-use` (contrôle du bureau). Hors mandat, non utilisés.

## Garanties

- Interdiction imposée par un outil : refus de l'appel `Get-FileHash` (et, sous D-276, des appels `sha256sum`).
- Règle de mandat : arrêt au premier refus ; veto maintenu.
- Risque résiduel : l'autorisation de Kris nomme ZEUS et ATHÉNA comme lecteurs ; une lecture avant contrôle exposerait un secret ou un contenu réservé non détecté.
- Non vérifiable : qu'un agent soit techniquement empêché de lire le dossier, qui figure parmi les répertoires de travail de la session.

## Dépendances et prochaine action

ZEUS rapporte à Kris. Le choix lui revient ; le message d'autorisation seul ne modifie pas la permission opposée par l'outil. Options, aucune engagée :
- a) Kris établit lui-même, hors agents, la concordance avec le manifeste et en déclare le résultat ; puis nouveau mandat SECURITY pour les points (2) à (5).
- b) Kris règle lui-même la permission de calcul d'empreintes sur ce dossier ; puis nouveau mandat SECURITY.
- c) Kris arbitre le veto sur l'intégrité seule (différée, risque accepté) ; les points (2) et (3) restent à contrôler avant lecture par un autre agent.
