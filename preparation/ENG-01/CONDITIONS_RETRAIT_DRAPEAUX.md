# ENG-01 — Conditions de retrait des drapeaux `controle_contexte` et `aiguillage_seul` (principe D-075 n° 6)

- **Version** : v1, 30/11/2026. **Auteur** : ATHÉNA. **Cadre** : GO 3 (D-070), D-075 principe 6, mandat de ZEUS D075-PRINCIPES.
- **Statut** : note de contrat, **non gelée**. Complète `AVENANT_v0_4_E1_E2_projet.md` (AV-1, points P-2 à P-4), sans le modifier. La condition de retrait de `selection_v04` est dans `preparation/ENG-06/CONTRAT_CORRECTION_SELECTION_v1_1.md` §7.
- **Statuts** : [V] lu dans le dépôt ; [D] déclaré ; [I] inconnu. Aucun test exécuté.
- **Règle commune** : un drapeau de transition est retiré quand son comportement devient **inconditionnel** (ou est remplacé par l'architecture cible), jamais parce qu'on renonce au comportement. Le retrait d'un drapeau de la liste fermée est un avenant : **Kris** le gèle ; ZEUS le consigne dans `DECISIONS.md`.

---

## 1. `controle_contexte` (ENG-01 AV-1 option B, développé par ENG-02)

| | |
|---|---|
| **Rôle** | Garde v0.4 sur le carnet servi par le nœud gelé « Préparer la rédaction (carnet) » : contrôles C1 à C3, `traces.v04.controle`, retrait du carnet entier en cas de violation. Rend V-1 (« contenu mémoriel hors du point de contrôle : 0 ») vérifiable **par tour** sans rompre V-0 (AV-1 R3 [V]) |
| **Nature** | Transition : il existe parce que le chemin du carnet passe par un nœud gelé que l'on ne peut pas remplacer sans rompre V-0 |
| **Condition de retrait (toutes)** | (1) Kris a retenu l'option B (P-3) et l'allumage par défaut (P-4). (2) Banc hors ligne : les 9 tests AV-1 §3.2 passent, et sur les fixtures **conformes** le taux de retrait est **0** (aucun faux positif, RR-1), sur les fixtures **non conformes** (C1, C2, C3) le taux de retrait est **100 %**. (3) CONT-5 en hypothèse H1 (SYNTH-CONT-05-05) passe sur v0.4.1, drapeau allumé. (4) Démonstration v0.4.1 en recette, drapeau allumé : sur tous les tours avec `memoire` active, `traces.v04.controle.conforme = true` ou retrait tracé avec motif, et **0** retrait non expliqué. (5) Le candidat suivant construit le carnet **directement** par la fonction de contrôle (point de contrôle unique de E6, sans nœud gelé « (carnet) » ni drapeau) et le test de topologie V-1 (i) y passe |
| **Retrait** | Dans le candidat qui satisfait (5) ; le drapeau sort de la liste fermée par avenant |
| **Qui constate** | QUALYS : (2), (3), (4) sur les preuves de tests et les traces ; DEVOS : (5), constaté par QUALYS ; Kris : (1) et gel du retrait ; ZEUS : consignation |
| **Retrait sans objet** | Si Kris retient l'option A (P-3) ou le repli P-6 (`memoire_e1 = false`), le drapeau n'est pas livré, ou reste éteint et est retiré avec le candidat v0.4.1 |

---

## 2. `aiguillage_seul` (présent dans le code v0.4, absent du contrat : AV-1 P-2)

| | |
|---|---|
| **Rôle** | Mode **banc** : sortie terminale après la sélection et l'aiguillage, sans appel de compétence, de rédaction ni d'écriture ; `traces.v04.aiguillage` notée. Refusé hors banc (`chaine[0] === 'banc'`, `drapeaux.js` `BANC_SEUL` [V]) ; sert le banc AIG à coût nul (contrat commun R4/AIG v2 §9 l. 332, §11.6 l. 435 [V]) |
| **Nature** | **Instrument de banc**, pas un drapeau de comportement joueur. Il ne peut pas être allumé en recette ; il n'a donc pas d'effet sur un joueur. Sa condition de retrait porte sur l'outillage du banc |
| **Condition de retrait (l'une ou l'autre)** | (a) **Remplacement** : l'aiguillage de NILS ENGINE est exposé comme une fonction pure appelable directement par le banc AIG ; sur le corpus AIG ouvert, les décisions obtenues par appel direct sont **identiques à 100 %** (intention, domaine, compétences, `contexte_requis`) à celles du mode `aiguillage_seul`, sur le même candidat. (b) **Fin d'usage** : le banc AIG est clos (qualification rendue ou abandon décidé par Kris) et aucun autre banc ne l'emploie (recherche dans `qualification/` et `engine/` : 0 usage hors tests du drapeau lui-même) |
| **Préalable** | Tant que P-2 n'est pas tranché, le code contredit la liste fermée du contrat : régulariser d'abord (P-2), puis appliquer la présente condition |
| **Qui constate** | QUALYS : (a) comparaison des décisions, ou (b) recherche d'usage ; Kris : clôture du banc AIG en (b) et gel du retrait ; ZEUS : consignation |

---

## 3. Drapeaux non couverts par cette note (principe 6 non satisfait à ce jour)

`propositions_memoire`, `qualification`, `index_memoire`, `conserver_texte_synthetique`, `conseil_decider`, `eos_ouvert` (`LISEZMOI_CONDUCTEUR_v0_4_0_cand.md` l. 55-62 [V]) n'ont aucune condition de retrait écrite. Trois sont acceptés sans effet (`index_memoire`, `conseil_decider`, `eos_ouvert`). À attribuer par ZEUS dans une mission existante ; non traité ici (hors mandat).
