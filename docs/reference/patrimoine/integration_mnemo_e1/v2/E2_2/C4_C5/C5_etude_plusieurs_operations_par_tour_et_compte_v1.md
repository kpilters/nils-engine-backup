# C5 — Étude : plusieurs opérations dans un tour, et portée `_compte`
Statut : ÉTUDE pour JEV et SECURITY. Aucun SQL de migration. Aucune application. Aucune nuit. Aucun appel Cloud. 28/11/2026.
Remplace sur ce point la « règle proposée » du rapport C5 précédent (oubli seul + question), que Kris n'a pas retenue par défaut.

## 1. Faits relevés en base (lecture seule, Recette)
- `nils_tour_qualification` : PK (tour_id, empreinte). `nils_tour_qualifier` fait `ON CONFLICT (tour_id, empreinte) DO NOTHING` et renvoie `doublon` : le second appel n'est donc pas « perdu en silence » côté retour, mais il n'écrit rien.
- L'empreinte est un sha256 hex 64 (contrôle `^[0-9a-f]{64}$`) et, côté lignes, l'objet d'ordre est `ligne:<empreinte>` (composant `mnemo`).
- `nils_ordre_ligne_verifier` : exige tour terminé, non masqué, fiche non nulle ; lit la frontière `oubli_tour_id` ; refuse si `p_tour_id <= oubli_tour_id` ; exige une qualification `declaration` ou `correction` pour le même (tour, empreinte).
- Conséquence : la granularité actuelle est « un contenu (empreinte) = une qualification par tour ». La frontière d'oubli est un numéro de tour, pas un couple (tour, rang).

## 2. Cas « Oublie mon objectif de 10. Je vise sous 12. »
Deux clauses, deux contenus, donc deux empreintes différentes si l'empreinte est calculée par clause (ou par contenu normalisé). Dans ce cas le schéma actuel suffit : (tour, e10)=demande_oubli et (tour, e12)=declaration sont deux lignes distinctes de la PK. Aucune collision, aucune question supplémentaire.
La collision n'apparaît que si les deux opérations portent la MÊME empreinte dans le même tour (ex. « oublie mon objectif de 10, … non finalement garde 10 »). C'est précisément le cas où un oubli suivi d'une déclaration ne doit jamais recréer silencieusement l'information oubliée.
Point à confirmer par JEV : l'empreinte des fixtures rangs 8 et 9 est-elle calculée par clause (contenu) ou par clé d'engagement ? Si elle est par clé d'engagement, « 10 » et « 12 » collisionnent alors qu'ils sont deux décisions distinctes ; c'est un défaut de définition de l'empreinte, pas du schéma.

## 3. Options comparées
| Option | Principe | Effets | Réserves |
|---|---|---|---|
| A. Statu quo + confirmation | Une qualification par (tour, empreinte) ; question au joueur si deux opérations visent la même empreinte | Aucune évolution de schéma ; sûr | Impose une question que Kris refuse par principe quand les deux décisions sont explicites |
| B. Empreinte par clause | L'empreinte identifie la clause/contenu, pas la clé ; le schéma ne change pas | Résout « 10 puis 12 » sans migration ; PK inchangée | Ne résout pas la même empreinte deux fois dans un tour ; exige un contrat JEV sur le calcul de l'empreinte |
| C. PK (tour_id, empreinte, op_idx) | Une qualification par opération ; `op_idx` du conducteur | Couvre aussi la même empreinte deux fois ; aligne la qualification sur l'ordre (op_idx déjà utilisé par `nils_ordre_appliquer`) | Migration de PK, signature de `nils_tour_qualifier` et de `nils_ordre_ligne_verifier` ; la frontière doit devenir (tour, op_idx) lexicographique, sinon la déclaration du même tour reste refusée par `<=` ; à qualifier par SECURITY (E1-13) |
| D. Un sous-tour par opération | Une ligne `nils_orch_tours` par opération | Aucune migration de qualification | Casse l'identité tour = message joueur, double les tours, mauvais pour l'audit ; non retenue |
| E. Qualification de l'opération portée par l'ordre, pas par la qualification | `nils_ordre_appliquer` (déjà ordonné par objet sur (tour, op_idx)) décide ; la qualification ne sert que de preuve d'intention par tour | Évite de toucher la PK | La qualification est lue par `nils_ordre_ligne_verifier` : il faudrait y lire l'ordre, ce qui déplace la garde de place ; à instruire |

