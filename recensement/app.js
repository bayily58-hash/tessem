/* Recensement état civil : code commun au formulaire public et à la gestion */
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const LIENS=['Père','Mère','Oncle','Tante','Grand-père','Grand-mère','Frère','Sœur','Tuteur','Autre proche'];
const PIECES=["Carte nationale d'identité",'Passeport','Extrait de naissance','Acte de naissance','Certificat de nationalité','Carte de séjour','Acte de mariage','Jugement','Autre'];
const MANQ=['Acte de naissance','Numéro national (NNI)',"Carte d'identité",'Certificat de nationalité','Passeport'];
const DOCS=['Reçu (NNI)','Certificat de décès','Acte de naissance','Certificat de mariage','Certificat de naissance','Certificat de nationalité'];
// Documents d'une personne, un par ligne
const docsR=r=>{const L=(r.docs||[]).map(d=>{const n=d.t===DOCS[0]?r.nni:d.n;return d.t+(n?' : '+n:'')});if(r.nni&&!(r.docs||[]).some(d=>d.t===DOCS[0]))L.unshift((r.pi==='Oui'?'Pièce d’identité : ':'NNI : ')+r.nni);if(r.piece)L.push(r.piece+(r.numero?' : '+r.numero:''));const c=cplR(r);if(c?.b.nom)L.push(`Carte d’identité nationale ${({'Époux':'de l’épouse','Épouse':'de l’époux'})[c.ep]||'du conjoint'} (${c.b.nom}) : ${c.b.nni||'à compléter'}`);return L};
const SIT={enfant:['Sans papiers','Dossier déposé','Papiers obtenus'],personne:['Sans papiers','Sans pièce d’identité','A une pièce d’identité']};
// Situation d'une personne, déduite de ses réponses : pièce d'identité, sinon documents, sinon rien
const sitP=r=>r.pi==='Oui'?SIT.personne[2]:(r.docs||[]).length||r.nni||r.piece?SIT.personne[1]:SIT.personne[0];
const DEMS=['Carte d’identité','Certificat de décès','Certificat de mariage','Correction de nom sur la carte d’identité'];
const demL=r=>r.dem==='Certificats de décès et de mariage'?DEMS.slice(1,3):String(r.dem||'').split(', ').filter(Boolean);
const sitR=r=>{const t=sitR0(r),d=demL(r);return d.length?t+(t.endsWith('.')?'':'.')+' Demande : '+d.join(', ').toLowerCase()+(r.nomCarte&&d.includes(DEMS[3])?`. Sur la carte : ${r.nomCarte}. Nom correct : ${full(r)}`:'')+(cplR(r)?.b.nom?`. Couple : ${cplR(r).h.nom} et ${cplR(r).f.nom}`:''):t};
const sitR0=r=>r.type==='enfant'?(demL(r).includes(DEMS[3])?'A une carte d’identité':r.situation):r.pi==='Oui'?'A une pièce d’identité':sitP(r)===SIT.personne[0]?'Sans papiers (sans pièce d’identité)':'Sans pièce d’identité';
// Couple d'une personne qui demande un certificat de mariage : conj = l'autre membre ; ep = place de la personne dans le couple
const CF=[['nom','Nom complet'],['nat','Nationalité',['','Mauritanien(ne)','Sénégalais(e)']],['nni','Carte d’identité nationale (NNI ou numéro)'],['tel','Téléphone','tel']],CE=['ep','La personne de cette fiche est',['','Époux','Épouse']];
const epRole=r=>({'Père de famille':'Époux','Mère de famille':'Épouse'})[r.role]||'';
// Époux puis Épouse, côte à côte : l'un est la personne de la fiche (x_), l'autre son conjoint (c_)
const coupleF=r=>{const j=r.conj,g=m=>`<div class="cpl"><h3>${m==='Époux'?'L’époux (le mari)':'L’épouse (la femme)'}</h3><div class="gr"${j.ep===m?' data-moi':' data-cj'}>${CF.map(f=>inp(j.ep===m?'x_':'c_',f,j.ep===m?{...r,nom:[r.prenom,r.nom].filter(Boolean).join(' ')}:j)).join('')}</div></div>`;
 return`<h3>Le couple (certificat de mariage)</h3>${epRole(r)?'':`<div class="gr" data-cj>${inp('c_',CE,j)}</div>`}${j.ep?g('Époux')+g('Épouse'):'<p class="note">Choisissez d’abord époux ou épouse.</p>'}`};
const epR=r=>epRole(r)||r.conj?.ep||({G:'Époux',F:'Épouse'})[r.sexe?.[0]]||'';
const cplR=r=>{if(r.type!=='personne'||!demL(r).includes(DEMS[2]))return null;const j=r.conj||{},a={nom:full(r),nat:r.nat||'',nni:r.nni||'',pi:r.pi,tel:r.tel||''},n=String(j.nni||'').replace(/\s/g,''),x=n&&rows.find(q=>q.type==='personne'&&q.id!==r.id&&q.nni===n),b={nom:j.nom||r.conjoint||'',nat:j.nat||x?.nat||'',nni:n,pi:'Oui',tel:j.tel||x?.tel||''},ep=epR(r);return ep==='Épouse'?{ep,h:b,f:a,b}:{ep,h:a,f:b,b}};
const ADR=[['village','Village ou localité'],['commune','Commune'],['moughataa','Moughataa'],['wilaya','Wilaya']];
const ID=[['prenom','Prénom'],['nom','Nom de famille'],['nomAr','Nom en arabe (facultatif)'],['sexe','Sexe',['','Garçon / Homme','Fille / Femme']],['naissance','Date de naissance','date'],['annee','Ou année approximative','num'],['lieuN','Lieu de naissance']];
const F={
 enfant:[['Identité de l’enfant',[...ID,['pere','Nom complet du père'],['mere','Nom complet de la mère'],['ecole','École et classe'],['tel','Téléphone du responsable','tel']]],['Adresse',ADR]],
 personne:[['Identité',[['nat','Nationalité',['','Mauritanien(ne)','Sénégalais(e)']],['role','Rôle dans la famille',['Père de famille','Mère de famille','Grand-parent','Oncle ou tante','Jeune adulte','Autre']],...ID,['pere','Nom complet du père'],['mere','Nom complet de la mère'],['garant','Justifié par (nom complet)'],['matri','Situation matrimoniale',['','Célibataire','Marié(e)','Divorcé(e)','Veuf ou veuve']],['conjoint','Nom du conjoint'],['nbEnf','Nombre d’enfants','num'],['metier','Profession'],['tel','Téléphone','tel']]],
 ['Pièce d’identité',[['piece','Type de pièce',['',...PIECES]],['numero','Numéro de la pièce'],['nni','Numéro national (NNI)','num'],['expire','Date d’expiration','date']]],['Adresse',ADR]]};
const PF=[['lien','Lien avec l’enfant',LIENS],['nom','Nom complet'],['nat','Nationalité',['','Mauritanien(ne)','Sénégalais(e)']],['piece','Type de pièce',['',...PIECES]],['numero','Numéro de la pièce'],['nni','Numéro national (NNI)','num'],['tel','Téléphone','tel']];
const DEF={nom:'Brahim Mamadou Ly',tel:'41970894',annee:'2026/2027',lieu:'',logo:''};
let db,assets,dl,sample,rows=[],loaded=false,tab='enfant',set={...DEF},dr=null,dirty=false,busy=false,forceDup=false,logoNew=null,autoK=new Set,nm='',confirmX=false;
const full=r=>[r.prenom,r.nom].filter(Boolean).join(' ')||'Sans nom';
const dfr=d=>/^\d{4}-\d\d-\d\d$/.test(d||'')?d.split('-').reverse().join('/'):d||'';
const born=r=>dfr(r.naissance)||(r.annee?'vers '+r.annee:'');
const age=r=>{const n=new Date,m=/^(\d{4})-(\d\d)-(\d\d)/.exec(r.naissance||'');let a=m?n.getFullYear()-m[1]-((n.getMonth()+1)*100+n.getDate()<+m[2]*100+ +m[3]?1:0):r.annee?n.getFullYear()-r.annee:NaN;return a>=0&&a<130?a+(a>1?' ans':' an'):''};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const say=t=>{$('msg').textContent=t||'';$('msg').hidden=!t};
const PUB=document.body.dataset.mode==='public';let sent=null;const media=id=>assets?.url?assets.url(id):Promise.resolve('');
const ERR={quota_exceeded:'L’espace est plein : supprimez des photos ou des fiches.',refus:'Accès refusé. Reconnectez-vous puis réessayez.',plein:'Trop de fiches ont été envoyées aujourd’hui. Réessayez demain.'};
const errT=e=>ERR[e?.code]||'Échec de l’opération. Vérifiez internet puis réessayez.';

