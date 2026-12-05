# AV-GARDES : avenant aux deux gardes de budget gelées du conducteur

- **v1, 04/12/2026**, ATHÉNA, mandat ZEUS, sur décision D-466. Principe accordé par le Product Owner ; les précisions de rédaction ci-dessous sont à couvrir par la qualification et l'avis unique. Choix marqués **[OUVERT]** au §8.
- [V] lu par ATHÉNA ; [D] déclaré ; [I] inconnu. Aucune exécution.
- Réf. C = `engine\conducteur\V04_2R_RAC\candidat\workflow_conducteur_v0_4_2r_rac_cand.json` (SHA-256 `8b00b568…905` [D D-459], non recalculé).

## 0. Décision (D-466, au mot près)

> « Je valide l'avenant proposé. J'autorise un avenant limité aux deux gardes de budget gelées du conducteur : un appel de modèle fait par une compétence est compté à son tarif déclaré et ses jetons mesurés au lieu d'arrêter le tour ; sans tarif ou sans mesure, le tour s'arrête comme aujourd'hui ; aucun autre nœud gelé ne change ; l'avenant est écrit, développé, qualifié et couvert par l'avis unique de SECURITY. »
>
> « Plus généralement, ENGINE doit être capable de mobiliser plusieurs compétences spécialisées, chacune pouvant utiliser son propre modèle lorsque cela est nécessaire. La gestion budgétaire doit accompagner cette architecture, et non empêcher son fonctionnement. Nous devons pouvoir mesurer le coût par compétence, par appel de modèle, par tour et, à terme, par conversation. Ne lance pas de chantier supplémentaire d'optimisation des coûts à ce stade. Capitalise sur les mécanismes existants et adapte les deux gardes concernées. »

## 1. Texte de l'avenant

**Nœuds, et eux seuls** : « **Garde budget (rédaction)** » et « **Garde budget (reprise)** » [V C l. 689-718]. Leur code ne diffère que par `ETAPE` et `NOEUD_REQ`. Nom, identifiant de nœud, type, position, autres paramètres et connexions inchangés. L'export gelé n'est pas modifié : la substitution est faite à l'assemblage du candidat.

**Seul fragment remplacé** : dans la boucle sur les résultats de `Appels (initial)` et `Appels (complément)`, le corps de la branche `else if (Number(r.appels_llm || 0) > 0 || (r.modele && !emb))`. La condition de la branche ne change pas.

**Règle** : le résultat `r` est compté si **toutes** les conditions suivantes sont vraies ; sinon arrêt, au message actuel inchangé : `appel de modèle indirect non tarifé (<compétence>) : coût inconnu`.

