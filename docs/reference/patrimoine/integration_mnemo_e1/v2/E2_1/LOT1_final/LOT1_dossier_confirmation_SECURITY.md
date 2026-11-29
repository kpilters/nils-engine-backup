# E2 — Lot 1 final, pour confirmation SECURITY (27/11/2026)

**Périmètre : exclusion des 14 tours SYNTH-E1 de `public.mnemo_v_tours`, et rien d'autre.** Vue 54 → 40. Non appliqué ; GO distinct de Kris requis ; application par CORE. Le lot 1 bis (anciennes fixtures R2/R2G/CORE) est **retiré** de ce dossier.

| Exigence SECURITY | Réponse |
|---|---|
| Critères protégés par COALESCE | Cinq critères, tous `COALESCE(..., true)` : id hors 9100001–9100099 ; `session_id` hors `^s-e1-` et hors `^synth-e1-` ; `membre_id` et `fiche_id` hors `^synth-e1-`. Dry-run lecture seule : 14 exclus, 40 restants ; 0 NULL en `membre_id`/`fiche_id` aujourd'hui |
| Vue, colonnes, ordre inchangés hors filtre | Texte repris de `pg_get_viewdef` (jointure et trois filtres d'origine identiques) ; huit colonnes, même ordre |
| Empreinte du correctif exact | `SHA256_LOT1.txt` (fichier `LOT1_correctif_APPLIQUER_apres_GO.sql`) |
| Définition d'origine et retour arrière | `LOT1_retour_arriere.sql` = définition relevée ; contrôle 54 lignes + même ensemble d'ids + ACL |
| Comptages sous les trois vrais logins | Bloc 1 de `LOT1_preuves_LECTURE_SEULE.sql`, sortie capturée avec `current_user` ; **non exécuté** (aucun accès à ces logins ici) |
| Comparaison des ensembles d'identifiants | `LOT1_ids_avant.txt` (54, md5 `8c61f667da9e0d17d69f009f60850f39`), `LOT1_ids_apres_attendus.txt` (40, md5 `28b9f1eca875db86f8a3c26d876c6c7e`) ; les 14 invisibles listés |
| E1-13 et ACL inchangés | Bloc 3 et 5 des preuves : E1-13 v2 avant/après, ACL de la vue `{postgres, service_role, mnemo_lecture, mnemo_ecriture}`, séquence 88, 57 tours, journal 49, registre 18 |

Constats de relevé : propriétaire `postgres`, `reloptions` NULL ; aucun objet ne dépend de la vue (`pg_depend`) ; `carnet_lire_pour_tour` ne la lit pas. Seul point non démontré ici : le comportement sous les trois logins et le test transaction annulée SYNTH-E2/NULL (blocs 1 et 4).

## Lots suivants — numérotation SECURITY, arbitrages de Kris (22:52), rien d'autorisé
- **Lot 1 bis** : anciennes fixtures R2/R2G/CORE, vue seulement, après re-préfixage du pilote MEMORY sur SYNTH-E2 et confirmation que R2/R2G n'est plus rejoué ; preuves conservées.
- **Lot 2** : C-6/N-1 — supprimer l'UPDATE de la branche d'échec de `nils_ordre_ligne_oubli`, y compris pour une demande obsolète (rejeu plus ancien) ; l'enveloppeur seul ne suffit pas. C-9 — lire d'abord l'usage réel de `carnet_oublier` par le workflow de nuit (MEMORY), puis retirer ou encadrer l'EXECUTE de `mnemo_nuit_appel`. C-8 — empêcher la recréation d'un engagement oublié, y compris par les anciens chemins d'appel (`service_role`).
- **Lot 3** : garde de fiche (`nils_tour_inscrire_fiche` + déclencheur `BEFORE INSERT OR UPDATE OF fiche_id`, exigences SECURITY § 5 ; indicateur de déclencheurs dans E1-13).
- **Lot 4** : exclusion à la lecture, option 1 maintenue sous ratification ; **portée exacte** (la fiche ou le compte visé, aucun élargissement automatique à `_compte`) ; échec fermé par ligne ; droits limités aux colonnes nécessaires. Corrige mon esquisse E2-1 (`nils_oubli_en_attente`), qui élargissait au compte.
- **N-2** : les qualifications d'oubli survivent aux purges de tours (remplacer la cascade ou interdire la suppression d'un tour porteur de `demande_oubli`) avant toute purge.
- **À 72 h** : aucune exécution destructrice sur signal insuffisant ; l'échéance sert à résoudre la demande en attente (question au joueur, ou second signal). Option (b) « exécution sur motif seul » **abandonnée**.
- **R2-16** (SECURITY, M1/M2 relecture § 13) : le login hérite de PUBLIC — 5 fonctions pures exécutables ; `net.http_post` et `cron.schedule` exécutables par PUBLIC mais inatteignables ; ne bloque ni la bêta ni les données réelles. **R2-19** : données d'exécution n8n (carnet, jeton du tour) conservées par le nœud de lecture ; pooler non chiffré, certificat non vérifié ; bloque bêta et données réelles ; la purge des exécutions 247542/247543 s'y rattache. R2-17 et R2-18 selon le verdict SECURITY.
