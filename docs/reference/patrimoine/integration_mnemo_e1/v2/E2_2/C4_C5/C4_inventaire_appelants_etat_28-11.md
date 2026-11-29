# C4 — inventaire des appelants des anciennes signatures — ETAT du 28/11/2026 01:30 — **C4 NON COMPLET**
Signatures visees : `objectif_declarer(text,text,text,jsonb)` (EXECUTE service_role) ; `carnet_oublier(text,text,text[],bigint)` (EXECUTE service_role + mnemo_nuit_appel jusqu'a 2a). Lecture seule partout. Rien modifie.

## 1. Preuve d'execution cote base (couvre TOUS les appelants reels, quel que soit le programme) — EOS Recette, pg_stat_statements depuis le 25/11/2026 16:32 UTC
| Fonction (signature) | Role | Forme de l'appel | Appels | Lecture |
|---|---|---|---|---|
| objectif_declarer(4) | service_role | `select public.objectif_declarer($1,$2,$3,$4::jsonb) as o1` | 2 | Forme d'une requete SQL ecrite a la main (alias `o1`), pas d'un appel PostgREST ni d'un nœud n8n : probablement un essai SET ROLE. **Origine non etablie : a identifier par MEMORY/SECURITY.** |
| objectif_declarer(3 anciennes) | postgres | `select public.objectif_declarer($1,$2,$3::jsonb)` | 3 | Ancienne signature 3 args, depuis supprimee (drop observes) : tests |
| carnet_oublier(4) | mnemo_nuit | `select public.carnet_oublier($1,$2,$3::text[],$4)` | 1 | Preuve W3 de C-9 (appel volontaire du detenteur du login) |
| carnet_oublier_ligne (9 et 7 args) | mnemo_nuit | appels de preuve | 4 + 2 | Chemin de ligne, hors C4 |
Aucun appel de `service_role` a `carnet_oublier(4)` ; aucun appel applicatif (PostgREST `authenticator`, role n8n) aux deux signatures. `pg_stat_user_functions` vide (track_functions desactive) : la preuve repose sur pg_stat_statements, **limitee a la fenetre depuis la remise a zero du 25/11** et aux requetes non normalisees autrement.
Connexions actuelles : seul `authenticator` (PostgREST 14.18, local) ; aucune connexion persistante de service_role, mnemo_*, n8n.

## 2. Lecture statique n8n (185 workflows, 39 actifs, 95 avec nœud Postgres, 125 avec HTTP Request, 164 avec Code, 2 avec nœud Supabase)
Faits utiles : les URL Supabase vues dans les workflows lus designent les projets **Fanzone (bsshyplwqurmsyvbvybz)** et **EOS (fidzgixyhabykqrpqjvs)** (cf. Carte des workflows v1.4), pas EOS Recette (obaggzabonueuzgwxmja). Les deux signatures n'existent que sur EOS Recette.
Credentials pouvant atteindre EOS Recette (types Postgres, par nom ; la cible reelle n'est pas lisible) : « NILS EOS Recette - n8n », « NILS FanZone Recette - n8n / - Skills / - CORE Attribution », « NILS — Mnémo Lecture — EOS Recette », « EOS Supabase — Service Role (EOS) », « Postgres LAB DEV / LAB EVAL ».
| Perimetre | Lus a fond | Appel trouve |
|---|---|---|
| Chaine NILS (caller, conducteur, Appels, Mnemo lecture) | 4 | aucun (Mnemo lecture : carnet_lire_pour_tour seul) |
| Orchestrateur 2.9.56, Agent 1.9.79, Conseil de jeu 0.23.6, Resume commentaires 3.2, conducteurs 0.1–0.2, bancs T5/P6 | 12 (precedent lot) | aucun |
| Carte des workflows 1.4, Leaderboards Pro 1.1, Calendrier clubs Injecteur 1 | 3 (ce lot) | aucun (RPC vers bases Fanzone : supervision_carte_enregistrer, calendrier_importer_lot, calendrier_veille ; PATCH pro.tournois) |
| **Non lus (≈ 165 workflows)** : LAB/EVAL, compétences recette, banc, EOS_INGEST, ingestion videos, contacts/Brevo, hors NILS | 0 | **non couvert** |
Limite : la lecture d'un workflow rend 15 a 110 ko ; lire les ≈ 165 restants depasse ce que cette session peut tenir. **Proposition : confier le balayage a des lots delegues (un lecteur par lot de ~30 workflows, recherche des motifs `objectif_declarer`, `carnet_oublier`, `/rpc/`, `executeQuery`, `$1`, `EXECUTE`, `format(`), avec rapport par appelant** — a faire sur votre accord.
Chemins generiques a rechercher (non encore balayes) : nœud HTTP vers `…/rest/v1/rpc/<nom>` dont le nom est calcule ; nœud Postgres `executeQuery` dont la requete est une expression ; nœud Code appelant `this.helpers.httpRequest` ; sous-workflow « Appels » qui compose le nom de fonction.

## 3. Autres perimetres (tous NON couverts, a coordonner)
| Perimetre | Responsable propose | Etat |
|---|---|---|
| Scripts W3 (Hermes, banc, verificateurs `verifier_connexion_mnemo_e2.py`, scripts de nettoyage) | MEMORY (registre HERMES_00–04 sur W3, `Documents\Hermes`) | non couvert : lecture W3 a demander ; connu : le verificateur U-5 appelle `carnet_oublier(4)` sous mnemo_nuit (retrait U-5 deja demande) |
| Appels serveur Fanzone (code Next.js, routes API, Edge Functions du projet Fanzone) | Antigravity | non couvert : demande a emettre (grep `objectif_declarer`, `carnet_oublier`, `.rpc(`, `service_role` sur le depot) |
| Fonctions Edge EOS Recette | CORE | **couvert : liste vide** |
| Fonctions SQL de la base (corps) | CORE | couvert : aucune fonction `public` n'appelle les deux signatures hors 2a/C-8 (recherche textuelle) ; SQL dynamique : non detecte |
| pg_cron | CORE | couvert : absent |
## 4. Fiche par appelant (modele ; seules lignes connues)
| Emplacement | Actif | Role | Fonction | Migration |
|---|---|---|---|---|
| Verificateur W3 U-5 (`--c9`) | manuel | mnemo_nuit | carnet_oublier(4) | retrait du manifeste actif (MEMORY) ; remplace par preuve `permission denied` |
| Requete « o1 » (2 appels) | inconnu | service_role | objectif_declarer(4) | a identifier |
| Tests CORE/SECURITY (SET ROLE, postgres) | non applicatif | postgres | les deux | aucune |
**Conclusion : C4 reste ouvert. 2c-bis (REVOKE des anciennes signatures a service_role) reste bloque.** Aucun appelant applicatif n'a ete trouve a ce jour, mais le perimetre n8n restant, W3 et Fanzone ne sont pas couverts.
