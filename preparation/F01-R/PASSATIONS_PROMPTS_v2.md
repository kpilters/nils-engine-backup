# F01-R — Prompts de passation prêts à coller (v2, 29/11/2026)

Préparés par ZEUS pour Kris (D-044, A1). Ils remplacent l'usage de `ENVOI_PASSATIONS.md`, qui est conservé pour l'historique. Le texte standard est repris **à l'identique** de `C:\NILS\cadrage\03_MESSAGE_PASSATION_CHANTIERS.md`. Le complément de chaque chantier vient de EX-01 (ATHÉNA), d'ATLAS-E01 et des avis de SECURITY.

Aucune passation n'existe [V Glob ATHÉNA, 29/11]. Nom de fichier à garder : `PASSATION_<CHANTIER>_2026-11-28.md`, même s'il est écrit plus tard. Les questions de qualification de QUALYS pour JEV et CORE sont livrées à part (`preparation/QUAL-SOCLE-01/QUESTIONS_JEV_CORE.md`).

## Liste consolidée, par priorité

| Prio | Responsable | Impact sur le chemin critique | Statut |
|---|---|---|---|
| 1 | CORE (répond aussi pour CONVERGENCE, 08_CONVERGENCE) | Conducteur et P2 : sans cette passation, aucune fiche « prête », aucun import du conducteur v0.4 (D-044), aucun GO 2 | absente |
| 1 | MEMORY (03_MEMORY_PROGRESSION) | memoire en lecture E1 dans l'Alpha ; prérequis de G5 et L7 ; risque d'opération laissée à moitié faite | absente |
| 1 | JEV (avec R4 et AIG, 04_JEV) | Critère de l'Alpha : seuils du contrat commun R4/AIG v2 ; statut des entrées R3 qui conditionne l'import du conducteur | absente |
| 2 | SECURITY (chantier, 06_SECURITY) | Ratifications qui conditionnent MEMORY et la P4 ; secrets annoncés dans les dossiers partagés | absente |
| 2 | SKILLS (05_SKILLS, répond aussi pour le patrimoine ANALYTICS) | P4 (bêta B1) ; données personnelles à assainir dans ses documents | absente |
| 3 | GOLF INTELLIGENCE (02_GOLF_INTELLIGENCE) | P5 ; conseil de jeu au niveau actuel en B1 ; classement des corpus A, B et C | absente |
| 3 | TRAJECTOIRE (10_TRAJECTOIRE) | P6, hors Alpha et hors B1 | absente |
| 3 | LEGACY (NILS LEGACY) | Baseline de production (I2) ; registre du patrimoine ; matrice de convergence L8 | absente |
| — | DATA PLATFORM | Aucun responsable : Kris le renseigne ou désigne qui le fait (gabarit 03). Indice [D] : tâches Windows « NILS Calendrier » (×3) et « NILS_Merite » (×2) sur le W3, proches de Hermes | sans destinataire |

Ordre conseillé : CORE, MEMORY et JEV aujourd'hui ; SECURITY et SKILLS ensuite ; GI, TRAJECTOIRE et LEGACY quand c'est possible. Une session fermée ou perdue : sa passation est reconstituée à partir des fichiers et marquée [DÉCLARÉ] (gabarit 03).

---

## CORE (répond aussi pour CONVERGENCE, 08_CONVERGENCE) — priorité 1

