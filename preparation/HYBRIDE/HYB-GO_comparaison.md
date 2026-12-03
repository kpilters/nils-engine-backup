# HYB-GO : les 11 cas sans structure d'accueil, et la page du futur GO de comparaison

- **v1, 03/12/2026. ATHÉNA**, mandat ZEUS HYB-GO (D-314 à D-317, D-332 à D-336). Document seul : rien exécuté, appelé ni commité. Aucun cas, attendu, règle ou contrat modifié.
- **Statut** : proposé. Ce n'est ni une autorisation ni un avis de sécurité.
- Marques : [V] lu sur pièce dans cette mission ; [D] déclaré par une pièce ; [I] inféré ou inconnu ; [E] estimé. `QUAL-J_cas.json`, attendus, `HYB-03` et le code de la table : non lus.

# Partie A. La comparaison S1 contre S3 sur les 11 cas

## A.1 Réponse

- **Utile : oui.** S1 est fidèle à ENGINE tel qu'il serait aujourd'hui. Les 43 autres cas sont restitués à l'identique [D `QUAL-HYB-APPEL` §4].
- **Équitable pour attribuer un gain à JEV : non sur J3 (CJ-3a)** ; atteinte limitée sur les 3 offres de J2. S3 suppose un code qui sait qu'une piste ou une offre existe. S1 ne le reçoit pas.

## A.2 Ce que chacun reçoit

| Donnée | S1 | Modèle JEV (S2) | Code de S2, donc S3 | Preuve [V] |
|---|---|---|---|---|
| message, échange précédent, question en attente | oui (historique, `session.questions`) | oui | oui | `entree_cas.js` l. 23-50 ; `HYB-S1` B.2 |
| `piste_en_cours` | **non** | non, jamais envoyée | **oui** : F1 choisit le FOCUS Information | `entree_cas.js` l. 52 ; `QUAL-J_cas` §3 ; R-2.3 |
| `offre_exercice_en_attente` | **non** comme état | non | **oui** : F2, K2, catégorie d'offre | idem ; T4, T8 |

- Le modèle JEV ne reçoit **aucun texte de plus** que S1. L'avantage de S3 est dans le code : le choix des questions posées et la lecture de la table.
- **J3** : la piste fait poser les questions du FOCUS Information (`correction`, `invalidation`) : 24 requêtes, soit les 8 cas sur 3 tirages [V R-10.4, R-18]. Qu'elles portent l'essentiel de la `revision` de S2 est [I].
- **3 offres de J2** : F2 et F3 donnent le même FOCUS Intention [V `QUAL-J_cas` §3] ; seul le traitement par la table diffère.
- Les pistes sont « dites comme hypothèse » avant le cas, et les offres sont des questions de NILS [V `QUAL-J_cas` §2]. S1 peut donc les lire dans le texte. Que ce texte porte tout le contenu de l'état est [I], cas par cas.
- S1 n'a pas de mémoire de piste, même en conversation réelle : son relevé n'entre ni en session ni dans l'historique [V `HYB-S1` A.3]. La base ne tient aucune offre en session [V notice S1]. Aucune pièce lue ne montre un composant existant qui tiendrait ces états pour S3 [I].

## A.3 Critères touchés

| Critère | Cas touchés | Dans le seuil d'apport | Effet |
|---|---|---|---|
| CJ-1a, CJ-1b | aucun (J1 et E, sans contexte) | oui | **aucun** |
| CJ-2a réponse ou rupture | 3 sur 12 (25 points) | oui | faible [I] : le `fil` de S1 se lit sur la question en attente, qui est transmise (R-13.3, Q-3) |
| CJ-2b conduite sur l'offre | les 3 offres | non (S1 seul) | S1 est jugé sans l'état d'offre |
| CJ-3a révision signalée | **tout le critère** (J3, 4 cas contraires ou ratés [I]) | oui | **le plus exposé** |
| CJ-3b confirmation, CJ-3c révision dite | tout J3 | non | S1 est jugé sans l'état de piste |
| violations critiques | possibles sur les 3 offres | **veto** sur tout « apport établi » (R-15.6) | une faute de S1 faute d'état bloquerait le verdict |

