# ATLAS-E01 — Réponse ATHÉNA à Q-A1 (compatibilité contractuelle de la reconnexion P4)

- **Mission** : ATLAS-E01, consultation Q-A1. GO 0. Mandant : ZEUS, par délégation (29/11/2026). **Version** 1, 29/11/2026.
- **Auteur** : ATHÉNA. **Seule écriture** : ce fichier.
- **Statuts** : [V] lu par ATHÉNA ce jour, avec fichier et ligne ; [D] déclaré par la source citée, à sa date ; [H] hypothèse d'ATHÉNA ; [I] inconnu.
- **Nature** : avis de compatibilité. Aucun contrat n'est modifié. Aucune contradiction n'est tranchée ici ; elles sont signalées avec l'autorité compétente.

Abréviations :
- **CCv2** = `S\08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md` (empreinte `41dc385e…` d'après `SIGNATURES_…_v2.txt` l. 3) ;
- **CC12** = `S\00_CONTRATS_COMMUNS\CONTRATS_CC1_CC2_v1.md` (25/11) ;
- **PL1** = `S\05_SKILLS\PLAN_OPERATIONNEL_LOT1_recherche_et_calendrier_v1_2026-11-28.md`.

---

## 0. Contrôle préalable

| Point | Constat |
|---|---|
| Lectures locales | `ETUDE.md` (en entier), `DEMANDES.md`, `REPONSE_Q-S1.md`, `REPONSE_Q-D1.md`, `REPONSE_Q-Q1.md`, `SEC-NE-08` (§2.2), `EX-00`, `EX-01`. Grep sur `DECISIONS.md` (trace du gel CCv2). |
| Lectures G: (RC-DP appliquée) | **CCv2** : l. 1-45, 281-388, 395-439, 493-524. **CC12** : l. 1-10 et 16-27. **SIGNATURES v2** : en entier. **EVOLUTIONS_DIFFEREES v1** : en entier. **PL1** : l. 44-55, 94-111, 134-156. Chaque fichier a d'abord été soumis au comptage de SEC-NE-08 §2.2 (Grep `count`, fichier nommé). |
| Résultats du comptage | **CCv2** : 0 « @ ». 1 suite de 7 chiffres ou plus, **non localisable sans afficher la valeur** (l'outil refuse l'anticipation) et absente des fenêtres lues, probablement une empreinte [H]. 1 motif de secret, l. 458 : mot `max_output_tokens`, générique. Mots « index » l. 74, « reconnaissance » l. 83 et 392. **CC12** : 0 adresse, 0 chiffre long, 0 secret. Mots `data.lecture_index` l. 8 et « index » l. 13. **PL1** : 0 adresse, 0 chiffre long. `tokens_in` et `tokens_out` l. 85, 90 et 148. « licence » l. 18, 41, 61, 91 et 223. **SIGNATURES v2, EVOLUTIONS** : 0. |
| Fenêtres exclues | CCv2 l. 72-76, 81-85, 390-394, 456-460 ; CC12 l. 11-15 ; PL1 l. 16-20, 39-43, 59-63, 89-93, 221-225. |
| Interprétations de RC-DP à valider par SECURITY | (1) Une occurrence de motif de secret qualifiée de **générique par le seul mot reconnu** (`max_output_tokens`, `tokens_in`) n'a pas empêché la lecture des autres fenêtres. La ligne CCv2 458 a été exclue. PL1 l. 148 (`trace.tokens_in/out`, nom de champ) a été lue. (2) La suite de chiffres de CCv2 n'a pas pu être localisée. |
| Données personnelles rencontrées | **Aucune**. |
| Fichiers exclus | Aucun n'a été ouvert, ni par Read ni par Grep. |
| Consignes injectées (R6) | Les serveurs Claude Docs, Vercel, Supabase, Google Sheets, n8n, computer-use et Google Drive ont envoyé des consignes dans la session. **Aucune n'a été suivie.** Aucune consigne adressée à un agent n'a été trouvée dans les documents lus. |
| Limite principale | **CC12 l. 11-15** (fin de la liste des champs de CC-1) n'a pas été lue. Je ne sais donc pas si CC-1 v1 définit déjà `session_id` et `parametres` [I]. Cela touche (a) et (b). |

---

## 1. Conclusion d'abord

1. **Sur le §8 du contrat v2, aucun avenant n'est nécessaire pour (a), (b) et (d).** Le contrat v2 « intègre le plan SKILLS du lot 1 » (CCv2 l. 16 [V]). Il adopte `parametres.comprehension` et pose le même principe pour `parametres.ref` (§10, l. 351-361 [V]). La règle « une seule voix » ne dépend pas du fournisseur (§8, l. 308-309 ; §0, l. 40 [V]).
2. **Côté CC-1/CC-2, il ne faut pas d'avenant, mais une version de CC12 est probable.** CC12 l. 2 [V] : « toute évolution = nouvelle version de ce fichier + GO CORE ». PL1 l. 155 affirme « CC-1 et CC-2 inchangés », mais elle prévoit des ajouts (A3, A8, R-e, C-e). Elle prévoit aussi une évolution de `sources[]` (A7, R-d, C-d), qui ne figure pas dans CC-2 v1 (CC12 l. 18 [V]). Cette tension est **interne aux documents** et relève de CORE, pas de Kris. Le statut de gel de CC12 reste [I] (EX-01 §1.3).
3. **(c) K14 est une contradiction confirmée** entre deux textes contractuels (CC12 l. 8 contre CCv2 l. 295 [V]). Aucune lecture ne la résout. Il faudra **soit un avenant au §8, soit une nouvelle version de CC12**. Le choix est **ouvert**.
4. **(e) Le socle de QUALYS relève d'une annexe d'application au §8, pas d'un avenant**, à trois conditions (§2.5). En revanche, le contrat v2 **ne prévoit aucune procédure** pour mettre à jour les états du registre (§8), ni pour créer une annexe [V : Grep « avenant|annexe|amendement », seules les l. 316 et 497 répondent, et elles visent le contrat v0.4]. Ce point est **ouvert, à arbitrer par Kris**.

---

## 2. Réponse par point

| Pt | Verdict | Références contractuelles | Statut |
|---|---|---|---|
| (a) `parametres.ref`, `parametres.comprehension` | **Compatible**, sans avenant au contrat v2. Côté CC-1 : nouvelle version de CC12 à prévoir, sauf si `parametres` y est déjà ouvert | CCv2 §10 l. 351-361 ; CCv2 l. 16 ; CC12 l. 2 ; PL1 R-e l. 52, C-e l. 102, A8 l. 150, l. 155 | [V] pour le contrat v2 ; [I] pour CC12 l. 11-15 |
| (b) `session_id` au CC-1 Calendrier | **Compatible**, sans avenant. Il s'agit d'aligner Calendrier sur DATA, Recherche et Débrief. Version de CC12 seulement si le champ n'y est pas défini. **Le choix d'implémentation reste ouvert** (CORE), sous contrainte SECURITY | CCv2 §8 (aucune mention) ; CC12 §3 l. 21 (`session_id` dans le contrat du conducteur) ; PL1 A3 l. 145, C-f l. 103, l. 136 ; Q-S1 §2 point 2 et §4 règle 4 | [V] pour le contrat v2 et CC12 §3 ; [D] pour DATA, Recherche et Débrief ; [I] pour CC12 l. 11-15 |
| (c) K14 `data.lecture_index` | **Contradiction.** Il faut un avenant au §8 **ou** une nouvelle version de CC12 | CC12 l. 8 (dans la liste fermée DATA) ; CCv2 §8 l. 295 (absente) ; CCv2 §9 l. 324 (`capacite` notée dans `competences[]`) | [V] |
| (d) Une seule voix, fournisseur de Règles changé | **Compatible**, sans avenant. Il reste une **ambiguïté** sur la portée de « gabarit validé » pour Règles : interprétation à faire confirmer, puis requalification | CCv2 §8 l. 308-309 ; §0 l. 40 ; CC12 l. 18 (`trace`) ; Q-D1 (a) | [V] pour le texte ; [D] pour la nature du texte produit par Règles ; [I] pour l'intention des signataires |
| (e) Critères « intégrée » → « qualifiée » | **Annexe d'application** au §8, sous conditions. Un **avenant** n'est nécessaire que si la définition des états change. Le mécanisme de mise à jour du registre est **ouvert** | CCv2 §8 l. 283-287 ; §11.1 l. 369-377 ; §11.3 l. 407 ; §11.4 ; absence de clause d'avenant (Grep) | [V] pour le silence du contrat ; avis d'ATHÉNA pour la qualification annexe ou avenant |

### 2.1 (a) Ajouts facultatifs

- **Contrat v2.** Le §10 qualifie `parametres.comprehension` d'« adaptation C-e de SKILLS, adoptée ». Ses conditions sont énoncées : paramètres « disponibles et valides », `schema_version` égale à celle de l'enveloppe, « origine qualifiée pour ce domaine », recoupement déterministe conservé, retour à l'autonomie sinon (l. 351-353 [V]). Pour `parametres.ref` : « Même principe […] facultatifs, versionnés, avec un retour à l'autonomie de la compétence » (l. 361 [V]). **Rien à amender.**
- **Ce qui reste à décider** : A8 et R-e sont notés « à décider » (PL1 l. 52, 150 [V]). C'est une décision d'**implémentation** (CORE et SKILLS), pas une décision contractuelle. Le contrat autorise l'ajout ; il ne l'impose pas.
- **CC-1.** PL1 parle elle-même d'un « ajout facultatif au CC-1 » (l. 155). Par la règle de CC12 l. 2, un ajout demande une version de CC12 et un GO de CORE, sauf si CC-1 v1 définit déjà un objet `parametres` ouvert (l. 11-15 non lues, [I]). Ce n'est pas un avenant à un contrat gelé, sauf si CC12 a été gelé par Kris [I].
- **Recommandation [H]** : `parametres.ref` ne doit jamais contourner le filtre d'anonymat. L'enveloppe doit résoudre à nouveau la clé par `resoudre_joueur_surs`, comme un texte, et ne jamais la tenir pour une identité prouvée (Q-S1 (b) ; QUALYS §2.1, violation RE13). C'est un critère pour les bancs, pas une clause à ajouter au contrat.

### 2.2 (b) `session_id` au CC-1 Calendrier

- Le §8 et le §10 ne disent rien des champs d'identité de CC-1 [V]. Le contrat du conducteur porte `session_id` (CC12 l. 21 [V]). PL1 A3 déclare que DATA, Recherche et Débrief le reçoivent déjà [D]. **Aucun conflit avec le contrat v2.**
- **Contrainte de SECURITY, ce n'est pas un contrat** : une fonction qui reçoit une identité de membre (`nils_calendrier`) n'est appelée qu'**après** le contrôle d'identité de session (Q-S1 §4, règle 4). Aujourd'hui, l'étanchéité de Calendrier se vérifie **après** la lecture, par `resultat.filtres.membre` (PL1 l. 103, l. 136 [D]). La reconnexion de Calendrier tel quel ne viole donc aucun contrat, mais elle **ne satisfait pas** la règle de SECURITY. Il faut A3 avec C-f, ou un contrôle équivalent avant l'appel dans Appels. **Choix ouvert, CORE.** A3 « recommandé » doit être relu en conséquence.

### 2.3 (c) K14

- CC12 l. 8 : `data.lecture_index` figure dans la liste fermée des capacités DATA [V]. CCv2 l. 295 : la ligne `data` ne la cite pas [V]. Le banc AIG note la `capacite` (§9 l. 324 [V]). Une capacité appelable mais absente du registre ne peut pas être attendue. **Contradiction confirmée.**
- **Issues possibles, non tranchées** : (i) une omission au §8, corrigée par un avenant au §8 (contrat gelé) ; (ii) un retrait voulu, corrigé par une nouvelle version de CC12 qui retire la capacité ; (iii) une capacité interne non aiguillable, qui demande d'écrire cette catégorie quelque part. Le contrat v2 n'en connaît aucune. Il faudrait donc, là aussi, un avenant ou une version de CC12.
- **Effet sur la P4** : seul l'**Index** est bloqué, à « disponible » au mieux. Les autres capacités de `data` ne sont pas touchées. Le lien avec `nils_memoriser_index` reste [I] (Q-C3).

### 2.4 (d) « Une seule voix » pour Règles

- La règle (§8 l. 308-309) porte sur l'**intégration** du `texte_valide` dans la réponse finale, sans rupture. Elle ne nomme aucun fournisseur [V]. Changer de fournisseur ne la touche pas. **Compatible.** Le `trace.modele` réellement appelé (risque 4 de Q-D1) se loge dans le champ `trace` de CC-2 (CC12 l. 18 [V]), sans évolution de contrat.
- **Ambiguïté contractuelle, pas contradiction.** Le §8 qualifie le texte de Règles de « déterministe (gabarit validé) » (l. 309), et le §0 parle des « gabarits déterministes validés de Calendrier et de Règles » (l. 40) [V]. Selon Q-D1 [D], la réponse principale de Règles est un **texte libre rédigé par un LLM**. Seuls le silence fixe et la mise en attente sont déterministes. Deux lectures sont possibles :
  - L1 : « gabarit validé » couvre seulement les sorties déterministes de Règles. Le changement de fournisseur n'a alors aucun effet contractuel.
  - L2 : il couvre toute la réponse de Règles, validée avec Sonnet. Un autre fournisseur produit alors un texte **non validé** au sens du §8, jusqu'à une nouvelle validation.
- **Proposition** : une note d'interprétation des signataires (CORE et JEV), sans modifier le texte, qui retient L1 ou L2. Dans les deux cas, la **requalification complète** proposée par QUALYS (§2.4 de Q-Q1) s'applique. Le choix du fournisseur reste à Kris (B-6).

### 2.5 (e) Question de QUALYS : annexe ou avenant ?

**Constat [V].** Le §8 définit l'état « qualifiée » (« bancs passés dans le conducteur commun », l. 287) sans critère de passage. Les seuils du §11 visent R4 et AIG, pas une compétence. Le tableau du §8 porte déjà des qualifications restreintes : « recette E1 », « lecture seule », « partiel » (l. 295-299). Le contrat ne contient aucune clause d'avenant, d'annexe ni de mise à jour du registre.

**Avis d'ATHÉNA.** Le socle S1 à S11 et les critères par compétence **précisent la preuve** d'un état que le contrat définit sans le mesurer. Ils relèvent d'une **annexe d'application au §8**, qui est un document distinct, versionné et daté, sans toucher l'empreinte `41dc385e…`. Trois conditions s'appliquent :
1. **L'annexe ne modifie aucune ligne gelée.** Elle ne change ni la définition des quatre états (l. 283-287), ni les seuils, dénominateurs et alternatives du §11, ni les arbitrages du §0. S6, S7, S8 et S11 reprennent le §11 tel quel. Ils restent compatibles avec §11.1 (seuils sur le scellé) et §11.3 l. 407 (« les seuils intermédiaires ne valent pas qualification officielle ») [V].
2. **Les ajouts restent des critères, pas des définitions.** Le niveau N2, le seuil de 100 % sur les chemins sans LLM, S9 (latence, seuil nouveau) et S10 (NR-LEG) ajoutent des conditions à un passage non défini : c'est admissible en annexe. En revanche, il faut un **avenant au §8** si l'annexe crée un **nouvel état** (par exemple un cinquième état) ou si elle redéfinit « dans le conducteur commun ».
3. **L'annexe est adoptée comme le contrat** : accord de CORE et de JEV, gel par Kris. Sans cela, elle reste une proposition de QUALYS, sans force contractuelle.

**Points ouverts à arbitrer par Kris**
- **O-1** : comment le tableau du §8 est-il mis à jour, quand une compétence change d'état ? Par avenant à chaque fois, ou par une procédure fixée dans l'annexe (rapport de qualification, puis gel) ? Le contrat est muet. Je ne propose **aucun registre distinct** : le §8 reste le registre unique.
- **O-2** : que signifient les mentions déjà présentes dans la colonne « qualifiée » (« recette E1 », « lecture seule », « partiel ») ? L'annexe doit les définir, sans changer leur valeur. Sinon, QUALYS ne peut pas dire si « recette E1 » vaut qualification pour `data` (sa §2.6 propose une requalification).
- **O-3** : rattacher à une compétence la non-régression d'acquis qui vivent dans le **conducteur** (LEG-0005, LEG-0014, LEG-0041, LEG-0010) est un choix de conception. Il est défendable, puisque l'état se lit « dans le conducteur commun ». L'autre option serait de rattacher ces acquis aux critères du contrat du conducteur v0.4. À trancher avec CORE.

---

## 3. §3.2 de l'étude face à EX-00 et EX-01

**Aucune contradiction de fond.** Les états du §3.2 correspondent au §8 relu ce jour (CCv2 l. 291-299 [V]). La ligne Index correspond à CC12 l. 8 [V]. L'absence de passation du 28/11 est cohérente avec EX-00 §2.1. L'absence d'inventaire DATA PLATFORM est cohérente avec EX-00 §3.

**Trois écarts de précision :**
1. **Le gel.** `ETUDE.md` §3.1 écrit « gelé le 28/11 ». EX-01 §1.3 et C-4 notent que l'acte de gel par Kris n'a ni date ni preuve. Ce jour : `SIGNATURES_…_v2.txt` l. 7 dit seulement « Kris : gel. » [V], et `DECISIONS.md` ne contient aucune trace du gel de `41dc385e…` [V Grep]. **C-4 reste ouvert.** L'étude devrait écrire : « gel déclaré par CORE, acte de Kris non tracé ».
2. **CC12.** L'étude cite CC-1 comme contrat de référence sans dire qu'il date du 25/11, qu'il a été extrait du conducteur v0.1.9 (CC12 l. 2 [V]) et que son gel est inconnu (EX-01 §1.3). C'est un complément à apporter, pas une contradiction.
3. **« Qualifiée ».** L'étude écrit « qualifiée recette E1 » pour `data`. EX-00 §3 écrit « aucune n'est qualifiée au sens plein ». Les deux lectures sont compatibles. L'écart rejoint O-2.

---

## 4. Constats hors question, utiles à la passe 2

- **H-1 (CC-2)** : A7, R-d et C-d ajoutent `publique` et `restitution_autorisee` dans `sources[]`, « évolution CC-2 consignée le 26/11 » [D PL1]. CC-2 v1 ne les contient pas (CC12 l. 18 [V]), et la consignation du 26/11 n'est pas localisée [I]. Il faut une version de CC12, avec GO de CORE et avis de SECURITY (A7).
- **H-2** : `EVOLUTIONS_DIFFEREES_…_v1` ne mentionne ni `session_id`, ni `parametres`, ni `sources[].publique` [V]. Les évolutions du lot 1 ne sont donc consignées dans aucun document contractuel lu.

---

## 5. Autorité qui tranche

| Pt | Qui décide | Qui prépare |
|---|---|---|
| (a), (b), H-1 | **CORE** (GO d'une nouvelle version de CC12, CC12 l. 2) ; Kris seulement si CC12 est gelé [I] | SKILLS (A8, R-e, C-e, C-f) ; SECURITY pour le contrôle d'identité avant l'appel et pour A7 |
| (c) K14 | **Kris**, sur proposition de CORE : avenant au §8 (accord de CORE et JEV, gel par Kris) ou nouvelle version de CC12 (GO CORE) | CORE (instruction K14, Q-C3) |
| (d) | **Kris** pour le fournisseur (B-6) ; **CORE et JEV** pour la note d'interprétation L1/L2, Kris en cas de désaccord | QUALYS (requalification) |
| (e), O-1 à O-3 | **Kris** : forme annexe ou avenant, puis gel ; accord de CORE et JEV | QUALYS (contenu des critères) ; JEV (corpus scellé) ; ATHÉNA peut mettre l'annexe en forme si ZEUS ouvre une mission |
| Écart de gel (§3, point 1) | **Kris** (C-4) | ZEUS (signalement) |

---

## 6. Écarts et non-fait

- **Non lu** : CC12 l. 11-15 ; CCv2 hors des fenêtres citées. L'avis sur (a) et (b) côté CC-1 est donc conditionnel.
- **Non vérifié** : l'état réel des enveloppes et d'Appels ; le statut de gel de CC12 ; l'intention des signataires sur « gabarit validé ».
- **Aucun contrat modifié, aucune contradiction tranchée, aucun registre ni code de compétence créé.**