```
PASSATION DE CHANTIER — NILS ENGINE

Le programme NILS est repris par une coordination unique (ZEUS), qui n'aura pas
accès à cette conversation. Tout ce qui n'est pas écrit dans ta passation sera
considéré comme inconnu.

Écris un fichier PASSATION_CORE_2026-11-28.md dans ton dossier NILS SHARED.
Ne modifie rien d'autre. Ne lance aucun travail nouveau pour l'écrire.
Deux pages au maximum, hors annexe.

Pour chaque affirmation, indique son statut :
  [VÉRIFIÉ]  tu l'as constaté toi-même ; cite la preuve (fichier, empreinte, requête)
  [DÉCLARÉ]  tu le tiens d'un document ou d'une autre session ; cite la source
  [INCONNU]  tu ne sais pas ; dis-le plutôt que de supposer

Rubriques, dans cet ordre :

1. PÉRIMÈTRE
   Ce que ton chantier possède, et ce qu'il ne possède pas.

2. DERNIER ÉTAT VÉRIFIÉ
   Date et heure, et ce qui a été constaté.

3. DERNIÈRE ACTION RÉALISÉE
   La dernière chose réellement faite, et où en est son résultat.

4. VERSIONS
   Pour chaque composant : identifiant, version, et où elle se trouve
   (production / recette / développement / brouillon). Une ligne par composant.

5. DÉCISIONS GELÉES
   Contrats, protocoles, corpus et seuils gelés qui te concernent,
   avec leur empreinte et la date du gel.

6. QUALIFICATIONS ACQUISES
   Ce qui a été qualifié, par quel banc, avec quel résultat, et où est la preuve.
   Sépare ce qui a été exécuté de ce qui est seulement préparé.

7. TRAVAUX RESTANTS
   Par ordre de priorité. Pour chacun : ce qu'il reste à faire et l'effort estimé.

8. DÉPENDANCES
   Ce que tu attends d'un autre chantier, et ce que d'autres attendent de toi.

9. BLOCAGES
   Ce qui t'arrête aujourd'hui, depuis quand, et qui peut le lever.

10. AUTORISATIONS
    Chaque GO reçu de Kris : sa date, ce qu'il couvre exactement, et s'il est
    consommé, en cours ou expiré. Liste aussi ce qui est préparé mais non autorisé.
    Une autorisation passée ne vaut pas pour la suite.

11. OPÉRATIONS SUSPENDUES
    Tout ce qui a été interrompu en cours de route, et dans quel état cela a été
    laissé (base, workflow, fichier).

12. PROCHAINE ACTION UTILE
    Une seule : celle que tu ferais en premier, et l'autorisation qu'elle demande.

13. RISQUES DE RÉGRESSION
    Ce qu'une reprise maladroite pourrait casser.

ANNEXE — FICHIERS DE RÉFÉRENCE
   Les dix fichiers au plus qu'il faut lire pour reprendre ton chantier,
   avec leur chemin exact.

Règles :
- Aucun secret, aucune donnée de joueur réel, aucun attendu de corpus scellé.
- Ne corrige pas un document existant pour le rendre cohérent avec ta passation :
  signale l'écart.
- Si deux de tes documents se contredisent, dis lequel fait foi.

COMPLÉMENT DE ZEUS — questions prioritaires (traite d'abord les rubriques 4, 10 et 11)
C1. GO du 28/11 : lesquels sont consommés, en cours ou expirés ? Seul G1 est documenté comme exécuté (ordre G0 à G12 de l'addendum v1.2 r2).
C2. « GO G1 de l'architecte (03:18) » : qui est l'architecte, et ce GO vaut-il GO de Kris ?
C3. Quel document fait foi pour les versions au 28/11 ? Les registres de 08_CONVERGENCE s'arrêtent aux 25-26/11.
C4. INTEGRATION_MNEMO_E1 : les arborescences 01_CORE (A) et 06_SECURITY (B) ont divergé, et aucune n'est complète au regard du manifeste de gel M1/M2 qu'elle contient. Pour chaque sous-dossier, quelle copie fait foi ? Proposition à confirmer ou à corriger : « sources = A ; verdicts et dépôts MEMORY = B ».
C5. Écarts E-1 (v04.v = 2) et E-2 (contexte mémoriel non câblé) au contrat v0.4 gelé : ta proposition (avenant ou maintien), avec ses conséquences. Kris tranchera.
C6. Import du conducteur v0.4.0-cand (daf83f8b…) : prérequis exacts, dont le statut des entrées R3 v1.1 lues par tes tests (B9, A5). L'import ne sera autorisé qu'après ta passation et la réponse de JEV.
C7. Acquis conversationnels de production : dans v0.4, qui remplit la fiche Mérite (aujourd'hui l'interprète Haiku, outil remplir_fiche_merite, LEG-0014) ? Fournis-tu historique_calendrier (LEG-0005) et des tours au format nils_orch_tours (LEG-0041) ? Le menu de secteurs de l'Edge nils-chat-v2 (LEG-0010) est-il rapatrié, documenté ou abandonné ?
C8. K14 (data.lecture_index) : état de l'instruction ; lien avec la RPC nils_memoriser_index et avec l'Edge chat-analyse ?
C9. Alerte de sécurité club.mes_golfs(text) (exécutable par anon) : quels sont ses appelants légitimes ? Ne fais aucun appel de la fonction pour répondre.
```

---

## MEMORY (03_MEMORY_PROGRESSION) — priorité 1

