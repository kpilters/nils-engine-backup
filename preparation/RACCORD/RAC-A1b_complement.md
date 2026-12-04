# RAC-A1b : complément à RAC-A1 (pluriel, suite elliptique, détour, Mérite éteint, texte validé)

v1, 04/12/2026, ATHÉNA, mandat ZEUS (ATLAS-E04 `PLAN.md` §11). **Statut : proposé.** Complète `RAC-A1_contrat.md` sans le modifier et **prévaut sur les seuls points nommés ici**. Aucun code, aucune exécution, aucun contrat gelé modifié, aucun GO.
Marques : [V] lu ce jour au dépôt, non exécuté ; [D] déclaré ; [H] hypothèse ; [I] inconnu. « Base l. N » : extrait v0.1.8 `docs\reference\patrimoine\integration_mnemo_e1\v2\E2_2\CONDUCTEUR_28-11\comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js`. JSON du candidat non ouvert (D-394).

## 0. Règles communes

- Module pur `raccord_v04.js`, appelé par les seuls nœuds v0.4 permis (`RAC-A1` §8). Nœuds gelés inchangés. Aucun appel de modèle ajouté.
- Constantes `desactive` | `actif`, livrées `desactive` : `pluriel_calendrier` (neuve, §1), `relance_calendrier` (§2, §3), `merite_soi` (`RAC-A1`), `merite_repli` (neuve, §4). Elles n'agissent que sur `v04.v = 2` sans erreur de drapeau. La garde du §5 n'a pas de constante.
- Les règles de sélection s'appliquent après la base, ENG-06 et ENG-05, y compris quand `selection_v04` et `debrief_v04` sont éteints (le nœud actuel rend alors son entrée sans autre traitement [V `n_selection.js` l. 10]).
- Elles lisent le message normalisé comme la base (l. 9). Constante absente ou inconnue, ou exception : entrée rendue inchangée.

## 1. Calendrier au pluriel

[V base l. 90] La mention n'admet que le singulier : `competitions`, `epreuves`, `tournois`, `compets` ne déclenchent rien, bien que la l. 93 prévoie « quelles competitions ».

**Règle (`pluriel_calendrier`).** M = `competitions|competes|compets|tournois|epreuves|calendriers|grands prix`. Toutes les conditions : aucun appel `calendrier` choisi par la base ; moins de 3 appels ; aucun refus actif ou du tour visant le Calendrier ; message ni clôture, incompréhension ou synthèse ; et une **forme de demande** :

| Forme | Contenu |
|---|---|
| F1 | `quels` ou `quelles`, puis facultativement `sont`, `les/mes/des`, `autres`, `prochains/prochaines`, puis M |
| F2 | `y a t il` ou `est ce qu il y a`, `des`, M ; `il y a des` M seulement avec `?` |
| F3 | `mes` ou `les`, `prochains/prochaines/futurs/futures`, M |
| F4 | `quand sont` ou `quand ont lieu`, `mes/les`, M |
| F5 | `liste`, `donne moi`, `montre moi`, `trouve moi`, `cherche moi` ou `affiche`, puis `la liste` facultatif, `des/les/mes`, M |
| F6 | M suivi de `dans le <département>` ou `en <mois>` ; ou message entier `(et) mes/les` M `(?)` |

**Exclusions** (priment) : `L.programme`, `L.emotion`, `L.regles` ; mots en `prepar…`, `entrain…`, `travaill…`, `analys…` ; `resultat(s)`, `score(s)`, `saison`, `passees`, `dernier(e)(s)` ; M précédé de `pas`, `sans` ou `plus` (avec article éventuel) ; M suivi de `de mon/ma` et d'un proche.

**Effet.** Un appel `{ message }` : `calendrier.prochaines_epreuves` si `prochain(e)(s)` ou `quand`, sinon `calendrier.rechercher`. Placé après un appel EOS de diagnostic ou de suivi, sinon en tête. Registre, thème, `demande_simple`, sujet recalculés comme la base (l. 195-221), les opérations de sujet de la base étant remplacées, non cumulées.

