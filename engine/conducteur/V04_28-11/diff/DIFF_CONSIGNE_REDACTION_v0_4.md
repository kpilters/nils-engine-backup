# Diff exact de la consigne de rédaction — drapeau `propositions_memoire` (v0.4.0-cand)

**Statut : SOUMIS À VALIDATION. Aucune exécution payante ne doit l'utiliser avant validation explicite (GO 11:34, point D).**
Généré par `build/generer_diff_consigne.js` à partir de `src/schema_propositions.js` et de la fonction `strictNode` du nœud gelé « Requête OpenAI (rédaction) (base) ».

## 1. Ce qui ne change pas

- D0 (`fd850d0d…`), la couche CORE (`25cc3092…`) et le bloc mémoire v2 (`1f566430…`) : **inchangés**. Les nœuds gelés qui les vérifient par empreinte sont inchangés.
- Le champ `system` de la requête : inchangé (test V-1 « système intact »).
- Aucune propriété requise n'est ajoutée : un modèle qui laisse le champ vide (`null` en strict) produit une réponse valide.
- Drapeau éteint : la requête est celle du conducteur gelé, octet pour octet (tests V-0).

## 2. Ajout n° 1 — message utilisateur

Point d'insertion : juste avant la phrase finale « Réponds uniquement avec l'outil « repondre ». », après le bloc carnet quand il existe (même mécanisme que « Préparer la rédaction (carnet) »).
Si le message ne se termine pas par cette phrase, la section est ajoutée à la fin, après une ligne vide.

```diff
 …(contenu existant, y compris la section carnet si présente)…
+Propositions de mémoire (facultatif) :
+- Le plus souvent, laisse « propositions_memoire » vide. N'y mets quelque chose que si le joueur, dans ce message, déclare, corrige, met en pause, abandonne ou reprend un objectif, une préférence ou un fait durable sur son jeu, ou s'il demande d'oublier ou de ne plus évoquer quelque chose.
+- Chaque proposition cite dans « ancrage.appui » les mots exacts du joueur sur lesquels elle repose (classe 1), ou la question à laquelle il répond (classe 2, « question_id »), ou la référence du carnet visée (classe 3), ou un appui accompagné d'un « normaliseur » quand tu convertis ses mots en valeur (classe 4 : « vingt-cinq minutes » devient 25).
+- Si le joueur hésite, se reprend ou parle de quelqu'un d'autre, mets « plafond » à « session_seule » ou « aucun ».
+- Ce champ est une proposition : rien n'est enregistré par ta réponse. N'écris jamais dans « reponse » que tu as noté, enregistré ou retenu quoi que ce soit pour les prochaines fois. Si le joueur demande d'oublier, tiens-en compte dans cette conversation.
+- Ne pose pas de question uniquement pour remplir ce champ.
+
 Réponds uniquement avec l'outil « repondre ».
```

- 1112 caractères ; SHA-256 `e09647456f90d5e44d1f10549fe305e625d3689da02ea6c550accbb55a34660a`.

## 3. Ajout n° 2 — schéma de l'outil « repondre »

Propriété **facultative** `propositions_memoire` ajoutée à `input_schema.properties` (`required` inchangé).

### 3.1 Forme conducteur (Anthropic)

