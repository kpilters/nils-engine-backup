# QUAL-SOCLE-01 — Questions destinées à JEV et à CORE

**Émetteur** QUALYS · **Date** 29/11/2026 · **GO** 0 · **Délégation** ZEUS · **Arbitrage** D-044
**Statut** : prêt à coller **par Kris**. Rien n'est envoyé automatiquement. Format calqué sur `cadrage/03_MESSAGE_PASSATION_CHANTIERS.md`.
**Contexte côté QUALYS** : `SOCLE_QUALIFICATION_v0.md` et `BANC_MULTITOUR_NR-LEG_cadrage_v0.md` (même dossier). Les destinataires n'ont pas besoin de les lire pour répondre.

## Destinataires

Deux envois : **JEV** (avec R4 et AIG) ; **CORE** (qui répond aussi pour la CONVERGENCE).

## Où déposer la réponse

Dans le dossier du chantier, dans NILS SHARED, sous le nom `REPONSE_QUAL-SOCLE-01_<CHANTIER>_<AAAA-MM-JJ>.md`. Ce dossier est **lisible par le développement** : rien de scellé ne doit y figurer, d'où la règle sur les attendus.

---

## Message à coller pour JEV

```
QUESTIONS DE QUALIFICATION — NILS ENGINE — QUAL-SOCLE-01 — POUR JEV

Le programme NILS est coordonné par ZEUS. QUALYS (qualification) prépare un
socle commun de qualification des compétences (passage de « intégrée » à
« qualifiée » au §8 du contrat commun R4/AIG v2, gelé le 28/11/2026) et un banc
de non-régression multitour (NR-LEG). Ce socle doit servir d'abord à l'Alpha A1
(conducteur v0.4, JEV, R4, AIG, continuité conversationnelle ; `data`,
`debrief` en lecture, `eos` sur fiches fermées, `memoire` en lecture), puis à
la P4 (vers B1). Ce sont des propositions : aucun contrat gelé n'est modifié.
QUALYS n'a pas accès à cette conversation et ne connaît le contrat que par
extraits. Tout ce qui n'est pas écrit dans ta réponse sera considéré comme
inconnu.

Écris un fichier REPONSE_QUAL-SOCLE-01_JEV_<AAAA-MM-JJ>.md dans ton dossier
NILS SHARED. Ne modifie rien d'autre. Ne lance aucun travail nouveau pour
l'écrire : aucun banc exécuté, aucun corpus ouvert pour l'occasion.
Trois pages au maximum, hors annexe.

Pour chaque affirmation, indique son statut :
  [VÉRIFIÉ]  tu l'as constaté toi-même ; cite la preuve (fichier, empreinte, requête)
  [DÉCLARÉ]  tu le tiens d'un document ou d'une autre session ; cite la source
  [INCONNU]  tu ne sais pas ; dis-le plutôt que de supposer

Questions, dans cet ordre :

1. CRITÈRES DE PASSAGE
   Existe-t-il, chez JEV ou dans le contrat, un critère écrit pour passer
   de « intégrée » à « qualifiée » au §8 ? Si oui : document, section,
   empreinte. Si non : dis-le.

2. MENTIONS ACTUELLES DU §8 POUR L'ALPHA
   Pour `data` (« recette E1 »), `debrief` (« lecture seule »), `eos`
   (« partiel ») et `memoire` (« recette E1 ») : sur quel banc, quelle version
   du conducteur, quel critère et à quelle date ces mentions reposent-elles ?
   Que signifie « partiel » ? Valent-elles dans le conducteur v0.4 ?

3. BANCS EXISTANTS ET LEUR STATUT
   Liste les bancs et campagnes de JEV, R4 et AIG (dont q1.5, q1.6,
   R3_CONDUCTEUR_C5, T5 Conducteur et baseline T5 v1.9.79 si tu les connais).
   Pour chacun : nom, emplacement, empreinte, propriétaire, statut
   (développement / banc ouvert / scellé), date du gel, données réelles ou non.
   Pour un banc scellé : chemin et empreinte seulement, jamais son contenu.

4. CORP-01
   QUALYS propose un classement des corpus en trois classes (développement,
   banc ouvert, scellé ; non classé = scellé). Acceptes-tu ces classes ?
   Pour les bancs que tu possèdes, quelle classe ? Qui tient la liste
   de référence ?

5. FRONTIÈRE AVEC R4 ET AIG
   Le banc scellé R4 couvre-t-il déjà la continuité conversationnelle des
   compétences de l'Alpha (relance elliptique, changement de domaine puis
   retour, demande mixte, nouvelle demande sans héritage) ? Qu'est-ce qui
   doit rester hors de NR-LEG pour ne pas doubler R4 ou AIG ?

6. « UNE SEULE VOIX »
   Le §8 dit que « le banc vérifie l'absence de rupture ». Quel banc :
   AIG, R4, un autre ? Existe-t-il déjà des critères écrits ?

7. SEUILS
   Le §11 ne fixe pas de seuil pour le fonctionnement interne d'une
   compétence. QUALYS propose : 100 % sur les chemins déterministes ;
   sur les critères annotés des chemins LLM, ≥ 95 % en officiel et ≥ 90 % en
   jalon, par passe ; zéro violation critique. Ton avis ? Qui doit porter ces
   seuils : test scellé, annexe, avenant ?

8. PASSES ET MODES
   Le §11.1 publie les résultats « par mode ». Quels modes s'appliquent à un
   banc de compétence ou à NR-LEG ? Trois passes suffisent-elles ?

9. DOUBLE ANNOTATION
   Qui fait la seconde annotation « hors JEV » prévue par le contrat (§12) ?
   Peut-elle servir à NR-LEG ? Qui arbitre les désaccords ?

10. MÉCANISME DE CORPUS SCELLÉ
    Comment JEV scelle-t-il un corpus aujourd'hui : où sont les attendus,
    qui peut les lire, comment l'empreinte est-elle déposée, quand le corpus
    est-il réputé « brûlé » ? Décris le mécanisme, pas le contenu.

11. q1.6 ET LEG-0014
    Le banc q1.6 (campagne JEV, scellée) peut-il être rejoué, comme banc
    scellé, contre le conducteur pour l'interprétation Mérite ? Si le schéma
    de la fiche Mérite change, faut-il une nouvelle version gelée ?

12. PROCHAINE ACTION UTILE
    Une seule : celle que tu ferais en premier pour la qualification de
    l'Alpha, et l'autorisation qu'elle demande.

ANNEXE — FICHIERS DE RÉFÉRENCE
   Les dix fichiers au plus qu'il faut lire, avec leur chemin exact.
   Pour un fichier scellé : chemin et empreinte seulement.

Règles :
- Aucun secret, aucune donnée de joueur réel, aucun attendu de corpus scellé.
- Bancs et cas : intitulés et critères de forme seulement, jamais de réponse
  attendue ni de vérité terrain.
- Ne corrige pas un document existant pour le rendre cohérent avec ta
  réponse : signale l'écart.
- Si deux de tes documents se contredisent, dis lequel fait foi.
```