```
PASSATION DE CHANTIER — NILS ENGINE

Le programme NILS est repris par une coordination unique (ZEUS), qui n'aura pas
accès à cette conversation. Tout ce qui n'est pas écrit dans ta passation sera
considéré comme inconnu.

Écris un fichier PASSATION_MEMORY_2026-11-28.md dans ton dossier NILS SHARED.
Ne modifie rien d'autre. Ne lance aucun travail nouveau pour l'écrire.
Deux pages au maximum, hors annexe.

Pour chaque affirmation, indique son statut :
  [VÉRIFIÉ]  tu l'as constaté toi-même ; cite la preuve (fichier, empreinte, requête)
  [DÉCLARÉ]  tu le tiens d'un document ou d'une autre session ; cite la source
  [INCONNU]  tu ne sais pas ; dis-le plutôt que de supposer

Rubriques, dans cet ordre :

1. PÉRIMÈTRE
   Ce que ton chantier possède, et ce qu'il ne possède pas.

2. DERNIER ÉTAT VÉRIFIÉ
   Date et heure, et ce qui a été constaté.

3. DERNIÈRE ACTION RÉALISÉE
   La dernière chose réellement faite, et où en est son résultat.

4. VERSIONS
   Pour chaque composant : identifiant, version, et où elle se trouve
   (production / recette / développement / brouillon). Une ligne par composant.

5. DÉCISIONS GELÉES
   Contrats, protocoles, corpus et seuils gelés qui te concernent,
   avec leur empreinte et la date du gel.

6. QUALIFICATIONS ACQUISES
   Ce qui a été qualifié, par quel banc, avec quel résultat, et où est la preuve.
   Sépare ce qui a été exécuté de ce qui est seulement préparé.

7. TRAVAUX RESTANTS
   Par ordre de priorité. Pour chacun : ce qu'il reste à faire et l'effort estimé.

8. DÉPENDANCES
   Ce que tu attends d'un autre chantier, et ce que d'autres attendent de toi.

9. BLOCAGES
   Ce qui t'arrête aujourd'hui, depuis quand, et qui peut le lever.

10. AUTORISATIONS
    Chaque GO reçu de Kris : sa date, ce qu'il couvre exactement, et s'il est
    consommé, en cours ou expiré. Liste aussi ce qui est préparé mais non autorisé.
    Une autorisation passée ne vaut pas pour la suite.

11. OPÉRATIONS SUSPENDUES
    Tout ce qui a été interrompu en cours de route, et dans quel état cela a été
    laissé (base, workflow, fichier).

12. PROCHAINE ACTION UTILE
    Une seule : celle que tu ferais en premier, et l'autorisation qu'elle demande.

13. RISQUES DE RÉGRESSION
    Ce qu'une reprise maladroite pourrait casser.

ANNEXE — FICHIERS DE RÉFÉRENCE
   Les dix fichiers au plus qu'il faut lire pour reprendre ton chantier,
   avec leur chemin exact.

Règles :
- Aucun secret, aucune donnée de joueur réel, aucun attendu de corpus scellé.
- Ne corrige pas un document existant pour le rendre cohérent avec ta passation :
  signale l'écart.
- Si deux de tes documents se contredisent, dis lequel fait foi.

COMPLÉMENT DE ZEUS — questions prioritaires (traite d'abord les rubriques 2, 10 et 11)
M1. État exact de R2 et R2G en EOS Recette après la restauration du 27/11 : stable ? conforme à quel manifeste ?
M2. L'incident R2 du 26/11 est-il clos ? Une opération est-elle restée ouverte, en base ou dans un workflow ? Si oui, décris son état exact.
M3. Le verdict « W3 acquis avec réserves R-1 à R-8 » a-t-il été ratifié par SECURITY ? Où ?
M4. Neutralisation de phase_a (N-A) : confirme qu'elle est préparée et non exécutée.
M5. Pour l'Alpha, memoire est « intégrée en lecture E1 ». Qu'est-ce qui est qualifié exactement, et par quel banc ?
```

---

## JEV (avec R4 et AIG, 04_JEV) — priorité 1