```json
{
  "type": "array",
  "maxItems": 6,
  "items": {
    "type": "object",
    "additionalProperties": false,
    "required": [
      "nature",
      "plafond",
      "ancrage"
    ],
    "properties": {
      "nature": {
        "type": "string",
        "enum": [
          "declaration",
          "revision",
          "statut",
          "oubli",
          "restriction"
        ]
      },
      "plafond": {
        "type": "string",
        "enum": [
          "aucun",
          "session_seule",
          "differe"
        ]
      },
      "ref": {
        "type": "string"
      },
      "valeur_finale": {
        "type": "string"
      },
      "statut_cible": {
        "type": "string",
        "enum": [
          "actif",
          "reporte",
          "abandonne",
          "termine"
        ]
      },
      "nature_restriction": {
        "type": "string",
        "enum": [
          "oubli_session",
          "ne_pas_mentionner",
          "oublie_durablement",
          "ne_pas_retenir"
        ]
      },
      "certitude": {
        "type": "string",
        "enum": [
          "nette",
          "incertaine"
        ]
      },
      "motif": {
        "type": "string"
      },
      "ancrage": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "classe"
        ],
        "properties": {
          "classe": {
            "type": "integer",
            "enum": [
              1,
              2,
              3,
              4
            ]
          },
          "appui": {
            "type": "string"
          },
          "normaliseur": {
            "type": "string",
            "enum": [
              "nombre",
              "duree_minutes",
              "jour",
              "frequence",
              "index"
            ]
          },
          "question_id": {
            "type": "string"
          },
          "ref": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

SHA-256 (compact) `ea802490bca8ddf91b4ca28c3946a6836d4db28de296baac962af7ded2175d6e`.

### 3.2 Forme réellement envoyée à OpenAI (conversion stricte GELÉE)

```json
{
  "type": [
    "array",
    "null"
  ],
  "items": {
    "type": "object",
    "properties": {
      "nature": {
        "type": "string",
        "enum": [
          "declaration",
          "revision",
          "statut",
          "oubli",
          "restriction"
        ]
      },
      "plafond": {
        "type": "string",
        "enum": [
          "aucun",
          "session_seule",
          "differe"
        ]
      },
      "ref": {
        "type": [
          "string",
          "null"
        ]
      },
      "valeur_finale": {
        "type": [
          "string",
          "null"
        ]
      },
      "statut_cible": {
        "type": [
          "string",
          "null"
        ],
        "enum": [
          "actif",
          "reporte",
          "abandonne",
          "termine",
          null
        ]
      },
      "nature_restriction": {
        "type": [
          "string",
          "null"
        ],
        "enum": [
          "oubli_session",
          "ne_pas_mentionner",
          "oublie_durablement",
          "ne_pas_retenir",
          null
        ]
      },
      "certitude": {
        "type": [
          "string",
          "null"
        ],
        "enum": [
          "nette",
          "incertaine",
          null
        ]
      },
      "motif": {
        "type": [
          "string",
          "null"
        ]
      },
      "ancrage": {
        "type": "object",
        "properties": {
          "classe": {
            "type": "integer",
            "enum": [
              1,
              2,
              3,
              4
            ]
          },
          "appui": {
            "type": [
              "string",
              "null"
            ]
          },
          "normaliseur": {
            "type": [
              "string",
              "null"
            ],
            "enum": [
              "nombre",
              "duree_minutes",
              "jour",
              "frequence",
              "index",
              null
            ]
          },
          "question_id": {
            "type": [
              "string",
              "null"
            ]
          },
          "ref": {
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "classe",
          "appui",
          "normaliseur",
          "question_id",
          "ref"
        ],
        "additionalProperties": false
      }
    },
    "required": [
      "nature",
      "plafond",
      "ref",
      "valeur_finale",
      "statut_cible",
      "nature_restriction",
      "certitude",
      "motif",
      "ancrage"
    ],
    "additionalProperties": false
  }
}
```

SHA-256 (compact) `8593048ef181f8859208e4f2dd381778176a7dd26b1cc988c08bcebf6c72f6f3` ; 1192 caractères.

## 4. Coût indicatif (non mesuré)

- Entrée supplémentaire estimée : **≈ 660 jetons par appel de rédaction** (estimation caractères / 3,5 — à confirmer par mesure P2-a).
- Au tarif d'entrée gpt-6.2-sol (2,00 USD/M), sans cache : ≈ 0.00132 USD par appel.
- Le schéma des outils fait partie du préfixe : le **premier** appel après allumage peut perdre le cache de préfixe ; les suivants le retrouvent. Effet à mesurer, pas à supposer.
- Jetons de sortie : dépendent du taux de propositions émises ; la consigne demande de laisser le champ vide le plus souvent.

## 5. Points à valider

1. Le texte de la section (§2), notamment la phrase interdisant d'annoncer un enregistrement (R-VR).
2. La liste des normaliseurs exposée au modèle : `nombre`, `duree_minutes`, `jour`, `frequence`, `index` (O-4).
3. La limite de 6 propositions par tour.
4. L'absence d'`enum` sur `ref` (la résolution est faite par la validation E8, pas par le schéma).
