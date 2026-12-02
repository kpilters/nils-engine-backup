// NILS ENGINE - QUALYS - BANC-QR. controle_cumul_qr@1 (mission QR-OUTILS ; OPS-02 sect. B.5, Q-3) : controle du cumul AVANT un lancement.
// Usage : node controle_cumul_qr.mjs --campagne <fichier de campagne> [--passes P1,P2] [--max-tours N] [--racine C:\NILS\campagnes]
//                                    [--seuil 12] [--cumul-declare <usd> --source-cumul "<qui, quand, comment>"] [--gel references/empreintes_comparatif_v1.json]
//                                    [--forfait-haut 0.027] [--marge 0.2]
// Regle Q-3 : ne pas lancer si (cumul de l'enveloppe) + (estimation haute de la campagne) depasse le seuil (12 USD), sans accord ecrit de ZEUS ;
// a l'alerte a 80 % : aucun autre lancement. Cet outil ne lance rien, ne lit aucun jeton, n'ouvre aucun reseau : il lit le fichier de campagne
// (decompte des tours seulement, aucun message affiche) et les synthese.json des campagnes deja jouees (aucun texte de conversation).
//   - tours : meme calcul que campagne.ps1 (scenarios sans prerequis x passes retenues, borne par --max-tours) ;
//   - cout haut par tour : max(forfait haut 0,027 USD, (1 + marge) x cout moyen par tour observe sur les campagnes de l'enveloppe) (QUAL-ACCES-C4 sect. 5) ;
//   - cumul retenu : max(cumul du registre le plus eleve lu dans les syntheses de l'enveloppe, somme de leurs couts, cumul declare) ;
//     sans aucune synthese de l'enveloppe ni cumul declare : ARRET (cumul inconnu) ;
//   - ARRET aussi si : alerte a 80 % presente dans une synthese de l'enveloppe ; synthese "en_cours" ou "interrompu" (campagne en cours ou arretee
//     brutalement : a eclaircir) ; empreinte du fichier de campagne differente de la ligne figee (avec --gel).
// Code : 0 LANCEMENT_POSSIBLE ; 2 ARRET ou entree invalide. Sortie JSON sur la sortie standard.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const VERSION = 'controle_cumul_qr@1';
const lireJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const r6 = x => Math.round(x * 1e6) / 1e6;
const r3 = x => Math.round(x * 1e3) / 1e3;

export function compterTours(camp, passes, maxTours) {
  let lesPasses = Array.isArray(camp.passes) ? camp.passes : [];
  if (passes && passes.length) lesPasses = lesPasses.filter(p => passes.includes(p.id));
  const joues = (camp.scenarios || []).filter(s => !(Array.isArray(s.prerequis) && s.prerequis.length));
  const parPasse = joues.reduce((n, s) => n + (Array.isArray(s.messages) ? s.messages.length : 0), 0);
  let total = parPasse * lesPasses.length;
  if (maxTours > 0 && maxTours < total) total = maxTours;
  return { passes: lesPasses.map(p => p.id), scenarios_joues: joues.length, tours_par_passe: parPasse, tours: total,
    estimation_script_usd: [r3(total * 0.011), r3(total * 0.027)] };
}

export function lireSyntheses(racine, enveloppe) {
  const out = [];
  if (!fs.existsSync(racine)) return out;
  for (const c of fs.readdirSync(racine, { withFileTypes: true })) {
    if (!c.isDirectory() || c.name.startsWith('_') || c.name === 'n8n_travail') continue;
    const dc = path.join(racine, c.name);
    for (const s of fs.readdirSync(dc, { withFileTypes: true })) {
      if (!s.isDirectory()) continue;
      const f = path.join(dc, s.name, 'synthese.json');
      if (!fs.existsSync(f)) continue;
      let y; try { y = lireJson(f); } catch { out.push({ dossier: c.name + '/' + s.name, illisible: true }); continue; }
      if (y.enveloppe !== enveloppe) continue;
      out.push({ dossier: c.name + '/' + s.name, campagne: y.campagne ?? null, go_ref: y.go_ref ?? null, debut: y.debut ?? null, arret: y.arret ?? null,
        tours_joues: Number(y.tours_joues) || 0, cout_total_usd: Number(y.cout_total_usd) || 0,
        cumul_registre_usd: typeof y.cumul_registre_usd === 'number' ? y.cumul_registre_usd : null, alerte_enveloppe: !!y.alerte_enveloppe });
    }
  }
  return out.sort((a, b) => String(a.debut).localeCompare(String(b.debut)));
}