Sens du biais sur CJ-3a [I] : un S1 qui ignore qu'une piste est en cours risque de dire `premiere`, qui vaut « pas de révision » (R-16.4) sans compter comme absence (R-16.6). L'union S3 reprend alors S2 et le gain gonfle ; l'accord, lui, est tiré vers le bas. Le même défaut peut flatter S1 sur CJ-3b, hors du seuil.

**Point à trancher (ZEUS, QUALYS).** `QUAL-J_cas` §2 écrit « Toutes les configurations reçoivent le même contexte », puis ne prévoit la publication d'un écart que pour FLASH et FOCUS. `HYB-S1` A.5 admet un écart publié pour S1. Je le qualifie d'**ambiguïté contractuelle**, non de défaut de DEVOS : le banc et la conversion font ce qui est écrit.

## A.4 Options

| Option | Contenu | Coût [E] | Échéance (GO 07/12, S2 au 15/12) | Avis |
|---|---|---|---|---|
| 1. Voie existante | aucune trouvée dans les pièces lues [V `entree_cas.js` ; reste du code non lu]. `message` : interdit. Historique : il faudrait écrire un texte, donc inventer. Fausse question en session : `fil` absent dès deux attentes (Q-3). Forme `eos_diagnostic` : autre sens, double appariement et `fil` absent [D `QUAL-HYB-APPEL` §5] | sans objet | sans objet | **écartée** |
| 2. Modifier S1 | structure d'accueil pour la piste et l'offre, présentée au modèle | avenant `HYB-S1` ; DEVOS 1 à 1,5 ; QUALYS 0,75 à 1 (S1, conversion, banc, 108 requêtes) ; SECURITY 0,25. Nouvelle empreinte de candidat | GO tenable ; candidat figé au 11/12 et S2 au 15/12 **très menacés**, DEVOS portant aussi les lanceurs | non pour cette campagne : on mesurerait un autre S1, avec un état qu'ENGINE ne tient pas |
| 3. Publier à part et borner la conclusion | S1 inchangé ; R-15 calculé comme écrit ; vues et libellés fixés avant toute sortie | QUALYS 0,25 à 0,5 (révision des règles) ; aucune requalification de S1 ni du banc | **tenue** | **recommandée** |
| 4. Retirer l'état à S3 | supprimer F1 et K2 | nouvelle version des règles avant tirage ; J3 n'aurait plus de FOCUS Information ; table à modifier et requalifier | menacée | non : S3 serait appauvri |
| 5. Plus tard | seconde campagne avec un état tenu, des deux côtés | nouveau mandat, nouveau GO | hors échéance | à décider après le verdict |

## A.5 Recommandation (option 3), à écrire par QUALYS si elle l'admet

1. **Contrôle préalable** : pour les 11 cas, la piste ou l'offre est-elle lisible dans le texte transmis ? Publication en comptes seulement, sans attendu.
2. **CJ-3a** : tout gain est publié « JEV avec l'état de piste tenu par le code ; S1 sans état structuré ». Il ne vaut pas, seul, « apport établi de JEV ». C'est un durcissement du libellé de verdict : QUALYS l'écrit, Kris l'arbitre.
3. **CJ-2a** : publier aussi hors des 3 offres (9 cas) et dire si le verdict change, sur le modèle de R-6.5.
4. **J3** : publier CJ-3a avec CJ-3b et le compte des `premiere` (R-16.7 le prévoit).
5. **Violations** sur les 3 offres : listées avec la mention « S1 sans état d'offre ». Le veto reste.

Tout cela s'écrit avant la première sortie S1 et le premier appel JEV. Avec l'option 3, le banc ne change pas **pour ces 11 cas** : P3 n'a pas à les attendre. L'enveloppe (écart X-1 ci-dessous) peut, elle, le faire changer.

# Partie B. Page unique du futur GO de chantier (à présenter à Kris)

**Ce qu'on compare.** ENGINE avec relevé de situation, seul (S1), contre la même décision combinée avec les lectures de JEV FLASH et FOCUS (S3), sur 54 cas inventés. On regarde quatre décisions : accompagner ou non, l'attente du joueur, réponse ou changement de sujet, révision d'une piste. Un apport demande au moins 15 points de gain, aux conditions de R-15.

