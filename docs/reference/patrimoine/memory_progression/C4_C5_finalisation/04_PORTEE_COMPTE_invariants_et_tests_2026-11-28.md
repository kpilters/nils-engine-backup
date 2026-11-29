# Portée `_compte` — compatibilités, invariants et tests (préparation)

**Conclusion** : `_compte` reste un **marqueur fonctionnel explicite de portée**, soumis à validation serveur. Lecture A recommandée (signatures et moteur inchangés, recoupement serveur avec le tour). Rien n'est modifié dans Mnémo ni le pilote ; aucune fixture n'est gelée ; les tests ci-dessous sont **à écrire après ratification SQL**.

## 1. Faits côté Mnémo (lus, non modifiés)
- Vue `mnemo_v_tours` : `coalesce(t.fiche_id,'_compte')`. Moteur : constante `COMPTE="_compte"`, refus de fiche vide. Pilote v2.4.1 : accepte `_compte` ou un UUID canonique. Empreinte de fenêtre : identique pour NULL et `_compte`.
- Côté base (étude CORE) : `nils_ordre_ligne_verifier` refuse `fiche_id` nul (`tour_non_verifiable`) ; `nils_ordre_appliquer` refuse un tour sans fiche (`fiche_non_verifiable`). **Aujourd'hui `_compte` n'a ni ordre durable, ni oubli, ni frontière.**
- Non confirmé : l'état réel des tours sans fiche (NULL, `'_compte'`, ou les deux) ; à confirmer par CORE.

## 2. Compatibilités à ne pas confondre
| Notion | Situation actuelle | Ce qu'il faut vérifier |
|---|---|---|
| Lecture | compatible (vue + moteur) | fenêtre identique NULL / `_compte` |
| Signature | inchangée en lecture A ; nouvelle en lecture B (`p_portee`) | aucune migration en A |
| Pilote | accepte `_compte` ; ne le fabrique pas | test A/D du banc inchangé |
| Empreinte (fingerprint) | invariante NULL/`_compte` | le moteur v0.2.4 changerait les hashes (B uniquement) |
| Ordre durable | **absent** pour `_compte` | dépend de CORE/SECURITY |
| Oubli et frontière | **absents** pour `_compte` | idem |
| Limites mémoire | « fiche » ne couvre pas le compte | liste blanche d'objets |
| Isolation inter-comptes | par `membre` | test d'absence de fuite |
| Isolation compte/fiche | `_compte` ≠ toute fiche réelle | interdire une fiche nommée `_compte` |

## 3. Lectures
- **A (recommandée)** : `p_fiche='_compte'` ⇔ `tour.fiche_id IS NULL`, sinon `portee_incoherente`. Signatures inchangées ; `_compte` n'est jamais accepté comme une fiche ordinaire.
- **B** : nouveau paramètre/composant `p_portee`, moteur v0.2.4, nouveaux hashes, re-qualification. Plus explicite mais coûteuse ; non recommandée avant besoin prouvé.

## 4. Six conditions (SECURITY/CORE)
1. Recoupement serveur tour ↔ marqueur ; 2. interdire une vraie fiche nommée `_compte` ; 3. liste blanche des types d'objets de compte (aucun contenu sportif de fiche) ; 4. mêmes garanties que pour une fiche (ordre, idempotence, oubli) ; 5. engagements de portée compte soumis à la garde C-8 ; 6. tests d'isolation.

## 5. Invariants
- I-1 Aucune ligne `_compte` ne devient ligne de fiche et inversement. I-2 Même empreinte, `_compte` et fiche F1 : états indépendants. I-3 Un oubli de compte ne franchit jamais une fiche ni un autre membre. I-4 Rejeu : sans effet. I-5 La portée ne se déduit pas d'une valeur vide fournie par le client. I-6 Le moteur n'écrit pas `_compte` en base à la place du serveur.

## 6. Tests à ajouter (après SQL ratifié)
`portee_incoherente` ×4 combinaisons (marqueur × tour NULL/réel) ; fiche nommée `_compte` refusée ; indépendance `_compte`/fiche pour même empreinte ; aucun oubli inter-comptes ; idempotence et ordre strict sur `_compte` ; fenêtre inchangée NULL vs `_compte` (déjà couverte, R-M1).