```
PASSATION DE CHANTIER — NILS ENGINE

Le programme NILS est repris par une coordination unique (ZEUS), qui n'aura pas
accès à cette conversation. Tout ce qui n'est pas écrit dans ta passation sera
considéré comme inconnu.

Écris un fichier PASSATION_JEV_2026-11-28.md dans ton dossier NILS SHARED.
Ne modifie rien d'autre. Ne lance aucun travail nouveau pour l'écrire.
Deux pages au maximum, hors annexe.

Pour chaque affirmation, indique son statut :
  [VÉRIFIÉ]  tu l'as constaté toi-même ; cite la preuve (fichier, empreinte, requête)
  [DÉCLARÉ]  tu le tiens d'un document ou d'une autre session ; cite la source
  [INCONNU]  tu ne sais pas ; dis-le plutôt que de supposer

Rubriques, dans cet ordre :

1. PÉRIMÈTRE
   Ce que ton chantier possède, et ce qu'il ne possède pas.

2. DERNIER ÉTAT VÉRIFIÉ
   Date et heure, et ce qui a été constaté.

3. DERNIÈRE ACTION RÉALISÉE
   La dernière chose réellement faite, et où en est son résultat.

4. VERSIONS
   Pour chaque composant : identifiant, version, et où elle se trouve
   (production / recette / développement / brouillon). Une ligne par composant.

5. DÉCISIONS GELÉES
   Contrats, protocoles, corpus et seuils gelés qui te concernent,
   avec leur empreinte et la date du gel.

6. QUALIFICATIONS ACQUISES
   Ce qui a été qualifié, par quel banc, avec quel résultat, et où est la preuve.
   Sépare ce qui a été exécuté de ce qui est seulement préparé.

7. TRAVAUX RESTANTS
   Par ordre de priorité. Pour chacun : ce qu'il reste à faire et l'effort estimé.

8. DÉPENDANCES
   Ce que tu attends d'un autre chantier, et ce que d'autres attendent de toi.

9. BLOCAGES
   Ce qui t'arrête aujourd'hui, depuis quand, et qui peut le lever.

10. AUTORISATIONS
    Chaque GO reçu de Kris : sa date, ce qu'il couvre exactement, et s'il est
    consommé, en cours ou expiré. Liste aussi ce qui est préparé mais non autorisé.
    Une autorisation passée ne vaut pas pour la suite.

11. OPÉRATIONS SUSPENDUES
    Tout ce qui a été interrompu en cours de route, et dans quel état cela a été
    laissé (base, workflow, fichier).

12. PROCHAINE ACTION UTILE
    Une seule : celle que tu ferais en premier, et l'autorisation qu'elle demande.

13. RISQUES DE RÉGRESSION
    Ce qu'une reprise maladroite pourrait casser.

ANNEXE — FICHIERS DE RÉFÉRENCE
   Les dix fichiers au plus qu'il faut lire pour reprendre ton chantier,
   avec leur chemin exact.

Règles :
- Aucun secret, aucune donnée de joueur réel, aucun attendu de corpus scellé.
- Ne corrige pas un document existant pour le rendre cohérent avec ta passation :
  signale l'écart.
- Si deux de tes documents se contredisent, dis lequel fait foi.

COMPLÉMENT DE ZEUS — questions prioritaires
J1. Statut des entrées R3 v1.1 (4a5d49ee…), lues par les tests du conducteur et recopiées sous CONDUCTEUR_28-11\R3_RESULTATS\entrees_reference\ : développement, banc ouvert ou scellé ? (B9 et A5 de DECISIONS v4)
J2. Classement des corpus de 04_JEV (CORP-01) : développement, banc ouvert ou scellé, avec chemins et empreintes seulement, jamais de contenu.
J3. Verdict R3 « NON CONFORME » : portée et suites prévues pour l'Alpha.
J4. Gel du contrat commun R4/AIG v2 (41dc385e…) : ton accord est noté ; connais-tu la date et la trace du gel par Kris ?
QUALYS a préparé des questions complémentaires sur la qualification. Kris les transmettra à part.
```

---

## SECURITY (chantier, 06_SECURITY) — priorité 2

