# ENG-04b - Synthese des ecarts recette / production - v1

- Mission : ENG-04b (script de comparaison et execution sur les quatre releves de structure). Mandant : ZEUS. Responsable : DEVOS. GO 3. Date : 30/11/2026.
- Statut : livre pour qualification. Ce fichier est la sortie de synthese du script, reprise telle quelle sous cet en-tete.
- Les sorties detaillees (une ligne par cle) restent hors depot, dans l'espace restreint (decision O-1, D-074). Rien ci-dessous ne reproduit une valeur de la section 00, une empreinte md5, un identifiant ou une adresse.
- Script : outils/eng04/comparer.mjs. Rapport : preparation/ENG-04/RAPPORT_ENG-04b.md.

---

# Synthese des ecarts recette / production - ENG-04b - 20261130

Script : eng04-comparer-v1. Liste des ecarts connus : ECARTS-CONNUS-v1. Format d'entree : ENG04-SQL-v1.
Aucune valeur de la section 00, aucune empreinte md5, aucun identifiant, aucune adresse.

## Controles et criteres

- C-1 (quatre fichiers passent K-1 a K-6) : oui
- C-2 (section 17, EOS recette) : oui
- C-3 (section 17, FANZONE recette) : oui
- C-4 (section 17, EOS recette) : oui

## EOS

Version du serveur recette / production (comparaison seule, sans valeur) : different.

### Comptes par section et par resultat

| section | identique | recette_seule | production_seule | different | total |
|---|---|---|---|---|---|
| 01_schemas | 0 | 5 | 3 | 2 | 10 |
| 02_relations | 17 | 15 | 135 | 4 | 171 |
| 03_colonnes | 286 | 122 | 1575 | 2 | 1985 |
| 04_contraintes | 28 | 40 | 332 | 0 | 400 |
| 05_index | 38 | 17 | 207 | 0 | 262 |
| 06_declencheurs | 2 | 2 | 28 | 0 | 32 |
| 07_fonctions | 8 | 29 | 103 | 13 | 153 |
| 08_droits_relations | 276 | 370 | 2016 | 0 | 2662 |
| 09_droits_colonnes | 0 | 25 | 0 | 0 | 25 |
| 10_droits_fonctions | 40 | 80 | 268 | 0 | 388 |
| 11_politiques | 0 | 26 | 22 | 0 | 48 |
| 12_roles | 4 | 12 | 0 | 0 | 16 |
| 13_appartenances | 13 | 18 | 0 | 2 | 33 |
| 14_droits_schemas | 7 | 5 | 0 | 0 | 12 |
| 15_privileges_defaut | 72 | 24 | 0 | 0 | 96 |
| 16_extensions | 4 | 0 | 2 | 2 | 8 |
| 17_objets_alpha | 30 | 0 | 0 | 10 | 40 |
| total | 825 | 790 | 4691 | 35 | 6341 |

### Comptes par section et par classe

| section | identique | hors_alpha | pertinente_connu | pertinente_nouveau |
|---|---|---|---|---|
| 01_schemas | 0 | 10 | 0 | 0 |
| 02_relations | 17 | 147 | 2 | 5 |
| 03_colonnes | 286 | 1638 | 30 | 31 |
| 04_contraintes | 28 | 360 | 6 | 6 |
| 05_index | 38 | 220 | 2 | 2 |
| 06_declencheurs | 2 | 30 | 0 | 0 |
| 07_fonctions | 8 | 143 | 2 | 0 |
| 08_droits_relations | 276 | 2226 | 41 | 119 |
| 09_droits_colonnes | 0 | 0 | 19 | 6 |
| 10_droits_fonctions | 40 | 343 | 5 | 0 |
| 11_politiques | 0 | 32 | 4 | 12 |
| 12_roles | 4 | 12 | 0 | 0 |
| 13_appartenances | 13 | 20 | 0 | 0 |
| 14_droits_schemas | 7 | 5 | 0 | 0 |
| 15_privileges_defaut | 72 | 24 | 0 | 0 |
| 16_extensions | 4 | 4 | 0 | 0 |
| 17_objets_alpha | 30 | 0 | 7 | 3 |
| total | 825 | 5214 | 118 | 184 |

Classes : `identique` ; `hors_alpha` (ecart hors inventaire) ; `pertinente_connu` (ecart pertinent present dans la liste fermee) ; `pertinente_nouveau` (ecart pertinent absent de la liste).

