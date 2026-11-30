# F5-ETUDE — Complément v1.1 : lecture ciblée de G: (mission GJ-0.1)

- **Mission** : GJ-0.1 (F-5, D-100). Mandant : ZEUS, GO 3. Auteur : ATHÉNA. **30/11/2026, version 1.1.** Statut : **proposé**. Complète `preparation/F5/ETUDE_GRAND_JEU_v1.md` (v1), qui n'est pas modifiée. Aucun choix n'est arbitré ici.
- **Notation** : [V] vérifié par ATHÉNA dans le fichier cité ; [D] déclaré par la source ; [H] hypothèse d'ATHÉNA ; [I] inconnu.
- **Abréviations des sources lues** (toutes sous G:, lecture seule) :
  - RGI = `NILS SHARED\02_GOLF_INTELLIGENCE\ROADMAP_GOLF_INTELLIGENCE_v2.md` (l. 40-57 seulement, §4 et §5) ;
  - EGI = `NILS SHARED\02_GOLF_INTELLIGENCE\ETAT_GOLF_INTELLIGENCE.md` (l. 1-5 et 7-54 ; **l. 6 non lue**) ;
  - LSK = `NILS SHARED\05_SKILLS\LIVRAISON_SKILLS_enveloppe_EOS_fiches_recette_2026-11-26.md` ;
  - DQE = `NILS SHARED\02_GOLF_INTELLIGENCE\DEMANDES_QUALIFICATION_EOS_v2.md` ;
  - F03 = `NILS LEGACY\03_REVERSE_ENGINEERING\LEGACY_FICHE_03_CONSEIL_DE_JEU_v0.23.6.md`.

## A3 (SEC-NE-07 §3), exécuté avant toute lecture de G:

```
A3 — GJ-0.1 (F-5, étude grand jeu) — 30/11/2026 (heure non disponible chez ATHÉNA)
Etape 0 (ZEUS) : Skills inconnus : non transmis à ATHÉNA (à compléter par ZEUS)
E1 : 6/6   E2 : 1/1   E3 : 0 (casse : sensible)   Classes [..] : 6/6
P-S : >=1 ; tronque : oui      P-L : >=1 ; tronque : non
C (S) : 10 motifs, 0 chemin      C (L) : 10 motifs, 0 chemin
Anomalies : aucune
Chemins trouves (noms seulement, non ouverts) : aucun
Verdict : CONFORME (0)
```

---

## 0. Conclusion d'abord

1. **La recommandation S3 est confirmée et renforcée.** RGI l. 53 établit que les secteurs du grand jeu « reposent sur les fiches seules » : le graphe ne couvre que `petit_jeu` et `putting`. Servir des fiches par codes, c'est donc reprendre la voie que la production emploie **déjà** pour ces secteurs, sans le moteur.
2. **Le format des codes existe déjà et correspond à celui du conducteur.** Les fiches conseil portent des codes de la forme `<SECTEUR>-<nn>` (« PJ-22 », « FER-16 ») et des leviers codés (« L07 », « L10 ») [D DQE l. 4]. Les codes PUT-xx et PJ-xx du conducteur (v1, K7) sont très probablement de la même famille [H]. Le grand jeu s'ajoute en **préfixes de secteur** (au moins `FER` ; le préfixe du secteur « départ » est [I]).
3. **Correction de la v1 : les codes ST/TM ne sont pas des fiches conseil.** Ce sont des **fiches de référence** (exemple : ST04 « un club de plus », ST62 « tableau de distances aux wedges »), citées par les fiches conseil via `fiches_ref` [D DQE l. 4, 6]. L'enveloppe livrée ne rend que du **texte** (`titre`, `texte`) [V LSK l. 8, 18]. Elle ne peut donc pas porter une fiche conseil structurée (hypothèses, question, réponses, leviers). **S3 demande donc de faire évoluer le schéma de réponse, pas seulement le format de code.**
4. **Le « Décider » du Conseil est du code, pas un appel LLM.** C'est un nœud de 30 060 caractères [V F03 l. 83]. Les appels LLM du moteur sont Comprendre, Vérifier, Rédiger et Relire (Anthropic), plus un embedding (OpenAI) [V F03 l. 82-98]. S2 reste écartée : Décider ne fonctionne qu'après une compréhension par LLM, qui serait une deuxième compréhension. En revanche, **la spécification à reprendre est plus nette** (§3).
5. **Les lignes LEG-0021 et LEG-0031 n'ont pas été lues.** Aucun registre LEGACY ne se trouve sous `03_REVERSE_ENGINEERING` [V Glob, 8 fichiers, aucun registre]. Un fichier nommé « registre patrimoine fonctionnel » existe ailleurs dans NILS LEGACY. Il n'est **pas ouvert**, car il est hors du périmètre autorisé. La décision appartient à ZEUS (§5).

