# Périmètre SYNTH-E2-T (essais annulés) — à ratifier par SECURITY

| Élément | Valeur | Remarque |
|---|---|---|
| Compte | `SYNTH-E2-T` (et `AUTRE-MEMBRE` pour T5, jamais inséré) | Lettre « T » réservée aux essais annulés ; A–D restent aux scénarios de nuit. |
| Fiches | `e2f10000-0000-4000-8000-000000000001` (F1), `…002` (F2) | UUID minuscules, motif `e2<lettre>10000-0000-4000-8000-0000000000NN`. |
| Sessions | `s-e2-t-01`, `s-e2-t-02` | Conformes à la convention `s-e2-<lettre>-<fiche courte>[-s<j>]`. |
| Tours | ids explicites 9200001–9200004 | Hors plages exclues (41–88, 9000001–99, 9100001–99) : la séquence (88) n'est pas consommée. |
| Persistance | **aucune** | Tout dans une transaction terminée par `rollback`. |
| Rôles | fixtures et relevés sous `postgres` ; appels sous `nils_ordre_proprietaire` | `postgres` ne peut pas prendre `mnemo_nuit*` ni `mnemo_carnet_proprietaire`. |
| Visibilité à la nuit | nulle | La vue `mnemo_v_tours` n'est pas contournée : rien n'est commité. |
| Contrôle final | tours_total, séquence, comptes annexes, empreinte des corps | À comparer avant/après. |

Demande : ratifier la lettre `T` et ces UUID `e2f1…`. Lot 1 bis : `^synth-e2-` n'est pas exclu ; les ids ≥ 9200001 ne sont pas dans les plages exclues, sans importance puisque rien n'est commité.
