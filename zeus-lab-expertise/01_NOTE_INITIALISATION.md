# Note 01 — Initialisation de l'expertise NILS ENGINE

**Date :** 05/12/2026 · **Auteur :** ZEUS LAB EXPERTISE · **Destinataire :** Kris (maîtrise d'ouvrage)
**Nature :** première lecture, sans audit exhaustif et sans modification de NILS.

## 1. Verdict

La première convergence JEV, conducteur et MNÉMO est démontrée sur banc, mais pas encore dans le produit : d'après les fichiers d'état, le Chat tourne avec JEV, sans lecture MNÉMO. NILS est au stade de **pré-Alpha fonctionnelle**.

La stratégie actuelle est bonne dans son ordre général. Deux préalables y manquent : mettre le travail à l'abri et fiabiliser l'instrument de mesure.

## 2. Sources et fraîcheur

| Source | Fraîcheur | Usage |
|---|---|---|
| `nils-engine` : `STATE.md`, décisions et backlog actifs | 04–05/12 | Utiles, mais antérieurs aux derniers résultats (P5-3 encore « prêt à lancer ») |
| Rapports QUALYS, historique IQC, diagnostic de performance | 05/12 | Source principale |
| `mnemo-lab\ETAT_MNEMO_LAB.md` | 05/12 | État MNÉMO déclaré |
| `nils-engine\ETAT.md` | Périmé | Décrit encore l'Alpha en pause |
| [Audit NILS FACTORY et ZEUS 2.0](../00_INDEX.md) | 04/12 | Organisation de la Factory |

**Non consultés :** n8n et Supabase en direct, `DECISIONS.md` en entier, `restreint\`, `quarantaine\`. L'état « en production » ci-dessous est donc déclaré.

## 3. Architecture

- **Historique** (connaissance partielle) : NILS CORE gelé, ancien Mnémo v0.1, chat de recette v0.4.2-r.
- **Actuelle** : Chat n8n → Conducteur RAC → Appels → Calendrier → passerelle FanZone en lecture seule. JEV est consommé en direct, la rédaction passe par OpenAI. MNÉMO (Hermes et Hindsight) produit des synthèses dans EOS, depuis le laboratoire.
- **Cible** : une seule conversation avec des compétences modulaires (Analyste, Mérite, Règles, EOS/GraphRAG, TRAJECTOIRE), pour la plupart non intégrées à ce jour.

## 4. Qualification MNÉMO (P5-3)

### Faits vérifiés dans les fichiers

1. **Le « +10 points » est un composite.** Il mélange 5 scores de la première version (P53-01, 05, 06, 07, 08) et 6 de la seconde. La seconde passe seule donne +6,2 (89 contre 95,2).
2. **Les scores ne se recalculent pas.** `evaluer_iqc.mjs` accorde 4/10 en performance jusqu'à 14 s de latence moyenne et 2/10 au-delà, soit un total maximal de 94 ou 92. Huit des douze notes de la seconde passe dépassent ce maximum :

| Situation | Mode | Note publiée | Maximum calculable |
|---|---|---:|---:|
| P53-02 | AVEC | 96 | 94 |
| P53-03 | SANS | 95 | 94 |
| P53-03 | AVEC | 95 | 94 |
| P53-04 | AVEC | 96 | 94 |
| P53-U1 | AVEC | 95 | 92 |
| P53-U2 | AVEC | 95 | 92 |
| P53-U3 | SANS | 94 | 92 |
| P53-U3 | AVEC | 94 | 92 |

3. **Une « victoire » MNÉMO s'est jouée sans mémoire.** Sur P53-04, la synthèse était à l'état `invalidated_pending_forgetting`, et le mode AVEC est quand même préféré (+2). Les victoires attribuables sont au mieux 3 sur 6.
4. **Constat retiré (erroné).** J'avais écrit que l'aveugle n'était pas prouvé. Les scripts de préparation, hors dépôt, alternent bien l'ordre des variantes et conservent les clés. Voir la [note 03](./03_AVIS_LOT1_PERFORMANCE.md).
5. **La représentativité est faible.** 11 situations, 3 profils synthétiques, une exécution chacune. Les situations U1 à U3 ne figurent pas dans le banc versionné `p53_mnemo_01.json`.

### Appréciation

Le bénéfice de MNÉMO est plausible et visible à la lecture (conseil putter et fers nettement meilleur sur P53-U1), mais son ampleur n'est pas établie. Rien n'indique une manipulation. La preuve n'est pas rejouable en l'état.

## 5. Performance

Le diagnostic de ZEUS repose sur 5 exécutions et paraît cohérent :

- la rédaction par le modèle prend environ 5 s ;
- les nœuds Code passent de 1,8 s en solo à 6–10 s avec 4 à 6 exécutions simultanées, ce qui annonce aussi un plafond de montée en charge ;
- la voie Calendrier dure 10 à 15 s pour environ 0,1 s de SQL : c'est le gain le plus net à aller chercher.

La sauvegarde du conducteur (`backups\lot1_ref_20261205`) compte 55 nœuds, dont 39 Code, pour environ 838 ko de code. Le lot P1 (`perf\lot1\build_p1_pipelines.mjs`), en préparation, enchaîne ce code dans des nœuds regroupés et redirige certaines références entre nœuds. **Il faut prouver que les sorties sont identiques avant et après, sur des entrées figées, avec un retour arrière prêt.** Les gains annoncés (P1 à P5) sont des estimations, à ne pas additionner.

## 6. Risques significatifs

| ID | Niveau | Risque | Action proportionnée |
|---|---|---|---|
| R1 | Élevé | `engine/alpha/` et `.agents/` non suivis par git. Dernier commit le 04/12 à 09h25, 317 fichiers non suivis, aucun dépôt distant (revérifié le 05/12 à 07h13). | Commit après contrôle des secrets et données personnelles, puis copie hors du poste |
| R2 | Élevé | IQC non reproductible alors qu'il sert aux décisions | Notes par dimension, calcul par script, scripts et clés versionnés, plusieurs répétitions |
| R3 | Élevé avant joueurs réels | Mémoire individuelle et flux vers des fournisseurs externes : pas de dossier consentement, conservation et effacement consulté | Condition d'entrée de P5-4 |
| R4 | Modéré | Alpha sur les projets Supabase de production et l'instance n8n existante ; le dossier dédié n'isole pas les droits | Acceptable pour un seul testeur, à réexaminer avant ouverture |
| R5 | Modéré | Production des synthèses MNÉMO dépendante du laboratoire et d'un poste | Définir son exploitation (planification, panne, coût) |
| R6 | Modéré | Données Calendrier douteuses affichées au joueur : deux orthographes proches d'un même e-mail de contact, une URL de club en `.ccm`, non signalées dans le rapport. Origine probable dans la source (hypothèse). | Contrôle de qualité des contacts à la source |
| R7 | Modéré | Registres de décisions multiples et divergents | Un seul état courant fait foi |
| R8 | Modéré | La session d'expertise dispose de connecteurs capables d'écrire (n8n, Supabase, Vercel, messagerie), non utilisés | Les désactiver ou les limiter à la lecture |

## 7. Stratégie : amendements proposés

1. **Ajouter une étape 0** : versionner et figer la référence avant d'optimiser.
2. **Borner l'optimisation.** Proposition en solo : médiane d'au plus 8 s en rédigé et 6 s en Calendrier, avec une mesure séparée en charge. La grille actuelle vise 10 s et 6 s.
3. **Alléger la recette** : un noyau rejouable (routage, oubli, cloisonnement des joueurs, budget, panne MNÉMO), complété par les essais de Kris en golfeur sans attendre la fin.
4. **Faire la modularité dans le code source et les contrats**, pas en empilant des sous-workflows, coûteux à l'exécution. La prouver en ajoutant une seule compétence.

## 8. Décisions et transmissions

**Décisions de la maîtrise d'ouvrage :** seuils de sortie de la phase performance, contenu d'Alpha 1, Go/No-Go P5-4. Recommandation sur ce dernier : **No-Go tant que R2 et R3 ne sont pas traités.**

**À transmettre à ZEUS en priorité :** le commit (R1), puis la preuve d'équivalence du lot P1.

## 9. Documents réellement utiles

1. Une définition d'Alpha 1 : joueurs visés, parcours attendus, critères de sortie.
2. Les feuilles de notation QUALYS de la seconde passe et la consigne de l'évaluateur.
3. La cartographie des données personnelles : fournisseurs, conservation, consentement, effacement.
4. Le contrat JEV et son tarif, encore en attente.
5. Plus tard, l'inventaire EOS Knowledge et GraphData.
