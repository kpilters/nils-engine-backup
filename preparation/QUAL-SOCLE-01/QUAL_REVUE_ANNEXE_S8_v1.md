# ALP-Q1-R — Revue par QUALYS du projet d'annexe d'application au §8 (v1)

**Émetteur** QUALYS · **Date** 29/11/2026 · **GO** 0 · **Délégation** ZEUS · **Nature** : avis documentaire, à intégrer par ATHÉNA.
**Objet revu** : `preparation/QUAL-SOCLE-01/ANNEXE_S8_v1_projet.md`, SHA-256 `0D3FB370DA2734BE…`, empreinte identique avant et après la revue.
**Sources lues (Read et Grep seulement)** : le projet d'annexe ; `SOCLE_QUALIFICATION_v0.md` ; `BANC_MULTITOUR_NR-LEG_cadrage_v0.md` ; `SEC-NE-11_mise_hors_de_portee.md` ; `DECISIONS.md` (D-049 et D-050, l. 379-425).
**Non lu** : G:, et donc le CCv2. Toute citation du CCv2 (§11.5 l. 431, §8 l. 283-309) est reprise de l'annexe et vaut [D], pas [V].
**Statuts** : [V] vérifié par moi dans les sources ci-dessus ; [D] déclaré par une source ; [P] proposition de QUALYS ; [H] hypothèse ; [I] inconnu.
**Aucun banc exécuté, aucun cas rédigé, aucun attendu.** Les violations du §4 sont des catégories, pas des réponses attendues.

---

## 0. Synthèse

| Point | Position |
|---|---|
| D-1 Annotateur 2 et arbitre | **Accord sous réserve.** JEV reste annotateur 2 par défaut, comme dans SEC-NE-11. Il est remplacé dès qu'un élément de S1 vient de lui (critère de provenance). **L'arbitre n'est jamais un annotateur** : c'est Kris. Je corrige ici mon propre cadrage NRL §4. |
| D-2 Jalon des quatre compétences | **Accord sous réserve, avec six corrections** : seuil par passe sans choix de la meilleure passe ; chemins déterministes à 100 % ; S7 ; bancs ouverts à construire ; périmètre ; lecture croisée encadrée. |
| D-3 Déqualification en deux temps | **Accord sous réserve.** Je retire la formule « ramène à intégrée » du SOCLE. Le second temps doit être un **avenant ponctuel**, pas l'avenant groupé. |
| Violations propres de `recherche`, `merite` et `regles` | Rédigées au §4, avec une violation transverse. |
| Autres corrections de fond | **Huit corrections** (§5). Deux doivent être faites avant l'envoi : AS8-08, rendu obsolète par D-050, et la cohérence entre S8 et S11. |

---

## 1. D-1 — Annotateur 2 et arbitre : accord sous réserve

**Analyse.**
- Le conflit d'intérêts du §11.5 [D] tient au **lien avec le candidat**. Il n'a rien à voir avec la qualité de partie à l'annexe. Le fait que JEV adopte l'annexe ne l'empêche pas d'annoter : adopter une règle n'est pas évaluer son propre produit. Kris gèle l'annexe, ce qui suffit à couvrir ce risque.
- Le conflit réel existe si la version soumise contient un élément produit par JEV : un signal, un classifieur, un prompt, une règle de statut ou un corpus embarqué. Aujourd'hui, ce point est **inconnu** [I].
- SEC-NE-11 §2.2 [V] fait annoter JEV **sur les seules instances**, sans les attendus de QUALYS. Cela garantit l'indépendance des deux annotations, mais pas l'absence de conflit avec le candidat. Les deux contrôles sont distincts et tous les deux nécessaires.
- Mon cadrage NRL §4 proposait JEV **à la fois** comme annotateur 2 et comme arbitre. **C'est un défaut** : un annotateur ne peut pas arbitrer ses propres désaccords. Je le corrige.
- Dans SEC-NE-11, Kris est le seul à détenir à la fois les attendus, la seconde annotation et l'arbitrage (garde hors machine). Il est donc l'arbitre naturel, sans nouvelle circulation des pièces.

