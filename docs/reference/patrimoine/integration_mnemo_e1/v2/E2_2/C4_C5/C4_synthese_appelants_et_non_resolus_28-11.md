# C4 — Synthèse des appelants et liste des cas non résolus (28/11/2026)
Lecture seule. Aucun secret affiché. Aucune application. Aucune nuit. Aucun appel Cloud.
Couverture détaillée par identifiant : C4_couverture_n8n_par_workflow_28-11.md (185/185).

## 1. Tableau des appelants
| Cible | Appelants n8n trouvés | Lieu | Actif | Rôle / fonction | Migration |
|---|---|---|---|---|---|
| objectif_declarer(4) | AUCUN sur 185 workflows | — | — | — | — |
| carnet_oublier(4) | AUCUN sur 185 workflows | — | — | — | — |
| carnet_oublier_ligne | AUCUN (n8n) ; appelée uniquement par mnemo_nuit (W3, preuves) | W3 / base | — | mnemo_nuit | hors périmètre 2c |
| Chaîne Mnémo (OEwRQPincYgeh6m9 → crSYXfMwpLb9zhEN → QsgMYbHgIoSNeYG2 / P1MhMlCMDulRBcu4 → sTxAGrW9Zt5mpnQn) | Lit seulement carnet_lire_pour_tour | EOS Recette | tous inactifs | mnemo lecture | aucune |
Chemins vérifiés : Postgres, Supabase, HTTP /rpc/, RPC générique, SQL dynamique construit par nœud Code (tous résolus à des modèles fixes), Execute Workflow (dynamiques résolus), références aux credentials.

## 2. Cas NON résolus (liste explicite)
1. SDnb3a0gnJn5UAsI et HcwxuebQrW6KcZX7 (actifs) : nom de RPC pris dans les données Fanzone (pro.v_releves_semaine.fonction ou pro.releves_rapidapi_a_faire), schéma pro. Fermeture : SELECT DISTINCT en lecture seule — à confier à Antigravity (Fanzone).
2. Edge function Fanzone chat-analyse (appelée par l'Orchestrateur PPrM2XhXmlwYd4Qk, actif) : code hors n8n. Périmètre Antigravity.
3. Appels REST de l'Orchestrateur sans credential n8n (nils_merite, nils_journal_marquer_repris) : URL Fanzone, fonctions non ciblées ; credential non identifiable par nom.
4. Webhook de production /webhook/nils-orchestrateur appelé par des bancs (JIm9VthUHCgYi0d2, YGRfKR9IQKG5QM62, Iris Mail hebdo Oy2lqMupNwneK1xD) : indirect via l'Orchestrateur, couvert par 2 et 3.
5. Workflows qui fabriquent ou copient des workflows via l'API n8n (7nvXEuZZoLOEOohA, EXap0qbXyqTyzm0v, 4bd7B3hgzrSKpoFU, 6qGI9hb2wvTfa45k, Cr4wtF4lXmX0z4HK ; passerelle O9cfYLq40R87l9oX) : le contenu créé n'est pas visible ; leur code ne cite pas les cibles.
6. Credentials sans base identifiable par le nom : Postgres account zIFVoQiPvSoqQNFJ, Supabase account nXIJZFyrrcn7LnyA. SQL associés fixes, sans cible.
7. Les deux appels service_role objectif_declarer(4) « as o1 » (pg_stat_statements) : aucun workflow n8n ne contient cette forme ; origine non établie. À identifier avec MEMORY et SECURITY (hypothèses à tester : script W3, session manuelle, outil MCP de l'architecte).
8. Hors n8n, non couverts : scripts W3 (MEMORY, registre HERMES_00–04), serveur Fanzone et edge functions Fanzone (Antigravity). Edge Functions EOS Recette : vides. pg_cron absent.

## 3. Conclusion
Côté n8n, aucune dépendance aux anciennes signatures n'a été trouvée. C4 n'est PAS déclaré complet : points 1, 2, 7 et 8 restent ouverts. 2c-bis (révocation des anciennes signatures pour service_role) reste bloqué jusqu'à leur fermeture.

## 4. Coordination demandée
- MEMORY : preuves W3 (scripts, tâches planifiées, Hermes) et origine des deux appels « as o1 ».
- Antigravity : serveur et edge functions Fanzone, SELECT DISTINCT fonction (point 1).
- SECURITY : ratification des périmètres ; note secrets en clair ci-jointe.
