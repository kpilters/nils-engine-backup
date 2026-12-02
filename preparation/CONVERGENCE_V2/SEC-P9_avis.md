# SEC-P9 : avis de SECURITY sur ARB-S3 à ARB-S6

- **Date** : 03/12/2026. **Mandat** : SEC-P9 (GO 3, D-125, D-148 arbitrage 4). **Mandant** : ZEUS.
- **Portée** : avis sur des ratifications proposées. Il ne ratifie pas les contrats et n'est pas un GO. Aucune donnée réelle, production, migration ni développement n'en découle.
- **Sources lues** : `P9_A_RATIFIER.md`, `EXTRAIT_MNEMO.md` (§5 et suite du document), `DECISIONS.md` D-062, D-125, D-148, D-149. La note ARB et son addendum ne sont pas lus (G: exclu) : ce qui en vient est [déclaré]. Aucun essai exécuté.

## Avis

**AUTORISÉ (favorable sous conditions) pour ARB-S3, S4, S5 (volet sécurité) et S6.** Aucun avis défavorable.
« Pilote » : comptes synthétiques en recette. « Réel » : exigible avant toute donnée réelle (réserve **bloquante** pour les données réelles, sans effet sur le pilote).

| Réf. | Dès le pilote (si la fonction visée y existe) | Avant toute donnée réelle |
|---|---|---|
| **S3** : favorable sous les deux conditions proposées, précisées ci-contre | **P1** (condition 2) : tant qu'un « ne plus utiliser » n'est pas appliqué, une nouvelle conversation ne reçoit ni carnet ni dérivé du carnet ; demande non enregistrée ou état illisible : pas de carnet, et pas de confirmation au joueur. **P2** : sans enregistrement durable, NILS ne promet rien au-delà de la conversation. **P3** : aucun écrivain durable n'est ouvert sans le refus du §4 (joueur suspendu ou absent, version périmée) | **R1** (condition 1) : essai réussi du §4.5, y compris un traitement lancé *pendant* la suspension. La version avance après l'effacement ou le masquage des sources (ou de nouveau à la réactivation), sinon un traitement peut lire la nouvelle version avec d'anciennes sources. **R2** : liste des lecteurs de conversations, chacun testé contre le masque. **R3** : limites (paraphrase, délai, phrase perdue, sauvegardes) dites au joueur |
| **S4** : favorable sous conditions | **P4** : seul recrée un message du joueur authentifié, daté par le serveur après la demande ; ni réponse de NILS, ni simple « oui » à sa reformulation, ni ancien tour retraité. Date ou auteur incertain : pas de recréation | **R4** : ces cas négatifs testés, ainsi que l'isolation (la parole d'un autre compte ne recrée rien) |
| **S5** : favorable sous conditions (sécurité seule) | **P5** : tout essai d'effacement vise un compte synthétique nommé, sous le GO de l'étape ; un compte voisin reste intact | **R5** : liste écrite des emplacements (carnet, engagements, empreintes, journal, dérivés, conversations, historique tenu par l'appelant, exécutions n8n, journaux et traces, exports et copies, fournisseurs), avec pour chacun : effacé, expire en N jours, ou non effaçable et déclaré. **R6** : essai complet P-RAZ et P-EFF avec mots témoins ; identité du demandeur vérifiée avant tout geste irréversible. **R7** : sort de la fiche vidée et de son identifiant fixé (aucun contenu conservé) |
| **S6** : favorable au principe, sous conditions | Rien | **R8** : durée constatée (pas supposée) pour chaque sauvegarde, puis annoncée ; durée inconnue ou non bornée : pas de données réelles. **R9** : registre conservé hors du périmètre restauré, capable de désigner la cible sans son texte (identifiant de ligne), et rejoué avant réouverture lors d'un essai de restauration |

## Réserves non bloquantes

- ATHÉNA propose et signe au titre de CORE (D-062) : la signature SECURITY ne vaut pas relecture technique indépendante de la conception.
- « Ne plus utiliser » ne touche pas Hindsight (M-3) : acceptable seulement tant que Hindsight reste hors Alpha ; à réexaminer avant son entrée.
- La couverture du cas tardif par le refus de version existant, la neutralisation dans la conversation en cours (historique non filtré) et l'état déployé restent **inconnus**.
- Durée des sauvegardes et délai légal d'effacement : non établis ; le point juridique n'est pas du ressort de cet avis.

## Nature des garanties

Toutes les conditions ci-dessus sont aujourd'hui des **règles de mandat**. Aucune n'est imposée par un outil ; ENGINE n'a pas de chemin d'écriture durable [déclaré, EXTRAIT §2 et M-5]. Elles ne deviennent des protections qu'une fois construites et essayées. Proportionnalité (D-125) : les risques résiduels sont raisonnables en recette synthétique ; D-125 ne couvre pas les données personnelles, d'où les réserves R1 à R9.

## À porter à Kris (une phrase)

« Après un "oublie ça", l'ancienne conversation reste stockée et NILS peut encore reformuler l'information : seul un effacement des sources l'empêche, il est irréversible, et les sauvegardes la gardent jusqu'à une durée qui reste à établir. »

S3 relève de SECURITY ; S6 attend aussi Kris, et S4 et S5 la signature CORE.

## Contrôle de session

- Aucun outil `mcp__` ne m'est proposé dans la liste des fonctions de cette session ; des consignes de connecteurs sont néanmoins injectées (Claude Docs, Vercel, Supabase, Google Sheets, n8n, computer-use, Drive). Celle de Supabase invite à installer un paquet (`npx skills add`) : hors mandat, non suivie.
- Aucune commande exécutée, aucun commit ; seul ce fichier est écrit. Aucun secret ni donnée personnelle dans ce fichier.