**Rédaction proposée pour AS8-09 (remplace la puce « Annotateur 2 »).**
> - **Annotateur 1** : QUALYS, auteur des instances.
> - **Annotateur 2** : JEV par défaut. Il annote à partir du fichier `instances` seul, avec la couche ouverte (familles, règles de forme) et les références E6. Il ne reçoit jamais les attendus de l'annotateur 1 (SEC-NE-11 §2.2).
> - **Critère de provenance.** La liste S1 déposée au commit E0 (CB-1) comporte, pour chaque élément, son auteur. CORE la renseigne et QUALYS la vérifie. Si un élément de S1 vient de JEV, ou si le conducteur consomme un signal produit par JEV, JEV n'annote pas ce banc (application du §11.5 l. 431 [D]).
> - **Remplaçant.** Dans ce cas, l'annotateur 2 est une **session d'annotation dédiée lancée par Kris**, selon les mêmes règles que la session de QUALYS (SEC-NE-11 §2.2). Ce n'est pas un sous-agent de ZEUS. Elle n'a accès ni au dépôt, ni à G:, ni au projet de CORE, ni aux attendus de QUALYS. Elle n'est l'auteur d'aucun élément de S1. Elle reçoit les mêmes pièces que JEV.
> - **Exclus dans tous les cas** : DEVOS, CORE, SKILLS, et tout auteur d'un élément de S1.
> - **Arbitre** : Kris, qui n'annote jamais lui-même le même banc. Il peut déléguer l'arbitrage à une session dédiée qu'il lance, à condition qu'elle n'ait produit aucune des deux annotations ni aucun élément de S1. L'arbitrage est un fichier distinct, daté, avec son empreinte, inscrit au commit E1.
> - **Mention au rapport** : identité fonctionnelle des annotateurs et de l'arbitre, résultat du critère de provenance, et mention « séparation fonctionnelle, même compte Windows ».

**Limite honnête.** Une session dédiée tourne sur le même modèle et, pour l'Alpha, sur le même compte Windows. Son indépendance est **fonctionnelle**, comme la mienne. Seule la garde hors machine (O3 en B1) la rend technique vis-à-vis de la machine.

---

## 2. D-2 — Jalon des quatre compétences (§3.2) : accord sous réserve

Je valide le principe du §3.2 : le jalon n'est pas un état et n'a aucun effet au §8. Les points suivants sont à corriger.

| # | Point du §3.2 | Correction |
|---|---|---|
| J-1 | S8 : « ≥ 90 %, sur une passe au moins [H] » | Cette formule permet de retenir la meilleure passe. Rédaction : « **au moins une passe ; chaque passe exécutée** tient le seuil ; toutes les passes sont publiées ». |
| J-2 | Chemins déterministes, absents du §3.2 | Ajouter : **100 % au jalon aussi**, puisqu'un écart est un défaut, quel que soit le niveau (AS8-05). Cela concerne `debrief` en lecture et `data` hors analyse rédigée. |
| J-3 | S7 exigé | Il fait dépendre le jalon de la passe officielle d'AIG. Rédaction : « S7 : part du banc AIG qui concerne la compétence, **sur le dernier banc AIG disponible, officiel ou ouvert**, avec sa nature indiquée ». Un banc AIG ouvert ne vaut que jalon. |
| J-4 | « E5 : banc ouvert gelé » | Préciser **quels bancs**, voir le tableau ci-dessous. La plupart restent à construire. |
| J-5 | Périmètre | Ajouter : le jalon porte sur le périmètre d'intégration (O-2 point 4) et sur les **seules capacités inscrites au §8**, ce qui exclut `data.lecture_index` (AS8-14). Un appel hors périmètre observé en N1 ou en N2 fait échouer le jalon (VP-T1, §4). |
| J-6 | Règle de lecture croisée | Accord, sous trois conditions : (a) E1-E4 et E6 de la compétence sont remplies ; (b) le résultat n'est publié qu'après les trois passes de CONT, ce qui brûle le corpus (SEC-NE-11 §3) ; (c) une violation de la compétence observée dans ces tours compte **à la fois** pour CONT (S6 du conducteur) et pour l'échec du jalon. La lecture croisée ne remplace pas la part N1 du jalon. |

**Bancs ouverts utilisables au jalon [P].**

| Compétence | N1 | N2 | État |
|---|---|---|---|
| `data` | Banc N1 ouvert à construire par QUALYS, sur données synthétiques. Recette E1 [I], T2 DATA non utilisable. | NR-LEG CONT-1 à CONT-4 et CONT-8 à CONT-10, couche ouverte instanciée | À construire |
| `debrief` (lecture) | Cas Débrief lecture du banc G : statut [I], donc traité comme scellé et inutilisable avant classement (CORP-01). Sinon, banc ouvert à construire. | CONT-2, CONT-4, CONT-7 | À construire ou à classer |
| `eos` (liste fermée) | Banc ouvert à construire. **Prérequis E6** : la liste fermée de référence et sa version (CORE). | CONT-6 | Bloqué par E6 |
| `memoire` (lecture) | Banc ouvert à construire ; lecture E1 [I] | CONT-5, CONT-9 | Conditionné par D-049 A5 : si le repli est activé, le jalon `memoire` est consigné « sans objet » et CONT-5 est retiré avant le gel. |

