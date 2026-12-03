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