```
PASSATION DE CHANTIER — NILS ENGINE

Le programme NILS est repris par une coordination unique (ZEUS), qui n'aura pas
accès à cette conversation. Tout ce qui n'est pas écrit dans ta passation sera
considéré comme inconnu.

Écris un fichier PASSATION_SECURITY_2026-11-28.md dans ton dossier NILS SHARED.
Ne modifie rien d'autre. Ne lance aucun travail nouveau pour l'écrire.
Deux pages au maximum, hors annexe.

Pour chaque affirmation, indique son statut :
  [VÉRIFIÉ]  tu l'as constaté toi-même ; cite la preuve (fichier, empreinte, requête)
  [DÉCLARÉ]  tu le tiens d'un document ou d'une autre session ; cite la source
  [INCONNU]  tu ne sais pas ; dis-le plutôt que de supposer

Rubriques, dans cet ordre :

1. PÉRIMÈTRE
   Ce que ton chantier possède, et ce qu'il ne possède pas.

2. DERNIER ÉTAT VÉRIFIÉ
   Date et heure, et ce qui a été constaté.

3. DERNIÈRE ACTION RÉALISÉE
   La dernière chose réellement faite, et où en est son résultat.

4. VERSIONS
   Pour chaque composant : identifiant, version, et où elle se trouve
   (production / recette / développement / brouillon). Une ligne par composant.

5. DÉCISIONS GELÉES
   Contrats, protocoles, corpus et seuils gelés qui te concernent,
   avec leur empreinte et la date du gel.

6. QUALIFICATIONS ACQUISES
   Ce qui a été qualifié, par quel banc, avec quel résultat, et où est la preuve.
   Sépare ce qui a été exécuté de ce qui est seulement préparé.

7. TRAVAUX RESTANTS
   Par ordre de priorité. Pour chacun : ce qu'il reste à faire et l'effort estimé.

8. DÉPENDANCES
   Ce que tu attends d'un autre chantier, et ce que d'autres attendent de toi.

9. BLOCAGES
   Ce qui t'arrête aujourd'hui, depuis quand, et qui peut le lever.

10. AUTORISATIONS
    Chaque GO reçu de Kris : sa date, ce qu'il couvre exactement, et s'il est
    consommé, en cours ou expiré. Liste aussi ce qui est préparé mais non autorisé.
    Une autorisation passée ne vaut pas pour la suite.

11. OPÉRATIONS SUSPENDUES
    Tout ce qui a été interrompu en cours de route, et dans quel état cela a été
    laissé (base, workflow, fichier).

12. PROCHAINE ACTION UTILE
    Une seule : celle que tu ferais en premier, et l'autorisation qu'elle demande.

13. RISQUES DE RÉGRESSION
    Ce qu'une reprise maladroite pourrait casser.

ANNEXE — FICHIERS DE RÉFÉRENCE
   Les dix fichiers au plus qu'il faut lire pour reprendre ton chantier,
   avec leur chemin exact.

Règles :
- Aucun secret, aucune donnée de joueur réel, aucun attendu de corpus scellé.
- Ne corrige pas un document existant pour le rendre cohérent avec ta passation :
  signale l'écart.
- Si deux de tes documents se contredisent, dis lequel fait foi.

COMPLÉMENT DE ZEUS
S1. Le verdict consolidé C4/C5 du 28/11 ratifie-t-il « W3 acquis avec réserves » pour MEMORY ?
S2. 06_SECURITY\INTEGRATION_MNEMO_E1 est-il votre dépôt officiel de verdicts ?
S3. NOTE_SECURITY_secrets_en_clair_n8n_28-11.md : contient-elle des valeurs en clair ? Peut-elle rester dans un dossier lisible par toutes les sessions ? Ne recopie aucune valeur dans ta passation.
S4. Des documents de 05_SKILLS contiennent des données personnelles (noms de joueurs, une adresse électronique). Faut-il les assainir, et qui le fait ?
S5. S-1 en EOS Recette : rappelle les options A et B soumises à Kris, ainsi que l'état de GO-S3, H2 et H4.
```

---

## SKILLS (05_SKILLS, répond aussi pour le patrimoine ANALYTICS) — priorité 2