### Ecarts pertinente_alpha : 302 (dont nouveau : 184)

Les droits (sections 08, 09, 10) sont regroupes par objet et par role ; le compte ci-dessus reste celui des lignes.

- `02_relations` `public.carnet_joueur` : recette_seule ; reference : nouveau
- `02_relations` `public.conseil_fiches` : production_seule ; reference : EC-10
- `02_relations` `public.mnemo_v_tours` : recette_seule ; reference : nouveau
- `02_relations` `public.nils_environnement_recette` : recette_seule ; reference : EC-05
- `02_relations` `public.proto_conseil_banc_md` : production_seule ; reference : nouveau
- `02_relations` `public.proto_conseil_cas` : production_seule ; reference : nouveau
- `02_relations` `supervision.ia_tarifs` : different ; attributs : rls ; reference : nouveau
- `03_colonnes` `public.carnet_joueur.bloc_chat` : recette_seule ; reference : nouveau
- `03_colonnes` `public.carnet_joueur.bloc_complet` : recette_seule ; reference : nouveau
- `03_colonnes` `public.carnet_joueur.curseur_lecture` : recette_seule ; reference : nouveau
- `03_colonnes` `public.carnet_joueur.engagements` : recette_seule ; reference : nouveau
- `03_colonnes` `public.carnet_joueur.fiche_id` : recette_seule ; reference : nouveau
- `03_colonnes` `public.carnet_joueur.lignes` : recette_seule ; reference : nouveau
- `03_colonnes` `public.carnet_joueur.maj_le` : recette_seule ; reference : nouveau
- `03_colonnes` `public.carnet_joueur.maj_par` : recette_seule ; reference : nouveau
- `03_colonnes` `public.carnet_joueur.membre_id` : recette_seule ; reference : nouveau
- `03_colonnes` `public.carnet_joueur.oubli_avant` : recette_seule ; reference : nouveau
- `03_colonnes` `public.carnet_joueur.version` : recette_seule ; reference : nouveau
- `03_colonnes` `public.conseil_fiches.a_ne_pas_conclure` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.action_possible` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.branches_video` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.classification` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.code` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.dit` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.fiches_ref` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.hypotheses` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.levier_decrit` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.leviers` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.lexique_ids` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.liens_autorises` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.maj_le` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.ordre` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.pistes` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.pistes_statut` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.preuve_requise` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.question` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.reponses` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.reponses_statut` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.secteur` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.statut` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.suivi` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.tags_video` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.variantes` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.variantes_statut` : production_seule ; reference : EC-10
- `03_colonnes` `public.conseil_fiches.version` : production_seule ; reference : EC-10
- `03_colonnes` `public.mnemo_v_tours.cree_le` : recette_seule ; reference : nouveau
- `03_colonnes` `public.mnemo_v_tours.fiche_id` : recette_seule ; reference : nouveau
- `03_colonnes` `public.mnemo_v_tours.id` : recette_seule ; reference : nouveau
- `03_colonnes` `public.mnemo_v_tours.membre_id` : recette_seule ; reference : nouveau
- `03_colonnes` `public.mnemo_v_tours.message` : recette_seule ; reference : nouveau
- `03_colonnes` `public.mnemo_v_tours.reponse` : recette_seule ; reference : nouveau
- `03_colonnes` `public.mnemo_v_tours.session_id` : recette_seule ; reference : nouveau
- `03_colonnes` `public.mnemo_v_tours.statut` : recette_seule ; reference : nouveau
- `03_colonnes` `public.nils_environnement_recette.cree_le` : recette_seule ; reference : EC-05
- `03_colonnes` `public.nils_environnement_recette.nom` : recette_seule ; reference : EC-05
- `03_colonnes` `public.nils_environnement_recette.note` : recette_seule ; reference : EC-05
- `03_colonnes` `public.nils_orch_tours.fiche_id` : recette_seule ; reference : nouveau
- `03_colonnes` `public.proto_conseil_banc_md.conv` : production_seule ; reference : nouveau
- `03_colonnes` `public.proto_conseil_banc_md.md` : production_seule ; reference : nouveau
- `03_colonnes` `public.proto_conseil_banc_md.tour` : production_seule ; reference : nouveau
- `03_colonnes` `public.proto_conseil_banc_md.version` : production_seule ; reference : nouveau
- `03_colonnes` `public.proto_conseil_cas.conv` : production_seule ; reference : nouveau
- `03_colonnes` `public.proto_conseil_cas.message` : production_seule ; reference : nouveau
- `03_colonnes` `public.proto_conseil_cas.teste` : production_seule ; reference : nouveau
- `03_colonnes` `public.proto_conseil_cas.tour` : production_seule ; reference : nouveau
- `03_colonnes` `supervision.ia_tarifs.cache_ecriture` : different ; attributs : defaut_md5 ; reference : nouveau
- `03_colonnes` `supervision.ia_tarifs.cache_ecriture_12h` : recette_seule ; reference : nouveau
- `03_colonnes` `supervision.ia_tarifs.cache_lecture` : different ; attributs : defaut_md5 ; reference : nouveau
- `04_contraintes` `public.carnet_joueur.carnet_joueur_bloc_chat_check` : recette_seule ; reference : nouveau
- `04_contraintes` `public.carnet_joueur.carnet_joueur_engagements_check` : recette_seule ; reference : nouveau
- `04_contraintes` `public.carnet_joueur.carnet_joueur_fiche_non_vide` : recette_seule ; reference : nouveau
- `04_contraintes` `public.carnet_joueur.carnet_joueur_lignes_tableau` : recette_seule ; reference : nouveau
- `04_contraintes` `public.carnet_joueur.carnet_joueur_pkey` : recette_seule ; reference : nouveau
- `04_contraintes` `public.conseil_fiches.conseil_fiches_pistes_statut_check` : production_seule ; reference : EC-10
- `04_contraintes` `public.conseil_fiches.conseil_fiches_pkey` : production_seule ; reference : EC-10
- `04_contraintes` `public.conseil_fiches.conseil_fiches_reponses_statut_check` : production_seule ; reference : EC-10
- `04_contraintes` `public.conseil_fiches.conseil_fiches_statut_check` : production_seule ; reference : EC-10
- `04_contraintes` `public.conseil_fiches.conseil_fiches_variantes_statut_check` : production_seule ; reference : EC-10
- `04_contraintes` `public.nils_environnement_recette.nils_environnement_recette_pkey` : recette_seule ; reference : EC-05
- `04_contraintes` `public.proto_conseil_cas.proto_conseil_cas_pkey` : production_seule ; reference : nouveau
- `05_index` `public.carnet_joueur.carnet_joueur_pkey` : recette_seule ; reference : nouveau
- `05_index` `public.conseil_fiches.conseil_fiches_pkey` : production_seule ; reference : EC-10
- `05_index` `public.nils_environnement_recette.nils_environnement_recette_pkey` : recette_seule ; reference : EC-05
- `05_index` `public.proto_conseil_cas.proto_conseil_cas_pkey` : production_seule ; reference : nouveau
- `07_fonctions` `public.carnet_lire_pour_tour(p_session text, p_tour_id bigint, p_jeton uuid)` : recette_seule ; reference : EC-06
- `07_fonctions` `public.recette_fiches_lire(p_codes text[])` : recette_seule ; reference : EC-10
- `08_droits_relations` `public.carnet_joueur|mnemo_carnet_proprietaire` [INSERT,SELECT,UPDATE] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.carnet_joueur|mnemo_ecriture` [SELECT] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.carnet_joueur|mnemo_lecture` [SELECT] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.carnet_joueur|nils_ordre_proprietaire` [SELECT] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.carnet_joueur|postgres` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.carnet_joueur|service_role` [MAINTAIN,REFERENCES,SELECT,TRIGGER] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.conseil_fiches|postgres` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : production_seule ; reference : EC-10
- `08_droits_relations` `public.conseil_fiches|service_role` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : production_seule ; reference : EC-10
- `08_droits_relations` `public.mnemo_v_tours|mnemo_ecriture` [SELECT] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.mnemo_v_tours|mnemo_lecture` [SELECT] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.mnemo_v_tours|postgres` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.mnemo_v_tours|service_role` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.nils_environnement_recette|anon` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : recette_seule ; reference : EC-05
- `08_droits_relations` `public.nils_environnement_recette|authenticated` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : recette_seule ; reference : EC-05
- `08_droits_relations` `public.nils_environnement_recette|mnemo_nuit` [SELECT] : recette_seule ; reference : EC-05
- `08_droits_relations` `public.nils_environnement_recette|postgres` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : recette_seule ; reference : EC-05
- `08_droits_relations` `public.nils_orch_etat|anon` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.nils_orch_etat|authenticated` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.nils_orch_tours|nils_ordre_proprietaire` [SELECT] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.nils_orch_tours|nils_regles_proprietaire` [SELECT] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.proto_conseil_banc_md|postgres` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : production_seule ; reference : nouveau
- `08_droits_relations` `public.proto_conseil_banc_md|service_role` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : production_seule ; reference : nouveau
- `08_droits_relations` `public.proto_conseil_cas|postgres` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : production_seule ; reference : nouveau
- `08_droits_relations` `public.proto_conseil_cas|service_role` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : production_seule ; reference : nouveau
- `08_droits_relations` `public.proto_conseil_journal|anon` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.proto_conseil_journal|authenticated` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.proto_tours|anon` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : recette_seule ; reference : nouveau
- `08_droits_relations` `public.proto_tours|authenticated` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : recette_seule ; reference : nouveau
- `08_droits_relations` `supervision.comptes_test|n8n_recette_eos` [SELECT] : recette_seule ; reference : nouveau
- `09_droits_colonnes` `public.carnet_joueur.curseur_lecture|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.carnet_joueur.engagements|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.carnet_joueur.engagements|nils_ordre_proprietaire` [UPDATE] : recette_seule ; reference : nouveau
- `09_droits_colonnes` `public.carnet_joueur.fiche_id|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.carnet_joueur.lignes|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.carnet_joueur.maj_le|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.carnet_joueur.maj_le|nils_ordre_proprietaire` [UPDATE] : recette_seule ; reference : nouveau
- `09_droits_colonnes` `public.carnet_joueur.maj_par|nils_ordre_proprietaire` [UPDATE] : recette_seule ; reference : nouveau
- `09_droits_colonnes` `public.carnet_joueur.membre_id|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.carnet_joueur.version|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.carnet_joueur.version|nils_ordre_proprietaire` [UPDATE] : recette_seule ; reference : nouveau
- `09_droits_colonnes` `public.kg_reglage.conducteur_comptes|n8n_recette_eos` [SELECT] : recette_seule ; reference : nouveau
- `09_droits_colonnes` `public.kg_reglage.id|n8n_recette_eos` [SELECT] : recette_seule ; reference : nouveau
- `09_droits_colonnes` `public.nils_orch_etat.bail_jusqua|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.nils_orch_etat.jeton_tour|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.nils_orch_etat.membre_id|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.nils_orch_etat.session_id|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.nils_orch_etat.tour_en_cours|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.nils_orch_tours.fiche_id|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.nils_orch_tours.id|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.nils_orch_tours.jeton|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.nils_orch_tours.masque_memoire|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.nils_orch_tours.membre_id|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.nils_orch_tours.session_id|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `09_droits_colonnes` `public.nils_orch_tours.statut|nils_lecture_proprietaire` [SELECT] : recette_seule ; reference : EC-06
- `10_droits_fonctions` `public.carnet_lire_pour_tour(p_session text, p_tour_id bigint, p_jeton uuid)|nils_lecture_appel` [EXECUTE] : recette_seule ; reference : EC-06
- `10_droits_fonctions` `public.carnet_lire_pour_tour(p_session text, p_tour_id bigint, p_jeton uuid)|nils_lecture_proprietaire` [EXECUTE] : recette_seule ; reference : EC-06
- `10_droits_fonctions` `public.recette_fiches_lire(p_codes text[])|n8n_recette_eos` [EXECUTE] : recette_seule ; reference : EC-10
- `10_droits_fonctions` `public.recette_fiches_lire(p_codes text[])|postgres` [EXECUTE] : recette_seule ; reference : EC-10
- `10_droits_fonctions` `public.recette_fiches_lire(p_codes text[])|service_role` [EXECUTE] : recette_seule ; reference : EC-10
- `11_politiques` `public.carnet_joueur.carnet_ecriture_mnemo` : recette_seule ; reference : nouveau
- `11_politiques` `public.carnet_joueur.carnet_joueur_lecture_conducteur` : recette_seule ; reference : EC-06
- `11_politiques` `public.carnet_joueur.carnet_joueur_lecture_engagement` : recette_seule ; reference : nouveau
- `11_politiques` `public.carnet_joueur.carnet_joueur_maj_engagement` : recette_seule ; reference : nouveau
- `11_politiques` `public.carnet_joueur.carnet_joueur_proprietaire_mnemo` : recette_seule ; reference : nouveau
- `11_politiques` `public.carnet_joueur.carnet_lecture_mnemo` : recette_seule ; reference : nouveau
- `11_politiques` `public.carnet_joueur.carnet_maj_mnemo` : recette_seule ; reference : nouveau
- `11_politiques` `public.conseil_fiches.lab_lecture` : production_seule ; reference : EC-10
- `11_politiques` `public.kg_reglage.kg_reglage_lecture_n8n` : recette_seule ; reference : nouveau
- `11_politiques` `public.kg_reglage.lab_lecture` : production_seule ; reference : nouveau
- `11_politiques` `public.nils_orch_etat.nils_orch_etat_lecture_conducteur` : recette_seule ; reference : EC-06
- `11_politiques` `public.nils_orch_tours.nils_orch_tours_lecture_conducteur` : recette_seule ; reference : EC-06
- `11_politiques` `public.nils_orch_tours.nils_orch_tours_lecture_ordre` : recette_seule ; reference : nouveau
- `11_politiques` `public.nils_orch_tours.nils_orch_tours_lecture_regles` : recette_seule ; reference : nouveau
- `11_politiques` `supervision.comptes_test.comptes_test_lecture_n8n` : recette_seule ; reference : nouveau
- `11_politiques` `supervision.ia_tarifs.ia_tarifs_lecture_maat` : recette_seule ; reference : nouveau
- `17_objets_alpha` `colonne:public.nils_orch_tours.fiche_id` : different ; attributs : valeur ; reference : nouveau
- `17_objets_alpha` `fonction:public.carnet_lire_pour_tour(text, bigint, uuid)` : different ; attributs : valeur ; reference : EC-06
- `17_objets_alpha` `nom_fonction:public.recette_fiches_lire` : different ; attributs : valeur ; reference : EC-10
- `17_objets_alpha` `relation:public.carnet_joueur` : different ; attributs : valeur ; reference : nouveau
- `17_objets_alpha` `relation:public.conseil_fiches` : different ; attributs : valeur ; reference : EC-10
- `17_objets_alpha` `relation:public.mnemo_v_tours` : different ; attributs : valeur ; reference : nouveau
- `17_objets_alpha` `relation:public.nils_environnement_recette` : different ; attributs : valeur ; reference : EC-05
- `17_objets_alpha` `role:-.nils_conducteur_lecture` : different ; attributs : valeur ; reference : EC-06
- `17_objets_alpha` `role:-.nils_lecture_appel` : different ; attributs : valeur ; reference : EC-06
- `17_objets_alpha` `role:-.nils_lecture_proprietaire` : different ; attributs : valeur ; reference : EC-06

