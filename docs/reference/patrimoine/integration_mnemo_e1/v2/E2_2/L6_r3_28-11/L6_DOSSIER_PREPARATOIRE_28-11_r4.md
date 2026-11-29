# DOSSIER PRÉPARATOIRE L6 — r2 (CORE, 28/11/2026, après verdict SECURITY `cc16cfc1…`)

**Statut : PRÉPARATION. L6 reste SUSPENDU.** Rien n'est appliqué, rien n'est essayé, rien n'est ratifié. Remplace `L6_DOSSIER_PREPARATOIRE_28-11.md` (`7de31d54…`, conservé). Ne rouvre ni W3 ni Fanzone. Aucun appel modèle, aucune exécution en base : les relevés cités sont des SELECT du 28/11 et des calculs de simulation en lecture seule.
**Application de L6 : suspendue tant que la chaîne conversationnelle (conducteur + JEV + CORE) n'est pas validée par une mesure avec le conducteur** (verdict §10 ; chantier conducteur, voir livrable dédié).

## 1. Pièces
| Pièce | Fichier | Empreinte (préfixe) | Retour arrière |
|---|---|---|---|
| P1 `nils_tour_inscrire_portee` | `L6_EBAUCHE_SQL_NON_APPLIQUE_NON_RATIFIE_r3.sql` | e4370a2fa1b830ab… | DROP FUNCTION |
| P2 `nils_ordre_appliquer` (A-6) | idem ; corps actuel `e5fe99d0…` -> nouveau `866f64a8…` | idem | corps `e5fe99d0…` |
| P3 `objectif_declarer` 7 arguments, **D1 réellement implémentée** | idem | idem | DROP FUNCTION (7 arguments) |
| Rôle `nils_engagement_proprietaire`, droits, **politiques RLS**, propriété, EXECUTE | `L6_ROLE_ET_DROITS_nils_engagement_proprietaire_EBAUCHE_r3.sql` | 0f44aa561e60cc88… | section E du fichier |
| P4 réservation du préfixe « _ » | **sorti de L6** : lot 2e, `LOT2e_ESSAI_ANNULE_prefixe_reserve_NON_LANCE.sql` | voir manifeste | DROP CONSTRAINT |
Analyse syntaxique SQL et PL/pgSQL des trois fichiers par le parseur PostgreSQL : sans erreur. Aucune exécution.

## 2. Corrections du verdict SECURITY §10 — où elles sont traitées
| # | Point du verdict | Traitement r3 | Statut |
|---|---|---|---|
| 1 | P3 ne portait pas D1 (le fichier hashé était l'ancienne P3 ; la « P3 révisée » n'était que dans r2) | P3 r3 : clé = identité ; contenu **remplacé** (pas fusionné) ; date de création conservée ; `revise_le` ; `revision+1` ; même contenu que la dernière valeur appliquée = `doublon` (rien écrit) ; reprise après oubli = `revision 0` ; une révision ne lève jamais la frontière d'oubli | écrit, non essayé |
| 2 | Droits insuffisants pour `FOR SHARE`/`FOR UPDATE` | `UPDATE (fiche_id)` ciblé + politique `USING (true) WITH CHECK (false)` pour le rôle dédié (verrouille, ne modifie jamais) ; P1 : `UPDATE (fiche_id)` + politique `WITH CHECK (fiche_id is not null)` | écrit, non essayé |
| 2 bis | **Fait nouveau établi en lecture seule** : RLS active sur les 8 tables touchées ; registre, évènements, qualifications et comptes supprimés n'ont **aucune** politique (propriétaire seul) ; `nils_ordre_appliquer` est INVOKER | le rôle dédié a besoin de **15 politiques** (+1 pour P1) en plus des GRANT ; `EXECUTE` sur `nils_ordre_appliquer` à lui accorder ; la liste « droits minimaux » du dossier d'origine était donc incomplète au-delà des verrous | à soumettre à SECURITY |
| 3 | `get diagnostics` d'un compteur dans un booléen | variable entière `v_n` ; valeurs 0/1 testées explicitement (note : l'ancienne surcharge à 4 arguments utilise le même idiome ; elle n'est pas modifiée) | écrit |
| 4 | `maj_par = session_user` présenté comme provenance | commentaire explicite : login SQL de connexion, **pas** la provenance applicative ; chaîne de traçabilité = évènement du registre + ligne du tour + qualification ; ligne de journal `engagement` sans valeur | écrit ; R-S2 maintenu |
| 5 | P2 à essayer avec ABA-1/2 avant/après | corps inchangé par rapport à r2 (md5 `866f64a8…`, vérifié par SECURITY) ; ABA-1/2 et T3-h.1..4 à jouer avant et après | à essayer |
| 6 | P1/P4 cohérents | P4 devient le lot 2e distinct, avec essai annulé préparé ; P1 inchangé hors droits | fait |

