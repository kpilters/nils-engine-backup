# ENG-06-A — Confirmations de contrat après le développement d'ENG-06

- **Version** : v1, 30/11/2026. **Auteur** : ATHÉNA. **Cadre** : GO 3, mandat de ZEUS ENG-06-A du 30/11/2026, doctrine D-075.
- **Référence** : `preparation/ENG-06/CONTRAT_CORRECTION_SELECTION_v1_1.md` (ci-après **C**). Ce document ne modifie aucun contrat gelé. Il **complète** C sur un point, R-5.1 (§3 ci-dessous), comme le permet C §6 dernier alinéa (choix d'ATHÉNA, révisables sans arbitrage).
- **Statuts** : [V] lu par ATHÉNA ; [D] déclaré ; [I] inconnu. **Limite** : la branche `eng/02-v041` n'est pas extraite (`main`, pas de `engine/conducteur/V04_1/` sur disque). Le rapport `RAPPORT_ENG-06.md` et le code n'ont **pas** été lus : les quatre faits de DEVOS sont [D]. Aucune opération Git, aucun code exécuté.

---

## 1. Confirmations

| # | Fait déclaré (DEVOS) | Verdict | Motif |
|---|---|---|---|
| 1 | `VERSION_DRAPEAUX` `@2` → `@3` | **Confirmé** | C §3 : « `@2` une seule fois si les deux missions sont livrées ensemble, sinon au numéro suivant ». ENG-02 a été livré seul (D-076) avec `@2` [D, fixture `preparation/K2/appelant_demo/tests_hors_ligne_demo.js` l. 98]. Impact sur l'appelant de démonstration : `valider.js` l. 83 **consigne** `drapeaux.version` sans la contrôler [V], donc aucun arrêt. |
| 2a | « sauf le dimanche » lu comme contrainte | **Confirmé** | C R-5.1, classe 1, premier motif (`sauf`). Limite admise : « tous les jours sauf le dimanche » ne pose pas les six autres jours en disponibilités (C ne développe pas « tous les jours ») ; mission suivante (C §8, modèle d'état C-5). |
| 2b | « je joue le jeudi… non pardon, le vendredi » → habitudes `['jeudi','vendredi']` | **Conforme à la lettre de C, contraire au principe 1. Défaut de contrat** (lacune d'ATHÉNA), pas d'implémentation | Les deux jours satisfont la classe 4 et C ne traite pas l'autocorrection. Or D-075 principe 1 donne la priorité à l'intention explicite **la plus récente**. Le patrimoine a déjà traité le cas : la valeur finale d'une autocorrection l'emporte (M2-04, « sous 10, enfin non, sous 12 », `…/CONDUCTEUR_28-11/P4_CONDUCTEUR_ANALYSE_ET_REJEU_HORS_LIGNE_28-11_v1.md` l. 26 ; prototype C5 `c5_module_v0_1.js` l. 122-124 : dernier marqueur retenu [V]). **Attendu : `habitudes_entrainement: ['vendredi']` seulement.** Correction : §3. |
| 2c | Alternatives mortes de `L.dispos` non touchées | **Confirmé** | C R-5.1, « Portée volontairement limitée » : S-2 ne modifie pas `lecture_code.L.dispos`. T-11 exige un `lecture_code` identique à « (base) ». Les alternatives mortes restent un constat (C §1 F-4), à traiter dans NILS ENGINE (C §8). |
| 3 | `traces.v04.selection` posée par le nœud de validation seulement, pas sur la voie terminale `aiguillage_seul` | **Confirmé, acceptable pour l'Alpha** | C §4 place la trace dans `n_validation.js` uniquement. `aiguillage_seul` est un instrument de banc, refusé hors `chaine[0] === 'banc'` (`preparation/ENG-01/CONDITIONS_RETRAIT_DRAPEAUX.md` §2 [V]). Il n'a donc aucun effet sur un joueur, et la condition de retrait C §7.3 se mesure sur la voie de validation. **Précision de lecture de T-13** : l'expression « si et seulement si » s'entend sur la voie qui passe par la validation. **Conséquence pour le banc AIG** : avec `selection_v04` allumé, l'aiguillage reflète les corrections sans trace qui les attribue. Le banc AIG ne doit pas allumer `selection_v04` tant qu'une mission suivante n'a pas posé la trace sur la voie terminale. |
| 4 | Fusion T3 réelle de `indisponibilites` et `habitudes_entrainement` : [I] | **Confirmé [I], acceptable pour l'Alpha avec un contrôle de recette** | C §4 l'avait laissée [I] (SPEC §7.1). Elle ne peut être levée hors ligne en GO 3. **Contrôle de recette** (QUALYS, profil `demo_selection`) : SYNTH-DEMO-10 T1 « Je m'entraîne au bunker le samedi matin. » puis T3 « Je ne suis jamais libre le lundi. » ; au tour suivant, `session.preferences` doit porter les clés `habitudes_entrainement` puis `indisponibilites` (lecture des **clés** seulement, comme le rapport de démonstration). **Si la fusion rejette ou perd une clé** : défaut bloquant pour S-2, car `B` est retirée. S-2 reste alors inactif pour l'Alpha et l'écart part au carnet de ZEUS. Aucune correction de code n'est demandée avant ce constat. |

---

## 2. Bilan

- **Une seule correction de code** : 2b (§3). Elle se fait **avant** la qualification QUALYS de v0.4.1. Le banc enrichi par principe contiendra des autocorrections, et corriger après imposerait de requalifier.
- Points 1, 2a, 2c et 3 : conformes, sans correction. Point 4 : à vérifier en recette.

## 3. Contrat de développement complémentaire (DEVOS) : R-5.1-a, autocorrection

| Fichier | Changement (une ligne) |
|---|---|
| `src/selection_v04.js` | Dans S-2, après le classement par jour et avant le calcul des valeurs : soit `MARQ = '(?:non pardon|pardon|enfin non|ah non|non attends|je veux dire|je voulais dire|plutot)'` ; on prend la **dernière** correspondance, à la position `p`, de `' ' + MARQ + ' ' + ART + '(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)'` sur `n`, avec le jour `jc`. Tout jour `j ≠ jc` présent **seulement avant** `p` est retiré de `D`, `C` et `H`. Si `jc` n'a pas de classe, il reçoit la classe du dernier jour retiré. Sans correspondance, rien ne change. `VERSION_SELECTION` passe à `'nils.v04.selection@2'`. |

Le `non` seul est **exclu** des marqueurs : « je joue le samedi et non le dimanche » n'est pas une autocorrection. Ce cas reste une limite connue, pour une mission suivante.

**Tests ajoutés** (hors ligne, drapeau allumé) :
- **T-24** : « je joue le jeudi… non pardon, le vendredi » donne `habitudes_entrainement: ['vendredi']`. « je suis dispo le mardi, enfin non, le jeudi » donne `disponibilites: ['jeudi']`, sans `mardi`. « le samedi ça me va, plutôt le dimanche » donne `disponibilites: ['dimanche']`.
- **T-25 (non-régression)** : « Et le jeudi aussi, plutôt en fin de journée » (SYNTH-DEMO-03 T2) est inchangé par R-5.1-a, car aucun jour ne suit `plutot`. T-9 à T-10, T-21 et T-22 restent inchangés. T-1 (V-0, drapeau éteint) reste inchangé. T-11 est republié.

## 4. Contradiction signalée à ZEUS (hors code ENG-06)

`preparation/K2/appelant_demo/NOTE_APPELANT_DEMO.md` l. 61 annonce, pour SYNTH-DEMO-03 T1 « Je travaille le putting le mardi », une préférence **`disponibilites`** avec `selection_v04` [V]. C T-9e attend **`habitudes_entrainement: ['mardi']`** et **aucune** `disponibilites`. La note de démonstration doit être alignée sur C. La fixture simulée de `tests_hors_ligne_demo.js` (l. 94, 122, 136) est alignée elle aussi si elle sert d'attendu pour `demo_selection`. Le comportement de « (base) » sur cette phrase est [I] (non exécuté).

## 5. Prochaine action proposée

1. ZEUS extrait `eng/02-v041` (ou transmet le rapport) pour qu'ATHÉNA vérifie [V] les points 1 à 3 dans le code.
2. DEVOS applique R-5.1-a sur la même branche (T-24, T-25).
3. Alignement de la note de démonstration (§4).
4. QUALYS qualifie v0.4.1, avec le contrôle de recette du point 4.