/* Liste */
function draw(){
 verif();
 const E=rows.filter(r=>r.type==='enfant'),P=rows.filter(r=>r.type==='personne');
 $('nums').innerHTML=[[E.length,'enfants recensés'],[E.filter(r=>r.situation==='Sans papiers').length,'enfants sans papiers'],[P.length,'personnes recensées']].map(([n,t])=>`<div><b>${loaded?n:'–'}</b><span>${t}</span></div>`).join('');
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
 $('bAdd').textContent=tab==='enfant'?'Ajouter un enfant':'Ajouter une personne';
 if(!loaded)return;
 const q=norm($('q').value).split(/\s+/).filter(Boolean),s=$('fS').value,all=tab==='enfant'?E:P;
 const L=all.filter(r=>(!s||r.situation===s)&&q.every(w=>norm([r.prenom,r.nom,r.nomAr,r.village,r.nni,r.numero,r.pere,r.mere,r.tel,...(r.proches||[]).flatMap(p=>[p.nom,p.nni])].join(' ')).includes(w))).sort((a,b)=>full(a).localeCompare(full(b),'fr'));
 $('list').innerHTML=L.map(r=>`<li><button data-id="${esc(r.id)}"><span><b>${esc(full(r))}</b><small>${esc([r.type==='personne'?r.nat:'',r.type==='personne'?r.role:'',age(r),r.village,r.type==='personne'?docsR(r).join(', '):''].filter(Boolean).join(', '))}</small>${r.type==='enfant'?`<small>${(r.proches||[]).length?esc(r.proches.map(p=>p.lien+(nomJ(p,r)?' '+nomJ(p,r):'')+(natJ(p,r)?', '+natJ(p,r):'')+(p.nni?', NNI '+p.nni:'')).join(' ; ')):'Aucun justificatif'}</small>`:justP(r)?`<small>Justifié par ${esc(justP(r).replace(/\n/g,', '))}</small>`:''}</span><span class="tag ${['no','mid','ok'][SIT[r.type].indexOf(r.situation)]||'no'}">${esc(r.situation)}</span></button>${natR(r)||(r.type==='enfant'&&!r.proches?.length)?'':`<div class="nat"><span style="flex-basis:100%">Nationalité ${r.type==='personne'?'de la personne':esc(({'Père':'du père','Mère':'de la mère','Oncle':'de l’oncle','Tante':'de la tante'})[r.proches[0].lien]||'du proche')} :</span><button data-nat="M" data-r="${esc(r.id)}">Mauritanien(ne)</button><button data-nat="S" data-r="${esc(r.id)}">Sénégalais(e)</button></div>`}</li>`).join('')
 ||`<li class="empty"><b>${all.length?'Aucune fiche trouvée':'Aucune fiche pour le moment'}</b>${all.length?'Changez la recherche ou le filtre.':'Touchez le bouton jaune pour commencer.'}</li>`;
}
/* Contrôle des fiches : erreurs probables, à confirmer par le gestionnaire. Rien n'est corrigé tout seul */
const ok97=x=>!/^\d{10}$/.test(x)||+x%97===1,BON='recensement_verifie';
const FEM=new Set('aminata aminetou aissata aissetou zeinabou zeinab fatimata fatimetou fatou faty hawa binta mariame mariam kadiata kadia khady oumou ramata ramatoulaye rougui raky hapsatou hapsata coumba penda peinda djeinaba salamata fama houleye dieynaba maimouna safiatou awa'.split(' '));
const d1=(a,b)=>{if(a===b||Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))};
function controles(){const O={},add=(k,t,r,d)=>{(O[k]||={k,t,d,L:[]}).L.includes(r)||O[k].L.push(r)},W={},vus=new Set,T=[],mo=x=>cN(x).split(' ').filter(Boolean);
 for(const r of rows){T.push({n:full(r),x:r.type==='personne'?r.nni:'',r});for(const p of r.proches||[])T.push({n:p.nom,x:p.nni,r,q:1});if(r.conj?.nom)T.push({n:r.conj.nom,x:r.conj.nni,r,q:1})}
 for(const t of T){const c=cN(t.n),k=t.x||c;if(!c||vus.has(k+c))continue;vus.add(k+c);for(const w of new Set(mo(t.n)))(W[w]||=[]).push(t)}
 // Un mot rare, à une lettre d'un mot fréquent
 for(const w in W)if(W[w].length===1&&w.length>4){const b=Object.keys(W).filter(v=>W[v].length>3&&v.length>4&&d1(w,v)).sort((a,b)=>W[b].length-W[a].length)[0];if(b){const t=W[w][0];add('m'+w,`« ${t.n.trim()} » : faut-il écrire « ${b[0].toUpperCase()+b.slice(1)} » ?`,t.r,{n:t.n,x:t.x,v:t.n.trim().split(/\s+/).map(y=>cN(y)===w?b[0].toUpperCase()+b.slice(1):y).join(' ')})}}
 const num={},nom={};for(const t of T){const c=cN(t.n),x=String(t.x||'').replace(/\s/g,'');if(!x)continue;if(!ok97(x))add('x'+x,`NNI ${x} : un chiffre semble faux.`,t.r,{x});if(!c)continue;((num[x]||={})[c]||=[]).push(t);if(c.split(' ').length>2)((nom[c]||={})[x]||=[]).push(t)}
 for(const x in num){const L=Object.values(num[x]);if(L.length>1)for(const a of L)for(const t of a)add('n'+x,`Le NNI ${x} est écrit avec des noms différents : ${L.map(a=>a[0].n.trim()).join(', ')}.`,t.r,{x,v:L.map(a=>a[0].n.trim()).sort((a,b)=>b.length-a.length)[0]})}
 for(const c in nom){const X=Object.keys(nom[c]);if(X.length>1)for(const x of X)for(const t of nom[c][x])add('h'+c,`${nom[c][X[0]][0].n.trim()} a des NNI différents : ${X.join(' et ')}. Deux personnes, ou une erreur de nom ?`,t.r,{X,v:nom[c][X[0]][0].n.trim(),de:X.map(x=>nom[c][x][0].q?(nom[c][x][0].r.proches||[]).find(p=>p.nni===x)?.lien||'Conjoint':'Lui-même ou elle-même')})}
 const ty={};for(const r of rows){const c=cN(full(r));(ty[c]||=[]).push(r)}for(const c in ty)if(ty[c].length>1)for(const r of ty[c])add('d'+c,`${full(r).trim()} a ${ty[c].length} fiches. Est-ce la même personne ?`,r);
 for(const r of rows){const N=full(r).trim(),a=mo(N),P=r.proches||[];
  if(a.length<3)add('c'+r.id,`${N} : le nom est incomplet (prénom, prénom du père, nom de famille).`,r);
  if(N.split(/\s+/).some(w=>/^\p{Ll}/u.test(w)))add('l'+r.id,`${N} : mettre une majuscule à chaque mot.`,r);
  for(const p of P){if(p.lien==='Père'&&p.nom){const b=mo(p.nom);if(b.length>1&&a.length>2){if(a.at(-1)!==b.at(-1))add('f'+(p.nni||cN(p.nom)),`Le père ${p.nom.trim()} n’a pas le même nom de famille que ses enfants.`,r,{x:p.nni,n:p.nom,v:p.nom.trim()});else if(!a.slice(1,-1).some(w=>b.includes(w)))add('g'+r.id,`${N} : le prénom du père ne correspond pas à ${p.nom.trim()}.`,r,{x:p.nni,n:p.nom,v:p.nom.trim()})}}
   if(!p.nom&&!p.nni&&P.some(q=>q!==p&&q.lien===p.lien))add('v'+p.lien,`Un deuxième « ${p.lien} » vide est à retirer.`,r);
   if(/^[234]\d{7}$/.test(p.numero||'')&&!p.tel)add('t'+r.id,`${N} : un téléphone (${p.numero}) est écrit dans « Numéro de la pièce ».`,r)}
  if(r.type==='personne'){if(r.role==='Père de famille'&&FEM.has(a[0]))add('r'+r.id,`${N} est noté(e) « Père de famille ».`,r);if(r.role==='Mère de famille'&&!FEM.has(a[0])&&r.sexe?.[0]==='G')add('r'+r.id,`${N} est noté « Mère de famille ».`,r);
   if(r.pi==='Oui'&&!r.nni&&!r.numero)add('o'+r.id,`${N} a une pièce d’identité, mais sans numéro.`,r);if(r.pi!=='Oui'&&r.docs?.some(d=>d.t===DOCS[0])&&!r.nni)add('o'+r.id,`${N} a un reçu, mais sans NNI.`,r);
   if(r.pi!=='Oui'&&r.nni&&!r.docs?.some(d=>d.t===DOCS[0]))add('o'+r.id,`${N} a un NNI, mais « sans pièce d’identité » et sans reçu.`,r,{pi:1});
   const c=cplR(r);if(c&&!c.b.nom)add('u'+r.id,`${N} demande un certificat de mariage, mais son conjoint n’est pas écrit.`,r)}}
 return Object.values(O)}
const bons=()=>{try{const a=JSON.parse(localStorage.getItem(BON));return Array.isArray(a)?a:[]}catch{return[]}};
/* Corriger depuis la liste : chaque champ dit ce qu'il change (f rend la fiche modifiée) ; sans champ, la correction est automatique */
const nomme=(c,v)=>{const w=v.trim().split(/\s+/);if(c.nom&&w.length>1){c.nom=w.pop();c.prenom=w.join(' ')}else{c.prenom=w.join(' ');c.nom=''}};
// Toutes les écritures d'une même personne : sa fiche, et là où elle est proche ou conjoint
const partout=(c,va,f)=>{if(va(full(c),c.type==='personne'?c.nni:'')&&f.soi)f.soi(c);for(const p of c.proches||[])if(va(p.nom,p.nni))f.pr(p);if(c.conj&&va(c.conj.nom,c.conj.nni))f.pr(c.conj)};
const renom=(c,v,va)=>partout(c,va,{soi:c=>nomme(c,v),pr:p=>p.nom=v});
function champsC(c){const r=c.L[0],d=c.d||{},N=full(r).trim(),par=(x,n)=>(m,y)=>x?y===x:cN(m)===cN(n),moi=(q,l,v)=>({l,v,f:(c,v)=>{if(c.id===q.id)nomme(c,v)}});
 switch(c.k[0]){
  case'm':return[{l:'Nom corrigé',v:d.v,f:(c,v)=>renom(c,v,(m,y)=>cN(m)===cN(d.n)&&(!d.x||y===d.x))}];
  case'x':return[{l:'NNI correct',v:d.x,nni:1,f:(c,v)=>partout(c,(m,y)=>y===d.x,{soi:c=>c.nni=v,pr:p=>p.nni=v})}];
  case'n':return[{l:'Bon nom pour ce NNI',v:d.v,f:(c,v)=>renom(c,v,par(d.x))}];
  case'h':return d.X.map((x,i)=>({l:`Nom de la personne qui a le NNI ${x} (${d.de[i]})`,v:d.v,f:(c,v)=>renom(c,v,par(x))}));
  case'd':return c.L.map((q,i)=>moi(q,`Nom de la fiche ${i+1} (${q.type})`,full(q).trim()));
  case'c':return[moi(r,'Nom complet',N)];
  case'l':return[moi(r,'Nom corrigé',N.split(/\s+/).map(w=>w[0].toUpperCase()+w.slice(1)).join(' '))];
  case'g':return[moi(r,'Nom complet de l’enfant',N),{l:'Nom complet du père',v:d.v,f:(c,v)=>renom(c,v,par(d.x,d.n))}];
  case'f':{const w=N.split(/\s+/).at(-1),I=new Set(c.L.map(q=>q.id));return[{l:'Nom complet du père',v:d.v,f:(c,v)=>renom(c,v,par(d.x,d.n))},{l:'Nom de famille des enfants',v:w,f:(c,v)=>{if(v!==w&&I.has(c.id))nomme(c,full(c).trim().split(/\s+/).slice(0,-1).join(' ')+' '+v)}}]}
  case'r':return[{l:'Rôle dans la famille',v:r.role==='Père de famille'?'Mère de famille':'Père de famille',o:['Père de famille','Mère de famille','Jeune adulte','Autre'],f:(c,v)=>{if(c.id===r.id)c.role=v}}];
  case'o':return d.pi?[{l:'A-t-elle une pièce d’identité ?',v:'Oui',o:['Oui','Non, seulement un reçu'],f:(c,v)=>{if(c.id!==r.id)return;if(v==='Oui')c.pi='Oui';else c.docs=[...c.docs||[],{t:DOCS[0],n:''}]}}]:[{l:'NNI ou numéro de la carte',v:'',nni:1,f:(c,v)=>{if(c.id===r.id)c.nni=v}}];
  case'u':{const ep=epR(r),j=(c,k,v)=>{if(c.id===r.id){c.conj||={ep,nom:'',nat:'',nni:'',tel:''};c.conj[k]=v}};return ep?[{l:'Nom complet '+(ep==='Époux'?'de l’épouse':'de l’époux'),v:r.conjoint||'',f:(c,v)=>j(c,'nom',v)},{l:'Sa nationalité',v:'Mauritanien(ne)',o:['Mauritanien(ne)','Sénégalais(e)'],f:(c,v)=>j(c,'nat',v)},{l:'Sa carte d’identité nationale (facultatif)',v:'',nni:1,vide:1,f:(c,v)=>j(c,'nni',v)}]:null}
  case'v':{const I=new Set(c.L.map(q=>q.id)),l=c.k.slice(1);return[{auto:1,f:c=>{if(I.has(c.id))c.proches=c.proches.filter((p,i,A)=>p.lien!==l||p.nom||p.nni||p.numero||p.scans?.length||!A.some((q,k)=>k!==i&&q.lien===l&&(q.nom||q.nni)))}}]}
  case't':return[{auto:1,f:c=>{if(c.id===r.id)for(const p of c.proches)if(/^[234]\d{7}$/.test(p.numero||'')&&!p.tel){p.tel=p.numero;p.numero=''}}}]}
 return null}
let LC=[],edC='';
function verif(){const B=$('ctl');if(!B)return;const b=new Set(bons());LC=loaded?controles().filter(c=>!b.has(c.k+c.t)):[];B.hidden=!LC.length;if(!LC.length)return;B.querySelector('summary').textContent=`À vérifier (${LC.length})`;
 if(edC&&LC.some(c=>c.k+c.t===edC)&&$('ctlL').querySelector('[data-ed]'))return;edC='';
 $('ctlL').innerHTML=LC.map(c=>{const K=esc(c.k+c.t);return`<li data-k="${K}"><p>${esc(c.t)}</p><div class="ck vo">${c.L.slice(0,8).map(r=>`<button data-id="${esc(r.id)}">${esc(full(r))}</button>`).join('')}${c.L.length>8?`<span>et ${c.L.length-8} autres</span>`:''}</div><div class="two ac"><button class="g" data-cor="1">Corriger</button><button data-bon="${K}">C’est exact</button></div></li>`}).join('')}
async function appliquer(c,F,V,li){const e=li.querySelector('.ce')||li.appendChild(Object.assign(document.createElement('p'),{className:'ce'}));if(busy)return;busy=true;li.querySelectorAll('button').forEach(b=>b.disabled=true);e.textContent='Enregistrement…';
 try{const L=[];for(const r of rows){const q=clone(r),av=JSON.stringify(pack(q));F.forEach((f,i)=>f.f(q,V[i]));const d=pack(q);if(JSON.stringify(d)!==av){d.maj=new Date().toISOString();L.push([r.id,d])}}
  edC='';if(L.length)await db.lot(L);else verif();say(L.length?`Correction enregistrée (${L.length} fiche${L.length>1?'s':''}).`:'Rien n’a changé.')}catch(x){e.textContent=errT(x);li.querySelectorAll('button').forEach(b=>b.disabled=false)}busy=false}
