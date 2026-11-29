# E1 — B1 : relevé effectif de la chaîne d'appel (27/11/2026)

Conclusion : B1 est levé côté réglages. Le conducteur v0.3.2-mem n'est appelable que par l'appelant dédié E1. Rien n'a été exécuté, aucun appel Cloud.

## Chaîne (lue après modification)
| Maillon | Identifiant | Actif | callerPolicy / callerIds | Rétention (succès / erreur / manuel / progression) | Timeout |
|---|---|---|---|---|---|
| Appelant E1 (nouveau) | OEwRQPincYgeh6m9 | non | déclenchement manuel | none / none / false / false | 600 s |
| Conducteur v0.3.2-mem | crSYXfMwpLb9zhEN | non | liste : OEwRQPincYgeh6m9 seul | none / none / false / false | 150 s |
| Appels v0.1.13-mem | QsgMYbHgIoSNeYG2 | non | liste : crSYXfMwpLb9zhEN | none / none / false / false | — |
| Mnémo lecture v0.1 | sTxAGrW9Zt5mpnQn | non | liste : QsgMYbHgIoSNeYG2 | none / none / false / false | 8 s |

## Retraits
Les trois appelants hérités (Banc T5, orchestrateur P6, exécuteur A/B) sont retirés de la liste de la copie. Ils ne peuvent plus appeler la mémoire.

## Originaux
Conducteur v0.3.1 (KUVKyjc9kYigVMkk) et Appels v0.1.12 (P1MhMlCMDulRBcu4) : dernière modification inchangée (26/11), non touchés. Exécuteur A/B, composants A/B et D0-v1 non touchés.

## Garde de l'appelant E1 (dans le code)
Seul le conducteur crSYXfMwpLb9zhEN est appelable ; refus sans go_ref GO_E1_<réf> et mode réel ; plafond de passe fixé à 1,5 $, enveloppe à 3 $, tarif non modifiable ; session s-e1-* ; memoire_e1 vrai ; jeton UUID v4. Contrôle après chaque tour : versions 0.3.2-mem / 0.1.13-mem, empreintes D0 et COUCHE, configuration du modèle.

## Limite à connaître
L'appelant livré est la coquille d'identité (un tour par exécution). Le plan des 14 scénarios (joueur simulé, boucle, rapport) s'ajoute dans ce même workflow après confirmation de SECURITY ; les réglages ci-dessus seront relus et redéposés à ce moment.