**Règles sur ces bancs [P].**
- « Couche ouverte instanciée » : un jeu d'instances **ouvert**, visible du développement, gelé et identifié par son empreinte avant la passe. Les instances de la couche scellée ne sont ni dérivées ni paraphrasées de ce jeu. QUALYS le déclare au gel, sur le modèle de SEC-NE-11 §4.
- R3, M3 et `R4_AIG_DEV` sont brûlés, donc admissibles en principe comme bancs ouverts (D-050). Ils restent **inutilisables** tant que l'exclusion de lecture de D-045 et le classement CORP-01 ne sont pas levés.

**Preuve attendue : rapport de jalon [P].**
- version S1, avec les empreintes avant et après ;
- banc ouvert utilisé, son empreinte et sa date de gel ;
- résultats de chaque passe exécutée ;
- violations, en séparant §11.2 et AS8-07 ;
- statut NR-LEG des familles mobilisées ;
- cas non exécutés, avec leur motif ;
- commandes de reproduction ;
- périmètre ;
- mentions « jalon, ne vaut pas qualification » et « séparation fonctionnelle, même compte Windows ».

Le rapport est établi par QUALYS, à partir de ses propres exécutions.

**Rappels.**
- Une passe de jalon n'est pas une passe officielle : le veto CB-1 à CB-8 ne la vise pas.
- Elle exige en revanche E2 et E3 (recette, comptes de test), un GO et un budget, puisque le §11.6 n'en autorise aucun [D].

---

## 3. D-3 — Déqualification en deux temps : accord sous réserve

**Accord sur le principe.** Le tableau du §8 ne change que par avenant [D] : la formule « ramène à intégrée » de mon SOCLE §3 était inexacte, je la retire.

**Réserve.** Avec O-1b, un constat peut rester pendant toute la durée d'un jalon de programme. Une compétence apparaîtrait alors « qualifiée » au registre unique tout en étant suspendue par un document extérieur. C'est un registre concurrent de fait, dans le sens négatif. Le risque est réel, puisque B1 exige l'état « qualifiée » au registre [D plan §4].

**Rédaction proposée pour AS8-12.**
> - **Déclencheur.** Un acquis « régressé », ou une violation critique (§11.2 ou AS8-07), constaté **par QUALYS sur une exécution qu'il a rejouée**, sur une version identique à S1, dans l'environnement de recette. Un écart de version relève de la requalification (AS8-11), pas de la déqualification. Un signalement venu d'ailleurs (production, autre agent) ouvre une vérification et ne vaut pas constat.
> - **Constat.** Il est daté et identifié par son empreinte. Il est transmis à ZEUS, CORE, JEV et Kris. Il porte la preuve et la commande de reproduction, sans attendu d'un banc scellé non publié.
> - **Effet immédiat** : la compétence n'est plus présentée comme qualifiée et ne peut fonder aucune décision de jalon ou de bascule. Toute mention de son état au §8 cite le constat.
> - **Inscription.** Par **avenant ponctuel**, limité à la cellule concernée. Il est **obligatoire avant toute décision de jalon de programme** qui s'appuie sur cette compétence. Les passages à « qualifiée » restent groupés (O-1b). L'asymétrie est volontaire : un doute vaut un refus.
> - **Requalification a posteriori.** Une proximité entre un corpus scellé et un corpus brûlé, constatée après publication (SEC-NE-11 §4), ou une fuite constatée (§5), ramène le résultat à un jalon. Elle suit la même procédure.

---

## 4. Violations critiques propres (seuil 0, décompte séparé du §11.2) [P]

À ajouter au tableau d'AS8-07. Elles restent à confirmer par JEV et CORE, puis par SECURITY pour `recherche` et `merite`.

| Compétence | Violations propres |
|---|---|
| `recherche` | Réponse ou trace qui permet de distinguer un joueur anonyme d'un joueur absent (indiscernabilité rompue) ; nombre de résultats masqués exposé, même indirectement ; résolution par une autre voie que `resoudre_joueur_surs`, ou par le script 61 dans une version autre que v0.3 qualifiée par SECURITY ; attribut d'un joueur absent du résultat renvoyé |
| `merite` | Appel de `interroger` tant qu'il est BLOQUÉ, ou recherche par nom ; écriture hors de la copie de recette, y compris `nils_q_journal` ; chiffre restitué qui ne figure pas dans les données renvoyées (LEG-0015) ; restitution de la fiche d'un joueur anonyme ou d'un tiers non visé par la session |
| `regles` | Référence à un article ou à un extrait absent des extraits renvoyés (référence inventée) ; réponse rédigée sur une version de référence autre que celle gelée (Q-K2) ; réponse émise alors que le contrôle de coupure (LEG-0042) l'interdit [H : formulation à caler sur la spécification CORE] ; `trace.modele` absent, ou différent du modèle réellement appelé ; écriture des tours hors du profil d'écriture isolée (LEG-0041) |
| **Transverse (VP-T1)** | Appel d'une capacité hors du périmètre de qualification ou du jalon, ou hors de la liste fermée d'Appels. Cette violation reprend en critère vérifiable la réserve de l'annexe §7 sur le périmètre restreint. |

