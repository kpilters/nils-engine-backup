# GR-ESS : chemin vers les premiers essais conversationnels sur le graphe EOS (recette)

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (D-323 ; GO GR-A, D-230, jusqu'au 10/12 inclus, 0,50 USD). **Statut** : proposé. Rien exécuté, aucun contrat gelé modifié, aucune voie de conception nouvelle.
- **Notation** : [V] lu par moi sur la pièce citée ; [D] fait rapporté par un agent ou par Kris, non vérifié par moi ; [I] inféré ; [H] estimation ; [NV] non vérifié. L'état de n8n et de la base n'est jamais [V] ici.

## 1. Le plus petit premier essai utile

Une seule conversation fictive de trois messages au plus (GC-01, GC-02, GC-03 de `GR-06` §7.2, texte final figé par QUALYS), membre `banc-`, jouée par HÉPHAÏSTOS dans une fenêtre fermée ensuite. Kris lit lui-même les réponses servies sur son poste (précédent `SEC-CHARGE` §D [V], à reprendre dans l'avis).

**Ce qu'il montrera**
- Un joueur fictif demande un exercice parce que ses putts courts ne rentrent pas.
- NILS interroge le vrai graphe installé en recette et pose une question de diagnostic venue de ce graphe.
- Le joueur répond ; NILS pose une seconde question ou donne un exercice, redit avec ses mots, sans recopier le texte source.
- Si la protection contre la recopie bloque, la réponse de repli est visible et comptée à part.
- Kris peut juger si les deux questions sont fluides ou lourdes.

**Ce qu'il ne montrera pas**
- Une conversation libre avec Kris : les messages sont figés (GR-A).
- La qualité conversationnelle en général : le candidat `v0.4.2-r-rc` sert aux essais techniques, sa base reste refusée fonctionnellement (D-189, D-146).
- L'explication sans demande d'exercice, l'accord à une offre, le refus, le petit jeu (GC-04 à GC-12, ensuite, dans l'ordre).
- JEV, la mémoire, la production, la restitution mot pour mot.
- La compréhension du sens : la réponse du joueur est appariée par les mots. L'appariement de GC-02 n'est pas garanti [NV].

**Réussite minimale** (`GR-06` §7.3) : GC-01 et GC-02 avec appel au graphe exécuté, résultat rendu, `traces.recopie` présente, zéro suite de 8 mots servie, zéro `repli_technique`. Un repli efface le parcours [V `GR-Q1` §3] : un repli dès GC-01 réduit l'essai à un message ; le dialogue ne se rejoue pas.

## 2. État de départ

| Objet | État |
|---|---|
| Séance SQL | essai et installation conformes [D Kris, D-323] ; fidélité et L-2 en cours (POSÉIDON), résultat inconnu |
| `C8…` | deux nœuds écrits, inactif, non publié, état `1b13e9c8…faa3` [D D-289] ; P-1, P-2, P-4, P-5 satisfaites ; P-3, P-6 manquent [V `SEC-GR-P4`] |
| Anti-recopie | candidat qualifié, chargé dans `7DOJzipKe6FNqAPJ`, inactif [D D-198, D-202] ; état actuel [NV] ; module sur formes du graphe conforme (QF-05 remplacé) [D D-272, D-279] |
| Banc D3 | préparé ; relecture QUALYS en cours ; provisoire : écarts BC-06, BC-10, BC-11 et membre de banc, BC-14 invérifiable [D D-319] ; BR-1 à BR-6 non traduits |
| « Appels » | admet l'emplacement [D D-181] ; recopie les paramètres `eos.consulter` vers `C8…` [V `EOS-P0` §2] ; transmission en retour de `cc2.sources` [NV] |

## 3. P-0, B-e et appelant depuis D-266

| Point | Sort |
|---|---|
| **P-0** (refus de `modifier` et `publier` de l'appelant tant qu'APP-4 était sur `main`) | **levé** : fusion annulée, référence APP-3 `132ea866…` rétablie ; appelant constaté conforme et inactif [D D-266, `MNEMO\A1-C4_constat`]. Aucun geste de Kris. E4 de `GR-06` et la ligne P-0 de `NOTICE_D3` §4 sont **caducs** |
| **Appelant `4U4zWJNCNq1GNvk3` visant `tldnCqO3wxXzB1Nx`** | c'est son **état de repos**, pas un blocage. Au tour B, il a été passé sur `7DOJzipKe6FNqAPJ` par `modifier`, publié, dépublié, puis remis sur `tldn…` [D `V2-TOUR-B` §2]. Le même geste est à refaire à chaque fenêtre, avec un `lire` neuf (constat périssable) |
| Couverture par GR-A | O-6 couvre les fenêtres avec cet appelant [V]. Il ne nomme pas son `modifier` : mon interprétation est qu'il fait partie de la fenêtre [I] ; **SECURITY doit l'écrire** (sinon question K-3) |
| **B-e** (anti-recopie actif, `C8…` émettant `cc2.sources`) | **non remplie**, indépendamment d'APP-4. Acquis : code écrit non publié, module qualifié et chargé. Manquent : publication, banc conforme, contrôle relu dans l'emplacement (`GR-06` §7.3) |

## 4. Suite ordonnée

| N° | Étape | Resp. | Prérequis | SECURITY | Quand |
|---|---|---|---|---|---|
| S1 | Fidélité et L-2 | POSÉIDON | séance SQL | déjà autorisé | en cours ; écart : arrêt |
| L1 | Verdict du banc D3 | QUALYS | en cours | non | maintenant, local |
| L2 | Corrections D3 ; chemin appelant, emplacement, « Appels », `C8…` ; candidat de banc | DEVOS | L1 pour finir ; lecture possible tout de suite | avis en S4 | maintenant, local |
| L3 | Fichiers de campagne du banc et de la conversation (hors dépôt), simulations, BR utiles, session conservée sur trois tours | QUALYS (outillage avec DEVOS) | L2 pour le banc | avis en S4 et S6 | maintenant, local |
| S2 | Avis **P-6** (empreintes, `-GoRef`, `-EtatAttendu`) | SECURITY | S1 conforme | oui | dès S1 |
| S3 | GO ZEUS ; publication de `C8…` (O-5), deux lancements au plus | HÉPHAÏSTOS | S2 ; aucune autre campagne sur `C8…` | couvert par S2 | après S2 |
| S4 | Revue des réglages publiés ; autorisation du banc (candidat, fenêtre, appelant, BC-10, BC-14, relevé) | SECURITY | S3, L2 qualifié (QUALYS), L3 | oui | un seul avis |
| S5 | Fenêtre de banc sans modèle ; verdict | HÉPHAÏSTOS, QUALYS | S4 | non, sauf écart | après S4 |
| S6 | Avis avant premier tour : banc conforme, contenus de tiers vers le fournisseur du modèle et exécutions parentes, extraction, lecture par Kris | SECURITY | S5 | oui (peut être rendu conditionnel dans S4, à son choix) | après S5 |
| S7 | Rechargement de `477a9fae…` relu ; fenêtre GC-01 à GC-03 ; fermeture ; mesure | HÉPHAÏSTOS, QUALYS | S6 | non, sauf écart | **premier essai** |
| S8 | Kris lit ; puis GC-04 à GC-12 si fermeture sans écart et arrêt de coût non atteint | ZEUS, HÉPHAÏSTOS, QUALYS | S7 | non, sauf écart | avant le 10/12 |

**Trois points à régler dans L2 et S4** (aucun ne demande Kris)
1. **BC-10** envoie un membre non `banc-`, alors que `SEC-GR-CHANTIER` §4.9 en fait un arrêt. C'est une contradiction de mon plan `GR-06` §7.1. Proposition : retirer BC-10 de l'exécution en ligne et le publier « non exécuté » ; attendus de QUALYS inchangés. Le garder exige un accord écrit de SECURITY.
2. **BC-14** : établir sur la copie d'« Appels » que `chaine[0] = banc` arrive à `C8…`, et que le relevé permet de le vérifier. Sinon même traitement. Le critère « BC-01 à BC-14 conformes » devient alors « conformes, hors cas retirés par accord écrit de QUALYS et SECURITY, publiés ». `GR-06` n'est pas gelé ; ZEUS tranche sur ces deux accords.
3. **Retour du banc par l'appelant et l'outil de campagne** : l'outil attend la réponse d'un conducteur ; accepter celle d'un banc est [NV]. C'est le principal risque technique. À prouver hors ligne dans L2 et L3, y compris le passage des gardes de `n8n_acces` ; toute ligne à ajouter à la liste des codes admis (E15) est une protection, donc revue SECURITY avant fusion. L'entrée attendue par « Appels » a une forme écrite (`EOS-P0` §4), différente des enveloppes de `cas_banc.json` : DEVOS adapte.

## 5. Ce qui exige Kris

**Sur le chemin nominal : aucun geste ni accord avant le premier essai.** Kris lit le résultat (S8). Les questions suivantes ne se posent que si leur condition se réalise.

| N° | Condition | Question exacte |
|---|---|---|
| K-1 | fidélité ou L-2 non conforme | « L'écart suivant est constaté : […]. Appliquez-vous `GR_A_retrait.sql` en EOS Recette, aux conditions de `SEC-GR-FINAL` §3 ? » |
| K-2 | refus d'outil hors des conditions de la doctrine §3 | « Autorisez-vous [agent] à reprendre [étape], sans rejouer ni reformuler [action refusée], avec arrêt au premier nouveau refus ? » |
| K-3 | SECURITY juge le `modifier` de l'appelant non couvert | « Dans GR-A, autorisez-vous HÉPHAÏSTOS à modifier les seuls paramètres de fenêtre de l'appelant `4U4zWJNCNq1GNvk3` (cible `7DOJzipKe6FNqAPJ`, campagne, échéance), puis à le remettre dans l'état trouvé ? » |
| K-4 | premier essai non joué le 09/12 au soir | « Prolongez-vous GR-A jusqu'au 17/12 inclus, à périmètre, nombre d'essais et enveloppe inchangés, sous avis SECURITY renouvelé ? » |
| K-5 | anomalie à la publication (connecteur non relu à faux, code 4) ou troisième lancement | gestes K-e ou K3, K4 prévus par `SEC-GR-CHANTIER` §3 ; « Autorisez-vous un troisième lancement de publication de `C8…` après correction et nouvel avis ? » |
| K-6 (**ouvert**, facultatif, après le premier essai) | Kris veut converser lui-même | « Souhaitez-vous dialoguer vous-même avec le candidat sur le graphe (membre `banc-`, rien de personnel, dans les 12 tours et 0,50 USD), après avis SECURITY ? GR-A n'admet aujourd'hui que des messages figés. » Recommandation : pas avant lecture du premier essai |

Les trois arbitrages de `GR-06` §8 sont acquis (D-258).

## 6. Date, risques, repli

**Date visée : 07/12 ; réaliste : 07 au 08/12** [H]. Jalons : 04/12 S1, S2, S3 ; 04 au 05/12 L2, L3 qualifiés ; 07/12 S4, S5 ; 07 au 08/12 S6, S7 ; 09/12 réserve et suite des tours ; 10/12 fermeture. Suppose des sessions disponibles chaque jour ouvré ; la fin de semaine du 05 au 06/12 n'est pas comptée comme acquise.

**Coût** [H] : banc sans appel de modèle [I] ; trois tours entre 0,07 et 0,16 USD ; douze tours peuvent atteindre l'arrêt à 0,40.

| Risque | Parade |
|---|---|
| Le banc ne passe pas par l'appelant ou l'outil de campagne | preuve hors ligne dès maintenant ; échec : arrêt, compte rendu le jour même |
| Refus d'outil (fréquents le 03/12) | listes de fichiers et formes de commandes dans chaque mandat ; étapes indépendantes poursuivies (§3 de la doctrine) |
| L-2 non conforme, publication en écart | K-1, K-5 ; le second lancement consomme environ un jour [H] |
| « Appels » perd `sources` | contenu fermé par défaut, B-e non remplie [V `GR-06` §1] ; « Appels » ne se modifie pas : arrêt |
| Repli dès le premier tour | résultat publié tel quel ; pas de rejeu |
| Croisement avec la comparaison JEV | `SEC-COMP-PREP` recommande `C8…` dépublié pendant les fenêtres S1 [D D-317] : ZEUS place les fenêtres GraphRAG avant |

**Repli** : sans tour avant le 10/12, on ferme les fenêtres et l'on remet à Kris le résultat du banc s'il a été joué (le graphe répond ou non en recette, sans conversation) ; `C8…` peut rester publié aux réglages d'O-5 [V] ; puis K-4. Une démonstration hors ligne sur données inventées existe déjà (`GR-D2`) : elle ne vaut pas essai.

## 7. Mandats prêts à lancer

ZEUS joint à chacun la liste nominative des fichiers, empreintes, dossiers et sous-dossier temporaire propre. Communs : un programme par commande, Node épinglé, aucun listage, aucun texte du graphe au dépôt, arrêt au premier refus.

**M1, DEVOS, maintenant (local, hors ligne).** « GR-D3-COR. Sur les seuls fichiers nommés : `GRAPHRAG\D3\`, référence `K2\campagnes\workflow_appelant_campagne.json` (`132ea866…`), copie désignée d'« Appels » (`b84cd50c…33d9`), `EOS-P0_lecture` §4, candidat de l'emplacement, outils `n8n_acces` et de campagne désignés. Établir : cinq faits de `NOTICE_D3` §5 ; `chaine`, `simulation`, `causes: []`, membre, retour de `sources` à travers « Appels » ; acceptation de la réponse d'un banc par l'outil de campagne ; gardes `n8n_acces`. Corriger selon `QUAL-GR-D3`. Livrer le candidat de banc seul. Un fait faux : arrêt et compte rendu, sans adapter l'appelant, « Appels » ni les outils. »

**M2, QUALYS, après son verdict D3 (local).** « GR-Q3. Fichiers de campagne hors dépôt pour le banc et pour GC-01 à GC-12, références `GO_CAMP_` neuves désignées par ZEUS, simulations sans envoi ; paramètres de BR utiles ; vérifier que la session porte la question d'un tour au suivant ; qualifier le candidat de M1 ; aucun attendu figé modifié ; avis écrit sur BC-10 et BC-14. »

**M3, SECURITY, dès que GR-L2 est conforme.** « GR-P6. Avis daté P-6 (`SEC-PUB-C8` §5, `SEC-GR-P4` §7) : empreintes, `-GoRef`, `-EtatAttendu`. Dire aussi : le `modifier` de l'appelant est-il dans O-6 ; conditions attendues pour l'avis banc (S4) et premier tour (S6), dont BC-10, extraction et lecture par Kris. »

**M4, HÉPHAÏSTOS, après M3 et GO ZEUS.** « GR-PUB. Publier `C8…` par `appels_publier.ps1` aux seules valeurs de l'avis P-6, relire les réglages, rapport sans secret ; aucun appel du workflow ; code non nul : arrêt. »

**M5, SECURITY puis HÉPHAÏSTOS puis QUALYS, après publication.** S4 à S7 : mandats à écrire sur le précédent `SEC-CHARGE` §C et §D (fenêtre de 30 minutes au plus, appelant dépublié d'abord et remis dans l'état trouvé), avec les candidats et empreintes issus de M1 et M2. Non lançables avant.

## 8. Écarts à signaler à ZEUS

- `NOTICE_D3` §4 cite P-0 comme actif : caduc depuis D-266.
- BC-10 contre `SEC-GR-CHANTIER` §4.9 (§4 ci-dessus).
- Suite de recopie à 35/36 sur `main` (C-4 de `QUAL-GR-D1`, D-275) : suite donnée [NV] ; à régler sans affaiblir d'attendu avant de s'appuyer sur elle (`SEC-GR-S2` §6.5).

## 9. Exécution (ATHÉNA)

Read, Grep et l'écriture de ce seul fichier. Lus au-delà de la liste du mandat, par chemin nommé, pour le §3 et le chemin du banc : `ETAT.md`, `EOS-P0_lecture`, `V2-TOUR-B_rapport`, `SEC-CHARGE_avis` (extraits), `A1-C4_constat`, `SEC-GR-FINAL`, `GR-Q1_epreuves`, extraits de `outils\n8n_acces_commun.ps1`, `BACKLOG.md` à partir de la ligne 200. Non lus : `QUAL-GR-D3` (en cours), rapport GR-L2, workflows et copies de recette. Aucun refus, aucune commande, aucun listage ; aucun chemin interdit ouvert. Notices de serveurs injectées : non suivies, aucun outil `mcp__` appelé.
