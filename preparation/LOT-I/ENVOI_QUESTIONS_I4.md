# Questions indispensables avant l'exécution du conducteur (I4)

Préparé par ZEUS le 30/11/2026, **à transmettre par Kris**. Application de D-054 : documentation d'abord, au plus cinq questions par session, seulement ce qui reste introuvable et bloque le chemin critique. Texte d'origine : `preparation/DOC-EQ/DOC-EQ-1_passations_et_patrimoine.md` §3.

**Pourquoi maintenant** : les fichiers du conducteur v0.4 entrent dans le dépôt (I4). Leur assemblage et leurs 97 tests restent bloqués tant que ces réponses n'existent pas (contrat d'import, conditions EX-1 et EX-2). C'est la dernière étape avant un conducteur reproductible dans NILS ENGINE, préalable à l'import n8n de l'Alpha.

## Pour CORE (2 questions)

> CORE, NILS FACTORY a importé ton conducteur v0.4.0-cand dans le dépôt NILS ENGINE (empreinte du candidat `daf83f8b…`, inchangée). Pour reproduire l'assemblage et les tests dans une extraction neuve, sans accès à NILS SHARED, deux réponses écrites suffisent :
>
> **QR-C2.** Pour `assembler_candidat.js` et `run_tests_hors_ligne.js` : la version exacte de Node utilisée le 28/11 ; les fichiers lus et écrits, en chemins relatifs ; et s'il y a des sous-processus, des accès réseau ou des variables d'environnement.
>
> **QR-C3.** Les 97 tests peuvent-ils tourner sans `preuves\BANC_AIG_A0_ENTREES_R3_v1_1.json` ni aucune entrée R3, si le banc AIG est isolé ? Si oui, combien de tests restent ?

## Pour JEV (2 questions)

> JEV, NILS FACTORY reprend ses travaux à partir de la documentation partagée. Deux réponses écrites sont nécessaires :
>
> **QR-J1.** Le classement CORP-01, fichier par fichier, avec chemin et empreinte seulement (aucun contenu) : entrées R3 v1.1 et leurs copies, `BANC_AIG_A0_ENTREES_R3_v1_1.json`, `M4\banc\`, scripts de `R4_AIG_DEV\` (dont `*_source.py`), `JEV_C5\` (émetteur, validateur, schéma, exemples). Le plafond est déjà fixé : ces corpus exposés valent banc ouvert, pas qualification (D-050). La proposition de QUALYS peut servir de base.
>
> **QR-J2.** Où se trouve le contrat q1.6 ? Quelle est la portée de « q1.5, q1.6 » ? Quelles versions de l'émetteur, du validateur et du schéma C5, et quel contrat q1.7 (c2 à c7), font référence ?

## Effet des réponses
- QR-C2 → EX-2 ; avec le relevé statique EX-3 de DEVOS, il permet la décision de Kris sur le réseau (EX-5).
- QR-C3 et QR-J1 → B9 et RB-9 : le choix de la voie qui permet aux tests de ne lire que le dépôt.
- QR-J2 → I5, sources de JEV (pas l'exécution d'I4).
- Non envoyé : QR-L1 (LEGACY, exports de production, I2 b). Il est hors du chemin critique de l'Alpha et ne sera envoyé que si I2 (b) devient nécessaire.
