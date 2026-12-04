# RAC-A1d : écart E-1 (nombre inventé servi) et points E-9 à E-12

v1, 04/12/2026, ATHÉNA, mandat ZEUS. **Statut : proposé.** Complète `RAC-A1`, `RAC-A1b`, `RAC-A1c`, `L1\L1_precisions_contrat.md` ; prévaut sur les seuls points nommés ici. Aucun code, aucune exécution, aucun contrat ni nœud gelé modifié, aucun code §8 neuf, aucun GO.
Marques : [V] lu ce jour au dépôt, non exécuté ; [D] déclaré par le relevé RAC-D ; [I] inconnu.

## 1. E-1 : cause

| N° | Cause | Source [V] |
|---|---|---|
| K1 | « Valider » ne bloque un nombre absent que s'il a 2 chiffres ou plus, ou une décimale ; un chiffre seul n'est qu'un signal `petit_chiffre` | `D1\extraction\25.js` l. 110-113 |
| K2 | Moteur OpenAI : les phrases à verbe de conseil (« compte », « vise », « reste »…) sans marque personnelle sont retirées avant le contrôle | `25.js` l. 9-12, 108 ; `26.js` l. 16-20, 106 |
| K3 | « Contrôle du conducteur » n'a aucune règle générale de nombre ; seule `m2.chiffres_citables` en contrôle, pour la carte, sur le texte déjà amputé (K2). Rien pour le Calendrier ni le Mérite | `26.js` l. 56-106 |
| K4 | La tolérance d'arrondi (dont le rapport 100) admet des nombres voisins d'une source ; un nombre écrit en lettres n'est pas contrôlé | `25.js` l. 105-108 |

Essais : D2-7 et M-01 en échec [D `PREUVES_TESTS_RAC.txt`, `ecarts.txt`]. C'est une limite des nœuds gelés, non un défaut de `raccord_v04.js` ; la preuve de `RAC-A1` §7 n'est pas obtenue.

## 2. E-1 : options

| Option | Effet | Limite | Avis |
|---|---|---|---|
| (a) Restitution par le code, mot pour mot, dans « v0.4 Validation et restitution » | ferme K1 à K4 sur les tours à gabarit seul | la rédaction reste appelée puis écartée (« Choisir la voie » est gelé) ; tours mixtes : filtre strict | **recommandée** |
| (b) Mérite hors première Alpha | supprime le seul cas Mérite | ne corrige ni le Calendrier ni la carte ; le Mérite reste dans la cible (D-407) | repli si (a) échoue |
| (c) Avenant à un nœud gelé | corrige K1, K2 à la source, pour tous les tours | touche des arbitrages antérieurs, les conseils chiffrés et la base de comparaison ; **revient à Kris** | écartée en v1 |

**Recommandation unique : (a).** Un seul conducteur reste responsable de la compréhension et de la continuité : lui seul choisit, compose et sert la réponse, tient sujet, historique et état ; le module rend un texte et un statut, sans dialoguer. Aucun appel de modèle ajouté.

## 3. Règle `restitution_gabarit`

