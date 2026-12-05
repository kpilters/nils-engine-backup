// INT-FICHE — Après les relevés : méthode de génération à partir des CSV de la requête Q2 (SRC-PROC §1). Hors ligne : aucune base, aucun réseau.
//   node generer_02d.js eos "<Q2_EOS.csv>" "<dossier de sortie neuf>"        écrit 02d et son retour (ou rien si 02d est sans objet)
//   node generer_02d.js fanzone "<Q2_FanZone.csv>" "<01c.sql>" "<RELEVE_M1.csv>"   compare, n'écrit rien
// Rien n'est inventé : toute fonction écrite dans 02d vient d'une ligne du CSV ; toute forme inattendue arrête sans écrire.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ENTETE = ['fonction', 'declencheur', 'ecrit_m1', 'ecrit_probable', 'usage_public', 'anon', 'acl'];
const NOMMES = ['anon', 'authenticated', 'service_role'];
const SIGNATURE = /^[a-z_][a-z0-9_$]*\.[a-z_][a-z0-9_$]*\((?:[a-z_][a-z0-9_$]*(?:[ .][a-z_][a-z0-9_$]*)*(?:\[\])?(?:, ?[a-z_][a-z0-9_$]*(?:[ .][a-z_][a-z0-9_$]*)*(?:\[\])?)*)?\)$/;
const FICHIERS = ['20261204_02d_eos_definer_sans_public_NON_APPLIQUEE.sql', '20261204_02d_eos_definer_sans_public_RETOUR.sql'];

