// NILS — Mnémo lecture v0.1 (RECETTE E1) — Lire l'appel (CC-1)
// Capacité memoire.lire. Session, tour et jeton viennent exclusivement de l'état authentifié de l'orchestrateur (champ auth du CC-1 posé par le code d'Appels).
// Aucun paramètre libre : tout parametres non vide est refusé. Aucune identité décidée par un modèle. Périmètre E1 : sessions s-e1-* seulement.
const t0 = Date.now();
const e = $input.first().json || {};
const a = e.auth || {};
const motifs = [];
if (e.v !== 1) motifs.push('version');
if (e.capacite !== 'memoire.lire') motifs.push('capacite_inconnue');
const p = e.parametres;
if (p !== undefined && p !== null && (typeof p !== 'object' || Array.isArray(p) || Object.keys(p).length > 0)) motifs.push('parametre_non_autorise');
const session = typeof a.session_id === 'string' ? a.session_id : '';
if (!/^s-e1-[a-z0-9_-]{2,90}$/.test(session)) motifs.push('session_hors_perimetre_e1');
const tour = typeof a.tour_id === 'number' ? a.tour_id : (typeof a.tour_id === 'string' && /^[0-9]{1,18}$/.test(a.tour_id) ? Number(a.tour_id) : NaN);
if (!Number.isSafeInteger(tour) || tour <= 0) motifs.push('tour_invalide');
const jeton = typeof a.jeton === 'string' ? a.jeton.toLowerCase() : '';
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(jeton)) motifs.push('jeton_invalide');
const valide = motifs.length === 0;
return [{ json: { valide, motifs, t0, v: 1, capacite: e.capacite, requete_id: String(e.requete_id || '').slice(0, 80), sujet_id: e.sujet_id ?? null,
  chaine: [...(Array.isArray(e.chaine) ? e.chaine : []), 'competence.memoire'], params: valide ? [session, String(tour), jeton] : [] } }];
