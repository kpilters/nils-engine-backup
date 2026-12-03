# GR-L2 : fidélité et L-2 après installation du lot A (EOS Recette)

POSÉIDON, 03/12/2026, mandat ZEUS (GO GR-A, D-230 ; D-323). [V] vérifié ici ; [D] déclaré ; [H] hypothèse ; [NV] non vérifié.

## 1. Verdict

**NON PRONONCÉ : arrêt sur refus avant toute lecture.** La fidélité et L-2 n'ont pas été exécutées. Ce n'est ni un verdict conforme ni un verdict non conforme. Aucune ligne en écart, car aucune ligne n'a été lue.

## 2. Refus [V]

| Élément | Constat |
|---|---|
| Action | `& 'C:\NILS\nils-engine\outils\pg_acces.ps1' -Agent POSEIDON -Operation verifier -Cible EOS` (première commande d'accès de la mission) |
| Code de sortie | 2 (refus) |
| Motif affiché | « REFUS P17 : un autre processus d acces PostgreSQL est en cours (un seul a la fois). » |
| Suite | arrêt ; aucun rejeu, aucune reformulation, aucun autre moyen, aucune recherche du processus ou du verrou |

## 3. État

- Base : aucun résultat reçu. D'après le motif affiché, le refus vient du verrou du script ; que ma commande n'ait ouvert aucune connexion est donc probable [H], non contrôlé (journal du script non lu).
- Aucune écriture demandée : `verifier` est une opération de lecture [D notice du script].
- L'origine de l'autre processus (autre agent en cours, ou verrou resté) est inconnue [NV].
- La séance SQL de Kris (essai, installation, absence de modification automatique RLS) reste déclarée [D D-323], **non vérifiée**.

## 4. Contrôles faits avant l'arrêt

| Objet | Résultat |
|---|---|
| `preparation\GRAPHRAG\scripts\GR_A_fidelite.sql` | SHA-256 `52f8fc25d6d5696c6d9b225f85c280772b93b4e03ea85f7498f894fd5b75e3a2`, égal à l'attendu [V] |
| Fichier L-2 figé (`195090bd…8af`) | non créé, empreinte non constatée [NV] ; aucun fichier de nom contenant « l2 » trouvé sous `preparation\GRAPHRAG` [V, Glob] |
| `outils\pg_acces.ps1` et `pg_acces_commun.ps1` | empreintes non recalculées [NV] |

## 5. Reste

1. ZEUS : établir quel accès PostgreSQL était en cours (D-290 désigne HÉPHAÏSTOS pour « fidélité puis L-2 » : vérifier qu'il n'y a pas deux mandats sur les mêmes lectures [H]), puis décider d'une reprise ; sinon, retour vers Kris selon la règle des refus.
2. Sur reprise autorisée : `verifier`, fidélité (arrêt au premier écart), écriture et empreinte du fichier L-2, puis L-2 et grille de `QUAL-GR.md` §6.
3. B03 non passé ; P-3 reste non établie.

## 6. Commandes et limites

- Une empreinte : `(Get-FileHash -Algorithm SHA256 -LiteralPath 'C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_fidelite.sql').Hash`.
- Un accès : la commande `verifier` du §2, refusée.
- Lectures locales : `SEC-GR-FINAL.md`, `QUAL-GR.md`, `QUAL-GR-2.md`, `GR_A_fidelite.sql`, début de `pg_acces.ps1`, passages de `DECISIONS.md`. Une première lecture de `DECISIONS.md` a été rejetée par l'outil pour taille (aucune autorisation en cause), puis faite par plage de lignes.
- Aucun commit, aucun accès à FanZone, n8n ou la production, aucun connecteur utilisé. Notices injectées de serveurs (`claude-artifacts`, `computer-use`) non suivies.
