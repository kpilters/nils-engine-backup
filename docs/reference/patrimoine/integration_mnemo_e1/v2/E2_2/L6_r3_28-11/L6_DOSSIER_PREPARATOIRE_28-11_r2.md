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