if($('ctl'))$('ctl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const li=b.closest('li'),c=LC.find(x=>x.k+x.t===li.dataset.k);
 if(b.dataset.bon){try{localStorage.setItem(BON,JSON.stringify([...bons(),b.dataset.bon].slice(-500)))}catch{}edC='';verif()}
 else if(b.dataset.id){const r=rows.find(x=>x.id===b.dataset.id);if(r)open(clone(r))}
 else if(b.dataset.ann){edC='';$('ctlL').innerHTML='';verif()}
 else if(c&&b.dataset.cor){const F=champsC(c);if(!F)return open(clone(c.L[0]));if(F[0].auto)return appliquer(c,F,[],li);
  if(edC){const k=li.dataset.k;edC='';$('ctlL').innerHTML='';verif();return[...$('ctlL').children].find(x=>x.dataset.k===k)?.querySelector('[data-cor]').click()}
  edC=li.dataset.k;li.querySelector('.ac').outerHTML=`<div data-ed="1">${F.map((f,i)=>`<label class="f">${esc(f.l)}${f.o?`<select data-i="${i}">${f.o.map(o=>`<option${o===f.v?' selected':''}>${esc(o)}</option>`).join('')}</select>`:`<input data-i="${i}" value="${esc(f.v)}" autocomplete="off">`}</label>`).join('')}${c.k[0]==='h'||c.k[0]==='d'?`<p class="note">${c.k[0]==='h'?'Changez seulement le nom qui est faux. Si ce sont deux personnes du même nom, touchez « Annuler » puis « C’est exact ».':'Si c’est une fiche en double, touchez son nom ci-dessus puis « Supprimer la fiche ».'}</p>`:''}<p class="ce" role="status"></p><div class="two"><button class="p" data-sav="1">Enregistrer</button><button data-ann="1">Annuler</button></div></div>`;li.querySelector('[data-i]').focus()}
 else if(c&&b.dataset.sav){const F=champsC(c),e=li.querySelector('.ce'),V=F.map((f,i)=>{const v=li.querySelector(`[data-i="${i}"]`).value.trim().replace(/\s+/g,' ');return f.nni?v.toUpperCase().replace(/[^0-9A-Z]/g,''):v});
  for(const[i,f]of F.entries()){if(!V[i]&&!f.vide)return e.textContent='Remplissez : '+f.l+'.';if(f.nni&&V[i]&&!/^(\d{10}|[0-9A-Z]{13,17})$/.test(V[i]))return e.textContent='Numéro incorrect. NNI mauritanien : 10 chiffres. Carte sénégalaise : 13 à 17 caractères.';if(f.nni&&!ok97(V[i]))return e.textContent='Ce NNI semble avoir un chiffre faux. Vérifiez sur la carte.'}
  appliquer(c,F,V,li)}});
function filt(){$('fS').innerHTML='<option value="">Toutes les situations</option>'+SIT[tab].map(s=>`<option>${s}</option>`).join('')}

/* Formulaire */
const inp=(pre,[k,l,t],o)=>{const v=o[k]??'',id=pre+k,a=`id="${id}" data-k="${k}" class="${autoK.has(id)?'auto':''}"`;
 return `<label class="f">${esc(l)}${Array.isArray(t)?`<select ${a}>${(t.includes(v)?t:[v,...t]).map(x=>`<option value="${esc(x)}"${x===v?' selected':''}>${esc(x||'Non précisé')}</option>`).join('')}</select>`:`<input ${a} value="${esc(v)}" ${t==='date'?'type="date"':t==='num'?'inputmode="numeric"':t==='tel'?'type="tel"':k==='nomAr'?'dir="rtl"':''} autocomplete="off">`}</label>`};
const phs=(L,i)=>L.length?`<div class="ph">${L.map((s,j)=>`<figure><img ${s.url?`src="${esc(s.url)}"`:`data-sid="${esc(s.id)}"`} alt="Pièce ${j+1}"><button class="d" data-del="${i},${j}">Retirer</button></figure>`).join('')}</div>`:'';
const st=i=>`<p class="st" id="st${i}" role="status" hidden></p>`;
function form(){
 if(dr.type==='personne'&&demL(dr).includes(DEMS[2])){dr.conj||={ep:'',nom:dr.conjoint||'',nat:'',nni:'',tel:''};dr.conj.ep=epR(dr)}
 const e=dr.type==='enfant',ad=rows.filter(r=>r.type==='personne'&&r.id!==dr.id);
 $('fT').textContent=dr.isNew?(e?'Nouvel enfant':'Nouvelle personne'):full(dr);
 $('fB').innerHTML=`<div class="imp"><h3 style="margin:0">Remplir avec une pièce</h3><p>${e?'Photo de la pièce de l’enfant : extrait de naissance, jugement, carnet, carte ou passeport.':'Photo de la carte d’identité, du passeport ou de l’extrait de naissance.'} Vous pouvez choisir le recto et le verso ensemble.</p><label class="pick">Importer et remplir<input type="file" id="imp" data-imp="-1" accept="image/*" multiple></label>${st(-1)}<p class="note">La lecture se fait dans votre téléphone et peut se tromper. Vérifiez toujours les champs en jaune.</p>${phs(dr.scans,-1)}</div>
 <fieldset><legend>Situation</legend> ${!e?`<p class="note">Elle se calcule toute seule : <b>${esc(sitR(dr))}</b></p><div class="gr">${inp('m_',['pi','A-t-elle une pièce d’identité ?',['Non','Oui']],dr)}</div><div><p style="font-size:14px;font-weight:600">Documents qu’elle demande</p><div class="ck">${DEMS.map((m,i)=>`<label><input type="checkbox" id="dq${i}" data-dem="${i}"${demL(dr).includes(m)?' checked':''}> ${m}</label>`).join('')}</div></div>${demL(dr).includes(DEMS[3])?`<div class="gr">${inp('m_',['nomCarte','Nom écrit sur la carte, avec l’erreur'],dr)}</div>`:''}${dr.conj&&demL(dr).includes(DEMS[2])?coupleF(dr):''}`:`<label class="f">État des papiers<select id="m_situation" class="${autoK.has('m_situation')?'auto':''}" data-k="situation">${SIT[dr.type].map(s=>`<option${s===dr.situation?' selected':''}>${s}</option>`).join('')}</select></label><div class="ck"><label><input type="checkbox" id="dq3" data-dem="3"${demL(dr).includes(DEMS[3])?' checked':''}> ${DEMS[3]}</label></div>${demL(dr).includes(DEMS[3])?`<div class="gr">${inp('m_',['nomCarte','Nom écrit sur la carte, avec l’erreur'],dr)}</div>`:''}`}
 <div><p class="f" style="font-size:14px;font-weight:600">Papiers qui manquent</p><div class="ck">${MANQ.map((m,i)=>`<label><input type="checkbox" id="mq${i}" data-mq="${i}"${dr.manque.includes(m)?' checked':''}> ${esc(m)}</label>`).join('')}</div></div></fieldset>
 ${F[dr.type].map(([t,L])=>`<fieldset><legend>${t}</legend><div class="gr">${L.filter(f=>(f[0]!=='garant'||dr.garant)&&(f[0]!=='conjoint'||!dr.conj||!demL(dr).includes(DEMS[2]))).map(f=>inp('m_',f,dr)).join('')}</div></fieldset>`).join('')}
 ${e?'':`<fieldset><legend>Documents pour la justification</legend><div class="ck">${[...DOCS,...dr.docs.map(d=>d.t).filter(t=>!DOCS.includes(t))].map((t,i)=>`<label><input type="checkbox" id="dc${i}" data-doc="${esc(t)}"${dr.docs.some(d=>d.t===t)?' checked':''}> ${esc(t)}</label>`).join('')}</div><div class="gr">${dr.docs.map((d,i)=>d.t===DOCS[0]?'':`<label class="f">Numéro : ${esc(d.t)}<input id="dn${i}" data-docn="${i}" value="${esc(d.n)}" autocomplete="off"></label>`).join('')}</div><p class="note">Le NNI du reçu s’écrit dans « Numéro national (NNI) ».</p></fieldset>`}
 ${`<fieldset><legend>${e?'Justificatifs des proches':'Proche qui la justifie'}</legend><p class="note">${e?'Ajoutez les papiers du père, de la mère, d’un oncle ou de tout autre proche.':'Un frère, une sœur ou un autre proche qui a déjà ses papiers.'}</p>${dr.proches.map((p,i)=>`<div class="pr" data-p="${i}"><label class="pick s">Importer sa pièce et remplir<input type="file" id="imp${i}" data-imp="${i}" accept="image/*" multiple></label>${st(i)}${phs(p.scans,i)}<div class="gr">${PF.map(f=>inp('p'+i+'_',!e&&f[0]==='lien'?['lien','Lien avec la personne',LIENS]:f,p)).join('')}</div><button class="d" data-rmp="${i}">Retirer ce proche</button></div>`).join('')}<div class="two"><button data-addp="Père">Ajouter le père</button><button data-addp="Mère">Ajouter la mère</button>${e?'<button data-addp="Oncle">Ajouter un oncle</button>':'<button data-addp="Frère">Ajouter un frère</button><button data-addp="Sœur">Ajouter une sœur</button>'}<button data-addp="Autre proche">Autre proche</button></div>${ad.length?`<label class="f">Ou reprendre une personne déjà recensée<select id="reuse"><option value="">Choisir une personne</option>${ad.sort((a,b)=>full(a).localeCompare(full(b))).map(a=>`<option value="${esc(a.id)}">${esc(full(a)+(a.role?' ('+a.role+')':''))}</option>`).join('')}</select></label>`:''}</fieldset>`}
 <label class="f">Observations<textarea id="m_obs" data-k="obs" rows="3">${esc(dr.obs)}</textarea></label>
 ${PUB||dr.declarant?`<fieldset><legend>${PUB?'Vous qui remplissez cette fiche':'Fiche remplie par'}</legend><div class="gr">${inp('m_',['declarant','Votre nom complet'],dr)}${inp('m_',['declTel','Votre téléphone','tel'],dr)}</div>${PUB?`<div class="ck"><label><input type="checkbox" id="acc"${dr.acc?' checked':''}> J’ai l’accord de la famille ou de la personne pour envoyer ces informations et ces photos.</label></div>`:''}</fieldset>`:''}
 ${dr.isNew?'':`<button class="g" id="fS2">Ajouter son frère ou sa sœur</button>`}
 ${dr.isNew?'':`<div class="two"><button id="fP">Fiche en PDF</button><button class="d" id="fD">Supprimer la fiche</button></div>`}`;
 $('fOk').disabled=busy||!db;
 dr.proches.forEach((p,i)=>{const e=$('p'+i+'_nom');if(e&&!p.nom)e.placeholder=nomJ(p,dr.type==='enfant'?dr:undefined)});
 $('fB').querySelectorAll('[data-sid]').forEach(i=>media(i.dataset.sid).then(u=>{if(u)i.src=u}).catch(()=>{}));
}
const blank=t=>({type:t,isNew:true,id:'',situation:'Sans papiers',manque:[],docs:[],scans:[],proches:[],obs:'',...(t==='personne'?{role:'Père de famille',pi:'Non',dem:''}:{})});
const clone=r=>{const c=JSON.parse(JSON.stringify(r));c.scans||=[];c.manque||=[];c.docs||=[];c.proches||=[];c.proches.forEach(p=>p.scans||=[]);c.obs||='';return c};
function open(r){dr=r;dirty=false;busy=false;forceDup=confirmX=false;autoK=new Set;ferr();form();$('fOk').textContent=PUB?'Envoyer la fiche':'Enregistrer';$('fX').textContent='Fermer';if(!$('dF').open)$('dF').showModal();$('dF').scrollTop=0}
const ferr=t=>{$('fErr').textContent=t||'';$('fErr').hidden=!t};
const ids=r=>[...(r.scans||[]),...(r.proches||[]).flatMap(p=>p.scans||[])].map(s=>s.id).filter(Boolean);
function tryClose(){if(busy&&dr?.saving)return;if(dirty&&!confirmX){confirmX=true;ferr(PUB?'La fiche n’est pas encore envoyée.':'Les changements ne sont pas enregistrés.');$('fX').textContent=PUB?'Fermer sans envoyer':'Fermer sans enregistrer';return}$('dF').close();dr=null}
const touch=()=>{dirty=true;if(confirmX){confirmX=false;$('fX').textContent='Fermer';ferr()}};

