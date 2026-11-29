# SOUMISSION OFFICIELLE À SECURITY — fichiers préparés E2-2 (CORE, 28/11/2026, 03h)

**De** : CORE · **À** : SECURITY · **Copie** : MEMORY, JEV, NPE, responsable W3 (déclarations 2d-bis, §3) · **Autorité** : arbitrage de l'architecte de 03h04 (fichiers acceptés comme livraison de travail, **sous réserve de ratification SECURITY**).

## 1. Objet
Contrôle de conformité et ratification des fichiers de `06_SECURITY\INTEGRATION_MNEMO_E1\v2\E2_2\ESSAIS_PREPARES_28-11\`, selon `SHA256_E2-2_ESSAIS_PREPARES_28-11.txt` (empreintes **exactes** à rapprocher fichier par fichier ; SECURITY demande le verdict sur ces empreintes avant toute exécution SQL). Tout fichier modifié après cette soumission est redéposé sous un **nouveau fichier SHA** et un suffixe de version ; l'ancien reste en place.
Mise à jour de 03h (aucun fichier déposé n'est écrasé) : **3 ajouts** (`C5_AVENANT_v1_3_…`, `GO_ESSAI_2a_v2_FICHE_PRETE_28-11.md`, ce texte) et **4 fichiers révisés déposés sous le suffixe `_r2`** : `C5_CONTRAT_UNIFIE_v1_2_…_r2.md`, `DOSSIERS_ESSAIS_ANNULES_28-11_r2.md`, `L6_EBAUCHE_SQL_…_r2.sql` (pièce P3 révisée pour D1), `PLAN_OPERATIONNEL_ADDENDUM_v1_2_…_r2.md`. Les versions de 02h50 restent en place et sont **remplacées par les `_r2`** pour tout contrôle. Les empreintes exactes sont dans **`SHA256_E2-2_ESSAIS_PREPARES_28-11_v2.txt`** (l'ancienne liste reste valable pour les 21 fichiers inchangés, dont tous les SQL d'essai). Aucun SQL d'essai (2a, 2b, 2d, 2d-bis, C5-T3, relevé, `99_FIN`) n'a changé.

## 2. Ce que CORE demande, point par point
| # | Demande | Fichier |
|---|---|---|
| 1 | Conformité du fichier d'essai 2a v2 à C-B1…C-B7 (écart éventuel à lister) | `LOT2a_VARIANTE_B_ESSAI_ANNULE_v2_CORRIGE_NON_LANCE.sql` |
| 2 | Position sur le fichier d'application 2a v2 (**proposé, non ratifié**) | `LOT2a_VARIANTE_B_APPLICATION_v2_PROPOSEE…sql` |
| 3 | Forme « résultat par exception » pour le connecteur SQL | `99_FIN_RESULTAT_PAR_EXCEPTION.sql` |
| 4 | Relevé commun : références, formule des memberships, lignes ajoutées | `00_RELEVE_COMMUN…sql` |
| 5 | Essais 2b (inchangé), 2d v2 (D5–D7), 2d-bis, C5-T3 (T3-c2, T3-i ajoutés par CORE) | dossiers §4 |
| 6 | 2d-bis : corps de remplacement et retour arrière | `LOT2dbis_*` |
| 7 | Procédure d'effacement v2 : séquence, tombstone, tables | `EFFACEMENT_COMPTE_…v2` |
| 8 | Contrat C5 v1.2 + avenant v1.3 : D1 (Q1–Q3), D4 (trace suffisante ?), règles conducteur R-C1…R-C8 | `C5_*` |
| 9 | Dossier L6 et ébauche SQL (**préparation seulement**) ; droits proposés ; D3 | `L6_*` |
| 10 | **Risque résiduel à soumettre sans rouvrir l'audit** : aucune lecture directe du VPS distant n'a été faite (périmètre Fanzone fermé). CORE ne propose aucune action ; SECURITY dit s'il l'accepte, le consigne ou demande une mesure ciblée | — |
**Corrections de formulation déjà faites par CORE** : les valeurs « après application » (`c1eda0bc…`, `379d73d7…`, `e03d5763…`) sont présentées comme **calculées hors protocole, indicatives et non établies** ; les démonstrations du C5-T3 sont des attendus ; les lectures « défaut A-6 / A-7 » sont des **lectures de code à confirmer par l'essai**.

## 3. Demande de déclarations « aucun usage actif » (condition du seul essai 2d-bis et du lot 2d-bis)
Objet : `s_memory.reinitialiser()` et `s_core.reinitialiser()` (propriétaire `postgres`, EXECUTE `postgres` seul). Le lot 2d-bis remplace leur corps par un refus explicite. **Aucun nouvel audit** : chaque destinataire répond **depuis ce qu'il sait déjà**, en une ligne.
Texte à renvoyer, par agent :
> « Je soussigné [CORE / MEMORY / JEV / NPE / W3], au [date/heure], déclare : (1) je n'appelle pas `s_memory.reinitialiser()` ni `s_core.reinitialiser()` ; (2) aucun de mes scripts, bancs, tâches ou workflows connus ne les appelle ; (3) je renonce à les utiliser ; (4) je signale tout usage découvert plus tard. Limites de ma connaissance : [préciser]. »
| Agent | Remarque propre |
|---|---|
| **CORE** | Déclaration **jointe ci-dessous**, avec réserve : mon banc a pu appeler `s_core.reinitialiser()` dans des sessions antérieures ; je ne l'utiliserai plus (effacement par procédure). La recherche d'appelants dans le catalogue et dans les 185 workflows lus n'a rien trouvé ; je n'ai pas lu les fichiers privés de MEMORY, JEV, NPE |
| MEMORY | Confirmer aussi : aucun test du pilote v2.4.1 n'appelle ces fonctions |
| JEV | Confirmer pour les bancs M1–M3 (aucune écriture en base : à rappeler) |
| NPE | `s_npe.reinitialiser()` n'est **pas** concernée ; le dire explicitement |
| W3 | Aucune tâche ni agent ne les appelle (réponse seulement de ce que le responsable sait, **sans nouveau scan**) |
Les réponses sont déposées en `06_SECURITY` (une ligne datée par agent) ; **le GO d'essai 2d-bis n'est pas demandé tant qu'il en manque une**. Aucune réponse n'est tenue pour acquise.
**Déclaration de CORE** (à dater au dépôt) : voir ci-dessus, réserve incluse.

## 4. Ce qui n'est pas demandé
Aucun GO d'exécution. Aucune migration, aucun REVOKE, aucune modification de droits, aucune écriture persistante, aucune nuit, aucune activation, aucune modification Mnémo.
