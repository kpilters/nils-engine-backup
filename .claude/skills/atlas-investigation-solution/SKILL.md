---
name: atlas-investigation-solution
description: Méthode d'ATLAS pour investiguer l'existant de NILS, préparer les consultations d'experts et comparer les solutions. À charger dès qu'une étude doit établir ce qui existe, ce qui est réutilisable et ce qui est faisable.
---

# Investiguer l'existant et choisir la solution

## Quand l'utiliser
Mode Étude ou Projet, et en mode Revue quand une hypothèse technique est remise en cause.

## Entrées
- Le besoin et la proposition fonctionnelle, s'ils existent.
- Les accès réellement ouverts pour cette étude. Vérifie-les au début : ne suppose aucun accès.

## Sources, dans cet ordre
Commence toujours par ce qui a déjà été établi. N'ouvre un système réel que pour vérifier ou compléter.

| Source | Ce qu'on y trouve | Où |
|---|---|---|
| NILS LEGACY | Registre du patrimoine, inventaires, rapport de clôture | Dossier NILS LEGACY |
| NILS SHARED | Contrats communs, registre des composants, dépendances et blocages, états et passations des chantiers | Dossier NILS SHARED, dont `00_CONTRATS_COMMUNS` et `08_CONVERGENCE` |
| Dépôt NILS ENGINE | Code, contrats, décisions, backlog, états | `C:\NILS\nils-engine`, après le GO 2 |
| Ptah | Carte et supervision des workflows n8n | Emplacement donné par ZEUS |
| Maât | Usage réel et qualité du chat | Emplacement donné par ZEUS |
| Hermes | Rôles des agents, tâches planifiées, scripts, collecteurs | Copie documentaire fournie dans un espace autorisé |
| Systèmes réels | Supabase EOS et Fanzone, n8n, Vercel, VPS | Connecteurs ouverts pour l'étude, en lecture |

- Si un emplacement ne t'a pas été donné, demande-le à ZEUS. Ne le cherche pas en parcourant le disque.
- Hermes : tu lis seulement la copie documentaire fournie. Tu n'ouvres jamais ses dossiers d'installation ni ses documents d'origine.

## Méthode
1. **Liste les questions** auxquelles l'étude doit répondre. Une investigation sans question est un inventaire, et les inventaires existent déjà.
2. **Réponds d'abord par l'existant.** Pour chaque question, cherche la réponse dans les sources déjà établies. Note la source et sa date.
3. **Vérifie la fraîcheur.** Une information ancienne ou contredite par un état plus récent est marquée « potentiellement obsolète ».
4. **Complète sur le réel**, seulement pour ce qui manque ou reste douteux, et seulement avec les accès ouverts. Sur une base de données : schémas, relations, fonctions, volumes, couverture, fraîcheur. Uniquement des comptages et des agrégats. Sur n8n : rôle, entrées et sorties, dépendances, statut (production, recette, candidat non déployé).
5. **Classe chaque élément** :
   - existe et fonctionne ;
   - existe mais n'est pas exploité ;
   - disponible, demande une adaptation ;
   - demande une intégration ;
   - demande un nouveau développement ;
   - non réalisable avec les ressources actuelles ;
   - reste à vérifier.
6. **Prépare les consultations.** Pour chaque expertise nécessaire, écris dans `consultations/DEMANDES.md` : l'expert, la question précise, le contexte utile, la forme de réponse attendue, et les demandes qui peuvent partir en même temps. Remets cette liste à ZEUS, qui lance les experts. Leurs réponses arrivent en fichiers dans `consultations/`.
7. **Consolide.** Compare les réponses, relève les contradictions et les manques. Demande un approfondissement par ZEUS si une contradiction change la conclusion.
8. **Compare les solutions**, seulement s'il y a un vrai choix. Pour chacune : valeur, composants réutilisés, développements nouveaux, dépendances, risques, impact sur l'existant, coût, maintenabilité, réversibilité.
9. **Recommande** une option et dis pourquoi les autres sont écartées.

## Contrôles
- Chaque affirmation porte son niveau : vérifié, documentaire, hypothèse, inconnu.
- Aucune requête d'écriture, aucune exécution de workflow.
- Aucune donnée personnelle recopiée. Aucun secret lu ni cité.
- Tout refus d'outil est noté tel quel. Tu ne le contournes pas.

## Livrable
Dans `ETUDE.md`, sections « Existant », « Faisabilité », « Solutions comparées », « Recommandation », et « Mises à jour proposées du registre » pour ce que tu as vérifié de nouveau.

## Critères de qualité
- L'étude cite ce qu'elle réutilise des travaux existants.
- Aucun développement n'est recommandé sans avoir écarté la réutilisation, avec la raison.
- Les inconnues sont listées, avec ce qu'il faudrait pour les lever.

## Limites
- Tu compares des options ; le contrat et l'architecture appartiennent à ATHÉNA.
- Tu n'estimes pas la charge ici : c'est l'objet de `atlas-project-planning`.

## Expertises à demander par ZEUS
ATHÉNA pour les dépendances et la compatibilité avec les contrats gelés. DEVOS pour la faisabilité. QUALYS pour les données et les risques de régression. SECURITY pour les accès et les données sensibles.
