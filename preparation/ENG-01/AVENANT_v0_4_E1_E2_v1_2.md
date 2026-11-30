# ENG-01 — Projet d'avenant AV-1 (E-1, E-2) — version 1.2

- **Historique** : v1.2, 30/11/2026, ATHÉNA (mission AV1-v1.2, mandat ZEUS, GO 3) : §2 aligné sur ENG-06 v1.1 (S-1 à S-4, R-5.1-a adoptée par D-080, `VERSION_DRAPEAUX@3`, `VERSION_SELECTION@2`), suite au constat O-4 de QUALYS ; reste identique à la v1.1. Constat O-1 noté en §2 comme mission suivante.
- **Version** : projet v1.2, 30/11/2026 (v1.1 du même jour, **non modifiée**). **Auteur** : ATHÉNA. **Statut** : proposition ; **Kris gèle** (K2-1). Tant qu'il n'a pas tranché, tout choix reste **ouvert**.
- **Base** : `preparation/ENG-01/AVENANT_v0_4_E1_E2_projet.md` (v1), **non modifiée**. La v1.2 ne remplace que les passages cités ci-dessous ; le reste de la v1 vaut tel quel.
- **Contrat visé** : `contrats/CONTRAT_CONDUCTEUR_CANDIDAT_v0_4_ET_CRITERES_v1.md` (gelé, non modifié).
- **Source des écarts** : rapport DEVOS `engine/conducteur/V04_1/RAPPORT_ENG-02.md`, branche `eng/02-v041`. **Non lu par ATHÉNA** (pas de shell, fichier absent de l'arbre de travail) : faits repris du mandat de ZEUS, statut **[D]**. ATHÉNA n'a exécuté aucun test. Pour la v1.2 : rapport QUALYS `qualification/QUAL-V041_rapport.md` (branche `eng/q-v041`) **non extrait**, constats O-1 et O-4 repris du mandat de ZEUS, statut **[D]**.
- **Règle appliquée** : le code fait foi là où il est conforme à l'intention de la v1 ; le texte du projet est rectifié en conséquence.

---

## 1. Rectifications du texte (R-1 à R-5)

| # | Passage v1 | Rectification v1.1 | Motif |
|---|---|---|---|
| R-1 (écart 1) | §3.1, `n_preparer_redaction.js`, cas non conforme : `memoire_tour = { ...mt, transmis:false, refs:{}, statut:'refus', motif:'controle_contexte' }` | `memoire_tour` = **forme complète d'un refus du nœud gelé** : `{ actif:true, statut:'refus', motif, transmis:false, refs:{}, duree_lecture_ms, n_lignes:0, n_engagements:0, n_exclus:0, section_caracteres:0, fiche_presente:false, compte_present:false, tnc_*:null }`. Exigence : **égalité** avec la sortie gelée en refus (test 6, §3.2) | La formule littérale conservait des compteurs non nuls, contraire à RR-2 (forme v0.3.2 du refus) [D] |
| R-2 (écart 2) | §1 E-2, ligne « Export gelé l. 702 » et §3.2 test 7 : `memoire.lire` « dans Appels (initial) » | `memoire.lire` est **défini dans le nœud « Préparer les appels »** et **exécuté par « Appels (initial) »**. Test 7 : l'appel `memoire.lire` n'est construit que dans « Préparer les appels » et n'est exécuté que par « Appels (initial) » ; le reste du test est inchangé | Localisation réelle dans l'export [D] ; l'erreur de la v1 est une erreur de lecture d'ATHÉNA |
| R-3 | §3.1, contrôles C1 à C3 | Ajout de **C0** : entrée de la garde malformée (champ manquant ou de type inattendu) → violation `C0`, **retrait du carnet** (repli sûr, principe 4) | Code défensif de DEVOS, conforme à l'intention [D] |
| R-4 | §3.1, `n_validation.js` : `$('Préparer la rédaction').first()` | `$('Préparer la rédaction').last()` : la trace retenue est celle de la **dernière** exécution du nœud dans le tour | Choix de DEVOS [D] ; effet au second passage : voir I-1 |
| R-5 | §2 R3, « Sinon, le carnet est retiré en entier » | Préciser : au retrait, la requête de rédaction **conserve le bloc d'instructions mémoire**, exactement comme lors d'un refus v0.3.2 ; seul le contenu du carnet est retiré | Fait constaté par DEVOS [D], conforme à « équivalent à une lecture refus » |

**Inconnu à lever en recette** :
- **I-1** : comportement de la garde et de `traces.v04.controle` au **second passage** (après complément), en particulier avec `.last()`. Ce point est à vérifier par QUALYS au rejeu ; d'ici là, il n'est pas couvert par les preuves hors ligne.

## 2. Liste fermée des drapeaux (R1 v1, ligne `drapeaux`) — rédaction v1.2

`v04.drapeaux`, liste fermée : `qualification, index_memoire, propositions_memoire, conseil_decider, eos_ouvert, conserver_texte_synthetique, aiguillage_seul, controle_contexte, selection_v04`. Version en vigueur de la liste : **`VERSION_DRAPEAUX@3`** (ENG-02 livré seul en `@2`, puis ENG-06 au numéro suivant, ENG-06 v1.1 §5 ; `preparation/ENG-06/CONFIRMATIONS_ENG-06.md` §1 point 1).
- `aiguillage_seul` et `conserver_texte_synthetique` : réservés au banc (`chaine[0] === 'banc'`).
- `controle_contexte` : garde E6 du carnet (R3 v1 rectifiée ci-dessus).
- `selection_v04` (ENG-06) : « corrections de sélection S-1 à S-4 (R-SEL-1 : le contexte complète le message sans le remplacer) et S-2 (R-5.1 : disponibilité, contrainte et habitude distinguées ; engagements non posés ; R-5.1-a : en cas d'autocorrection, le dernier jour énoncé l'emporte), réalisées par un nœud v0.4 qui prend le nom de « Comprendre et sélectionner », le nœud gelé étant renommé « (base) » avec un code identique ; éteint : V-0 inchangé ; condition de retrait : ENG-06 v1.1 §7 » (ligne reprise de `preparation/ENG-06/CONTRAT_CORRECTION_SELECTION_v1_1.md` §6, complétée de R-5.1-a, `preparation/ENG-06/CONFIRMATIONS_ENG-06.md` §3, adoptée par D-080). Ordre d'application : S-4, S-1, S-3, S-2 (ENG-06 v1.1 §5). Version du nœud en vigueur : **`VERSION_SELECTION@2`** (`nils.v04.selection@2`). Non réservé au banc.
- Drapeau inconnu ou non booléen : refus de l'appel, motif tracé (inchangé).
- **Conditions de retrait** : chaque drapeau de transition porte sa condition de retrait (D-075). Elles sont fixées dans `preparation/ENG-01/CONDITIONS_RETRAIT_DRAPEAUX.md` (mission parallèle d'ATHÉNA, non lu ici, à joindre à l'avenant gelé).
- **Mission suivante (constat O-1 de QUALYS, [D])** : « je ne joue plus le jeudi » et « sauf le dimanche » sont classés en contrainte par S-2 alors qu'il s'agit plutôt d'une fin d'habitude et d'une exception d'habitude ; à traiter dans une mission ultérieure, **sans modifier ENG-06 v1.1** ni cet avenant.

## 3. Effet sur l'empreinte et les critères (R4 et §3.3 v1)
- Candidat **v0.4.1** commun ENG-02 et ENG-06 : `25850226…`, **106/106**, équivalence drapeaux éteints prouvée sur 1 024 comparaisons [D DEVOS, non rejoué par ATHÉNA].
- CA-3 v1 (« 5 nœuds ajoutés ») : le décompte inclut désormais le nœud v0.4 de sélection d'ENG-06 ; les nœuds gelés restent identiques au code près, sous leur nom « (base) » le cas échéant. Vérification à la charge de QUALYS.
- `V04_28-11` et `daf83f8b…` restent intacts (inchangé).

## 4. Point pour Kris
**K2-1** du paquet (`preparation/K2/PAQUET_K2.md`) couvre seul ce document : E-1 par `v04` ; E-2 par `controle_contexte` (option B) ; `aiguillage_seul` et `selection_v04` dans la liste fermée ; `controle_contexte` et `selection_v04` allumés dans l'Alpha après rejeu QUALYS conforme ; QUALYS au lieu de JEV ; conditions de retrait par drapeau ; repli sans `memoire` si E-2 échoue. Il reprend P-1 à P-6 (v1) et K-1, K-2 (ENG-06). Recommandation : **oui**. Statut : **ouvert**.
