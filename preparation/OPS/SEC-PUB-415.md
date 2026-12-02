# SEC PUB-415 : contre-contrôle du correctif `publier`

- **Auteur** : SECURITY. **Mandant** : ZEUS, GO 3 ; D-125, D-126. **Date** : 02/12/2026.
- **Objet** : commit `e4e7fd01cdf71be87445387ef59e25a6a8434c37` (`eng/v043`). Contre-contrôle exigé par SEC-NE-26f pour une nouvelle empreinte du module.

## Avis : AUTORISÉ

- **Diff** [V, lecture] : dans `Send-N8n`, un commentaire et `if ($Action -ceq 'activer') { $corpsEnvoye = '{}' }`. Corps constant, aucune entrée d'un appelant. Table des appels, refus d'un corps fourni, contrôle `Test-N8nContenu` avant publication, identifiant, chemin, en-têtes, transport et journal inchangés.
- **Effet** : `publier` peut désormais aboutir, donc ouvrir le webhook. C'est le geste déjà autorisé (D-125, N-1 à N-8) ; aucun risque d'une autre nature.
- **Tests** [V, lecture] : 4 tests ajoutés, aucun test ni attendu existant modifié. Le test sur transport réel vise 127.0.0.1 avec la clé fictive, en mode test.
- **Secrets** [V] : 0 correspondance sur les lignes ajoutées (motifs de clés, jeton, PEM, mot de passe) ; diff relu.
- **Périmètre** [V] : 3 fichiers (module, tests, rapport DEVOS). Entre `main` (`8a84420`) et `HEAD` (`bc1e074`), sous `outils`, `preparation/K2` et `qualification`, seuls le module et ses tests diffèrent.

## Levée du bloquant 2 (SEC-NE-26f) : elle TIENT avec les empreintes suivantes

| Fichier | SHA-256 (copie de travail = blob de `e4e7fd0`) | Blob git |
|---|---|---|
| `outils\n8n_acces_commun.ps1` (remplace `d5b6eff5…`, blob `62756e55…`) | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` | `05dcdbfd6d3dbf5b33a38b59d9bd8ab77f242f38` |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` (référence de qualification) | `53ffbc111c6e5d9f7de6a11fe8d04efc1f11f75c0553119b72054d1f4c45cacc` | `2d9b0ad5f425578d6efc71ab507f3f125af0ba57` |

Inchangés [V] : `n8n_acces.ps1` `ea5a8b9b…`, appelant `132ea866…`, `CODES_ADMIS_E15.txt` `ef4d937b…` (blobs identiques sur `main` et `e4e7fd0` pour les trois).

## Reprise par HÉPHAÏSTOS : oui, sans autre avis de SECURITY

Conditions :

1. La vérification courte de QUALYS (D-126) est favorable sur ces octets.
2. `e4e7fd0` est reporté sur `main` par cherry-pick. Le module et les tests n'ayant pas d'écart entre `main` et le parent de `e4e7fd0` [V], les blobs attendus sur `main` sont ceux du tableau.

**N-1 mis à jour** (remplace celui de `OPS-02_avis_activation.md` §B.5) : correctif reporté sur `main`, blobs de `main` vérifiés, module `d86ca5b6…2ad6f78` (blob `05dcdbfd…`) et appelant `132ea866…` inchangé depuis SEC-NE-26f ; accord de ZEUS et référence `GO_CAMP_…` du test (a). N-2 à N-8 inchangés ; reprise selon `OPS-03-04` §8. Tout autre octet changé dans le module fait tomber la levée. Tout refus ou nouveau 415 arrête l'étape (N-7).

Avant le cherry-pick, aucune opération n8n réelle depuis la copie de travail de `eng/v043`, qui porte déjà le module non fusionné (règle de mandat, pas un blocage technique établi).

## Réserves

- **Bloquantes** : aucune.
- **Non bloquantes** : (a) ZEUS reporte la nouvelle empreinte dans la fiche 06 et cet avis dans `DECISIONS.md` ; (b) DEVOS, prochain cycle : le commentaire de `Invoke-N8nTransportReel` (« Jamais appele en test ») n'est plus exact.

## Limites et nature des garanties

- Suite non rejouée ; 1366/1366 et rouge sur l'ancien code : [D DEVOS] ; QUALYS rejoue en parallèle, résultat non connu de moi.
- Acceptation de `{}` par l'instance et cause du 415 : [I], non vérifiées. Le premier `publier` réel reste la preuve.
- Contrôles du script : valables tant que le code n'est pas modifié. Même compte Windows (R1) : risque résiduel inchangé. N-1 est une règle de mandat.
- Non fait : aucune opération n8n ni réseau ; dossier restreint, réserve, G: et Hermes non ouverts ; pas d'examen des traces ; aucun commit, aucun changement de branche.
- **Connecteurs** : aucun outil `mcp__` ne m'est proposé comme appelable. Des consignes de serveurs sont injectées (Claude Docs, Vercel, Supabase, Sheets, n8n, computer-use, Drive) ; certaines poussent hors mandat (créer un document distant d'abord, installer un paquet par `npx`, interroger l'instance n8n avant de répondre). Aucune suivie.
