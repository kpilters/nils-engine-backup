# EX-1B — MEMORY : extrait pour la fiche de chantier (F01-R-1b, lot B)

- **Mission** : F01-R-1b, lot B (MEMORY). GO 0. Délégation de ZEUS à ATHÉNA, 29/11/2026. Version 1.
- **Nature** : extraits factuels pour la fiche de ZEUS (mandat §4). Aucune recommandation d'architecture, sauf les points signalés « à arbitrer ».
- **Notation** : S = `G:\Mon Drive\NILS SHARED`, M = `S\03_MEMORY_PROGRESSION`, F = `M\C4_C5_finalisation`, SEC = `S\06_SECURITY`. [V] vu par ATHÉNA (Read ou Glob), [D] déclaré par la source citée, [I] inconnu.
- **Préalable** : **aucune `PASSATION_MEMORY_2026-11-28.md`** (EX-00 §2.1). MEMORY reste « à qualifier » (mandat §6). Aucune base, aucun W3 ni aucun n8n n'a été consulté : tout l'état « en base » est **[D]**.
- **Déclaration RC-DP** : aucune donnée personnelle, aucun secret, aucun contenu scellé, aucune consigne recopiée. Les comptes cités sont synthétiques (`SYNTH-*`). L'identifiant du projet EOS Recette n'est pas reproduit.

## 0. Sources lues (fenêtres)

| # | Fichier | Lignes lues | Contrôle RC-DP |
|---|---|---|---|
| 1 | `M\R2_verification_etat_reel_et_incident_2026-11-26.md` | 1-5, 11-21 | 1 occurrence `service_role` (l. 8) : lignes 6-10 exclues |
| 2 | `M\PREUVES_CORE_remise_etat_initial_R2_2026-11-27.md` | 1-14, 25-27 | `service_role` l. 17 et 22, dont un « `service_role =` » l. 17 ; une suite de 7 chiffres ou plus, non localisée : lignes 15-24 exclues |
| 3 | `M\NOTE_MEMORY_CORE_etat_initial_R2_vs_R2G_2026-11-27.md` | 1-2, 8-11 | `service_role` l. 5 : lignes 3-7 exclues |
| 4 | `M\CLOTURE_R2_refus_ferme_ralliement_R2G_2026-11-27.md` | entier | 0 |
| 5 | `M\R2G_BILAN_FONCTIONNEL_7_nuits_pour_SECURITY_2026-11-27.md` | 1-112, 126-140 | `service_role` l. 115, 122 et 123 : lignes 113-125 exclues ; une suite de chiffres (tours synthétiques) |
| 6 | `M\BILAN_MEMORY_avant_beta_v1.md` (25/11) | entier | 0 |
| 7 | `M\E2_FEUILLE_DE_ROUTE_OPERATIONNELLE_memoire_durable_et_progression_2026-11-27.md` | 1-125, 131-202 | `service_role` l. 128 : lignes 126-130 exclues |
| 8 | `F\ADDENDUM_03_C4_VERDICT_W3_FINAL_2026-11-28.md` | 68-158 (l. 1-120 déjà lues en 1a) | mot « secret » et `service_role` en mots-clés seuls ; 0 motif de valeur (`clé : valeur`, `eyJ`) |
| 9 | `F\DECLARATION_MEMORY_absence_usage_actif_lot2d-bis_2026-11-28.md` | entier | mot « secret » l. 28 (« 72 fichiers secrets non lus ») ; 0 motif de valeur |
| 10 | `F\06_DEPENDANCES_CORE_et_corrections_documentaires_2026-11-28.md` | entier | `service_role` l. 15, nom de rôle ; 0 motif de valeur |
| 11 | `SEC\INTEGRATION_MNEMO_E1\v2\VERDICT_SECURITY_CONSOLIDE_C4_C5_PLAN_L0_L9_2026-11-28.md` | 1-173 | 23 mots-clés (nom de rôle `service_role`, mot « secret ») ; 0 motif de valeur ; 2 suites de chiffres (identifiants de tours synthétiques) |
| 12 | `SEC\VERDICT_SECURITY_FINAL_cloture_recette_fonctionnelle_R2G_et_conditions_integration_Mnemo_2026-11-27.md` | 1-160 | `service_role` l. 112, 134, 141 et 142, nom de rôle ; 0 motif de valeur |
| 13 | Contrat commun R4/AIG v2 (`S\08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\…_v2_CONSOLIDE.md`) | 295-326, 420-429 | mot « token » l. 458, hors fenêtre |
| — | `K\PLAN_IMPORT_NILS_ENGINE_v3_2.md` (local) | 44-113 | local, hors G: |