Information : ecarts de la section 12 sur les roles E1 (hors_alpha selon le contrat) : 3.

## FANZONE

Version du serveur recette / production (comparaison seule, sans valeur) : different.

### Comptes par section et par resultat

| section | identique | recette_seule | production_seule | different | total |
|---|---|---|---|---|---|
| 01_schemas | 0 | 3 | 4 | 13 | 20 |
| 02_relations | 11 | 9 | 302 | 14 | 336 |
| 03_colonnes | 209 | 69 | 4090 | 12 | 4380 |
| 04_contraintes | 15 | 21 | 613 | 0 | 649 |
| 05_index | 5 | 11 | 559 | 0 | 575 |
| 06_declencheurs | 1 | 1 | 38 | 0 | 40 |
| 07_fonctions | 0 | 12 | 732 | 6 | 750 |
| 08_droits_relations | 282 | 114 | 5951 | 0 | 6347 |
| 09_droits_colonnes | 0 | 6 | 124 | 0 | 130 |
| 10_droits_fonctions | 18 | 32 | 2177 | 0 | 2227 |
| 11_politiques | 3 | 8 | 226 | 3 | 240 |
| 12_roles | 4 | 7 | 0 | 0 | 11 |
| 13_appartenances | 12 | 13 | 5 | 0 | 30 |
| 14_droits_schemas | 19 | 5 | 15 | 0 | 39 |
| 15_privileges_defaut | 96 | 0 | 20 | 0 | 116 |
| 16_extensions | 4 | 0 | 2 | 3 | 9 |
| 17_objets_alpha | 34 | 0 | 0 | 6 | 40 |
| total | 713 | 311 | 14858 | 57 | 15939 |

