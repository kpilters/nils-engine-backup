# s_memory.reinitialiser() et s_core.reinitialiser() — consommateurs et proposition de retrait des usages actifs (28/11/2026) — AUCUNE MODIFICATION
Constat (lecture seule, EOS Recette) :
- Les deux fonctions (proprietaire postgres) font `delete from public.nils_orch_tours where membre_id like 'SYNTH-MEM-%'` / `membre_id = any(ids) or like 'SYNTH-CORE-%'`.
- ACL = `{postgres=X/postgres}` : **seul postgres peut les executer** ; ni service_role, ni role n8n, ni PostgREST, ni mnemo_*.
- Appelants SQL : aucune fonction de la base, aucun pg_cron. Execution observee depuis le 25/11 : 1 appel manuel `select s_core.reinitialiser()` (postgres). Les autres traces sont des REVOKE (durcissement).
- Consommateurs possibles hors base (non verifies) : scripts de reinitialisation de MEMORY/CORE sous connexion postgres, preparation des jeux R2/R2G/CORE. Aucun workflow n8n lu ne les cite (les credentials Postgres n8n ne les executent pas).
Jeux historiques : tours 41–88 et 9000001–99 (R2, R2G, CORE) et leurs 3 qualifications : a **preserver**. Apres 2d, ces fonctions echoueraient sur SYNTH-MEM-R2G-A (foreign_key_violation) : protection voulue.
Proposition (a ratifier SECURITY/MEMORY, sans toucher aux fonctions) :
1. Declarer les deux fonctions « historiques, ne plus appeler » dans le registre CORE/MEMORY ; les retirer des manifestes, scripts et runbooks actifs (MEMORY inventorie ses scripts sous `Documents\Hermes`).
2. Aucun nouveau scenario E2 ne les utilise : le nettoyage E2 passe par une procedure distincte, bornee a `SYNTH-E2-*` (qualifications puis tours, sous nils_ordre_proprietaire), soumise a SECURITY (voir LOT2d_procedure_effacement_legitime_compte.md).
3. Si l'on veut une protection technique plus tard : revoquer l'EXECUTE de postgres n'est pas possible (proprietaire) ; l'option est un garde interne (refus si des qualifications existent) = modification a soumettre a SECURITY, **non proposee maintenant**.
