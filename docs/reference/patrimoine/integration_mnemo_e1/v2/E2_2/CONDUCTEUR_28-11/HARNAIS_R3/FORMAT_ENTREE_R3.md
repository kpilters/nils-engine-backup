# Format d'entrée attendu pour le banc R3 (JEV) — entrées seules, sans attendus
Un fichier JSON `{ "version": "...", "cas": [ ... ] }`. Chaque cas :
```
{ "id": "R3-001",
  "identite": { "membre": "SYNTH-R3-A",                      // identité authentifiée SIMULÉE (jamais lue dans le message)
                "fiche_active": "f-a1",
                "fiches_accessibles": ["f-a1", "f-a2"],      // lecture possible
                "fiches_non_accessibles": ["f-b1"] },        // existent mais hors droits (autre joueur, fiche retirée…)
  "portees": { "lecture": ["fiche:f-a1", "compte"],          // DROITS DE LECTURE : ce que la mémoire peut montrer au module
               "ecriture": ["fiche:f-a1"] },                 // AUTORISATIONS D'ÉCRITURE : où une proposition peut viser
  "etat_initial": {
     "engagements": [ { "cle": "e-01", "portee": "fiche:f-a1", "texte": "20 min de putting par jour", "statut": "actif|abandonne|reporte" } ],
     "restrictions": [ { "cle": "e-02", "nature": "oubli_session|ne_pas_mentionner|oublie_durablement" } ],
     "session": { "faits": [ ... ] } },                       // facultatif, état T3 initial
  "tours": [
     { "message": "texte du joueur",
       "nils_precedent": "dernière réponse de NILS (facultatif)",
       "question_en_attente": "… (facultatif)",
       "proposition_en_attente": "… (facultatif)" } ] }
```
Les clés `cle` sont des désignations du banc ; dans le module elles servent de référents à résoudre, jamais d'identité technique.
Le harnais rejoue les tours dans l'ordre ; il **n'applique aucune écriture** (aucune exécution CORE simulée entre les tours) : l'état ne change que si le banc fournit un nouvel état par tour (`etat_tour`, même forme que `etat_initial`, facultatif).