### Comptes par section et par classe

| section | identique | hors_alpha | pertinente_connu | pertinente_nouveau |
|---|---|---|---|---|
| 01_schemas | 0 | 20 | 0 | 0 |
| 02_relations | 11 | 323 | 1 | 1 |
| 03_colonnes | 209 | 4167 | 3 | 1 |
| 04_contraintes | 15 | 631 | 1 | 2 |
| 05_index | 5 | 566 | 1 | 3 |
| 06_declencheurs | 1 | 39 | 0 | 0 |
| 07_fonctions | 0 | 738 | 0 | 12 |
| 08_droits_relations | 282 | 6056 | 9 | 0 |
| 09_droits_colonnes | 0 | 130 | 0 | 0 |
| 10_droits_fonctions | 18 | 2188 | 0 | 21 |
| 11_politiques | 3 | 237 | 0 | 0 |
| 12_roles | 4 | 7 | 0 | 0 |
| 13_appartenances | 12 | 18 | 0 | 0 |
| 14_droits_schemas | 19 | 20 | 0 | 0 |
| 15_privileges_defaut | 96 | 20 | 0 | 0 |
| 16_extensions | 4 | 5 | 0 | 0 |
| 17_objets_alpha | 34 | 0 | 1 | 5 |
| total | 713 | 15165 | 16 | 45 |