function arret(motif) { throw new Error('ARRÊT : ' + motif); }
function lireCsv(texte, separateur = ',') {
  const s = texte.replace(/^﻿/, '').replace(/\r\n/g, '\n');
  const lignes = [];
  let champ = '', ligne = [], guillemets = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (guillemets) {
      if (c !== '"') champ += c; else if (s[i + 1] === '"') { champ += '"'; i++; } else guillemets = false;
    } else if (c === '"' && champ === '') guillemets = true;
    else if (c === separateur) { ligne.push(champ); champ = ''; }
    else if (c === '\n') { ligne.push(champ); lignes.push(ligne); ligne = []; champ = ''; }
    else champ += c;
  }
  if (guillemets) arret('CSV : guillemet non refermé');
  if (champ !== '' || ligne.length) { ligne.push(champ); lignes.push(ligne); }
  return lignes.filter(l => !(l.length === 1 && l[0] === ''));
}
function booleen(v, ou) {
  const x = String(v).trim().toLowerCase();
  if (x === 'true' || x === 't') return true;
  if (x === 'false' || x === 'f') return false;
  return arret('booléen illisible, ' + ou);
}
// Rôles présents dans une ACL rendue en texte ; « (defaut) » : aucun rôle nommé, PUBLIC exécute par défaut.
function lireAcl(acl, ou) {
  if (acl === '(defaut)') return { public: true, nommes: [] };
  const m = acl.match(/^\{(.*)\}$/);
  if (!m) arret('ACL illisible, ' + ou);
  const items = m[1].split(',').map(x => x.match(/^(\\?"?[^=]*?\\?"?)=([A-Za-z*]*)\/.+$/));
  if (items.some(x => !x)) arret('ACL illisible, ' + ou);
  return { public: items.some(x => x[1] === '' && x[2].includes('X')), nommes: items.map(x => x[1]).filter(r => r !== '') };
}
function lireQ2(texte) {
  const l = lireCsv(texte);
  if (!l.length || l[0].join(',') !== ENTETE.join(',')) arret('en-tête inattendu ; attendu exactement : ' + ENTETE.join(','));
  const vues = new Set();
  return l.slice(1).map((c, i) => {
    const ou = 'ligne ' + (i + 2);
    if (c.length !== ENTETE.length) arret('nombre de colonnes, ' + ou);
    const r = Object.fromEntries(ENTETE.map((k, j) => [k, c[j]]));
    if (!SIGNATURE.test(r.fonction)) arret('signature hors de la forme admise (nom à guillemets ou type inattendu), ' + ou);
    if (vues.has(r.fonction)) arret('signature en double, ' + ou);
    vues.add(r.fonction);
    for (const k of ['declencheur', 'ecrit_m1', 'ecrit_probable', 'usage_public', 'anon']) r[k] = booleen(r[k], ou);
    r.droits = lireAcl(r.acl, ou);
    if (!r.droits.public) arret('PUBLIC absent de l’ACL alors que Q2 ne liste que ce que PUBLIC exécute, ' + ou);
    return r;
  });
}
const trier = l => [...l].sort((a, b) => (a.fonction < b.fonction ? -1 : 1));
const sql = s => "'" + String(s).replace(/'/g, "''") + "'";

function classer(lignes) {
  return {
    traitees: trier(lignes.filter(r => r.ecrit_m1 && !r.declencheur)),
    declencheurs: trier(lignes.filter(r => r.ecrit_m1 && r.declencheur)),
    a_examiner: trier(lignes.filter(r => !r.ecrit_m1 && r.ecrit_probable && !r.declencheur)),
  };
}

function genererEos(texte) {
  const lignes = lireQ2(texte);
  const c = classer(lignes);
  const empreinte = crypto.createHash('sha256').update(texte).digest('hex');
  if (!c.traitees.length) return { classement: c, empreinte, fichiers: null };
  const tableau = c.traitees.map(r => `    (${sql(r.fonction)}, ${sql(r.acl)})`).join(',\n');
  const noms = c.traitees.map(r => `    ${sql(r.fonction)}`).join(',\n');
  const entete = (titre, statut) => `-- NILS — EOS Production : ${titre}
-- ${statut}
-- Produit par engine\\mise_en_service\\build\\generer_02d.js, à partir du CSV Q2 EOS (SHA-256 ${empreinte}).
-- Fonctions : ${c.traitees.length} traitées ; ${c.declencheurs.length} déclencheurs écartés ; ${c.a_examiner.length} lignes « ecrit_probable » seules, NON traitées.
-- JAMAIS ESSAYÉ SUR UNE BASE. À relire avant l'avis unique.
`;
  const aller = entete('retrait d’EXECUTE à PUBLIC sur les fonctions SECURITY DEFINER qui écrivent (02d)', 'STATUT : NON APPLIQUÉE. Retour : ' + FICHIERS[1]) + `begin;

-- 0. Le relevé est encore exact, sinon arrêt sans rien changer
do $$
declare v record; p oid; ecarts text[] := '{}';
begin
  for v in select * from (values
${tableau}
  ) as t(s, acl)
  loop
    p := to_regprocedure(v.s);
    if p is null then ecarts := ecarts || ('absente : ' || v.s);
    elsif not exists (select 1 from pg_proc where oid = p and prosecdef and prokind = 'f' and prorettype <> 'trigger'::regtype) then ecarts := ecarts || ('nature changée : ' || v.s);
    elsif (select coalesce(proacl::text, '(defaut)') from pg_proc where oid = p) <> v.acl then ecarts := ecarts || ('droits changés : ' || v.s);
    end if;
  end loop;
  if cardinality(ecarts) > 0 then raise exception 'Migration arrêtée, relevé à refaire : %', ecarts; end if;
end $$;

-- 1. Accès nommés d'abord, puis retrait à PUBLIC
${c.traitees.map(r => `grant execute on function ${r.fonction} to ${NOMMES.join(', ')};\nrevoke execute on function ${r.fonction} from public;`).join('\n')}

-- 2. Contrôle
do $$
declare s text; n int := 0;
begin
  foreach s in array array[
${noms}]
  loop
    if has_function_privilege('public', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('anon', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('authenticated', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('service_role', to_regprocedure(s), 'EXECUTE') then n := n + 1; end if;
  end loop;
  if n > 0 then raise exception 'Contrôle en échec sur % fonction(s) : annulation', n; end if;
end $$;

commit;
`;
  const retour = entete('retour de 02d', 'RETOUR, NON APPLIQUÉ. Il rouvre PUBLIC : couper d’abord le rôle (alter role nils_engine nologin ; SRC-PROC §3).') + `begin;
${c.traitees.map(r => {
    const aRetirer = NOMMES.filter(n => !r.droits.nommes.includes(n));
    return `grant execute on function ${r.fonction} to public;` + (aRetirer.length ? `\nrevoke execute on function ${r.fonction} from ${aRetirer.join(', ')};   -- non nommé avant 02d` : '');
  }).join('\n')}
commit;
`;
  return { classement: c, empreinte, fichiers: { [FICHIERS[0]]: aller, [FICHIERS[1]]: retour } };
}

const compacte = s => s.replace(/, /g, ',');
function comparerFanzone(texteQ2, texte01c, texteReleve) {
  const c = classer(lireQ2(texteQ2));
  const bloc = texte01c.match(/foreach s in array array\[([\s\S]*?)\]\s*loop/);
  if (!bloc) arret('liste de 01c introuvable');
  const figees = new Set([...bloc[1].matchAll(/'([^']+)'/g)].map(m => m[1]));
  const releve = lireCsv(texteReleve, ';');
  const roles = new Map(releve.slice(1).map(l => [l[0], l[1].startsWith('(aucun') ? [] : l[1].split(',').map(x => x.trim())]));
  const vues = new Map(c.traitees.map(r => [compacte(r.fonction), r]));
  const ecarts = [];
  for (const s of figees) if (!vues.has(s)) ecarts.push('dans 01c, absente de Q2 : ' + s);
  for (const [s, r] of vues) {
    if (!figees.has(s)) { ecarts.push('dans Q2, absente de 01c : ' + s); continue; }
    const avant = roles.get(s);
    if (!avant) { ecarts.push('absente du relevé M1 : ' + s); continue; }
    const ici = NOMMES.filter(n => r.droits.nommes.includes(n)), la = NOMMES.filter(n => avant.includes(n));
    if (ici.join() !== la.join()) ecarts.push('rôles nommés différents : ' + s);
  }
  const total = c.traitees.length + c.declencheurs.length;
  if (c.declencheurs.length !== 6) ecarts.push('déclencheurs écrivants : ' + c.declencheurs.length + ' au lieu de 6');
  if (total !== 44) ecarts.push('lignes ecrit_m1 : ' + total + ' au lieu de 44');
  return { conforme: ecarts.length === 0, ecarts, classement: c };
}

module.exports = { lireCsv, lireAcl, lireQ2, classer, genererEos, comparerFanzone, FICHIERS, ENTETE };

if (require.main === module) {
  const [mode, q2, a, b] = process.argv.slice(2);
  const lire = f => fs.readFileSync(f, 'utf8');
  const noms = l => l.length ? l.map(r => '  ' + r.fonction).join('\n') : '  (aucune)';
  try {
    if (mode === 'eos' && q2 && a) {
      const r = genererEos(lire(q2));
      console.log('traitées : ' + r.classement.traitees.length + '\n' + noms(r.classement.traitees));
      console.log('déclencheurs écartés : ' + r.classement.declencheurs.length + '\n' + noms(r.classement.declencheurs));
      console.log('à examiner à la main (ecrit_probable seul) : ' + r.classement.a_examiner.length + '\n' + noms(r.classement.a_examiner));
      if (!r.fichiers) console.log('02d SANS OBJET : aucune fonction écrivante non déclencheur ; aucun fichier écrit.');
      else {
        if (FICHIERS.some(f => fs.existsSync(path.join(a, f)))) arret('fichier 02d déjà présent dans la sortie ; choisir un dossier neuf');
        fs.mkdirSync(a, { recursive: true });
        for (const [nom, texte] of Object.entries(r.fichiers)) {
          fs.writeFileSync(path.join(a, nom), texte, { flag: 'wx' });
          console.log('écrit ' + path.join(a, nom) + '\n  sha256 ' + crypto.createHash('sha256').update(texte).digest('hex'));
        }
      }
    } else if (mode === 'fanzone' && q2 && a && b) {
      const r = comparerFanzone(lire(q2), lire(a), lire(b));
      for (const e of r.ecarts) console.log('ÉCART ' + e);
      console.log('à examiner à la main (ecrit_probable seul) : ' + r.classement.a_examiner.length + '\n' + noms(r.classement.a_examiner));
      console.log(r.conforme ? 'FanZone conforme au relevé M1 et à 01c.' : r.ecarts.length + ' écart(s) : pas de 01c avant régénération.');
      process.exitCode = r.conforme ? 0 : 1;
    } else { console.log('usage : eos "<Q2.csv>" "<sortie>"  |  fanzone "<Q2.csv>" "<01c.sql>" "<RELEVE.csv>"'); process.exitCode = 2; }
  } catch (e) { console.log(e.message); process.exitCode = 1; }
}