```
PASSATION DE CHANTIER — NILS ENGINE

Le programme NILS est repris par une coordination unique (ZEUS), qui n'aura pas
accès à cette conversation. Tout ce qui n'est pas écrit dans ta passation sera
considéré comme inconnu.

Écris un fichier PASSATION_SKILLS_2026-11-28.md dans ton dossier NILS SHARED.
Ne modifie rien d'autre. Ne lance aucun travail nouveau pour l'écrire.
Deux pages au maximum, hors annexe.

Pour chaque affirmation, indique son statut :
  [VÉRIFIÉ]  tu l'as constaté toi-même ; cite la preuve (fichier, empreinte, requête)
  [DÉCLARÉ]  tu le tiens d'un document ou d'une autre session ; cite la source
  [INCONNU]  tu ne sais pas ; dis-le plutôt que de supposer

Rubriques, dans cet ordre :

1. PÉRIMÈTRE
   Ce que ton chantier possède, et ce qu'il ne possède pas.

2. DERNIER ÉTAT VÉRIFIÉ
   Date et heure, et ce qui a été constaté.

3. DERNIÈRE ACTION RÉALISÉE
   La dernière chose réellement faite, et où en est son résultat.

4. VERSIONS
   Pour chaque composant : identifiant, version, et où elle se trouve
   (production / recette / développement / brouillon). Une ligne par composant.

5. DÉCISIONS GELÉES
   Contrats, protocoles, corpus et seuils gelés qui te concernent,
   avec leur empreinte et la date du gel.

6. QUALIFICATIONS ACQUISES
   Ce qui a été qualifié, par quel banc, avec quel résultat, et où est la preuve.
   Sépare ce qui a été exécuté de ce qui est seulement préparé.

7. TRAVAUX RESTANTS
   Par ordre de priorité. Pour chacun : ce qu'il reste à faire et l'effort estimé.

8. DÉPENDANCES
   Ce que tu attends d'un autre chantier, et ce que d'autres attendent de toi.

9. BLOCAGES
   Ce qui t'arrête aujourd'hui, depuis quand, et qui peut le lever.

10. AUTORISATIONS
    Chaque GO reçu de Kris : sa date, ce qu'il couvre exactement, et s'il est
    consommé, en cours ou expiré. Liste aussi ce qui est préparé mais non autorisé.
    Une autorisation passée ne vaut pas pour la suite.

11. OPÉRATIONS SUSPENDUES
    Tout ce qui a été interrompu en cours de route, et dans quel état cela a été
    laissé (base, workflow, fichier).

12. PROCHAINE ACTION UTILE
    Une seule : celle que tu ferais en premier, et l'autorisation qu'elle demande.

13. RISQUES DE RÉGRESSION
    Ce qu'une reprise maladroite pourrait casser.

ANNEXE — FICHIERS DE RÉFÉRENCE
   Les dix fichiers au plus qu'il faut lire pour reprendre ton chantier,
   avec leur chemin exact.

Règles :
- Aucun secret, aucune donnée de joueur réel, aucun attendu de corpus scellé.
- Ne corrige pas un document existant pour le rendre cohérent avec ta passation :
  signale l'écart.
- Si deux de tes documents se contredisent, dis lequel fait foi.

COMPLÉMENT DE ZEUS
K1. Le plan opérationnel lot 1 du 28/11 (Recherche et Calendrier) reste-t-il la référence ? G1, G2 et G5 sont-ils tranchés ?
K2. Règles v1.2 : quelle version sert de référence, la publiée (23aa54fe) ou le brouillon (3b42059f) ?
K3. Assainissement demandé : ETAT_CHANTIER_SKILLS.md (l. 29) et NILS_lot_G_transmission_CORE_v2.md (l. 76 et l. 95) contiennent des données personnelles réelles. Remplace-les par des pseudonymes, sans autre modification, et signale-le dans ta passation.
K4. Script d'anonymat 61 : où en est la v0.3 demandée par SECURITY ?
```

---

## GOLF INTELLIGENCE (02_GOLF_INTELLIGENCE) — priorité 3

```
PASSATION DE CHANTIER — NILS ENGINE

Le programme NILS est repris par une coordination unique (ZEUS), qui n'aura pas
accès à cette conversation. Tout ce qui n'est pas écrit dans ta passation sera
considéré comme inconnu.

Écris un fichier PASSATION_GOLF_INTELLIGENCE_2026-11-28.md dans ton dossier NILS SHARED.
Ne modifie rien d'autre. Ne lance aucun travail nouveau pour l'écrire.
Deux pages au maximum, hors annexe.

Pour chaque affirmation, indique son statut :
  [VÉRIFIÉ]  tu l'as constaté toi-même ; cite la preuve (fichier, empreinte, requête)
  [DÉCLARÉ]  tu le tiens d'un document ou d'une autre session ; cite la source
  [INCONNU]  tu ne sais pas ; dis-le plutôt que de supposer

Rubriques, dans cet ordre :

1. PÉRIMÈTRE
   Ce que ton chantier possède, et ce qu'il ne possède pas.

2. DERNIER ÉTAT VÉRIFIÉ
   Date et heure, et ce qui a été constaté.

3. DERNIÈRE ACTION RÉALISÉE
   La dernière chose réellement faite, et où en est son résultat.

4. VERSIONS
   Pour chaque composant : identifiant, version, et où elle se trouve
   (production / recette / développement / brouillon). Une ligne par composant.

5. DÉCISIONS GELÉES
   Contrats, protocoles, corpus et seuils gelés qui te concernent,
   avec leur empreinte et la date du gel.

6. QUALIFICATIONS ACQUISES
   Ce qui a été qualifié, par quel banc, avec quel résultat, et où est la preuve.
   Sépare ce qui a été exécuté de ce qui est seulement préparé.

7. TRAVAUX RESTANTS
   Par ordre de priorité. Pour chacun : ce qu'il reste à faire et l'effort estimé.

8. DÉPENDANCES
   Ce que tu attends d'un autre chantier, et ce que d'autres attendent de toi.

9. BLOCAGES
   Ce qui t'arrête aujourd'hui, depuis quand, et qui peut le lever.

10. AUTORISATIONS
    Chaque GO reçu de Kris : sa date, ce qu'il couvre exactement, et s'il est
    consommé, en cours ou expiré. Liste aussi ce qui est préparé mais non autorisé.
    Une autorisation passée ne vaut pas pour la suite.

11. OPÉRATIONS SUSPENDUES
    Tout ce qui a été interrompu en cours de route, et dans quel état cela a été
    laissé (base, workflow, fichier).

12. PROCHAINE ACTION UTILE
    Une seule : celle que tu ferais en premier, et l'autorisation qu'elle demande.

13. RISQUES DE RÉGRESSION
    Ce qu'une reprise maladroite pourrait casser.

ANNEXE — FICHIERS DE RÉFÉRENCE
   Les dix fichiers au plus qu'il faut lire pour reprendre ton chantier,
   avec leur chemin exact.

Règles :
- Aucun secret, aucune donnée de joueur réel, aucun attendu de corpus scellé.
- Ne corrige pas un document existant pour le rendre cohérent avec ta passation :
  signale l'écart.
- Si deux de tes documents se contredisent, dis lequel fait foi.

COMPLÉMENT DE ZEUS
G1. Classement de tes corpus (A, EXPORTS_ANALYSE, F0_POURSUITE, E7) : développement, banc ouvert ou scellé, avec chemins et empreintes seulement.
```

