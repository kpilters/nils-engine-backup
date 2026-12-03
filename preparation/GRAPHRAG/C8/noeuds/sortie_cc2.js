// NILS — Compétence EOS v0.1 (RECETTE) — Sortie (CC-2)
// Exercices : fond gardé (consigne, critère de réussite, variantes validées). Passages : liberté de reformulation, sources gardées.
// `interdits` de parachute_recherche = auteurs ou chaînes à ne jamais nommer : rendus en `ne_pas_citer`.
// Mêmes seuils que l'agent v1.9.79 (vidéo 0,38 ; livre 0,42 ; 5 passages au plus).
// Recette : l'embedding est un appel payant déclaré dans la trace (modele, tokens_in) pour la garde budgétaire du conducteur.
const a = $('Lire l\'appel (CC-1)').first().json;
const rows = $input.all().map(i => i.json);
const SEUIL = { video: 0.38, livre: 0.42 }, MAX = 5;
const base = { v: 1, capacite: a.capacite, requete_id: a.requete_id, sujet_id: a.sujet_id, resultat: null, sources: [], fiabilite: null, limites: [], manques: [], conclusions_autorisees: [], conclusions_interdites: [], suggestions: [], texte_valide: null, couverture: null, explications: [], exemples: [], variantes: [], prescriptions: [], actions: [] };
const trace = x => ({ chaine: a.chaine, lecture_seule: true, appels_llm: 0, ecritures: 0, ...x });
const fin = o => [{ json: { ...base, ...o, duree_ms: Date.now() - a.t0 } }];
if (!a.valide) return fin({ statut: 'refus', manques: a.motifs, trace: trace({ etape: 'contrat' }) });
const err = rows.find(r => r.error || (r.message && !('r' in r) && !('similarite' in r)));
if (err) { const msg = String(err.message || (err.error && err.error.message) || ''); return fin({ statut: /timeout|does not exist|ECONN|connect|ENOTFOUND|401|429|5\d\d/i.test(msg) ? 'indisponible' : 'erreur', manques: ['lecture_impossible'], trace: trace({ etape: 'lecture', erreur: msg.slice(0, 160) }) }); }
const lu = new Date().toISOString();
const src = n => [{ type: 'rpc', nom: n, base: 'eos', lu_le: lu, lecture_seule: true }];
// GR-06 §1 : sources du graphe. Une entrée par nœud servi, droits fermés pour tout le lot, aucun texte (identifiant et noms de champs seuls).
const plein = v => v != null && v !== '' && !(Array.isArray(v) && !v.length);
const source = (id, champs) => ({ id, publique: false, restitution_autorisee: false, champs });
const champsFiche = f => f ? Object.keys(f).filter(k => plein(f[k])).sort() : [];
const sourcesGraphe = (r, f) => {
  const s = [];
  if (r.action === 'question') s.push(source(r.question_id, ['libelle', 'reponses']));
  if (r.cause) s.push(source(r.cause, ['libelle', ...Object.keys(r.regles || {}), ...(plein(r.peut_aussi_venir_de) || plein(r.secteurs) ? ['renvoi'] : [])]));
  if (r.action === 'exercice' && r.exercice) s.push(source(r.exercice.id, ['libelle', ...champsFiche(f)]));
  return s.filter(z => typeof z.id === 'string' && z.id !== '');
};
const presc = (ex, f) => ({ id: ex.exercice_id || ex.id, nom: ex.libelle || ex.nom, rang: ex.rang ?? null, variante_choisie: ex.variante || null, historique: ex.historique || null,
  consigne: f && f.consigne || null, dispositif: f && f.dispositif || null, critere_reussite: f && f.critere_reussite || null,
  variante_facile: f && f.variante_facile || null, variante_difficile: f && f.variante_difficile || null, materiel: f && [f.materiel_texte, f.materiel].find(plein) || null,
  lieu: f && plein(f.lieu) ? f.lieu : null, duree_min: f && f.duree_min || null, niveau: f && plein(f.niveau) ? f.niveau : null, liberte: 'fond_garde', source: 'kg_exercice' });