| # | Condition |
|---|---|
| A-1 | `r.appels_llm === 1` |
| A-2 | `r.modele` : chaîne non vide, et `r.modele_source === 'competence'` (modèle rendu par la compétence, pas un défaut déclaré par « Appels ») |
| A-3 | `garde_budget.tarifs_indirects` est un objet portant `r.modele` comme **clé propre exacte** ; `entree` et `sortie` sont des nombres finis > 0 |
| A-4 | `r.jetons_mesures === true` ; `r.jetons.entree` et `r.jetons.sortie` sont des nombres finis > 0 |
| A-5 | `r.jetons.cache_lecture` et `cache_ecriture` : absents, `null` ou 0 (aucun tarif de cache indirect n'est déclaré) |

Coût : `(jetons.entree × T.entree + jetons.sortie × T.sortie) / 1e6`, `T = tarifs_indirects[r.modele]`, en USD par million. Il s'ajoute à la variable existante `indirect`, donc à `engage`.

**Entrées exactes** : `garde_budget.tarifs_indirects = { "<nom exact du modèle>": { entree, sortie }, … }` (lu dans `Appel du conducteur`) ; par résultat : `competence`, `appels_llm`, `modele`, `modele_source`, `jetons_mesures`, `jetons`. Ces champs sont produits par « Lire la réponse » du dérivé INT-D3 [V].

**Inchangé** : branche embedding ; usage de la rédaction ; `go_ref`, enveloppe ≤ 5 USD, restant, fraîcheur 15 min, réserve de reprise, configuration de rédaction ; forme de `garde_budget_resultat` (`indirect_usd` inclut désormais les modèles). Ni forfait, ni drapeau, ni nœud ou champ nouveau.

**Écarts avec INT-G1 voie (c)** : A-1, A-2, A-5 et la clé propre sont ajoutés ; tous ne font que conserver l'arrêt. ENG-07 (aiguillage « (base) », forfait, 55 nœuds) n'est pas repris.

## 2. Comportement par cas

| Cas | Effet |
|---|---|
| Aucun appel de modèle (`appels_llm` 0 ou absent, sans `modele`) | passe, coût indirect nul (inchangé) |
| Tarif présent et jetons mesurés | compté ; passe sous réserve du plafond |
| `tarifs_indirects` absent, non objet, ou entrée incomplète, nulle, non numérique | arrêt |
| Modèle inconnu, ou nom rendu différent de la clé (variante datée comprise) | arrêt ; aucune correspondance par préfixe ou famille |
| `jetons` absents, `jetons_mesures` faux, entrée ou sortie à 0 (la copie rend 0 quand l'usage manque [V]) | arrêt |
| `modele` présent avec `appels_llm` 0 (fixture comprise) | arrêt (inchangé) |
| `appels_llm > 1` | arrêt : un seul modèle et une seule paire de jetons par résultat, couverture de tous les appels non établie (O-A) |
| Plusieurs compétences, modèles différents | chacune cherchée sous son propre nom, coûts additionnés ; **un seul** résultat non comptable arrête le tour |
| Embedding | règle existante ; jamais tarifé par `tarifs_indirects` |
| Plafond ou restant dépassé avec le coût indirect | arrêt, messages existants ; l'appel indirect est déjà payé |
| Rédaction, complément, reprise | chaque garde recalcule depuis les résultats ; aucun double compte |

Aucun comportement conversationnel n'est fixé ni modifié.

## 3. Mesure du coût avec l'existant

| Niveau | Où cela se lit aujourd'hui [V code] | Conservé ? |
|---|---|---|
| Appel de modèle | sortie du conducteur, `journal.appels` : entrées `etape` (`modele`, `jetons`, `mesure`) et `competence` (`competence`, `capacite`, `modele`, `jetons`, `appels_llm`) ; mêmes listes dans `traces` | Non : l'entrée n'en garde ni jetons ni coût, et l'exécution n'est pas conservée |
| Compétence | mêmes entrées, à grouper par `competence` ; la garde ne donne qu'un total (`indirect_usd`), qu'aucun autre nœud ne lit | Non |
| Tour | état : somme des `cout_usd` du tableau `appels` de `engine.orch_tours` (aujourd'hui une entrée `cout`) | Oui, tour validé seulement |
| Conversation | même somme, par `session_id` (la requête `lire` somme par membre) | dérivable ; aucune lecture nouvelle maintenant |

**Constat** : le coût par appel et par compétence est calculable à la sortie du conducteur, mais il se perd à l'enregistrement.

**Correction dans l'entrée, sans mécanisme neuf** : `journalReduit` conserve déjà `type`, `capacite`, `appels_llm` et `cout_usd` par entrée [V `adaptateur_etat.js`]. L'entrée porte donc `cout_usd` sur chaque entrée `etape` et `competence` comptée ; l'entrée `cout` reste en tête avec `cout_usd: 0` et le seul marqueur `cout_inconnu`. Invariant : somme des `cout_usd` du tour = coût connu du tour, chaque coût une fois. Au-delà de 40 entrées (troncature) : `cout_inconnu`. Ceci remplace INT-G1 §5.4. Le nom du modèle n'est pas conservé (O-D). [I] : la fonction SQL `tour_valider` conserve les entrées telles qu'envoyées (non lue, non exécutée ; le double en mémoire le fait).

Le `cout_estime_usd` de la copie (tarif saisi dans la copie) n'est **jamais ajouté** à ces sommes.

## 4. Cohérence avec INT-G1-D, et ce qui reste non couvert

État [V sources lues ce jour] : INT-X1 fournit déjà `tarifs_indirects` (clé `modele_filtres`, tarif lu par nom) et compte les appels de compétence des tours validés. INT-G1 §2.1 et §2.2 ne décrivent plus ces sources ; la `NOTICE.md` de l'entrée n'est pas à jour. Une mission DEVOS écrit sous `engine\` : à relire avant développement.

**Non couvert après avenant et INT-G1-D** :
1. Voie directe : aucune garde, aucun plafond par tour avant l'appel ; coût compté après coup.
2. Tour libéré (arrêt de garde, plafond, erreur du conducteur ou de validation) : aucun coût écrit ; dépense perdue pour le cumul, le tour suivant n'est pas refusé.
3. Aucun contrôle de plafond avant l'appel de la compétence : il est payé quand la garde le lit.
4. Erreur d'exécution de la copie : `appels_llm = 0`, sans modèle, alors qu'un appel a pu partir. La garde passe (inchangé) ; l'entrée doit déclarer le coût inconnu.
5. La garde ne lit que `resultats` : un futur appel de modèle dans la lecture mémoire (champ `memoire`, sans modèle aujourd'hui [D]) lui échapperait.
6. Tarif déclaré et jetons rendus ne valent pas la facture du fournisseur (cache non détaillé).
7. L'entrée ne déclare qu'**un** modèle de compétence. La garde en accepte plusieurs ; ouvrir une autre compétence à modèle demandera d'ajouter son tarif dans l'entrée, hors de ce lot.

## 5. Identité avec le gel après avenant

Candidat de 53 nœuds : **43 nœuds gelés identiques** à l'export (les quatre renommés : nom seul) ; **2 nœuds gelés** différant par le seul `parameters.jsCode`, et dans ce code par le seul fragment du §1 ; **8 nœuds v0.4** identiques à C ; connexions, réglages et profil identiques à C. L'empreinte du candidat change : les mentions liées à `8b00b568…905` ne valent pas pour le nouveau. L'export gelé, le conducteur de recette et les autres candidats ne sont pas concernés. Requalification **différentielle limitée aux deux nœuds**, plus l'entrée modifiée.

## 6. Mandat DEVOS (prêt) : AV-GARDES et INT-G1-D

Après la mission DEVOS en cours sous `engine\`. Hors ligne, données inventées, aucun appel de modèle ni de base.

**Chemins** : `engine\conducteur\V04_2R_RAC\` (nouveau `src\avenant_gardes.js` portant le fragment ; `build\assembler_candidat_rac.js` ; `tests\` ; `candidat\` régénéré, local, non commité ; `LISEZMOI_RAC.md`) ; `engine\entree_pilote\` (`src`, `build`, `tests`, `candidat`, `NOTICE.md`) ; constat 1 de `engine\appels\NOTICE.md`. **Intacts** : export gelé, `V04_2R\`, « Appels » hors notice, copie Calendrier, Passerelle, `adaptateur_etat.js`, schéma. `V04_2R_RC\candidat\` ni ouvert ni listé.

1. Assembleur : ancre présente exactement une fois dans chacun des deux nœuds, sinon refus sans écriture ; même fragment dans les deux ; contrôle des fragments interdits appliqué.
2. Entrée, `Préparer la clôture` : compter un appel de compétence aux conditions A-1 à A-5 (`mesure` tient lieu de `jetons_mesures`, les tarifs sont ceux fournis au conducteur) ; zéro si `appels_llm` vaut 0 ou est absent et sans `modele`, hors cas suivant ; `cout_inconnu` dans tous les autres cas, dont `calendrier.*` avec motif `cc2_invalide…` et embedding. Champ `mesure` absent sur un appel de modèle : inconnu.
3. Entrée : ventilation des `cout_usd` du §3.
4. Entrée : `tarifs_indirects` reste le tarif déclaré lu par nom (INT-X1), sans majoration (O-C) ; tarif absent : « Appels » refuse avant appel (inchangé). Remplace INT-G1 §5.2.
5. Notices : limites du §4.

## 7. Critères vérifiables (DEVOS, puis QUALYS avec ses propres cas)

Gardes : code extrait du candidat assemblé, exécuté hors ligne, **sur chacune des deux**.

| # | Attendu |
|---|---|
| G-1 | Comparaison nœud à nœud : 43 / 2 / 8 du §5 ; dans les deux, code gelé avec le seul fragment remplacé ; assemblage identique deux fois |
| G-2 | Jetons 1000/200, tarif 2/10 : passe, `indirect_usd = 0,004`, inclus dans `cumul_reel_usd` |
| G-3 | Second modèle, 500/100, tarif 1/5 : total `0,005` ; l'un des deux sans tarif : arrêt nommant sa compétence |
| G-4 | Chaque violation de A-1 à A-5, `NaN`, chaîne, négatif, clé héritée (`constructor`), variante datée : arrêt, message identique au gel |
| G-5 | Total juste sous puis juste au-dessus de `plafond_passe_usd`, puis de `restant_usd` : passe, puis messages existants |
| G-6 | Sans appel indirect, et cas embedding : sorties et messages identiques au code gelé |
| G-7 | Complément puis reprise : chaque coût une fois dans chaque garde |
| E-1 | Mêmes résultats inventés dans la garde et dans la clôture : même coût indirect ; tout cas arrêté par la garde n'est jamais enregistré comme coût connu |
| E-2 | Voie directe 1000/200 à 2/10 : somme `0,004`, portée par l'entrée `competence` |
| E-3 | Étapes et compétences mêlées : somme exacte après `journalReduit` et le double d'état ; `cout_usd` par entrée ; inconnu : tour suivant refusé ; plus de 40 entrées : inconnu |
| E-4 | Cas du §4.4 : `cout_inconnu` |
| N-1 | Suites candidat RAC et entrée au vert ; le test d'identité « 45 gelés » est remplacé par G-1, sans autre affaiblissement ; les essais d'entrée sans champ `mesure` sont complétés ; « Appels » et copie : empreintes inchangées |

## 8. Choix ouverts

- **O-A [OUVERT, Product Owner]** : compétence à plusieurs appels par résultat. Défaut proposé : arrêt (A-1), jusqu'à ce qu'une compétence en ait besoin et rende ses appels détaillés.
- **O-B [OUVERT, ZEUS]** : nom de modèle réellement rendu par le fournisseur [I]. S'il diffère de la clé, tout tour Calendrier avec rédaction s'arrête après paiement. À observer au premier essai autorisé ; le remède serait de déclarer ce nom exact avec son tarif, sans toucher aux gardes.
- **O-C [OUVERT, ZEUS]** : tarif d'entrée déclaré (proposé, lettre de D-466) ou majorant avec l'écriture de cache (INT-G1 §5.2).
- **O-D [OUVERT, ZEUS]** : conserver le nom du modèle par entrée demanderait de modifier `journalReduit` (et de vérifier la base). Non inclus.
- **INT-G1 O-2 (tours libérés) et O-3 (voie directe sans plafond préalable)** : D-466 ne les tranche pas ; restent ouverts. Propositions d'INT-G1 maintenues.

## 9. Points pour l'avis unique de SECURITY

1. Diff réel des deux nœuds (G-1) ; aucun contenu de l'export recopié dans les sources ou preuves.
2. `tarifs_indirects` vient de l'appelant : la garde lui fait confiance, comme pour `tarif`. Un tarif sous-évalué élargit le plafond ; à lier à la liste des appelants (appelant unique).
3. `modele`, `jetons`, `appels_llm` viennent de la compétence : sous-déclaration possible ; clé propre exacte, aucun défaut déclaré admis.
4. Le message d'arrêt ne porte que le nom de compétence ; aucune donnée personnelle ajoutée à l'état (nombres et codes).
5. Dépense non comptée du §4 (points 1 à 4) : acceptabilité pour le pilote, plafond côté fournisseur, arrêt de session et rapprochement après `erreur_conducteur`.
6. L'avenant rend atteignable la rédaction après le Calendrier : vérifier que ce qui part alors au modèle de rédaction est couvert (K3 ; `texte_valide` vers aucun modèle).

**Non établi [I]** : exécution dans n8n ; présence de `jetons_mesures` et `modele_source` dans la version d'« Appels » réellement en ligne ; nom de modèle rendu ; tarif présent dans la table des tarifs sous la clé attendue ; égalité de ce tarif et de la facture.