$('fB').addEventListener('input',e=>{const t=e.target,k=t.dataset.k;if(k){const b=t.closest('[data-p]'),o=b?dr.proches[b.dataset.p]:t.closest('[data-cj]')?dr.conj:dr;
  if(t.closest('[data-moi]')){if(k==='nom'){dr.prenom=t.value;dr.nom=''}else dr[k]=t.value;if(k==='nni'&&t.value&&dr.pi!=='Oui'){dr.pi='Oui';$('m_pi').value='Oui'}for(const q of['prenom','nom','nat','nni','tel'])if($('m_'+q))$('m_'+q).value=dr[q]||'';touch();return}
  o[k]=t.value;if(o===dr&&$('x_nom')){if(k==='prenom'||k==='nom')$('x_nom').value=[dr.prenom,dr.nom].filter(Boolean).join(' ');else if($('x_'+k))$('x_'+k).value=t.value}
  if(k==='pi'||k==='ep'||(k==='role'&&dr.conj)){touch();return form()}t.classList.remove('auto');autoK.delete(t.id);touch();if(forceDup){forceDup=false;$('fOk').textContent='Enregistrer';ferr()}}
 else if(t.id==='acc'){dr.acc=t.checked;touch()}else if(t.dataset.doc!=null){const k=t.dataset.doc;dr.docs=t.checked?[...dr.docs,{t:k,n:''}]:dr.docs.filter(d=>d.t!==k);touch();form()}else if(t.dataset.docn!=null){dr.docs[t.dataset.docn].n=t.value;touch()}else if(t.dataset.dem!=null){const m=DEMS[t.dataset.dem],L=demL(dr);dr.dem=DEMS.filter(x=>x===m?t.checked:L.includes(x)).join(', ');if(dr.type==='enfant'&&t.checked&&dr.situation==='Sans papiers')dr.situation='Papiers obtenus';touch();form()}else if(t.dataset.mq!=null){const m=MANQ[t.dataset.mq];dr.manque=t.checked?[...dr.manque,m]:dr.manque.filter(x=>x!==m);touch()}});
$('fB').addEventListener('change',e=>{const t=e.target;
 if(t.dataset.imp!=null){const f=[...t.files];t.value='';if(f.length)importer(f,+t.dataset.imp)}
 if(t.id==='reuse'&&t.value){const a=rows.find(r=>r.id===t.value);dr.proches.push({lien:dr.type==='enfant'&&{'Père de famille':'Père','Mère de famille':'Mère'}[a.role]||'Autre proche',nom:full(a),piece:a.piece||'',numero:a.numero||'',nni:a.nni||'',tel:a.tel||'',scans:(a.scans||[]).map(s=>({id:s.id}))});const p=dr.proches.at(-1);if(p.lien==='Père'&&!dr.pere)dr.pere=p.nom;if(p.lien==='Mère'&&!dr.mere)dr.mere=p.nom;touch();form()}});
$('fB').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.addp){dr.proches.push({lien:d.addp,nom:d.addp==='Père'?dr.pere||'':d.addp==='Mère'?dr.mere||'':'',scans:[]});touch();form();document.querySelector(`[data-p="${dr.proches.length-1}"]`).scrollIntoView({block:'start'})}
 else if(d.rmp){if(b.dataset.c){dr.proches.splice(+d.rmp,1);autoK=new Set([...autoK].filter(x=>x[0]==='m'));touch();form()}else{b.dataset.c=1;b.textContent='Confirmer le retrait'}}
 else if(d.del){const[i,j]=d.del.split(',').map(Number);(i<0?dr:dr.proches[i]).scans.splice(j,1);touch();form()}
 else if(b.id==='fD'){if(b.dataset.c)remove();else{b.dataset.c=1;b.textContent='Confirmer la suppression définitive'}}
 else if(b.id==='fS2'){if(dirty)return ferr('Enregistrez d’abord les changements de cette fiche.');
  const o=dr,E=o.type==='enfant',n=blank(o.type);[...ADR.map(a=>a[0]),'pere','mere',...(E?[]:['nat'])].forEach(k=>n[k]=o[k]||'');if(!E){n.role='Autre';n.dem=DEMS[0]}n.proches=!E&&o.pi==='Oui'?[{lien:{'Père de famille':'Frère','Mère de famille':'Sœur'}[o.role]||({G:'Frère',F:'Sœur'})[o.sexe?.[0]]||'Autre proche',nom:full(o),nat:o.nat||'',piece:o.piece||'',numero:o.numero||'',nni:o.nni||'',tel:o.tel||'',scans:[]}]:o.proches.map(p=>({...p,nom:nomJ(p,E?o:undefined),nat:natJ(p,E?o:undefined),scans:p.scans.filter(s=>s.id).map(s=>({id:s.id}))}));open(n);ferr('Écrivez seulement le nom du frère ou de la sœur, puis enregistrez.');$('m_prenom').scrollIntoView({block:'center'});$('m_prenom').focus()}
 else if(b.id==='fP')onePdf(b)});
$('fX').onclick=tryClose;$('dF').addEventListener('cancel',e=>{e.preventDefault();tryClose()});

/* Import et lecture d'une pièce */
async function shrink(f,max=1500){const b=await createImageBitmap(f),k=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);return new Promise((r,j)=>c.toBlob(v=>v?r(v):j(),'image/jpeg',.75))}
async function importer(files,i){
 const me=dr,o=i<0?dr:dr.proches[i],stat=t=>{const el=$('st'+i);if(el&&dr===me){el.textContent=t;el.hidden=!t}};
 if(busy)return stat('Une lecture est déjà en cours.');
 let bl;stat('Préparation de la photo…');
 try{bl=await Promise.all(files.slice(0,4).map(f=>shrink(f)))}catch{return stat('Cette image ne s’ouvre pas. Choisissez une photo JPG ou PNG.')}
 if(dr!==me)return;
 bl.forEach(b=>o.scans.push({blob:b,url:URL.createObjectURL(b)}));touch();form();
 const lim=sample&&await sample.limits().catch(()=>null);
 if(!lim?.images)return stat('Photo ajoutée. La lecture automatique n’est pas disponible ici : remplissez les champs à la main.');
 busy=true;$('fOk').disabled=true;stat('Lecture de la pièce en cours…');
 let r,er;try{r=await sample.json({stat,images:bl.slice(0,lim.images.maxCount)})}catch(e){er=e}
 busy=false;if(dr!==me)return;$('fOk').disabled=!db;
 if(er||!r||typeof r!=='object')return stat(er?.code==='charge'?'Photo ajoutée. Le lecteur n’a pas pu se charger : vérifiez internet ou remplissez à la main.':'Photo ajoutée, mais la lecture a échoué. Remplissez les champs à la main.');
 i=i<0?i:dr.proches.indexOf(o);if(i<0&&o!==dr)return;
 const v={};for(const k in r)if(typeof r[k]==='string'||typeof r[k]==='number')v[k]=String(r[k]).trim().slice(0,200);
 for(const k of['naissance','expire'])if(!/^\d{4}-\d\d-\d\d$/.test(v[k]||''))v[k]='';
 if(!/^\d{4}$/.test(v.annee||''))v.annee='';if(v.naissance)v.annee='';if(!PIECES.includes(v.piece))v.piece='';
 v.sexe=/^m/i.test(v.sexe||'')?'Garçon / Homme':/^f/i.test(v.sexe||'')?'Fille / Femme':'';
 let n=0,diff=[];const put=(ob,k,x,pre,l)=>{if(!x)return;if(!ob[k]){ob[k]=x;autoK.add(pre+k);n++}else if(norm(ob[k])!==norm(x))diff.push(`${l} (« ${x} » sur la pièce)`)};
 if(i<0){F[dr.type].flatMap(g=>g[1]).forEach(([k,l])=>put(dr,k,v[k],'m_',l));if(dr.type==='personne'&&dr.isNew&&PIECES.slice(0,2).includes(v.piece)&&dr.pi!=='Oui'){dr.pi='Oui';autoK.add('m_pi')}}
 else{const nom=full(v)==='Sans nom'?'':full(v);PF.forEach(([k,l])=>{if(k!=='lien')put(o,k,k==='nom'?nom:v[k],'p'+i+'_',l)});
  if(o.lien==='Père')put(dr,'pere',nom,'m_','Père de l’enfant');if(o.lien==='Mère')put(dr,'mere',nom,'m_','Mère de l’enfant')}
 form();stat((n?`${n} champ${n>1?'s':''} rempli${n>1?'s':''}. Vérifiez les champs en jaune.`:diff.length?'':'Photo ajoutée, mais rien n’a pu être lu. Remplissez à la main, ou essayez une photo plus nette, à l’endroit et bien à plat.')+(diff.length?` Déjà saisi et différent, non modifié : ${diff.join(', ')}.`:''));
}

/* Enregistrer et supprimer */
const uid=()=>crypto.randomUUID();
function pack(d){const c={...d},cl=L=>L.filter(s=>s.id).map(s=>({id:s.id}));for(const k of['isNew','id','saving','sentOk','acc'])delete c[k];c.scans=cl(d.scans);c.proches=d.proches.map(p=>({...p,scans:cl(p.scans)}));if(c.type==='personne')c.situation=sitP(c);return JSON.parse(JSON.stringify(c))}
$('fOk').onclick=async()=>{
 if(!db||busy)return;ferr();
 if(!dr.prenom?.trim()&&!dr.nom?.trim())return ferr('Écrivez au moins le prénom ou le nom.');
 if(PUB)return envoyer();
 const same=rows.find(r=>r.id!==dr.id&&r.type===dr.type&&((dr.nni&&r.nni===dr.nni)||(norm(full(r)).trim()===norm(full(dr)).trim()&&(r.naissance||r.annee||'')===(dr.naissance||dr.annee||'')&&norm(r.mere)===norm(dr.mere))));
 if(same&&!forceDup){forceDup=true;$('fOk').textContent='Enregistrer quand même';return ferr(`Une fiche semble déjà exister : ${full(same)}${born(same)?', né(e) '+born(same):''}.`)}
 busy=dr.saving=true;$('fOk').disabled=true;$('fOk').textContent='Enregistrement…';$('fB').inert=true;
 let lost=0;
 try{
  for(const o of[dr,...dr.proches])for(const s of o.scans)if(!s.id&&s.blob){if(!assets){lost++;continue}s.id=(await assets.upload(s.blob)).id}
  const old=rows.find(r=>r.id===dr.id),c=pack(dr);c.maj=new Date().toISOString();c.cree=dr.cree||c.maj;
  dr.id||=uid();
  await db.save(dr.id,c);
  const id=dr.id,name=full(dr);if(old)drop(ids(old).filter(x=>!ids(c).includes(x)),id);
  $('dF').close();dr=null;dirty=false;say(`Fiche de ${name} enregistrée.`+(lost?' Les photos n’ont pas pu être gardées : seul un éditeur peut en ajouter.':''));
 }catch(e){ferr(errT(e))}
 busy=false;$('fB').inert=false;if(dr){dr.saving=false;$('fOk').disabled=false;$('fOk').textContent='Enregistrer'}
};
async function drop(L,except){for(const x of new Set(L))if(assets&&!rows.some(r=>r.id!==except&&ids(r).includes(x)))await assets.delete(x).catch(()=>{})}
async function remove(){const r=rows.find(x=>x.id===dr.id);if(!db||busy||!r)return;busy=true;try{await db.remove(r.id);$('dF').close();dr=null;say(`Fiche de ${full(r)} supprimée.`);drop(ids(r),r.id)}catch(e){ferr(errT(e))}busy=false}