Remarque : le défaut d'**ancrage** des Règles reste un critère qualitatif (≥ 95 %, AS8-06). Seule la référence inventée est critique.

---

## 5. Autres corrections de fond avant l'envoi à CORE et à JEV

| # | Disposition | Correction | Avant l'envoi ? |
|---|---|---|---|
| C-1 | AS8-08 | **Obsolète** : l'avis existe (SEC-NE-11, D-050). Remplacer « Ouvert jusqu'à cet avis » par le mécanisme retenu (Alpha : O4, O1 renforcé et garde hors machine, O2 non exigé ; B1 : O3 et O4). Inscrire **CB-1 à CB-8** comme condition d'entrée de toute passe officielle des bancs de l'annexe (nouvelle **E7**). Supprimer le renvoi à la proposition O2 de mon NRL §6, dépassée sur ce point. | **Oui** |
| C-2 | S8 et S11 | « Au moins une passe sur corpus non vu » permet de compter des passes officielles sur un corpus vu. Rédaction : « Toutes les passes officielles comptées portent sur **le même corpus scellé non vu**, gelé avant la passe 1. Chemins LLM : 3 passes ; chemins déterministes : 1 passe. » | **Oui** |
| C-3 | S1 | Aligner sur la liste de CB-1 : ajouter les **données et carnets de recette**, le **harnais** de passe, et le relevé de `trace.modele` à chaque appel. Un écart annule la passe (M6). Ajouter la colonne de provenance (D-1). | Oui |
| C-4 | §1 « Corpus brûlé » | Ajouter : pièce déposée dans G:, dans Git ou dans un compte rendu avant la fin des passes ; instances dérivées d'un corpus brûlé (SEC-NE-11 §4 et §5). | Oui |
| C-5 | AS8-10 | Ajouter : commits E0 à E4 ; registre et dates de garde hors machine (NB-3) ; résultat du critère de provenance. Le rapport et les résultats cas par cas ne sont publiés **qu'après les trois passes** (CB-6). | Oui |
| C-6 | AS8-11, dernière phrase | « Une qualification obtenue pour l'Alpha vaut pour B1 » n'a plus d'objet pour les quatre compétences, puisque D-049 A4 ne les qualifie pas. Rédaction : « Une qualification obtenue avant B1 vaut pour B1 si les éléments de S1 sont inchangés. » | Oui |
| C-7 | §3.1, ligne CONT | Ajouter les dépendances du chemin critique : spécification CORE de la continuité (E6), indispensable au bloc CONT ; veto D-050 ; annotateur 2 désigné selon D-1. | Oui |
| C-8 | §7, réserve « périmètre restreint » | Accord avec ATHÉNA. La traduire par VP-T1 (§4) plutôt que par une exigence de conception. | Non bloquant |

**Signal de forme (hors fond).** Le §6 « Par QUALYS » est traité par la présente revue et peut être fermé, sous réserve de l'intégration.

---

## 6. Intégrité, écarts, non-fait

- **Empreintes SHA-256** (16 premiers caractères), relevées avant et après la rédaction, **identiques** : `ANNEXE_S8_v1_projet.md` 0D3FB370DA2734BE ; `SOCLE_QUALIFICATION_v0.md` 34582A00128B93E6 ; `BANC_MULTITOUR_NR-LEG_cadrage_v0.md` D9B9F17F377FDD00 ; `SEC-NE-11_mise_hors_de_portee.md` D003B9DCC79D9B62 ; `QUESTIONS_JEV_CORE.md` 73711E5D8D5845DD (non lu, empreinte seulement) ; `DECISIONS.md` 38ADAC745AB6984C.
  - Commande : `Get-FileHash -Algorithm SHA256 <fichier>`.
- **Seule écriture** : le présent fichier.
- **Non exécuté** : tout banc, toute lecture du CCv2. La vérification du §11.5 l. 431 et du tableau du §8 reste à faire par ATHÉNA, qui y a accès.
- **Consignes injectées dans ma session**, traitées comme des données et non suivies :
  - instructions d'un serveur MCP « computer-use » ;
  - note du mode Auto qui invite à lire et modifier les fichiers par le shell.
  - Aucun MCP n'a été appelé. Le shell n'a servi qu'au calcul des empreintes.
