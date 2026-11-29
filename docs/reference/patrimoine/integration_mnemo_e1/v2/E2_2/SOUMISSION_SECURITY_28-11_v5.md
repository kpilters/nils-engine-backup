# Soumission SECURITY v5 — 28/11, CORE (après les arbitrages de Kris de 09:38)

Rien n'est appliqué, rien n'est exécuté. Trois objets sont soumis à SECURITY. Pour chacun, CORE attend un avis écrit avant de demander quoi que ce soit à Kris.

## A. L6 r8.1 (corrections A, B, D acceptées par Kris pour soumission)

Pièces :
- `L6_r8_28-11/L6_CORRECTIONS_r8_1_NON_APPLIQUE.sql` (`5012c45a…`) ;
- `L6_r8_28-11/L6_r8_1_PROPRIETES_TESTS_BLOCAGES_SEQUENCEMENT.md` (`34dbd074…`).

Elles remplacent r8 (`86c5d4a1…`, `283082ad…`), qui reste au dépôt pour traçabilité.

**Écarts entre r8 et r8.1 :**
1. **P3, création sans clé.** Le verrou consultatif partagé sur (membre, fiche) est remplacé par un verrou **exclusif** sur (membre, fiche, tour, rang), pris avant la recherche de l'événement existant. En r8, deux créations concurrentes identiques obtenaient deux UUID. En r8.1, le second appel retrouve l'identité du premier : `doublon` si le contenu est identique, `conflit` sans écriture s'il diffère. Test associé : **T-P3-CONC**.
2. **P6, oubli total.** Si la sentinelle `engagement:*` ne rend pas `applique`, la fonction s'arrête aussitôt : aucun ordre par objet, aucune suppression, aucune ligne de journal. En r8, un rejeu ajoutait des événements et une ligne de journal. Test associé : **T-P6-IDEM** (md5 identiques avant et après sur 5 relevés).
3. **Migration des clés historiques non UUID.** Relevé : 3 clés, 0 au format UUID. Plan en §5 du document des propriétés. Pas de SQL préparé : lot distinct, essai annulé puis GO.

**Questions à SECURITY :**
- Le verrou exclusif de P3 doit-il aussi couvrir le chemin avec clé fournie ? r8.1 ne le fait pas : la clé est déjà unique.
- La migration doit-elle garder une correspondance ancienne clé → nouvelle clé hors base, ou n'en garder aucune ? CORE propose de n'en garder aucune.
- Ordre des essais annulés proposé : T-P3-CONC (deux sessions, nécessite deux connexions et ne peut donc pas être joué en un seul bloc DO), puis T-P6-IDEM, puis la migration. **Aucun essai n'est lancé sans GO distinct.**

**Point ouvert non traité :** T-P3-CONC exige deux transactions concurrentes. Le connecteur Supabase n'en ouvre qu'une par appel. Il faut un moyen d'exécution à deux sessions (deux appels synchronisés par un verrou de barrière, ou un client dédié). CORE demande l'avis de SECURITY avant de proposer ce moyen.

P9 reste bloquée : sa conception est confiée à MEMORY, option A (provenance structurée).

## B. EOS PROD — lecture agrégée pour le lot 2e (principe accepté par Kris)

Pièce : `EOS_PROD_LECTURE_28-11/EOS_PROD_LECTURE_AGREGEE_fiche_id_NON_LANCE.sql` (`b67668b2…e553`). Syntaxe vérifiée par pglast (3 instructions, corps PL/pgSQL analysé). Le script n'a jamais été exécuté.

Propriétés :
- `begin read only` … `rollback` ;
- le résultat sort par une exception P0001 : rien n'est persisté ;
- tables visées : uniquement les tables de base ayant une colonne `fiche_id`, hors catalogues ;
- par table : non nuls, hors prédicat 2e r6 (identique au lot), présence de `|`, présence de majuscules, longueur maximale, égalité à `_compte` ;
- formes masquées des seules valeurs hors prédicat : chiffres → `N`, tout autre caractère → `A`, sauf `. _ : | -` ; 40 caractères au plus, 3 formes distinctes au plus par table ;
- aucune valeur ni aucune ligne rendue, aucune donnée de joueur.

**Le garde-fou de session a refusé l'accès à EOS PROD. CORE ne le contourne pas.** L'exécution suppose l'avis de SECURITY, une autorisation distincte de Kris, et que le garde-fou soit levé par Kris lui-même.

Question à SECURITY : trois formes masquées par table, est-ce acceptable, ou faut-il descendre à 1 forme, voire à 0 (agrégats seuls) ?

## C. P2-a — appelant de banc (pour avis, aucun GO Cloud demandé ici)

Pièce : `P2A_28-11/DOSSIER_APPELANT_P2A_v0_1.md`. Appelant `CoJJjOVxD2ls1WUz`, inactif, jamais exécuté.

Points soumis :
- inventaire des appels directs et indirects ;
- absence d'écriture mémorielle (pas de `memoire_e1`, pas d'identité, delta jamais appliqué) ;
- contrat de la garde budgétaire ;
- 9 motifs d'arrêt, avec preuves hors ligne.

Limite déclarée : l'empêchement du dépassement repose sur la garde du conducteur, vérifiée par lecture et non par exécution.

Préalable identifié : ajouter `CoJJjOVxD2ls1WUz` à `callerIds` du conducteur gelé. C'est un réglage, sur GO distinct, suivi d'un ré-export et d'une nouvelle empreinte du gel.

## D. Rappel des états

- E0 exécuté une fois et conforme. Ratification par SECURITY attendue avant G2.
- L6 suspendu. Aucun REVOKE, aucune activation, aucune nuit, aucune modification de Mnémo, du pilote ni des workflows actifs.
- Le seul objet créé ce matin dans n8n : l'appelant P2-a et ses deux tables vides. Aucune base modifiée.
