# NILS ENGINE — État de référence (Clôture Sprint 1 — 2026-12-06)

**Statut** : **Sprint 1 clos et qualifié `[V]`** — Banc NIC court post-Sprint 1 ter + Lot Saisons : **`0` défaut critique**, **`0` défaut structurel** sur `30` cas neufs (`46` tours), oubli **`3/3`** vérifié dans la session et dans la charge utile envoyée au rédacteur.

---

## 1. Versions actives, empreintes & retours arrière (`[V]`)

Dossier d'export complet : `engine/alpha/backups/sprint1_ref_2026-12-06/` (index détaillé : `INDEX.md`).

| Composant | ID / Réf | Version active | Retour arrière | SHA-256 (export) |
|---|---|---|---|---|
| **Chat** | `1kzt2G4HmUhRO21p` | `ca8e68ac` | `f596b86f` | `2527facf630c...` |
| **Conducteur RAC** | `MY2fCy2AQSrpmdli` | `60c116d2` | `7abbaa32` | `883af869a64b...` |
| **Calendrier** | `YruyAHdECJrL0ir5` | `e7244917` | `6f69aaf1` | `802eef7002df...` |
| **Appels** | `o0MVV1XOixXN3S18` | `6c551bba` | initial | `5cdb9d247618...` |
| **JEV Qualification** *(gelé)* | `FM44CT2p6mnDTv8g` | `d0b8f2ae` | gelé | `fd830cd631b5...` |
| **Banc Multi-Tours QUALYS** *(manuel)* | `1P0PhmPrmG4oVqoM` | `5734b8f9` | `c389b86b` | `41716fd42ba2...` |
| **Passerelle** *(gelé)* | `TQj1bKR4fn6kao6t` | `4d14030e` | gelé | `acf902d192ab...` |
| **Purge 30 j** | `X9Y7yvIS6DdjnMi1` | `dee738e6` | initial | `f98d221d91cd...` |
| **Banc refus** *(manuel)* | `WcoVpIX7S5ZWtOcS` | `ad6fc711` | initial | `3308b7e5adef...` |
| **GUARDIAN** *(gelé)* | dépôt Git | `39bed56` | gelé | — |

**Commits locaux (`main`, non poussés)** : `945025a` (Sprint 1 budget informatif + verrous) → `18c227c` (Sprint 1 bis) → `2f94e09` (Complément trace/suites) → `2b6a402` (Sprint 1 ter `CAL-10`/`S1B-054`) → `c0c5e11` (Lot Saisons).

---

## 2. Ce qui est acquis à l'issue du Sprint 1
- **Budget** : cumul informatif partout (enveloppe indicative `10 $`, alertes `80 % / 100 % / 150 %`, zéro coupure budgétaire) ; garde-fous techniques par tour (plafond tour `0,25 $`, durée, anti-boucle) maintenus bloquants.
- **Oubli** : suppression ciblée avec liste explicite, purge globale de session sans liste, coupure d'historique et masquage à la lecture jusque dans le prompt rédacteur.
- **Calendrier** : transparence déplacée en trace (`appels[i].filtres` et `corps_calendrier` sans identité ni position), note joueur unique `[Note NILS : …]` si défaut/limite, suites multi-tours et *« Par golf »* fiabilisés, **saisons traitées en mois pleins** (*« cet été »*, printemps, automne, hiver, saison en cours, nettoyage du lieu `S1B-003`).
- **Hors-golf & chiffres** : `hors_golf` sans signal golf ne déclenche plus le calendrier (`P43-051`, `S1B-054`) ; références de règles (`4.1`) et exercices mixtes (`P43-021`) préservés ; garde chiffres personnels intacte.

---

## 3. Limites connues & Backlog (pour les lots suivants)

| Élément | Nature | Statut / Détail |
|---|---|---|
| **« cet été » et les 4 saisons** | **Traité** | Résolu en mois pleins (`Appel calendrier1`, commit `c0c5e11`) ; *« l'été dernier »* et le participe *« été »* protégés. |
| **Plafond de 62 jours côté base** | Limite connue | La RPC SQL `nils_calendrier` borne toute fenêtre `du..au` à ~62 jours ; la fenêtre réellement exécutée est affichée honnêtement au joueur. |
| **« 10 suivantes » tapé sans le bouton** | Limite connue | Le bouton FanZone fonctionne (`de la 11e à la 20e` → `decalage=10`) ; seul le texte brut *« 10 suivantes »* sans clic reste à `decalage=0`. |
| **Reprise OpenAI `statut_incomplete / max_messages`** | Backlog technique | Cause distincte de la règle `4.1`, reste ouverte côté adaptateur de reprise OpenAI. |
| **Référence de règle citée de mémoire** | **Risque accepté** | Un numéro *« règle n° »* cité par le modèle passe sans être retrouvé dans les sources. |
| **Chat réel multi-tours non exercé** | Limite de couverture | Les bancs multi-tours ont été qualifiés via `Banc QUALYS` ; un parcours multi-tours réel sur le `Chat` reste à jouer. |
| **MNÉMO inactif** | État volontaire | `mnemo_lecture_active = false` sur tout le Sprint 1. |
| **Coquille d'affichage « sept). »** | Backlog rédactionnel | Abréviation de mois suivie d'une parenthèse fermante et d'un point. |
| **Bloc gabarit vide devant explication Grands Prix** | Backlog rédactionnel | Sur recherche fédérale vide en voie rédaction, le bloc gabarit vide précède l'explication. |
| **`filtres_non_appliques` résiduel en trace** | Backlog trace | `autre_contrainte` peut subsister en trace sur certains libellés (ex. *« compétitions de classement »*). |
