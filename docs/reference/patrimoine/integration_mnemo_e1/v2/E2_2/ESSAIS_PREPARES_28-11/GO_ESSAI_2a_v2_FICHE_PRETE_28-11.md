# FICHE DE GO — essai annulé du lot 2a v2 (variante B) — PRÊTE, NON DÉCLENCHÉE (CORE, 28/11/2026)

**Ne pas exécuter.** Cette fiche devient utilisable seulement quand les trois conditions du §1 sont réunies. Elle ne vaut pas GO.

## 1. Conditions d'ouverture (toutes requises)
1. **Verdict SECURITY écrit** sur les empreintes exactes de `LOT2a_VARIANTE_B_ESSAI_ANNULE_v2_CORRIGE_NON_LANCE.sql`, `99_FIN_RESULTAT_PAR_EXCEPTION.sql` et `00_RELEVE_COMMUN_avant_apres_LECTURE_SEULE.sql` (SHA-256 du fichier `SHA256_E2-2_ESSAIS_PREPARES_28-11.txt` à jour ; le verdict cite les 64 caractères ou leur début vérifiable).
2. **GO distinct de Kris** : « GO essai annulé 2a v2 », daté, portant sur ce fichier SHA.
3. Aucune nuit ni session d'écriture en cours (vérification §3.1).

## 2. Identité de l'essai
Environnement : EOS Recette `obaggzabonueuzgwxmja` · Session : `postgres`, une seule · Nature : un seul bloc DO terminé par exception forcée (jamais de COMMIT) · Effets persistants attendus : **aucun** · Effets non transactionnels attendus : statistiques d'appel et `pg_stat_statements` seulement.
Ce que l'essai établit s'il est conforme : la variante B (octroi transitoire du rôle propriétaire à `postgres`, `SET LOCAL ROLE`, retrait de l'EXECUTE de `mnemo_nuit` sur `carnet_oublier(text,text,text[],bigint)`, retour de rôle, retrait de l'octroi) produit **exactement** la différence d'ACL prévue et laisse les memberships intacts. **Il n'établit rien sur l'application persistante** ni sur les autres fonctions.

## 3. Séquence (chaque étape = une instruction du connecteur, sauf mention)
3.1 **Pré-contrôles** : `00_RELEVE_COMMUN` ; E1-13 v2 ; `pg_stat_activity` (aucune session d'écriture). Références attendues : `acl_fonctions 8325ba70…`, 45 memberships / `5de1c4ea…`, `corps_fonctions f1f214b9…`, `contraintes 69dde66c…`, 57 tours, 3 qualifications, séquence 88, événements 40 / `41e1d0f4…`, registre 18 / `66fd57f8…`, `stats_reset 2026-11-25 16:32:21.581494+00`, `dealloc 0`, `o1` depuis `2026-11-26 18:03:18.203822+00`, nuit `carnet_oublier` depuis `2026-11-26 18:09:51.296972+00`, `track = top`, compteurs `o1` 2 et `carnet_oublier` nuit 1. **Toute différence = arrêt, rien n'est lancé.**
3.2 **Vérification d'empreinte du fichier** : recalculer le SHA-256 du fichier **tel que collé** et le comparer au verdict.
3.3 **Exécution** : coller le fichier en entier, en une seule instruction. Résultat attendu : une **erreur contrôlée** dont le message contient le résultat (verdict, `conditions_d_arret_declenchees`).
3.4 **Post-contrôles, session distincte** : `00_RELEVE_COMMUN` ; mêmes références qu'en 3.1 ; compteurs `o1` 2 et `carnet_oublier` 1 inchangés ; `stats_reset`, `dealloc`, débuts d'entrées inchangés ; memberships **45** (46 = incident bloquant) ; E1-13 v2.
3.5 **Restitution** : dépôt du message complet, des deux relevés et de la comparaison ligne à ligne en `06_SECURITY`.

## 4. Critères de réussite / d'arrêt (rappel du dossier §4.1)
Réussite : `verdict_essai = CONFORME`, `conditions_d_arret_declenchees = []`, post-contrôles identiques aux pré-contrôles, aux écarts autorisés du dossier §3 près. Arrêt : un seul élément de `conditions_d_arret_declenchees`, une différence non autorisée, un membership à 46, une erreur de permission sur l'octroi, ou un changement de `stats_reset`/`dealloc`/débuts d'entrées. **Aucune relance sans accord écrit de SECURITY.**

## 5. Après l'essai
L'application 2a n'est **pas** déclenchée par un essai conforme : elle exige la relecture du résultat par SECURITY, la ratification du fichier d'application, et un GO distinct (G6 du plan).
