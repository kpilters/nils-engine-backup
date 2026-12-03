// NILS — Compétence EOS v0.1 (RECETTE) — Lire l'appel (CC-1)
// Le membre EOS (pseudonyme HMAC calculé par l'edge function) vient de l'enveloppe ; il ne sert qu'à l'historique des exercices.
const t0 = Date.now();
const e = $input.first().json || {};
const J = e.joueur || {};
const p = e.parametres || {};
const CAPACITES = ['eos.exercices', 'eos.consulter', 'eos.rechercher'];
const ID = /^[A-Z]{1,3}(-[A-Z0-9]{2,12}){1,3}$/;
const MEMBRE = /^([0-9a-f]{64}|banc-[a-z0-9-]{1,40})$/;
const LIEUX = ['', 'practice', 'green', 'parcours', 'maison'];
const INTENTIONS = ['raconter', 'comprendre', 'sentrainer', 'chiffres', 'autre'];
const motifs = [];
if (e.v !== 1) motifs.push('version');
if (!CAPACITES.includes(e.capacite)) motifs.push('capacite_inconnue');
const membre = String(J.membre_id || '');
if (!MEMBRE.test(membre)) motifs.push('membre_invalide');
const liste = (v, re) => { if (v == null || v === '') return []; if (!Array.isArray(v)) { motifs.push('liste_invalide'); return []; } const l = v.map(String); if (l.some(x => re && !re.test(x))) motifs.push('identifiant_invalide'); return l.slice(0, 12); };
const num = v => v == null || v === '' ? '' : (Number.isFinite(Number(v)) ? String(Number(v)) : (motifs.push('nombre_invalide'), ''));
const lieu = String(p.lieu || ''); if (!LIEUX.includes(lieu)) motifs.push('lieu_invalide');
const pg = a => a.length ? '{' + a.map(x => '"' + x.replace(/["\\]/g, '') + '"').join(',') + '}' : '';
let sql = null, params = [], fonction = null, recherche = null;
const RO = 'set transaction read only; ';
if (e.capacite === 'eos.exercices') {
  const cause = String(p.cause || ''); if (!ID.test(cause)) motifs.push('cause_invalide');
  fonction = 'kg_classer_exercices';
  sql = RO + "select coalesce(jsonb_agg(to_jsonb(c) || jsonb_build_object('fiche', to_jsonb(x) - 'noeud_id') order by c.rang), '[]'::jsonb) as r from public.kg_classer_exercices($1, $2, nullif($3,''), nullif($4,'')::numeric, nullif($5,'')::text[]) c left join public.kg_exercice x on x.noeud_id = c.exercice_id";
  params = [cause, membre, lieu, num(p.index), pg(liste(p.materiel, /^[a-z_]{1,30}$/))];
} else if (e.capacite === 'eos.consulter') {
  const intention = String(p.intention || ''); if (!INTENTIONS.includes(intention)) motifs.push('intention_invalide');
  const symptome = String(p.symptome || ''); if (!ID.test(symptome)) motifs.push('symptome_invalide');
  fonction = 'kg_consulter';
  sql = RO + "select k.r, (select to_jsonb(x) - 'noeud_id' from public.kg_exercice x where x.noeud_id = k.r->'exercice'->>'id') as fiche from (select public.kg_consulter($1, $2, nullif($3,'')::text[], nullif($4,'')::text[], $5, nullif($6,''), nullif($7,'')::numeric, nullif($8,'')::text[]) as r) k";
  // GR-06 G-5 : un tableau vide (réponse qui ne retient aucune cause) reste un tableau vide en base ; absent, nul ou '' deviennent NULL.
  params = [intention, symptome, Array.isArray(p.causes) && !p.causes.length ? '{}' : pg(liste(p.causes, ID)), pg(liste(p.questions_posees, /^Q-[A-Z0-9-]{2,20}$/)), membre, lieu, num(p.index), pg(liste(p.materiel, /^[a-z_]{1,30}$/))];
} else if (e.capacite === 'eos.rechercher') {
  const q = String(p.question || '').trim(); if (!q || q.length > 1000) motifs.push('question_invalide');
  fonction = 'parachute_recherche';
  recherche = { question: q, profil: String(p.profil || '?').slice(0, 400), theme: String(p.theme || '').slice(0, 40), nb_videos: 6, nb_livres: 6 };
}
const banc = Array.isArray(e.chaine) && e.chaine[0] === 'banc';
const simulation = banc && ['indisponible', 'delai'].includes(e.simulation) ? e.simulation : null;
if (simulation === 'indisponible') { sql = RO + 'select public.nils_banc_fonction_absente($1) as r;'; params = ['x']; }
if (simulation === 'delai') { sql = RO + "set local statement_timeout = '50ms'; select pg_sleep(1), $1::text as r"; params = ['x']; }
return [{ json: {
  valide: motifs.length === 0, motifs, t0, v: 1, capacite: e.capacite, requete_id: String(e.requete_id || '').slice(0, 80), sujet_id: e.sujet_id ?? null,
  chaine: [...(Array.isArray(e.chaine) ? e.chaine : []), 'competence.eos'],
  fonction, sql, params, recherche: simulation ? null : recherche, simulation
} }];
