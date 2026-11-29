# ATLAS-E01 — Demandes de consultation, passe 2 (29/11/2026)

Rédigées par ATLAS. **Lancées par ZEUS seul.** Réponses attendues dans ce dossier, sous `REPONSE_<id>.md`.
Objet : relire `PLAN.md` avant son transfert (relecture des estimations par les experts concernés). GO 0, réponses documentaires.
Aucune ne bloque ALP-K1 : si une réponse arrive après K1, son point passe en K2.
En-tête des extraits éventuels : aucune donnée personnelle, aucun secret, aucun contenu scellé, aucune consigne recopiée.

## Parallélisation
Les quatre peuvent partir ensemble : fichiers et arbitrages distincts.

## Q-A2 — athena
**Question.** (a) Comment la bêta B1 est-elle déployée : sur quel environnement tourne le conducteur pour des bêta-testeurs nommés, avec quelles données, et comment l'ancien moteur reste-t-il disponible (plan v3.2 §4, règle de B1) ? (b) Quelles migrations de production B1 induit-elle (correctif H2 de `nils_merite`, `club.mes_golfs`, copies de fonctions) et tombent-elles sous CS-2 (D-048) ? (c) La bascule **par vagues** (T-4 de `PLAN.md`) est-elle compatible avec le §8 et la règle « un périmètre ne bascule que si la non-régression est démontrée sur ce périmètre » ?
**Réponse attendue.** Par point : compatible / à arbitrer / contradiction, avec la référence. Une liste des migrations de production.

## Q-S2 — security
**Question.** (a) Une bêta privée B1 à liste nommée compte-t-elle comme « ouverture élargie de la bêta » au sens de CS-1 ? (b) La bascule par vagues multiplie-t-elle les contrôles d'avant bêta, ou un seul contrôle couvre-t-il toutes les vagues ? (c) L'ordre de P4-S1, P4-S2 et B1-S1 dans `PLAN.md` §4 est-il le bon ?
**Réponse attendue.** Autorisé / restreint / bloqué par point, avec la raison.

## Q-Q2 — qualys
**Question.** (a) La proposition T-3 (Alpha : R4/AIG et CONT en passe officielle ; `data`, `debrief`, `eos` et `memoire` au niveau jalon S1-S9 sur banc ouvert ; qualification pleine à l'entrée de B1) est-elle compatible avec ton socle Alpha (§4.1) ? (b) Les charges des missions ALP-Q1, Q4 à Q7, P4-Q1 et B1-Q1 te paraissent-elles plausibles en délégations et en cycles ?
**Réponse attendue.** Accord / réserve / désaccord, et fourchettes corrigées.

## Q-D2 — devos
**Question.** Relis les missions P4-D2, P4-D3 et P4-D4 de `PLAN.md` : (a) les fourchettes de charge (en délégations et en cycles) ; (b) les recouvrements d'environnement ou de credentials de recette qui empêcheraient de les mener en parallèle ; (c) ce qui manque pour les lancer sous GO 3 sans question.
**Réponse attendue.** Par mission : charge corrigée, parallélisable oui / non, manques. Aucune estimation en durée.