/* Envoi public : la fiche d'abord, puis les photos */
async function envoyer(){
 if(!dr.declarant?.trim()||!dr.declTel?.trim())return ferr('Écrivez votre nom et votre téléphone, en bas de la fiche.');
 if(!dr.acc)return ferr('Cochez la case d’accord, en bas de la fiche.');
 const all=[dr,...dr.proches].flatMap(o=>o.scans);if(all.length>12)return ferr('12 photos au maximum par fiche. Retirez-en '+(all.length-12)+'.');
 busy=dr.saving=true;$('fOk').disabled=true;$('fB').inert=true;$('fOk').textContent='Envoi en cours…';
 try{
  if(!dr.sentOk){dr.id||=uid();all.forEach((s,n)=>s.id=`${dr.id}/${n}.jpg`);const c=pack(dr);c.cree=c.maj=new Date().toISOString();await db.insert(dr.id,c);dr.sentOk=true}
  let n=0;for(const s of all)if(!s.up){$('fOk').textContent=`Envoi des photos ${++n} sur ${all.length}…`;await assets.upload(s.blob,s.id);s.up=true}
  sent=dr;$('dF').close();dr=null;dirty=false;$('sentN').textContent=full(sent);$('sent').hidden=false;$('sent').scrollIntoView({block:'center'});
 }catch(e){ferr(dr.sentOk?'La fiche est envoyée, mais il reste des photos à envoyer. Vérifiez internet et touchez encore le bouton.':errT(e))}
 busy=false;if(dr){dr.saving=false;$('fOk').disabled=false;$('fOk').textContent=dr.sentOk?'Envoyer les photos restantes':'Envoyer la fiche';if(!dr.sentOk)$('fB').inert=false}else $('fB').inert=false;
}
/* PDF : pages dessinées en images, pour garder l'arabe et les lettres du pulaar */
const W=1240,H=1754,M=80,FT='"Noto Sans","Noto Sans Arabic",sans-serif';
const loadImg=u=>new Promise(r=>{const i=new Image;i.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.drawImage(i,0,0,1,1);x.getImageData(0,0,1,1);r(i)}catch{r(null)}};i.onerror=()=>r(null);i.src=u});
async function mkPdf(title){
 await Promise.all([document.fonts.load('400 20px "Noto Sans"'),document.fonts.load('700 20px "Noto Sans"'),document.fonts.load('400 20px "Noto Sans Arabic"','ب')]).catch(()=>{});
 const logo=set.logo?await loadImg(await media(set.logo).catch(()=>'')):null,pages=[];let c,x,y=0;
 const D={get y(){return y},set y(v){y=v},
  font(s,b){x.font=`${b?700:400} ${s}px ${FT}`},
  wrap(t,w){const out=[];for(const para of String(t??'').split('\n')){let l='';for(let wd of para.split(/\s+/)){while(x.measureText(wd).width>w&&wd.length>1){let n=wd.length;while(n>1&&x.measureText(wd.slice(0,n)).width>w)n--;if(l){out.push(l);l=''}out.push(wd.slice(0,n));wd=wd.slice(n)}const t2=l?l+' '+wd:wd;if(x.measureText(t2).width>w&&l){out.push(l);l=wd}else l=t2}out.push(l)}return out},
  async flush(){if(!c)return;const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));pages.push(new Uint8Array(await b.arrayBuffer()));c=null},
  async page(){await D.flush();c=document.createElement('canvas');c.width=W;c.height=H;x=c.getContext('2d');x.textBaseline='top';x.fillStyle='#fff';x.fillRect(0,0,W,H);
   x.fillStyle='#00573d';x.fillRect(0,0,W,206);x.fillStyle='#ffcf33';x.fillRect(0,206,W,7);let l=M;
   if(logo){const k=150/Math.max(logo.naturalWidth,logo.naturalHeight),w=logo.naturalWidth*k,h=logo.naturalHeight*k;x.save();x.beginPath();x.arc(M+75,103,75,0,7);x.fillStyle='#fff';x.fill();x.clip();x.drawImage(logo,M+75-w/2,103-h/2,w,h);x.restore();l+=175}
   x.fillStyle='#fff';D.font(44,1);x.fillText('TESSEM IDENTITÉ',l,22);x.fillStyle='#ffcf33';D.font(23,1);x.fillText('UN DROIT, UNE IDENTITÉ, UN AVENIR',l,82);
   x.fillStyle='#fff';D.font(21);x.fillText("Initiative communautaire d'accompagnement à l'accès aux documents d'identité.",l,118,W-l-M);D.font(19);x.fillText([title,set.nom,set.tel&&'Tél. '+set.tel,set.annee&&'Année '+set.annee,set.lieu].filter(Boolean).join('   |   '),l,160,W-l-M);
   x.fillStyle='#4d6157';D.font(18);x.fillText('TESSEM IDENTITÉ',M,H-52);x.textAlign='right';x.fillText('Page '+(pages.length+1),W-M,H-52);x.textAlign='left';x.fillStyle='#10231b';y=250},
  async need(h){if(y+h>H-80)await D.page()},
  async h(t,s=28){await D.need(s*2+50);D.font(s,1);x.fillStyle='#00573d';for(const l of D.wrap(t,W-2*M)){x.fillText(l,M,y);y+=s*1.35}y+=8;x.fillStyle='#10231b'},
  async kv(L){const w=(W-2*M-40)/2;L=L.filter(a=>a[1]);for(let i=0;i<L.length;i+=2){D.font(23,1);const p=L.slice(i,i+2).map(([k,v])=>[k,D.wrap(v,w)]),h=30+Math.max(...p.map(a=>a[1].length))*31+12;await D.need(h);p.forEach(([k,v],j)=>{const l=M+j*(w+40);x.fillStyle='#4d6157';D.font(18);x.fillText(k,l,y);x.fillStyle='#10231b';D.font(23,1);v.forEach((s,n)=>x.fillText(s,l,y+26+n*31))});y+=h}},
  async table(cols,data){const T=cols.reduce((a,b)=>a+b[1],0),ws=cols.map(a=>a[1]/T*(W-2*M));
   const head=()=>{x.fillStyle='#e3eee8';x.fillRect(M,y,W-2*M,42);x.fillStyle='#10231b';D.font(19,1);let l=M;cols.forEach((a,i)=>{x.fillText(a[0],l+8,y+8,ws[i]-12);l+=ws[i]});y+=42};
   await D.need(120);head();for(const r of data){if(r.fam){if(y+(r.or?86:46)+90>H-80){await D.page();head()}x.fillStyle=r.or?'#ffcf33':'#00573d';x.fillRect(M,y,W-2*M,40);x.fillStyle=r.or?'#10231b':'#fff';D.font(20,1);x.fillText(r.fam,M+8,y+7,W-2*M-16);x.fillStyle='#10231b';y+=40;continue}D.font(19);const ec=(v,i)=>cols[i][2]?String(v??'').split('\n'):D.wrap(v,ws[i]-16),gr=r.map((v,i)=>Array.isArray(v)?v.map(a=>ec(a,i)):null),hs=[];for(const g of gr)if(g)g.forEach((a,k)=>hs[k]=Math.max(hs[k]||1,a.length));const cs=r.map((v,i)=>gr[i]?gr[i].flatMap((a,k)=>[...a,...Array(hs[k]-a.length).fill('')]):ec(v,i)),h=Math.max(...cs.map(a=>a.length))*26+16;if(y+h>H-80){await D.page();head()}D.font(19);let l=M;cs.forEach((a,i)=>{a.forEach((s,n)=>s&&x.fillText(s,l+8,y+8+n*26,ws[i]-12));l+=ws[i]});y+=h;x.fillStyle='#b9c8bf';x.fillRect(M,y-1,W-2*M,1);x.fillStyle='#10231b'}y+=30},
  async img(s,cap){const i=await loadImg(s.url||await media(s.id).catch(()=>''));D.font(20);if(!i){await D.need(40);x.fillText(cap+' : photo non disponible',M,y);y+=40;return}const k=Math.min((W-2*M)/i.naturalWidth,680/i.naturalHeight),w=i.naturalWidth*k,h=i.naturalHeight*k;await D.need(h+62);D.font(20,1);x.fillText(cap,M,y,W-2*M);x.drawImage(i,M,y+32,w,h);y+=h+62},
  async done(){await D.flush();const en=new TextEncoder,parts=[],off=[];let pos=0;const add=p=>{const b=typeof p==='string'?en.encode(p):p;parts.push(b);pos+=b.length},ob=(n,...p)=>{off[n]=pos;add(n+' 0 obj\n');p.forEach(add);add('\nendobj\n')};
   add('%PDF-1.4\n');const N=pages.length;ob(1,'<</Type/Catalog/Pages 2 0 R>>');ob(2,`<</Type/Pages/Count ${N}/Kids[${pages.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
   pages.forEach((p,i)=>{const n=3+i*3,s='q 595.28 0 0 841.89 0 0 cm /I Do Q';ob(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${n+2} 0 R>>>>/Contents ${n+1} 0 R>>`);ob(n+1,`<</Length ${s.length}>>stream\n${s}\nendstream`);ob(n+2,`<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.length}>>stream\n`,p,'\nendstream')});
   const at=pos,n=3+N*3;add(`xref\n0 ${n}\n0000000000 65535 f \n`+off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer<</Size ${n}/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}};
 await D.page();return D}
async function fiche(D,r,im){
 await D.h(full(r),36);await D.kv([['Situation',sitR(r)],['Papiers qui manquent',(r.manque||[]).join(', ')]]);
 for(const[t,L]of F[r.type]){const v=L.map(([k,l])=>[k==='annee'?'Année de naissance approximative':l.replace(' (facultatif)',''),k==='sexe'?({G:'Masculin',F:'Féminin'})[r.sexe?.[0]]:/^(naissance|expire)$/.test(k)?dfr(r[k])+(k==='naissance'&&r[k]?` (${age(r)})`:''):r[k]]);if(v.some(a=>a[1])){D.y+=8;await D.h(t.replace('’',"'"));await D.kv(v)}}
 if(r.type==='personne'&&r.docs?.length){D.y+=8;await D.h('Documents pour la justification');await D.table([['Document',50],['Numéro',50]],r.docs.map(d=>[d.t,d.t===DOCS[0]?r.nni:d.n]))}
 const cp=cplR(r);if(cp){D.y+=8;await D.h('Couple (certificat de mariage)');await D.table([['Lien',14],['Nom complet',36],['Nationalité',20],['Carte d’identité nationale',30]],[['Époux',cp.h],['Épouse',cp.f]].map(([l,p])=>[cp.ep?l:AC,p.nom||AC,p.nat,p.pi==='Oui'?p.nni||AC:p.nni?'Reçu : '+p.nni:'Sans carte']))}
 if(r.type==='enfant'||r.proches?.length){const E=r.type==='enfant'?r:undefined;D.y+=8;await D.h(E?'Justificatifs des proches':'Proche qui la justifie');const PP=E?avecPere(r):r.proches;if(PP?.length)await D.table([['Lien',9],['Nom complet',26],['Nationalité',18],['Pièce',18],['Numéro',17],['NNI ou carte',18],['Téléphone',14]],PP.map(p=>[p.lien,nomJ(p,E),natJ(p,E),p.piece,p.numero,p.nni||(E&&p.lien==='Père'?AC:''),telJ(p,E)]));else await D.kv([['Proches','Aucun justificatif enregistré']])}
 if(r.obs){D.y+=8;await D.h('Observations');await D.kv([['Note',r.obs]])}
 if(r.declarant){D.y+=8;await D.h('Fiche remplie par');await D.kv([['Nom',r.declarant],['Téléphone',r.declTel]])}
 if(im){for(const s of r.scans||[])await D.img(s,(r.type==='enfant'?"Pièce de l'enfant : ":'Pièce : ')+full(r));for(const p of r.proches||[])for(const s of p.scans||[])await D.img(s,`${p.lien} : ${p.nom||'nom non précisé'}${p.piece?', '+p.piece:''}`)}}
// Nom du proche ; s'il manque : 1) une autre fiche qui porte le même NNI ; 2) pour le père, le 2e et le 3e mot du nom de l'enfant
// (prénom, prénom du père, nom de famille). Entre frères et sœurs, l'écriture la plus fréquente est gardée.
const dePere=r=>{const m=full(r).trim().split(/\s+/);return m.length===3?m[1]+' '+m[2]:''};
function nomJ(p,r){
 if(p.nom)return p.nom;
 if(p.nni){const n=rows.filter(x=>x.type==='personne'&&x.nni===p.nni).map(full)[0]||rows.flatMap(x=>x.proches||[]).find(q=>q.nni===p.nni&&q.nom)?.nom;if(n)return n}
 if(p.lien!=='Père'||!r)return'';
 const c={};for(const x of rows)if(x.type==='enfant'&&p.nni&&x.proches.some(q=>q.lien==='Père'&&q.nni===p.nni)){const d=dePere(x);if(d)c[d]=(c[d]||0)+1}
 return Object.entries(c).sort((a,b)=>b[1]-a[1])[0]?.[0]||dePere(r)}
