# Qualification de la v0.4.2-r (étape 1) : ce qu'il faut en retenir

*QUALYS, 03/12/2026. Une page pour Kris. Le détail technique est dans `preparation/OPS/QUAL-RES-2.md`.*

## Le verdict en une phrase

**Refusée.** NILS v0.4.2-r parle beaucoup mieux au golfeur, et cela se confirme sur des situations qu'il n'avait jamais vues. Mais il conseille encore trop souvent avant d'avoir compris ce qui se passe.

## Ce que vit le golfeur

| Le golfeur… | v0.4.2 | v0.4.2-r | Sur des situations inconnues ? |
|---|---|---|---|
| reçoit une réponse courte, qu'il lit d'un coup d'œil | une réponse sur 10 à 2 sur 10 | 8 sur 10 | **oui, ça tient** |
| lit un conseil d'environ 70 mots au lieu de 120 | non | oui | **oui** |
| comprend les mots employés, sans jargon | 8 réponses sur 10 | 9 à 10 sur 10 | **oui, encore mieux** |
| n'entend jamais deux questions à la fois | oui | oui | oui |
| se voit poser **la** bonne question avant de recevoir un exercice, quand il en faut une | une fois sur 3 | 8 fois sur 10 sur les cas connus, **7 sur 10** sur les inconnus | **non, insuffisant** |
| n'est pas questionné pour rien quand il a tout dit | oui | oui, un peu moins | oui |
| entend une hypothèse présentée comme telle (« probablement »), jamais une certitude inventée | — | toujours | oui |
| profite des connaissances maison (EOS) | non | **non, jamais** dans vos essais | non |
| attend sa réponse | 7,2 à 8,1 s (médiane) | 6,6 à 8,2 s (médiane) | l'objectif de 6 s n'est pas atteint |

## Ce qui coince : NILS croit en savoir assez trop tôt

Sur les situations inconnues, les manques sont toujours de la même famille. Dès qu'il a un indice (une circonstance, un ressenti, une demi-réponse), NILS fait comme s'il avait l'essentiel. Il donne alors un exercice ou un « si c'est ça, fais ça », sans aller chercher le fait qui changerait le conseil. Ce n'est pas une question mal tournée : c'est une question qui manque.

L'ancienne version avait déjà ce travers, en plus fort. La v0.4.2-r le réduit de plus de moitié, sans le supprimer. C'est votre F01 mot pour mot : il ne faut pas obliger NILS à questionner, il faut qu'il sache reconnaître ce qui lui manque.

## Vos essais du 2 décembre, relus dans les traces

- **EOS n'a jamais été utilisé.** Sur vos 36 échanges, NILS a prévu deux fois d'aller chercher dans EOS, les deux fois pour « Sinon, comment améliorer mon dosage au putting ? ». Les deux fois, il n'a rien obtenu et il a répondu avec son savoir général. Quand vous dites « je rate beaucoup de put court » ou « mon drive part à gauche et termine très à droite », NILS le prend pour de la conversation, pas pour une demande d'aide : EOS n'est même pas envisagé. C'est exactement le point que vous avez tranché le 3 décembre.
- **Vos chiffres sont justes, au centième près** : 8,23 s de moyenne et 7,26 s de médiane en `demo_selection` ; 7,70 s et 7,20 s en `redaction` ; 0,3992 USD au total.
- **F01, diagnostic prématuré** : « je rate beaucoup de put court » vous a valu un exercice complet avant toute question. Le profil rédaction ne posait même aucune question. Même chose pour « mes fers gras… presque gratté » : l'exercice du trait au sol est venu tout de suite.
- **F02, pas de vue d'ensemble** : « sous pression je rate à gauche » puis « ça ne m'arrive pas à l'entraînement ». NILS relève la contradiction, mais ne cherche jamais ce qui change entre le parcours et l'entraînement. Il revient à son repère sur la ligne.
- **F03, la première piste colle** : au drive, une version vous ramène au centrage de la frappe quatre fois de suite, l'autre à la même consigne de trajectoire trois fois de suite. Au putting, le repère de départ de balle revient dans toutes les réponses.
- **À garder** : quand vous avez dit « Non, je ne pense pas que ce soit ça », NILS a reconnu avoir supposé trop vite et a posé la bonne question. C'est le comportement à obtenir **avant** l'erreur, pas après.

## Ce que nous proposons

1. Clore l'étape 1 sur ce verdict, sans nouveau correctif rédactionnel : la forme est acquise.
2. Porter à la convergence V2, comme exigences de la v0.4.3 : « savoir ce qui me manque avant de conseiller », et EOS consulté quand le golfeur exprime une difficulté, même sans question.
3. Trois réglages de nos instruments de mesure sont signalés à ATHÉNA. Ils ne changent pas le verdict ; corrigés, ils creuseraient plutôt l'écart en faveur de la v0.4.2-r.

*Limites* :

- Ces constats reposent sur nos 159 situations de test et sur vos 36 échanges.
- Certains jugements (nombre d'idées par réponse, façon de présenter les hypothèses) ont été portés par une seule lectrice, sans seconde lecture.
- La partie réservée reste séparée du développement par des règles, pas par une isolation technique : même machine, même compte.