---

## 1. Ce que les lectures confirment ou changent dans l'inventaire (v1 §1)

| v1 | Constat GJ-0.1 | Effet |
|---|---|---|
| K1 `conseil_fiches` 166/193 | **Confirmé** : « conseil_fiches 166 (statut valide), référentiel 193 » [D RGI l. 52]. Forme des codes : `PJ-22`, `FER-16` ; une `classification` peut renvoyer à une autre fiche (« au-delà : FER-16 ») ; leviers codés `Lnn` ; branches vidéo [D DQE l. 4] | Format de code connu (§2). Comptage par secteur toujours [I] → GJ-0.2 |
| K2 couverture grand jeu | « Les autres secteurs (départ, fers, stratégie, mental…) reposent sur les fiches seules » [D RGI l. 53] | Existence de fiches `FER-*` attestée ; nombre [I] |
| K3 graphe | **Confirmé et détaillé** : 224 nœuds, dont 83 exercices, 39 causes, 41 symptômes, 34 questions, 17 leviers et 10 familles ; secteurs `petit_jeu` et `putting` **uniquement** [D RGI l. 53]. Liens `departage` : 131 [D RGI l. 54] | Le schéma symptôme, cause, question, levier et exercice est celui que la fiche GJ doit préfigurer (convergence S1) |
| K4 exercices | 521 exercices, 497 servables ; `kg_exercice` 83 [D RGI l. 55]. Ventilation par secteur toujours [I]. En production, 49 exercices du graphe sur 3 314 tours du journal [D EGI l. 27] | Inchangé ; exercices GJ toujours sans source structurée |
| K5 15 fiches ST/TM | **Changé** : il s'agit de fiches de **référence** (domaine, titre, texte), corpus figé en recette [V LSK l. 8, 18, 34]. La roadmap les dit « non localisés en base publique » [D RGI l. 57]. Les 15 codes du manifeste ne figurent pas parmi ceux que cite DQE ; leur sujet reste [I] | K5 n'est pas une source de diagnostic. C'est le modèle de **livraison** (manifeste, SHA-256, liste fermée) |
| K6 vidéos | 4 478 métadonnées, 15 910 chunks [D RGI l. 52] | Inchangé (écarté du premier lot) |
| D5 banc du Conseil | `proto_conseil_cas` : 216 cas [D RGI l. 56] | X-6 maintenu (messages réels possibles [H]) |
| P2 architecture E4 | H-A, « la compréhension, la classification et la décision en amont brident le raisonnement », est **non démontrée** [D RGI l. 41, 44]. Lorsque la décision amont s'engage, on observe plus souvent un diagnostic non démontré : 45 à 57 % contre 11 à 22 %. C'est une association, pas une causalité [D EGI l. 26] | Raison de plus pour ne pas importer la décision amont telle quelle (§3.3) |
| Qualité golfique | « Aucune conclusion de déploiement sans validation humaine » [D EGI l. 14]. Validation humaine « non réalisée » [D EGI l. 38]. K2 reste la référence du laboratoire GI [D EGI l. 21, 36] | Le manque v1 §4.1 « validation » est confirmé et reste **bloquant pour la recette** de fiches GJ |
| Règle de CORE | « Les fiches de référence du conseil sont exclues des “proches” » [D EGI l. 50] | Invariant à reprendre dans le contrat (§2.4) |