// Nationalité du proche ; s'il en manque une, on reprend celle d'une autre fiche qui porte le même numéro
const natJ=(p,r)=>p?.nat||(p?.nni&&(rows.flatMap(x=>x.proches||[]).find(q=>q.nni===p.nni&&q.nat)?.nat||rows.find(x=>x.type==='personne'&&x.nni===p.nni&&x.nat)?.nat))||r?.nat||'';
// Personne : le proche qui la justifie (lien, nom, nationalité, numéro) ; les anciennes fiches n'ont qu'un nom
const justP=r=>(r.proches||[]).map(p=>{const n=natJ(p);return[p.lien+(nomJ(p)?' : '+nomJ(p):''),n,p.nni?'NNI '+p.nni:'',telJ(p)?'Tél. '+telJ(p):''].filter(Boolean).join('\n')}).join('\n')||r.garant||'';
const natR=r=>r.type==='enfant'?natJ(r.proches?.[0],r):r.nat||'';
/* Familles : deux fiches sont de la même famille si elles ont le même numéro (celui d'un proche, ou celui de la personne elle-même),
   ou le même proche écrit avec son nom complet quand l'un des deux numéros manque. Un nom de famille identique ne suffit pas. */
const cN=t=>norm(t).replace(/[^\p{L}\d]+/gu,' ').trim();
function familles(){
 const up={},rac=i=>{while(up[i]!==i)i=up[i];return i},un=(a,b)=>{up[rac(a)]=rac(b)},num={},noms={};
 for(const r of rows)up[r.id]=r.id;
 for(const r of rows){const g=(r.proches||[]).map(p=>[p.nni,p.nom]);if(r.type==='personne'){g.push([r.nni,full(r)]);if(r.garant)g.push(['',r.garant]);const c=cplR(r);if(c?.b.nom)g.push([c.b.nni,c.b.nom])}
  for(const[n,m]of g){const k=String(n||'').replace(/\s/g,''),c=cN(m);if(k){if(num[k])un(r.id,num[k]);else num[k]=r.id}if(c.split(' ').length>2)(noms[c]||=[]).push([k,r.id])}}
 for(const L of Object.values(noms)){const ks=new Set(L.map(a=>a[0]).filter(Boolean));if(ks.size<2)for(const a of L)un(a[1],L[0][1])}
 const G={};for(const r of rows)(G[rac(r.id)]||=[]).push(r);
 const F=Object.values(G).map(L=>{const pa={'Père':{},'Mère':{}},au={};
  for(const r of L)for(const p of r.proches||[]){const n=nomJ(p,r.type==='enfant'?r:undefined);if(n)(r.type==='enfant'&&pa[p.lien]||au)[p.nni||cN(n)]||=n}
  const u=o=>{const v=[];for(const n of Object.values(o))if(!v.some(a=>cN(a)===cN(n)))v.push(n);return v};
  // un parent sans numéro (nom déduit de celui de l'enfant) ne sert que si aucun autre n'est connu
  const par=o=>{const a=Object.entries(o).filter(([k])=>/\d{5}/.test(k));return u(a.length?Object.fromEntries(a):o)};
  const T=[...par(pa['Père']),...par(pa['Mère'])],cp=L.map(cplR).find(c=>c?.b.nom),N=T.length?T:cp?[cp.h.nom,cp.f.nom]:u(au),sur=L.some(r=>r.type==='personne'?(r.proches||[]).length||r.garant||cplR(r)?.b.nom:(r.proches||[]).some(p=>p.nni||p.nom))||L.length>1;
  const nom=N.length?N.join(' et '):full([...L].sort((a,b)=>(a.type==='enfant')-(b.type==='enfant'))[0]);
  // Père sénégalais et mère mauritanienne, chez un même enfant : famille classée à part
  const mix=L.some(r=>{if(r.type!=='enfant'){const c=cplR(r);return!!c?.ep&&c.h.nat.startsWith('S')&&c.f.nat.startsWith('M')}const P=avecPere(r),a=(l,n)=>P.some(p=>p.lien===l&&natJ(p).startsWith(n));return a('Père','S')&&a('Mère','M')});
  return{L,sur,mix,nom,cle:cN(nom.split(' et ')[0]).split(' ').at(-1)+' '+cN(nom)}});
 // Fiche sans aucun proche connu : un père ou une mère de famille forme sa famille, même seul ; les autres sont réunis par le nom de leur père (le nom sans le prénom)
 const Y={};for(const r of F.filter(f=>!f.sur).flatMap(f=>f.L)){const w=full(r).trim().split(/\s+/),n=!epRole(r)&&w.length>2?w.slice(1).join(' '):full(r).trim().replace(/\s+/g,' '),k=(epRole(r)?r.id+' ':'')+cN(n);(Y[k]||={L:[],sur:true,mix:false,nom:n,cle:cN(n).split(' ').at(-1)+' '+cN(n)}).L.push(r)}
 const S=[...F.filter(f=>f.sur),...Object.values(Y)].sort((a,b)=>a.mix-b.mix||a.cle.localeCompare(b.cle,'fr'));
 const o=r=>r.type==='enfant'?1:r.role==='Père de famille'||r.role==='Mère de famille'?-1:0;
 for(const f of S){f.L.sort((a,b)=>o(a)-o(b)||full(a).localeCompare(full(b),'fr'));f.t='Famille '+f.nom}
 return S}
// Garde seulement les fiches choisies (type, nationalité, village), dans l'ordre des familles
const parFam=L=>{const s=new Set(L.map(r=>r.id));return familles().map(f=>({...f,L:f.L.filter(r=>s.has(r.id))})).filter(f=>f.L.length)};
const MIX='Père sénégalais et mère mauritanienne';
const COLE=[['N°',4],['Nom de l’enfant',20],['Justifié par',20],['Sa nationalité',16,1],['Lien',7],['NNI ou n° carte',16,1],['Téléphone',14,1],['Situation',17]],COLP=[['N°',5],['Nom complet',18],['Nationalité',18,1],['Rôle',10],['Téléphone',15,1],['Justifié par',22],['Documents de justification',24],['Situation',22]];
// Téléphone d'un proche ; s'il manque, celui d'une autre fiche qui porte le même NNI, sinon celui du responsable de l'enfant
const telJ=(p,r)=>p.tel||(p.nni&&(rows.flatMap(x=>x.proches||[]).find(q=>q.nni===p.nni&&q.tel)?.tel||rows.find(x=>x.type==='personne'&&x.nni===p.nni&&x.tel)?.tel))||(r?.tel&&r.proches?.[0]?.nni&&r.proches[0].nni===p.nni?r.tel:'')||'';
const telP=r=>r.tel||(r.nni&&rows.flatMap(x=>x.proches||[]).find(q=>q.nni===r.nni&&q.tel)?.tel)||'-';
const ligne=(r,i)=>{if(r.type==='personne')return[i,full(r),r.nat||'-',r.role,telP(r),justP(r)||'-',docsR(r).join('\n')||'Aucun',sitR(r)];const P=avecPere(r);return[i,full(r),P.map(p=>nomJ(p,r)||'-'),P.map(p=>natJ(p,r)||'-'),P.map(p=>p.lien),P.map(p=>p.nni||(p.lien==='Père'?AC:'-')),P.map(p=>telJ(p,r)||'-'),sitR(r)]};
// Enfant dans le PDF : le père y figure toujours. Son numéro manquant est repris d'un frère ou d'une sœur sûrs :
// même numéro de mère et même père dans le nom (les deux derniers mots). Sinon, il est marqué « À compléter ».
const AC='À compléter';
function avecPere(r){const P=(r.proches||[]).map(p=>({...p})),pe=P.filter(p=>p.lien==='Père');
 const bon=pe.find(p=>p.nni);if(bon){bon.nom||=pe.find(p=>p.nom)?.nom||'';return P.filter(p=>p.lien!=='Père'||p.nni||p.numero)}
 const np=x=>{const m=cN(full(x)).split(' ');return m.length>2?m.slice(-2).join(' '):''},me=P.filter(p=>p.lien==='Mère'&&p.nni).map(p=>p.nni),d=np(r),c=new Map,na=new Set,te=new Set;
 if(me.length&&d)for(const x of rows)if(x.type==='enfant'&&x.id!==r.id&&np(x)===d&&x.proches.some(q=>q.lien==='Mère'&&me.includes(q.nni)))for(const q of x.proches)if(q.lien==='Père'){if(q.nni)c.set(q.nni,q);if(q.nat)na.add(q.nat);if(q.tel)te.add(q.tel)}
 const t=c.size===1?[...c.values()][0]:null,p=pe[0]||{lien:'Père',scans:[]};if(!pe.length)P.push(p);
 if(t){p.nni=t.nni;p.nom||=nomJ(t,r);p.nat||=natJ(t)}
 if(na.size===1)p.nat||=[...na][0];if(te.size===1)p.tel||=[...te][0];
 return P}
async function liste(D,t,L){await D.h(`${t} (${L.length})`,32);if(!L.length)return D.kv([['Résultat','Aucune fiche']]);let i=0;
 await D.table(L[0].type==='enfant'?COLE:COLP,parFam(L).flatMap((f,k,A)=>[...(f.mix&&!A[k-1]?.mix?[{fam:MIX+' : '+A.filter(a=>a.mix).length+' famille(s)',or:1}]:[]),{fam:`${f.t} (${f.L.length})`},...f.L.map(r=>ligne(r,++i))]))}
async function couples(D,P){const vu=new Set,C=P.map(r=>[r,cplR(r)]).filter(([r,c])=>{if(!c)return false;if(!c.b.nom)return true;const k=[cN(c.h.nom),cN(c.f.nom)].sort().join('|');return!vu.has(k)&&vu.add(k)});
 await D.h(`Couples demandant un certificat de mariage (${C.length})`,32);if(!C.length)return D.kv([['Résultat','Aucune demande de certificat de mariage']]);
 const ci=p=>p.pi==='Oui'?p.nni||AC:p.nni?'Reçu : '+p.nni:'Sans carte',n=p=>p.nom||AC,t=p=>p.tel||'-';
 await D.table([['N°',5],['Lien',11],['Nom complet',30],['Nationalité',17,1],['Carte d’identité nationale',24,1],['Téléphone',15,1],['Papiers',21]],C.map(([r,c],i)=>[i+1,c.ep?['Époux','Épouse']:['À préciser','À préciser'],[n(c.h),n(c.f)],[c.h.nat||'-',c.f.nat||'-'],[ci(c.h),ci(c.f)],[t(c.h),t(c.f)],[c.h,c.f].every(p=>p.pi==='Oui'&&p.nni)?'Complets':'À compléter']))}
async function listeFam(D,L){const S=parFam(L),n=S.length,nb=(a,t)=>a+' '+t+(a>1?'s':''),q=(M,t)=>M.filter(r=>r.type===t);
 await D.h('Recensement par famille',32);if(!L.length)return D.kv([['Résultat','Aucune fiche']]);
 await D.kv([['Familles',String(n)],...(S.some(f=>f.mix)?[[MIX,nb(S.filter(f=>f.mix).length,'famille')+', à part']]:[]),['Recensés',nb(q(L,'enfant').length,'enfant')+', '+nb(q(L,'personne').length,'personne')]]);let i=0;
 let av=false;for(const f of S){if(f.mix&&!av){await D.page();const m=S.filter(a=>a.mix);await D.h(`${MIX} (${nb(m.length,'famille')}, ${nb(m.flatMap(a=>a.L).length,'recensé')})`,30)}av=f.mix;D.y+=6;await D.need(270);await D.h(`${f.t} (${f.L.length})`,26);for(const[t,C]of[['personne',COLP],['enfant',COLE]]){const M=q(f.L,t);if(M.length){await D.table(C,M.map(r=>ligne(r,++i)));D.y-=12}}}D.y+=12}
const fn=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\d]+/gu,' ').trim().replace(/ /g,'_')+'.pdf';
async function saveF(D,name){const b=await D.done();if(!dl)return 'Le téléchargement n’est pas disponible ici.';
 try{await dl.save({filename:fn(name),data:b});return 'PDF prêt.'}catch(e){return e?.code==='declined'?'Téléchargement annulé.':e?.code==='host_unavailable'?'Ouvrez la page dans Chrome pour enregistrer le fichier.':'Le PDF n’a pas pu être enregistré. Réessayez.'}}