if (a.capacite === 'eos.exercices') {
  const r = (rows.find(x => 'r' in x) || {}).r || [];
  const pr = r.filter(x => x.fiche && x.fiche.consigne).map(x => presc(x, x.fiche));   // sans fiche jointe : aucune prescription fabriquée
  const sansFiche = r.length - pr.length;
  return fin({ statut: r.length ? (sansFiche ? 'partiel' : 'ok') : 'vide', resultat: r, prescriptions: pr,
    sources: r.map(x => source(x.exercice_id, ['libelle', ...champsFiche(x.fiche)])), fiabilite: pr.length ? 'forte' : null,
    manques: r.length ? (sansFiche ? ['fiche_exercice_absente'] : []) : ['aucun_exercice_pour_cette_cause'],
    conclusions_interdites: ['Exercice, consigne ou critère absent de prescriptions', 'Variante non listée présentée comme validée'],
    couverture: pr.length ? 'suffisante' : 'aucune', liberte: 'fond_garde', trace: trace({ etape: 'fin' }) });
}
if (a.capacite === 'eos.consulter') {
  const row = rows.find(x => 'r' in x) || {}; const r = row.r || null;
  if (!r) return fin({ statut: 'erreur', manques: ['resultat_absent'], trace: trace({ etape: 'lecture' }) });
  const act = r.action;
  const vide = ['silence', 'sans_cause'].includes(act);
  const pr = act === 'exercice' && r.exercice && row.fiche && row.fiche.consigne ? [presc({ ...r.exercice, exercice_id: r.exercice.id, libelle: r.exercice.nom }, row.fiche)] : [];
  const sansFiche = act === 'exercice' && !pr.length;   // sans fiche jointe : aucune prescription fabriquée
  return fin({ statut: vide ? 'vide' : (sansFiche ? 'partiel' : 'ok'), resultat: r, prescriptions: pr,
    explications: act === 'exercice' ? [{ type: 'cause', id: r.cause, texte: r.libelle, etat: r.etat_cause, prudente: !!r.hypothese_prudente, liberte: 'reformulable_sens_garde' }] : [],
    sources: vide ? [] : sourcesGraphe(r, row.fiche), fiabilite: vide ? null : (r.hypothese_prudente ? 'moyenne' : 'forte'),
    manques: vide ? [act] : (sansFiche ? ['fiche_exercice_absente'] : []), limites: r.hypothese_prudente ? ['Hypothèse prudente : cause possible, non établie'] : [],
    conclusions_interdites: ['Cause présentée comme certaine si etat_cause n est pas etabli', 'Exercice absent de prescriptions'],
    couverture: vide || sansFiche ? 'aucune' : 'suffisante', liberte: pr.length ? 'fond_garde' : 'reformulable_sens_garde', trace: trace({ etape: 'fin' }) });
}
// eos.rechercher
const passages = rows.filter(x => 'similarite' in x);
const tous = passages.length;
const gardes = passages.filter(x => x.similarite >= (/livre/i.test(x.source) ? SEUIL.livre : SEUIL.video)).sort((x, y) => y.similarite - x.similarite).slice(0, MAX);
let tin = null; try { tin = (($('Embedding question').first().json.usage) || {}).prompt_tokens ?? null; } catch (e) { tin = null; }
return fin({ statut: gardes.length ? 'ok' : 'vide', resultat: { trouves: tous, gardes: gardes.length, seuils: SEUIL },
  explications: gardes.map(x => ({ type: 'passage', source: x.source, ref_id: x.ref_id, etiquette: x.etiquette, similarite: Math.round(x.similarite * 1000) / 1000, texte: x.texte, ne_pas_citer: x.interdits || [], liberte: 'libre_sens_garde' })),
  sources: src('parachute_recherche').concat([{ type: 'embedding', nom: 'text-embedding-3-small', base: 'openai' }]),
  fiabilite: gardes.length ? (gardes[0].similarite >= 0.5 ? 'forte' : 'moyenne') : null,
  limites: tous > gardes.length ? [(tous - gardes.length) + ' passage(s) sous le seuil écartés'] : [],
  manques: gardes.length ? [] : ['aucun_passage_au_dessus_du_seuil'],
  conclusions_interdites: ['Citation ou attribution absente des passages', 'Contenu présenté comme issu de la base s il n est pas dans explications'],
  couverture: gardes.length ? 'suffisante' : 'aucune', liberte: 'libre_sens_garde', trace: trace({ etape: 'fin', passages_trouves: tous, modele: 'text-embedding-3-small', tokens_in: tin, tokens_out: 0, embedding_paye: true }) });
