# Passerelle : état INT-V11 (04/12/2026, non qualifié)

- **Notre Passerelle** : `n8n\NILS_Passerelle_consultation_v1_1_nils.json`, produite par `build\assembler_passerelle.js "<JSON v1.1 de CORE>"` (CORE intact). Inactive ; identifiants `A_RENSEIGNER`.
- Écarts à la v1.1 de CORE : nœuds `Contrôler` et `Sortie` (M10) ; réglages « aucune conservation » (réussite, erreur, manuelle, progression) et connecteur coupé ; nom.
- M10 corrigé : arguments absents, nuls, vides ou illisibles refusés (`arguments_invalides` ; `{}` explicite admis) ; `base`, `fonction`, `compte` non texte refusés ; `r` nul, `null` ou non objet : `reponse_illisible`.
- **Non corrigé** : code de durée dépassée (P-4). Aucune pièce n'établit la forme rendue par le nœud Postgres après annulation ; le raccord rend `indisponible` dans les deux cas. E-3 : le contrôle d'entrée laisse passer un nom hors catalogue, `requete` comprise ; la porte (migration 01 corrigée) le refuse.
- v1.1 vérifiée sur fichiers : `requete` absente du catalogue de la porte ; `tour1_tour2` admis ; `emb` contrôlé à part.
- Raccord (`src\passerelle_cc2.js`) : constante `CATALOGUE` v1.1 (comparée à la migration 01 par essai) ; `emb_invalide` traité en défaut de raccord.
- Banc à jour : `banc\banc_v11.js` (copies `banc\copie_v11\`), `tests\essais_v11.js` 10/10. Le banc v1 (INT-D2) reste inchangé, pour mémoire.
- État : voir `etat\NOTICE.md` (migration 03).

# INT-D1 et INT-D2 : raccord Passerelle (développement, non qualifié)

Références : `preparation\SOURCES\SRC-INT_integration.md` (§1, §6), `SRC-REV_procedure.md` (B2, B4, B6), paquet CORE en lecture. Hors ligne ; données inventées (`fixture: true`). Aucun nœud n'appelle ce module.

## Contenu

| Fichier | Rôle |
|---|---|
| `src\passerelle_cc2.js` | INT-D1 : `construireEntree`, `versCC2`, `refusVersCC2` |
| `banc\copie\controler.js`, `sortie.js` | copies du code des nœuds `Contrôler` et `Sortie` |
| `banc\banc_passerelle.js` | INT-D2 : exécution des copies, base remplacée par un double |
| `banc\retours_inventes.js` | données inventées et noms du catalogue |
| `tests\essais_d1.js`, `essais_d2.js` | essais de développement |

## Reproduction (Node 22.22.3)

    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\passerelle\tests\essais_d1.js
    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\passerelle\tests\essais_d2.js

Dernier résultat de DEVOS (INT-C2) : 28/28 et 19/19. `essais_d2.js` lit le JSON du paquet CORE pour comparer les copies.

## Usage

- `construireEntree(identite, { capacite, parametres, fonction? }, config)` rend `{ entree }` ou `{ refus }`. L'identité admise : `mode: 'compte_pilote'`, `data_autorisee: true`, `verifiee_par` non vide, `compte` au format uuid. `parametres.message` n'est jamais transmis. `fonction` ne sert qu'à choisir `trajet_index`.
- `config` (constantes de code) : `cles_calendrier`, `cles_dossier` (vides par défaut : tout filtre est refusé), `fiche_merite_soi` (absente : Mérite `indisponible`).
- `versCC2(sortie, entree, contexte)` : `contexte = { fixture, lu_le, restitution_autorisee, classer }`. L'enveloppe décide `ok`, `partiel` ou `vide` par `classer` ; sans elle, `indisponible`.
- Refus d'identité : `essai_autorise: false`. Le texte `message` de la Passerelle n'est jamais lu.

## Choix de DEVOS à confirmer (non écrits au contrat)

1. Calendrier avec données mais sans membre rendu (`resultat.membre`, `.filtres.membre`, `.kg.membre`) : `indisponible`, `identite_non_controlee`. La forme établie par INT-C1 §1 n'a jamais de membre. Version `raccord@2` : `contexte.identite_imposee_porte === true` (constante serveur, fermée par défaut ; règle INT-C1 §3 non arbitrée) permet de servir, pour `fanzone` / `calendrier` seulement, si `mode` = `L` et, avec `args.perimetre` non vide, `resultat.contexte` objet ; `identite_controle: 'imposee_par_porte'`. Pour les autres fonctions, un membre absent n'est pas bloquant.
2. `ok:true` avec résultat absent ou nul : `indisponible` ; `{}`, `[]`, chaîne vide : `vide`.
3. `fiche` n'est jamais envoyée au Calendrier (SRC-INT §2.1, SRC-REV M3) ; `fiche` et `contexte` dans les paramètres sont refusés.
4. Aucune capacité vers EOS ni vers les autres entrées du catalogue (`requete` compris) : `capacite_sans_entree`. E-5 (`offset` pour `mes_tournois`) sans objet ici.

## Écarts constatés par le banc ou à la lecture (publiés, non corrigés)

| N° | Écart | Preuve |
|---|---|---|
| E-2 | borne de 8 000 caractères : vecteur inventé de 1 536 dimensions refusé (11 326 à 31 501 caractères) ; 1 024 à 6 décimales refusé (9 631) ; 768 à 6 décimales accepté (7 221). Dimension réelle inconnue | essai |
| E-3 | `requete` passe le contrôle ; la porte l'ouvre en mode A | essai ; lecture |
| E-8 | `tour1_tour2` refusé (`fonction_invalide`) ; seul des 40 noms | essai |
| P-1 | `args` en texte illisible, `'null'` ou vide : remplacé par `{}`, la fonction serait appelée sans filtre | essai |
| P-2 | `fonction` ou `compte` en tableau d'un élément : admis | essai |
| P-3 | élément `{ r: null }` ou `{ r: 'null' }` : `Sortie` lève une exception, aucun retour normalisé | essai |
| P-4 | [H, non essayé] en PL/pgSQL, `when others` n'attrape pas l'annulation de requête : une durée dépassée (`57014`) arriverait en `base_indisponible` et non en code relayé. Le raccord rend `indisponible` dans les deux cas | lecture de la migration 01, l. 192 et 201 |

## Limites

- Aucune base, aucun n8n : `Aiguiller` et `Refus` sont imités par le banc ; le comportement des nœuds Postgres et du moteur de code de n8n n'est pas éprouvé.
- Forme réelle des retours métier, arguments de `nils_calendrier` et `nils_dossier`, fiche du Mérite : inconnus.
- B4 : le module n'authentifie personne ; l'entrée authentifiée, le compte constant côté serveur et la ligne active unique restent à faire.
- B6 : aucune minimisation avant modèle ; `versCC2` rend le `resultat` entier (membre compris) à l'enveloppe.
- B2 : le catalogue n'est pas corrigé ici ; le raccord n'atteint que les entrées liées à une capacité.
- Dates : réalité vérifiée, « non future » laissée à l'enveloppe.