async function onePdf(b){const r=dr;b.disabled=true;b.textContent='Préparation…';let t;try{const D=await mkPdf('Fiche de recensement');await fiche(D,r,true);t=await saveF(D,'Fiche '+full(r))}catch{t='Le PDF n’a pas pu être créé.'}b.disabled=false;b.textContent='Fiche en PDF';if(dr===r)ferr(t==='PDF prêt.'?'':t)}
if(!PUB){$('bPdf').onclick=()=>{$('pV').innerHTML='<option value="">Tous les villages</option>'+[...new Set(rows.map(r=>(r.village||'').trim()).filter(Boolean))].sort().map(v=>`<option>${esc(v)}</option>`).join('');$('pS').textContent=loaded?'':'Les fiches ne sont pas encore chargées.';$('dP').showModal()};
$('dP').addEventListener('click',async e=>{const k=e.target.dataset.pdf;if(!k||!loaded)return;const B=[...$('dP').querySelectorAll('[data-pdf]')];B.forEach(b=>b.disabled=true);
 const v=$('pV').value,na=$('pN').value,g=t=>rows.filter(r=>r.type===t&&(!na||natR(r)===na)&&(!v||(r.village||'').trim()===v)).sort((a,b)=>full(a).localeCompare(full(b),'fr')),E=g('enfant'),P=g('personne'),S=t=>$('pS').textContent=t;S('Préparation du PDF…');
 try{const D=await mkPdf(({le:'Liste des enfants',lp:'Liste des personnes',ma:'Certificats de mariage',fa:'Liste par famille',all:'Liste par famille et dossiers'})[k]+(na?', '+na:'')+(v?', '+v:''));if(k==='le')await liste(D,'Enfants recensés',E);else if(k==='lp')await liste(D,'Personnes recensées',P);else if(k==='ma')await couples(D,P);else await listeFam(D,[...E,...P]);
  if(k==='all'){let n=0;for(const r of parFam([...E,...P]).flatMap(f=>f.L)){S(`Fiche ${++n} sur ${E.length+P.length}…`);await D.page();await fiche(D,r,$('pI').checked)}}
  S(await saveF(D,'TESSEM IDENTITE '+({le:'Liste enfants',lp:'Liste personnes',ma:'Certificats de mariage',fa:'Par famille',all:'Complet'})[k]+(na?' '+na.replace(/\(.*/,''):'')+(v?' '+v:'')))}catch{S('Le PDF n’a pas pu être créé. Réessayez sans les photos.')}
 B.forEach(b=>b.disabled=false)});

}
/* Réglages */
const sl=async()=>{const u=logoNew?.url||(set.logo?await media(set.logo).catch(()=>''):'');$('sLogo').innerHTML=u?`<img src="${esc(u)}" alt="Logo" style="object-fit:contain">`:''};
if(!PUB){$('bSet').onclick=()=>{logoNew=null;for(const k of['nom','tel','annee','lieu'])$('s_'+k).value=set[k]||'';$('sE').textContent='';sl();$('dS').showModal()};
$('s_logo').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const b=await shrink(f,500);logoNew={blob:b,url:URL.createObjectURL(b)};sl()}catch{$('sE').textContent='Cette image ne s’ouvre pas.'}};
$('sOk').onclick=async()=>{if(!db)return $('sE').textContent='Base de données indisponible.';$('sOk').disabled=true;try{const n={...set},old=set.logo;for(const k of['nom','tel','annee','lieu'])n[k]=$('s_'+k).value.trim();if(logoNew&&assets)n.logo=(await assets.upload(logoNew.blob)).id;await db.setReglages(n);set=n;if(old&&old!==n.logo)assets?.delete(old).catch(()=>{});$('dS').close();say('Réglages enregistrés.')}catch(e){$('sE').textContent=errT(e)}$('sOk').disabled=false};

}
/* Démarrage */
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
if(!PUB){document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;filt();draw()});
$('q').oninput=$('fS').onchange=draw;
$('bAdd').onclick=()=>{say();const d=blank(tab),l=[...rows].sort((a,b)=>(b.cree||'').localeCompare(a.cree||''))[0];if(l)ADR.forEach(([k])=>d[k]=l[k]||'');open(d)};
$('list').onclick=async e=>{const n=e.target.closest('[data-nat]');
 if(n){const r=rows.find(x=>x.id===n.dataset.r);if(!r||busy)return;busy=true;n.parentNode.querySelectorAll('button').forEach(x=>x.disabled=true);
  try{const c=pack(clone(r));const na=n.dataset.nat==='M'?'Mauritanien(ne)':'Sénégalais(e)';if(r.type==='enfant')c.proches[0].nat=na;else c.nat=na;c.maj=new Date().toISOString();await db.save(r.id,c);say(`${r.type==='enfant'?(nomJ(r.proches[0],r)||r.proches[0].lien+' de '+full(r)):full(r)} : ${na}.`)}catch(x){say(errT(x));draw()}busy=false;return}
 const b=e.target.closest('[data-id]');if(b){say();open(clone(rows.find(r=>r.id===b.dataset.id)))}};
filt();draw();
}
/*BOOT*/
const U='https://ioamdolgiwtfqircaxgk.supabase.co',K='sb_publishable_Q6ucwmpsAd13WWsSqD5Bzw_rfNHjq8h',SK='recensement_session';
let ses=null;
const store=v=>{ses=v;try{v?localStorage.setItem(SK,JSON.stringify(v)):localStorage.removeItem(SK)}catch{}};
async function auth(kind,body){const r=await fetch(`${U}/auth/v1/token?grant_type=${kind}`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!r.ok)throw{code:r.status<500?'refus':'net'};const d=await r.json();store({at:d.access_token,rt:d.refresh_token,exp:Date.now()+(d.expires_in-60)*1000})}
// Deux onglets ouverts partagent la même session : un seul la renouvelle, l'autre reprend le résultat
const relire=()=>{try{const v=JSON.parse(localStorage.getItem(SK));if(v?.at)ses=v}catch{}};
const renouveler=async()=>{const f=async()=>{relire();if(Date.now()<=ses.exp)return;const rt=ses.rt;try{await auth('refresh_token',{refresh_token:rt})}catch(e){relire();if(ses?.rt===rt||Date.now()>ses.exp)throw e}};
 return navigator.locks?navigator.locks.request('recensement_session',f):f()};
let ren=null;const token=async()=>{if(!ses)return K;if(Date.now()>ses.exp)await(ren||=renouveler().finally(()=>ren=null));return ses.at};
async function api(path,o={}){const t=await token(),r=await fetch(U+path,{...o,headers:{apikey:K,Authorization:'Bearer '+t,...(typeof o.body==='string'?{'Content-Type':'application/json'}:{}),...o.headers}});
 if(!r.ok){const m=await r.text();throw{code:/recensement_quota/.test(m)?'plein':r.status===401||r.status===403?'refus':'net',status:r.status,m}}return r}

/* Une fiche reçue du public peut contenir n'importe quoi : on ne garde que des textes et des listes propres */
const txt=v=>typeof v==='string'||typeof v==='number'?String(v).slice(0,2000):'';
const scl=v=>(Array.isArray(v)?v:[]).filter(s=>s&&/^[0-9a-f-]{36}\/\d{1,2}\.jpg$/.test(s.id)).slice(0,20).map(s=>({id:s.id}));
function clean(row){const d=row.data||{},r={};for(const k in d)if(!['scans','proches','manque','docs','conj'].includes(k))r[k]=txt(d[k]);
 r.scans=scl(d.scans);r.manque=(Array.isArray(d.manque)?d.manque:[]).filter(m=>MANQ.includes(m));
 r.proches=(Array.isArray(d.proches)?d.proches:[]).slice(0,20).filter(p=>p&&typeof p==='object').map(p=>({...Object.fromEntries(PF.map(([k])=>[k,txt(p[k])])),scans:scl(p.scans)}));
 r.docs=(Array.isArray(d.docs)?d.docs:[]).slice(0,10).filter(x=>x&&typeof x==='object'&&txt(x.t)).map(x=>({t:txt(x.t).slice(0,80),n:txt(x.n).slice(0,80)}));
 if(d.conj&&typeof d.conj==='object')r.conj=Object.fromEntries([CE,...CF].map(([k])=>[k,txt(d.conj[k]).slice(0,120)]));
 r.type=row.type;r.id=row.id;if(r.type==='personne'){r.pi=r.pi==='Oui'?'Oui':'Non';r.situation=sitP(r)}else if(!SIT.enfant.includes(r.situation))r.situation='Sans papiers';r.cree=row.cree_le||r.cree;return r}

// Nationalité d'un parent remplie ou corrigée : la même est écrite chez les frères et sœurs qui ont le même numéro de ce parent
async function famille(id,d){const av=rows.find(r=>r.id===id);
 for(const p of d.proches||[]){if(!p.nni||!p.nat||av?.proches.some(q=>q.nni===p.nni&&q.nat===p.nat))continue;
  for(const r of rows){if(r.id===id||r.type!=='enfant'||!r.proches.some(q=>q.nni===p.nni&&q.nat!==p.nat))continue;
   const c=pack(clone(r));c.proches.forEach(q=>{if(q.nni===p.nni)q.nat=p.nat});await api(`${T}?id=eq.${r.id}`,{method:'PATCH',headers:{Prefer:'return=minimal'},body:J({data:c})})}}}

const J=JSON.stringify,T='/rest/v1/recensement_fiches';
db={
 insert:(id,d)=>api(T,{method:'POST',headers:{Prefer:'return=minimal'},body:J({id,type:d.type,data:d})}).catch(e=>{if(e.status!==409)throw e}),
 async save(id,d){const old=rows.some(r=>r.id===id);await(old?api(`${T}?id=eq.${id}`,{method:'PATCH',headers:{Prefer:'return=minimal'},body:J({data:d})}):this.insert(id,d));if(old)try{await famille(id,d)}finally{await charger()}else await charger()},
 // Plusieurs fiches corrigées ensemble, un seul rechargement
 async lot(L){try{for(const[id,d]of L)await api(`${T}?id=eq.${id}`,{method:'PATCH',headers:{Prefer:'return=minimal'},body:J({data:d})})}finally{await charger()}},
 async remove(id){await api(`${T}?id=eq.${id}`,{method:'DELETE'});rows=rows.filter(r=>r.id!==id);draw()},
 setReglages:d=>api('/rest/v1/recensement_reglages',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:J({id:'app',data:d})})};
const cache=new Map,O='/storage/v1/object/';
assets={
 async upload(b,id=uid()+'/0.jpg'){for(let n=0;;n++)try{await api(O+'recensement/'+id,{method:'POST',headers:{'Content-Type':'image/jpeg'},body:b});return{id}}catch(e){if(/Duplicate|already exists/i.test(e.m||''))return{id};if(n>1||e.code==='refus')throw e;await new Promise(r=>setTimeout(r,1500))}},
 delete:id=>api(O+'recensement',{method:'DELETE',body:J({prefixes:[id]})}),
 url(id){if(!cache.has(id)){const p=api(O+'authenticated/recensement/'+id).then(r=>r.blob()).then(b=>URL.createObjectURL(b));p.catch(()=>cache.delete(id));cache.set(id,p)}return cache.get(id)}};
dl={async save({filename,data}){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}};

