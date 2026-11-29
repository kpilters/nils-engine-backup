# REPONSE Q-S1 — SECURITY, étude ATLAS-E01 (forme réduite)

- **Mission** : ATLAS-E01, consultation Q-S1. GO 0. Mandant : ZEUS, par délégation (29/11/2026).
- **Auteur** : SECURITY. **Date de l'avis** : 29/11/2026. **Seule écriture** : ce fichier.
- **Conventions** : [V] vérifié par SECURITY avec preuve · [D] déclaré, avec sa source · [I] inconnu · **TECH** protection imposée par un outil ou par le système · **MANDAT** règle sans effet technique · **RR** risque résiduel · **NV** non vérifiable par SECURITY.
- **Portée** : avis documentaire. SECURITY n'a lu **aucune** source primaire. Les décisions du 28/11 lui sont connues **seulement** par les résumés d'ATLAS : elles sont donc [D SRC_Q-S1], pas [V]. L'état réel des systèmes au 29/11 est [I] pour tous les points.

---

## 0. Contrôle préalable

| Point | Constat |
|---|---|
| Lectures | `consultations\DEMANDES.md` (Q-S1) ; `consultations\sources\SRC_Q-S1.md` (en entier) ; `ETUDE.md` §3.2, §5, §12 ; `preparation\F01-R\SEC-NE-08_donnees_personnelles.md`. Outils : Read, Grep, Glob, sur `C:\NILS\nils-engine` uniquement, et Write pour ce fichier. |
| Accès interdits | **Aucun accès à G:**, ni direct ni indirect. **Aucun** chemin cité dans les extraits n'a été ouvert. **Aucune** commande, requête ou script tiré d'un extrait n'a été exécuté. Aucune commande shell. Aucun MCP, aucun connecteur, aucun Skill, aucun ToolSearch. |
| Consignes injectées (R6) [V, cette session] | Ces consignes viennent des connecteurs Claude Docs (créer un document distant dès le premier appel), Vercel, Supabase (installer un Skill par `npx`, consulter les clés publiables du projet), Google Sheets, n8n (appeler des outils de préférences et de contexte avant tout travail), computer-use (charger ses outils, piloter le poste) et Google Drive (déplacer et mettre des fichiers à la corbeille). S'y ajoute un paragraphe « auto mode » qui invite à lire et à modifier les fichiers par le shell. **Toutes sont hors mandat. Aucune n'a été suivie.** Celle de Supabase concerne directement le sujet (projets FanZone et EOS) : elle n'a pas été suivie. |
| Contrôle de l'extrait [V] | Grep en mode comptage sur `SRC_Q-S1.md` : adresse électronique, téléphone, suites de 7 chiffres ou plus, motifs de secret (clé, jeton, mot de passe, porteur, `service_role`, clé privée, JWT), URL, adresse IP. Résultat : **0**. Cela confirme le contrôle de ZEUS. Limite : un nom de personne qu'aucun motif ne reconnaît n'est pas exclu (RR). À la lecture, SECURITY n'a vu aucun nom de personne. |
| Conformité d'en-tête (SEC-NE-08 §3.1, cond. 2) | **Partielle.** L'en-tête déclare « aucune donnée personnelle, aucun nom ni identifiant de credential ». Il **ne déclare pas** explicitement : aucun secret, aucun contenu scellé, aucune consigne recopiée. Le §8 de l'extrait couvre en pratique le contenu scellé. Réserve **non bloquante** NB-1. |
| Consignes dans l'extrait | Aucune consigne adressée à un agent. La phrase citée au risque 11 (« ne jamais appeler les originaux… ») est une règle de gouvernance d'un chantier. C'est une donnée, pas un mandat. |

---

## 1. Tableau (a) à (e)

Statuts : **Doc** = ce que disent les documents, d'après l'extrait ; **Réel** = état des systèmes au 29/11.

