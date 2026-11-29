# Relevé effectif — appelant E1 v0.2 (lu dans n8n après modification)
| Maillon | Identifiant | Actif | Appelants autorisés | Rétention succès/erreur/manuel/progression | Timeout |
|---|---|---|---|---|---|
| Appelant E1 v0.2 | OEwRQPincYgeh6m9 | non | déclenchement manuel seul | none / none / non / non | 600 s |
| Conducteur v0.3.2-mem | crSYXfMwpLb9zhEN | non | OEwRQPincYgeh6m9 seul | none / none / non / non | 150 s |
| Appels v0.1.13-mem | QsgMYbHgIoSNeYG2 | non | crSYXfMwpLb9zhEN seul | none / none / non / non | — |
| Mnémo lecture v0.1 | sTxAGrW9Zt5mpnQn | non | QsgMYbHgIoSNeYG2 seul | none / none / non / non | 8 s |
Appelant : 13 nœuds, un seul déclencheur (manuel), aucun webhook ni planification. Il n'appelle que le conducteur crSYXfMwpLb9zhEN. Nœuds de table : lecture du registre, inscription du démarrage, inscription de la fin (table `nils_e1_registre_banc`, 6 colonnes sans donnée personnelle).
Le conducteur (44 nœuds) n'a pas été modifié depuis la confirmation de B1. Originaux et composants A/B inchangés.
Empreintes : `SHA256_appelant_E1_v0.2.txt` (sources du code ; le code déployé est ces sources sans les lignes de commentaire).