---

## TRAJECTOIRE (10_TRAJECTOIRE) — priorité 3

```
PASSATION DE CHANTIER — NILS ENGINE

Le programme NILS est repris par une coordination unique (ZEUS), qui n'aura pas
accès à cette conversation. Tout ce qui n'est pas écrit dans ta passation sera
considéré comme inconnu.

Écris un fichier PASSATION_TRAJECTOIRE_2026-11-28.md dans ton dossier NILS SHARED.
Ne modifie rien d'autre. Ne lance aucun travail nouveau pour l'écrire.
Deux pages au maximum, hors annexe.

Pour chaque affirmation, indique son statut :
  [VÉRIFIÉ]  tu l'as constaté toi-même ; cite la preuve (fichier, empreinte, requête)
  [DÉCLARÉ]  tu le tiens d'un document ou d'une autre session ; cite la source
  [INCONNU]  tu ne sais pas ; dis-le plutôt que de supposer

Rubriques, dans cet ordre :

1. PÉRIMÈTRE
   Ce que ton chantier possède, et ce qu'il ne possède pas.

2. DERNIER ÉTAT VÉRIFIÉ
   Date et heure, et ce qui a été constaté.

3. DERNIÈRE ACTION RÉALISÉE
   La dernière chose réellement faite, et où en est son résultat.

4. VERSIONS
   Pour chaque composant : identifiant, version, et où elle se trouve
   (production / recette / développement / brouillon). Une ligne par composant.

5. DÉCISIONS GELÉES
   Contrats, protocoles, corpus et seuils gelés qui te concernent,
   avec leur empreinte et la date du gel.

6. QUALIFICATIONS ACQUISES
   Ce qui a été qualifié, par quel banc, avec quel résultat, et où est la preuve.
   Sépare ce qui a été exécuté de ce qui est seulement préparé.

7. TRAVAUX RESTANTS
   Par ordre de priorité. Pour chacun : ce qu'il reste à faire et l'effort estimé.

8. DÉPENDANCES
   Ce que tu attends d'un autre chantier, et ce que d'autres attendent de toi.

9. BLOCAGES
   Ce qui t'arrête aujourd'hui, depuis quand, et qui peut le lever.

10. AUTORISATIONS
    Chaque GO reçu de Kris : sa date, ce qu'il couvre exactement, et s'il est
    consommé, en cours ou expiré. Liste aussi ce qui est préparé mais non autorisé.
    Une autorisation passée ne vaut pas pour la suite.

11. OPÉRATIONS SUSPENDUES
    Tout ce qui a été interrompu en cours de route, et dans quel état cela a été
    laissé (base, workflow, fichier).

12. PROCHAINE ACTION UTILE
    Une seule : celle que tu ferais en premier, et l'autorisation qu'elle demande.

13. RISQUES DE RÉGRESSION
    Ce qu'une reprise maladroite pourrait casser.

ANNEXE — FICHIERS DE RÉFÉRENCE
   Les dix fichiers au plus qu'il faut lire pour reprendre ton chantier,
   avec leur chemin exact.

Règles :
- Aucun secret, aucune donnée de joueur réel, aucun attendu de corpus scellé.
- Ne corrige pas un document existant pour le rendre cohérent avec ta passation :
  signale l'écart.
- Si deux de tes documents se contredisent, dis lequel fait foi.

COMPLÉMENT DE ZEUS
T1. T2-A est livrée et aucun GO T2-B n'a été donné : confirme-le et liste ce qui est préparé.
```