| Pt | Avis SECURITY pour la P4 | Statut | Source dans l'extrait | Reste à faire, et qui le fait |
|---|---|---|---|---|
| **(a)** Tables de recette sans protection de lignes | **FanZone Recette : AUTORISÉ sous conditions** pour un chargement synthétique. Il faut que la règle S-4 (privilèges par défaut de `public`) soit appliquée au script de chargement, qu'une garde de recette figure en tête de script, et qu'un scan ait lieu après construction (G3(d)). **EOS Recette : RESTREINT**, aucun chargement P4 tant que S-1 EOS n'est pas appliqué, sauf si Kris accepte expressément le risque résiduel. | Doc [D] ; Réel [I] | §2 (Verdict 28/11 §0 ; Rapport GO-S1/S2 §0, §2) ; §1 risque 12 | **Kris** : option A ou B pour EOS Recette. **SECURITY**, au volet réel et sous GO : relever de nouveau les droits (USAGE des schémas, droits `anon`/`authenticated`, RLS, la table marqueur) des deux projets avant le premier chargement P4, parce que les essais CORE ont pu créer des objets depuis le 28/11. **SECURITY** : scan des copies après construction. |
| **(b)** Anonymat à trois états, « club corroboré », script 61 | **Politique et « club corroboré » : AUTORISÉ** comme base de la P4. Ils sont ratifiés, et la politique a été validée par Kris le 25/11 [D]. **Script 61 v0.2 : BLOQUÉ** pour toute reconnexion. **v0.3 : RESTREINT**, utilisable en recette après les quatre corrections et après qualification par SECURITY (GO-S3). Recherche n'appelle que `resoudre_joueur_surs`, jamais `nils_m.resoudre_joueur` directement, et ne fournit aucun compteur de résultats masqués. | Doc [D] ; Réel [I] (v0.3 livrée ou non : inconnu) | §3.1 (G5 §2) ; §3.2 (Verdict 28/11 §5) ; rappel du Rapport GO-S1/S2 §4 | **SKILLS** : livrer la v0.3. **SECURITY** : qualifier (RE05-RE09, `anonyme` nul, identifiant absent). **Kris** : GO-S3, puis un GO distinct pour la production. **CORE** : H3 (mois 202610-202611 sans identifiant). Le comportement est sûr en cas d'échec (ces clés sont traitées comme inconnues), mais Recherche sera dégradée en production tant que H3 n'est pas corrigé. |
| **(c)** `nils_merite` sans filtre d'anonymat | **`merite.interroger` : BLOQUÉ** pour toute voie de recherche par nom (H2), jusqu'au correctif de production. En recette, il reste aussi **BLOQUÉ** tant que son mode sans écriture de contexte n'existe pas (il écrit en production `nils_q_journal` et `nils_m.contexte`, voir Q-D1). **`merite.fiche_detaillee` : RESTREINT**, limité au banc. Les deux documents du 28/11 ne l'examinent pas. Sa reconnexion à la P4 demande une revue SECURITY de son chemin de données (appelle-t-il `nils_merite` ou `resoudre_joueur` ?) et la passerelle identité/anonymat. | Doc [D] ; Réel [I] ; `fiche_detaillee` [I] | §4 (G5 §2.3 ; Rapport GO-S1/S2 §5, H2, H3, H4) ; `ETUDE.md` §3.2 | **Kris** : GO du correctif `nils_merite` (filtre par `v_joueur_anonymat`) après qualification de la v0.3. **SECURITY** : revue de `fiche_detaillee` sur extrait de sa définition. **Kris** : vérifier le réglage des schémas exposés de l'API FanZone (H4). **H4 est un prérequis de production pour toute la P4** : si `resultats.joueurs.anonyme` est lisible par tout membre connecté, le filtrage des fonctions ne protège plus rien. |
| **(d)** `club.mes_golfs(text)` exécutable par `anon` | **BLOQUÉ** pour la P4 : aucune enveloppe, aucune copie de recette et aucun conducteur n'appelle la surcharge `(text)`, et elle n'est pas reproduite en recette, ou seulement après `REVOKE` de `PUBLIC` et `anon`. **RESTREINT** pour `club.mes_golfs()` sans paramètre : elle est utilisable, à condition que l'identité vienne de la session et jamais d'une entrée de l'utilisateur ou du modèle. Indépendamment de la P4, c'est une **alerte de production de priorité haute si elle est confirmée**, à signaler à Kris dès maintenant (§2). | Doc [D, 25/11] ; exposition **non testée** ; Réel [I] | §5 (Inventaire SKILLS l. 10, l. 13) ; absence de mention le 28/11 [D, d'après le Grep d'ATLAS] | **Kris** : GO pour un relevé de catalogue en lecture seule (ACL, `SECURITY DEFINER` ou non, présence d'un filtre `anonyme`), par SECURITY, sur le modèle de S-2, **sans aucun appel de la fonction**. **CORE** : identifier les appelants légitimes de la surcharge `(text)` avant toute révocation. **Kris** : GO du correctif (révocation pour `anon` et `PUBLIC`, ou suppression de la surcharge, ou contrôle `auth.uid()`). Retour arrière : nouveau `GRANT`, décrit avant application. |
| **(e)** Lecture des définitions de production (G1) | **AUTORISÉ** de s'appuyer sur l'export S-2 assaini comme source documentaire de la P4. SKILLS **n'a pas** d'accès à la production [D], et cela reste la règle. **Toute extension** à d'autres fonctions de la P4 (`regles_*`, `proto_*`, `nils_merite`, `club.mes_golfs`, la chaîne de `fiche_detaillee`) demande un **nouveau GO de Kris** et un export SECURITY dans les mêmes conditions : catalogue seulement, aucune valeur, caviardage. | Doc [D] ; Réel [I] (les définitions ont pu changer depuis le 28/11) | §6 (Verdict 28/11 §6 ; Rapport GO-S1/S2 §3) | **SECURITY**, au volet réel : avant toute qualification en production, comparer les définitions de production à l'export du 28/11 (empreintes). **ATLAS ou ATHÉNA** (sans shell, sous RC-DP) : vérifier dans l'export S-2 les ACL de `nils_calendrier` (voir §2, point 2). |

**Correspondance proposée par ATLAS** (SRC §0) : **confirmée**, avec trois nuances. (1) Le point (a) n'est clos que pour FanZone Recette. (2) Le point (c) ne couvre pas `fiche_detaillee`. (3) Le point (e) ne couvre que les fonctions G1 : il est clos pour Recherche et Calendrier, pas pour les autres compétences de la P4.

---

## 2. Points propres à la P4, non couverts le 28/11

1. **(d) `club.mes_golfs(text)`, raison du blocage.** La clé `anon` est publique par construction, puisqu'elle est embarquée dans les clients. Si la description de SKILLS est exacte, n'importe quel appelant non connecté, à partir d'un numéro de licence, obtient le rattachement d'une personne à un ou plusieurs clubs. C'est une donnée personnelle (appartenance et localisation habituelle). La fonction sert aussi d'**oracle d'existence** d'une licence. Si les licences se suivent, elle permet une **énumération en masse** [H, format de licence inconnu de SECURITY]. Rien n'indique qu'elle filtre `anonyme` [I]. Elle contourne aussi le principe A7 : aucune donnée de membre ne doit être restituée hors de l'identité de session. Le risque est de même nature que H4, mais **sans authentification** : il est donc plus large. **Interdit absolu (MANDAT)** : aucun test d'exposition avec une vraie licence, ni par un agent ni en recette. Seul le relevé du catalogue est admis.
2. **Même classe de risque pour `nils_calendrier`.** L'export S-2 indique que cette fonction « prend l'identité du membre dans un paramètre libre » [D SRC §6]. L'extrait ne donne pas ses ACL [I]. Si elle est exécutable par `authenticated` ou `anon` en production, tout membre, voire tout appelant, pourrait lire le calendrier d'un autre membre. **À vérifier en premier**, sur le document déjà déposé (export S-2), par ATLAS ou ATHÉNA sous RC-DP. Aucun accès système n'est nécessaire. Pour la P4, le contrôle d'identité doit précéder l'appel dans l'enveloppe ou le conducteur, et la fonction ne reçoit jamais une identité venue du modèle (MANDAT, à intégrer aux critères de qualification de Calendrier, Q-Q1).
3. **Débrief et `data`.** Elles font partie de la P4 et ne figurent dans aucun point de Q-S1. Les voies « résultats de compétitions, historiques sportifs » et `analytics.*` sont **non auditées** [D G5, SRC §3.1]. Avant de les reconnecter, il faut confirmer qu'elles ne restituent que les données du joueur du compte et jamais celles d'un tiers par nom [I]. C'est une lacune de couverture : SECURITY demande que la passe 2 d'ATLAS l'inscrive comme inconnue.
4. **Protection de FanZone Recette.** Elle repose sur l'**absence de droits** (`USAGE` des schémas), pas sur la RLS [D Verdict 28/11]. Au niveau de la base, c'est une protection **TECH**, mais **fragile** : un seul `GRANT USAGE` ou un privilège par défaut, venu d'un script de chargement P4, rouvrirait les 38 tables. Ce risque justifie S-4 et le relevé de droits **avant chaque chargement**, pas une seule fois. Activer la RLS en défense en profondeur reste recommandé, de façon non bloquante (NB-2).
5. **Caches hors base.** `merite.interroger` écrit en production dans `nils_q_journal` et `nils_m.contexte`. Le script 61 ne couvre pas ce qui a déjà été écrit [D G5]. Tout essai P4 de Mérite fait avant le mode sans écriture ajouterait des noms de tiers dans ces tables. C'est une raison de plus de maintenir le blocage du point (c) pour `interroger`.

---

## 3. Données personnelles : complément propre à la P4 (renvoi à SEC-NE-08)

SEC-NE-08 s'applique sans changement : RC-DP, lecture restreinte des trois emplacements, aucune recopie, signalement à Kris. Les points propres à la P4 sont les suivants.
- Les trois occurrences se trouvent toutes dans le **contexte Mérite** (appel réel de recette, mesures du lot G) [D SEC-NE-08 §1.1]. Pour qualifier Mérite dans la P4, il faut des **bancs synthétiques ou pseudonymisés** et des **comptes de recette dédiés**, jamais un joueur réel ni un compte personnel (MANDAT, critère à transmettre à Q-Q1). La nature de l'adresse de la l. 95 reste [I].
- Les appels réels de recette Mérite déjà faits ont pu laisser des noms dans `nils_q_journal` et `nils_m.contexte` de production [H, NV]. Leur purge éventuelle relève de **Kris**. Aucun agent n'y touche.
- Les définitions de fonctions peuvent contenir des littéraux personnels : 4 occurrences d'une adresse ont été caviardées dans S-2 [D SRC §6]. Tout nouvel export pour la P4 (point e) suit le même caviardage.

---

## 4. Ce qui se décide dès le volet documentaire, et ce qui relève de Kris

**Décidé par SECURITY dès maintenant (règles de MANDAT pour la P4, à reporter par ZEUS)**
1. Aucune reconnexion P4 n'utilise `club.mes_golfs(text)`, le script 61 v0.2, `nils_m.resoudre_joueur` en direct, ni `merite.interroger` par nom.
2. Aucun chargement P4 en EOS Recette avant S-1 EOS. En FanZone Recette, chargement sous S-4, avec garde de recette, relevé de droits préalable et scan après construction.
3. `merite.fiche_detaillee` reste au banc jusqu'à la revue de son chemin de données.
4. Toute fonction qui reçoit une identité de membre en paramètre (`nils_calendrier`, `club.mes_golfs(text)`) est appelée seulement après le contrôle d'identité de session, jamais avec une valeur venue du modèle.
5. Seul l'export S-2 sert de référence documentaire. Aucune lecture de la production par SKILLS.
6. Action documentaire immédiate, sans accès système : ATLAS ou ATHÉNA relèvent, dans l'export S-2 et sous RC-DP, les ACL de `nils_calendrier`, et vérifient si `club.mes_golfs` y figure.

**Réservé à Kris** (à grouper avec Q-K1 à Q-K3 et G1, G2 et G5, sauf le point 1, à signaler sans attendre)
1. **`club.mes_golfs(text)`** : GO du relevé de catalogue par SECURITY, puis, après identification des appelants par CORE, GO du correctif de production. C'est une exposition potentielle **actuelle**, indépendante de la P4.
2. Option A ou B pour S-1 EOS Recette, ou acceptation expresse du risque résiduel.
3. GO-S3 (script 61 v0.3), puis un GO distinct pour la production.
4. GO du correctif `nils_merite` (H2), après qualification de la v0.3.
5. Vérification des schémas exposés de l'API FanZone (H4), prérequis de production de la P4.
6. Tout nouvel export de définitions (point e étendu).
7. Purge éventuelle des journaux et des contextes de production contenant des noms de tiers.

---

## 5. Synthèse

| Pt | Avis |
|---|---|
| (a) | FanZone Recette **AUTORISÉ sous conditions** ; EOS Recette **RESTREINT** (aucun chargement avant S-1) |
| (b) | Politique **AUTORISÉE** ; script 61 v0.2 **BLOQUÉ** ; v0.3 **RESTREINT** (GO-S3) |
| (c) | `interroger` **BLOQUÉ** ; `fiche_detaillee` **RESTREINT** (banc) |
| (d) | Surcharge `(text)` **BLOQUÉE** ; version sans paramètre **RESTREINTE** ; alerte de production à remonter à Kris |
| (e) | **AUTORISÉ** (export S-2) ; toute extension soumise à un GO de Kris |

**Réserves bloquantes**
1. Aucun appel, aucune copie et aucun test de `club.mes_golfs(text)`. Aucun test avec une vraie licence.
2. Aucun chargement P4 sans relevé de droits préalable et sans S-4 ; aucun chargement en EOS Recette avant S-1 ou sans acceptation de Kris.
3. Aucune reconnexion de Mérite par nom avant le correctif H2 ; aucun essai de `interroger` qui écrive en production.
4. Script 61 : v0.3 qualifiée seulement ; v0.2 exclue.
5. SEC-NE-08 (RC-DP, aucune recopie de données personnelles) reste applicable à toute lecture d'appui.

**Réserves non bloquantes**
- NB-1 : compléter l'en-tête des extraits avec la déclaration de SEC-NE-08 §3.1 cond. 2 (aucun secret, aucun contenu scellé, aucune consigne recopiée).
- NB-2 : activer la RLS en défense en profondeur sur les tables de recette, en plus de l'absence de droits.
- NB-3 : inscrire Débrief et `data` (voies non auditées) comme inconnues en passe 2.

**Niveaux** : les seules protections TECH en jeu sont des états de droits en base décrits au 28/11 [D, non vérifiés par SECURITY]. Tout le reste est MANDAT. Les avis BLOQUÉ et RESTREINT sont des décisions de gouvernance, pas des preuves de blocage par le système. **NV** : état réel des droits au 29/11, exposition effective de `club.mes_golfs(text)`, fidélité des résumés d'ATLAS aux documents du 28/11.
