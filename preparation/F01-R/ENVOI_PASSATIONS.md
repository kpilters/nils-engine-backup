# F01-R — Envoi des demandes de passation (à transmettre par Kris)

Préparé par ZEUS le 29/11/2026. Sources : EX-00 et EX-01 (ATHÉNA), `etudes/ATLAS-E01/consultations/DEMANDES.md` (ATLAS).

## Constat
Aucune `PASSATION_<CHANTIER>_2026-11-28.md` n'existe dans NILS SHARED ni dans NILS LEGACY [V Glob, ATHÉNA, 29/11]. Le message standard est prêt : `C:\NILS\cadrage\03_MESSAGE_PASSATION_CHANTIERS.md`. Rien n'est envoyé automatiquement : l'envoi revient à Kris.

## Mode d'emploi
1. Coller le message standard (bloc « Le message à coller ») dans la session de chaque chantier.
2. Ajouter, à la suite, le complément du chantier ci-dessous.
3. Garder le nom de fichier standard `PASSATION_<CHANTIER>_2026-11-28.md`, même s'il est écrit le 29/11 ou après, parce que le mandat F01-R et la cartographie le cherchent sous ce nom.

Ordre de priorité, d'après le chemin de l'Alpha A1 (P0 puis P2) : **CORE, MEMORY, JEV** d'abord ; puis SECURITY (chantier), SKILLS ; puis GI, TRAJECTOIRE, LEGACY.

---

## 1. CORE (répond aussi pour CONVERGENCE) — priorité 1
Complément à coller :
```
Questions prioritaires de ZEUS (rubriques 4, 10 et 11 en premier) :
- Quels GO du 28/11 sont consommés, en cours ou expirés ? Seul G1 est documenté comme exécuté.
- « GO G1 de l'architecte (03:18) » : qui est l'architecte, et ce GO vaut-il GO de Kris ?
- Quel document fait foi pour les versions au 28/11 ? Les registres 08_CONVERGENCE s'arrêtent aux 25-26/11.
- INTEGRATION_MNEMO_E1 : les copies 01_CORE (A) et 06_SECURITY (B) divergent. Aucune n'est complète par rapport au manifeste de gel M1/M2. Pour chaque sous-dossier, quelle copie fait foi ? Proposition à confirmer : « sources = A, verdicts et dépôts MEMORY = B ».
- Écarts E-1 et E-2 au contrat v0.4 gelé : quelle est ta proposition (avenant ou maintien) ? Kris arbitrera.
- Conducteur v0.4 : qui remplit la fiche Mérite (aujourd'hui Haiku, LEG-0014) ? Fournis-tu historique_calendrier (LEG-0005) et des tours au format nils_orch_tours (LEG-0041) ? Le menu de secteurs de l'Edge (LEG-0010) est-il rapatrié, documenté ou abandonné ?
- K14 (data.lecture_index) : où en est l'instruction ? Quel lien avec nils_memoriser_index et avec l'Edge chat-analyse ?
```

## 2. MEMORY — priorité 1
```
Questions prioritaires de ZEUS :
- État exact de R2 et R2G en EOS Recette après la restauration du 27/11 : est-il stable et conforme à un manifeste ?
- L'incident R2 du 26/11 est-il clos ? Une opération est-elle restée ouverte ? (rubrique 11)
- Le verdict « W3 acquis avec réserves R-1 à R-8 » a-t-il été ratifié par SECURITY ?
- Neutralisation phase_a (N-A) : préparée, non exécutée. Confirme qu'elle n'a pas été lancée.
```

## 3. JEV (avec R4 et AIG) — priorité 1
```
Question prioritaire de ZEUS :
- Statut des entrées R3 v1.1 (4a5d49ee…), utilisées par les tests du conducteur et recopiées sous CONDUCTEUR_28-11\R3_RESULTATS\entrees_reference\ : développement, banc ouvert ou scellé ? (B9 et A5 de DECISIONS v4)
- Proposition de classement des corpus de 04_JEV (CORP-01), avec chemins et empreintes seulement.
```

## 4. SECURITY (chantier) — priorité 2
```
Questions de ZEUS :
- Le verdict consolidé C4/C5 du 28/11 ratifie-t-il « W3 acquis avec réserves » pour MEMORY ?
- 06_SECURITY\INTEGRATION_MNEMO_E1 est-il votre dépôt officiel de verdicts ?
- NOTE_SECURITY_secrets_en_clair_n8n_28-11.md contient-elle des valeurs en clair ? Peut-elle rester dans un dossier lisible par toutes les sessions ?
- Des documents de 05_SKILLS contiennent des données personnelles (noms de joueurs, une adresse électronique). Faut-il les assainir ? (signalement détaillé : SEC-NE-08)
```

## 5. SKILLS (répond aussi pour ANALYTICS) — priorité 2
```
Questions de ZEUS :
- Le plan opérationnel lot 1 du 28/11 (Recherche et Calendrier) est-il toujours la référence ? Les points G1, G2 et G5 sont-ils tranchés ?
- Règles v1.2 : quelle version sert de référence, la publiée (23aa54fe) ou le brouillon (3b42059f) ?
```

## 6. GOLF INTELLIGENCE, TRAJECTOIRE, LEGACY — priorité 3
Message standard seul. Pour LEGACY, ajouter : « La matrice de convergence L8 est-elle commencée ? ATLAS-E01 en propose un premier jet sur le périmètre P4. »

## 7. DATA PLATFORM — sans responsable
Le gabarit prévoit que Kris le renseigne ou désigne qui le fait. Indice [D] : il existe sur le W3 des tâches Windows « NILS Calendrier » (×3) et « NILS_Merite » (×2), proches de Hermes et hors de l'accès des agents.

---

## Questions qui s'adressent directement à Kris (pour mémoire : elles seront présentées groupées dans la note d'arbitrage F01-R)
- Gel du contrat R4/AIG v2 (`41dc385e…`) : date et trace ?
- GO L0′ donné ?
- Nom (pas le contenu) du fichier de `profiles\.deleted` (réserve R-1 de MEMORY) ?
- Qui produit le manifeste SHA-256 complet des deux arborescences `INTEGRATION_MNEMO_E1`, par shell hors Claude (I1) ?
- Import manuel, inactif, du conducteur v0.4.0-cand dans n8n de recette (C-2) : voir la note d'arbitrage.
