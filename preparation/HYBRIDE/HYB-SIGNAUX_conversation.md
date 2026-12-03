# HYB-SIG : les valeurs hors contrat de la famille Conversation touchent-elles les signaux de la comparaison hybride ?

- **v1, 03/12/2026. ATHÉNA**, mandat ZEUS HYB-SIG (D-321, D-323). Lecture seule, rien exécuté. [V] lu ; [I] inféré.
- Code cité : `.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\`. Pièces : `preparation\HYBRIDE\`.

## Réponse

**Non compromis** : aucun signal lu par la décision comparée ne dépend de la famille Conversation ni de ses valeurs dérivées ou hors contrat (l'absence de champs FLASH dans les 80 réponses est un autre sujet, ci-dessous).

**Rectificatif** : ce ne sont pas « 40 hors contrat sur 78 ». Les deux comptes sont disjoints [V] : les clés hors contrat sont retirées (`assemblage.mjs:99`) avant le compte des valeurs dérivées (`decodage.mjs:64-72`). D'où 78 dérivées **et** 40 hors contrat ; 12 + 8 + 78 + 2 = 100, soit 5 champs sur 20 réponses [I].

## Preuve

| Point | Pièce [V] |
|---|---|
| Aucun FOCUS Conversation n'est demandé | `requete.mjs:49-54` (Information ou Intention seulement), `:97-101` ; `HYB-COMP_chemin.md:15,22` ; `QUAL-J_regles_v3.md:121` (162 FLASH, 138 Intention, 24 Information) |
| S'il était présenté, il serait refusé | `assemblage.mjs:109-110` : arrêt |
| La table ne lit rien de Conversation | `table.mjs:16-21` (noms lus : FLASH, Intention, Information), `:41-51` |
| Chemin partagé : la fonction `branche` | `assemblage.mjs:76-102` : appelée par réponse, sur copies, avec les seuls champs de la famille appelée (`:111-112`) ; compteurs neufs (`:108`, `decodage.mjs:58`) |
| Le retrait hors contrat ne peut pas ôter un signal lu | `assemblage.mjs:99` ne retire que les noms absents du contrat ; les noms de la table y sont exigés (`table.mjs:23-31`, appelé en `decodage.mjs:91`) |
| Une forme inattendue ne devient pas une valeur | `table.mjs:47-48` : sans choix texte ou booléen, le champ est absent |
| Les familles utilisées sont propres au décodage historique | `HYB-L4a_rapport.md:169-175` : FLASH, Intention, Information : 0 dérivée, 0 hors contrat, 0 hors énumération |
| `decodage.mjs` compte et n'alimente pas la décision | `decodage.mjs:54-77` ; ni `table.mjs` ni `assemblage.mjs` ne l'importent |

Seul lien avec Conversation : son contrat est chargé et contrôlé avec les trois autres (`assemblage.mjs:50,66-71`). Un écart arrête tout ; il ne modifie aucune valeur.

## Champs absents du FLASH : oui, ils touchent des signaux utilisés

- Les 80 réponses n'ont aucun champ du socle (`QUAL-J_regles_v3.md:130` ; `HYB-ASSIM_patrimoine.md:16,134`) ; 160 = 20 × 8 concorde [I].
- La table lit quatre de ces huit champs : `intention`, `porte`, `parcours`, `theme` (`table.mjs:16-18`). En dépendent `R` en partie (`:62`), `N` (`:71`), K4 à K8 (`:78-82`), donc `intention`, `attente` et « accompagner » (`:85-88`, `:105`). `fil`, `repond_a`, `decision`, `demande_directe` et les champs FOCUS ne font pas partie du socle.
- Pour la comparaison : la requête envoie tout le contrat FLASH (`requete.mjs:93,101`), mais aucune exécution du FLASH complet n'est connue (`HYB-ASSIM_patrimoine.md:16`). La présence de ces quatre champs dans les réponses reste **indéterminée** jusqu'au constat. Un champ absent passe sans arrêt et mène aux défauts (K9 en dernier ressort).

## À contrôler au moment de la comparaison (garde proposée, sans code)

1. Au constat, puis sur chaque réponse, **avant la table** : les 8 champs FLASH lus et ceux du FOCUS appelé (3 Intention, 2 Information) sont présents comme clés. Compter l'absence à part du « non net » : `comptes.champs_absents` de la table confond les deux (`table.mjs:47-48`).
2. Sur la sortie d'assemblage : listes `hors_contrat` et `hors_enumeration` attendues vides ; la table ne les conserve pas (`table.mjs:110`). Aucun FOCUS Conversation émis.
3. **Choix ouvert (ZEUS, QUALYS ; Kris)** : R-4.2 vérifie que chaque clé reçue appartient au contrat, non que les champs attendus sont là (`QUAL-J_regles_v3.md:68`). Recommandation : champ lu manquant au constat, arrêt et retour avant la suite. Cet arrêt est une règle neuve : révision de QUAL-J avant le premier appel. Sans elle, les gardes 1 et 2 sont publiées en comptes seulement.

## Limites

- Intérieur du décodeur JEV non lu : un partage de fonctions entre familles à l'intérieur n'est ni établi ni exclu. La conclusion repose sur l'absence d'appel Conversation et sur les comptes ci-dessus (copies non épinglées, intégrité non vérifiée).
- Script de recalcul et de combinaison S3 de QUALYS, et lanceur : non lus. Pour S3, seules les règles écrites l'ont été.
- `HYB-03` non lu : nom de fichier non fourni par les références ; la table a été lue dans le code. Trois lectures ont répondu « fichier inexistant » (`HYB-COMP_chemin.md` cherché sous l'arbre A, puis lu au bon endroit ; deux noms supposés pour `HYB-03`). Aucun refus, aucun listage.
