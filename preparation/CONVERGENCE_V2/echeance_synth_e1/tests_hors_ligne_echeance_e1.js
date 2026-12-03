// Test statique hors ligne des scripts d'echeance SYNTH-E1 (MN-01, SEC-MN-CHANTIER B-8). Aucune base, aucun reseau.
// Les sources M2_01 et V2_CARNET_01 contiennent des jetons de fixture : ils ne sont jamais affiches.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ici = __dirname;
const racine = path.resolve(ici, '..', '..', '..');
const lire = (p) => fs.readFileSync(p, 'utf8');
const m2 = lire(path.join(racine, 'docs/reference/patrimoine/integration_mnemo_e1/M2_01_fixtures_SYNTH-E1_PROPOSITION_NON_EXECUTEE.sql'));
const noms = {
  e1: 'ECH_E1_01_echeance_PROPOSITION_ESSAI_ANNULE.sql', x1: 'ECH_E1_01_echeance_EXECUTION_v_test_false.sql',
  e2: 'ECH_E1_02_retour_PROPOSITION_ESSAI_ANNULE.sql', x2: 'ECH_E1_02_retour_EXECUTION_v_test_false.sql',
  c: 'ECH_E1_03_controle_LECTURE_SEULE.sql',
};
const sql = {};
for (const k of Object.keys(noms)) sql[k] = lire(path.join(ici, noms[k]));

let ok = 0, ko = 0;
const verifie = (nom, cond) => { if (cond) ok++; else { ko++; console.log('ECHEC : ' + nom); } };
const sansCom = (s) => s.split('\n').filter((l) => !/^\s*--/.test(l)).join('\n');
const sansTexte = (s) => sansCom(s).replace(/'(?:[^']|'')*'/g, "''");
const compte = (s, re) => (s.match(re) || []).length;
const tri = (a) => JSON.stringify([...a].sort());

