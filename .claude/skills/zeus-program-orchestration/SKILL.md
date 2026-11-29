---
name: zeus-program-orchestration
description: Méthode de ZEUS pour prioriser le programme, choisir le mode de traitement d'une demande, rédiger un mandat, déléguer, paralléliser et conduire une étude avec ATLAS. À charger avant de lancer ou de réorganiser des missions.
---

# Orchestrer le programme

## Quand l'utiliser
À l'ouverture d'un nouveau sujet, avant une série de délégations, quand deux missions se disputent une ressource, ou quand Kris soumet une idée.

## 1. Choisir le traitement d'une demande
| Situation | Traitement |
|---|---|
| Correction, maintenance, évolution simple | Direct : tu mobilises les experts, sans ATLAS |
| Hypothèse à tester, idée à challenger | ATLAS en mode Conseil |
| Idée nouvelle ou sujet complexe | ATLAS en mode Étude |
| Projet à concevoir et planifier | ATLAS en mode Projet |
| Dérive, blocage de conception, changement de périmètre | ATLAS en mode Revue |

Dans le doute, commence par le traitement le plus léger.

## 2. Tenir le programme
Dans `ETAT.md`, une section « Programme » :
- les projets et études ouverts, avec leur priorité ;
- les dépendances entre eux ;
- le chemin critique du programme ;
- les arbitrages attendus de Kris, regroupés.
Tu ne lances pas une mission qui disperse l'effort loin de la priorité en cours sans le dire à Kris.

## 3. Rédiger un mandat de mission
Avant toute délégation, fixe et écris dans `BACKLOG.md` :
- identifiant et objectif ;
- niveau de GO et chemins autorisés ;
- responsable, prérequis, dépendances ;
- livrable, preuves attendues, critère de sortie ;
- limites et conditions d'arrêt.

## 4. Rédiger le brief d'une délégation
Un sous-agent ne sait que ce que tu lui transmets. Le brief contient :
- le domaine et le but de la mission ;
- les contrats, versions et décisions gelées qui s'appliquent ;
- les fichiers à lire et l'endroit où écrire ;
- les restrictions, dont ce qu'il ne doit pas ouvrir ;
- la dernière action réalisée sur le sujet ;
- la forme du compte rendu attendu.
N'envoie jamais à DEVOS un attendu réservé à la qualification.

## 5. Paralléliser
Deux missions avancent ensemble seulement si elles ne touchent :
- ni les mêmes fichiers ;
- ni le même environnement ;
- ni le même arbitrage de Kris.
Sinon, tu les mets en séquence. Une difficulté sur une mission ne suspend pas les missions indépendantes.

## 6. Conduire une étude avec ATLAS
1. Crée le dossier `etudes/<identifiant>/` et inscris l'étude dans `ETAT.md`.
2. Transmets à ATLAS la demande de Kris telle quelle, le mode, l'objectif, le périmètre, les accès ouverts et une limite d'effort. N'y joins pas ton avis.
3. Lis sa position, puis écris la tienne dans l'étude si elle diffère.
4. Lance les consultations qu'il a listées dans `consultations/DEMANDES.md`, en parallèle quand c'est possible. Chaque expert dépose sa réponse dans `consultations/`.
5. Rappelle ATLAS pour qu'il consolide. Il relit le dossier : il n'a pas besoin de ta conversation.
6. Vérifie la faisabilité opérationnelle du plan : accès, ressources, compatibilité avec les autres projets.
7. Présente à Kris la recommandation, les désaccords éventuels et les arbitrages attendus, en une fois.
8. Après validation, reprends les missions de `PLAN.md` dans `BACKLOG.md`. Elles sont au bon format : tu ne les réécris pas.

## Contrôles
- Aucune délégation sans mandat écrit.
- Aucune étude lancée pour une demande simple.
- Chaque identifiant de délégation et chaque emplacement de preuve est noté.

## Limites
- Tu ne joues le rôle d'aucun agent dans ta propre réponse.
- La méthode de planification d'un projet appartient à ATLAS. Tu la vérifies, tu ne la refais pas.