**Écart de méthode motivé (à valider par ZEUS)** : pour les fichiers 8 à 12, j'ai lu des lignes qui contiennent le **nom de rôle** PostgreSQL `service_role` ou le **mot** « secret ». Avant chaque lecture, un comptage a confirmé l'absence de tout motif de valeur (`(secret|service_role|token|password|mot de passe)\s*[:=]\s*\S`, `eyJ…`, `-----BEGIN`). Je l'ai fait parce qu'exclure ces lignes vidait les verdicts de leur substance (priorités 2 et 3). Je n'ai vu aucune valeur. Les fichiers 1 à 7 ont été lus avec exclusion stricte des fenêtres.
**Volume** : 13 fichiers de G: au lieu d'une dizaine. Les fichiers 11 et 12 relèvent du lot 1b-D, mais ils sont indispensables aux priorités 2 et 3. Les fichiers `F\01…05`, les ADDENDUM_01 et 02, les mesures, les journaux, les `.json` et les `.txt` de résultats n'ont pas été lus (chemin seul).

---

## 1. Dernier état vérifié

| Objet | État | Source |
|---|---|---|
| R2 (comptes `SYNTH-MEM-R2-A/B`, EOS Recette) | **« Gelé en l'état »** le 27/11 (décision de Kris, 08:07). Refus fermé démontré, ré-admission **non** démontrée. Nuit 7 de R2 non jouée, sept nuits non rejouées. Journal R2 : 31 lignes (dont 17 d'audit de la phase A, conservées). 2 oublis. 1 attente (tour 54) **laissée en place comme preuve, avec une expiration le 11/12/2026**. 16 tours (ids 41 à 56), empreinte inchangée | [D] CLOTURE_R2 §3-4 ; confirmé par la relecture SECURITY du 27/11 (« Journal R2 31 lignes, inchangé ; attente 54 intacte ») [D] verdict final R2G §3 |
| R2G (`SYNTH-MEM-R2G-A/B`) | **Recette fonctionnelle CLÔTURÉE, CONFORME AVEC RÉSERVES** (SECURITY, 27/11). 7 nuits, 88 tours, 5 carnets, 15 appels au modèle. Idempotence ratifiée. Réserves R2-1 à R2-15 | [D] verdict final R2G §1, §4 et §8 |
| W3 (C4) | **« ACQUIS AVEC RÉSERVES NOMMÉES »**, prononcé par SECURITY (28/11, contrôles vers 02:50) : voir §5 | [D] VERDICT_CONSOLIDE §0 |
| Moteur, pilote, banc | Moteur v0.2.3 (`06ec31b7…`), D0-v1, pilote v2.4.1, banc 202/202 : « inchangés » au 28/11 | [D] 06_DEPENDANCES §3 ; VERDICT_CONSOLIDE (en-tête) |
| Base au 29/11 | Aucun relevé postérieur au 28/11 vers 02:50 | [I] |

## 2. Dernière action

- Dernier dépôt MEMORY daté : ADDENDUM_03 (28/11), puis la DECLARATION 2d-bis (28/11, « aucun usage actif identifié » de `s_memory.reinitialiser()`) [D].
- MEMORY déclare : « MEMORY se met en attente du verdict SECURITY, des arbitrages CORE et du GO opérationnel » [D ADDENDUM_03 §9].
- Dernière action de MEMORY **en base** : la nuit 7 de R2G (27/11), puis des relevés en lecture seule [D]. Aucune écriture MEMORY n'est déclarée le 28/11 [D].

## 3. Versions

