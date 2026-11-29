# LOT 2c — C-8 : contrat cible d'écritures ordonnées pour les engagements (CONCEPTION — rien à appliquer)

CORE — 28/11/2026. Remplace la solution transitoire « pierre tombale interdisant toute redéclaration » (abandonnée sur décision de Kris : elle bloquerait aussi la reprise légitime). Les fichiers `LOT2c_*` de E2_1 (table `carnet_engagements_oublies`, trigger `nils_garde_engagement_oublie`) sont **retirés du dossier** ; ils n'ont jamais été appliqués.

## 1. État relevé (lecture seule, 28/11)
- `objectif_declarer(p_membre,p_fiche,p_cle,p_engagement jsonb)` : EXECUTE `service_role` + propriétaire ; insère dans `carnet_engagement_cles` (on conflict do nothing) et ajoute l'engagement ; **aucun argument d'ordre**. Empreinte du corps `a94817ce…`.
- `carnet_oublier(text,text,text[],bigint)` : vide le carnet, sans ordre ni qualification (EXECUTE `service_role` conservé ; retiré à la nuit par 2a).
- `engagement_changer_statut(…, bigint, integer)` passe déjà par `nils_ordre_appliquer` : modèle à suivre.
- `nils_ordre_appliquer(membre, fiche, composant, objet_cle, session, tour_id, op_idx, nature, hash)` → `applique | doublon | obsolete | conflit | refuse` ; clé d'ordre `(tour_id, op_idx)` ; frontière d'oubli `(oubli_tour_id, oubli_op)` : tout `(tour, op) <= frontière` est `obsolete`.
- Aucun workflow n8n lu (16, dont toute la chaîne NILS) n'appelle `objectif_declarer` ni `carnet_oublier` : la migration de signature n'a **aucun appelant n8n connu** à migrer (à confirmer par la lecture des ~70 workflows restants et par les appelants applicatifs Fanzone/front, hors n8n : C4).

## 2. Contrat cible
1. **Frontière** : composant `engagements`, objet `engagement:<clé>`, natures `fait` (déclaration/reprise) et `oubli`.
2. **Déclaration** : nouvelle surcharge `objectif_declarer(p_membre, p_fiche, p_cle, p_engagement, p_session, p_tour_id, p_op_idx)` ; l'écriture n'a lieu que si `nils_ordre_appliquer(…, 'engagements', 'engagement:'||p_cle, p_session, p_tour_id, p_op_idx, 'fait', <hash de l'engagement>)` rend `applique` ou `doublon`.
   - `obsolete` (rejeu plus ancien que l'oubli) → **aucune écriture**, aucune recréation de clé ni d'engagement ;
   - tour plus récent que la frontière → **reprise légitime** acceptée ;
   - `doublon` → idempotent ; `conflit`/`refuse` → refus visible.
3. **Oubli d'un engagement** : chemin qualifié `demande_oubli` (C5), tour appartenant à (membre, fiche), inscrit par `nils_ordre_appliquer(…, 'oubli')` puis retrait de la clé et de l'engagement (décision de Kris du 27/11 : oubli d'un objectif = retrait de l'information **et** de l'engagement). Sans qualification valide : aucune écriture **et aucune remise à zéro de frontière** (même défaut que N-1).
4. **Tous les chemins d'écriture protégés** : `objectif_declarer` (nouvelle surcharge), `engagement_changer_statut` (déjà ordonné), `carnet_consolider` (lignes), tout autre insert dans `carnet_engagement_cles` / engagements. Inventaire à faire par catalogue avant ratification (aucune fonction autre que celles listées ne doit écrire ces tables).
5. **Suppression du contournement** : une fois les appelants migrés (C4), `REVOKE EXECUTE` de l'ancienne surcharge à 4 arguments pour `service_role` (lot 2c-bis, GO distinct). Tant qu'elle existe, la protection est contournable.
6. La nuit n'écrit jamais d'engagement (déjà vrai : `objectif_declarer` refusé à `mnemo_nuit`).

## 3. Matrice de test (SECURITY §3.4-6), transaction annulée, fixtures SYNTH-E2-T
| # | Cas | Attendu |
|---|---|---|
| E1 | oubli puis rejeu **antérieur** de la déclaration | `obsolete`, aucune clé ni engagement recréés |
| E2 | oubli puis déclaration **postérieure** (reprise) | acceptée, nouvelle frontière d'ordre `fait` |
| E3 | rejeu identique | `doublon`, état inchangé |
| E4 | clé d'un autre membre ou d'une autre fiche | refus, aucune écriture |
| E5 | oubli sans qualification valide / tour hors (membre, fiche) | refus, frontière préservée |
| E6 | `carnet_a_confirmer` et signaux | non recréés par le rejeu obsolète |
| E7 | ancienne surcharge 4 args (tant qu'elle existe) | documentée comme contournement ; testée **refusée** après 2c-bis |
| E8 | login de nuit | `objectif_declarer` : `permission denied` (inchangé) |

## 4. Dépendances (rien n'est ratifiable avant)
- **C2/R2-6** : arbitrage du chemin d'écriture (qui appelle la nouvelle surcharge, avec quel tour/session/index) — Kris/MEMORY/SECURITY.
- **C4** : inventaire des appelants de la signature (n8n lu : aucun ; applicatif Fanzone/front à confirmer).
- **C5** : qualification de la demande d'oubli d'engagement vérifiable (JEV/CORE), rattachée au tour.
- **Risque résiduel** (SECURITY) : seul `service_role` peut recréer un engagement oublié ; acceptable pour une première nuit E2 **tant que les scénarios E2 excluent « oublie cet objectif » de bout en bout**. Sinon 2c devient préalable.

## 5. Ce que CORE livrera dès l'arbitrage C2/R2-6 (sous-lot prêt à qualifier)
SQL de la nouvelle surcharge (SECURITY DEFINER, `search_path ''`, propriétaire dédié, EXECUTE `service_role` seulement), chemin d'oubli d'engagement, retour arrière (DROP de la surcharge), tests E1–E8, attendu `corps_fonctions` (nouvelle fonction ⇒ valeur modifiée) et ACL. Aucun SQL n'est fourni aujourd'hui pour ne pas figer un contrat avant l'arbitrage.
