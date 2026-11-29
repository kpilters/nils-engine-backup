const codes=require(process.argv[2] || './codes_noeuds_p2a.json');
const AF=Object.getPrototypeOf(async function(){}).constructor;
let ST={}; let NODES={};
function run(name,input){ const f=new Function('$input','$','$getWorkflowStaticData',codes[name]);
  return f({first:()=>({json:input[0]}),all:()=>input.map(j=>({json:j}))},n=>({first:()=>({json:NODES[n]})}),()=>ST); }
const res=[];const t=(nom,fn)=>{try{const r=fn();res.push([nom,'OK',JSON.stringify(r).slice(0,140)]);}catch(e){res.push([nom,'REFUS',e.message.slice(0,140)]);}};
// 1. Garde
t('garde: paramètres par défaut (sans GO)',()=>run('Garde P2-a',[{go_ref:'',mode:'arret',plafond_usd:3}]));
t('garde: mode arret',()=>run('Garde P2-a',[{go_ref:'GO_P2A_test',mode:'arret',plafond_usd:3}]));
t('garde: plafond 3.5',()=>run('Garde P2-a',[{go_ref:'GO_P2A_test',mode:'reel',plafond_usd:3.5}]));
t('garde: champ en trop',()=>run('Garde P2-a',[{go_ref:'GO_P2A_test',mode:'reel',plafond_usd:3,x:1}]));
t('garde: conforme',()=>run('Garde P2-a',[{go_ref:'GO_P2A_test',mode:'reel',plafond_usd:3}]));
NODES['Garde P2-a']={go_ref:'GO_P2A_test',plafond_usd:3};
// 2. Registre
t('registre: vide',()=>run('Contrôle registre',[{}]));
t('registre: go_ref réutilisée',()=>run('Contrôle registre',[{evenement:'demarre',go_ref:'GO_P2A_test'},{evenement:'termine',go_ref:'GO_P2A_test',cout_usd:1}]));
t('registre: passage interrompu',()=>run('Contrôle registre',[{evenement:'demarre',go_ref:'GO_P2A_x'}]));
t('registre: enveloppe épuisée',()=>run('Contrôle registre',[{evenement:'demarre',go_ref:'GO_P2A_x'},{evenement:'termine',go_ref:'GO_P2A_x',cout_usd:2.97}]));
t('registre: 1,2 USD déjà dépensés',()=>run('Contrôle registre',[{evenement:'demarre',go_ref:'GO_P2A_x'},{evenement:'termine',go_ref:'GO_P2A_x',cout_usd:1.2}]));
// 3. Plan
NODES['Contrôle registre']={go_ref:'GO_P2A_test',plafond_passe_usd:3,restant_usd:3,depense_anterieure_usd:0};
t('plan: tarif absent',()=>run('Plan des 87 tours',[{}]));
const tar={motif:'gpt-6.2-sol',entree:'2.00',sortie:'10.00',cache_lecture:'0.10',cache_ecriture:'2.50'};
t('plan: tarif lu',()=>run('Plan des 87 tours',[tar]).length);
// 4. Appel + valider
const sortieOK=(ent=1300,sor=516)=>({statut:'ok',reponse_fanzone:{reponse:'Bien noté.'},delta:{},journal:{methode:'redaction',duree_ms:9000,lecture:{redaction_ms:8000,versions:{conducteur:'nils.conducteur@0.3.2-mem'}},appels:[{type:'competence',capacite:'data',appels_llm:0},{type:'etape',mesure:true,jetons:{entree:ent,cache_lecture:0,cache_ecriture:1161,sortie:sor}}]},traces:{versions:{conducteur:'nils.conducteur@0.3.2-mem'},c5:{version:'nils.c5.comprendre@0.1.1-proto',natures:[],plafonds:[],duree_ms:2},memoire:{lignes_lues:0,engagements_lus:0,transmis_au_modele:false,fiche_presente:false}}});
function scen(nom,sorties){ run('Plan des 87 tours',[tar]); const items=run('Plan des 87 tours',[tar]); let k=0, gbs=[];
  for(const it of items){ const a=run('Appel',[it])[0].json; if(!a.skip){gbs.push(a.garde_budget); const o=sorties(k++,a); run('Valider',[o]);} else run('Valider',[a]); }
  const p=ST.p2a; res.push([nom,'FIN',`joues=${p.lignes.filter(l=>l.resultat==='joue').length} erreurs=${p.lignes.filter(l=>l.resultat==='erreur').length} non_joues=${p.lignes.filter(l=>l.resultat==='non_joue').length} cout=${p.cout.toFixed(4)} stop=${p.stop} | gb1=${JSON.stringify(gbs[0]&&{r:gbs[0].restant_usd,p:gbs[0].plafond_passe_usd,d:gbs[0].depense_passe_usd})} gbN=${JSON.stringify(gbs.at(-1)&&{r:gbs.at(-1).restant_usd,p:gbs.at(-1).plafond_passe_usd,d:+gbs.at(-1).depense_passe_usd.toFixed(4)})}`]); return gbs;}
const gbs=scen('S1 nominal (usage de l exécution 247207)',()=>sortieOK());
// contrat de la garde du conducteur : plafond<=restant et depense croissante
res.push(['S1 contrat garde conducteur (plafond<=restant à chaque tour)', gbs.every(g=>g.plafond_passe_usd<=g.restant_usd)?'OK':'ECHEC', '']);
scen('S2 jetons absents au tour 3',k=>{const o=sortieOK(); if(k===2) o.journal.appels[1].mesure=false; return o;});
scen('S3 compétence avec appel LLM au tour 5',k=>{const o=sortieOK(); if(k===4) o.journal.appels[0].appels_llm=1; return o;});
scen('S4 refus de la garde budgétaire au tour 4',k=> k===3?{error:{message:'GARDE_BUDGET : coût prévisionnel > plafond — aucun appel payant lancé'}}:sortieOK());
scen('S5 deux erreurs conducteur consécutives',k=> (k===6||k===7)?{error:{message:'timeout'}}:sortieOK());
scen('S6 version conducteur différente',k=>{const o=sortieOK(); if(k===1){o.traces.versions.conducteur='nils.conducteur@0.3.3';o.journal.lecture.versions.conducteur='nils.conducteur@0.3.3';} return o;});
scen('S7 traces C5 absentes',k=>{const o=sortieOK(); if(k===0) delete o.traces.c5; return o;});
scen('S8 lecture mémoire inattendue',k=>{const o=sortieOK(); if(k===2) o.traces.memoire.lignes_lues=3; return o;});
scen('S9 exposition technique',k=>{const o=sortieOK(); if(k===0) o.reponse_fanzone.reponse='voir supabase'; return o;});
scen('S10 tours très chers (plafond atteint)',()=>sortieOK(40000,60000));
NODES['Contrôle registre']={go_ref:'GO_P2A_test',plafond_passe_usd:0.5,restant_usd:0.5,depense_anterieure_usd:2.5};
scen('S11 enveloppe partiellement consommée (2,5 USD avant)',()=>sortieOK(40000,30000));
const rap=run('Rapport',[{}])[0].json; const r=JSON.parse(rap.contenu);
const txt=rap.contenu; res.push(['rapport sans texte joueur', /putting|oublie|engage/i.test(txt)?'ECHEC':'OK', `taille=${txt.length}`]);
for(const x of res) console.log(x.join(' | '));
