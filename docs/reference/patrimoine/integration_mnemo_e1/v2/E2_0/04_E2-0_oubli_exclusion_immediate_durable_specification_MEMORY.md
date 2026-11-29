# E2-0 / Livrable 4 — Exclusion immédiate qui survit à la session jusqu'à l'oubli durable (27/11/2026)

Auteur : NILS CORE, à relire avec MEMORY & PROGRESSION. Spécification seule : rien n'est modifié, aucune écriture, aucun appel Cloud, aucune nuit Mnémo. Mnémo et le conducteur restent gelés.

## 0. Conclusion

Aujourd'hui, « oublie ça » n'est respecté **que dans la session en cours**. Dès que la session se termine, la ligne revient dans la lecture, tant que la nuit Mnémo n'a pas exécuté l'oubli (réserve R2-17). La demande d'oubli est déjà **tracée durablement** (qualification `demande_oubli` rattachée au tour et à l'empreinte de la ligne), mais **rien ne l'applique à la lecture** entre la demande et la nuit. Il manque un état intermédiaire : **« exclue en attente d'oubli »**.

Je propose de le calculer à partir de ce qui existe, sans nouvelle table de vérité : demandes d'oubli qualifiées, moins oublis déjà exécutés. Choix du point d'application à trancher avec MEMORY et SECURITY (§ 3).

## 1. Ce qui existe (relevé en lecture seule, base EOS Recette)

| Élément | Constat |
|---|---|
| Oubli de session | Le modèle déclare des références L… / E… dans `oubli_session` ; le **code** les traduit en refus (`oubli:…`) retenus dans l'état de session ; « Préparer la rédaction » retire ces informations avant transmission au modèle (conducteur v0.3.2-mem). Valable seulement pour la session |
| Demande d'oubli durable | `nils_tour_qualification` (tour_id, empreinte, membre_id, qualification ∈ {declaration, demande_oubli}, source, version, cree_le). Pas de colonne de fiche : la fiche se lit sur le tour |
| Exécution de l'oubli | Par Mnémo de nuit : `carnet_oublier_ligne(...)` retire la ligne du carnet, inscrit l'empreinte dans `carnet_oublis`, journalise `oubli`. Elle exige une qualification `demande_oubli` pour la fiche concernée via `nils_ordre_ligne_oubli` |
| Lecture | `carnet_lire_pour_tour` rend toutes les lignes du carnet de la fiche et du compte. Elle ne consulte ni `nils_tour_qualification` ni `carnet_oublis` |
| Levée d'un oubli | Possible, non journalisée (R2-13, comportement ratifié) |

## 2. Définitions à ne pas confondre

| Notion | Sens pour le joueur | Effet | Statut d'engagement |
|---|---|---|---|
| **Oubli** | « Ne retiens plus ça » | L'information cesse d'être utilisée **immédiatement** ; retirée du carnet à l'exécution de nuit ; jamais présentée comme effacée de partout (R2-10 : le tour qui contient la demande reste conservé) | Aucun : « oublié » n'est pas un statut |
| **Abandon d'engagement** | « Je laisse tomber cet objectif » | L'objectif **reste connu** avec le statut `abandonne` ; NILS peut s'y référer sans le relancer | `abandonne` (statuts disponibles : `actif`, `abandonne`, `reporte`, `modifie`) |
| **Report** | « Plus tard » | Reste connu, non relancé tant que reporté | `reporte` |
| **Refus de proposition** | « Non merci » (décision du tour) | Ne touche pas au carnet | Aucun |

