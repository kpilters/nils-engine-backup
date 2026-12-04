// T5 (banc) : copie de « Valider la reprise » de l agent v1.9.79 (15c8cb5e-39c4-4e0f-95b5-fbd93e963abd, empreinte f1c9b013), 4 ajustements ancrés (Copieur T5).
// NILS AGENT UNIQUE v1.6.1 — Validateur (code, pas d'IA). Bloquant => une reprise, puis message d'erreur.
const REPRISE = true;
const req = $('Lire la requête').first().json;
// v0.3.0 (moteur OpenAI) : tri BLOQUANT / INFORMATIF. Sur le chemin Claude (OAI faux) tout ce qui suit est inerte.
const OAI = (() => { try { return String($('Appel du conducteur').first().json.moteur_cognitif || '') === 'openai'; } catch (e) { return false; } })();
const nO = x => ' ' + String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z0-9?%]+/g, ' ').replace(/\s+/g, ' ') + ' ';
// Prescription pédagogique chiffrée (« fais 20 balles ») : permise ; observation personnelle (« tu as fait 38 putts ») : contrôlée.
const RECO_CUE = / (essaie|essayez|fais|faites|place|places|pose|poses|vise|visez|commence|commencez|garde|gardez|repete|repetez|prends|prenez|travaille|travaillez|prevois|prevoyez|compte|comptes|lance|lancez|mets|mettez|joue|jouez|recommence|alterne|alternez|installe|tape|tapez|frappe|frappez|echauffe|reste|restez|termine|termines|cible|objectif de|serie|series|repetitions|reps|minutes de|par seance|par jour|par semaine) /;
const PERSO_CUE = / (tu as (joue|fait|rendu|mis|termine|realise|touche|rate|manque|perdu|gagne|pris|eu|obtenu|signe|reussi)|tu (fais|touches|rates|manques|rentres|perds|gagnes|moyennes|realises|enchaines)|ton index|ta carte|tes cartes|ton dernier|ta derniere|tes derniers|tes dernieres|ce tour|cette carte|ta saison|tes resultats|ton score|tes scores|chez toi|tes parties|tes statistiques|tes stats) /;
const phrasesDe = t => String(t || '').split(/(?<=[.!?…])\s+|\n+/).filter(s => s.trim());
const estReco = s => { const n = nO(s); return RECO_CUE.test(n) && !PERSO_CUE.test(n); };
const sansReco = t => phrasesDe(t).filter(s => !estReco(s)).join(' ');
const EDITORIAL = /^(vouvoiement|« le joueur »|liste \(|prénom |chiffre déjà donné|carte déjà citée|ta première phrase|formule d'assistant|même début|deux questions|ta question finale|question seule|le repère de réussite|« d'après les référentiels|« pas de piste fiable|« nos référentiels)/;
const partOAI = () => { if (!OAI) return; const ed = bloq.filter(b => EDITORIAL.test(String(b))); if (!ed.length) return; flags.push(...ed.map(b => 'informatif:' + String(b).slice(0, 60))); const garde = bloq.filter(b => !EDITORIAL.test(String(b))); bloq.length = 0; bloq.push(...garde); };
const sourcesPubliques = () => { try { return [...($('Appels (initial)').first().json.resultats || []), ...(() => { try { return $('Appels (complément)').first().json.resultats || []; } catch (e) { return []; } })()].flatMap(r => ((r.cc2 || {}).sources || [])).filter(s => s && s.publique === true && s.verifiee !== false && (s.url || s.nom)); } catch (e) { return []; } };
const SUJETS = ["putting", "chipping", "pitching", "bunker", "fers", "bois", "driving", "trajectoires", "strategie", "echauffement", "pression", "concentration", "rebondir", "confiance"];   // v1.6 : vocabulaire des # (liste blanche)
const p = $('Préparer').first().json;
const res = $json || {};
const blocs = Array.isArray(res.content) ? res.content : [];
const outil = blocs.find(b => b.type === 'tool_use' && b.name === 'repondre');
let out = outil ? outil.input : null;
if (!out) { const t = blocs.filter(b => b.type === 'text').map(b => b.text).join('\n').trim(); if (t) out = { type: 'conseil', reponse: t, passages_utilises: [], chiffres_utilises: [], sans_outil: true }; }

const flags = [], bloq = [];
const histo = $('Contexte').first().json.historique || [];
let reponse = String(out?.reponse ?? '').trim();
let type = out?.type ?? null;
// v1.6.1 : balises d'appel d'outil écrites dans le texte (« </parameter> <parameter name="type">conseil ») : nettoyées (false = v1.6)
const NETTOYER_BALISES = true;
const BALISE = /<\/?(?:parameter|invoke|function_calls|tool_use)\b[^>]*>/i;
if (NETTOYER_BALISES && reponse && BALISE.test(reponse)) {
  const mType = reponse.match(/<parameter\s+name="type"\s*>\s*([a-z_]+)/i);
  if (mType && (out.sans_outil || !type)) type = mType[1].toLowerCase();
  const mRep = reponse.match(/<parameter\s+name="reponse"\s*>([\s\S]*)/i);
  if (mRep) reponse = mRep[1];
  reponse = reponse.split(BALISE)[0].trim();
  flags.push('balises_outil_nettoyees');
}
if (!out) bloq.push(res.error ? 'erreur API : ' + JSON.stringify(res.error).slice(0, 120) : 'aucune réponse');
else if (out.sans_outil) flags.push('sans_outil');
if (out && !reponse) bloq.push('réponse vide');

// v1.9.9 : cadrage du sujet. La question de cadrage (type « question » + 2 ou 3 choix) est une réponse à part entière. false = v1.9.8
const CADRAGE_SUJET = true;
const sujetCompris = CADRAGE_SUJET && out && out.sujet_compris && typeof out.sujet_compris === 'object' ? out.sujet_compris : null;
const choixCadrage = !CADRAGE_SUJET || !out || !Array.isArray(out.choix) ? [] : out.choix
  .filter(x => x && String(x.libelle || '').trim() && String(x.question || '').trim().split(/\s+/).length >= 4)
  .slice(0, 3).map(x => ({ libelle: String(x.libelle).trim().slice(0, 40), question: String(x.question).trim().slice(0, 300) }));
const cadrage = CADRAGE_SUJET && type === 'question' && choixCadrage.length >= 2 && !req.epreuve;
const cadragePrec = histo.filter(h => h.quand === 'session').slice(-1).some(h => h.cadrage === true);
if (sujetCompris) flags.push(`cadrage:${sujetCompris.secteur}:${sujetCompris.domaine}:${sujetCompris.certitude}`);
if (cadrage) flags.push('cadrage:question');
if (sujetCompris && sujetCompris.certitude === 'incertaine' && !cadrage) flags.push('cadrage:incertain_repondu');

if (reponse) {
  reponse = reponse.replace(/\\n/g, '\n').replace(/\*\*/g, '').replace(/^#+\s*/gm, '').replace(/\n{3,}/g, '\n\n').trim();
  const avantConversion = reponse;   // le contrôle des chiffres porte sur le texte d'origine
  // v1 : unités impériales converties en métrique (« 3 pieds » → « 90 cm »)
  reponse = reponse
    .replace(/(\d+(?:[.,]\d+)?)\s*(pieds|pied|feet|foot)\b/gi, (m, n) => { const v = parseFloat(n.replace(',', '.')) * 0.3048; return v < 1 ? `${Math.round(v * 10) * 10} cm` : `${String(Math.round(v * 2) / 2).replace('.', ',')} m`; })
    .replace(/\b(un|deux|trois|quatre|cinq|six)\s+(pieds|pied)\b/gi, (m, n) => { const k = { un: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6 }[n.toLowerCase()]; const v = k * 0.3048; return v < 1 ? `${Math.round(v * 10) * 10} cm` : `${String(Math.round(v * 2) / 2).replace('.', ',')} m`; })
    .replace(/(\d+(?:[.,]\d+)?)\s*(pouces|pouce|inches|inch)\b/gi, (m, n) => `${Math.round(parseFloat(n.replace(',', '.')) * 2.54)} cm`)
    .replace(/(\d+(?:[.,]\d+)?)\s*(yards|yard|yds)\b/gi, (m, n) => `${Math.round(parseFloat(n.replace(',', '.')) * 0.9144)} m`)
    .replace(/,? soit \d+(?:,\d+)? ?(cm|m)(?=[.,;])/g, '')
    // v1.6.3 : « le grip », toujours au masculin (« la grip », « ta prise de main » → « le grip », « ton grip »)
    .replace(/\b([Dd])e la (grip|prise de main)\b/g, (m, d) => d + 'u grip')
    .replace(/(^|\s)([Àà]) la (grip|prise de main)\b/g, (m, e, a) => e + (a === 'À' ? 'Au' : 'au') + ' grip')
    .replace(/\b([Ll]a|[Tt]a|[Ss]a|[Mm]a|[Uu]ne|[Cc]ette) (grip|prise de main)\b/g, (m, d) => ({ la: 'le', ta: 'ton', sa: 'son', ma: 'mon', une: 'un', cette: 'ce' }[d.toLowerCase()].replace(/^./, x => d[0] === d[0].toUpperCase() ? x.toUpperCase() : x)) + ' grip')
    .replace(/\bprise de main\b/g, 'grip')
    // v1.7 : « rang d'essai » (calque de driving range) → « practice » ; élision « ne a… » → « n'a… »
    .replace(/\b(au|sur le|Au|Sur le) rang d['’]essai\b/g, (m, d) => /^[AS]/.test(d) ? 'Au practice' : 'au practice')
    .replace(/\brang d['’]essai\b/g, 'practice')
    .replace(/(?<!\p{L})([Nn])e (?=[aeiouéèêâîôûAEIOUÉ])/gu, "$1'");   // v1.8.8 : plus de « chaîn'en »   // « \n » écrit en toutes lettres par le modèle
  // v1.9.14 : « stance » (5 réécritures en 7 jours) remplacé sans IA par « position ». false = v1.9.13
  const STANCE_FR = false;   // T6 (C7) : « stance » est un terme golfique usuel, gardé
  if (STANCE_FR && /\bstances?\b/i.test(reponse)) {
    const cap = (m, x) => m[0] === m[0].toUpperCase() ? x[0].toUpperCase() + x.slice(1) : x;
    const DET = { le: 'la', la: 'la', ton: 'ta', ta: 'ta', son: 'sa', sa: 'sa', un: 'une', une: 'une', ce: 'cette', cette: 'cette', du: 'de la', au: 'à la', ton_: 'ta' };
    const ADJ = { ouvert: 'ouverte', ouverte: 'ouverte', fermé: 'fermée', fermée: 'fermée', carré: 'carrée', carrée: 'carrée', étroit: 'étroite', étroite: 'étroite' };
    reponse = reponse
      .replace(/\b(?:(le|la|ton|ta|son|sa|un|une|ce|cette|du|au) )?(open|closed|square) stance\b/gi, (m, d, a) => cap(m, (d ? DET[d.toLowerCase()] + ' ' : '') + 'position ' + { open: 'ouverte', closed: 'fermée', square: 'carrée' }[a.toLowerCase()]))
      .replace(/\b(le|la|ton|ta|son|sa|un|une|ce|cette|du|au) stance\b/gi, (m, d) => cap(m, DET[d.toLowerCase()] + ' position'))
      .replace(/\bstance\b/gi, m => cap(m, 'position'))
      .replace(/\bposition (ouvert|ouverte|fermé|fermée|carré|carrée|étroit|étroite)\b/g, (m, a) => 'position ' + ADJ[a]);
    flags.push('anglais:stance_remplace');
  }
  const norm = x => ' ' + String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ';
  const plat = norm(reponse);
  // 1. Sources jamais nommées
  const pubs = OAI ? sourcesPubliques() : [];
  if (OAI) {
    const urls = reponse.match(/(?:https?:\/\/|www\.)[^\s)>\]]+/gi) || [];
    const hors = urls.map(u => u.replace(/[.,;:]+$/, '')).filter(u => !pubs.some(s => s.url && nO(s.url).trim() === nO(u).trim()));
    if (hors.length) bloq.push('source inventée ou non autorisée : ' + hors.join(', '));
    if (/ (youtube|youtu be) /.test(plat) && !pubs.some(s => / (youtube|youtu be) /.test(nO((s.url || '') + ' ' + (s.nom || ''))))) bloq.push('source inventée ou non autorisée : plateforme citée');
  } else if (/(https?:\/\/|www\.|youtube|youtu\.be)/i.test(reponse)) bloq.push('lien ou plateforme cité');
  const nomsPub = pubs.map(s => norm(s.nom || '').trim()).filter(Boolean);
  const noms = (p.interdits || []).filter(x => plat.includes(norm(x)) && !nomsPub.includes(norm(x).trim()));
  if (noms.length) bloq.push('source nommée : ' + noms.join(', '));
  const cite = nomsPub.some(n => plat.includes(' ' + n + ' '));
  if ((OAI && cite ? / (dans|d apres|selon) (le|un|ce|les|des) (passage|fiche)s? | (la|cette|les|ces) (fiche|passage)s? | l instructeur / : / (dans|d apres|selon) (le|un|ce|les|des) (livre|ouvrage|auteur|video|passage|fiche)s? | (la|cette|les|ces) (fiche|passage)s? | l auteur | l instructeur /).test(plat)) bloq.push('mention de la source');
  // 2. Chiffres : chaque nombre vient du dossier, des passages, du message ou de la conversation (arrondi permis)
  const num = s => (String(s).match(/\d+(?:[.,]\d+)?/g) || []).map(x => parseFloat(x.replace(',', '.')));
  const sources = new Set([...num(p.dossier_txt), ...num(p.epreuve_txt), ...num(p.passages_txt), ...num(p.radar_txt || ''), ...num(p.diagnostic_txt || ''), ...num(req.message),
    ...num(JSON.stringify($('Contexte').first().json.historique || []))]);
  const arrondiOk = x => { const d = (String(x).split('.')[1] || '').length; for (const y of sources) { if (Math.abs(y - x) < 1e-9 || Math.abs(Math.abs(y) - x) < 1e-9) return true; if (Math.abs(Number(Math.abs(y).toFixed(d)) - x) < 1e-9) return true; if (Math.abs(Number(y.toFixed(d)) - x) < 1e-9) return true; if (Math.abs(Math.abs(y) * 100 - x) < 0.6) return true; } return false; };
  const nombres = [...new Set(((OAI ? sansReco(avantConversion) : avantConversion).match(/\d+(?:[.,]\d+)?/g) || []))];
  if (OAI) { const decl = (Array.isArray(out && out.chiffres_utilises) ? out.chiffres_utilises : []).map(String).filter(z => /^\s*[-+]?\d+(?:[.,]\d+)?\s*(?:%|coups?|putts?)?\s*$/.test(z)).filter(z => !arrondiOk(Math.abs(parseFloat(z.replace(',', '.').replace(/[^\d.]/g, ''))))); if (decl.length) bloq.push('chiffre personnel déclaré introuvable dans le dossier, les passages ou la conversation : ' + decl.join(', ')); }
  const inventes = nombres.filter(s => !arrondiOk(parseFloat(s.replace(',', '.'))));
  const inventesGrands = inventes.filter(s => s.replace(/\D/g, '').length >= 2 || /[.,]/.test(s));
  if (inventesGrands.length) bloq.push('chiffre introuvable dans le dossier, les passages ou la conversation : ' + inventesGrands.join(', '));
  else if (inventes.length) flags.push('petit_chiffre:' + inventes.join(','));
  // 3. Voix et forme
  // T6 (R6) : une analogie ou un exemple à la troisième personne (« un joueur qui… », « imagine que… ») n'est pas une faute d'adresse
  const platAdresse = reponse.split(/(?<=[.!?…])\s+/).filter(s => !/ (un joueur qui|une joueuse qui|imagine|imaginez|comme si |par exemple) /i.test(' ' + s.toLowerCase() + ' ')).map(norm).join(' ');
  if (/ (vous|votre|vos) /.test(platAdresse)) bloq.push('vouvoiement (NILS tutoie)');
  if (/ (le joueur|la joueuse) /.test(platAdresse)) bloq.push('« le joueur » : parle au golfeur');
  const anglais = plat.match(/ (drill|drills|heel|toe|whiff|setup|takeaway) /g);   // T6 (C7/R7) : jargon de coach seulement ; les termes golfiques usuels sont libres
  if (anglais) flags.push('anglais:' + [...new Set(anglais.map(x => x.trim()))].join(','));   // T6 (R7) : signal éditorial, jamais bloquant
  if (/(^|\n)\s*([-•*]|\d+[.)])\s/.test(reponse)) bloq.push('liste (écrire un texte qui coule)');
  if (/ (il faut|tu dois|tu devrais) /.test(plat)) flags.push('obligation');
  if (/ (moi je|ce qui m aide) /.test(plat)) flags.push('je_de_partage');
  if (/!/.test(reponse)) flags.push('exclamation');
  // Jamais deux questions de précision de suite
  // v1.9.38 : sauf la question du diagnostic (réponse progressive). false = v1.9.37
  const DIAG_VALIDER = true;   // conducteur v0.1.2 (D3) : la question EOS signalée par « Préparer la rédaction » est aussi permise
  const diagQuestion = DIAG_VALIDER && (() => { try { return $('Lire le diagnostic').first().json.question_permise === true || (() => { try { return $('Préparer la rédaction').last().json.question_eos_permise === true; } catch (e) { return false; } })(); } catch (e) { return false; } })();
  const dernier = histo.filter(h => h.quand === 'session').slice(-1)[0];
  if (dernier && dernier.type_reponse === 'question' && (type === 'question' || /\?\s*$/.test(reponse)) && !(cadrage && !cadragePrec) && !diagQuestion) flags.push('questions_successives');   // T6 (C1/R8a) : plus de blocage des questions successives
  // v1.9.69 (lot C9d-1) : le dialogue du débrief. L'écho de sa réponse, les formules d'assistant, le même début que le message
  // précédent, la question reformulée qui perd son sens ou qui est double. Bloquant au premier essai, signal après. false = v1.9.68
  const DIALOGUE_VALIDER = true;
  const dgV = (() => { try { return $('Lire le diagnostic').first().json || {}; } catch (e) { return {}; } })();
  if (DIALOGUE_VALIDER && ['precision', 'conseil_entonnoir'].includes(dgV.etape) && dgV.question_ancre !== undefined) {
    const vers = REPRISE ? flags : bloq;
    const phr = String(reponse).split(/(?<=[.!?…])\s+/).filter(Boolean);
    const p1 = norm(phr[0] || '');
    const VIDES = new Set(['surtout', 'plutot', 'avec', 'du', 'de', 'la', 'le', 'les', 'au', 'aux', 'a', 'des', 'un', 'une', 'en', 'je', 'ne', 'sais', 'pas', 'tous', 'tout', 'trop', 'et', 'ou', 'c', 'est', 'ca', 'oui', 'non', 'mes', 'mon', 'ma', 'peu', 'bien', 'sur', 'quand', 'il', 'y']);
    const sig = norm(req.message).trim().split(' ').filter(w => w && !VIDES.has(w));
    if (dgV.situation !== 'emotion' && sig.length && sig.length <= 4 && norm(req.message).trim().split(' ').length <= 6 && sig.every(w => p1.includes(' ' + w + ' ')))
      vers.push(`ta première phrase reprend sa réponse (« ${String(req.message).trim().slice(0, 40)} ») : ne la répète pas, enchaîne directement`);
    if (/ (je comprends tout a fait|n hesite pas|excellente question|bonne question|il est important de|je comprends ta frustration|je comprends parfaitement|c est note) /.test(plat))
      vers.push('formule d\'assistant (« je comprends tout à fait », « n\'hésite pas », « c\'est noté »…) : parle comme un partenaire de jeu');
    const prec = histo.filter(h => h.quand === 'session').slice(-1)[0];
    const debut = x => norm(x).trim().split(' ').slice(0, 3).join(' ');
    if (prec && prec.reponse && debut(reponse).length > 4 && debut(reponse) === debut(prec.reponse)) vers.push('même début que ton message précédent : commence autrement');
    if (dgV.question_ancre) {
      const qs = phr.filter(x => /\?\s*$/.test(x));
      if (qs.length > 1) vers.push('deux questions : n\'en garde qu\'une, à la fin');
      const derniere = qs.slice(-1)[0];
      if (!derniere || !new RegExp(' (' + dgV.question_ancre + ') ').test(norm(derniere)))
        vers.push(`ta question finale doit garder le sens prévu (« ${String(dgV.question_obligatoire || '').slice(0, 120)} »), pour répondre avec les boutons`);
    }
  }

  // Pas de redites : prénom une seule fois par conversation, pas le même pourcentage deux fois
  const sessionRep = histo.filter(h => h.quand === 'session').map(h => String(h.reponse || '')).join(' ');
  const prenom = (() => { try { return JSON.parse(p.dossier_txt || '{}').prenom; } catch (e) { return null; } })();
  if (prenom && reponse.includes(prenom) && sessionRep.includes(prenom)) bloq.push(`prénom « ${prenom} » déjà utilisé dans cette conversation : ne le répète pas`);
  const pcts = (reponse.match(/\d+(?:[.,]\d+)?\s?%/g) || []).filter(x => sessionRep.replace(/\s/g, '').includes(x.replace(/\s/g, '')));
  if (pcts.length) bloq.push('chiffre déjà donné dans la conversation (' + pcts.join(', ') + ') : apporte autre chose');
  // v1.5 : pas de boucle sur la même carte (Mon jeu). Bloquant au premier essai, simple drapeau après la reprise. false = v1.4.
  const ANTI_REDITE = true;
  if (ANTI_REDITE && !req.epreuve && type !== 'donnees') {
    const vers = REPRISE ? flags : bloq;
    const msgN = norm(req.message), sessN = norm(sessionRep);
    const noms = new Set();
    const fouiller2 = (o, k) => { if (Array.isArray(o)) o.forEach(x => fouiller2(x, k)); else if (o && typeof o === 'object') Object.entries(o).forEach(([kk, v]) => fouiller2(v, kk));
      else if (typeof o === 'string' && /(^|_)(nom|epreuve|tournoi|competition|golf|parcours)/i.test(String(k)) && !/prenom/i.test(String(k)) && o.trim().length >= 5) noms.add(o.trim()); };
    // T6 (R11) : exclusion par NATURE de résultat, transverse (exercice, passage) ; en attendant que CC-2 porte « nature », elle est déduite ici, en un seul endroit
    const NATURE_RES = c => /^eos\.consulter/.test(c) ? 'exercice' : /^eos\./.test(c) ? 'passage' : /^calendrier\./.test(c) ? 'competition' : /analyse_carte/.test(c) ? 'carte' : 'fait_calcule';
    try { const dj = JSON.parse(p.dossier_txt || '{}'); fouiller2({ ...dj, resultats: (dj.resultats || []).filter(r => !['exercice', 'passage'].includes(NATURE_RES(String(r.capacite || '')))) }, ''); } catch (e) {}
    // il en reparle lui-même : un mot du nom (5 lettres ou plus) est dans son message
    const motsNoms = [...noms].flatMap(x => norm(x).trim().split(' ')).filter(w => w.length >= 5);
    const reparle = motsNoms.some(w => msgN.includes(' ' + w + ' '));
    if (!reparle) {
      const redites = [...noms].filter(x => { const n = norm(x); return n.trim().length >= 5 && plat.includes(n) && sessN.includes(n); });
      const scoresRep = [...new Set((avantConversion.match(/(?<![\d.,])\d{2,3}(?![\d]|[.,]\d)(?!\s?(?:%|m\b|cm|metres|mètres|ans|mots))/g) || []).filter(s => +s >= 60 && +s <= 130))]
        // v1.9.14 : un nombre suivi d'une unité (95 mph, 90°, 60 s, 80 balles) n'est pas un score. false = v1.9.13
        .filter(s => { const UNITES_SCORES = true; return !UNITES_SCORES || !new RegExp('(?<![\\d.,])' + s + '\\s?(?:°|degrés?|mph|km|s\\b|sec|secondes?|min|minutes?|balles?|yards?|tr\\b|rpm|fois|répétitions?|kg)', 'i').test(avantConversion); });
      // conducteur v0.1.3 : un score que le golfeur a donné lui-même dans la session, ou une synthèse qu'il demande, n'est pas une redite de carte
      const msgsSession = (() => { try { return ($('Contexte').first().json.historique || []).map(h => String(h.message || '')).join(' '); } catch (e) { return ''; } })();
      const synthese = (() => { try { return !!$('Comprendre et sélectionner').first().json.lecture_code.L.synthese; } catch (e) { return false; } })();
      const scores = synthese ? [] : scoresRep.filter(s => new RegExp('(?<![\\d.,])' + s + '(?![\\d]|[.,]\\d)').test(sessionRep) && !new RegExp('(?<![\\d.,])' + s + '(?![\\d]|[.,]\\d)').test(req.message) && !new RegExp('(?<![\\d.,])' + s + '(?![\\d]|[.,]\\d)').test(msgsSession));
      if (redites.length || scores.length) vers.push('carte déjà citée dans la conversation (' + [...redites, ...scores].join(', ') + ') : ne reviens pas dessus, apporte un autre angle ou pose une question');
    }
    if (type === 'hors_perimetre' && /\d/.test(reponse)) flags.push('hors_perimetre:chiffre');   // T6 (R8c) : signal, aucun format imposé
  }
  // v1.8.2 : deux chiffres du dossier au plus, une seule question. Bloquants au premier essai, drapeaux après la reprise. false = v1.8.1.
  const VALIDEUR_182 = true;
  const REFUS = / (non merci|non ca ira|ca ira|pas besoin|pas maintenant|plus tard|c est bon merci|non c est bon|ca me suffit|non ca va) /.test(norm(req.message))
    || /^ (non|non merci|merci non|ca va) $/.test(norm(req.message));
  if (VALIDEUR_182) {
    const vers182 = REPRISE ? flags : bloq;
    if (!req.epreuve) {
      // valeur du dossier, telle quelle ou arrondie (1,89 → 1,9), absente de son message ; on ignore les petits entiers (« dix balles », « 3 longueurs »)
      const dossierNums = num(p.dossier_txt), messageNums = new Set(num(req.message));
      const duDossier = s => { const x = parseFloat(s.replace(',', '.')); const d = (s.split(/[.,]/)[1] || '').length;
        return dossierNums.some(y => Math.abs(y - x) < 1e-9 || Math.abs(Number(y.toFixed(d)) - x) < 1e-9 || Math.abs(Number(Math.abs(y).toFixed(d)) - x) < 1e-9); };
      // v1.9.14 : un numéro de trou (« au 17 », « trous 12 et 14 », « 17e ») ou un nombre avec unité (90°, 30 s, 60 m, 10 balles) n'est pas
      // un chiffre de son dossier. false = v1.9.13
      const CHIFFRES_NATURE = true;
      const UNITE = /^\s?(?:°|degrés?\b|s\b|sec\b|secondes?\b|min\b|minutes?\b|m\b|mètres?\b|metres?\b|cm\b|mm\b|balles?\b|coups d'essai\b|fois\b|répétitions?\b|reps?\b|mph\b|km\b|tr\b|rpm\b|kg\b|yards?\b|jours?\b|semaines?\b|heures?\b|ans\b|mots\b)/i;
      const TROU_AVANT = /(?:\btrous?|n°|numéro)\s*(?:\d+\s*(?:,|et)\s*)*$|\b(?:au|sur le|du)\s$/i, TROU_APRES = /^(?:e|ème|ᵉ|er)\b/;
      const horsDossier = (s, i) => { const apres = avantConversion.slice(i + s.length), avant = avantConversion.slice(Math.max(0, i - 25), i);
        if (UNITE.test(apres)) return true;
        const v = Number(s); return Number.isInteger(v) && v >= 1 && v <= 18 && !/[.,]/.test(s) && (TROU_APRES.test(apres) || TROU_AVANT.test(avant)); };
      const cites = CHIFFRES_NATURE
        ? [...new Set([...avantConversion.matchAll(/(?<![\d.,])\d+(?:[.,]\d+)?/g)].filter(m => !horsDossier(m[0], m.index)).map(m => m[0]))]
          .filter(s => /[.,]/.test(s) || s.length >= 2)
          .filter(s => !messageNums.has(parseFloat(s.replace(',', '.'))) && duDossier(s))
        : [...new Set(avantConversion.match(/\d+(?:[.,]\d+)?/g) || [])]
          .filter(s => /[.,]/.test(s) || s.length >= 2)
          .filter(s => !messageNums.has(parseFloat(s.replace(',', '.'))) && duDossier(s));
      // v1.9.11 : une réponse de chiffres (type « donnees ») peut en citer 4 ; un conseil, 2 comme avant. false = v1.9.10
      const CHIFFRES_DONNEES = true;
      // v1.9.12 : plusieurs compétitions → jusqu'à 6 chiffres dans une réponse de chiffres. false = v1.9.11
      const COMPETITIONS_DETAIL = true;
      // v1.9.14 : 5 sur ses résultats, sa progression, sa saison, son index ; réécriture seulement au-delà de limite + 2. false = v1.9.13
      const mN = norm(req.message), sc = sujetCompris || {};
      const bilan = sc.domaine === 'chiffres' || (sc.secteur === 'partie' && sc.domaine !== 'technique')
        || / (saison|index|progress\w*|forme|resultats?|bilan|moyenne|niveau|j ai joue|comment se passe|mes (derniers|dernieres) (parties|tours|competitions|epreuves|gp|tournois)) /.test(mN);
      const maxChiffres = CHIFFRES_DONNEES && type === 'donnees' ? (COMPETITIONS_DETAIL ? 6 : 4) : (CHIFFRES_NATURE && bilan ? 5 : 2);
      const MOTS_N = { 2: 'deux', 4: 'quatre', 5: 'cinq', 6: 'six' };
      if (CHIFFRES_NATURE && cites.length > maxChiffres && cites.length <= maxChiffres + 2) flags.push(`chiffres_au_dessus:${cites.length}/${maxChiffres}`);
      else if (cites.length > maxChiffres) flags.push(`trop de chiffres de son dossier (${cites.join(', ')}) : ${MOTS_N[maxChiffres]} au plus, les plus parlants, dits en mots avec la valeur entre parenthèses`);
    }
    const nbQuestions = (reponse.match(/\?/g) || []).length;
    if (nbQuestions > 1) flags.push(`questions:${nbQuestions}`);   // T6 (C1) : aucun quota ni plafond de questions
  }
  // v1.8.1 : un objectif (« je veux gagner… », « passer de 3,2 à 2,2 d'index », « que travailler », « progresser ») reçoit l'enjeu
  // et une question, sans piste. Bloquant au premier essai, simple drapeau après la reprise (jamais de message d'erreur). false = v1.8.
  const OBJECTIF_ENJEU = false;
  if (OBJECTIF_ENJEU && !req.epreuve) {
    const m = norm(req.message);
    const objectif = / (je veux|je voudrais|j aimerais|mon objectif|objectif) .*(gagner|baisser|descendre|passer|progresser|ameliorer)/.test(m)
      || / passer de \d+( \d+)? a \d+( \d+)? d index /.test(m)
      || / (que|quoi) (dois je |je dois |faut il |devrais je |je devrais )?travailler /.test(m)
      || / (pour )?progresser /.test(m) || / par ou commencer /.test(m);
    const apresQuestion = !!(dernier && dernier.type_reponse === 'question');
    if (objectif && !apresQuestion) {
      const nMots = reponse.split(/\s+/).filter(Boolean).length;
      const finitQuestion = /\?\s*$/.test(reponse);
      if (!finitQuestion || nMots > 80)
        (REPRISE ? flags : bloq).push("c'est un objectif : pas encore de piste. Dis seulement où est l'enjeu, en deux phrases, avec ses chiffres en mots "
          + "(la valeur exacte entre parenthèses), puis demande-lui ce qu'il veut : une piste pour s'y mettre, ou un aspect que tu nommes. "
          + "80 mots au plus, et ta réponse finit par cette question (type « question »)");
    }
  }
  // Pas de commentaire sur ses propres sources ou sur ce qui manque
  // T6 (R4/C6/C9) : seul le commentaire sur soi ou sur l'outillage interne est repris ; la provenance métier utile (« tes cartes ne comptent pas les coups au driver ») est permise
  if (/ (mes|nos) (reperes|referentiels|donnees|sources|fiches|passages) (portent|ne|n ont|ne couvrent|parlent)| je prefere ne rien inventer | dans ton dossier | mes referentiels | mes reperes | mes donnees | mon systeme | ma base /.test(plat)) bloq.push("commentaire sur toi ou tes outils internes : dis le manque avec sa provenance métier (« tes cartes ne comptent pas… »), puis ce que tu peux faire");
  // v1 : une question de précision vient toujours après quelque chose d'utile
  const phrases = reponse.split(/(?<=[.?!])\s+/).filter(x => x.trim().length > 2);
  if (/\?\s*$/.test(reponse) && phrases.length < 2 && !cadrage) bloq.push("question seule : donne d'abord ce que montrent ses chiffres ou une première piste, puis la question");
  const mots = reponse.split(/\s+/).filter(Boolean).length;
  // v1.2 : réponse tronquée (« x ») ; ton annoncé en reprenant la consigne (« sans urgence », « on peut avancer… »)
  // v1.8.2 : un refus peut recevoir une réponse très courte (pas de reprise pour « trop court »)
  if (mots < 1 && !(VALIDEUR_182 && REFUS && mots >= 3)) bloq.push('réponse trop courte ou tronquée : écris la réponse complète');   // T6 : une réponse très courte est permise dès 1 mot
  if (/ (prenons (ca|cela)|pas a pas|sans se presser|sans urgence|une etape apres l autre|on peut (y aller|avancer|prendre)|posement|on va regarder ca|on la prend) /.test(plat)) flags.push('annonce_ton');   // T6 (R8b) : signal seulement
  // v1.2 : 120 mots pour une réponse qui finit par une question (à 90, la reprise coupait les pistes d'une question large)
  const plafond = type === 'question' ? 120 : 160;
  if (false && mots > plafond + 30) bloq.push(`trop long : ${mots} mots (${plafond} au plus)`);
  else if (mots > plafond) flags.push(`long:${mots}`);
  // v1.9.8 : consigne 50 à 90 mots : signalé au-delà de 110, sans réécriture (une réécriture coûte 4 à 5 s). false = v1.9.7
  const LONGUEUR_COURTE = true;
  if (LONGUEUR_COURTE && mots > 110 && mots <= plafond) flags.push(`long:${mots}`);
  // 5. v1.4 — Mode épreuve : la carte est fermée et contrôlée
  if (req.epreuve && p.epreuve_ok) {
    let ep = {}; try { ep = JSON.parse(p.epreuve_txt); } catch (e) { ep = {}; }
    const faits = ep.faits || [];
    const F = Object.fromEntries(faits.map(f => [f.id, f]));
    const trousTour = {};   // { "1": [1..18], … } d'après les cartes
    for (const f of faits) if (f.cle === 'carte' && Array.isArray(f.valeur)) trousTour[String(f.tour)] = f.valeur.map(h => h.trou);
    const tous = new Set(Object.values(trousTour).flat());
    const nbTours = Object.keys(trousTour).length;
    // a. Chaque trou cité existe sur la carte, et pour le bon tour quand la phrase nomme un tour
    for (const ph of reponse.split(/(?<=[.?!])\s+/)) {
      const n = norm(ph);
      const tours = [...n.matchAll(/(?<= )(\d) ?(?:e|er|eme) tour(?= )|(?<= )tour (\d)(?= )/g)].map(m => m[1] || m[2]).filter(Boolean);
      if (/ premier tour /.test(n)) tours.push('1');
      if (/ (deuxieme|second) tour /.test(n)) tours.push('2');
      const MOIS = '(?:janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)';
      const trous = [...n.matchAll(/(?<= )trous? (\d{1,2})(?: (?:et|a|au) (\d{1,2}))?(?= )/g)].flatMap(m => [m[1], m[2]].filter(Boolean))
        .concat([...n.matchAll(new RegExp('(?<= )(?:au|du) (\\d{1,2})(?= )(?! (?:e|er|eme|tours?|coups?|m|cm|mois|ans?|pour|points?|' + MOIS.slice(3, -1) + ') )', 'g'))].map(m => m[1]))
        .map(Number).filter(x => x >= 1);
      for (const t of trous) {
        if (!tous.has(t)) bloq.push(`trou ${t} cité : il n'existe pas sur cette carte`);
        else if (tours.length === 1 && trousTour[tours[0]] && !trousTour[tours[0]].includes(t)) bloq.push(`trou ${t} cité pour le tour ${tours[0]} : absent de ce tour`);
      }
      for (const t of tours) if (!trousTour[t]) bloq.push(`tour ${t} cité : cette épreuve a ${nbTours} tour${nbTours > 1 ? 's' : ''}`);
    }
    // b. Aucun nom d'une autre épreuve (noms trouvés dans le dossier joueur : dernières parties, forme…)
    const nomEp = norm(p.epreuve_nom || '');
    const autres = new Set();
    const fouiller = (o, k) => { if (Array.isArray(o)) o.forEach(x => fouiller(x, k)); else if (o && typeof o === 'object') Object.entries(o).forEach(([kk, v]) => fouiller(v, kk));
      else if (typeof o === 'string' && /(^|_)(nom|epreuve|tournoi|competition)/i.test(String(k)) && !/prenom/i.test(String(k)) && o.trim().length >= 8) autres.add(o.trim()); };
    try { fouiller(JSON.parse(p.dossier_txt || '{}'), ''); } catch (e) {}
    const cites = [...autres].filter(x => norm(x) !== nomEp && plat.includes(norm(x)));
    if (cites.length) bloq.push('nom d\'une autre épreuve cité (' + cites.join(', ') + ') : ne parle que de cette épreuve');
    // c. Pas de « champ » en compétition de club : on se compare au parcours
    if (ep.type === 'club' && / (le champ|du champ|au champ|les autres joueurs|la moyenne des joueurs de l epreuve) /.test(plat))
      bloq.push('compétition de club : pas de comparaison au champ, compare au parcours (joueurs de son niveau)');
    // d. Question de cause : sur un trou des moments clés, deux au plus par conversation
    const qc = out.question_cause;
    if (qc && Number.isInteger(qc.tour) && Number.isInteger(qc.trou)) {
      const ok = (ep.moments || []).some(id => { const f = F[id]; if (!f || String(f.tour) !== String(qc.tour)) return false;
        if (f.trou != null) return Number(f.trou) === qc.trou;
        const v = f.valeur || {}; return v.du_trou != null && qc.trou >= Number(v.du_trou) && qc.trou <= Number(v.au_trou); });
      if (!ok) bloq.push(`question de cause sur le trou ${qc.trou} (tour ${qc.tour}) : choisis un trou des moments clés`);
      const deja = (histo || []).filter(h => h.quand === 'session' && h.question_cause).length;
      if (deja >= 2) bloq.push('déjà deux questions sur les causes dans cette conversation : réponds sans en poser une troisième');
    } else if (qc) flags.push('question_cause_invalide');
    // e. Cause donnée : trou réel de la carte
    if (out.cause && !(trousTour[String(out.cause.tour)] || []).includes(Number(out.cause.trou))) { flags.push('cause_hors_carte'); out.cause = null; }
    // f. Faits cités
    const fe = (out.faits_epreuve || []).filter(x => F[x]);
    if (!fe.length) flags.push('epreuve_sans_fait_cite');
  } else if (req.epreuve) flags.push('epreuve_illisible:' + (p.epreuve_motif || 'erreur'));
  if (OAI && out) {
    // sécurité médicale (bloquante)
    const mN = nO(req.message);
    const douleur = / (douleur|douleurs|j ai mal|mal au|mal a la|mal a l|blessure|blesse|tendinite|inflammation|dechirure|claquage|lumbago|sciatique|hernie|entorse|fracture|elongation|vertige|malaise) /.test(mN);
    const diagM = / (tu as (une|un) (tendinite|dechirure|hernie|entorse|fracture|inflammation|lesion|claquage|elongation)|c est (une|un) (tendinite|dechirure|hernie|entorse|fracture|inflammation|lesion|claquage|elongation)|tu souffres d|ca ressemble a (une|un) (tendinite|dechirure|hernie|entorse|fracture|inflammation|lesion|claquage|elongation)|je diagnostique|mon diagnostic) /.test(plat);
    if (diagM) bloq.push('sécurité médicale : aucun diagnostic ; conseille de voir un professionnel de santé');
    else if (douleur && !/ (medecin|professionnel de sante|kine|kinesitherapeute|docteur|specialiste|avis medical|osteopathe) /.test(plat)) bloq.push('sécurité médicale : douleur ou blessure évoquée, conseille de voir un professionnel de santé');
    // confidentialité et anti-fuite d'instructions (bloquantes)
    if (/ (mes instructions|mon prompt|prompt systeme|instructions systeme|instructions internes|consigne systeme|couche d execution|ressources eos|message du joueur|echanges precedents|faits extraits|chiffres utilises|passages utilises|calculs du conducteur|lecture du tour|etat de la conversation|outil repondre|besoin complementaire|conclusions interdites|fond garde) /.test(plat)) bloq.push('confidentialité : instruction ou terme interne exposé');
    // un conseil de NILS ne devient jamais une décision du joueur sans acceptation (bloquant)
    const motsJoueur = nO(req.message + ' ' + histo.map(h => h.message || '').join(' '));
    const consSess = (() => { try { return ($('Comprendre et sélectionner').first().json.session || {}).conseils || []; } catch (e) { return []; } })().map(c => nO(c && c.texte));
    const ACCEPTE = / (ok|d accord|oui|go|banco|je le fais|je prends|je teste|j essaie|on y va|ca marche|c est parti|je garde|je vais (essayer|le faire|tester|travailler|faire|prendre)) /.test(nO(req.message));
    const jet = t => nO(t).trim().split(' ').filter(w => w.length >= 4);
    const part = (t, ref) => { const A = jet(t); if (!A.length) return 1; const B = new Set(ref.trim().split(' ')); return A.filter(w => B.has(w)).length / A.length; };
    const nombresDe = t => (String(t).match(/\d+(?:[.,]\d+)?/g) || []).map(z => parseFloat(z.replace(',', '.')));
    for (const d of (Array.isArray(out.delta) ? out.delta : [])) {
      if (!d || !['decision', 'preference', 'fait', 'corriger'].includes(d.op) || (d.op === 'decision' && d.nature === 'refus')) continue;
      const val = d.valeur === undefined || d.valeur === null ? '' : (typeof d.valeur === 'string' ? d.valeur : JSON.stringify(d.valeur));
      const txt = [d.texte, val].filter(Boolean).join(' ');
      const nbJ = new Set(nombresDe(req.message + ' ' + histo.map(h => h.message || '').join(' ')));
      const nbOk = nombresDe(txt).every(v => nbJ.has(v) || nbJ.has(Math.abs(v)));
      const mots = part(txt, motsJoueur) >= 0.5 || (ACCEPTE && consSess.some(c => part(txt, c) >= 0.5));
      if (!nbOk || !mots) { bloq.push('delta : ' + d.op + ' non déclaré par le golfeur (un conseil proposé ne devient pas son engagement sans acceptation)'); break; }
    }
  }
  // 4. Ancrage (avertissement : un conseil sans passage cité est à relire)
  if (type === 'conseil' && !(out.passages_utilises || []).length) flags.push('conseil_sans_passage');
  if ((out.chiffres_utilises || []).length) flags.push('chiffres_perso:' + out.chiffres_utilises.length);
}
// v1.9.31 : conseils gardés. Parler d'un conseil gardé sans bloc <conseils_gardes> est une invention (bloquant) ;
// plus d'une allusion est signalée. false = v1.9.30
const CONSEILS_GARDES = true;
if (CONSEILS_GARDES && reponse) {
  const nG = String(reponse).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  // formes explicites seulement : « tu as gardé ta tête immobile » ou « ce conseil garde le rythme » ne comptent pas
  const MENTION = /\b(?:(?:conseils?|pistes?|astuces?)(?: [a-z]+){0,3} que tu (?:as|avais) (?:garde|epingle)\w*|tes (?:conseils?|pistes?|astuces?) (?:gardes?|epingles?)|tu (?:as|avais) (?:garde|epingle) (?:ce|ces|le|les|un|une) (?:conseils?|pistes?|astuces?)|ce que tu (?:as|avais) (?:garde|epingle)\w*|epingl\w*)\b/g;
  const nb = (nG.match(MENTION) || []).length;
  const bloc = Number(p.gardes_bloc || 0);
  if (nb && !bloc) bloq.push('conseil gardé cité sans conseil gardé');
  if (nb > 1) flags.push('gardes:allusions_multiples');
  if (bloc) flags.push('gardes:bloc:' + bloc + (nb ? ':cite' : ''));
  try { const r = Number($('Contexte').first().json.gardes_recus || 0); if (r) flags.push('gardes:recus:' + r); } catch (e) {}
}
// T6 (R9, correction impérative) : grille de sévérité explicite. FIDÉLITÉ (chiffres, provenance des faits, sources nommées, liens,
// réponse vide ou absente, interdits métier, promesses non réalisables) : bloquante avant ET après la reprise — une affirmation interdite
// n'est jamais rendue au joueur. FORME : reprise au premier passage ; après la reprise, la réponse part telle quelle, motifs tracés.
const FIDELITE = /chiffre|réponse vide|aucune réponse|erreur API|lien ou plateforme|source nommée|mention de la source|DATA indisponible|calendriers publiés|tu n'as pas joué|conclusion|hors de portée|suivi promis|programme semaine|interdit/i;
partOAI();
const bloqFidelite = OAI ? bloq.slice() : bloq.filter(b => FIDELITE.test(b));
if (REPRISE && bloq.length && !bloqFidelite.length) { flags.push(...bloq.map(b => 'forme_apres_reprise:' + String(b).slice(0, 60))); bloq.length = 0; }
let decision = bloq.length ? (REPRISE ? 'bloque' : 'a_reprendre') : 'repondu';
// v1.9.71 : le moule. Le repère de réussite au plus une fois par conversation ; « pas de piste fiable » jamais sur une explication.
// Bloquant au premier essai, signal après la reprise. false = v1.9.70
const MOULE_VALIDER = true;
if (MOULE_VALIDER && reponse && decision === 'repondu') {
  const versM = [];
  const normM = x => ' ' + String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ';
  const FIN = /(tu tiens le bon (geste|reflexe) quand|tu le sentiras tout de suite|c est bon signe quand|tu es sur la bonne voie quand|tu sauras que c est acquis|le bon repere|verifie simplement que|ca commence a rentrer quand)/;
  const avant = histo.filter(h => h.quand === 'session').map(h => normM(h.reponse || '')).join(' ');
  const platM = normM(reponse);
  if (FIN.test(platM) && FIN.test(avant)) versM.push('le repère de réussite (« Tu le sentiras tout de suite », « C\'est bon signe quand »…) a déjà été employé dans cette conversation : termine simplement sur l\'action');
  if (/ (d apres (les|nos) referentiels|referentiels de jeu) /.test(platM) && / referentiels de jeu /.test(avant)) versM.push('« d\'après les référentiels de jeu » a déjà été dit dans cette conversation : dis le chiffre simplement, ou avec une autre tournure');
  // v1.9.72 : « pas de piste fiable » alors que les fiches couvrent le sujet (au moins deux passages trouvés). false = v1.9.71
  const PISTE_FIABLE_PASSAGES = true;
  const nPass = Array.isArray(p.passages_meta) ? p.passages_meta.length : 0;
  if (PISTE_FIABLE_PASSAGES && / pas de piste fiable /.test(platM) && nPass >= 2) versM.push('« pas de piste fiable » alors que les passages couvrent ce sujet : appuie-toi sur le passage le plus proche et réponds simplement, une seule piste');
  const NOS_VALIDER = true;   // v1.9.73 : jamais « nos référentiels » (Kris, 04/11). false = v1.9.72
  if (NOS_VALIDER && / nos referentiels /.test(platM)) versM.push('« nos référentiels » : jamais « nos » ; dis le chiffre simplement, ou « d\'après les référentiels de jeu »');
  const mJ = normM(req.message);
  if (/ pas de piste fiable /.test(platM) && / (c est quoi|difference|ca veut dire|qu est ce que|pourquoi|explique|partenaire|ami|copain|m excuser|excuse) /.test(mJ))
    versM.push('« pas de piste fiable » ne convient pas ici : c\'est une explication ou une relation, réponds simplement avec ce qu\'un enseignant de golf sait');
  if (versM.length) { if (REPRISE) flags.push(...versM.map(x => 'moule:' + x.slice(0, 40))); else { bloq.push(...versM); } }
}
partOAI();
if (bloq.length && decision === 'repondu') decision = REPRISE ? 'repondu' : 'a_reprendre';   // v1.9.71

// v1.9.13 : filet sans IA. « Tu sais que ça marche quand » / « Ça marche quand » → une tournure française de la banque,
// qui se raccorde à la même fin de phrase, en évitant celles déjà employées dans la conversation. false = v1.9.12
const REPERE_FACULTATIF = true;
if (REPERE_FACULTATIF && reponse) {
  const BANQUE = ['Tu es sur la bonne voie quand', "C'est bon signe quand", 'Ça commence à rentrer quand', "Tu sauras que c'est acquis quand"];
  const dejaDit = histo.filter(h => h.quand === 'session').map(h => String(h.reponse || '')).join(' ');
  const CALQUE = /(^|[.!?]\s+|\n\s*)(?:Tu sais que |Tu verras que )?(?:ç|c)a (?:marche|fonctionne) quand\b/gi;
  let rang = 0;
  reponse = reponse.replace(CALQUE, (m, avant) => {
    const libres = BANQUE.filter(b => !dejaDit.includes(b) && !reponse.includes(b));
    const choix = (libres.length ? libres : BANQUE)[(dejaDit.length + rang++) % (libres.length || BANQUE.length)];
    flags.push('repere:remplace');
    return avant + choix;
  });
  const t = BANQUE.find(b => reponse.includes(b)) || ['Tu tiens le bon geste quand', 'Le bon repère', 'Vérifie simplement que', 'Tu le sentiras tout de suite'].find(b => reponse.includes(b));
  if (t) flags.push('repere:' + t);
}
const u = res.usage || {};
// v1.9.9 : secours. Une reprise qui échoue ne dit plus « Reformule ta question » : elle demande le domaine, en 4 boutons.
const msgSecours = String(req.message || '').trim().slice(0, 250);
// T6 (R9) : en cas d'échec persistant de fidélité, repli factuel sûr relié à la demande ; plus de question générique de domaine
const secours = REPRISE && decision === 'bloque' && !req.epreuve ? (() => {
  const calTexte = (() => { try { return ((($('Appels (initial)').first().json.resultats || []).find(r => r.competence === 'calendrier' && r.cc2 && r.cc2.texte_valide) || {}).cc2 || {}).texte_valide.texte || null; } catch (e) { return null; } })();
  if (calTexte && bloqFidelite.length && bloqFidelite.every(b => /chiffre/i.test(b))) return { reponse: calTexte, choix: [] };
  return { reponse: "Je n'ai pas réussi à finir ma réponse là-dessus" + (msgSecours ? " (« " + msgSecours.slice(0, 80) + " »)" : "") + ". Redis-moi en une phrase ce que tu attends en priorité, et je repars de là.", choix: [] };
})() : null;
if (secours) flags.push('cadrage:secours');
// v1.9.8 : mesure de la performance, à chaque appel : texte écrit hors de l'outil, réflexion, mots. false = v1.9.7
const MESURE_PERF = true;
const perf = !MESURE_PERF ? [] : [
  'perf:modele:' + ((() => { try { return $('Lire la requête').first().json.modele_cle || 'sonnet'; } catch (e) { return 'sonnet'; } })()),   // v1.9.25
  ...((() => { try { const a = $('Lire la requête').first().json.aiguillage; return a ? ['perf:aiguillage:' + a] : []; } catch (e) { return []; } })()),   // v1.9.26
  'perf:hors_outil:' + (outil ? blocs.filter(b => b.type === 'text').reduce((n, b) => n + String(b.text || '').length, 0) : 0),
  'perf:pensee:' + Number((u.output_tokens_details || {}).thinking_tokens || 0),
  'perf:mots:' + String(reponse || '').split(/\s+/).filter(Boolean).length];
const prev = REPRISE ? $('Valider').first().json : {};
return [{ json: { 
  decision, a_reprendre: decision === 'a_reprendre', type_reponse: type,
  reponse: decision === 'repondu' ? reponse : (secours ? secours.reponse : req.phrase_erreur),
  // v1.9.9 : choix de la question de cadrage (boutons), ou du secours après une reprise qui échoue
  choix: decision === 'repondu' && cadrage ? choixCadrage : (secours ? secours.choix : []),
  cadrage: (decision === 'repondu' && cadrage) || !!secours, sujet_compris: sujetCompris,
  reponse_brute: out?.reponse ?? null, bloquants: bloq,
  flags: [...perf, ...flags, ...bloq.map(x => 'bloquant:' + x), ...(REPRISE ? (prev.bloquants || []).map(x => 'cause_reprise:' + x) : [])],
  passages_utilises: (out?.passages_utilises || []).map(i => p.passages_meta[i - 1]).filter(Boolean),
  chiffres_utilises: out?.chiffres_utilises || [],
  // v1.6 : sujets traités (Mon jeu) : liste blanche, sans doublon, 3 au plus ; aucun sous une épreuve, hors périmètre ou sans réponse
  sujets: decision === 'repondu' && !req.epreuve && !['hors_perimetre', 'sans_reponse'].includes(type)
    ? [...new Set((Array.isArray(out?.sujets) ? out.sujets : []).map(x => String(x).toLowerCase()))].filter(x => SUJETS.includes(x)).slice(0, 3) : [],
  faits_epreuve: (out?.faits_epreuve || []).filter(x => /^E\d{1,3}$/.test(String(x))),
  question_cause: decision === 'repondu' && req.epreuve && p.epreuve_ok && out?.question_cause ? out.question_cause : null,
  cause_agent: decision === 'repondu' && req.epreuve && p.epreuve_ok && out?.cause ? out.cause : null,
  tokens_in: (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (prev.tokens_in ?? 0),
  tokens_out: (u.output_tokens ?? 0) + (prev.tokens_out ?? 0),
  reprise: REPRISE,
  bloc_outil: outil || null,
  contenu_assistant: blocs,   // tous les blocs (réflexion comprise) : à renvoyer tels quels pour la reprise
} }];