| Composant | Version, empreinte | Statut |
|---|---|---|
| Candidat Mnémo | v0.2.3 rév. B, `06ec31b774cc9a4cbdc7965dc03fe88612bf2965587b8a2fbca2e86df3cfc59b`, sur W3 `C:\NILS\mnemo\v0_2_3\` | [D] |
| Pilote R2G | v2.3 `9c6a447a9cfebfe0293fd0a6a8ef7f145d2c15ec88ae11354879e23abf082f79` ; manifeste v2.3 `f653add2…cf03a` | [D] bilan R2G §10 |
| Pilote courant | v2.4.1 ; banc 202/202 (« non-régression du pilote, pas validation du contrat C5 ») | [D] VERDICT_CONSOLIDE L8 |
| Pilote v2.5 | jalon futur (nouveau manifeste) : condition de la variante N-B | [D] |
| `phase_a_longitudinal.py` | `9ec704c0…bff1a`, 5 copies, **inchangé** ; statut « historique, ne plus lancer » | [D] ADDENDUM_03 §4 |
| Modèle | Gemma 4 31B (Ollama Cloud), consigne c2, retenu par Kris | [D] BILAN avant bêta |
| SQL carnet | R2 v3.4 rév. C appliqué en EOS Recette, plus la policy `carnet_a_confirmer_lecture` (correctif du 27/11) | [D] bilan R2G §7 pt 4 |
| Sauvegarde de la phase A de R2 | `S\01_CORE\R2_v3_4_revC_APPLIQUE\RESTAURATION_R2_etat_phase_A_avant_remise_2026-11-27.sql`, sha256 `65fa659c…3d88`. **Sauvegarde, pas une opération** | [D] PREUVES_CORE §2 ; chemin [V] |

## 4. Décisions gelées ou faisant autorité

- Le bloc mémoire de consigne E1 v2 et D0-v1 sont « gelés » [D E2_FEUILLE §1.1].
- Décisions de Kris :
  - 26/11 : état R2 conservé, « pas de rejeu, pas de retour arrière » [D R2_verification l. 3] ;
  - 27/11, 08:07 : le tour 51 n'est pas une demande d'oubli, la procédure S2 de ré-admission est **caduque** et R2 est gelé [D CLOTURE_R2] ;
  - activation de Mnémo **manuelle, nuit par nuit**, la tâche 23 h 45 restant hors service [D].
- SECURITY (28/11) :
  - N-A retenu, N-B refusé, **GO L0 refusé** et remplacé par L0′ (document seul) ;
  - 8 arbitrages C5 ratifiés, avec les amendements A-1 à A-7 ;
  - ordre L1 → essais annulés → 2a → 2b → 2d → 1 bis → … → L9 [D VERDICT_CONSOLIDE §0 et §5].
- Statut de gel de `CONTRAT_MEMORY_R2_v3_4.md` et des contrats C5 : [I], comme dans EX-01 §2.3.

## 5. Qualifications acquises

| Qualification | Statut | Source |
|---|---|---|
| Recette R2G (huit critères fonctionnels) | **Exécutée**, clôturée conforme avec réserves | [D] verdict final R2G |
| Idempotence des écritures nocturnes | **Ratifiée** sur preuve d'état | [D] idem §4 |
| W3 / C4 | **Ratifié « acquis avec réserves nommées »**. Correspondance des réserves ci-dessous | [D] VERDICT_CONSOLIDE §1 |
| E1 lecture (M1 à M4 : lecture liée au tour, login dédié, 42 contrôles d'isolation) | Acquise selon MEMORY ; registre §8 : `memoire` « intégrée (lecture E1) », « recette E1 » | [D] E2_FEUILLE §1.1 ; contrat v2 l. 299 [V] |
| Recette EOS R1 (24/24), durée (8 × 20 nuits, 0 violation) | Exécutées (25/11) | [D] BILAN avant bêta |
| Neutralisation de `phase_a` | **Préparée, non exécutée** | [D] |
| Scan W3 v3 | Exécuté ; verdict brut `INCOMPLETE` conservé (seule cause : `.deleted`) | [D] |
| Lot E2-M0 (spécifications E2a et E2b) | **Proposé**, non lancé | [D] E2_FEUILLE §7 |

**Ratification de « W3 acquis avec réserves R-1 à R-8 »** (priorité 2). Elle est **prononcée en substance**, mais la numérotation de SECURITY diffère de celle de MEMORY :

| MEMORY (ADDENDUM_03 §3) | SECURITY (VERDICT_CONSOLIDE §1.2) | Verdict |
|---|---|---|
| R-1 `.deleted`, R-2 72 fichiers de secrets non lus, R-3 réanalyse, R-4 inventaire plafonné, R-5 extensions, R-6 console v2 | **R2** « exclusions W3 » | **ACCEPTÉ**. `.deleted` devient une réserve nommée ; le nom du fichier par Kris est **facultatif** |
| R-7 texte SQL des `o1` | **R1** | **ACCEPTÉ**, non prouvé au niveau du texte. Condition : relever `calls`, `stats_reset` et `dealloc` à chaque GO |
| R-8 appels dynamiques hors W3 (Fanzone, `chat-analyse`) | **R4** | **FERMÉ** |
| — | **R3** anciens appelants `phase_a`, `mnemo_kit` | ACCEPTÉ (neutralisé côté serveur, après L2) |

Trois nuances :
- (a) la proposition MEMORY ne nomme que « R-1 à R-6 » (ADDENDUM_03 §7) ; R-7 et R-8 sont des conditions données à CORE ;
- (b) SECURITY parle de « C4 / W3 (R1 à R4) » : **une même étiquette (R1, R2…) désigne des risques différents chez MEMORY (R-n) et chez SECURITY (Rn)**, et les R2-n de la recette R2G forment encore un troisième jeu ;
- (c) « acquis avec réserves pour L2 à L5 dès aujourd'hui ; sa signature de clôture suit L7 » [D L9]. C4 n'est donc **pas clos**.

Le point M-2 de EX-01 est **levé pour la ratification**. L7 reste bloqué par L6.

## 6. Travaux restants

- **MEMORY** : lot E2-M0, qui comprend le dossier de cas E2a-1 à 9 et E2b, le relevé de couverture de `carnet_oublier`, le cahier des charges du pilote v2.4 et la consigne E2a non intégrée [D E2_FEUILLE §7]. S'y ajoutent les lignes Hermes **préparées, non écrites** [D 06_DEP §3].
- **CORE** (attendu par MEMORY) : 9 arbitrages (définition des 270 entrées, origine des `o1`, `op_idx`, empreinte, producteurs, `nils_tour_qualifier_conducteur`, tours sans fiche, M1-32, fixtures communes) [D 06_DEP §1] ; contrat d'identité de la fiche (E2-0) ; C2 (R2-6) ; C5.
- **Documentaire** :
  - L0′ (note « historique, ne plus lancer ») ;
  - `DISPONIBILITE_EOS_RECETTE_v2`, à publier avant tout GO d'usage lié à 2d [D VERDICT_CONSOLIDE L4] ;
  - correction de `DISPONIBILITE…MEMORY_NPE_v1` (l. 13, 14 et 29) ;
  - avenant au journal de convergence de R2, à fusionner « quand Kris lève la suspension » [D CLOTURE_R2 §4].

## 7. Dépendances

- **Amont de MEMORY** : CORE (E2-0, C2, C5, résolution de cible, exclusion de lecture jusqu'à la nuit, règle de portée) ; JEV (`oubli_demande`, M5) ; Fanzone (source de la fiche) ; SECURITY (C3/ROLES_08, ratifications) ; Kris (GO par nuit et par appel Cloud, accès VPS) [D E2_FEUILLE §3-4].
- **Aval** : NPE dépend de E2b, et non l'inverse [D].
- **Contrat R4/AIG v2 §8** : `memoire.lire`, « opérations par propositions » [V l. 299].

## 8. Blocages

**Blocages réels**
1. **Passation MEMORY absente** (M-1) : bloque le classement « prêt ».
2. **E-2 (CORE)** : « contexte mémoriel (C) non câblé dans le conducteur » v0.4.0-cand [D LISEZMOI v0.4, via EX-01 §1.3]. Il bloque `memoire` en lecture dans A1 **avec v0.4** (voir §13). Arbitrage de Kris (contrat v0.4 gelé).
3. **Préalables d'intégration C1 à C5** du verdict final R2G (§7), non levés à ma connaissance [I]. C3 (ROLES_08 avec MEMORY présent) est déclaré ouvert [D §6].
4. Pour E2 (hors A1) : source de la fiche côté Fanzone, C5, C4 côté n8n et VPS, R2-1, contrôle Hermes sur W3 non vérifié [D E2_FEUILLE §5].
5. Blocages SECURITY du 28/11 qui touchent la base MEMORY : variante B non redéposée (bloque L2), verrou `_compte` à retirer de 2d (bloque L4), L6 sans dossier SQL [D §6.1].

**Non bloquants pour A1** : R-1 (`.deleted`) ; la ratification W3, désormais prononcée.

## 9. Autorisations

- **Aucun GO MEMORY en cours n'est documenté** [D ADDENDUM_03 §9 ; I pour le 29/11].
- Rappel (mandat §6) : les GO du 27/11 (nuits R2G, policy) sont **consommés**. Une ancienne autorisation n'est jamais un GO général.
- VERDICT_CONSOLIDE §7 n'autorise pas : application persistante sans GO distinct, nuit, appel Cloud, fixture avant la fin de L5, modification du moteur ou du pilote, déplacement de `phase_a`.
- Verdict final R2G : C7, GO Cloud distinct de Kris même pour du synthétique ; aucune donnée réelle.

## 10. Opérations suspendues

| Opération | État | Reprise |
|---|---|---|
| R2 : nuit 7, rejeu, ré-admission (S2) | **Gelés ou caducs** par décision | Aucune reprise prévue |
| Retour arrière consolidé R2 du 26/11 | **Non rejoué**, par décision de Kris | Aucune |
| Purge des 17 lignes d'audit de la phase A (`carnet_journal`) | Conservées | « Sur demande de SECURITY » [D PREUVES_CORE §1] |
| Avenant au journal de convergence R2 | Non fusionné | À la levée de la suspension par Kris |
| Neutralisation de `phase_a` (N-A, note L0′) | Préparée | Document seul, AUTORISABLE ; statut du GO [I] (M-5) |
| Nuits Mnémo E2 | Non commencées | GO par nuit, après la séquence SECURITY → E2-0 → C4/C5 → R2-1 |
| Écritures Hermes (registre, journal) | Préparées, non écrites | Voie autorisée, CORE |

## 11. Opération à moitié faite ? (priorité 1, condition d'arrêt §7)

**Réponse : sur pièces, aucune opération n'est laissée à moitié faite sur R2 ni sur R2G. Le constat est [D] : aucune vérification en base n'a été faite.**
- **Incident du 26/11** (application non atomique) : l'état final a été vérifié conforme aux candidats, en lecture seule. Kris a décidé « état conservé, pas de rejeu, pas de retour arrière ». MEMORY écrit : « la conformité de l'état final ne prouve pas l'atomicité » [D l. 19]. Une règle permanente en découle : bloc unique (R2-7). L'incident est **consigné et clos par décision**, et l'état n'est pas intermédiaire. Limite : lignes 6 à 10 non lues (§0).
- **Remise du 27/11** : « faite, en une seule transaction avec contrôles bloquants (aucun écart, validée) » [D PREUVES_CORE §1]. Seul résidu voulu : le journal de 17 lignes.
- **R2G** : clôturé ; état final relu par SECURITY « sans écart ».

**Trois points à surveiller, qui ne sont pas des conditions d'arrêt en l'état :**
1. **Attente R2 du tour 54, expirant le 11/12/2026.** Si l'expiration agit en base, l'état « gelé » de R2, à préserver (C8), changera seul. Le mécanisme est [I].
2. **Chronologie entre la remise (27/11 vers 01 h) et la clôture de R2 (08:07)** : après la remise, les carnets R2 étaient à 0. Or la clôture montre des carnets R2 remplis (A/F1 v9, A/F3 v4) et un journal de 31 lignes. Les écritures intermédiaires sont donc [I] dans mes sources. Je n'y vois pas d'opération ouverte, mais la séquence n'est pas reconstituée.
3. **28/11, côté CORE** (G1 et suivants sur EOS Recette) : hors lot B. Seul G1, essai annulé conforme, est documenté (EX-01 §1.1).

## 12. Prochaine action utile

1. MEMORY dépose `PASSATION_MEMORY_2026-11-28.md` (questions Q-M ci-dessous).
2. Kris arbitre E-2, qui conditionne `memoire` en lecture dans A1.
3. SECURITY et CORE disent quels préalables C1 à C5 s'appliquent à une **lecture seule** A1.
4. Le lot E2-M0 (0 $, aucune base) peut avancer en parallèle s'il est mandaté. Il n'est pas sur le chemin de A1.

## 13. Ce que l'Alpha A1 exige de `memoire` en lecture E1 (priorité 3)

**Exigences tirées des sources** :
- **Périmètre A1** (plan v3.2 §4, [V] local) : « `memoire` en lecture » ; **exclu** : « toute écriture durable ». Critère : seuils du contrat v2 tenus, sans violation critique.
- **Registre §8** : `memoire.lire` ; intégrée, avec la mention « lecture E1 » ; qualifiée « recette E1 » [V l. 299]. Le banc AIG compte les aiguillages non demandés vers `memoire` [V l. 425].
- **Verdict final R2G §7, étape E1** : « le conducteur lit les carnets (**compte + fiche courante**) sous le rôle de lecture. Aucune écriture par lui. Contrôle : mêmes résultats qu'avant, aucune ligne vue en trop ni en moins ». Préalables affichés « avant le premier branchement » : C1 (EOS Recette, comptes `SYNTH-*` ou comptes de test retenus par écrit par Kris), C2 (R2-6), C3 (ROLES_08 et lignes visibles sous le vrai login), C4 (R2-5), C5 (qualification vérifiable). Permanentes : C6, C7 et C8 [D].
- **Règles d'usage pour le conducteur** [D verdict final R2G §2.2] :
  - le jour même, le fil de session prime sur le carnet ;
  - « oublier » se promet comme « je n'utiliserai plus… », jamais comme « effacé » ;
  - lire le compte **et** la fiche ;
  - la version d'un carnet n'est pas un signal de contenu.
  - En E1, « oublie ça » ne vaut que pour la conversation [D E2_FEUILLE §0].

**Incohérences à arbitrer, signalées sans les trancher** :
- **A-1** : A1 inclut le « conducteur v0.4 » **et** `memoire` en lecture. Or CORE déclare l'écart E-2 (« contexte mémoriel non câblé » dans v0.4.0-cand). La lecture E1 intégrée est celle du conducteur gelé v0.3.2-mem [D EX-01 §1.2]. **Risque de régression** : passer à v0.4 sans E-2 retire `memoire` du périmètre A1. Arbitrage de Kris, sur proposition de CORE. Contrat v0.4 gelé : pas de modification par ATHÉNA.
- **A-2** : les préalables C2, C4 et C5 visent l'écriture. Leur application à une lecture seule A1 n'est **pas précisée** par SECURITY. C1 et C3 s'appliquent manifestement. Le choix reste « ouvert », à arbitrer par SECURITY.
- **A-3** : « aucun chemin câblé n'écrit la fiche sur un tour » [D E2_FEUILLE §1.2 pt 1]. Pour A1, sur des comptes de test, la lecture « fiche courante » ne fonctionne qu'avec des tours synthétiques qui portent une fiche. À confirmer par CORE.
- **A-4** : A1 exclut les nuits Mnémo. Les carnets lus en A1 sont donc **statiques** (état R2 et R2G, ou fixtures). Les fixtures SYNTH-E2 sont interdites avant la fin de L5 [D VERDICT_CONSOLIDE §5]. Le jeu de données de lecture de A1 reste à désigner (comptes R2G ? autres comptes de test ?). La question est ouverte.

## 14. Risques de régression

1. Perte de `memoire` en lecture en passant de v0.3.2-mem à v0.4 (E-2).
2. Altération de R2 et de R2G, preuves à préserver (C8) : par l'expiration de l'attente du tour 54, par une remise via `reinitialiser()` (qui deviendra inexécutable après 2d) ou par des fixtures.
3. Déplacement ou modification de `phase_a` : le pilote refuserait de démarrer (manifeste) [D §2.2].
4. Fenêtre de l'ancienne voie d'oubli jusqu'à L2, et frontière d'oubli jusqu'à L3 : aucune nuit avant L3 [D].
5. Confusion des numérotations de réserves (R-n, Rn, R2-n) dans le plan de reprise.
6. Lecture de la fiche seule, sans `_compte` : la préférence de B disparaîtrait [D].

## 15. Questions à MEMORY (format court)

- **Q-M1** : Déposez `PASSATION_MEMORY_2026-11-28.md`, avec les rubriques 4, 10 et 11 en priorité.
- **Q-M2** : Quelle est la chronologie exacte des écritures R2 entre la remise (27/11, vers 01 h) et la clôture (08:07) ? Une opération reste-t-elle ouverte ?
- **Q-M3** : L'expiration de l'attente R2 du tour 54 (11/12) modifie-t-elle la base ? Faut-il une action avant cette date pour préserver R2 (C8) ?
- **Q-M4** : Quel jeu de carnets la lecture A1 doit-elle utiliser ? Une pièce montre-t-elle la lecture E1 **compte + fiche** dans le conducteur (E1-14) ?
- **Q-M5** : MEMORY prend-il acte de la correspondance R-1…R-8 → R1…R4 de SECURITY (§5) ?
- **Q-M6** : Un GO est-il en cours le 29/11 (L0′, E2-M0, nuit) ? Réponse attendue : « aucun », ou la liste.

## 16. Questions aux autres chantiers (pour ZEUS)

- **CORE** : E-2 est-il câblable sans toucher au contrat v0.4 gelé ? (Lien avec C-3 de EX-01.)
- **SECURITY** : quels préalables C1 à C5 s'appliquent à une lecture seule A1 ? (A-2.)