Classes : `identique` ; `hors_alpha` (ecart hors inventaire) ; `pertinente_connu` (ecart pertinent present dans la liste fermee) ; `pertinente_nouveau` (ecart pertinent absent de la liste).

### Ecarts pertinente_alpha : 61 (dont nouveau : 45)

Les droits (sections 08, 09, 10) sont regroupes par objet et par role ; le compte ci-dessus reste celui des lignes.

- `02_relations` `public.nils_environnement_recette` : recette_seule ; reference : EC-05
- `02_relations` `supervision.comptes_test` : different ; attributs : rls ; reference : nouveau
- `03_colonnes` `public.nils_environnement_recette.cree_le` : recette_seule ; reference : EC-05
- `03_colonnes` `public.nils_environnement_recette.nom` : recette_seule ; reference : EC-05
- `03_colonnes` `public.nils_environnement_recette.note` : recette_seule ; reference : EC-05
- `03_colonnes` `public.nils_lecture_contexte.id` : different ; attributs : defaut_md5;identite ; reference : nouveau
- `04_contraintes` `public.nils_environnement_recette.nils_environnement_recette_pkey` : recette_seule ; reference : EC-05
- `04_contraintes` `public.nils_lecture_contexte.lecture_membre_fk` : recette_seule ; reference : nouveau
- `04_contraintes` `supervision.comptes_test.comptes_test_pkey` : production_seule ; reference : nouveau
- `05_index` `public.nils_environnement_recette.nils_environnement_recette_pkey` : recette_seule ; reference : EC-05
- `05_index` `public.nils_lecture_contexte.idx_nils_lecture_contexte_joueur_cree` : production_seule ; reference : nouveau
- `05_index` `public.nils_lecture_contexte.idx_nils_lecture_contexte_membre_cree` : production_seule ; reference : nouveau
- `05_index` `supervision.comptes_test.comptes_test_pkey` : production_seule ; reference : nouveau
- `07_fonctions` `analytics.analyse_carte_niveau1(p_joueur_id uuid, p_date date)` : production_seule ; reference : nouveau
- `07_fonctions` `public._nils_fiche_active_compte(p_user_id uuid)` : different ; attributs : corps_md5 ; reference : nouveau
- `07_fonctions` `public.nils_analyse_carte(p_joueur_id uuid, p_date date)` : production_seule ; reference : nouveau
- `07_fonctions` `public.proto_c4b_reponse(p_ctx jsonb, p_lecture jsonb, p_message text)` : production_seule ; reference : nouveau
- `07_fonctions` `public.proto_diagnostic(p_membre uuid, p_message text)` : production_seule ; reference : nouveau
- `07_fonctions` `public.proto_dossier_epreuve(p_membre uuid, p_trn_id text, p_type text)` : production_seule ; reference : nouveau
- `07_fonctions` `public.proto_dossier_joueur(p_membre uuid)` : production_seule ; reference : nouveau
- `07_fonctions` `public.proto_enregistrer_lecture_contexte(p_membre uuid, p_question_id text, p_lecture jsonb, p_code_question text, p_question_texte text)` : production_seule ; reference : nouveau
- `07_fonctions` `public.proto_entonnoir_reperes(p_membre uuid, p_secteur text)` : production_seule ; reference : nouveau
- `07_fonctions` `public.proto_lecture_contexte(p_membre uuid)` : production_seule ; reference : nouveau
- `07_fonctions` `public.proto_ouvrir_contexte(p_membre uuid, p_symptome text, p_code_question text, p_question_texte text, p_index_declare numeric, p_portee text, p_date date, p_mot text)` : different ; attributs : corps_md5 ; reference : nouveau
- `07_fonctions` `public.proto_ouvrir_contexte_sauv_20261124(p_membre uuid, p_symptome text, p_code_question text, p_question_texte text, p_index_declare numeric, p_portee text, p_date date, p_mot text)` : production_seule ; reference : nouveau
- `08_droits_relations` `public.nils_environnement_recette|postgres` [DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE] : recette_seule ; reference : EC-05
- `08_droits_relations` `public.nils_environnement_recette|service_role` [SELECT] : recette_seule ; reference : EC-05
- `10_droits_fonctions` `analytics.analyse_carte_niveau1(p_joueur_id uuid, p_date date)|postgres` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `analytics.analyse_carte_niveau1(p_joueur_id uuid, p_date date)|service_role` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public._nils_fiche_active_compte(p_user_id uuid)|n8n_recette_fz` [EXECUTE] : recette_seule ; reference : nouveau
- `10_droits_fonctions` `public.nils_analyse_carte(p_joueur_id uuid, p_date date)|postgres` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.nils_analyse_carte(p_joueur_id uuid, p_date date)|service_role` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_c4b_reponse(p_ctx jsonb, p_lecture jsonb, p_message text)|postgres` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_c4b_reponse(p_ctx jsonb, p_lecture jsonb, p_message text)|service_role` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_diagnostic(p_membre uuid, p_message text)|postgres` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_diagnostic(p_membre uuid, p_message text)|service_role` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_dossier_epreuve(p_membre uuid, p_trn_id text, p_type text)|postgres` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_dossier_epreuve(p_membre uuid, p_trn_id text, p_type text)|service_role` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_dossier_joueur(p_membre uuid)|postgres` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_dossier_joueur(p_membre uuid)|service_role` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_enregistrer_lecture_contexte(p_membre uuid, p_question_id text, p_lecture jsonb, p_code_question text, p_question_texte text)|postgres` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_enregistrer_lecture_contexte(p_membre uuid, p_question_id text, p_lecture jsonb, p_code_question text, p_question_texte text)|service_role` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_entonnoir_reperes(p_membre uuid, p_secteur text)|postgres` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_entonnoir_reperes(p_membre uuid, p_secteur text)|service_role` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_lecture_contexte(p_membre uuid)|postgres` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_lecture_contexte(p_membre uuid)|service_role` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_ouvrir_contexte_sauv_20261124(p_membre uuid, p_symptome text, p_code_question text, p_question_texte text, p_index_declare numeric, p_portee text, p_date date, p_mot text)|postgres` [EXECUTE] : production_seule ; reference : nouveau
- `10_droits_fonctions` `public.proto_ouvrir_contexte_sauv_20261124(p_membre uuid, p_symptome text, p_code_question text, p_question_texte text, p_index_declare numeric, p_portee text, p_date date, p_mot text)|service_role` [EXECUTE] : production_seule ; reference : nouveau
- `17_objets_alpha` `fonction:public.nils_analyse_carte(uuid, date)` : different ; attributs : valeur ; reference : nouveau
- `17_objets_alpha` `nom_fonction:public.proto_diagnostic` : different ; attributs : valeur ; reference : nouveau
- `17_objets_alpha` `nom_quelconque:analytics.analyse_carte_niveau1` : different ; attributs : valeur ; reference : nouveau
- `17_objets_alpha` `relation:public.nils_environnement_recette` : different ; attributs : valeur ; reference : EC-05
- `17_objets_alpha` `role:-.n8n_recette_fz` : different ; attributs : valeur ; reference : nouveau
- `17_objets_alpha` `role:-.skills_recette_fz` : different ; attributs : valeur ; reference : nouveau

Information : ecarts de la section 12 sur les roles E1 (hors_alpha selon le contrat) : 0.