// Reference : sessions de M2_01 au bail 2099, par membre
const ref = { 'SYNTH-E1-A': [], 'SYNTH-E1-B': [] };
const reSess = /\('(s-e1-[a-z0-9-]+)', (ma|mb), \d+, '[^']*', timestamptz '2099-01-01'\)/g;
for (let m; (m = reSess.exec(m2));) ref[m[2] === 'ma' ? 'SYNTH-E1-A' : 'SYNTH-E1-B'].push(m[1]);
verifie('reference M2_01 : 5 sessions A et 2 sessions B au bail 2099', ref['SYNTH-E1-A'].length === 5 && ref['SYNTH-E1-B'].length === 2);
const jetons = new Set(m2.match(/e1e1[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi) || []);
verifie('reference M2_01 : jetons de fixture reperes', jetons.size > 0);

// Aucune valeur de jeton ni identifiant, dans les scripts, la notice et ce test
const tous = [...Object.values(noms), 'LISEZMOI.md', path.basename(__filename)];
for (const n of tous) {
  const s = lire(path.join(ici, n));
  verifie(n + ' : aucun jeton de fixture', ![...jetons].some((j) => s.toLowerCase().includes(j.toLowerCase())));
  verifie(n + ' : aucun uuid', !/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(s));
  verifie(n + ' : fins de ligne LF, ASCII', !s.includes('\r') && (!n.endsWith('.sql') || /^[\x09\x0a\x20-\x7e]*$/.test(s)));
}

// Essai annule et execution : une seule ligne differe
for (const [e, x] of [['e1', 'x1'], ['e2', 'x2']]) {
  const a = sql[e].split('\n'), b = sql[x].split('\n');
  const d = a.map((l, i) => i).filter((i) => a[i] !== b[i]);
  verifie(noms[x] + ' : meme longueur, une ligne differente', a.length === b.length && d.length === 1);
  verifie(noms[x] + ' : la ligne differente est v_test', d.length === 1 && a[d[0]] === ' v_test boolean := true;' && b[d[0]] === ' v_test boolean := false;');
}

// Famille controlee : les seuls membres SYNTH-E1-A et SYNTH-E1-B ; les sessions du carnet V2 n'en font pas partie
const membresFamille = Object.keys(ref);
const famille = 'e.membre_id in (' + membresFamille.map((m) => "'" + m + "'").join(', ') + ')';
for (const f of ['V2_CARNET_01_application_PROPOSITION_ESSAI_ANNULE.sql', 'V2_CARNET_01_application_EXECUTION_v_test_false.sql']) {
  const v2 = lire(path.join(racine, 'preparation/CONVERGENCE_V2/carnet_v2', f));
  const membres = [...v2.matchAll(/^\s*m[ab]\s+constant text := '([^']+)';/gm)].map((m) => m[1]);
  const sessions = [...v2.matchAll(/^\s*\('(s-e1-[a-z0-9-]+)', (?:ma|mb), \d+, [a-z0-9]+, now\(\) \+ v_duree\)/gm)].map((m) => m[1]);
  verifie(f + ' : 2 membres et 3 sessions V2 reperes', membres.length === 2 && sessions.length === 3);
  verifie(f + ' : aucun membre V2 dans la famille', membres.every((m) => !membresFamille.includes(m)));
  verifie(f + ' : sessions V2 en s-e1-v2-, aucune dans les cibles', sessions.every((x) => x.startsWith('s-e1-v2-') && !Object.values(ref).flat().includes(x)));
}
// Aucune famille par prefixe : il engloberait les sessions V2
for (const k of Object.keys(noms)) {
  verifie(noms[k] + ' : aucun filtre like ni motif de prefixe', !/\blike\b|~|starts_with|s-e1-%|SYNTH-E1%/i.test(sansCom(sql[k])));
}
// Garde et controle de sortie de la famille : texte exact, du bon cote de l'ecriture
for (const k of ['e1', 'x1']) {
  const s = sansCom(sql[k]), i = s.indexOf('\n  update public.');
  const garde = ' select count(*) into v_n from public.nils_orch_etat e where ' + famille + ' and e.session_id <> all(v_ids) and e.bail_jusqua >= clock_timestamp();\n'
    + " if v_n <> 0 then raise exception 'STOP : % autres sessions SYNTH-E1-A/B avec un bail en cours, non nommees', v_n; end if;\n";
  const sortie = ' select count(*) into v_n from public.nils_orch_etat e where ' + famille + ' and e.bail_jusqua >= clock_timestamp();\n'
    + " if v_n <> 0 then raise exception 'ECHEC : % sessions SYNTH-E1-A/B gardent un bail en cours', v_n; end if;\n";
  verifie(noms[k] + ' : garde des autres sessions de la famille, avant ecriture', i > 0 && s.slice(0, i).includes(garde));
  verifie(noms[k] + ' : controle des baux de la famille, apres ecriture', i > 0 && s.slice(i).includes(sortie));
}
// Empreinte des autres tables : liste exacte
const tables = ['nils_orch_tours', 'carnet_joueur', 'carnet_oublis', 'carnet_engagement_cles', 'carnet_a_confirmer', 'carnet_signaux', 'carnet_journal', 'nils_ordre_registre', 'nils_ordre_evenements', 'nils_tour_qualification'];
const lignes = tables.map((t) => "   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public." + t + ' x)').join(',\n');
for (const k of ['e1', 'x1', 'e2', 'x2']) {
  for (const v of ['a0', 'a1']) {
    verifie(noms[k] + ' : ' + v + ' couvre les 10 tables attendues, toutes lignes', sansCom(sql[k]).includes(' ' + v + " := (select md5(concat_ws('/',\n" + lignes + ')));\n'));
  }
}
// Notice : ordre par rapport au carnet V2
{
  const n = lire(path.join(ici, 'LISEZMOI.md'));
  const i = n.indexOf('`V2_CARNET_01` essai annule'), j = n.indexOf('`V2_CARNET_03` (fumee)'), l = n.indexOf('Echeance SYNTH-E1 : les trois fichiers');
  verifie('notice : ordre V2_CARNET_01, fumee, echeance', i > 0 && j > i && l > j);
  verifie('notice : place de V2_CARNET_02', n.includes("`V2_CARNET_02` (retrait V2, K-M3, a la cloture) vient apres"));
}

const valeurs = { e1: ['2099', '2020'], x1: ['2099', '2020'], e2: ['2020', '2099'], x2: ['2020', '2099'] };
for (const k of Object.keys(valeurs)) {
  const n = noms[k], s = sansCom(sql[k]), nu = sansTexte(sql[k]);
  // une transaction : un seul bloc DO, aucun controle de transaction
  verifie(n + ' : un seul bloc do', compte(s, /^do \$q\$$/gm) === 1 && compte(s, /\$q\$/g) === 2 && s.trim().startsWith('do $q$') && s.trim().endsWith('end $q$;'));
  verifie(n + ' : ni commit, rollback, savepoint', !/\b(commit|rollback|savepoint)\b/i.test(nu));
  // aucune autre ecriture
  verifie(n + ' : aucun insert, delete, ddl, droit, execute', !/\b(insert|delete|truncate|merge|create|alter|drop|grant|revoke|copy|execute|perform|call|comment|set_config|nextval|setval|dblink)\b/i.test(nu));
  verifie(n + ' : un seul update', compte(nu, /\bupdate\b/gi) === 1);
  const up = s.split('\n').filter((l) => /^\s*update\b/.test(l));
  verifie(n + ' : update borne (table, colonne, identifiants, membres, ancienne valeur)', up.length === 1 && up[0].trim() === "update public.nils_orch_etat e set bail_jusqua = v_apres where ((e.session_id = any(v_ids_a) and e.membre_id = 'SYNTH-E1-A') or (e.session_id = any(v_ids_b) and e.membre_id = 'SYNTH-E1-B')) and e.bail_jusqua = v_avant;");
  verifie(n + " : seul set local, l'attente du verrou", tri((nu.match(/^\s*set .*$/gm) || []).map((l) => l.trim())) === tri(["set local lock_timeout = '';"]) && s.includes("set local lock_timeout = '5s';"));
  // identifiants exacts
  for (const [v, m] of [['v_ids_a', 'SYNTH-E1-A'], ['v_ids_b', 'SYNTH-E1-B']]) {
    const t = s.match(new RegExp(v + ' constant text\\[\\] := array\\[([^\\]]*)\\];'));
    verifie(n + ' : ' + v + ' egal a M2_01', !!t && tri(t[1].split(',').map((x) => x.replace(/'/g, ''))) === tri(ref[m]));
  }
  verifie(n + ' : valeurs avant et apres', s.includes("v_avant constant timestamptz := timestamptz '" + valeurs[k][0] + "-01-01 00:00:00+00';") && s.includes("v_apres constant timestamptz := timestamptz '" + valeurs[k][1] + "-01-01 00:00:00+00';"));
  // gardes, avant toute ecriture
  const avant = s.slice(0, s.indexOf('\n  update public.'));
  for (const g of ["to_regclass('public.nils_environnement_recette') is null", 'not exists (select 1 from public.nils_environnement_recette)', "to_regclass('supervision.ia_tarifs') is null or to_regclass('public.nils_lecture_contexte') is not null", "current_user <> 'postgres'", 'from pg_trigger', 'from pg_rules', 'lock table public.nils_orch_etat in share row exclusive mode;', "if v_n <> 7 then raise exception 'STOP", 'e0 :=', 'a0 :=']) {
    verifie(n + ' : garde avant ecriture : ' + g, avant.includes(g));
  }
  // controles apres ecriture, puis annulation d'essai en dernier
  const apres = s.slice(s.indexOf('\n  update public.'));
  for (const g of ['get diagnostics v_n = row_count;', "if v_n <> 7 then raise exception 'ECHEC", 'if e0 is distinct from e1 then raise', 'if a0 is distinct from a1 then raise', "raise exception 'ECHEC : mise a jour refusee (code %), detail non affiche', sqlstate;"]) {
    verifie(n + ' : controle apres ecriture : ' + g, apres.includes(g));
  }
  verifie(n + ' : TEST_ANNULE apres le dernier controle', apres.indexOf("if v_test then raise exception 'TEST_ANNULE") > apres.indexOf('if a0 is distinct from a1'));
  // empreintes identiques avant et apres
  const bloc = (v) => { const i = s.indexOf(' ' + v + ' := (select'); const j = s.indexOf(';\n', i); return s.slice(i, j).replace(' ' + v + ' :=', ''); };
  verifie(n + ' : empreinte des sessions identique avant et apres', bloc('e0').length > 50 && bloc('e0') === bloc('e1'));
  verifie(n + ' : empreinte des autres tables identique avant et apres', bloc('a0').length > 50 && bloc('a0') === bloc('a1') && compte(bloc('a0'), /from public\./g) === 10);
  // jeton : jamais nomme, jamais dans un message
  verifie(n + ' : aucune colonne de jeton nommee', !/jeton/i.test(s));
  const messages = s.match(/raise (exception|notice) '(?:[^']|'')*'[^;]*;/g) || [];
  verifie(n + ' : tous les raise reconnus', messages.length === compte(nu, /\braise\b/g));
  verifie(n + ' : arguments des messages limites aux comptes, role et code', messages.every((m) => { const r = m.replace(/'(?:[^']|'')*'/, '').replace(/^raise (exception|notice) /, '').replace(/;$/, '').trim(); return ['', ', v_n', ', current_user', ', sqlstate'].includes(r); }));
  verifie(n + ' : aucun select de resultat', !/^\s*select (?!.*\binto\b)/m.test(s.replace(/\(select/g, '(')));
}

// Controle apres coup : lecture seule
{
  const s = sansCom(sql.c), nu = sansTexte(sql.c);
  verifie('controle : commence par with, une seule instruction', s.trim().startsWith('with ') && compte(nu, /;/g) === 1);
  verifie('controle : aucune ecriture', !/\b(insert|update|delete|truncate|merge|create|alter|drop|grant|revoke|copy|execute|do|call|lock|set|into|set_config|nextval|setval)\b/i.test(nu));
  verifie('controle : aucune colonne de jeton ni ligne entiere', !/jeton|\be\.\*|select \*|to_jsonb|row_to_json/i.test(s));
  verifie('controle : famille bornee aux membres SYNTH-E1-A et B', s.includes('\n from public.nils_orch_etat e\n where ' + famille + '\n),'));
  verifie('controle : compte des baux en cours sur toute la famille', s.includes('coalesce(e.bail_jusqua >= clock_timestamp(), false) as bail_en_cours') && s.includes('count(*) filter (where bail_en_cours) as en_cours\n from sessions\n)'));
  verifie('controle : verdicts exacts', s.includes(" case\n  when not g.recette then 'HORS_RECETTE'\n  when b.echues = 7 and b.en_cours = 0 then 'ECHEANCE_CONFORME'\n  when b.en_2099 = 7 and b.en_cours = 7 then 'BAIL_2099_EN_PLACE'\n  else 'NON_CONFORME'\n end as verdict\n"));
  const paires = [...s.matchAll(/\('(s-e1-[a-z0-9-]+)','(SYNTH-E1-[AB])'\)/g)].map((m) => m[1] + '/' + m[2]);
  const attendues = Object.entries(ref).flatMap(([m, l]) => l.map((x) => x + '/' + m));
  verifie('controle : 7 cibles egales a M2_01', tri(paires) === tri(attendues));
}

for (const k of Object.keys(noms)) console.log(crypto.createHash('sha256').update(fs.readFileSync(path.join(ici, noms[k]))).digest('hex') + '  ' + noms[k]);
console.log('Controles : ' + ok + ' conformes, ' + ko + ' en echec');
process.exit(ko === 0 ? 0 : 1);