## 3. Réponses aux arbitrages D1–D4 et Q1–Q3
- **D1** : voir ligne 1. Séquence A→B→A (REV-4) : création `revision 0`, B `revision 1`, A `revision 2` ; P2 est nécessaire pour que le troisième ne soit pas pris pour un doublon.
- **D2** : égalité stricte tour/fiche conservée dans P3 et dans le registre ; tests négatifs dans les deux sens (G-D2a/b ci-dessous).
- **D3** : rôle dédié, sans login, `NOINHERIT`, membre d'aucun rôle, **propriétaire de P3 seule** ; effets prédits sur `pg_auth_members` : 45 -> **46 / `fb4693869bf7defe7b1a7d52a4b36a42`** ; attributs de rôles `e36e5e41…` -> **`ba278778bf5b91ed5dc2436d4f9c2bf9`** ; `pg_policies` 26 -> 42. **Ces valeurs sont calculées par simulation en lecture seule (la formule retrouve bien `5de1c4ea…` sur l'état actuel) : indicatives, non établies.** Le changement de propriétaire exige une membership transitoire SET (comme 2a variante B) : fenêtre à 47 lignes, retrait, retour à 46. Lot propre, essai annulé, GO distinct.
- **D4** : pas de nouveau paramètre ; TR-1..TR-4 restent à démontrer ; `maj_par` n'est pas une preuve ; R-S2 (aucun lien tour -> sceau Fanzone) reste ouvert pour la production.
- **Q1** : le contenu précédent n'est conservé nulle part (carnet : remplacé ; registre : empreinte ; journal : empreinte de la clé et ordinaux). **Point ouvert Q1-b** : les empreintes de contenu des évènements passés d'un objet oublié survivent à l'oubli (`nils_ordre_evenements.contenu_hash`) ; l'arbitrage de l'architecte demande que l'historique technique soit soumis aux règles d'oubli. Décision à prendre : neutraliser ces empreintes (`contenu_hash = NULL`) lors de l'oubli de l'objet, ou les supprimer à l'effacement de compte seulement. Non codé ici.
- **Q2** : fait lu (`carnet_oublier(4)`, 28/11) : l'oubli par clés **retire l'élément du carnet ET supprime la clé** (`carnet_engagement_cles`) ; l'oubli total vide aussi `engagements`, `lignes`, blocs, et pose `oubli_avant`. La clé n'est donc plus conservée après oubli ; la **frontière technique** est portée par le registre (`oubli_tour_id`, `oubli_op`), sans contenu. **Lacune relevée (non corrigée)** : `carnet_oublier(4)` n'appelle pas le registre ; aucune pièce L6 n'écrit la frontière d'oubli d'un `engagement:<clé>`. Seuls `nils_ordre_ligne_oubli` (lignes de carnet, lot 2b) et un appel direct `nils_ordre_appliquer(..., 'oubli', ...)` le font. Pièce manquante à décider : `objectif_oublier` gardée (même schéma que P3, nature `oubli`, appel de `carnet_oublier` dans la même transaction). Distinction oubli / abandon / effacement de compte : oubli = contenu supprimé + frontière sans contenu ; abandon = changement de statut (`engagement_changer_statut`, contenu conservé) ; effacement de compte = procédure d'effacement (tombstone, traces supprimées).
- **Q3** : une révision ordinaire n'exige aucune qualification ; après oubli : `declaration` ou `correction`, même empreinte, source `core`/`jev`, tour strictement postérieur (code inchangé). Le conducteur doit fournir « intention de modifier suffisamment établie, engagement cible résolu » ; pas une qualification JEV de type correction.