/* Lecture d'une pièce dans le navigateur, sans envoyer la photo ailleurs */
const cap=s=>s.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()).trim();
const iso=(j,m,a)=>{j=+j;m=+m;a=+a;const d=new Date(a,m-1,j);return a>1900&&a<2100&&d.getMonth()===m-1&&d.getDate()===j?`${a}-${String(m).padStart(2,'0')}-${String(j).padStart(2,'0')}`:''};
const cle=s=>[...s].reduce((t,c,i)=>t+(c==='<'?0:/\d/.test(c)?+c:c.charCodeAt(0)-55)*[7,3,1][i%3],0)%10;
function lire(text){
 const v={},L=text.split('\n').map(l=>l.replace(/[\u0600-\u06ff|]+/g,' ').replace(/\s+/g,' ').trim()).filter(Boolean);
 // Bande lisible par machine (bas du passeport, dos de la carte)
 const Z=L.map(l=>l.toUpperCase().replace(/\s/g,'').replace(/«/g,'<<')).filter(l=>l.length>=26&&/^[A-Z0-9<]+$/.test(l)&&l.includes('<'));
 const dz=(s,fut)=>{const d=s.slice(0,6).replace(/O/g,'0');if(!/^\d{6}$/.test(d)||String(cle(d))!==s[6])return'';let a=2000+ +d.slice(0,2);if(!fut&&a>new Date().getFullYear())a-=100;return iso(d.slice(4),d.slice(2,4),a)};
 for(const l of Z){let m;
  if(m=l.match(/^P[A-Z<][A-Z]{3}([A-Z]+(?:<[A-Z]+)*)<<([A-Z]+(?:<[A-Z]+)*)/)){v.nom=cap(m[1].replace(/</g,' '));v.prenom=cap(m[2].replace(/</g,' '));v.piece='Passeport'}
  else if(m=l.match(/^([A-Z]+(?:<[A-Z]+)*)<<([A-Z]+(?:<[A-Z]+)*)<*$/)){v.nom||=cap(m[1].replace(/</g,' '));v.prenom||=cap(m[2].replace(/</g,' '))}
  if(m=l.match(/^([A-Z0-9<]{9})(\d)[A-Z]{3}(\d{7})([MF<])(\d{7})/)){const b=dz(m[3]);if(b){v.naissance=b;v.sexe=m[4];v.expire=dz(m[5],1);if(String(cle(m[1]))===m[2])v.numero=m[1].replace(/</g,'')}}
  else if(m=l.match(/^([\dO]{7})([MF<])([\dO]{7})/)){const b=dz(m[1]);if(b){v.naissance=b;v.sexe=m[2];v.expire=dz(m[3],1)}}
  if(m=l.match(/^[IAC][A-Z<][A-Z]{3}([A-Z0-9<]{9})(\d)/))if(String(cle(m[1]))===m[2])v.numero=m[1].replace(/</g,'')}
 // Libellés imprimés
 const lab=/^(pr[ée]noms?|noms?\b|date|lieu|sexe|n[ée]e?\b|nationalit|signature|profession|adresse|p[èe]re|m[èe]re|fils|fille|num[ée]ro|n[°ºo]|r[ée]publique|carte|passeport|extrait|minist|expir|valable|d[ée]livr)/i;
 const val=re=>{for(let i=0;i<L.length;i++){const m=L[i].match(re);if(!m)continue;const ok=s=>s&&/[\p{L}\d]{2}/u.test(s)&&!lab.test(s);let a=L[i].slice(m.index+m[0].length).replace(/^[^\p{L}\d]+/u,'').replace(/\s*[\/(].*$/,'').trim();if(ok(a))return a;a=(L[i+1]||'').replace(/^[^\p{L}\d]+/u,'').trim();if(ok(a))return a}return''};
 const nomv=re=>{const a=val(re).replace(/[^\p{L}\s'’-]/gu,' ').replace(/\s+/g,' ').trim();return a.length>1&&a.length<60?cap(a):''};
 const dat=re=>{for(let i=0;i<L.length;i++)if(re.test(L[i])){const m=(L[i].slice(L[i].search(re))+' '+(L[i+1]||'')).match(/(\d{1,2})\s?[\/.\-]\s?(\d{1,2})\s?[\/.\-]\s?(\d{4})/);if(m){const d=iso(m[1],m[2],m[3]);if(d)return d}}return''};
 v.prenom||=nomv(/^\W*pr[ée]noms?\b/i);v.nom||=nomv(/^\W*noms?(\s+de\s+famille)?\b(?!\s*(du|de la|et|complet))/i);
 v.pere=nomv(/(nom\s+du\s+p[èe]re|^\W*p[èe]re|\bfils de|\bfille de)\b/i);v.mere=nomv(/(nom\s+de\s+la\s+m[èe]re|^\W*m[èe]re|\bet de)\b/i);
 v.lieuN=nomv(/lieu\s+(de|et date de)\s+naissance/i);v.naissance||=dat(/date\s+(de|et lieu de)\s+naissance|\bn[ée]\(?e?\)?\s+le/i);v.expire||=dat(/expir|valable\s+jusqu/i);
 if(!v.naissance){const m=L.join('\n').match(/n[ée]\(?e?\)?\s+(?:vers|en)\s+(\d{4})/i);if(m)v.annee=m[1]}
 if(!/^[MF]$/.test(v.sexe||'')){const m=text.match(/sexe\W{0,6}(M|F)/i);v.sexe=m?m[1].toUpperCase():''}
 const n=[...new Set(L.filter(l=>!/<</.test(l)).flatMap(l=>l.replace(/(\d)\s(?=\d)/g,'$1').match(/(?<!\d)\d{10}(?!\d)/g)||[]))];if(n.length===1)v.nni=n[0];
 v.piece||=/passeport/i.test(text)?'Passeport':/carte\s+nationale|carte\s+d.identit/i.test(text)?"Carte nationale d'identité":/extrait|acte\s+de\s+naissance/i.test(text)?'Extrait de naissance':/certificat\s+de\s+nationalit/i.test(text)?'Certificat de nationalité':/carte\s+de\s+s[ée]jour/i.test(text)?'Carte de séjour':'';
 return v}
window.lirePiece=lire;
let wk=null;
const ocr=stat=>wk||=(async()=>{try{if(!window.Tesseract)await new Promise((r,j)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=r;s.onerror=j;document.head.append(s)});return await Tesseract.createWorker('fra',1,{logger:m=>ocr.on?.(m)})}catch{wk=null;throw{code:'charge'}}})();
async function gris(b){const i=await createImageBitmap(b),k=Math.min(2,2000/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;const x=c.getContext('2d');x.drawImage(i,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let n=0;n<p.length;n+=4)p[n]=p[n+1]=p[n+2]=p[n]*.3+p[n+1]*.59+p[n+2]*.11;x.putImageData(d,0,0);return c}
sample={limits:async()=>({images:{maxCount:4}}),async json({images,stat}){stat('Chargement du lecteur… La première fois peut prendre une minute.');ocr.on=m=>{if(m.status==='recognizing text')stat(`Lecture de la pièce… ${Math.round(m.progress*100)} %`)};const w=await ocr();let t='';for(const b of images)t+=(await w.recognize(await gris(b))).data.text+'\n';return lire(t)}};

if(PUB){
 document.querySelectorAll('[data-new]').forEach(b=>b.onclick=()=>{const d=blank(b.dataset.new);if(sent)for(const k of[...ADR.map(a=>a[0]),'declarant','declTel'])d[k]=sent[k]||'';open(d)});
 $('sentP').onclick=async e=>{const b=e.target;b.disabled=true;b.textContent='Préparation…';try{const D=await mkPdf('Fiche de recensement');await fiche(D,sent,true);b.textContent=await saveF(D,'Fiche '+full(sent))}catch{b.textContent='Le PDF n’a pas pu être créé'}b.disabled=false;setTimeout(()=>b.textContent='Télécharger cette fiche en PDF',3000)};
 addEventListener('beforeunload',e=>{if(dr&&dirty)e.preventDefault()});
 // Vérification du lecteur avec une carte fictive : ajouter #essai à l'adresse
 if(location.hash==='#essai'){const c=document.createElement('canvas');c.width=1000;c.height=620;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1000,620);x.fillStyle='#000';x.font='34px Arial';["CARTE NATIONALE D'IDENTITÉ",'Nom : EXEMPLE','Prénom : AMADOU','Date de naissance : 05/03/1980','Lieu de naissance : KAEDI','Sexe : M','NNI : 0123456789'].forEach((t,i)=>x.fillText(t,60,80+i*75));open(blank('personne'));c.toBlob(b=>importer([b],-1))}
}else{
 const vue=on=>{$('login').hidden=on;$('app').hidden=!on;$('neufMdp').hidden=true};
 const montre=(b,...I)=>b.onclick=()=>{const v=I[0].type==='password';I.forEach(i=>i.type=v?'text':'password');b.textContent=v?'Cacher':'Afficher'};
 montre($('lV'),$('lP'));montre($('nV'),$('nA'),$('nB'));
 // Mot de passe oublié : le lien reçu par e-mail ramène ici, ou son adresse est collée dans la case
 let cle='';
 const lien=t=>{const h=new URLSearchParams((t.split('#')[1]||'').trim());if(h.get('type')==='recovery'&&h.get('access_token')){cle=h.get('access_token');$('login').hidden=$('app').hidden=true;$('neufMdp').hidden=false;$('nE').textContent='';return true}
  if(h.get('error')||h.get('error_code')){$('lE').textContent='Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.'}return false};
 $('lO').onclick=async()=>{const m=$('lM').value.trim(),b=$('lO');if(!$('lM').checkValidity()||!m){$('lE').textContent='Écrivez d’abord votre adresse e-mail.';return $('lM').focus()}
  b.disabled=true;$('lE').textContent='';try{const r=await fetch(`${U}/auth/v1/recover?redirect_to=${encodeURIComponent(location.origin+location.pathname)}`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:m})});
   if(!r.ok)throw r.status;$('oubli').hidden=false}catch(x){$('lE').textContent=x===429?'Trop de demandes. Attendez une heure puis réessayez.':'L’e-mail n’a pas pu partir. Vérifiez internet puis réessayez.'}b.disabled=false};
 $('lC').oninput=()=>{const v=$('lC').value;if(v.includes('#')){const ok=lien(v);$('lC').value='';if(!ok&&!$('lE').textContent)$('lE').textContent='Cette adresse n’est pas la bonne. Copiez toute l’adresse de la page ouverte depuis l’e-mail.'}};
 $('neufMdp').onsubmit=async e=>{e.preventDefault();const a=$('nA').value,E=t=>$('nE').textContent=t;if(a.length<8)return E('Choisissez au moins 8 caractères.');if(a!==$('nB').value)return E('Les deux mots de passe sont différents.');
  $('nO').disabled=true;E('');try{const r=await fetch(U+'/auth/v1/user',{method:'PUT',headers:{apikey:K,Authorization:'Bearer '+cle,'Content-Type':'application/json'},body:JSON.stringify({password:a})});const d=await r.json().catch(()=>({}));
   if(!r.ok)E(d.error_code==='same_password'?'C’est déjà votre mot de passe actuel. Vous pouvez vous connecter avec.':d.error_code==='weak_password'?'Mot de passe trop simple. Ajoutez des chiffres et des lettres.':r.status===401||r.status===403?'Ce lien a expiré. Demandez-en un nouveau.':'Le changement a échoué. Réessayez.');
   else{cle='';$('nA').value=$('nB').value='';await auth('password',{email:d.email,password:a});await entrer()}}catch{E('Connexion impossible. Vérifiez internet.')}$('nO').disabled=false};
 async function charger(){try{const R=[];for(let o=0;;o+=1000){const p=await(await api(`${T}?select=id,type,data,cree_le&order=cree_le.desc,id&limit=1000&offset=${o}`)).json();R.push(...p);if(p.length<1000)break}
   rows=R.filter(r=>SIT[r.type]).map(clean);loaded=true;draw();if($('msg').textContent===errT())say()}catch(e){if(e.code==='refus'){store(null);loaded=false;vue(false);$('lE').textContent='Votre session est terminée. Connectez-vous de nouveau.'}else say(errT())}}
 globalThis.charger=charger;
 const entrer=async()=>{vue(true);await charger();if(ses)api('/rest/v1/recensement_reglages?select=data').then(r=>r.json()).then(d=>{if(d[0])set={...DEF,...d[0].data}}).catch(()=>{})};
 $('login').onsubmit=async e=>{e.preventDefault();$('lB').disabled=true;$('lE').textContent='';try{await auth('password',{email:$('lM').value.trim(),password:$('lP').value});$('lP').value='';await entrer()}catch(x){$('lE').textContent=x?.code==='refus'?'E-mail ou mot de passe incorrect. Touchez « Afficher » pour vérifier, ou « Mot de passe oublié ? ».':'Connexion impossible. Vérifiez internet.'}$('lB').disabled=false};
 $('bOut').onclick=()=>{store(null);location.reload()};
 setInterval(()=>{if(ses&&!document.hidden&&!dr&&!document.querySelector('dialog[open]'))charger()},60000);
 // Mise à jour automatique de la page privée, sauf si une fiche ou une fenêtre est ouverte
 const V=+(document.querySelector('script[src*="app.js?v="]')?.src.split('v=')[1]||0);
 const neuf=async()=>{try{const v=(await(await fetch('version.json?'+Date.now(),{cache:'no-store'})).json()).v;if(v>V&&!location.search.includes('v='+v)&&!dr&&!document.querySelector('dialog[open]')&&!$('lP').value&&$('neufMdp').hidden&&$('oubli').hidden)location.replace(location.pathname+'?v='+v)}catch{}};
 neuf();document.addEventListener('visibilitychange',()=>{if(!document.hidden)neuf()});addEventListener('pageshow',e=>{if(e.persisted)neuf()});
 try{ses=JSON.parse(localStorage.getItem(SK))}catch{}
 const h0=location.hash;if(/access_token|error/.test(h0))history.replaceState(null,'',location.pathname+location.search);
 if(!lien(h0))ses&&!$('lE').textContent?entrer():vue(false);
}

}
