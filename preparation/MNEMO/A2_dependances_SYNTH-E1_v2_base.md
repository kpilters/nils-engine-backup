# A2-DEP v2 : traces d'usage en base des 7 sessions SYNTH-E1

- **03/12/2026. Auteur** POSÉIDON. **Mandant** ZEUS (mission ECH-DEP2-B, D-323). Complète `A2_dependances_SYNTH-E1.md`, sans la refaire.
- **Lecture seule** en EOS Recette, `outils\pg_acces.ps1 -Agent POSEIDON -Cible EOS` : 1 `verifier` (G1 à G4 satisfaite, `nils_poseidon_lecture`) et 7 `lire`, tous aboutis. Aucune écriture, aucun refus, aucune fonction de carnet ou de tour appelée.
- **Notation** : [V] vu ; [D] déclaré ; [I] inféré ; [?] inconnu.
- Sessions : `s-e1-a-f1`, `-a-f2`, `-a-nofiche`, `-a-compte`, `-a-maj`, `-b-f1`, `s-e1-mism`.

## Avis

**Aucune trace d'usage, récente ou ancienne, dans le seul canal lisible qui voie les données (vue de supervision). L'absence d'usage récent n'est pas établie** : les deux tables d'orchestration sont masquées à mon rôle par la RLS.

## 1. Constats

### 1.1 `nils_orch_etat` et `nils_orch_tours` : non vérifiable

- Les lectures agrégées rendent 0 ligne pour chacune des 7 sessions [V]. **Ce zéro ne signifie rien.**
- Cause [V catalogue] : RLS active sur les deux tables ; `nils_poseidon_lecture` n'a pas `BYPASSRLS` ; les politiques de lecture visent `nils_lecture_proprietaire` (les deux tables), `nils_ordre_proprietaire` et `nils_regles_proprietaire` (tours), et mon rôle n'est membre d'aucun des trois. Les droits `SELECT` sur les colonnes existent, mais aucune ligne ne passe [I, effet de la RLS].
- Restent donc **inconnus** [?] : présence des 7 sessions, nombre de tours, dates, statuts, tours en cours, bail à 2099 ou non, activité depuis le 28/11.

### 1.2 `supervision.v_ia_appels` : lisible, aucune ligne

- La vue appartient à `postgres` (`BYPASSRLS`) et n'est pas en `security_invoker` [V] : la RLS de mon rôle ne la masque pas [I].
- Pour les 7 sessions, tous circuits confondus : **0 ligne, toutes dates ; 0 depuis le 28/11 00:00 UTC** [V].
- Portée étroite [V définition] : pour `nils_orch_tours`, la vue ne montre qu'un tour portant au moins un appel de type `etape` ou `competence`, non marqué `fixture`, avec des jetons d'IA comptés non nuls. Elle ne montre ni statut, ni tour en cours, ni bail. Un tour sans appel d'IA, simulé, en attente, refusé avant l'IA ou posé par fixture n'y apparaît pas.
- Conclusion permise : aucun tour conservé de ces sessions ne porte d'appel d'IA compté. Rien de plus.

### 1.3 Rôles, au relevé du 03/12 à 18:17:00 UTC

| Rôle | Connexion permise [V] | Sessions ouvertes à cet instant [V] | Dernière connexion |
|---|---|---|---|
| `nils_conducteur_lecture` | oui, jusqu'au 15/12/2026 22:59:59 UTC | 0 | non vérifiable |
| `mnemo_nuit` | oui, sans échéance | 0 | non vérifiable |

- Source : `pg_stat_activity` (comptage par nom de rôle ; ma propre session y apparaît, ce qui sert de témoin). C'est un instantané : il ne dit rien d'une connexion antérieure, même de quelques minutes.
- Le catalogue ne conserve pas de date de dernière connexion [I]. Journaux du serveur et `pg_stat_statements` non consultés.

## 2. Limites

- **Une lecture par `carnet_lire_pour_tour` ne laisse peut-être aucune trace** : c'est une fonction de lecture [D v1 §2.1]. Avec un tour et un jeton de fixture déjà posés et un bail à 2099, un consommateur pourrait lire sans créer ni modifier de ligne, et sans appel d'IA. Même une lecture complète des deux tables ne prouverait donc pas l'absence d'usage.
- Une ligne supprimée ou réécrite (réinitialisation, ménage de tour) peut avoir effacé une trace [I].
- Hermes, PSYCHÉ, n8n, FanZone, production : non examinés. Q-1 à Q-4 de la v1 restent ouvertes.

## 3. Ce qui manque et comment l'obtenir

Les inconnues du §1.1 demandent un lecteur qui traverse la RLS. Mon accès ne le permet pas, et aucun autre moyen n'a été tenté. Si Kris veut les lever avant de décider, cette requête de lecture seule, à l'éditeur SQL d'EOS Recette, y suffit (non exécutée sous cette forme ; ni jeton, ni état, ni message) :

```sql
SELECT s.sid,
       e.session_id IS NOT NULL AS presente,
       e.tour_en_cours IS NOT NULL AS tour_en_cours,
       e.bail_jusqua >= timestamptz '2099-01-01 00:00:00+00' AS bail_2099,
       e.maj_le,
       t.tours, t.plus_ancien, t.plus_recent, t.depuis_28_11, t.statuts
FROM (VALUES ('s-e1-a-f1'), ('s-e1-a-f2'), ('s-e1-a-nofiche'), ('s-e1-a-compte'),
             ('s-e1-a-maj'), ('s-e1-b-f1'), ('s-e1-mism')) AS s(sid)
LEFT JOIN public.nils_orch_etat e ON e.session_id = s.sid
LEFT JOIN LATERAL (
  SELECT count(*) AS tours, min(cree_le) AS plus_ancien, max(cree_le) AS plus_recent,
         count(*) FILTER (WHERE cree_le >= timestamptz '2026-11-28 00:00:00+00') AS depuis_28_11,
         string_agg(DISTINCT statut, ',') AS statuts
  FROM public.nils_orch_tours WHERE session_id = s.sid
) t ON true
ORDER BY s.sid;
```