## 4. Catalogue de tests conservé et complété (à jouer avant et après, essai annulé)
Conservés : ABA-1/2 ; FR-1/2/3 ; RO-1/2/3 ; CF-1 ; ID-1 (rejeu) ; AT-1/2/3 (atomicité : échec injecté ⇒ rien d'écrit ; `consolidation_tour` ouvert ⇒ refus ; verrous dans l'ordre) ; RA-1 ; I1–I8 ; G1–G9 ; O1–O5 ; REV-1..6 ; TR-1..4 ; T3-g.1..3 (oubli puis fait dans le même tour) et T3-h.1..4 (A→B→A) de C5-T3.
Ajouts r3 : **ATOM-4** (après un `applique` du registre, une incohérence carnet provoque une exception et **aucune** ligne de registre ne persiste ; clé sans élément, élément sans clé) ; **DOUBLON-X** (même contenu, tour postérieur, aucune frontière : `doublon`, ni révision ni journal) ; **JRN-1** (une ligne de journal `engagement` par écriture, `operation` declare/revise, sans valeur ni clé en clair) ; **RLS-1..5** (le rôle dédié : lit les tours mais ne peut modifier aucune colonne ; ne peut ni supprimer ni lire hors des tables listées ; ne peut pas supprimer de clé ; un appel sous un autre rôle à P3 est refusé ; EXECUTE absent pour `anon`, `authenticated`, `mnemo_*`, PUBLIC) ; **VER-1** (`FOR SHARE` réussit, `UPDATE` du même rôle est refusé par `WITH CHECK (false)`) ; **D2-a/b** (tour fiche F + `p_fiche='_compte'` -> `fiche_non_verifiable` ; tour `_compte` + `p_fiche=F` -> idem ; aucun fait « compte » écrit en tour de fiche) ; **REPLAY-OLD** (reprise d'un tour ancien après oubli : `obsolete`) ; **CLOISON** (écriture du membre X invisible et sans effet pour le membre Y, fiches distinctes).
Statut : aucun n'a été joué ; A-6 et A-7 restent « non démontrés » jusqu'à C5-T3, puis jusqu'à l'essai L6 avant/après.

## 5. Effets sur les relevés (à prédire pour chaque lot, jamais présentés comme établis)
Lot 2e : `contraintes` 64 -> 65 pendant l'essai, retour à la valeur de départ après retrait ; empreinte après ajout « à constater ». Lot rôle/droits : memberships, attributs de rôles, `acl_tables`, `nb_policies` (26 -> 42, indicatif), `acl_fonctions`, `corps_fonctions` (+2 fonctions P1/P3), nombre de fonctions 45 -> 47 ; E1-13 (`egal_acl_tables`, `egal_acl_fonctions_policies`) **échouera par construction après chaque lot** tant que ses références ne sont pas mises à jour : SECURITY doit publier le jeu de références attendu après chaque lot avant le GO suivant.

## 6. Prérequis et ordre (inchangés pour l'essentiel)
Verdict : application suspendue. Ordre prévu : 2a, 2b, 2d (+2d-bis), 1 bis, **lot 2e**, rôle et droits, P1, P2, P3 ; chacun sous GO distinct avec essai annulé préalable ; C5-T3 relu avant P2/P3 ; chaîne conducteur validée avant toute application.

## 7. Cartographie des écritures directes `service_role` (R-S1) — inchangée
Voir `L6_DOSSIER_PREPARATOIRE_28-11.md` §5 (aucun nouveau scan W3, Fanzone fermé ; risques R-V1 et R-S2 nommés par SECURITY).

## 8. Points ouverts pour SECURITY / architecte
(1) Politiques RLS du rôle dédié (15) : forme et périmètre. (2) Pièce `objectif_oublier` (Q2) : à créer ou non dans L6. (3) Q1-b : sort des empreintes de contenu après oubli. (4) Jeu de références du relevé commun après chaque lot. (5) `UPDATE (fiche_id)` pour P1 : politique `WITH CHECK (fiche_id is not null)` ou pièce plus étroite. (6) Conducteur : plafonds R-C1..R-C8 non ratifiables tant que rien n'est mesuré.

---
# Compléments r3 (arbitrage CORE 28/11 03:37) — remplacent les points ouverts « oubli » et « politiques RLS » du §8
Fichiers de référence : `L6_EBAUCHE_SQL_NON_APPLIQUE_NON_RATIFIE_r4.sql` (P1, P2, P3, **P5 nouvelle**) et `L6_ROLE_ET_DROITS_…_r4.sql` (section F ajoutée). Rien n'est exécuté ; L6 reste suspendue.

## 9. Pièce d'oubli P5 `objectif_oublier(membre, fiche, clé, session, tour, rang)`
Fait lu : `carnet_oublier(4)` supprime clé et élément mais n'appelle pas le registre ; sans P5, l'oubli d'un engagement n'écrit aucune frontière et un rejeu de la déclaration antérieure serait appliqué. P5 : mêmes gardes que P3 (arguments, rang 1..999, compte supprimé, tour verrouillé FOR SHARE, fiche stricte, tour terminé non masqué), qualification `demande_oubli` obligatoire de même empreinte (source core ou jev), verrou de la ligne du registre, appel `nils_ordre_appliquer(…,'oubli', hash constant)`, puis suppression atomique de la clé et de l'élément, contrôle de concordance (0/0 ou 1/1, sinon exception et rollback), journal (empreinte de clé, ordinaux, pas de valeur).
Dépendance à signaler : `carnet_oublier(4)` reste appelable et contournerait le registre pour les clés d'engagement. La variante B du lot 2a retire son EXECUTE à `mnemo_nuit_appel` seulement ; le sort de `service_role` sur cette fonction est une **décision à valider** (recommandation : l'interdire pour les clés d'engagement dès que P5 existe).

## 10. Matrice de cohérence (lecture du code r4, tests à jouer en essai annulé après ratification ; aucun n'a été exécuté)
| Opération | Chemin | Effet carnet | Effet registre (frontière) | Rejeu identique | Rejeu antérieur à un oubli |
|---|---|---|---|---|---|
| Déclaration | P3 | clé + élément, révision 0 | dernier_hash, tour/rang, frontière effacée | doublon (même event_id ou même hash) | obsolète (tour ≤ frontière, avant le registre) |
| Révision explicite (D1) | P3, clé existante | contenu remplacé, `le` conservé, `revise_le`, révision+1 | dernier_hash et rang avancent | doublon si même contenu | obsolète |
| Abandon | P3 avec `statut:'abandonne'` dans le contenu (révision) | élément conservé, marqué | comme une révision, **aucune frontière** | doublon | obsolète si un oubli suit |
| Oubli (Q2) | P5 | clé et élément supprimés | frontière (tour, rang), dernier_hash NULL | doublon (event_id) | obsolète |
| Redéclaration légitime ultérieure | P3 | nouvelle clé, révision 0 | frontière levée | doublon | n.a. |
| Même tour : oubli puis déclaration | P3 après P5 | refus (obsolète : tour ≤ frontière) | inchangé | n.a. | n.a. |
| Même tour : déclaration, révision, retour (A→B→A) | P3 ×3 | A, B, puis A de nouveau | dernier événement comparé (A-6) : A après B est appliqué | doublon par event_id | n.a. |
| Révision après oubli, tour postérieur sans qualification | P3 | refus `reprise_non_qualifiee` | inchangé | n.a. | n.a. |
| Compte supprimé | toutes | refus | inchangé | n.a. | n.a. |
Garantie « frontière stricte » : un tour ≤ oubli_tour_id est toujours obsolète ; seule une déclaration/correction qualifiée d'un tour strictement postérieur lève la frontière. Abandon n'est pas un oubli : il ne supprime rien et ne pose pas de frontière (décision à valider).

## 11. Justification individuelle des politiques RLS et privilèges du rôle `nils_engagement_proprietaire`
Principe : RLS activé sans politique = refus total ; chaque politique est limitée au rôle (`TO nils_engagement_proprietaire`) ; les prédicats `using (true)` sont voulus car le filtrage par membre/fiche est fait dans les fonctions DEFINER (arguments vérifiés contre le tour) ; le rôle n'a ni LOGIN, ni héritage.
| # | Table / opération | Politique | Privilège | Justification | Pourquoi pas plus étroit |
|---|---|---|---|---|---|
| 1 | nils_orch_tours SELECT | lecture_engagement | select (6 colonnes) | P3/P5 lisent membre, session, statut, fiche, masque pour vérifier le tour | colonnes limitées par GRANT |
| 2 | nils_orch_tours UPDATE | verrou_engagement `using(true) with check(false)` | update(fiche_id) | permet seulement le `FOR SHARE` du tour (verrou) ; `with check(false)` interdit toute modification effective | verrou de ligne exige un droit UPDATE |
| 3 | carnet_engagement_cles SELECT | lecture_engagement2 | select | `on conflict`, concordance clé/élément | — |
| 4 | carnet_engagement_cles INSERT | insertion_engagement | insert | création de clé à la déclaration | — |
| 5 | carnet_joueur SELECT | lecture_engagement2 | select | lecture des éléments (existence, révision) | — |
| 6 | carnet_joueur INSERT | insertion_engagement | insert | création de la ligne carnet si absente | — |
| 7 | carnet_joueur UPDATE | maj_engagement2 | update(engagements, version, maj_le, maj_par) | ajout, remplacement, retrait d'élément | colonnes limitées par GRANT |
| 8 | carnet_journal INSERT | ecriture_engagement2 | insert + séquence | une ligne de journal par opération | aucun select/update/delete |
| 9–11 | nils_ordre_registre SELECT/INSERT/UPDATE | engagement, _ins, _upd | select, insert, update | `nils_ordre_appliquer` est SECURITY INVOKER : il s'exécute avec les droits du propriétaire des fonctions appelantes, donc ce rôle doit pouvoir écrire le registre | pas de delete |
| 12–13 | nils_ordre_evenements SELECT/INSERT | engagement, _ins | select, insert | journal d'ordre append-only | ni update ni delete |
| 14 | nils_tour_qualification SELECT | engagement | select | lecture des qualifications (reprise, oubli) | lecture seule |
| 15 | nils_comptes_supprimes SELECT | engagement | select | garde compte supprimé | lecture seule |
| 16 (r4) | carnet_engagement_cles DELETE | suppression_engagement | delete | P5 uniquement | — |
| P1 | nils_orch_tours UPDATE (propriétaire d'ordre) | portee_ordre `with check(fiche_id is not null)` | update(fiche_id) | inscription de la portée une fois par tour | — |
Risques résiduels à confier à SECURITY : (a) `using(true)` en UPDATE sur nils_orch_tours (le `with check(false)` le neutralise, à confirmer par essai annulé) ; (b) INVOKER sur `nils_ordre_appliquer` impose les droits du registre au propriétaire P3/P5 ; (c) aucune politique `to public` ajoutée.

---
# Compléments r4 (arbitrage CORE 28/11 03:46) — abandon, autorité unique d'oubli, droits service_role
Fichiers : `L6_EBAUCHE_SQL_NON_APPLIQUE_NON_RATIFIE_r5.sql` (P3 corrigée, P5, **P6, P7 nouvelles**) et `L6_ROLE_ET_DROITS_…_r5.sql` (section G). Rien n'est exécuté ; L6 reste suspendue. Ces compléments **remplacent** la ligne « abandon = révision via P3 » du §10 r3.

## 12. Abandon : fonction déjà existante (constat du 28/11, lecture seule)
`public.engagement_changer_statut(membre, fiche, clé, statut, engagement, session, tour, rang)` existe (propriétaire `nils_ordre_proprietaire`, DEFINER, EXECUTE `service_role`). Statuts admis : `actif`, `abandonne`, `reporte`, `modifie`. Elle refuse une clé inconnue, passe par `nils_ordre_appliquer` (nature `fait`, empreinte `nils_hash_champs`), écrit `statut`, `statut_le`, `statut_tour` dans l'élément, marque les signaux traités et journalise `engagement_statut`. **L'abandon = `engagement_changer_statut(…,'abandonne',…)`, sans frontière d'oubli** (conforme à l'arbitrage). L'oubli reste P5/P6.
Écarts constatés, non corrigés ici :
1. **P3 (révision) effaçait le statut** : le contenu est remplacé ; un engagement abandonné redevenait implicitement actif. Corrigé dans P3 r5 : la révision de contenu conserve `statut`, `statut_le`, `statut_tour` ; le statut ne change que par `engagement_changer_statut`.
2. Rang `p_op_idx` non borné dans `engagement_changer_statut` (peut prendre 0, rang réservé de l'oubli de ligne, ou 1000, rang du carnet) ; `maj_par = current_user` au lieu de `session_user` (D4) ; aucun contrôle explicite du tour (le registre le fait). À aligner par avenant ultérieur.
3. **Un engagement abandonné alimente aujourd'hui les recommandations par simple consigne de prompt** : le conducteur transmet le carnet « en entier, tous champs » et le prompt demande de ne pas relancer un objectif « reporté » ou « abandonné » comme actif ; `carnet_lire_pour_tour` renvoie le `statut` sans le filtrer. Aucune garde déterministe. Proposition : (a) partitionner côté conducteur (nœud « Préparer la rédaction ») en `engagements_actifs` et `engagements_inactifs` (statut `abandonne` ou `reporte`, statut absent = actif), l'inactif restant visible et étiqueté ; (b) test de non-régression : un engagement abandonné n'apparaît jamais dans les actifs ni dans une relance. Décision à valider.

## 13. Autorité unique d'oubli des engagements : convergence sans casser les usages légitimes
Faits (lecture seule) : `carnet_oublier(4)` (propriétaire `mnemo_carnet_proprietaire`, DEFINER) — avec `p_cles` : retire les éléments et supprime les clés ; avec `p_cles` NULL : vide lignes, blocs et engagements, supprime clés et « à confirmer », pose `oubli_avant`. Aucun appel au registre. EXECUTE : `mnemo_carnet_proprietaire`, `mnemo_nuit_appel` (à retirer par le lot 2a variante B), `service_role`. Conséquence : un rejeu d'une déclaration antérieure après un oubli par cette voie est appliqué. **Bloquant avant toute activation C5.**
Cible : une **autorité unique** pour l'oubli d'engagement : P5 (par clé) et P6 (total), toutes deux écrivant la frontière au registre dans la même transaction.
Étapes proposées (aucune appliquée) :
| Étape | Contenu | Risque |
|---|---|---|
| 0 | inventaire des appelants de `carnet_oublier(4)` : workflows n8n, pilote Mnémo, `service_role` ; lecture seule. Données connues : `pg_stat_statements` ne montre qu'un appel `mnemo_nuit`, aucun `service_role` | usage légitime inconnu = risque de casse |
| 1 | créer P5, P6 (L6, GO distinct) | aucun effet tant qu'elles ne sont pas appelées |
| 2 | P7 : `carnet_oublier(4)` même signature ; `p_cles` non NULL refusé (utiliser P5) ; `p_cles` NULL = oubli total via P6, `p_tour_id` obligatoire ; les effets non engagements (lignes, blocs, a_confirmer, curseur) sont conservés | un appelant sans `p_tour_id` est refusé : à repérer à l'étape 0 |
| 3 | tests en essai annulé : oubli par clé puis rejeu, oubli total puis rejeu, tour antérieur, atomicité (exception en cours de P6), usage non-engagement inchangé | — |
| 4 | seulement après 1 à 3 : C5 peut être activé pour les engagements |
Usages légitimes conservés : oubli total d'un joueur, oubli de ligne (`nils_ordre_ligne_oubli` / `carnet_oublier_ligne`, inchangés), effacement de compte (`nils_comptes_supprimes`).
**Droits `service_role` (à soumettre à SECURITY, décision non prise)** : option 1 — conserver EXECUTE sur `carnet_oublier(4)` convergée et accorder EXECUTE sur P5 ; recommandée après étape 3, car le comportement dangereux disparaît ; option 2 — retirer EXECUTE sur `carnet_oublier(4)` à `service_role` et ne lui laisser que P5/P6 via un wrapper ; plus stricte, risque de casser l'orchestrateur ; option 3 — statu quo : **refusée** (contournement du registre). Un REVOKE n'est proposé qu'après étape 0, sous GO distinct.
Limite : P6 écrit le rang 999 (clôture du tour pour ces objets) ; une clé déclarée par l'ancienne surcharge `objectif_declarer(4)` n'a pas de ligne au registre et n'a donc pas de frontière (usage hérité, jusqu'à L7).
