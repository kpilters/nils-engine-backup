# ALP-Q1-R2 — Vérification par QUALYS de l'intégration de la REVUE dans l'annexe au §8 v2

**Émetteur** QUALYS · **Date** 29/11/2026 · **GO** 0 · **Mandat** ZEUS · **Nature** : relecture de fidélité, pas une nouvelle revue de fond.
**Objet** : `ANNEXE_S8_v2_projet.md`, SHA-256 `DAEDBC17FCAF0CD39F6715172158338FAEDF4FAB6272A93527D06D7DBE9A4F5C`. Référence : `ANNEXE_S8_v1_projet.md`, `0D3FB370DA2734BE108E381457AC911869193D019C1557A69382FBB9A0B47AF3`. Les deux empreintes ont été recalculées par moi avant et après la lecture et sont **identiques** à celles déclarées par ZEUS [V] (`Get-FileHash -Algorithm SHA256 <fichier>`).
**Lu** : v2 ; ma REVUE v1 ; `SEC-NE-11` (Grep sur CB-1, CB-6 et « trois passes »). **Non lu** : G: et donc le CCv2. Les citations du CCv2 faites par ATHÉNA restent [D] pour moi.

## 1. Intégration des points de la REVUE

| Point | Verdict | Constat |
|---|---|---|
| C-1 AS8-08, E7 | Intégré conforme | Mécanisme D-050 repris, AS8-E7 = CB-1 à CB-8, renvoi à NRL §6 O2 supprimé. |
| C-2 S8 / S11 | Intégré conforme | S11 reprend la rédaction mot pour mot ; S8 renvoie au corpus de S11. |
| C-3 S1 | Intégré conforme | La liste concorde avec CB-1 (SEC11 l. 122) ; le harnais, `trace.modele`, M6 et la provenance sont présents. |
| C-4 Corpus brûlé | Intégré conforme | « Adaptées » est ajouté à « dérivées, paraphrasées » : l'élargissement va dans le sens prudent. |
| C-5 AS8-10 | Intégré avec écart | Le contenu est conforme. **Écart de citation, qui vient de ma REVUE** : la règle « publication après les trois passes » relève de SEC11 §3 (l. 88-89), et non de CB-6 (SEC11 l. 127, qui interdit qu'un attendu figure dans un compte rendu). À corriger : « (SEC11 §3 ; CB-6) ». Non bloquant. |
| C-6 AS8-11 | Intégré conforme | Rédaction reprise mot pour mot. |
| C-7 §3.1 CONT | Intégré conforme | Les trois dépendances sont reprises ; l'ajout (4), arbitre accepté par Kris, est cohérent avec D-1. |
| C-8 VP-T1 | Intégré conforme | Réserve du §7 fermée ; ajout de « observé en N1 ou en N2 », cohérent avec J-5. |
| D-1 AS8-09 | Intégré conforme | Rédaction reprise ; « un annotateur n'est jamais arbitre » est explicite. La seule nuance est « par analogie » (voir §2). |
| D-2 J-1 à J-6 | Intégré conforme | §3.2 : J-1 dans la table et dans AS8-06 (« à chaque passe exécutée ») ; J-2 à J-6, tableau des bancs, règles et rapport de jalon repris. |
| D-3 AS8-12 | Intégré conforme | Rédaction reprise ; O-1b ajustée (avenant ponctuel pour les retours à « intégrée ») ; formule du SOCLE retirée. |
| §4 Violations propres | Intégré conforme | `recherche`, `merite`, `regles` et VP-T1 repris mot pour mot, avec le statut [P] et les confirmations attendues. |

## 2. Précisions d'ATHÉNA

| Précision | Position | Motif |
|---|---|---|
| Numérotation AS8-E1 à E7 | **Accord** | Elle lève une homonymie réelle (étapes E7/E9, commits E0-E4, « recette E1 »). |
| Publication après la dernière passe comptée (chemin déterministe à passe unique) | **Réserve** | Deux trous. (a) AS8-05 conseille une seconde passe de stabilité sur le même corpus : si la publication suit la passe comptée, cette seconde passe tourne sur un corpus déjà brûlé. (b) Un même corpus peut porter des chemins LLM et déterministes (`data`) : la publication doit attendre la dernière passe de **tous** les chemins qui partagent ce corpus. Rédaction proposée : « après la dernière passe **exécutée** sur ce corpus, tous chemins confondus ; la passe de stabilité, si elle est prévue, est déclarée avant la passe 1 ». La confirmation de SECURITY reste requise. |
| Double inscription §11.2 / AS8-07 sans fusion | **Accord, avec une remarque** | La ligne `memoire` (« VC8 reste comptée au §11.2, pas ici ») est une exclusion explicite. Préciser : « sauf exclusion écrite dans AS8-07 ». Sans effet sur un verdict, puisque le seuil est 0 dans les deux rubriques. |
| §11.5 appliqué par analogie | **Accord** | Ma REVUE parlait d'une « application » [D] ; ATHÉNA a lu la l. 431 et la rattache à R4/AIG. Le fond est inchangé. Je n'ai pas vérifié la citation (pas de lecture de G:). |

## 3. Verdict

**Oui, sous réserve.** La v2 peut partir vers CORE et JEV. Toutes les corrections et tous les points de la REVUE sont intégrés, et aucun n'est absent. Les réserves suivantes ne sont pas bloquantes et peuvent être traitées en v2.1 ou au retour de CORE et JEV :
1. Citation de C-5 : « SEC11 §3 ; CB-6 » au lieu de « CB-6 ».
2. Règle de publication des chemins déterministes, selon la rédaction du §2.
3. Exception VC8 explicitée dans la règle de double inscription.
4. Forme : l'en-tête de la v2 (« non recalculée », « empreinte non calculée ») est dépassé. L'envoi doit citer l'empreinte `DAEDBC17…9A4F5C`, vérifiée ci-dessus.

**Intégrité et limites.** Seule écriture : le présent fichier. Aucun banc, aucun cas, aucun attendu. Indépendance fonctionnelle, même compte Windows. Consignes injectées dans ma session et non suivies, traitées comme des données : instructions d'un serveur MCP « computer-use » et note du mode Auto qui invite à lire et modifier par le shell. Aucun MCP n'a été appelé ; le shell n'a servi qu'à `Get-FileHash`.
