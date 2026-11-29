# Envois groupés par session historique (v3, 29/11/2026)

Préparé par ZEUS pour Kris (D-048 §4). Pour chaque session, voici ce qu'il faut coller, dans l'ordre. La v2 des prompts de passation reste la base : `PASSATIONS_PROMPTS_v2.md`. Les compléments ci-dessous la précisent sans la remplacer.

Règle commune : aucune réponse ne doit contenir de secret, de donnée de joueur réel ou d'attendu de corpus scellé.

## 1. CORE (et CONVERGENCE) — priorité 1
1. Le prompt CORE de `PASSATIONS_PROMPTS_v2.md` (C1 à C9).
2. Les questions d'ATHÉNA Q-C1 à Q-C10 : `extraits/EX-1A_CORE_CONVERGENCE.md` §17.
3. La demande d'avenant E-1/E-2 : `DEMANDE_AVENANT_V04_CORE.md` (bloc « Texte à coller »). Si Kris retient l'option (b) pour `memoire`, retirer la partie E-2.
4. Le prompt CORE de QUALYS : `preparation/QUAL-SOCLE-01/QUESTIONS_JEV_CORE.md`.
5. Compléments de cette étape, à ajouter en fin de message :
```
COMPLÉMENTS DE ZEUS (29/11)
C10. Spécification écrite de la continuité conversationnelle du conducteur v0.4 :
     ce qui est porté d'un tour à l'autre, où, sous quelle forme. Prérequis du banc CONT.
C11. Version de CC1_CC2 en vigueur, et statut de gel (fichier du 25/11).
C12. Preuve de « recette E1 » pour data : quel banc, quel conducteur, quelle date ?
     La valeur fiabilite: moyenne de CC-2 est-elle acceptée ?
C13. Appels de recette QsgMYbHg… : les enveloppes appelées (1SHVmSS8… pour data,
     BaAmCopT… pour debrief, C8GrPyxj… et ahNoCB9Q… pour eos) diffèrent de la
     cartographie (wRuzDjpf…, h4pBQovD…, AT6kc6Kp…). Lien copie → original ?
C14. eos sur fiches fermées : comment le conducteur v0.4 choisit-il les codes ST et TM ?
C15. Ton avis sur TRAJECTOIRE mentionne une ligne dans le contrat v0.4 E6. Le texte gelé
     (461dccd6…) a-t-il été modifié ? Réponds par oui ou non, avec l'empreinte actuelle.
```

## 2. MEMORY — priorité 1
1. Le prompt MEMORY de `PASSATIONS_PROMPTS_v2.md` (M1 à M5).
2. Les questions Q-M1 à Q-M6 d'ATHÉNA : `extraits/EX-1B_MEMORY.md`. **Q-M3 en tête** : l'attente R2 du tour 54 expire le **11/12/2026**. Si cette expiration agit en base, l'état gelé de R2 change seul.
3. Complément :
```
COMPLÉMENT DE ZEUS (29/11)
M6. Le lot 1 bis vide la vue mnemo_v_tours (de 40 lignes synthétiques à 0).
    Quel jeu de carnets l'Alpha lira-t-elle en lecture E1 ?
```

## 3. JEV (avec R4 et AIG) — priorité 1
1. Le prompt JEV de `PASSATIONS_PROMPTS_v2.md` (J1 à J4).
2. Les six questions d'ATHÉNA : `extraits/EX-1C_JEV_R4_AIG.md`.
3. Le prompt JEV de QUALYS : `preparation/QUAL-SOCLE-01/QUESTIONS_JEV_CORE.md`.
4. Complément :
```
COMPLÉMENT DE ZEUS (29/11)
J5. Des documents lisibles par toutes les sessions citent des attendus cas par cas :
    JEV_C5_M3_RAPPORT.md (§3.6-3.7), TRANSMISSION_CORE_M3.md (l. 10-22),
    R4_AIG_RAPPORT_COUVERTURE_DEV_v1.md (l. 7-24). Faut-il les assainir ?
    Ces corpus (M3, R4_AIG_DEV) peuvent-ils encore servir à une qualification scellée ?
J6. Le corpus officiel scellé R4/AIG n'existe pas : quel délai et quel GO pour le produire ?
```

## 4. SECURITY (session historique) — priorité 1 pour A-bis
1. Le prompt SECURITY de `PASSATIONS_PROMPTS_v2.md` (S1 à S5).
2. Les questions Q-SEC-1 à Q-SEC-7 : `extraits/EX-1D_SECURITY.md` §14. **A-bis en tête.**
3. Complément :
```
COMPLÉMENT DE ZEUS (29/11)
S6. Deux de vos verdicts citent des attendus cas par cas :
    VERDICT_SECURITY_RATIFICATION_NOTATION_R3_v1_1 (l. 44-66) et
    VERDICT_SECURITY_RECONCILIATION_V5 (l. 49, 71-82). Faut-il les assainir ?
S7. ETAT_CHANTIER_SKILLS.md l. 14 contient « mot de passe » et service_role :
    une valeur y figure-t-elle ?
S8. RC-DP : un mot-clé générique (secret, service_role) exclut-il la fenêtre autour
    de la ligne ou le fichier entier ?
```

## 5. SKILLS — priorité 2
1. Le prompt SKILLS de `PASSATIONS_PROMPTS_v2.md` (K1 à K4, dont l'assainissement des données personnelles).
2. Les questions QE-S1 à QE-S5 : `extraits/EX-1E_SKILLS_ANALYTICS.md`.

## 6. GOLF INTELLIGENCE — priorité 2 (eos est dans l'Alpha)
1. Le prompt GI de `PASSATIONS_PROMPTS_v2.md`.
2. Les questions QF-G1 à QF-G8 : `extraits/EX-1F_GOLF_INTELLIGENCE.md`.
3. Complément : « Les rapports F2A v1.1 et P1 citent des identifiants et des extraits du corpus A. Faut-il les assainir, et le corpus A est-il classé ? »

## 7. TRAJECTOIRE et LEGACY — priorité 3
- TRAJECTOIRE : prompt v2, puis questions T-1 à T-10 de `extraits/EX-1G_TRAJECTOIRE.md` §4.
- LEGACY : prompt v2, puis questions L-1 à L-9 de `extraits/EX-1H_LEGACY_DATA.md` §8.