---

## Message à coller pour CORE

```
QUESTIONS DE QUALIFICATION — NILS ENGINE — QUAL-SOCLE-01 — POUR CORE

Le programme NILS est coordonné par ZEUS. QUALYS (qualification) prépare un
socle commun de qualification des compétences (passage de « intégrée » à
« qualifiée » au §8 du contrat commun R4/AIG v2, gelé le 28/11/2026) et un banc
de non-régression multitour (NR-LEG). Ce socle doit servir d'abord à l'Alpha A1
(conducteur v0.4 en recette, continuité conversationnelle ; `data`, `debrief`
en lecture, `eos` sur fiches fermées, `memoire` en lecture), puis à la P4
(`calendrier`, `recherche`, `merite`, `regles`, vers B1). Ce sont des
propositions : aucun contrat gelé n'est modifié. QUALYS n'a pas accès à cette
conversation. Tout ce qui n'est pas écrit dans ta réponse sera considéré
comme inconnu.

Écris un fichier REPONSE_QUAL-SOCLE-01_CORE_<AAAA-MM-JJ>.md dans ton dossier
NILS SHARED. Ne modifie rien d'autre. Ne lance aucun travail nouveau pour
l'écrire : aucun banc exécuté, aucun workflow modifié.
Trois pages au maximum, hors annexe.

Pour chaque affirmation, indique son statut :
  [VÉRIFIÉ]  tu l'as constaté toi-même ; cite la preuve (fichier, empreinte, requête)
  [DÉCLARÉ]  tu le tiens d'un document ou d'une autre session ; cite la source
  [INCONNU]  tu ne sais pas ; dis-le plutôt que de supposer

Questions, dans cet ordre :

1. CRITÈRES DE PASSAGE
   Qui déclare l'état d'une compétence au §8, et sur quelle preuve ?
   Existe-t-il un critère écrit pour « intégrée » et pour « qualifiée » ?

2. MENTIONS ACTUELLES DU §8 POUR L'ALPHA
   Pour `data`, `debrief` (lecture), `eos` (fiches fermées) et `memoire`
   (lecture) : quelle version d'enveloppe est intégrée au conducteur v0.4 ?
   La qualification « recette E1 » a-t-elle été obtenue sur v0.4 ou sur une
   version antérieure ? Quelle est la liste fermée de fiches `eos`, et sa
   version ?

3. IDENTIFICATION DU CANDIDAT ET TRACE
   Comment identifier sans ambiguïté la version testée du conducteur et
   d'Appels (empreinte de référence, manifeste) ? Le conducteur produit-il une
   trace des appels exploitable (capacité, paramètres, statut, modèle,
   écritures) ? Où sont écrits ses journaux en recette, et qui peut les lire ?

4. CONTINUITÉ CONVERSATIONNELLE
   Existe-t-il une spécification écrite de la continuité du conducteur v0.4
   (état de session, durée de vie, ce qui est hérité d'un tour à l'autre,
   ce qui ne l'est pas) ? Chemin, version, empreinte. Elle servira de
   référence au banc, à la place du comportement de la production.

5. LEG-0010 (MENU DE SECTEURS, EDGE)
   Décision prise ou envisagée : rapatrier, documenter ou abandonner ?
   Si rapatrier ou documenter : qui écrit la spécification, et quand ?
   Concerne-t-il `debrief` en lecture, donc l'Alpha ?

6. Q-C1 (LEG-0014)
   Qui remplit la `fiche` Mérite dans NILS ENGINE, avec quel schéma ?

7. Q-C2
   (a) Le conducteur fournit-il `historique_calendrier` (A5) ? Sous quelle forme ?
   (b) Le conducteur écrit-il ses tours au format lu par
       `regles_question_effective` ? En recette, peut-il le faire sans
       toucher la production, et dans quel profil ?

8. DÉFINITION D'ORIGINE DU BANC T1 CALENDRIER
   Où se trouve le document CORE d'origine qui définit les 22 cas de T1 ?
   Donne chemin, date, empreinte, et les intitulés de catégorie seulement.
   Ne reproduis aucune question réelle, aucun identifiant de membre, aucun
   filtre attendu.

9. BANC G COMPÉTENCES (34 CAS)
   Tu as reçu la transmission SKILLS du 25/11. Donne la liste des 34 cas :
   identifiant, intitulé, famille, profil (`lecture_seule`,
   `fonctionnel_complet`, `ecritures_isolees`). Intitulés seulement : aucune
   réponse attendue, aucun nom de joueur.

10. BANCS CORE EXISTANTS
    Bancs de CORE ou de la CONVERGENCE (dont T5 Conducteur) : nom,
    emplacement, empreinte, statut (développement / banc ouvert / scellé),
    données réelles ou non. Pour un banc scellé : chemin et empreinte seulement.

11. SEUILS ET CONTRAINTES TECHNIQUES
    La latence p95 hors LLM sous 3 s, la limite d'un appel LLM par tour et la
    garde budgétaire sont-elles des exigences CORE écrites ? Où ?

12. CORPUS SCELLÉ CÔTÉ CONDUCTEUR
    Le conducteur peut-il être alimenté par un fichier de tours d'entrée sans
    que le fichier d'attendus soit jamais à sa portée ? Ses journaux
    conservent-ils les tours, et où ?

13. PROCHAINE ACTION UTILE
    Une seule : celle que tu ferais en premier pour rendre l'Alpha
    qualifiable, et l'autorisation qu'elle demande.

ANNEXE — FICHIERS DE RÉFÉRENCE
   Les dix fichiers au plus qu'il faut lire, avec leur chemin exact.
   Pour un fichier scellé : chemin et empreinte seulement.

Règles :
- Aucun secret, aucune donnée de joueur réel, aucun attendu de corpus scellé.
- Bancs et cas : intitulés et critères de forme seulement, jamais de réponse
  attendue ni de vérité terrain.
- Ne corrige pas un document existant pour le rendre cohérent avec ta
  réponse : signale l'écart.
- Si deux de tes documents se contredisent, dis lequel fait foi.
```

---

## Ce qui est applicable, à vérifier, bloquant

| | |
|---|---|
| Applicable tout de suite | La transmission par Kris des deux messages |
| À vérifier | Que les sessions JEV et CORE sont ouvertes et peuvent écrire dans leur dossier NILS SHARED |
| Bloquant | Une session fermée : la réponse devra être reconstituée à partir des fichiers et marquée [DÉCLARÉ] en entier |
| Précaution | Les réponses arrivent dans un espace lisible par le développement. Si une réponse contient par erreur un attendu scellé, le corpus concerné est **brûlé** et doit être signalé à QUALYS et à SECURITY, sans recopie |