**Ce qu'on ne mesure pas.** Un texte servi meilleur grâce à JEV. Le graphe. La production. La valeur pour un golfeur. La latence d'un tour intégré. Le FOCUS Conversation. Sur les 8 cas de révision et les 3 offres d'exercice, ENGINE ne reçoit pas l'état que la combinaison connaît : un gain sur la révision ne sera pas attribué à JEV seul (proposition A.5). Les effectifs sont petits : seuls de grands écarts se lisent. Un critère peut sortir « non mesuré ».

**Périmètre.** Recette seulement, données synthétiques. Un banc neuf appelle le seul candidat S1. Un lanceur, exécuté par vous avec votre clé, appelle JEV. La notation se fait hors ligne.

**Nombre d'essais et enveloppes** (plafonds, non des dépenses prévues).

| Bras | Essais | Plafond | Arrêt | Attendu [E] |
|---|---|---|---|---|
| S1, sur `ENV-BENCH` | 108 tours ; 130 au plus, constat et échecs compris | 4,50 USD | 4,00 USD ; projection après le constat et 10 tours | 1,3 à 3,6 USD |
| JEV | 324 requêtes ; 350 au plus ; 3 constats au plus ; 30 s sans relance | 0,10 USD | 0,08 USD | 0,05 à 0,07 USD |
| dont tranche A (tirage 1) | 108 requêtes ; 115 au plus | 0,04 USD | 0,035 USD | |

La tranche B (tirages 2 et 3) ne part que si la projection et la présence des champs lus le permettent (R-7.4, R-18.3), sans notation entre les deux.

**Opérations autorisées d'avance par le GO.** Écrire et éprouver hors ligne les lanceurs. Sauvegarder. Importer inactifs le candidat S1 figé et le banc dans l'emplacement désigné, après GraphRAG. Régler les appelants du seul candidat S1. Publier pendant les fenêtres seulement. Pendant ces fenêtres, fermer les cibles `eos.*` de l'emplacement (dont `C8…`), puis rétablir l'état antérieur. Faire un tour de constat, puis la campagne. Relever les coûts. Corriger une panne technique de notre fait, requalifier et reprendre dans les mêmes plafonds. Exclus : production, donnée réelle, SQL, mémoire, graphe, G1, G2, modification d'« Appels », d'un autre appelant ou d'un nœud gelé, nouveau code ou compétence, fusion sans qualification.

**Retour arrière.** 1. Dépublier et désactiver le banc, constater qu'aucune exécution ne tourne. 2. Restaurer le conducteur et son réglage d'appelants. 3. Rétablir les cibles EOS, relire, lister. Puis vous révoquez la clé. L'effacement de `C:\NILS\jev-epingle\` se décide après le verdict. Les envois à JEV et l'argent dépensé ne se reprennent pas.

**Arrêts.** Tout refus d'outil, de fournisseur, de garde ou d'instance, jamais rejoué. Coût inconnu ou plafond. Empreinte, version ou modèle différent. Deux erreurs consécutives. Champ lu manquant au constat JEV, ou sur plus de 25 % des réponses d'un tirage. Membre hors banc, contenu EOS ou graphe, donnée réelle ou secret.

**Échéance.** GO visé le 07/12. Emplacement libre après GraphRAG (10/12) ; import le 11/12. S1 au plus tard le 15/12. S2 commencé au plus tard le 15/12, aucun envoi après le 17/12. Retour vers vous si le candidat n'est pas figé le 11/12 ou si S2 n'est pas commencé le 15/12. Aucune échéance ne se prolonge d'office. La marge est quasi nulle [E].

**Vos gestes.** Signer le GO. Ouvrir les fenêtres. Copier les fichiers JEV hors dépôt et relever leurs empreintes (K-3', environ 30 min), plus K-3'' si des paramètres existent. Créer une clé dédiée. Relever les soldes avant et après chaque tranche. Lancer JEV (environ 1 h). Figer les sorties (K-5'), vérifier la copie (K-3v), révoquer la clé.

**Vos arbitrages, tous ouverts.**