## 4. Frontières d'oubli et ordre strict
- Aujourd'hui : déclaration valide seulement si `tour > oubli_tour`. Donc « oublie X puis redéclare X » dans le MÊME tour est refusé (motif `ordre_anterieur_ou_egal_a_l_oubli`) : protection voulue, à conserver tant qu'aucune règle explicite ne l'autorise.
- Avec B seul : « oublie 10, je vise 12 » est accepté (empreintes distinctes, frontière portée par e10 uniquement). La ligne e12 n'a pas de frontière, aucun conflit. L'ancienne valeur ne peut pas être recréée par la déclaration de 12.
- Avec C : si l'on veut autoriser la redéclaration d'un contenu identique dans le même tour, la frontière doit comparer (tour, op_idx) ; la déclaration doit alors avoir un op_idx strictement supérieur à celui de l'oubli ET une qualification explicite `declaration` ou `correction`. Un rejeu d'événement antérieur reste `obsolete` par l'ordre.
- Invariant commun aux options : un oubli suivi d'une déclaration ne recrée jamais une information oubliée sans qualification explicite portée par un rang strictement postérieur. Les protections existantes ne sont pas contournées.

## 5. Distinction oubli / correction / abandon / remplacement / reprise
- Oubli : `demande_oubli`, efface la ligne, pose la frontière. Remplacement : oubli de l'ancien contenu + déclaration du nouveau (deux opérations, deux empreintes) ; ne doit pas être traité comme une correction de la même ligne.
- Correction : qualification `correction` sur un contenu portant sur la même entité ; ne pose pas de frontière.
- Abandon / report : qualification `autre` (acquis du rapport précédent), avec lecture de la qualification par `engagement_changer_statut` à créer (hors ce document).
- Reprise : déclaration explicite d'un tour strictement postérieur à l'abandon ; une confirmation courte (« oui ») est qualifiée au tour où elle est prononcée, jamais rétroactivement.

## 6. Proposition de travail (non décisionnelle)
1. JEV précise le contrat de calcul de l'empreinte (par clause/contenu) : option B, sans migration.
2. Banc de cas sur fixtures (lecture seule, transaction annulée plus tard après ratification) pour : « 10 puis 12 » ; « oublie 10, garde 10 » ; « oublie 10, finalement 10 » ; correction de la valeur ; reprise postérieure.
3. Si le cas « même empreinte deux fois dans un tour » doit être AUTORISÉ, SECURITY instruit l'option C comme évolution distincte (PK, signatures, frontière lexicographique, E1-13).
4. Aucun choix automatique : ce document n'en retient aucun avant retour JEV et SECURITY.

## 7. Portée `_compte` (mémoire du compte sans fiche)
Constat : `nils_ordre_ligne_verifier` refuse `fiche_id` nul (`tour_non_verifiable`) ; `nils_ordre_appliquer` refuse un tour sans fiche (`fiche_non_verifiable`). La mémoire de compte n'a donc aujourd'hui ni ordre ni idempotence ni frontière d'oubli durables.
Exigence de Kris : mêmes garanties que pour une fiche, sans absorber les données sportives des fiches, sans modifier le contrat canonique des identifiants de fiche.
Piste (à valider MEMORY et SECURITY) : conserver `fiche_id` NULL dans `nils_orch_tours`, et dans les fonctions d'ordre une résolution SERVEUR explicite : `fiche_resolue := case when t.fiche_id is null and p_portee='compte' then '_compte' else t.fiche_id end`, avec :
- la portée `compte` déclarée par un paramètre ou un composant distinct (jamais déduite d'une fiche vide fournie par le client) ;
- le registre d'ordre clé `(membre, '_compte', composant, objet)` : '_compte' n'est écrit que par la fonction serveur, jamais accepté en entrée ;
- un contrôle qu'aucune fiche réelle ne peut s'appeler `_compte` (contrainte ou test) ;
- un composant de compte distinct (ex. `compte`) dont les objets n'acceptent aucun contenu sportif : liste blanche des types d'objets ;
- tests : idempotence, ordre strict, oubli/frontière, correction, refus d'une fiche nommée `_compte`, absence de fuite vers les fiches (E1-13 inchangé hors des fonctions modifiées).
Alternative écartée : stocker `'_compte'` directement dans `fiche_id` des tours (touche le contrat canonique et la clé étrangère éventuelle).
Aucune de ces pistes n'est écrite en SQL.

## 8. Dépendances
- JEV : contrat d'empreinte (clause vs clé), fixtures rangs 7–9, qualification `autre`.
- SECURITY : instruction de l'option C si retenue, résolution serveur `_compte`, ratification avant tout essai.
- MEMORY : portée `_compte` côté composants Mnémo.
- Ce document ne modifie ni 2a, ni 2b, ni 2d, ni leurs ratifications.