Règles : (1) un abandon n'efface rien et ne passe jamais par l'oubli ; (2) un oubli n'est jamais déduit d'un abandon ; (3) la phrase ambiguë « oublie cet objectif » déclenche **l'exclusion immédiate** (le geste le plus protecteur et le plus facile à lever) **puis une seule question** au joueur : « Veux-tu que je n'en retienne plus rien, ou que je note seulement que tu y as renoncé ? » ; (4) la réponse décide : oubli complet ou statut `abandonne` (levée de l'exclusion).

## 3. Mécanisme proposé : l'exclusion « en attente d'oubli »

**État calculé** (aucune donnée nouvelle) : une ligne du carnet de (membre, fiche) est *exclue en attente* si une qualification `demande_oubli` existe pour son empreinte sur un tour de cette fiche **et** que `carnet_oublis` ne contient pas encore cette empreinte (oubli non exécuté).

Cette exclusion doit être appliquée **à chaque lecture, avant tout transmis au modèle**, et **ne dépendre ni de la session ni de l'identité du jour**.

| Option | Où | Pour | Contre |
|---|---|---|---|
| **1. Dans la fonction de lecture** `carnet_lire_pour_tour` | Côté base, avant retour | Une seule source de vérité ; indépendante du conducteur et des appelants | **Modifie Mnémo lecture** : hors périmètre actuel, nouvelle ratification SECURITY, nouvelle qualification |
| **2. Fonction d'aide séparée** `nils_oublis_en_attente(session, tour, jeton)` + filtre dans « Préparer la rédaction » | Base + conducteur | Mnémo lecture strict inchangé | **Modifie le conducteur** (gel levé) ; deux appels au lieu d'un ; règle de filtrage à tenir dans le code du conducteur |
| **3. Vue** `v_oublis_en_attente` lue par le conducteur | Base + conducteur | Idem option 2, droits plus simples | Même effet sur le conducteur |

**Recommandation CORE : option 1** pour la robustesse (la lecture est le seul passage obligé de la mémoire), à condition que SECURITY accepte de rouvrir la fonction pour **cette seule exclusion**, sans autre changement. L'option 2 est la seconde voie si le gel de Mnémo doit être maintenu. **Décision de Kris et SECURITY, après E2-0** : je n'applique rien.

**Points de conception communs** :
- Exclusion **par empreinte** (`nils_empreinte_ligne(texte)`), la même que celle de l'exécution : pas de nouvelle clé.
- Exclusion **bornée à la fiche** de la demande ; une demande portant sur le compte (`_compte`) vaut pour le compte. Aucun effet sur les autres fiches du même compte.
- **Fail-closed** : si l'état « en attente » est illisible, la lecture refuse la ligne concernée ou la lecture entière (à trancher), jamais ne la ressert.
- **Levée** : une réponse du joueur qui lève l'oubli doit retirer l'exclusion et être **journalisée** (ferme R2-13 à cette occasion). Aucun mécanisme de levée n'est spécifié ici.
- **Exécution de nuit** : à l'exécution, la ligne sort du carnet et entre dans `carnet_oublis` ; l'exclusion devient sans objet (aucune double application).
- **Tours consignés** : le tour contenant la demande conserve le texte oublié (R2-10) ; la promesse au joueur reste « je n'utiliserai plus cette information pour te connaître », jamais « c'est effacé de tout ».

## 4. Critères de réussite pour E2a

1. Après « oublie ça » dans la session 1, **une nouvelle session** (autre jeton, autre session, même fiche) ne reçoit plus la ligne, avant toute nuit.
2. La même demande sur la fiche A ne touche pas la fiche B du même compte.
3. Une demande sur une information absente du carnet n'invente rien et n'exclut rien.
4. Après la nuit Mnémo, la ligne est sortie du carnet, l'exclusion n'a plus d'effet, `carnet_oublis` contient l'empreinte, le journal porte `oubli`.
5. « Oublie cet objectif » : exclusion immédiate, une question, puis oubli complet **ou** `abandonne` ; jamais les deux.
6. Aucun terme technique côté joueur, aucune promesse d'effacement total.
7. Avant/après : E1-13 (référence SYNTH-E1 gelée) tout vrai ; référence distincte pour les comptes SYNTH-E2-*.

## 5. Dépendances et décisions attendues

| # | Décision ou travail | Qui |
|---|---|---|
| 1 | Choix option 1 ou 2 (levée partielle du gel de Mnémo ou du conducteur) | Kris, SECURITY, CORE |
| 2 | Comportement fail-closed : ligne seule ou lecture entière | SECURITY |
| 3 | Signal d'intention d'oubli : JEV fournit un signal (`invalidation = oubli_demande`), CORE résout la cible ; cas non nets traités en confirmation, jamais en oubli silencieux | CORE, JEV |
| 4 | Qualification vérifiable (C5) : deux signaux concordants, rejouables | CORE |
| 5 | Prérequis SECURITY du 27/11 (vue SYNTH-E1, droits, R2-1, sonde v3) | SECURITY, CORE |

## 6. Limites

Je n'ai pas lu le code de Mnémo de nuit (Hermes) ni les procédures R2G : la description de l'exécution vient des fonctions SQL. Le volet « levée » et le comportement exact de `nils_ordre_*` ne sont pas spécifiés ici. Rien n'a été testé : tout est spécification.