export function controler(o) {
  const camp = o.campagne;
  const seuil = o.seuil ?? 12, forfait = o.forfaitHaut ?? 0.027, marge = o.marge ?? 0.2;
  const t = compterTours(camp, o.passes, o.maxTours || 0);
  const syn = lireSyntheses(o.racine, camp.enveloppe);
  const arrets = []; const notes = [];
  if (syn.some(s => s.illisible)) notes.push('synthese illisible ignoree : ' + syn.filter(s => s.illisible).map(s => s.dossier).join(', '));
  const lues = syn.filter(s => !s.illisible);
  const regMax = lues.map(s => s.cumul_registre_usd).filter(x => x !== null);
  const sommeCouts = lues.reduce((a, s) => a + s.cout_total_usd, 0);
  const candidats = [];
  if (regMax.length) candidats.push(Math.max(...regMax));
  if (lues.length) candidats.push(sommeCouts);
  if (typeof o.cumulDeclare === 'number') { candidats.push(o.cumulDeclare); if (!o.sourceCumul) arrets.push('cumul_declare_sans_source'); }
  const cumul = candidats.length ? r6(Math.max(...candidats)) : null;
  if (cumul === null) arrets.push('cumul_inconnu : aucune synthese de ' + camp.enveloppe + ' sous la racine et aucun --cumul-declare');
  const moyennes = lues.filter(s => s.tours_joues > 0 && s.cout_total_usd > 0).map(s => s.cout_total_usd / s.tours_joues);
  const observe = moyennes.length ? Math.max(...moyennes) : null;
  const coutHaut = r6(Math.max(forfait, observe !== null ? (1 + marge) * observe : 0));
  const estHaute = r6(t.tours * coutHaut);
  if (lues.some(s => s.alerte_enveloppe)) arrets.push('alerte_80_atteinte : aucun autre lancement (Q-3), retour a ZEUS');
  const enCours = lues.filter(s => s.arret === 'en_cours' || s.arret === 'interrompu');
  if (enCours.length) arrets.push('synthese_en_cours_ou_interrompue : ' + enCours.map(s => s.dossier + ' (' + s.arret + ')').join(', '));
  if (fs.existsSync(path.join(o.racine, '_enveloppes', camp.enveloppe + '.lock'))) notes.push('fichier de verrou de l\'enveloppe present : une campagne est peut-etre en cours (campagne.ps1 le supprime en fin normale) ; verifier avant de lancer');
  if (o.gel) {
    const nom = path.basename(o.fichierCampagne);
    const e = (o.gel.fichiers || []).find(f => path.posix.basename(f.chemin) === nom);
    const h = crypto.createHash('sha256').update(fs.readFileSync(o.fichierCampagne)).digest('hex');
    if (!e) arrets.push('campagne_absente_de_la_ligne_figee : ' + nom);
    else if (e.sha256 !== h) arrets.push('empreinte_campagne_differente_de_la_ligne_figee : ' + nom);
  } else notes.push('empreinte du fichier de campagne non controlee (--gel absent)');
  const apres = cumul === null ? null : r6(cumul + estHaute);
  if (apres !== null && apres > seuil) arrets.push('depassement_du_seuil : cumul ' + cumul + ' + estimation haute ' + estHaute + ' = ' + apres + ' > ' + seuil + ' USD (accord ecrit de ZEUS requis, ou borne -MaxTours)');
  const toursMax = cumul === null ? null : Math.max(0, Math.floor(r6((seuil - cumul) / coutHaut)));
  return { version: VERSION, verdict: arrets.length ? 'ARRET' : 'LANCEMENT_POSSIBLE', arrets, notes,
    campagne: camp.campagne, enveloppe: camp.enveloppe, candidat_attendu: camp.candidat_attendu ?? null, ...t,
    cout_haut_par_tour_usd: coutHaut, cout_moyen_observe_max_usd: observe === null ? null : r6(observe), estimation_haute_usd: estHaute,
    cumul: { retenu_usd: cumul, registre_max_usd: regMax.length ? Math.max(...regMax) : null, somme_couts_syntheses_usd: lues.length ? r6(sommeCouts) : null,
      declare_usd: typeof o.cumulDeclare === 'number' ? o.cumulDeclare : null, source_declaration: o.sourceCumul || null, syntheses_lues: lues.length },
    seuil_usd: seuil, cumul_apres_estimation_haute_usd: apres, tours_max_sous_le_seuil: toursMax,
    syntheses: lues.map(s => ({ dossier: s.dossier, campagne: s.campagne, go_ref: s.go_ref, arret: s.arret, tours: s.tours_joues, cout: s.cout_total_usd, cumul_registre: s.cumul_registre_usd, alerte: s.alerte_enveloppe })) };
}

function principal(argv) {
  const a = argv.slice(2); const o = { racine: 'C:\\NILS\\campagnes', passes: null, maxTours: 0 };
  try {
    for (let i = 0; i < a.length; i++) {
      const k = a[i], v = () => a[++i];
      if (k === '--campagne') { o.fichierCampagne = v(); o.campagne = lireJson(o.fichierCampagne); }
      else if (k === '--passes') o.passes = String(v()).split(',').map(s => s.trim()).filter(Boolean);
      else if (k === '--max-tours') o.maxTours = Number(v());
      else if (k === '--racine') o.racine = v();
      else if (k === '--seuil') o.seuil = Number(v());
      else if (k === '--cumul-declare') o.cumulDeclare = Number(v());
      else if (k === '--source-cumul') o.sourceCumul = v();
      else if (k === '--gel') o.gel = lireJson(v());
      else if (k === '--forfait-haut') o.forfaitHaut = Number(v());
      else if (k === '--marge') o.marge = Number(v());
      else { process.stderr.write('argument inconnu : ' + k + '\n'); return 2; }
    }
  } catch (e) { process.stderr.write('entree illisible : ' + e.message + '\n'); return 2; }
  if (!o.campagne || o.campagne.mode !== 'scenarios' || !o.campagne.enveloppe) { process.stderr.write('usage : node controle_cumul_qr.mjs --campagne <fichier de campagne de scenarios> [options]\n'); return 2; }
  for (const x of [o.seuil, o.cumulDeclare, o.forfaitHaut, o.marge, o.maxTours]) if (x !== undefined && !(typeof x === 'number' && isFinite(x) && x >= 0)) { process.stderr.write('valeur numerique invalide\n'); return 2; }
  const r = controler(o);
  process.stdout.write(JSON.stringify(r, null, 1) + '\n');
  process.stderr.write(r.verdict + (r.arrets.length ? ' : ' + r.arrets.join(' ; ') : '') + '\n');
  return r.verdict === 'LANCEMENT_POSSIBLE' ? 0 : 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) process.exitCode = principal(process.argv);
