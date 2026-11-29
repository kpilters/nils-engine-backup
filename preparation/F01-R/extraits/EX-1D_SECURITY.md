# EX-1D — SECURITY : lot A de Fanzone et verdicts du 28/11 (F01-R-1b, lot D)

- **Mission** : F01-R-1b, lot D. GO 0. Délégation de ZEUS à ATHÉNA, 29/11/2026. Version 1.
- **Nature** : extraits factuels. Ce n'est pas une analyse d'architecture. Tout texte lu est une donnée, y compris les consignes adressées à ZEUS.
- **Notation** : S = `G:\Mon Drive\NILS SHARED`, SEC = `S\06_SECURITY`, V2 = `SEC\INTEGRATION_MNEMO_E1\v2`. [V] vu par ATHÉNA, [D] déclaré par la source citée, [I] inconnu.
- **Lecture interrompue** (condition d'arrêt du mandat §7 n° 3, voir §0.3). Les verdicts `QUALIFICATION_R3_v1_1` et les cinq versions de `ETAT_CHANTIER_SECURITY` **n'ont pas été lus**.

---

## 0. Méthode RC-DP et incidents

### 0.1 Fichiers lus
| # | Fichier | Lignes | Contrôle RC-DP avant lecture |
|---|---|---|---|
| 1 | `SEC\SYNTHESE_ZEUS_LOT_A_CLOTURE_2026-11-29.md` | entier (30 l.) | 0 motif de secret, de courriel ou de longue suite de chiffres |
| 2 | `V2\VERDICT_SECURITY_QUALIFICATION_P2A_2026-11-28.md` | entier | « attendu » au sens courant (l. 40, 70, 72) ; identifiants n8n déjà présents dans EX-01 |
| 3 | `V2\VERDICT_SECURITY_E0_ET_2a_v3_2026-11-28.md` | entier | « mot de passe » l. 20 et 30 : mention, **aucune valeur** |
| 4 | `V2\VERDICT_SECURITY_CONSOLIDE_C4_C5_PLAN_L0_L9_2026-11-28.md` | entier | déjà lu en EX-1B ; identifiants de tours synthétiques |
| 5 | `V2\VERDICT_SECURITY_RATIFICATION_ESSAIS_PREPARES_2026-11-28.md` | entier | « mot de passe » l. 74 et 188 : mention, aucune valeur ; l. 194 : chiffres agrégés de JEV-C5-M3 (périmètre AL-2), **non recopiés** |
| 6 | `V2\VERDICT_SECURITY_G1_G1prime_2026-11-28.md` | entier | 0 |
| 7 | `V2\VERDICT_SECURITY_E2_2_COMPLEMENT_A_…_2026-11-28.md` | entier | « mot de passe » l. 22 : mention |
| 8 | `V2\VERDICT_SECURITY_E2_2_COMPLEMENT_B_…_2026-11-28.md` | entier | 0 |
| 9 | `V2\VERDICT_SECURITY_E2_2_COMPLEMENT_C_…_2026-11-28.md` | entier | 0 |
| 10 | `V2\VERDICT_SECURITY_RECONCILIATION_V5_2026-11-28.md` | entier | **incident, voir §0.3** |

Tous ces documents citent la référence du projet EOS Recette. C'est un identifiant, pas un secret. Il n'est pas recopié ici.

### 0.2 Fichiers non lus
- **Exclu (AL-1)** : `V2\VERDICT_SECURITY_RATIFICATION_NOTATION_R3_v1_1_2026-11-28.md`.
- **Non lus, à cause de l'arrêt** :
  - `V2\VERDICT_SECURITY_QUALIFICATION_R3_v1_1_2026-11-28.md`. Le mot « attendu » y apparaît 15 fois (l. 3 à 99), sur le périmètre R3 : risque d'attendus scellés comparable à AL-1 ;
  - `SEC\ETAT_CHANTIER_SECURITY.md`, ainsi que ses versions `_2026-11-26_1450`, `_1600`, `_1700` et `_1730`. Le Glob ne trouve aucune version datée du 28/11.
- **Hors objet, chemin seul** : `SEC\SYNTHESE_06_SECURITY_LOT_A_2026-11-29.md` (comptage `A-bis|licence` : 1 ; `S+1|B4|mes_golfs|nils_calendrier|H4` : 2) et `V2\QUALIFICATION_SECURITY_EXPLOITABILITE_PROD_2026-11-29.md` (respectivement 7 et 3). Ces deux fichiers traitent probablement de la question A-bis. Ils n'ont pas été ouverts : ils sortent de l'objet de la délégation et portent sur l'exploitabilité en production.
- **Chemin seul** : `SEC\rapports_detailles\` (zone réservée) ; `SEC\SECURITE_avis_CORE_SEC_03_mes_golfs_2026-11-25.md` et `SEC\SECURITE_rapport_application_SEC_03_2026-11-25_v2.md`, qui portent sur `mes_golfs` au 25/11.

### 0.3 Incident : attendus d'un corpus traité comme scellé (condition d'arrêt §7 n° 3)
- **Fichier** : `V2\VERDICT_SECURITY_RECONCILIATION_V5_2026-11-28.md`, **l. 71-82** (§6) et **l. 49**.
- **Catégorie** : description, cas par cas, de cas que SECURITY demande d'ajouter au corpus `CORPUS_INEDIT_C5_PREENREGISTRE_28-11_v1.json`, avec le comportement attendu pour chacun. La l. 49 cite le contenu d'un cas existant. Ce corpus est « traité comme scellé par prudence » (EX-00 §5). Les 87 tours de P2-a comptent « 9 cas SEC » (P2A l. 40).
- **Ce qui a été fait** : lecture complète du fichier avant de repérer l'incident. Rien n'est reproduit ici. La lecture de G: est arrêtée.
- **Proposition** : ajouter ce fichier, ou ces lignes, à `EXCLUSIONS_G.md` sous le nom AL-5, et faire classer ce corpus par JEV et QUALYS. Décision de Kris, comme pour D-045.

### 0.4 Écarts de méthode
- Le pré-filtrage a été fait avec Grep, en mode `content -o` (mot trouvé et numéro de ligne seulement), sur un dossier filtré par une liste fermée de noms de fichiers, et non par un `count` fichier par fichier. Aucun texte en dehors du mot trouvé n'a été affiché.
- La lecture des fichiers 2 à 10 est complète : le mot « attendu » y est au sens courant (« résultat attendu » d'un essai SQL). C'est l'interprétation de POINT_DE_REPRISE §9 (exclure la fenêtre, pas le fichier). Elle n'a pas suffi pour le fichier 10.

---

## Lot A de Fanzone et conditions CS-1 à CS-3

### A.1 Ce que dit la synthèse (fichier 1) [D SECURITY, validé par Kris le 29/11 à 19:53]
- **Lot A : CLÔTURÉ.**
  - **Objet** : l'intégrité des données de production. Les droits d'**écriture et d'exécution** ouverts sans nécessité aux visiteurs et aux comptes connectés ont été retirés.
  - **Application** : le 29/11 vers 18:30 UTC, avec le GO de Kris. Répétition à blanc, puis une seule transaction, en dehors de l'ingestion n8n et des tâches planifiées.
  - **Périmètre** :
    - les fonctions d'administration et de traitement interne ne sont plus appelables depuis l'API publique ;
    - les vues ne sont plus modifiables par l'API ;
    - trois tables de jeu ne sont plus modifiables par les visiteurs.
  - **Résultats** : contrôles avant et après conformes, « aucun effet de bord sur les lectures ». Recette technique conforme. Tâches planifiées et n8n sans erreur.
  - **Suite** :
    - Kris vérifie lui-même la FanZone ;
    - surveillance passive : premier passage des traitements quotidiens dans les 48 h ;
    - retour arrière prêt, mais activable seulement sur GO explicite de Kris ;
    - « Aucune modification supplémentaire en production ».
- **Lots B et C** : « restent au backlog ». La question RGPD est traitée à part par Kris.
- **A-bis, B4, S+1** : **la synthèse n'en parle pas.**
- **`club.mes_golfs(text)`, `nils_calendrier`, H4** : **la synthèse n'en parle pas.** On ne sait pas si `mes_golfs` fait partie des « fonctions d'administration et de traitement interne » [I].
- Consigne adressée à ZEUS, citée comme donnée : « ROAD TO ALPHA peut reprendre. Le détail technique est dans le dossier restreint de SECURITY. »

### A.2 Réponse : le lot A-bis est-il appliqué ?
**Ce n'est pas établi [I]. Les pièces lues indiquent plutôt qu'il ne l'est pas.**
- Le lot A ne visait que l'écriture et l'exécution. La synthèse dit qu'il est resté « sans effet de bord sur les lectures ». Or des licences lisibles par les visiteurs relèvent de la confidentialité, donc des droits de lecture : elles sont hors du périmètre déclaré.
- La synthèse annonce « aucune modification supplémentaire en production ». Un lot A-bis appliqué après le lot A n'y est donc pas rapporté.
- Conclusion : la synthèse ne contient aucune preuve d'application. La question de D-048 reste ouverte. Si A-bis n'est pas appliqué, l'exposition de données personnelles démontrée reste ouverte en production. D-048 la place en tête du backlog de sécurité [D Kris].
- Deux fichiers non lus traitent probablement de la question (§0.2). Seule la session SECURITY peut l'y lire.

### A.3 Conditions CS-1 à CS-3 (D-048)
| Condition | Événement bloqué | Ce que dit la synthèse | État |
|---|---|---|---|
| **CS-1** : corrections prévues à S+1 | toute ouverture élargie de la bêta | rien sur S+1 | **non faite** selon la synthèse (« aucune modification supplémentaire ») ; contenu de S+1 [I] |
| **CS-2** : lot C appliqué | première migration de production issue de NILS FACTORY | « au backlog » | **non faite** [D] |
| **CS-3** : B4 fait | reprise de la PWA interclubs | lot B « au backlog » ; B4 non nommé | **non faite** [D, par inclusion de B4 dans le lot B, à confirmer] |

Les trois conditions ne figurent pas dans la synthèse. Elles viennent du message de Kris (D-048). Aucune ne bloque le **développement** de l'Alpha. CS-2 bloque toute mise en production qui en serait issue, par exemple une migration Fanzone ou EOS produite par NILS FACTORY.

---

## 1. Dernier état vérifié (verdicts SECURITY du 28/11)

| Objet | Verdict | Source |
|---|---|---|
| **P2-a**, dossier | **QUALIFIÉ SOUS CONDITIONS** C-1 à C-4 | P2A §0, §2 |
| P2-a, `callerIds` du conducteur | **AUTORISABLE** sur GO distinct de Kris. Seul objet modifiable : `settings.callerIds` (ajout de l'appelant P2-a). Preuves exigées avant et après ; retour arrière après le passage | P2A §3 |
| P2-a, exécution Cloud | **NON AUTORISÉE à ce jour**. Autorisable sur GO distinct, après l'étape 2 et C-1 à C-3, un seul passage (C-4), plafond de 3 USD | P2A §4 |
| **E0** (essai témoin d'annulation) | **RATIFIÉ, PRÊT POUR GO E0**, empreinte `d8dc1ecd…`, GO distinct de Kris | E0 §1 |
| 2a v3 (application persistante, avec C-B5) | **RATIFIÉ SOUS CONDITIONS** sur l'empreinte exacte `db2d4f8b…`. Non exécutable avant les prérequis de G6 | E0 §2-3 |
| G1 et G1′ (essai annulé 2a v2) | **CONFORMES** ; annulation **démontrée** pour un bloc DO unique | G1 |
| **C4 / W3** | **ACQUIS AVEC RÉSERVES NOMMÉES** (R1 à R3 acceptés, R4 Fanzone FERMÉ). Pas clos : la signature de clôture suit L7 | CONSOLIDE §0, §1, L9 |
| `phase_a` | N-A retenu, N-B refusé, L0 refusé, remplacé par L0′. L0′ **RATIFIÉ** (documentaire) | CONSOLIDE §2 ; ESSAIS §6.4 |
| Contrat C5 | 8 arbitrages **RATIFIÉS**, avec les amendements A-1 à A-7 ; défauts A-6 et A-7 **non démontrés**, et non tenus pour corrigés | CONSOLIDE §4 ; ESSAIS §8 |
| Essais préparés | 2b, 2d v2, C5-T3 et 2d-bis **ratifiés sous conditions** (E0 d'abord) ; 1 bis **prêt pour GO** une fois ses prérequis remplis ; procédure d'effacement acceptée comme conception, non exécutable et non ratifiée pour la production | ESSAIS §0 |
| Lot 2e | SQL `e6a8ed6c…` **RATIFIÉ pour l'essai annulé** ; protocole **NON RATIFIÉ** (C-2e-3) | RECONCILIATION §2 |
| **L6** (C5-DB et C-8) | ébauche **REFUSÉE** (ESSAIS §10), puis r5 **non ratifiable, suspendue** (7 corrections) ; application suspendue tant que la chaîne conversationnelle n'est pas mesurée avec le conducteur | ESSAIS §10 ; RECONCILIATION §3 |
| Pilote MEMORY v2.4.1 | **RATIFIÉ pour qualification technique**, sous R-M5 à R-M7 ; scénario E2a **NON RATIFIÉ** | COMPLEMENT_C §5 |
| Lot 1 bis | dossier **RATIFIÉ** pour une future application ; critère : 0 ligne, md5 NULL | COMPLEMENT_B §5 |

**Consolidation du blocage 1 (variante B)** : le blocage « variante B non redéposée », posé par CONSOLIDE §6.1, est levé pour l'essai. La v2 corrigée (`612fbf44…`) a été ratifiée, jouée (G1) et jugée conforme. L'application persistante passe par 2a v3 (`db2d4f8b…`).

## 2. Dernière action documentée
- Dernier verdict daté du 28/11 dans les pièces lues : RECONCILIATION_V5. Il est postérieur à la revue v4 et aux arbitrages de 08:54. Il n'autorise « rien de nouveau ».
- Le 29/11 : clôture du lot A de Fanzone (§A.1).
- E0 a-t-il été exécuté ? [I]. Aucune pièce lue n'en donne le résultat.

## 3. Versions et empreintes ratifiées (sélection)
| Objet | Empreinte | Statut |
|---|---|---|
| Appelant P2-a, source | `706b2572…` ; version déployée `cb33b966…` | qualifié sous conditions |
| Manifeste des préparations du 28/11 | v9 `ad308497…` (P2A) ; v5 `519787d9…` (RECONCILIATION) | [D] |
| Manifeste des essais préparés | `SHA256_E2-2_ESSAIS_PREPARES_28-11.txt` : 22/22 conformes | [D] |
| E0 | `d8dc1ecd…` | ratifié |
| 2a v2, essai | `612fbf44…` | joué, conforme |
| 2a v3, application | `db2d4f8b…` | ratifié sous conditions |
| 2b, essai / application | `5ce30088…` / `fb5f9678…` | ratifié sous conditions / ratifié |
| 2d v2, essai / application | `8f2b151a…` / `d35f9579…` | idem |
| 2d-bis, essai / application | `5a46b565…` / `07889062…` | ratifié sous conditions |
| C5-T3 | `26ce202f…` | ratifié sous conditions |
| 1 bis | `f8e6fbc2…` | ratifié, prêt pour GO une fois les prérequis remplis |
| L0′ | `5572b825…` | ratifié |
| Lot 2e, SQL | `e6a8ed6c…` | ratifié pour l'essai |
| Références de base | `acl_fonctions` `8325ba70…` (après 2a : `dc43dfd1…`) ; 45 memberships `5de1c4ea…` ; 57 tours, 3 qualifications, séquence 88 | relevés de SECURITY le 28/11 |

Deux documents C5, l'avenant v1.3 et le contrat unifié v1.2 r2, ont été lus par SECURITY. Ils sont postérieurs au manifeste et **non ratifiés au sens du manifeste** (ESSAIS §1.2).

## 4. Décisions gelées ou faisant autorité
- Ordre d'application : L1, puis essais annulés (2a, 2b, 2d, C5-T3), puis 2a, 2b, 2d, 1 bis, preuves et E1-13, fixtures SYNTH-E2, puis L6 à L9. Aucune nuit entre 2a et 1 bis (CONSOLIDE §5 ; ESSAIS §11).
- Ordre des GO : G0 (L0′) et G1 (fait), puis G1′, G1″ (E0), G2 à G5 (essais), G6 à G9 (applications), G10, et G11 (L6, suspendu) (ESSAIS §11).
- Chaque étape demande son propre GO de Kris. Une étape n'autorise jamais la suivante (P2A §0 ; E0 §5).

## 5. Qualifications acquises
- G1 conforme, annulation démontrée (bloc DO unique).
- W3 / C4 acquis avec réserves, pour L2 à L5.
- Pilote v2.4.1 qualifié techniquement (banc 202/202, non rejoué par SECURITY ; « pas une validation du contrat C5 »).
- Simulations en lecture seule (empreintes attendues de 2a, 2b, 2d, 2d-bis et 1 bis) : **aucune n'est une démonstration**, puisqu'aucun essai n'a été exécuté à part G1 (ESSAIS §0, « aucun résultat n'est encore démontré »).

## 6. Travaux restants (déclarés par SECURITY)
- **CORE** : protocole 2e corrigé ; L6 r6 (7 points) ; préparation de 2a-ter (retrait de `carnet_oublier(4)` à `service_role`) ; règle (c) du dossier conducteur v2 ; ajout des cas demandés au corpus inédit ; manifeste v2 des pièces C5 ; résultat d'E0 (RECONCILIATION §7 ; ESSAIS §1.2).
- **MEMORY** : R-M5 et R-M6 à re-soumettre en diff ; R-M7 dans le banc (COMPLEMENT_C).
- **Documentaire** : `DISPONIBILITE_EOS_RECETTE_v2` avant tout GO d'usage lié à 2d ; déclarations « aucun usage actif » avant l'application de 2d-bis.

## 7. Dépendances
- E0 avant 2b, 2d, C5-T3 et 2d-bis. 2a v3 après E0 et après le relevé commun conforme.
- 1 bis après l'application de 2a, 2b et 2d. Fixtures SYNTH-E2 seulement après 1 bis et T8c.
- L6 après C5-T3 relu, les applications 2a, 2b, 2d et 1 bis, le rôle D3 créé après son propre essai, et une mesure de la chaîne conversationnelle avec le conducteur.
- P2-a Cloud après l'étape `callerIds` close et C-1 à C-3, notamment la confirmation du tarif par Kris (C-3).

## 8. Blocages
**Bloquants pour la Recette ou la suite technique**
1. L6 refusé puis suspendu (7 corrections, chaîne conversationnelle non mesurée) : bloque L7 à L9, donc la clôture de C4 et de C5.
2. Protocole 2e non ratifié (C-2e-3).
3. Scénario E2a non ratifié : prérequis C2 (R2-6), C4 et C5 « arbitrés », GO par nuit (COMPLEMENT_C §5).

**Bloquants avant les comptes réels ou la production** (Recette acceptée) :
- **R-S1** : DML direct de `service_role` sur les tables d'ordre ;
- **R-S2** : rien ne lie un tour au sceau Fanzone ;
- **R-V1** : attestation écrite de Kris sur l'absence d'identifiants EOS sur le VPS Fanzone ;
- rotation des secrets en clair déjà exposés ;
- procédure d'effacement légitime ;
- profil de production du lot 2e.

## 9. Autorisations en vigueur
- **Autorisables sur GO distinct de Kris** : E0 ; puis, dans l'ordre, les essais annulés 2b, 2d v2, C5-T3, 2d-bis et 2e (protocole corrigé) ; `callerIds` de P2-a.
- **Non autorisés** : P2-a Cloud ; toute application persistante sans essai conforme et sans GO ; toute nuit ; tout appel Cloud ; toute fixture avant la fin de L5 ; toute modification de `service_role` avant L7 ; toute modification du moteur ou du pilote ; tout déplacement de `phase_a` (CONSOLIDE §7 ; RECONCILIATION §7).
- Aucune ancienne autorisation n'est un GO général (mandat §6).

## 10. Opérations suspendues, opération à moitié faite
- Aucune opération à moitié faite dans les pièces lues. G1 : annulation démontrée et état initial relu par une session indépendante. Les essais préparés n'ont pas été joués [D].
- Lot A de Fanzone : clôturé ; retour arrière prêt, non activé [D].
- E0 : son exécution est [I]. Si E0 a été joué sans restitution, il faudrait vérifier `to_regclass('public.zz_e0_temoin')` (pire cas nommé : table témoin validée, accessible par l'API de Recette). Question à CORE.

## 11. Préalables C1 à C5 de la lecture `memoire` E1 (EX-1B §13, A-2)
- Les verdicts du 28/11 lus ici **ne disent pas** quels préalables s'appliquent à une lecture seule A1. **A-2 reste ouvert.**
- Indices [D] :
  - COMPLEMENT_C rattache explicitement C2 (R2-6), C4 et C5 au scénario **E2a** (nuits, écriture) ;
  - P2A §2 décrit le verrou de lecture du conducteur v0.3.2-mem : lecture seulement si `memoire_e1 = true`, une session `s-e1-*`, et un tour et un jeton authentifiés ; sans identité, `data_autorisee` est faux ;
  - aucun des verdicts lus ne traite C3 (ROLES_08) ni C1.
- **Point nouveau à faire arbitrer** : 1 bis fait passer la vue `mnemo_v_tours` de 40 lignes à 0. Les 40 lignes actuelles viennent toutes de membres synthétiques (`SYNTH-CORE-MEM-*`, `SYNTH-MEM-R2-*`, `SYNTH-MEM-R2G-*`) (ESSAIS §6.1). Si le jeu de lecture de l'Alpha A1 (EX-1B A-4) dépend de cette vue ou de ces comptes, 1 bis le modifie. Le rôle de la vue (entrée des nuits ou voie de lecture) est [I].

## 12. Ce qui conditionne l'Alpha A1 côté SECURITY
1. **Conducteur en recette** : `callerIds` puis P2-a Cloud, chacun sur GO distinct. P2-a n'est pas autorisé aujourd'hui. Il « ne mesure ni la qualité, ni C5, ni la mémoire ».
2. **Lecture `memoire`** : préalables C1 à C5 non précisés pour une lecture seule (A-2) ; effet de 1 bis sur le jeu de lecture (§11). S'y ajoute E-2 (contrat v0.4, D-046), hors SECURITY.
3. **Aucune écriture durable en A1** : cohérent avec L6 suspendu. A1 ne dépend ni de L6 ni de L7, sauf si son périmètre change.
4. **Comptes réels** : si A1 utilise des comptes réels, ce qui est [I] et revient à Kris, R-S1, R-S2, R-V1, la rotation des secrets et l'effacement légitime deviennent bloquants.
5. **Production** : CS-2 bloque toute migration de production issue de NILS FACTORY tant que le lot C n'est pas appliqué. A-bis, s'il n'est pas appliqué, reste l'exposition de données personnelles ouverte.

## 13. Prochaine action utile
1. Kris : décider de l'exclusion AL-5 (§0.3) et autoriser, ou non, la reprise du lot 1b-D sur `QUALIFICATION_R3_v1_1` (fenêtres) et sur `ETAT_CHANTIER_SECURITY`.
2. Session SECURITY : répondre aux questions ci-dessous.
3. Kris : GO E0, s'il ne l'a pas déjà donné. CORE : restitution d'E0.

## 14. Questions à la session SECURITY
- **Q-SEC-1** : le lot A-bis (licences lisibles par les visiteurs) est-il appliqué en production ? Sinon, à quelle place du backlog est-il, et sous quelle condition ?
- **Q-SEC-2** : `club.mes_golfs(text)` est-il couvert par le lot A ? Si non, quel est son état (bloqué depuis le 25/11 ?) ; même question pour `nils_calendrier` et pour le prérequis H4.
- **Q-SEC-3** : contenu exact de S+1 (CS-1) et de B4 (CS-3). B4 fait-il partie du lot B ?
- **Q-SEC-4** : quels préalables C1 à C5 s'appliquent à une **lecture seule** `memoire` en A1 ? (A-2.)
- **Q-SEC-5** : le lot 1 bis modifie-t-il le jeu de données lisible par la lecture E1 de l'Alpha ?
- **Q-SEC-6** : R-S1, R-S2, R-V1 et la rotation des secrets bloquent-ils l'Alpha A1, si A1 reste sur EOS Recette avec des comptes de test ?
- **Q-SEC-7** : `RECONCILIATION_V5` §6 peut-il rester lisible par toutes les sessions, alors qu'il décrit des cas d'un corpus de banc ?