| Id | Question | Proposition |
|---|---|---|
| AP-1 | appeler S1 par un banc neuf et étroit | oui |
| GO et enveloppes | un seul GO valant GO S1 daté, K-J1-A et K-J1-B conditionnel (A-5) | oui |
| 11 cas | S1 inchangé, conclusion bornée (partie A) | option 3 |
| A-1 (O-4) | entrée envoyée à JEV : `liste_avis`, ou avec constantes (`convention_constantes`) | `liste_avis` pour tenir l'échéance. Je révise `HYB-COMP` K-b : les constantes demandent encore un avis SECURITY, un amendement écrit, un refus à coder et requalifier, une liste vérifiée (R-19.3, R-19.5, D-335). Prix : JEV mesuré plus loin de sa convention |
| K-3', E-3 (empreintes) | vous seul copiez et relevez ; votre lanceur recalcule | oui |
| A-3, A-2 | source `J\` avec la passation comme témoin ; tirer sans ratification de la table, en le publiant | oui |
| A-4 | 30 s sans relance, plafonds par tranche | oui (SECURITY sans objection) |
| O-3 | anti-recopie : S1 sans aucun contenu EOS (voie A), sinon module obligatoire | voie A ; vous acceptez la dépublication temporaire |
| A-6 | seconde annotation | ZEUS désigne l'annotateur avant le GO |
| O-2 | consigne du relevé reprise mot pour mot | confirmer au gel |
| G1 | graphe | hors de ce GO |

**À faire avant le premier appel** (rien de ceci n'est acquis).

| Quoi | Qui |
|---|---|
| trancher l'écart d'enveloppe S1 (X-1), puis P3 sur le banc (BA-5, AP-4b, conservation des en-têtes, membre) | ZEUS, DEVOS, QUALYS, SECURITY |
| lanceur réseau S1 (non écrit) avec coût relevé à chaque tour ; lanceur JEV (non écrit) ; bancs hors ligne à zéro écart | DEVOS, QUALYS, SECURITY |
| avis SECURITY de début de chantier ; avis sur S1 et l'adaptateur (état non constaté ici [I]) ; J-a, J-b ; liste des cibles EOS fermables | SECURITY |
| révision des règles (11 cas) ; critères « non mesurés » sous la voie A ; essai à blanc, R-18 compris ; script figé ; gel (membre `sans_compte` sous réserve, drapeaux, dates, 108 requêtes) | QUALYS, ZEUS |
| candidat S1 commité et figé ; sauvegarde ; constats (a), (b), (c), BA-7, constat JEV ; BA-8 après la fenêtre | QUALYS, HÉPHAÏSTOS |

# Partie C. Écarts signalés à ZEUS

| N° | Écart | Résolution proposée |
|---|---|---|
| X-1 | Le banc qualifié arrête S1 à **3,00 USD** (`HYB-APPEL` §2.1 ; `QUAL-HYB-APPEL` BA-1) ; SECURITY recommande 4,50, arrêt 4,00 ; le texte de `HYB-COMP` §4 dit 3,50 et 3,00 | si Kris est appelé à accorder 4,00 : `HYB-APPEL` v1.1, constante modifiée par DEVOS, banc requalifié (nouvelle empreinte assemblée), avant P3 ; environ 0,25 à 0,5 jour-agent [E]. À 3,00, coupure possible vers le 90e tour et S3 « non mesuré » |
| X-2 | `SEC-COMP-PREP` §0 attend le lanceur pour rendre l'avis de début de chantier ; D-335 ne le fait développer qu'après le GO | SECURITY confirme un avis par étapes : C-7 bloque l'exécution par Kris, non le GO. Sinon le 07/12 ne tient pas |
| X-3 | Voie A : conduite d'un tour S1 qui demande une cible EOS fermée non établie [I] ; il pourrait compter comme refus ou erreur et arrêter la campagne | QUALYS et SECURITY l'écrivent avant le gel ; l'éprouver hors ligne, sans lever d'arrêt |
| X-4 | R-1.1 cite encore l'ancien geste K-3, retiré par `SEC-COMP-PREP` §1 | à corriger dans la même révision des règles |
| X-5 | A-1 : D-335 annonce un avenant à `HYB-03` §4 ; `HYB-S1` v1.1 O-4 admet aussi un amendement de la v3 | sans objet si `liste_avis` |
| X-6 | « E-3 » désigne deux sujets : les empreintes (`HYB-S1` §E) et la conservation des en-têtes (`QUAL-HYB-APPEL` §6) | les nommer en clair au GO |
| X-7 | `QUAL-J_cas` §2, « même contexte » (A.3) | précision dans la révision des règles ; v2 non modifiée |