**Verdicts de la v1 §2 : changements.**
- K5 : « réutilisable tel quel pour leur sujet » devient **« modèle de livraison réutilisable ; contenu hors diagnostic »**.
- M2 (fiches par codes) : « format du code à étendre » devient **« format du code, schéma de réponse et fonction de lecture à étendre »**.
- M5 / S2 : verdict inchangé (**à écarter comme voie d'intégration**). Le motif est précisé : Décider est déterministe, mais il dépend de Comprendre (LLM), du `Référentiel` et du `Journal` propre `proto_conseil_journal` [V F03 l. 80, 83, 93]. Le webhook du moteur est « sans authentification déclarée » [D F03 l. 10, 26].
- D1 (logique de décision) : **« à adapter comme spécification »**, confirmé et détaillé au §3.
- Le manque « inventaire des appels LLM du moteur » (v1 §4.1, O-5) est **partiellement levé** : 4 appels Anthropic (Comprendre en Haiku, max_tokens 300 ; Vérifier, Rédiger et Relire en Sonnet) et 1 embedding OpenAI [D F03 l. 13 ; V l. 82-98]. Le propriétaire reste [I].

---

## 2. Contrat de l'enveloppe des fiches grand jeu (proposé, à arbitrer)

Base : le contrat livré par SKILLS [V LSK]. **Aucun nouveau code de compétence** : la capacité reste `eos.rechercher` en mode fiches (registre §8 inchangé). Les points qui modifient le contrat livré exigent un **avenant SKILLS**, que Kris arbitre.

### 2.1 Format de code
- Contrat actuel : `^(ST|TM)[0-9]{2,3}$`, de 1 à 15 codes [V LSK l. 12].
- **Proposition** : une seconde famille, les codes de fiche conseil, `^(FER|<DEP>|PJ|PUT)-[0-9]{2,3}$` [H sur la largeur numérique]. `<DEP>` est le préfixe réel du secteur « départ », relevé par GJ-0.2. La liste des préfixes est **fermée** et versionnée dans le manifeste, pas dans la regex seule.
- **Ouvert (Kris, SKILLS)** :
  - a) une enveloppe unique à deux familles de codes, ou une enveloppe distincte pour les fiches conseil ;
  - b) plafond de codes par appel : 15 inchangé, ou 5 pour les fiches conseil [H : un tour n'a besoin que de 1 à 3 fiches].

### 2.2 Schéma de réponse
- Contrat actuel : `code`, `fiche_id`, `domaine`, `titre`, `texte`, `sha256`, `nb_caracteres`, `integrite` [V LSK l. 18].
- **Proposition** : pour la famille conseil, une réponse **structurée** qui reprend un sous-ensemble des colonnes de `conseil_fiches` (v1 K1) : `code`, `secteur`, `classification`, `hypotheses`, `question`, `reponses`, `leviers` (codes `Lnn`), `levier_decrit`, `a_ne_pas_conclure`, `preuve_requise`, `fiches_ref`, `version`, `sha256`.
- **Exclus du premier lot** : `dit`, `branches_video`, `tags_video`, `suivi`, `ordre`, `liens_autorises`. Motifs : droits [H] (v1 §4.3 q. 4), état propre du conseil, rédaction préformée.
- Empreinte : SHA-256 d'une **sérialisation canonique** des champs servis (ordre des clés fixé, UTF-8). Elle est recalculée dans l'enveloppe, comme aujourd'hui [V LSK l. 22].
- **Ouvert** : une nouvelle fonction de lecture en recette (par ex. `recette_conseil_fiches_lire`, nom [H]), ou l'extension de `recette_fiches_lire`. Cette décision relève de SKILLS et du responsable EOS ; ATHÉNA n'invente pas la fonction.

### 2.3 Manifeste (v1.2 proposé)
Il reprend les invariants du manifeste v1.1 :
- liste fermée ;
- `fiche_id` et SHA-256 par code ;
- un code de bon format hors manifeste est **ignoré et signalé** (`code_hors_manifeste:<code>`) ;
- un écart d'empreinte donne `statut: erreur` **sans aucune fiche** [V LSK l. 12, 22].

Il ajoute :
- `famille` : `reference` | `conseil` ;
- `secteur` ;
- `validation` : `{ par, date, portee }`. Une fiche sans validation humaine n'entre pas au manifeste de recette (EGI l. 14, 38) ;
- `source` : `conseil_fiches@production`, version et date d'extraction.

### 2.4 Invariants conservés ou ajoutés
- **Conservés** [V LSK l. 13, 19] :
  - `restitution_autorisee: false` ;
  - `liberte: reformulable_sens_garde` ;
  - refus avant requête : question libre, code hors format, dépassement du plafond, capacité inconnue ;
  - conclusions interdites : citer une fiche absente ; présenter une fiche comme exercice servable ; restituer le texte tel quel ; poser une cause ou un diagnostic à partir d'une fiche seule ;
  - trace `appels_llm: 0`, `ecritures: 0`, `lecture_seule: true`.
- **Ajoutés** :
  - la `question` et les `reponses` d'une fiche alimentent R-8 **sans réécriture du format des réponses** [H : compatibilité à vérifier en GJ-0.3] ;
  - un levier n'est restitué qu'après la discrimination ou avec une preuve explicite (`preuve_requise`) ;
  - les fiches de référence sont exclues des « proches » [D EGI l. 50].

### 2.5 Cas d'erreur à couvrir au banc (en plus des 8 preuves de LSK l. 25-32)
1. Un code conseil valide hors manifeste donne `partiel` et le `manque` est signalé.
2. Un préfixe de secteur hors liste donne `refus`.
3. Le mélange `ST` et `FER` dans un même appel est **ouvert** : accepté ou refusé, selon le choix 2.1 a.
4. Une fiche dont la `version` diffère du manifeste donne `erreur`.
5. Une fiche sans `question` ni `reponses` donne `partiel`, signalé (non utilisable par R-8).

---

## 3. Ce que fait le Conseil de jeu en « Décider », d'après les documents (sans l'export)

### 3.1 Place dans la chaîne [V F03 l. 79-108]
Les nœuds s'enchaînent ainsi :
1. Entrée, puis Demande, puis `Référentiel`. Ce dernier est une requête Postgres qui agrège `code`, `secteur`, `dit`… des fiches.
2. Préparer la compréhension, puis Compréhension (mouvements), puis **Comprendre** (LLM).
3. Préparer la vérification, puis `Vérifier ?`, puis Vérifier (LLM), puis **Décider** (code).
4. `Rédiger ou répondre direct ?` : soit Sortie question, puis Journal ; soit Vecteur de recherche (embedding), Préparer le graphe, Contenus, Préparer la rédaction, Injecter le graphe, Écoles, Reprise, Réponse reliée, Mouvement, Rédiger, Préparer la relecture, Coupes, `Relire ?`, Sortie conseil, puis Journal.

**Écart interne à F03** : la fiche dit « Vérification Sonnet (nœud « Vérifier ») après rédaction » [D F03 l. 29]. Sa propre table place pourtant Vérifier **avant** Décider [V F03 l. 94-96]. À signaler au responsable LEGACY ; la v1.1 retient la table.

### 3.2 Règles déclarées
- Règle 1 : « la réponse ne change jamais de sujet » [D F03 l. 16].
- Règle 3 : « conseiller quand on est sûr, sinon interroger au plus deux fois » [D F03 l. 16].
- `FIL_CONTINU` : la compréhension qualifie l'**apport** du message (information, rien de nouveau, question, accord) [D F03 l. 16, 42].
- Interrupteurs actifs dans Décider [V F03 l. 42-51] : `SUJET_ARBITRE`, `DEUX_TEMPS`, `SUITE_DECIDEE`, `SUITE_SELON_BASE`, `EXERCICE_ASSOCIE`, `REPONSE_RELIEE`, `REPRISE_REDIGEE`, `NORME_CONSEIL`. `MOUVEMENTS_POUR_TOUS` est à `false` : les mouvements ne sont actifs que pour un compte de test [D F03 l. 19].
- Sortie : un **dossier**, que la requête `Contenus` lit [V F03 l. 86], ou une question de précision (Sortie question) [D F03 l. 10].
- Signification exacte de `SUJET_ARBITRE`, `DEUX_TEMPS` et `SUITE_SELON_BASE` : **[I]**. Seul l'export la donne, et il n'a pas été lu. Le sens de `SUITE_DECIDEE` est partiellement déclaré : « l'exercice existe dès qu'une vidéo de la branche est remontée » [D F03 l. 54].

### 3.3 Ce que NILS ENGINE en reprend (spécification, pas de branchement)
| Règle du Conseil | Reprise proposée dans le contrat GJ-0.3 | Déjà couvert ? |
|---|---|---|
| Pas de changement de sujet | sujet de la fiche fixé pour le parcours | continuité SPEC (v1) [H : à vérifier] |
| Conseiller si sûr, sinon au plus deux questions | plafond de deux questions discriminantes par trajectoire avant le levier | à aligner avec l'entonnoir v0.4.3 (D-089). **Ouvert** : un plafond de 2 est-il retenu ? |
| `FIL_CONTINU` (apport du message) | qualification de la réponse du joueur par R-8 (apparie / n'apparie pas / rien de nouveau) | partiellement (R-8) |
| `EXERCICE_ASSOCIE`, `SUITE_DECIDEE` | **non repris** au premier lot (exercices GJ sans source ; lien vidéo écarté) | — |
| Décision amont engagée | **non reprise** : F0-2 associe l'engagement amont au diagnostic non démontré [D EGI l. 26] ; la fiche sert de données, le conducteur garde la politique | conforme à « une seule voix » |

---

## 4. Premier lot GJ-0 précisé

| # | Action | Qui | Préalable | Statut |
|---|---|---|---|---|
| GJ-0.1 | Lecture ciblée de G: (ce document) | ATHÉNA | A3 CONFORME | **fait**, sauf LEG-0021 et LEG-0031 |
| GJ-0.1b | Lecture des seules lignes LEG-0021 et LEG-0031 du registre de patrimoine fonctionnel (hors `03_REVERSE_ENGINEERING`) | ATHÉNA, nouveau mandat ; A3 de reprise si nouvelle session | Décision de ZEUS | proposé |
| GJ-0.2 | Relevé de production en lecture seule sur `conseil_fiches`, **agrégats et codes seulement**. Contenu : par préfixe de code et par `secteur` × `statut`, nombre de fiches ; présence non nulle de `question`, `reponses`, `hypotheses`, `leviers`, `a_ne_pas_conclure`, `preuve_requise` ; nombre de `fiches_ref` ; liste des codes `FER-*` et du préfixe « départ » ; liste distincte des codes de levier. **Aucun texte** | Kris (exécution) ; requête préparée par DEVOS ou ATHÉNA, relue par SECURITY | Autorisation de Kris (v1 §4.3 q. 2) | ouvert |
| GJ-0.2b | Vérifier que les codes `PUT-xx` et `PJ-xx` du catalogue du conducteur sont bien des codes de `conseil_fiches` (comparaison de listes de codes, sans contenu) | DEVOS ou QUALYS sur le dépôt, puis Kris sur la liste GJ-0.2 | GJ-0.2 | proposé |
| GJ-0.3 | `CONTRAT_FICHES_GRAND_JEU_v1` : §2 ci-dessus, plus la table trajectoire → codes, la reprise dans R-8, les règles du §3.3, la condition de retrait de C1-c et le banc (slice, hook, push, pull, fer gratté ou topé, bois) | ATHÉNA | GJ-0.2, arbitrages §2.1 et §2.2 | proposé |
| GJ-0.4 | Sous-ensemble pilote de 10 à 15 fiches `FER-*` ou « départ », couvrant les trajectoires du banc QR, **validé par un humain** | GI ; Kris (validateur) | GJ-0.2 | ouvert (v1 §4.3 q. 3) |
| GJ-0.5 | Demandes au responsable des contenus EOS pour le grand jeu, au format DQE : questions sans création de fiche. Exemples : la frontière FER / départ, les fiches sans `question` | GI | GJ-0.2 | proposé |

GJ-1 (avenant SKILLS, manifeste v1.2, fonction de lecture en recette, avenant AV-1 au conducteur, qualification QUALYS) est inchangé par rapport à la v1. Il dépend des arbitrages §2.1 et §2.2.

## 5. Points ouverts pour Kris et ZEUS (en plus de la v1 §4.3)
1. **Enveloppe** : unique à deux familles ou distincte ; plafond de codes ; nouvelle fonction de lecture ou extension (§2.1, §2.2). **Ouvert, Kris et SKILLS.**
2. **Plafond de deux questions discriminantes**, repris du Conseil (§3.3). **Ouvert, Kris.**
3. **Registre LEGACY** : autoriser GJ-0.1b sur les deux lignes seulement. **Ouvert, ZEUS.**
