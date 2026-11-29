// NILS — Appels v0.1.13-mem (RECETTE E1) — Cible mémoire. S'intercale après « Préparer les appels » (inchangé, v0.1.12).
// La capacité memoire.lire est routée vers UNE seule enveloppe, fixée dans le code (liste fermée) : NILS — Mnémo lecture v0.1 (RECETTE E1).
// Le CC-1 est construit ici depuis l'état authentifié transmis par le conducteur (auth_memoire) : jamais depuis un paramètre, jamais depuis le modèle. Sans cet état : appel refusé, aucune lecture.
const WF_MEMOIRE = 'sTxAGrW9Zt5mpnQn';
const am = (() => { try { return $('Appels du conducteur').first().json.auth_memoire || null; } catch (e) { return null; } })();
const authOk = !!am && typeof am === 'object' && am.session_id != null && am.tour_id != null && am.jeton != null;
return $input.all().map(it => {
  const j = it.json;
  if (j.competence !== 'memoire' || j.capacite !== 'memoire.lire') return it;
  const b = j.cc1 || {};
  const cc1 = { v: 1, requete_id: b.requete_id, capacite: 'memoire.lire', but: b.but || null, chaine: b.chaine, profondeur: 1, sujet_id: b.sujet_id ?? null, budget: { ms: 4000, appels_llm_max: 0 },
    auth: authOk ? { session_id: String(am.session_id), tour_id: am.tour_id, jeton: String(am.jeton) } : null, parametres: {} };
  return { json: { ...j, workflow_id: WF_MEMOIRE, cc1, bloque: authOk ? null : 'etat_authentifie_absent', budget_appel_ms: Number(j.budget_appel_ms) || 4000, personnelle: false, eos_fiches: false, ecrit_prod: false, sceau: null, fixture_cc2: null } };
});
