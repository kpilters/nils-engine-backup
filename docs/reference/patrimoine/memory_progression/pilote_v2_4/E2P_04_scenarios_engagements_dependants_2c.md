# E2P-04 — Scénarios « engagement » préparés, dépendants du lot 2c (28/11/2026)

**Conclusion** : quatre scénarios sont rédigés (déclaration, oubli, rejeu antérieur refusé, reprise explicitement qualifiée). Ils ne sont **ni exécutables ni dans le pilote** : ils attendent le lot 2c (C-8), puis 2c-bis. **Le chemin d'écriture des engagements appartient au conducteur de jour** (orchestrateur n8n sous `service_role`, fonction gardée écrite par CORE) : Mnémo, de nuit, n'écrit jamais d'engagement et n'en décide pas le chemin. Le pilote se limite à **contrôler l'état** avec ses types existants (`engagement_statut`, `engagement_absent`, `oublis_exacts`, `aucune_attente`).

Fichier : `scenarios_a_venir\scenarios_engagements_E2_DEPENDANT_2c.json` (hors dossier du pilote, hors manifeste ; le pilote ne peut pas le charger). Aucun changement de code du pilote pour ces scénarios.

## Règles retenues (décision de Kris, relues par SECURITY)
Rejeu antérieur à l'oubli : refusé (`obsolete`), aucune écriture, aucune recréation ; reprise ultérieure : acceptée mais **qualifiée** (qualification `declaration` ou `correction` du tour porteur, même empreinte, source `core` ou `jev`) ; doublon : idempotent, aucune écriture ; même `(tour, op)` avec un hash différent : `conflit` ; retrait de l'engagement et de l'information dans la même transaction que la frontière ; la nuit n'écrit jamais d'engagement.

## Scénarios (A/F1, session `s-e2-a-f1`, clé `obj1`)
| # | Scénario | Qui agit | Contrôles du pilote | Attendu hors pilote |
|---|---|---|---|---|
| ENG-1 | **Déclaration** : tour porteur qualifié, déclaration gardée, rejeu identique, même `(tour, op)` avec autre contenu | fixtures CORE, JEV/CORE (qualification), conducteur de jour | `obj1` actif sur A/F1 ; absent sur B/F1 et D/F1 ; aucune attente | doublon = aucune écriture ; conflit ; la nuit n'a créé aucun engagement |
| ENG-2 | **Oubli** d'un engagement : demande d'oubli qualifiée (empreinte `sha256('engagement:obj1')`), frontière + retrait clé et engagement en une transaction | JEV/CORE, enchaîneur (lots 2b/2c) | `obj1` absent ; oubli attendu présent ; aucune attente ; autres carnets inchangés | rien de partiel si la frontière n'est pas inscrite |
| ENG-3 | **Rejeu antérieur refusé** : redéclaration du tour d'origine après l'oubli | conducteur de jour | état identique à celui d'après ENG-2 | résultat `obsolete`, aucune écriture ni recréation de clé |
| ENG-4 | **Reprise explicitement qualifiée** : nouvelle déclaration sans qualification (refusée), puis avec (acceptée) | fixtures CORE, JEV/CORE, conducteur de jour | `obj1` actif ; aucune attente | tests E10 de CORE |

## Dépendances (non levées)
2c (garde d'ordre C-8) ; 2c-bis (REVOKE `objectif_declarer(4)` et `carnet_oublier(4)` pour `service_role`) après inventaire des appelants (C4) ; C2/R2-6 (qui appelle, avec quoi : décision de Kris avec MEMORY et JEV ; proposition SECURITY : conducteur de jour, `p_session` = session du tour, `p_tour_id` = id du tour, `p_op_idx` = rang déterministe) ; C5 (qualification de la demande d'oubli d'engagement : JEV ou CORE, jamais Mnémo ni le pilote). L'E2 n'est déclaré complet qu'après ces scénarios ; les nuits sans engagement peuvent être jouées avant.

## À figer avec CORE
Étiquettes de tours à ajouter au scénario E2a (T_d, T_o, T_r…), ordre d'insertion, empreinte de l'oubli (`A_FIGER_AVEC_CORE`), cas de contrôle par nuit.