**Critères (N0, trace).**
- Positifs : « Quelles compétitions dans le 33 en mai ? », C-02, C-12 : `rechercher` ; « Mes prochaines compétitions ? », « Quand sont les prochains tournois ? » : `prochaines_epreuves` ; « Trouve moi des épreuves en juin ».
- Négatifs, aucun appel ajouté : « Les compétitions me stressent » ; « J'ai gagné deux tournois » ; « Comment préparer mes prochaines compétitions ? » ; « Un programme pour mes prochains tournois » ; « Analyse mes dernières compétitions » ; « Pas besoin des compétitions » ; « Les compétitions de mon fils » ; refus actif ; 3 appels déjà choisis.
- Message au singulier : sortie identique à la base.

**Limites** : liste fermée ; coupes, trophées et opens non ajoutés ; la prudence est plus forte qu'au singulier. Constat non corrigé : l'alternative ` gp ` de la l. 90 semble ne jamais correspondre (double espace exigé) [V, à confirmer au banc].

**Acquis** : LEG-0029 (lecture de la demande), à porter.

## 2. Suite elliptique (« et dans le 92 ? »)

Remplace `RAC-A1` §5 sur la forme, le sujet combiné et les opérations de sujet.

**Règle (`relance_calendrier`).** Toutes les conditions : aucun appel choisi par la base (ni ajouté au §1) ; aucun refus du tour ou visant le Calendrier ; ni clôture, incompréhension, synthèse ou émotion ; 12 mots au plus [H] ; thème du sujet courant admis (§3) ; **message entier** de la forme : `et`, `sinon` ou `et sinon` facultatif, `aussi` facultatif, une ou plusieurs formes, `?` facultatif.

| Famille | Formes fermées |
|---|---|
| Lieu | `dans le <département>` (01 à 95, 2a, 2b, 971 à 976) ; `dans le departement <n>` ; `au golf de <1 à 4 mots>` |
| Période | `en <mois>` ; `ce mois ci` ; `le mois prochain` ; `la semaine prochaine` ; `le week end prochain` |

Villes et régions en nom libre, « en 92 » : non admis en v1.

**Effet.** Un seul appel `calendrier.rechercher`, `{ message }`. Registre et `demande_simple` comme pour un Calendrier seul. **Sujet courant gardé : aucune opération `fermer_sujet` ni `sujet`.** Écart levé : la base tient un message commençant par « et » pour un nouveau sujet (l. 214), donc « recalculer comme la base » contredisait « sujet gardé ».

La reprise des autres filtres (mai, séniors) dépend de l'enveloppe lisant `historique_calendrier` : [I], RAC-L1, critère D3.

**Critères.** C-03 : un appel au tour 2, historique transmis (N0) ; département 92 et filtres repris (N1). Autres positifs : « Dans le 64 ? », « Et en juin ? », « Et au golf de Valmorin ? ». Négatifs : session neuve (C-05) ; « Et mon putting ? » ; « Non, pas dans le 92 » ; « Et dans le 92, tu analyses ma carte ? » ; « Merci » ; refus ; sujet `data`, `eos`, `merite`, `mental`, `regles`.

**Acquis** : LEG-0005, à porter ; négatif C-12 conservé.

## 3. Détour et sujet combiné (C-04 face à RAC-A1 §5)

**Tranché : le thème du sujet courant fait foi.** Aucune relecture de l'historique par le conducteur.

| Thème du sujet courant | Lieu | Période |
|---|---|---|
| `calendrier` (suite immédiate, ou détour sans compétence ni thème reconnu : la base garde le sujet, l. 210-216) | relance | relance |
| combiné contenant `calendrier` (ex. `calendrier+data`) | relance | aucune (ambiguë avec les données) |
| tout autre thème | aucune | aucune |

