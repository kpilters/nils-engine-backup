# Soumission à SECURITY — artefacts préparés après G1/G1′ (28/11/2026, CORE)

Aucun de ces artefacts n'a été exécuté. Aucun essai nouveau, aucune application persistante. Attente : validation SECURITY de G1/G1′, puis GO E0 distinct de Kris.

| Artefact | Rôle | Statut |
|---|---|---|
| `E0_ESSAI_TEMOIN_ANNULATION_CONNECTEUR_NON_LANCE.sql` | Texte de E0 fixé par le verdict §4.1, avec en-tête de critères d'arrêt. Analyse syntaxique PostgreSQL : 6 instructions, sans erreur. | Non lancé, GO E0 requis |
| `LOT2a_VARIANTE_B_APPLICATION_v3_CB5_PROPOSEE_NON_RATIFIEE_NON_LANCEE.sql` | v2 (`b2a97eff…`) + bloc C-B5 (condition 2 du verdict §2.2). Analyse syntaxique SQL et PL/pgSQL : sans erreur. | Non ratifié, non lancé, GO distinct requis |
| `LOT2b_CORRECTION_DOCUMENTAIRE_critere_empreinte_intermediaire_28-11.md` | Retrait du critère « empreinte intermédiaire » de l'essai 2b (verdict §5.1, 1re option). Aucun SQL modifié. | Documentaire |
| `G1_RESTITUTION_ESSAI_ANNULE_2a_v2_28-11_r2.md` | Dossier de preuve G1/G1′ avec la référence et l'empreinte du verdict SECURITY. La version déposée à 03:2x est conservée telle quelle. | Preuve |
| `SHA256_G1pp_28-11.txt` | Manifeste des empreintes exactes des artefacts ci-dessus, de la preuve G1 d'origine et du verdict. | Manifeste |

## Différences v3 contre v2 de l'application 2a (relecture différentielle demandée)
Seulement : deux constantes `q_def` et `q_rol` et cinq variables (`d0 d1 ro0 ro1 nb_diff liste_diff`, plus `liste_diff`) déclarées ; photographie `acl_avant` (table temporaire `on commit drop`) et empreintes d0/ro0 juste après le contrôle d'état initial ; bloc C-B5 après le retrait de membership (exactement une ACL de fonction changée, `carnet_oublier(4)` ; 45 fonctions avant/après ; `pg_default_acl` et attributs de rôles inchangés), chaque écart levant une exception qui annule toute la transaction. Les étapes C-B1 à C-B4 et le retrait C-B2 sont inchangés. Les formules sont celles de l'essai G1 exécuté, dont le résultat C-B5 a été conforme.

## Limites à signaler
- La v3 n'a jamais été jouée ; sa forme d'application diffère de l'essai (messages d'arrêt, pas de message de restitution).
- E0 crée une table réelle `public.zz_e0_temoin` dans une transaction qui doit être annulée : c'est une écriture annulée, d'où le GO distinct.
- Préservation : preuves G1 et G1′ non modifiées (rapport d'origine intact, r2 ajouté). Le verdict SECURITY est référencé par son empreinte `cc16cfc1…`, recalculée par CORE.
