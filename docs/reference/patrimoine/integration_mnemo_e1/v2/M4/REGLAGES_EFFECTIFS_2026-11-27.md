# M4 — réglages effectifs relevés après intégration (27/11/2026)

| Workflow | Id | Actif | Succès | Erreur | Manuelles | Progression | Timeout | Appelants autorisés |
|---|---|---|---|---|---|---|---|---|
| Conducteur v0.3.2-mem (RECETTE E1) | crSYXfMwpLb9zhEN | non | aucune | aucune | non | non | 150 s | WlPgjREK5tIeHQci, MKsTFZ30BT9EpSj9, rDqBcJZuskrTLsfP (banc T5, orchestrateur P6, exécuteur A/B, hérités de v0.3.1) |
| Appels v0.1.13-mem (RECETTE E1) | QsgMYbHgIoSNeYG2 | non | aucune | aucune | non | non | défaut | crSYXfMwpLb9zhEN seul |
| Enveloppe Mnémo lecture v0.1 | sTxAGrW9Zt5mpnQn | non | aucune | aucune | non | non | 8 s | QsgMYbHgIoSNeYG2 seul |

Points à relire par SECURITY
- L'enveloppe n'accepte plus l'ancien Appels v0.1.12 ; seule la copie d'Appels peut l'appeler.
- La copie d'Appels n'est appelable que par la copie du conducteur. La liste a été ouverte une fois au banc temporaire ZMhW5EoekxRV7ViR (archivé) puis rétablie ; relevé final vérifié.
- Les orchestrateurs actifs ne pointent vers aucune des trois copies (les trois sont inactives ; aucun workflow actif de la liste n'en est appelant autorisé).
- Réserve R2-19 inchangée : non-conservation réglée sur les trois copies ; le dernier segment du pooler reste non chiffré.
- Le conducteur d'origine v0.3.1 (KUVKyjc9kYigVMkk) et Appels v0.1.12 (P1MhMlCMDulRBcu4) n'ont pas été modifiés (dates de dernière mise à jour du 26/11).