**Écart sur C-04.** [V base l. 88-89, 185-186] G-01, « Comment jouer par vent de face ? », contient `face` et `comment` : la base appelle `eos.rechercher` et ferme le sujet Calendrier. La lecture proposée par ATLAS (relance si le détour n'appelle aucune compétence) **ne rend donc pas C-04 tel qu'écrit**. C'est une ambiguïté contractuelle, pas un défaut d'implémentation. Résolution proposée à QUALYS via ZEUS :
- C-04a, détour sans compétence ni thème (« D'accord, je vois ») puis « et dans le 92 ? » : relance ;
- C-04b, détour G-01 : aucun appel Calendrier de la règle ; aucune épreuve nommée hors retour (VR-CO). La demande de précision est attendue en N2, non garantie par code [I] ; un complément demandé par le modèle reste possible [I] et se relève.

C-04 ne figure pas parmi les parcours exigés pour la version jouable (`ORCHESTRATION.md` §4). Élargir la relance après un détour golf : arbitrage B-2.

**Critères.** C-04a ; C-04b ; X-01 puis « et dans le 92 ? » : relance, sujet inchangé ; X-01 puis « et en juin ? » : aucune ; X-03 : `calendrier.rechercher`, jamais `data`.

**Acquis** : LEG-0005, porté en partie (pas de relance après un autre sujet).

## 4. Mérite éteint (M-00)

**Constat.** [V base l. 34, 203, 210] La base n'appelle rien et ne marque aucune indisponibilité : seuls le thème et le registre en dépendent. Elle **ne garantit pas** que l'indisponibilité soit dite, ni qu'aucun rang ne soit rédigé (consigne de rédaction [I]).

**Règle (`merite_repli`, distincte de `merite_soi`)**, dans « v0.4 Validation et restitution », après le contrôle anti-recopie. Déclencheur : forme « soi » fermée de `RAC-A1` §7 (M-1), et soit aucun appel `merite.*`, soit un retour Mérite `indisponible`, refus ou erreur. Phrase fixe proposée : « Je ne peux pas encore lire ta situation au Mérite. »
- Aucun autre appel au tour : la phrase **remplace** la réponse ; `choix`, `passages_utilises`, `chiffres_utilises` vides ; `delta` sans opération `question`, `conseil` ni exercice servi.
- Autre compétence appelée : la phrase est **ajoutée**, le reste est servi. L'absence de rang inventé dans ce reste n'est pas garantie par cette règle [I] (VR-CH en N2).
- `type` et `statut` : DEVOS les établit sur le contrat de sortie existant ; aucun champ neuf.

`RAC-A1` §6 est précisé : « identique à la base » s'entend `merite_soi` **et** `merite_repli` à `desactive`. M-00 se joue avec `merite_soi` éteint et `merite_repli` actif. Les deux éteints : M-00 non garanti, à publier ainsi.

**Critères.** M-00 : aucun appel, réponse égale à la phrase fixe, même si la rédaction scriptée donne un rang. Négatifs, sortie inchangée : « Le Mérite, c'est injuste » ; CE-01 ; M-04 ; M-05 ; retour Mérite `ok` ou `vide`. Les négatifs M-04 et M-05 ne prouvent pas à eux seuls l'absence de tiers dans la réponse du modèle.

**Acquis** : LEG-0014 et LEG-0015 ; la règle ne porte rien de neuf, elle rend l'absence honnête.

## 5. `texte_valide` et droit de restitution

**Constat.** [V `recopie_v04.js` l. 31-35, 77] Hors `eos.*`, un résultat n'est retenu que si une source porte `false`, et seuls `resultat`, `explications`, `prescriptions` sont comparés. **`texte_valide` n'est pas comparé** : un texte non restituable présent là seul passerait, en voie directe comme après rédaction. Le test de graphe fait passer toute sortie issue d'une compétence par « v0.4 Validation et restitution » [V `run_tests_recopie.js` l. 289-305, lu, non exécuté].

**Règle : le droit couvre `texte_valide` en entier, avec défaut fermé** pour `calendrier.*` et `merite.*`. Servable seulement si `cc2.sources` est non vide et toutes à `restitution_autorisee === true`.
1. Producteur (copie d'enveloppe, RAC-D3 et RAC-M1) : sinon, aucun `texte_valide`, aucun contenu dans `resultat`, statut non `ok` (valeur prise dans les refus ou `indisponible` existants).
2. « Préparer la rédaction » (v0.4) : un `texte_valide` non servable n'est ni ajouté ni laissé dans le contexte transmis au modèle. Si ce contexte est posé par un nœud gelé et ne peut être filtré en aval : le dire ; les règles 1 et 3 restent.
3. « v0.4 Validation et restitution », filet sans constante ni drapeau : un résultat `calendrier.*` ou `merite.*` portant un `texte_valide` non servable entraîne le repli existant de la recopie (réponse entière, `delta` filtré de même), avec un motif de journal sans texte. Exception : repli.

`recopie_v04.js` n'est pas modifié ; la garde vit dans `raccord_v04.js` et s'ajoute à lui. Elle remplace, pour ces capacités, la contre-épreuve à `false` du `RAC-A1` §4 : attendu désormais, **aucune partie du `texte_valide` servie**.

**Écart assumé** : la garde agit sans drapeau, y compris sans extension `v04` (écart à V-0, de même nature que celui de `CONTRAT_RECOPIE` §1.3). Arbitrage B-1.

**Critères.** Avec voie directe simulée et avec rédaction : sources toutes `true` : sortie identique à la base ; `false`, champ absent, nul, chaîne `"true"`, mélange, `sources` vide : repli, aucun mot propre au texte sentinelle (même une suite de moins de 8 mots) dans `reponse_fanzone` ni `delta` ; texte sentinelle présent dans `texte_valide` seul : même résultat. La forme sous laquelle « Appels » transmet `texte_valide` et `sources` reste [I] (RAC-L1).

**Acquis** : LEG-0029 et LEG-0015 (texte déterministe), conservés sous condition de droit. Données réelles ou tierces : A-8 reste ouvert.

## 6. Mandat de RAC-D mis à jour

S'ajoute à `RAC-A1` §12 et à `PLAN.md` (RAC-D).
- **Prérequis** : ceux du plan, dont le refus de D-394 réglé ; ce complément ; B-1 tranché avant la partie §5. Calendrier et analyse d'abord ; `merite_soi` et `merite_repli` en partie séparable.
- **D2-1 remplacé** : constantes éteintes, sorties identiques à la base sur toutes les entrées héritées, **sauf** les cas visés par la garde du §5, listés et publiés un à un.
- **D2-3 remplacé** : critères des §2 et §3 (la clause « si RAC-D1 montre la relance tenue » tombe, `PLAN.md` §8).
- **D2-8 remplacé** : critères du §5.
- **D2-11** pluriel (§1) ; **D2-12** Mérite éteint (§4) ; **D2-13** chaque constante agit seule ; sans `v04.v = 2`, les règles des §1 à §4 ne changent rien ; **D2-14** exception injectée : §1 à §4 rendent l'entrée, §5 replie.
- **Mutations QUALYS à faire échouer** : exclusion du §1 retirée ; ancrage du message entier retiré (§2) ; période admise sur sujet combiné ; garde du §5 réduite à `=== false`.
- **Arrêts** : inchangés.

## 7. Arbitrages (tous ouverts)

| N° | Question | Recommandation | Qui |
|---|---|---|---|
| B-1 | garde du `texte_valide` à défaut fermé, sans drapeau (écart V-0) | accorder ; à défaut, au minimum la même garde sous `v04.v = 2`, ce qui laisse la voie sans extension ouverte | ZEUS, avis SECURITY ; ligne d'avenant AV-1 à proposer si exigée |
| B-2 | relance après un détour golf qui appelle EOS (C-04 tel qu'écrit) | ne pas élargir en v1 ; réviser C-04 en C-04a et C-04b | ZEUS avec QUALYS ; Kris si C-04 doit être tenu |
| B-3 | Mérite : phrase fixe qui remplace la rédaction, et son libellé | accorder | ZEUS ; libellé : **Kris** |

A-1 à A-11 de `RAC-A1` restent tels que suivis par `PLAN.md`.