---

## LEGACY (NILS LEGACY) — priorité 3

```
PASSATION DE CHANTIER — NILS ENGINE

Le programme NILS est repris par une coordination unique (ZEUS), qui n'aura pas
accès à cette conversation. Tout ce qui n'est pas écrit dans ta passation sera
considéré comme inconnu.

Écris un fichier PASSATION_LEGACY_2026-11-28.md dans ton dossier NILS SHARED.
Ne modifie rien d'autre. Ne lance aucun travail nouveau pour l'écrire.
Deux pages au maximum, hors annexe.

Pour chaque affirmation, indique son statut :
  [VÉRIFIÉ]  tu l'as constaté toi-même ; cite la preuve (fichier, empreinte, requête)
  [DÉCLARÉ]  tu le tiens d'un document ou d'une autre session ; cite la source
  [INCONNU]  tu ne sais pas ; dis-le plutôt que de supposer

Rubriques, dans cet ordre :

1. PÉRIMÈTRE
   Ce que ton chantier possède, et ce qu'il ne possède pas.

2. DERNIER ÉTAT VÉRIFIÉ
   Date et heure, et ce qui a été constaté.

3. DERNIÈRE ACTION RÉALISÉE
   La dernière chose réellement faite, et où en est son résultat.

4. VERSIONS
   Pour chaque composant : identifiant, version, et où elle se trouve
   (production / recette / développement / brouillon). Une ligne par composant.

5. DÉCISIONS GELÉES
   Contrats, protocoles, corpus et seuils gelés qui te concernent,
   avec leur empreinte et la date du gel.

6. QUALIFICATIONS ACQUISES
   Ce qui a été qualifié, par quel banc, avec quel résultat, et où est la preuve.
   Sépare ce qui a été exécuté de ce qui est seulement préparé.

7. TRAVAUX RESTANTS
   Par ordre de priorité. Pour chacun : ce qu'il reste à faire et l'effort estimé.

8. DÉPENDANCES
   Ce que tu attends d'un autre chantier, et ce que d'autres attendent de toi.

9. BLOCAGES
   Ce qui t'arrête aujourd'hui, depuis quand, et qui peut le lever.

10. AUTORISATIONS
    Chaque GO reçu de Kris : sa date, ce qu'il couvre exactement, et s'il est
    consommé, en cours ou expiré. Liste aussi ce qui est préparé mais non autorisé.
    Une autorisation passée ne vaut pas pour la suite.

11. OPÉRATIONS SUSPENDUES
    Tout ce qui a été interrompu en cours de route, et dans quel état cela a été
    laissé (base, workflow, fichier).

12. PROCHAINE ACTION UTILE
    Une seule : celle que tu ferais en premier, et l'autorisation qu'elle demande.

13. RISQUES DE RÉGRESSION
    Ce qu'une reprise maladroite pourrait casser.

ANNEXE — FICHIERS DE RÉFÉRENCE
   Les dix fichiers au plus qu'il faut lire pour reprendre ton chantier,
   avec leur chemin exact.

Règles :
- Aucun secret, aucune donnée de joueur réel, aucun attendu de corpus scellé.
- Ne corrige pas un document existant pour le rendre cohérent avec ta passation :
  signale l'écart.
- Si deux de tes documents se contredisent, dis lequel fait foi.

COMPLÉMENT DE ZEUS
L1. La matrice de convergence L8 est-elle commencée ? ATLAS-E01 en propose un premier jet sur le périmètre P4 (à ta disposition).
L2. Les 7 exports de 02_EXPORTS_JSON sont signalés « avec secrets en dur » (B6) : existe-t-il des versions assainies ? Ne recopie aucune valeur.
L3. Le registre du patrimoine ne couvre ni Joueurs et clubs, ni l'Edge chat-analyse, ni nils_memoriser_index : souhaites-tu les candidats proposés par ATLAS (LEG-cand-A à C) ?
```