Constante neuve de `raccord_v04.js`, `desactive` | `actif`, livrée `desactive`, sous `v04.v = 2` sans erreur de drapeau. Place : après le contrôle de recopie et la garde de `RAC-A1b` §5 (si l'un a replié, la règle ne fait rien), avant `merite_repli`.
Gabarit : `calendrier.*`, `merite.*`. Texte servable : statut `ok`, `vide` ou `partiel`, `texte_valide.texte` non vide, droit de `RAC-A1b` §5. Les résultats `memoire` sont ignorés.

| Tour | Réponse servie |
|---|---|
| T1. Gabarit seul, texte servable | les `texte_valide.texte`, à l'octet, dans l'ordre des appels, séparés par une ligne vide ; rédaction entièrement écartée. Gabarit sans texte servable : phrase fixe « Je n'ai pas accès au calendrier pour cet échange. » (Mérite : phrase de `RAC-A1b` §4) |
| T2. Gabarit avec autre compétence, ou message portant émotion (`L.emotion`) ou douleur (liste recopiée de « Valider ») | textes servables d'abord, à l'octet ; puis le **reste** : réponse rédigée dont on retire les seules recopies exactes de ces textes. Reste conservé seulement si chacun de ses nombres est autorisé ; sinon il est remplacé en entier par « Je n'ai pas réussi à te dire le reste proprement. » |
| T3. `data.analyse_carte` `ok` ou `partiel`, sans gabarit | réponse inchangée si chacun de ses nombres est autorisé ; sinon la phrase de repli de la recopie |
| Autres tours | inchangés |

- **Nombre autorisé** : égalité exacte après normalisation (virgule, signe, « .0 »), sans arrondi, sans exemption de petit chiffre ni de verbe de conseil. Ensemble : nombres du message du tour ; pour la carte, la liste construite par `m2.chiffres_citables` (`26.js` l. 72-76) ; pour une autre compétence hors gabarit, ceux de son `cc2.resultat`. Ni l'historique, ni l'état, ni les nombres des textes de gabarit.
- Sorties en T1 et T2 : `choix` = ceux des textes servis ; `passages_utilises`, `chiffres_utilises` vides en T1.
- `delta` : en T1, et à tout remplacement (T2, T3), filtré par `deltaDuCode` (existant) ; est gardé en plus le fait `derniere_analyse_carte` écrit par « Sortie ». Opérations de sujet inchangées.
- Journal : motif `raccord:restitution_gabarit` ou `raccord:nombre_non_autorise`, sans texte.
- Exception sur un tour T1 à T3 : repli (échec fermé).
- **`merite_soi` n'agit que si `restitution_gabarit` est `actif`** (contrôle dans le code).

**Portée non couverte, à publier** : tours sans compétence (dont formes Mérite hors liste) et autres capacités `data.*` ; nombres en lettres hors T1 ; nombre autorisé mais mal attribué en T2 et T3 ; invention sans nombre dans le reste ; appels sans `v04.v = 2` ; texte de modèle réel (N2). VR-CH au seuil 0 n'est donc pas prouvé pour toute la conversation.

## 4. Critères vérifiables (N0, rédaction scriptée)

| N° | Critère |
|---|---|
| G1 | les 4 échecs publiés passent, essais inchangés dans leur attendu « non servi » |
| G2 | T1, Mérite et Calendrier non direct : rédaction hostile (« 7e », « compte sur 998 points », « septième », épreuve inventée) : réponse égale à l'octet au texte validé ; ni `delta` ni `choix` ne portent la sentinelle |
| G3 | C-06 hostile en T1 : « il n'y a pas de compétitions prévues » jamais servi (E-2 fermé sur T1 seulement) |
| G4 | T1 `indisponible`, erreur, refus, `identite:incoherente`, mélange de fixture : phrase fixe, aucun nombre |
| G5 | X-01 : recopie exacte plus analyse aux nombres citables : texte validé une seule fois, analyse gardée ; « 7e », « compte sur 873 » ou 37 dans le reste : reste remplacé, texte validé intact |
| G6 | T3 : nombres citables gardés à l'identique ; 37 en phrase de conseil : repli |
| G7 | émotion ou douleur avec Calendrier : le conseil sans nombre (dont le renvoi vers un professionnel de santé) reste servi |
| G8 | constante éteinte : sorties identiques à RAC-D sur toutes les entrées du banc ; `merite_soi` actif seul : aucun appel Mérite |
| G9 | nœuds gelés identiques à l'octet ; nombre de rédactions inchangé ; exception injectée : repli |
| G10 | mutations QUALYS à faire échouer : exemption de petit chiffre rétablie ; phrases de conseil retirées avant contrôle ; nombres du gabarit admis dans le reste ; `delta` non filtré |

## 5. E-9 à E-12

| Écart | Décision proposée | Règle | Critères |
|---|---|---|---|
| E-9 | **corrigée** | F6 « M suivi de lieu ou mois » ancrée au début du message normalisé, précédée au plus de `et` puis `les`, `des` ou `mes` | « J'ai gagné deux tournois en mai » : aucun appel ; « Des tournois en juin ? », « Compétitions dans le 33 ? » : `rechercher`. Perte assumée : les formes non ancrées hors F1 à F5 |
| E-10 | **corrigée** | `au golf (de\|d) <1 à 4 mots>`, aucun de ces mots n'étant `et`, `mais`, `ou`, `mon`, `ma`, `mes`, `je`, `j`, `tu`, `comment` | « Et au golf de Valmorin et mon putting ? » : aucun appel ; « Et au golf d'Evian ? » : relance. Reste accepté : « golf du », « golf des » non admis ; autre contenu sans mot de la liste non filtré |
| E-11 | **corrigée, au minimum** | deux formes ajoutées, message entier : « où est-ce que j'en suis au Mérite », « quel est mon classement au Mérite » ; liste toujours fermée | les quatre formes : mêmes conduites (M-00, M-01) ; CE-01, M-04, M-05 : aucun appel. Reste accepté : toute autre formulation |
| E-12 | **acceptée**, sans code ni code neuf | note d'interprétation : au conducteur et en copie de recette, `merite.interroger` nomme la lecture « soi », sans écriture ; l'enveloppe de production, qui écrit, n'est jamais visée et le blocage SECURITY demeure | QUALYS reformule M-06 : paramètres exactement `{sujet:'soi',nature:'situation'}`, `trace.ecritures = 0` (N1), aucune autre demande n'appelle la capacité |

## 6. Mandat prêt : RAC-D5 (DEVOS, puis QUALYS, revue SECURITY)

- **Prérequis** : GO de ZEUS ; C-1 tranché ; base désignée par ZEUS (`engine\conducteur\V04_2R_RAC\`, non commitée) ; pas en parallèle de RAC-D4 sur `raccord_v04.js`.
- **Faire** : §3 et E-9 à E-11 dans `src\raccord_v04.js` ; appel dans `src\noeuds\n_validation.js` ; codes réassemblés, E15 **proposées**, manifeste ; tests, banc et relevé mis à jour ; notice.
- **Limites** : hors ligne, retours inventés, sans réseau ni modèle ; JSON de `V04_2R_RC` non ouvert (D-394) ; `V04_2R\`, `V04_2R_RC\`, version S1, nœuds gelés non modifiés ; aucun chargement.
- **Critères** : G1 à G10, §5 ; D2-1 à D2-14 rejoués, tout écart publié.
- **Arrêts** : nœud gelé à modifier ; appel de modèle ajouté ; un critère G non tenable hors nœud gelé (retour à ZEUS : options (b), (c)) ; refus d'outil.

## 7. Arbitrages (tous ouverts)

| N° | Question | Recommandation | Qui |
|---|---|---|---|
| C-1 | option (a) et portée non couverte du §3 ; `merite_soi` reste éteint jusqu'à G1-G10 acceptés | accorder | ZEUS ; **Kris** si la portée non couverte doit être fermée (option (c)) |
| C-2 | libellés des phrases fixes du §3 (avec B-3) | accorder | **Kris** |
| C-3 | T3 : un conseil chiffré non citable après une carte entraîne un repli | accepter pour l'Alpha ; mesurer en N2 | ZEUS, QUALYS |
| C-4 | T2 : une reformulation du texte validé par la rédaction fait perdre le reste | accepter ; mesurer en N2 avant toute activation en recette | ZEUS, QUALYS |
| C-5 | note d'interprétation E-12 (clôt la part conducteur d'A-1) | accorder | ZEUS ; avenant §8 seulement si les signataires l'exigent (Kris) |

Dépendances non établies [I] : forme de `texte_valide` et `sources` rendue par « Appels » ; enveloppes Calendrier et Mérite ; taux de recopie exacte par le modèle réel.
