import {firebaseConfig,pushKey} from './config.js';
const V='https://www.gstatic.com/firebasejs/10.14.1/';
const NAMES={boris:'Boris',darisca:'Darisca'};
const $=i=>document.getElementById(i);
let me='',other='';
const guest=()=>me==='visiteur'; // compte qui lit seulement ; les règles Firestore bloquent toute écriture

// ---------- Compte à rebours ----------
let target=Date.parse('2027-01-27T21:55:00+01:00');
const start=Date.parse('2026-12-27T00:00:00+01:00');
const plural=(id,n,w)=>$(id).textContent=w.replace('*',n>1?'s':'');
const tiles=(id,n,w)=>{
  [...String(n).padStart(2,'0')].forEach((c,k)=>{const t=$(id).children[k];if(t.textContent===c)return;const first=!t.textContent;t.textContent=c;if(!first){t.classList.remove('f');void t.offsetWidth;t.classList.add('f')}});
  plural(id+'l',n,w);
};
$('sky').innerHTML=Array.from({length:70},(_,i)=>`<circle cx="${i*61.8%100}%" cy="${(i*37.7%100)**1.25/6}%" r="${.6+i%4*.4}" fill="#fff6ec" opacity="${.35+i%5*.13}"/>`).join('');
// Trajet : un point par jour entre la création de la page et l'arrivée (heure du Cameroun).
// L'avion se place sur le point du jour et avance d'un point à minuit.
const dayNo=t=>Math.floor((t+36e5)/864e5);
const fly=()=>{
  const box=$('trip').getBoundingClientRect(),mid=e=>{const r=e.parentNode.getBoundingClientRect();return[r.left+r.width/2-box.left,r.top-box.top-9]};
  const [a,y]=mid($('lui')),[b]=mid($('elle')),road=$('road');
  road.setAttribute('d',`M${a} ${y}Q${(a+b)/2} ${y-92} ${b} ${y}`);
  const len=road.getTotalLength(),n=Math.max(1,dayNo(target)-dayNo(start)),i=Math.min(n,Math.max(0,dayNo(Date.now())-dayNo(start)));
  const at=k=>road.getPointAtLength(len*k/n),size=Math.min(3,Math.max(1.4,len/n*.27));
  $('dots').innerHTML=Array.from({length:n},(_,k)=>{const p=at(k),now=k===i;
    return `<circle cx="${p.x}" cy="${p.y}" r="${now?size*1.6:size}" fill="${k<=i?'#ff7d7a':'#fff6ec'}"/>`}).join('');
  const q=at(i),u=at(Math.max(0,i-.3)),v=at(Math.min(n,i+.3));
  $('plane').setAttribute('transform',`translate(${q.x} ${q.y}) rotate(${Math.atan2(v.y-u.y,v.x-u.x)*180/Math.PI}) translate(0 -17) scale(.78)`);
  $('goal').setAttribute('cx',b);$('goal').setAttribute('cy',y);
};
const first=Date.parse('2025-05-20T00:00:00+01:00');
const story=()=>{$('since').textContent=Math.floor((Date.now()-first)/864e5);
  const p=Math.min(100,(Date.now()-first)/(target-first)*100)+'%';$('bar').style.width=p;$('here').style.left=p};
let clock;
const tick=()=>{
  clearTimeout(clock);
  const left=Math.max(0,Math.ceil((target-Date.now())/1000)),d=Math.floor(left/86400);
  $('count').hidden=!left;$('end').hidden=!!left;
  if(left){
    $('d').textContent=d;plural('dl',d,'jour* avant notre rencontre exceptionnelle');
    tiles('h',Math.floor(left/3600)%24,'heure*');tiles('m',Math.floor(left/60)%60,'minute*');tiles('s',left%60,'seconde*');
  }
  if(left%60===0){fly();story()}
  clock=setTimeout(tick,1000-Date.now()%1000+5);
};
const showTrip=air=>{
  const t=new Date(target),o={timeZone:'Africa/Douala'};
  $('when').textContent='Atterrissage '+t.toLocaleDateString('fr-FR',{...o,weekday:'long',day:'numeric',month:'long',year:'numeric'})+' à '+t.toLocaleTimeString('fr-FR',{...o,hour:'2-digit',minute:'2-digit'}).replace(':','h')+(air?' avec '+air:'');
  document.querySelector('.steps p+p b').textContent=t.toLocaleDateString('fr-FR',{...o,day:'numeric',month:'long',year:'numeric'});
};
showTrip('');tick();story();
// Toucher le cœur : une volée de petits cœurs
let sent=0;
$('love').onclick=e=>{
  const n=14,b=e.currentTarget.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
  sent+=n;$('sent').textContent=sent+' petits cœurs envolés';
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||document.querySelectorAll('.fly').length>120)return;
  for(let i=0;i<n;i++){
    const h=document.createElement('div'),dx=(Math.random()-.5)*Math.min(innerWidth*.8,460),dy=-(180+Math.random()*320),k=.5+Math.random()*1.1,t=(Math.random()-.5)*70;
    h.className='fly';h.style.left=x+'px';h.style.top=y+'px';
    h.innerHTML=`<svg viewBox="125 40 90 72"><path fill="${['#ce1f4f','#ee6f70','#a8285f','#ff9d8a'][i%4]}" d="M170 108C128 78 130 44 151 44 162 44 170 53 170 60 170 53 178 44 189 44 210 44 212 78 170 108Z"/></svg>`;
    document.body.append(h);
    h.animate([{transform:'scale(.2)',opacity:1},{transform:`translate(${dx*.7}px,${dy*.45}px) rotate(${t}deg) scale(${k})`,opacity:1,offset:.45},{transform:`translate(${dx}px,${dy}px) rotate(${-t}deg) scale(${k*.8})`,opacity:0}],{duration:1500+Math.random()*1300,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'}).onfinish=()=>h.remove();
  }
};
const ro=new ResizeObserver(fly);ro.observe($('trip'));

// ---------- Mots du jour ----------
let words=[],shown='',redo=false,ready=false;
const today=()=>new Date(Date.now()+36e5).toISOString().slice(0,10); // heure du Cameroun
const long=d=>new Date(d+'T12:00:00Z').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
// Carnet : tous les mots, du plus récent au plus ancien. Le mot du jour de l'autre reste
// dans son enveloppe tant qu'elle n'a pas été ouverte.
const sealed=w=>w.date===today()&&w.who===other&&$('letter').hidden;
const days=()=>[...new Set(words.map(w=>w.date))].sort().reverse().map(d=>[d,words.filter(w=>w.date===d).sort((a,b)=>a.who.localeCompare(b.who))]);
let limit=7;const unfolded=new Set(); // jours affichés et jours dépliés
const drawBook=()=>{
  $('nb').textContent=words.length+(words.length>1?' mots':' mot');$('dlb').hidden=!words.length;$('ld').max=today();
  const all=days(),list=all.slice(0,limit);$('more').hidden=all.length<=limit;
  $('olds').replaceChildren(...list.map(([d,ws])=>{
    const s=document.createElement('details'),t=document.createElement('summary'),n=document.createElement('span');s.className='day';
    n.textContent=ws.map(w=>NAMES[w.who]||'').join(' et ');t.append(long(d),n);s.append(t);
    s.open=unfolded.has(d);s.ontoggle=()=>{if(!s.open)return unfolded.delete(d);unfolded.add(d);if(ws.some(w=>w.who===other&&!sealed(w)))markRead(d)};
    for(const w of ws){const p=document.createElement('p'),b=document.createElement('b');b.textContent=NAMES[w.who]||'';p.append(b,sealed(w)?'À découvrir dans l’enveloppe':w.text);s.append(p)}
    return s}));
  if(!words.length)$('olds').textContent=guest()?'Aucun mot pour l’instant.':'Vos mots se rangeront ici, jour après jour.';
};
$('more').onclick=()=>{limit+=14;drawBook()};
$('dlb').onclick=()=>{
  const txt='NOTRE CARNET DE MOTS\r\nBoris et Darisca\r\n\r\n'+days().reverse().map(([d,ws])=>(long(d)+' '+d.slice(0,4)).toUpperCase()+'\r\n\r\n'+ws.filter(w=>!sealed(w)).map(w=>NAMES[w.who]+' :\r\n'+w.text.replace(/\r?\n/g,'\r\n')).join('\r\n\r\n')).join('\r\n\r\n--------------------\r\n\r\n')+'\r\n';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+txt],{type:'text/plain;charset=utf-8'}));a.download='notre-carnet-de-mots.txt';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
};
$('late').onsubmit=async e=>{
  e.preventDefault();const date=$('ld').value,text=$('lt').value.trim(),btn=$('late').querySelector('.btn');
  if(!text)return;
  if(date>=today()){$('bsay').textContent='Choisis un jour passé. Le mot d’aujourd’hui s’écrit plus haut.';return}
  if(words.some(w=>w.date===date&&w.who===me)){$('bsay').textContent='Tu as déjà un mot pour ce jour.';return}
  btn.disabled=true;
  try{const ok=await api.set('mots',date+'_'+me,{who:me,date,text,at:Date.now()});$('late').reset();$('bsay').textContent=ok?'Mot ajouté au carnet.':SLOW}
  catch{$('bsay').textContent='L’ajout a échoué. Ton texte est gardé, réessaie.'}
  btn.disabled=false;
};
// Mots préparés : chacun ne voit que les siens. Firebase ne donne celui de l'autre qu'à partir de son jour.
let mots=[],futs=[],gift=null,prepOk=true;
const later=()=>futs.filter(w=>w.date>today()).sort((a,b)=>a.date.localeCompare(b.date));
const merge=()=>{const m=new Map();for(const w of [...futs.filter(w=>w.date<=today()),...(gift&&gift.who===other?[gift]:[]),...mots])m.set(w.date+w.who,w);words=[...m.values()];drawWords();drawPrep()};
const nextDay=()=>new Date(Date.now()+36e5+864e5).toISOString().slice(0,10);
const drawPrep=()=>{
  const l=later();$('pn').textContent=l.length?l.length+(l.length>1?' prêts':' prêt'):'';$('pd').min=nextDay();
  $('pi').textContent=prepOk?NAMES[other]+' ne peut pas le voir avant le jour choisi.':'Pour utiliser cette partie, il faut d’abord publier les nouvelles règles dans Firebase.';$('pf').hidden=!prepOk;
  $('pl').replaceChildren(...l.map(w=>{
    const s=document.createElement('details'),t=document.createElement('summary'),p=document.createElement('p'),e=document.createElement('button'),x=document.createElement('button');
    s.className='day';t.textContent=long(w.date);p.textContent=w.text;e.className=x.className='link';e.textContent='Modifier';x.textContent='Supprimer';
    s.open=unfolded.has('p'+w.date);s.ontoggle=()=>s.open?unfolded.add('p'+w.date):unfolded.delete('p'+w.date);
    e.onclick=()=>{$('pd').value=w.date;$('pt').value=w.text;$('ps').textContent='';$('pt').focus()};
    x.onclick=async()=>{if(!x.dataset.ok){x.dataset.ok=1;x.textContent='Confirmer la suppression ?';return}
      try{await api.del('futurs',w.date+'_'+me);$('ps').textContent='Mot supprimé.'}catch{$('ps').textContent='La suppression a échoué. Réessaie.'}};
    s.append(t,p,e,x);return s}));
};
const future=(date,text)=>({who:me,date,text,at:Date.now(),ouvre:new Date(date+'T00:00:00+01:00')});
$('pf').onsubmit=async e=>{
  e.preventDefault();const date=$('pd').value,text=$('pt').value.trim();if(!text)return;
  if(date<=today()){$('ps').textContent='Choisis un jour à venir. Le mot d’aujourd’hui s’écrit plus haut.';return}
  if(later().some(w=>w.date===date&&w.text!==text)&&$('pb').dataset.ok!==date){$('pb').dataset.ok=date;$('ps').textContent='Tu as déjà un mot pour ce jour. Appuie encore pour le remplacer.';return}
  $('pb').disabled=true;
  try{const ok=await api.set('futurs',date+'_'+me,future(date,text));$('pf').reset();delete $('pb').dataset.ok;$('ps').textContent=ok?'Mot prêt pour '+long(date)+'.':SLOW}
  catch{$('ps').textContent='L’enregistrement a échoué. Ton texte est gardé, réessaie.'}
  $('pb').disabled=false;
};
// Accusés de lecture : un document par mot lu, écrit par celui qui l'ouvre
let lus={},lusOk=null; // lusOk : null = pas encore chargé, false = règles à publier
const SINCE='2026-12-31'; // pas de notification pour les mots plus anciens que cette fonction
const markRead=date=>{const id=date+'_'+other;if(guest()||!lusOk||lus[id])return;
  lus[id]={at:Date.now()};api.set('lus',id,{who:me,auteur:other,date,at:Date.now()}).catch(()=>{delete lus[id]})};
const seenText=d=>{const x=lus[d+'_'+me];if(lusOk===false)return me==='boris'?'Pour savoir si ton mot est lu, publie les nouvelles règles dans Firebase.':'';if(!lusOk)return '';
  if(!x)return 'Pas encore lu';const t=new Date(x.at),o={timeZone:'Africa/Douala'},day=new Date(x.at+36e5).toISOString().slice(0,10);
  return 'Lu par '+NAMES[other]+(day===d?'':' le '+t.toLocaleDateString('fr-FR',{...o,day:'numeric',month:'long'}))+' à '+t.toLocaleTimeString('fr-FR',{...o,hour:'2-digit',minute:'2-digit'}).replace(':','h')};
const drawWords=()=>{
  if(guest()){ // pas d'enveloppe : le carnet est ouvert sur le jour le plus récent
    $('wh').textContent='Les mots de Boris et Darisca';$('none').hidden=ready;$('none').textContent='Chargement…';
    $('env').hidden=$('letter').hidden=$('toast').hidden=true;document.title=TITLE;
    if(words.length&&!shown){shown=days()[0][0];unfolded.add(shown);$('book').open=true}
    return drawBook();
  }
  const t=today(),theirs=words.find(w=>w.date===t&&w.who===other),mine=words.find(w=>w.date===t&&w.who===me);
  $('wh').textContent='Un mot de '+NAMES[other];
  $('none').hidden=!!theirs;$('none').textContent=ready?NAMES[other]+' n’a pas encore écrit aujourd’hui.':'Chargement…';
  const key=theirs?t:'';
  if(shown!==key||!key){shown=key;$('env').hidden=!theirs;$('letter').hidden=true}
  if(theirs){$('wd').textContent=long(t);$('wt').textContent=theirs.text;$('wg').textContent=NAMES[other]}
  $('txtl').textContent='Ton mot du jour pour '+NAMES[other];
  const sent=!!mine&&!redo; // mot déjà envoyé : le champ est vidé et caché, on montre le mot
  $('txt').hidden=$('save').hidden=sent;$('sentw').hidden=!sent;$('sentt').textContent=mine?mine.text:'';$('seen').textContent=mine?seenText(t):'';$('wr').textContent=lusOk?NAMES[other]+' voit que tu as lu son mot.':'';
  $('save').textContent=mine?'Enregistrer':'Envoyer';
  drawBook();
  // Mot pas encore lu : bandeau dans la page et (1) dans le titre de l'onglet
  const unread=!!theirs&&$('letter').hidden&&read()!==t+other;
  $('toast').hidden=!unread;$('toast').textContent='Nouveau mot de '+NAMES[other];document.title=(unread?'(1) ':'')+TITLE;
};
const TITLE=document.title,read=()=>{try{return localStorage.getItem('mot-lu')}catch{return ''}};
$('toast').onclick=()=>{$('toast').hidden=true;$('word').scrollIntoView({behavior:'smooth'})};
$('close').onclick=()=>{$('letter').hidden=true;$('env').hidden=false;$('env').focus();drawBook()};
$('env').onclick=()=>{$('env').hidden=true;$('letter').hidden=false;$('letter').focus({preventScroll:true});try{localStorage.setItem('mot-lu',today()+other)}catch{}markRead(today());drawWords()};
$('txt').oninput=()=>$('say').textContent='';
$('redo').onclick=()=>{const m=words.find(w=>w.date===today()&&w.who===me);redo=true;$('txt').value=m?m.text:'';$('say').textContent='';drawWords();$('txt').focus()};

// ---------- Programme ----------
// date : "2027-01-31", ou "2027-02-04/2027-02-05" pour plusieurs jours, ou "" si à choisir
let acts=[],editing=null;
const fmt=(d,o)=>new Date(d+'T12:00:00Z').toLocaleDateString('fr-FR',{...o,timeZone:'UTC'});
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
// Les adresses https:// d'une note deviennent des boutons
const withLinks=t=>{const p=el('p');
  t.split(/(https:\/\/[^\s<>"]+)/).forEach((x,i)=>{
    if(i%2){const a=el('a','go','Ouvrir le lien');a.href=x;a.target='_blank';a.rel='noopener noreferrer';p.append(a)}else p.append(x)});
  return p};
const until=(a,b)=>{const n=x=>Math.round((Date.parse(x)-Date.parse(today()))/864e5),i=n(a);
  return i>1?'Dans '+i+' jours':i===1?'Demain':n(b)>=0?'C’est aujourd’hui':'Passé'};
// Budget en FCFA : prevu avant l'activité, reel une fois passée. Marge = prevu - reel
// Visible par Boris seulement : les coûts sont dans la collection « budgets » (même identifiant
// que l'activité), que les règles Firestore interdisent à Darisca. Voir firestore.rules.
let costs={},costsReady=false,actsReady=false;const moved=new Set();
const boss=()=>me==='boris',may=x=>boss()||x.par===me; // Darisca ne modifie que ce qu'elle a ajouté
const old$=a=>a.prevu!=null||a.reel!=null; // ancien rangement, dans l'activité même
const money=a=>boss()?costs[a.id]||(old$(a)?a:{}):{};
const bare=a=>{const {id,prevu,reel,...d}=a;return d};
const pick$=a=>{const d={};if(a.prevu!=null)d.prevu=a.prevu;if(a.reel!=null)d.reel=a.reel;return d};
// Sort les anciens coûts des activités, d'un seul bloc : copie dans budgets et effacement ensemble
const move=()=>{if(!boss()||!costsReady||!actsReady)return;
  for(const a of acts)if(old$(a)&&!moved.has(a.id)){moved.add(a.id);
    api.batch([...(costs[a.id]?[]:[['budgets',a.id,pick$(a)]]),['activites',a.id,bare(a)]]).catch(()=>moved.delete(a.id))}};
const num=n=>Math.abs(n).toLocaleString('fr-FR').replace(/\s/g,'\u00a0'),cash=n=>(n<0?'-':'')+num(n)+'\u00a0FCFA';
const amount=s=>{const t=s.replace(/[.,]\d{1,2}\s*$/,'').replace(/\D/g,'');return t?+t:null};
const margin=a=>(a.prevu||0)-a.reel,tone=g=>g<0?'bad':g>0?'good':'';
const marginText=a=>{const g=margin(a),s=g>0?'+':'';
  return(g<0?'Dépassement ':'Marge ')+s+cash(g)+(a.prevu?' ('+(g<0?'-':s)+num(Math.round(Math.abs(g)/a.prevu*1000)/10)+'\u00a0%)':'')};
const drawBudget=()=>{
  const all=acts.map(money),sum=(l,f)=>l.reduce((n,a)=>n+f(a),0),done=all.filter(a=>a.reel!=null),more=sum(extras(),x=>x.montant),g=sum(done,margin)-more;
  const rows=[['Prévu pour le séjour',sum(all,a=>a.prevu||0)]];
  if(done.length||more)rows.push(['Dépensé à ce jour',sum(done,a=>a.reel)+more],['Dont imprévus',more],[g<0?'Dépassement à ce jour':'Marge à ce jour',g,tone(g)]);
  $('bud').hidden=!more&&!all.some(a=>a.prevu!=null||a.reel!=null);drawExtras();drawRecap();
  $('bud').replaceChildren(...rows.map(([t,n,c])=>{const d=el('div','',t);d.append(el('b',c,cash(n)));return d}));
};
// Imprévus : rangés aussi dans « budgets » (donc privés), identifiant imprevu_…, un document par dépense
const extras=()=>boss()?Object.entries(costs).filter(([,x])=>x.imprevu).map(([id,x])=>({...x,id})):[];
// Tableau : une ligne par activité, puis par imprévu, dans l'ordre des dates
const drawRecap=()=>{
  const short=d=>fmt(d,{day:'numeric',month:'short'}),when=d=>d?d.split('/').map(short).join(' – '):'Date à choisir';
  const put=(n,sign)=>n==null?'–':(n<0?'-':sign&&n>0?'+':'')+num(n);
  const t=el('table'),line=(name,sub,p,r,g)=>{const tr=el('tr'),h=el('th','',name);h.scope='row';if(sub)h.append(el('small','',sub));
    tr.append(h,el('td','',put(p)),el('td','',put(r)),el('td',g==null?'':tone(g),put(g,1)));return tr};
  const part=x=>{const tr=el('tr','part'),h=el('th','',x);h.colSpan=4;h.scope='rowgroup';tr.append(h);return tr};
  const head=el('thead'),hr=el('tr'),body=el('tbody'),foot=el('tfoot');
  for(const x of ['Dépense','Prévu','Réel','Marge']){const h=el('th','',x);h.scope='col';hr.append(h)}head.append(hr);
  const list=[...acts].sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||(a.heure||'').localeCompare(b.heure||'')||a.at-b.at),ex=extras().sort((a,b)=>a.date.localeCompare(b.date)||a.at-b.at);
  let p=0,r=0,g=0;
  if(list.length)body.append(part('Activités'));
  for(const a of list){const m=money(a),k=m.reel==null?null:margin(m);p+=m.prevu||0;r+=m.reel||0;g+=k||0;body.append(line(a.titre,when(a.date),m.prevu,m.reel,k))}
  if(ex.length)body.append(part('Imprévus'));
  for(const x of ex){r+=x.montant;g-=x.montant;body.append(line(x.quoi,short(x.date),null,x.montant,-x.montant))}
  foot.append(line('Total','',p,r,g));t.append(head,body,foot,el('caption','','Montants en FCFA. Un tiret veut dire : pas de montant.'));
  $('recap').hidden=!boss()||!(list.length||ex.length);$('sheet').replaceChildren(t);
};
let fixing=null;
const clearExtra=()=>{fixing=null;$('imp').reset();$('id1').value=today();$('impb').textContent='Ajouter';$('impt').textContent='Ajouter un imprévu';$('impx').hidden=true};
const drawExtras=()=>{
  const l=extras().sort((a,b)=>b.date.localeCompare(a.date)||b.at-a.at),out=[];
  for(const d of new Set(l.map(x=>x.date))){
    const day=l.filter(x=>x.date===d),h=el('h3','',long(d));h.append(el('span','',cash(day.reduce((n,x)=>n+x.montant,0))));out.push(h);
    for(const x of day){
      const p=el('p','',x.quoi),row=el('div','row'),e=el('button','','Modifier'),r=el('button','','Supprimer');p.append(el('b','',cash(x.montant)));
      e.type=r.type='button';
      e.onclick=()=>{fixing=x;$('id1').value=x.date;$('im').value=num(x.montant);$('iq').value=x.quoi;$('impb').textContent='Enregistrer';$('impt').textContent='Modifier l’imprévu';$('impx').hidden=false;$('impsay').textContent='';$('imps').scrollIntoView({block:'start'});$('im').focus({preventScroll:true})};
      r.onclick=async()=>{if(!r.dataset.ok){r.dataset.ok=1;r.textContent='Confirmer la suppression ?';return}
        if(fixing&&fixing.id===x.id)clearExtra();
        try{$('impsay').textContent=await api.del('budgets',x.id)?'Dépense supprimée.':SLOW}catch{$('impsay').textContent='La suppression a échoué. Réessaie.'}};
      row.append(e,r);out.push(p,row);
    }
  }
  $('ilist').replaceChildren(...out);
};
$('impx').onclick=()=>{clearExtra();$('impsay').textContent=''};
$('imp').onsubmit=async e=>{
  e.preventDefault();const say=t=>$('impsay').textContent=t,montant=amount($('im').value),quoi=$('iq').value.trim(),old=fixing;
  if(!montant)return say('Entre un montant en FCFA.');if(!quoi)return say('Décris la dépense.');
  $('impb').disabled=true;
  try{const ok=await api.set('budgets',old?old.id:'imprevu_'+api.id('budgets'),{imprevu:true,date:$('id1').value,montant,quoi,at:old?old.at:Date.now()});
    clearExtra();say(ok?(old?'Modification enregistrée.':'Dépense ajoutée.'):SLOW)}
  catch(x){say(x&&x.code==='permission-denied'?'Firebase a refusé. Les règles ne sont pas encore à jour.':'L’enregistrement a échoué. Réessaie.')}
  $('impb').disabled=false;
};
for(const i of ['cp','cr','im'])$(i).onblur=()=>{const n=amount($(i).value);$(i).value=n==null?'':num(n)};
const drawActs=()=>{
  drawBudget();
  const key=a=>a.date||'9999';
  const list=[...acts].sort((a,b)=>key(a).localeCompare(key(b))||(a.heure||'').localeCompare(b.heure||'')||a.at-b.at);
  $('acts').replaceChildren(...list.map(a=>{
    const li=el('li',a.fait?'ok':''),box=el('div','d'),c=el('div'),[s,f=s]=(a.date||'').split('/');
    if(s){const same=s===f,mm=s.slice(0,7)===f.slice(0,7);
      box.append(el('span','',same?fmt(s,{weekday:'short'}):fmt(s,{weekday:'short'})+' '+fmt(f,{weekday:'short'})),el('b','',same?+s.slice(8):+s.slice(8)+'–'+ +f.slice(8)),el('span','',mm?fmt(s,{month:'short'}):fmt(s,{month:'short'})+' '+fmt(f,{month:'short'})));
    }else box.append(el('b','','?'),el('span','','à choisir'));
    c.append(el('h3','',a.titre));
    const where=[a.heure&&a.heure.replace(':','h'),a.lieu].filter(Boolean).join(', ');
    if(where)c.append(el('p','',where));if(a.note)c.append(withLinks(a.note));
    if(a.fait)c.append(el('p','in','C’est fait'));else if(s)c.append(el('p','in',until(s,f)));
    const m=money(a),cost=[m.prevu!=null&&'Prévu : '+cash(m.prevu),m.reel!=null&&'Réel : '+cash(m.reel)].filter(Boolean).join('\n');
    if(cost)c.append(el('p','cost',cost));if(m.reel!=null)c.append(el('p','gap '+tone(margin(m)),marginText(m)));
    const row=el('div','row'),ok=el('button','',a.fait?'Décocher':'Cocher'),ed=el('button','','Modifier'),rm=el('button','','Supprimer');
    ok.onclick=()=>run(()=>{const {id,...d}=a;return api.set('activites',id,{...d,fait:!a.fait})});
    const edit=field=>{editing=a;$('addt').textContent='Modifier l’activité';$('addb').textContent='Enregistrer';$('addx').hidden=false;
      $('ti').value=a.titre;$('d1').value=s||'';$('d2').value=f&&f!==s?f:'';$('hr').value=a.heure||'';$('li').value=a.lieu||'';$('no').value=a.note||'';$('cp').value=m.prevu==null?'':num(m.prevu);$('cr').value=m.reel==null?'':num(m.reel);
      $('adder').open=true;if(field==='cr'){$('cr').scrollIntoView({block:'center'});$('cr').focus({preventScroll:true})}else{$('adder').scrollIntoView({block:'start'});$('ti').focus({preventScroll:true})}};
    ed.onclick=()=>edit();
    rm.onclick=()=>{if(!rm.dataset.ok){rm.dataset.ok=1;rm.textContent='Confirmer la suppression ?';return}run(()=>api.batch([['activites',a.id],...(boss()&&costs[a.id]?[['budgets',a.id]]:[])]))};
    if(boss()&&m.reel==null&&(a.fait||s&&s<=today())){const pay=el('button','','Entrer le coût réel');pay.onclick=()=>edit('cr');row.append(pay)}
    if(may(a))row.append(ok,ed,rm);c.append(row);li.append(box,c);return li;
  }));
  if(!list.length)$('acts').append(el('p','','Rien de prévu pour l’instant.'+(guest()?'':' Ajoutez votre première activité.')));
};
const run=async f=>{$('asay').textContent='';try{if(!await f())$('asay').textContent=SLOW;return true}catch(e){$('asay').textContent=e&&e.code==='permission-denied'?'Firebase a refusé l’enregistrement. Rien n’a été changé.':'L’enregistrement a échoué. Réessaie.';return false}};
const clearAct=()=>{editing=null;$('add').reset();$('addt').textContent='Ajouter une activité';$('addb').textContent='Ajouter';$('addx').hidden=true;$('adder').open=false};
$('addx').onclick=clearAct;
$('add').onsubmit=async e=>{
  e.preventDefault();const a=$('d1').value,b=$('d2').value,old=editing;
  const v={titre:$('ti').value.trim(),date:a&&b&&b>a?a+'/'+b:a,heure:$('hr').value,lieu:$('li').value.trim(),note:$('no').value.trim(),fait:old?!!old.fait:false,par:old?old.par||me:me,at:old?old.at||Date.now():Date.now()};
  if(!v.titre)return;
  const prevu=amount($('cp').value),reel=amount($('cr').value);
  const id=old?old.id:api.id('activites'),ops=[['activites',id,v]];
  if(boss()){if(prevu!=null||reel!=null)ops.push(['budgets',id,pick$({prevu,reel})]);else if(costs[id])ops.push(['budgets',id])}
  $('addb').disabled=true;if(await run(()=>api.batch(ops))){clearAct();if(!$('asay').textContent)$('asay').textContent=old?'Modification enregistrée.':'Activité ajoutée.'}$('addb').disabled=false;
};
const iso=t=>{const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t.trim());if(!m)return null;
  const s=m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'),d=new Date(s+'T12:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s?s:null};
$('paste').onsubmit=async e=>{
  e.preventDefault();const bad=[];let n=0;const btn=$('paste').querySelector('.btn');btn.disabled=true;
  for(const l of $('ls').value.split('\n').filter(x=>x.trim())){
    const [d,titre='',lieu='',...no]=l.split(';').map(x=>x.trim()),ds=d.split('-').map(iso);
    if(!titre||titre.length>200||ds.length>2||ds.includes(null)){bad.push(l);continue}
    try{await api.add('activites',{titre,date:ds.join('/'),heure:'',lieu,note:no.join(' ; '),fait:false,par:me,at:Date.now()});n++}catch{bad.push(l)}
  }
  $('ls').value=bad.join('\n');btn.disabled=false;
  $('lsay').textContent=(n?n+(n>1?' activités ajoutées. ':' activité ajoutée. '):'')+(bad.length?'Les lignes restantes n’ont pas pu être ajoutées. Vérifie la date (31/01/2027) et le titre.':'');
};

// ---------- Photos ----------
let photos=[];const sig={};
const drawPhotos=()=>{
  for(const [box,side] of [['lui','boris'],['elle','darisca']]){
    const list=photos.filter(p=>p.side===side),k=list.map(p=>p.id).join();
    if(sig[side]===k)continue;sig[side]=k;
    $(box).querySelectorAll('img').forEach(e=>e.remove());
    list.forEach((p,i)=>{const e=new Image();e.alt='Photo de '+NAMES[side];e.src=p.data;if(!i)e.className='on';$(box).append(e)});
  }
  $('grid').replaceChildren(...photos.map(p=>{
    const d=document.createElement('div'),e=new Image(),b=document.createElement('button');
    e.src=p.data;e.alt='Photo de '+NAMES[p.side];b.textContent='Supprimer';
    b.onclick=async()=>{if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirmer ?';return}b.disabled=true;try{await api.del('photos',p.id)}catch{b.disabled=false;b.textContent='Réessayer'}};
    d.append(e);if(may(p))d.append(b);return d}));
};
const next=box=>{const a=[...$(box).querySelectorAll('img')];if(a.length<2)return;
  const i=a.findIndex(e=>e.classList.contains('on')),n=a[(i+1)%a.length];if(!n.naturalWidth)return;
  a.forEach(e=>e.className='');a[i].className='was';void n.offsetWidth;n.className='on'};
let turn=0;setInterval(()=>next(turn++%2?'lui':'elle'),2500);
// Recadre au format du hublot et allège la photo avant l'envoi
const shrink=async f=>{
  const url=URL.createObjectURL(f),i=new Image();i.src=url;
  try{await i.decode()}finally{URL.revokeObjectURL(url)}
  const R=.74,w=Math.min(i.naturalWidth,i.naturalHeight*R),h=w/R,c=document.createElement('canvas');
  c.width=Math.min(730,Math.round(w));c.height=Math.round(c.width/R);
  c.getContext('2d').drawImage(i,(i.naturalWidth-w)/2,(i.naturalHeight-h)*.2,w,h,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',.84);
};

// ---------- Œil : voir le code pendant la saisie ----------
// Le code redevient caché à l'envoi du formulaire et quand on quitte la page
const eyes=[...document.querySelectorAll('input[type=password]')].map(i=>{
  const w=el('div','pw'),b=el('button','eye');i.before(w);w.append(i,b);b.type='button';b.setAttribute('aria-controls',i.id);
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="bar" d="M4 20 20 4"/></svg>';
  const see=v=>{i.type=v?'text':'password';b.setAttribute('aria-pressed',v);b.setAttribute('aria-label','Voir le code');b.title=v?'Cacher le code':'Voir le code'};
  i.autocapitalize='none';i.spellcheck=false;i.setAttribute('autocorrect','off');see(false);
  b.onpointerdown=e=>e.preventDefault(); // garde le clavier ouvert
  b.onclick=()=>see(i.type==='password');
  i.form.addEventListener('submit',()=>see(false));i.form.addEventListener('reset',()=>see(false));
  return see});
document.addEventListener('visibilitychange',()=>{if(document.hidden)eyes.forEach(f=>f(false))});

// ---------- Connexion et base de données ----------
let api,stops=[],trip=null;
// Rend true quand c'est enregistré en ligne, false si le réseau tarde : le téléphone garde
// alors la modification et l'envoie dès que possible, sans bloquer la page.
const soon=p=>{let late=false;
  p.catch(()=>{if(late){$('alert').textContent='Un enregistrement a été refusé. Vérifie ta dernière modification.';$('alert').hidden=false}});
  return Promise.race([p.then(()=>true),new Promise(ok=>setTimeout(()=>{late=true;ok(false)},3500))])};
const SLOW='Gardé sur ce téléphone. L’envoi se fera dès que le réseau revient.';
const standalone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
const canPush=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const subscribe=async()=>{
  const reg=await navigator.serviceWorker.ready;
  const key=Uint8Array.from(atob(pushKey.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt());
  const sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
  const id=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sub.endpoint)))].slice(0,10).map(x=>x.toString(16).padStart(2,'0')).join('');
  await api.set('abonnements',id,{who:me,sub:JSON.stringify(sub),at:Date.now()});
};
const drawBell=t=>{
  const ios=/iPhone|iPad/.test(navigator.userAgent),p=canPush()?Notification.permission:'';
  $('bell').hidden=p==='granted'&&!t||(!p&&!(ios&&!standalone()));$('bb').hidden=p!=='default';
  $('bt').textContent=t||(p==='denied'?'Les notifications sont bloquées. Autorise-les pour cette page dans les réglages du téléphone.':
    p?'Reçois une notification quand '+NAMES[other]+' écrit son mot.':
    'Pour recevoir une notification : bouton Partager, puis « Sur l’écran d’accueil ». Ouvre ensuite la page avec cette icône.');
};
$('bb').onclick=async()=>{
  $('bb').disabled=true;
  try{if(await Notification.requestPermission()==='granted'){await subscribe();drawBell('Notifications activées sur ce téléphone.')}else drawBell()}
  catch{drawBell('L’activation a échoué. Vérifie la connexion et réessaie.');$('bb').hidden=false}
  $('bb').disabled=false;
};
let notify=async()=>{},peek=async()=>{};
const boot=async()=>{
  if(!firebaseConfig.apiKey||!firebaseConfig.projectId){$('wait').textContent='Il reste à remplir le fichier config.js .';return}
  const [A,U,F]=await Promise.all(['app','auth','firestore'].map(n=>import(V+'firebase-'+n+'.js')));
  const app=A.initializeApp(firebaseConfig),auth=U.getAuth(app),db=(()=>{ // garde mots, photos et programme sur le téléphone
    try{return F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch{return F.getFirestore(app)}})();
  const watch=(q,f,e)=>F.onSnapshot(q,{includeMetadataChanges:true},f,e);
  api={
    set:(c,id,v)=>{const isNew=c==='mots'&&v.date===today()&&!words.some(w=>w.date===v.date&&w.who===me),p=F.setDoc(F.doc(db,c,id),v);
      if(isNew)p.then(()=>notify()).catch(()=>{});
      if(c==='lus'&&v.date>=SINCE)p.then(()=>notify('?lu='+id)).catch(()=>{});
      return soon(p)},
    add:(c,v)=>soon(F.addDoc(F.collection(db,c),v)),
    id:c=>F.doc(F.collection(db,c)).id,
    // Plusieurs écritures d'un seul bloc : [collection, id, valeur], sans valeur = suppression
    batch:l=>{const b=F.writeBatch(db);for(const [c,id,v] of l)v?b.set(F.doc(db,c,id),v):b.delete(F.doc(db,c,id));return soon(b.commit())},
    del:(c,id)=>soon(F.deleteDoc(F.doc(db,c,id)))
  };
  notify=async(q='')=>{await fetch('/.netlify/functions/notifier'+q,{method:'POST',headers:{authorization:'Bearer '+await auth.currentUser.getIdToken()}})};
  // Le mot préparé par l'autre pour aujourd'hui (refusé par Firebase s'il n'existe pas ou n'est pas encore ouvert)
  peek=async()=>{const who=me,d=today();if(!NAMES[who])return;
    let g=null;try{const s=await F.getDoc(F.doc(db,'futurs',d+'_'+other));g=s.data()||null}catch{}
    if(who===me&&(g||!gift||gift.date!==d)){gift=g;merge()}};
  // Un message clair en haut de page si la base refuse l'accès ou ne répond pas
  const warn=t=>{$('alert').textContent=t;$('alert').hidden=!t};
  const fail=e=>{
    const c=(e&&e.code)||'inconnue';
    warn(c==='permission-denied'?'Firebase refuse l’accès au compte '+(auth.currentUser?auth.currentUser.email:'')+'. Les règles Firestore sont à corriger.':'Impossible de charger vos données (erreur : '+c+').');
    $('none').textContent='Impossible de charger les mots.';
  };
  // Une réponse vide venue du cache n'est pas la vraie liste ; une réponse remplie peut s'afficher
  const live=(s,f)=>{const cache=s.metadata&&s.metadata.fromCache,empty=!s.docs||!s.docs.length;
    if(cache&&empty){if(!ready)warn('Le réseau est trop faible pour charger vos données. La page réessaie toute seule.');return}
    if(!cache&&$('alert').textContent.startsWith('Le réseau'))warn('');f()};
  U.onAuthStateChanged(auth,user=>{
    stops.forEach(f=>f());stops=[];
    me=user?(user.email||'').split('@')[0]:'';
    costs={};costsReady=actsReady=false;moved.clear();acts=[];photos=[];$('cwarn').hidden=true;$('money').hidden=$('pwbox').hidden=$('imps').hidden=!boss();$('imps').open=false;clearExtra();$('impsay').textContent='';$('pw').reset();$('pwsay').textContent='';drawActs();
    document.body.classList.toggle('guest',guest());unfolded.clear();
    if(!NAMES[me]&&!guest()){$('wait').hidden=true;$('login').hidden=false;$('gate').hidden=false;return}
    other=guest()?'':boss()?'darisca':'boris';ready=false;warn('');redo=false;$('txt').value='';$('late').reset();$('bsay').textContent='';clearAct();shown='';words=[];mots=[];futs=[];gift=null;prepOk=true;lus={};lusOk=null;$('pf').reset();$('ps').textContent='';delete $('pb').dataset.ok;
    $('gate').hidden=true;$('side').value=guest()?'boris':me;$('trip2').hidden=me!=='boris';$('say').textContent='';merge();fly();drawBell();peek();
    if(!guest()&&canPush()&&Notification.permission==='granted')subscribe().catch(()=>{});
    let later=()=>{later=()=>{};stops.push(watch(F.collection(db,'photos'),s=>{photos=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.at-b.at);drawPhotos()},fail))};
    const wait=setTimeout(()=>later(),6000);
    stops=[
      watch(F.collection(db,'mots'),s=>live(s,()=>{ready=true;mots=s.docs.map(d=>d.data());merge()}),fail),
      watch(F.collection(db,'activites'),s=>live(s,()=>{acts=s.docs.map(d=>({id:d.id,...d.data()}));actsReady=!(s.metadata&&s.metadata.fromCache);drawActs();move();if(actsReady||acts.length)later()}),fail),
      watch(F.doc(db,'infos','voyage'),s=>{if(!s.data()&&s.metadata&&s.metadata.fromCache)return;const v=s.data()||{};if(v.arrival)target=Date.parse(v.arrival+':00+01:00');
        trip={arrival:v.arrival||new Date(target+36e5).toISOString().slice(0,16),airline:v.airline||''};$('now').textContent='Remplis seulement ce qui change. Un champ vide garde la valeur actuelle.';showTrip(v.airline);tick();fly();story()},fail)
    ];
    if(!guest())stops.push(watch(F.collection(db,'lus'),s=>{
      lus=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));if(!(s.metadata&&s.metadata.fromCache))lusOk=true;drawWords();
      if(!$('letter').hidden)markRead(today()); // enveloppe ouverte avant la fin du chargement
    },()=>{lusOk=false;drawWords()}));
    if(!guest())stops.push(watch(F.query(F.collection(db,'futurs'),F.where('who','==',me)),s=>{
      prepOk=true;futs=s.docs.map(d=>d.data());merge();
      // Filet de sécurité : si le robot du matin n'est pas passé, range les mots des jours précédents
      if(!s.metadata||!s.metadata.fromCache)for(const w of futs)if(w.date<today()){const id=w.date+'_'+me;
        api.batch([...(mots.some(m=>m.date===w.date&&m.who===me)?[]:[['mots',id,{who:me,date:w.date,text:w.text,at:w.at}]]),['futurs',id]]).catch(()=>{})}
    },()=>{prepOk=false;drawPrep()}));
    if(boss())stops.push(watch(F.collection(db,'budgets'),s=>{
      costs=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));costsReady=!(s.metadata&&s.metadata.fromCache);if(costsReady)$('cwarn').hidden=true;drawActs();move();
    },e=>{if(e&&e.code==='permission-denied')$('cwarn').hidden=false}));
    stops.push(()=>{clearTimeout(wait);later=()=>{}});
  });
  $('login').onsubmit=async e=>{
    e.preventDefault();const b=$('login').querySelector('.btn');b.disabled=true;$('gsay').textContent='';
    try{await U.signInWithEmailAndPassword(auth,new FormData($('login')).get('who')+'@example.com',$('code').value);$('code').value=''}
    catch(x){$('gsay').textContent=x.code==='auth/network-request-failed'?'Pas de connexion internet.':x.code==='auth/too-many-requests'?'Trop d’essais. Attends quelques minutes.':/credential|password|user-not-found/.test(x.code)?'Ce n’est pas le bon code.':'Connexion impossible ('+(x.code||'erreur')+').'}
    b.disabled=false;
  };
  $('pw').onsubmit=async e=>{
    e.preventDefault();const say=t=>$('pwsay').textContent=t,b=$('pw').querySelector('.btn'),now=$('pw0').value,neu=$('pw1').value;
    if(neu!==$('pw2').value)return say('Les deux nouveaux codes sont différents.');
    if(neu===now)return say('Choisis un code différent de l’actuel.');
    b.disabled=true;say('Un instant…');
    try{
      await U.reauthenticateWithCredential(auth.currentUser,U.EmailAuthProvider.credential(auth.currentUser.email,now));
      await U.updatePassword(auth.currentUser,neu);$('pw').reset();say('Code changé. Utilise le nouveau à ta prochaine connexion.');
    }catch(x){const c=(x&&x.code)||'';say(/credential|wrong-password/.test(c)?'Le code actuel n’est pas le bon.':/weak|password-does-not/.test(c)?'Ce code est trop simple. Mets au moins 6 caractères.':c==='auth/network-request-failed'?'Pas de connexion internet. Ton code n’a pas changé.':c==='auth/too-many-requests'?'Trop d’essais. Attends quelques minutes.':'Le changement a échoué ('+(c||'erreur')+').')}
    b.disabled=false;
  };
  $('out').onclick=()=>U.signOut(auth);
};
$('mine').onsubmit=async e=>{
  e.preventDefault();const text=$('txt').value.trim(),date=today();
  if(!text){$('say').textContent='Écris d’abord ton mot.';return}
  $('save').disabled=true;
  try{const prepared=futs.some(w=>w.date===date)&&!mots.some(w=>w.date===date&&w.who===me);
    const ok=prepared?await api.set('futurs',date+'_'+me,future(date,text)):await api.set('mots',date+'_'+me,{who:me,date,text,at:Date.now()});redo=false;$('txt').value='';drawWords();$('say').textContent=ok?'Envoyé. '+NAMES[other]+' peut le lire.':SLOW}
  catch{$('say').textContent='L’envoi a échoué. Ton texte est gardé, réessaie.'}
  $('save').disabled=false;
};
$('pics').onchange=async e=>{
  const files=[...e.target.files],side=$('side').value;let ok=0;$('pics').disabled=true;
  for(const f of files){
    $('psay').textContent='Envoi '+(ok+1)+' sur '+files.length+'…';
    try{await api.add('photos',{side,data:await shrink(f),par:me,at:Date.now()});ok++}catch{}
  }
  $('psay').textContent=ok===files.length?(ok>1?ok+' photos ajoutées.':'Photo ajoutée.'):ok+' sur '+files.length+' ajoutées. Réessaie les autres en format JPG.';
  e.target.value='';$('pics').disabled=false;
};
$('info').onsubmit=async e=>{
  e.preventDefault();const arrival=$('arr').value.slice(0,16),airline=$('air').value.trim();
  if(!trip){$('isay').textContent='Attends que la page soit chargée, puis réessaie.';return}
  if(!arrival&&!airline){$('isay').textContent='Remplis au moins un champ.';return}
  try{const ok=await api.set('infos','voyage',{arrival:arrival||trip.arrival,airline:airline||trip.airline});$('info').reset();$('isay').textContent=ok?'Enregistré.':SLOW}
  catch{$('isay').textContent='L’enregistrement a échoué. Réessaie.'}
};
// Mise à jour automatique : à chaque publication, augmenter VERSION ici, dans version.json
// et dans index.html (app.js?v=...). La page se recharge seule, sauf si un texte est en cours.
const VERSION=19;
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js?v='+VERSION).catch(()=>{});
const fresh=async()=>{
  try{
    const {v}=await (await fetch('version.json?t='+Date.now(),{cache:'no-store'})).json();
    if(!(v>VERSION)||[...document.querySelectorAll('textarea,#ti,#li,#cp,#cr,#im,#iq,#air,#code,#pw input')].some(e=>e.value))return;
    const last=+(sessionStorage.getItem('maj')||0);if(Date.now()-last<120000)return;
    sessionStorage.setItem('maj',Date.now());location.replace(location.pathname+'?v='+v+'-'+Date.now());
  }catch{}
};
fresh();setInterval(fresh,300000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){fresh();if(me)peek()}});
addEventListener('pageshow',e=>{if(e.persisted)fresh()});
let day=today();setInterval(()=>{if(me&&day!==today()){if(!$('im').value&&!$('iq').value&&!fixing)$('id1').value=today();day=today();redo=false;merge();peek();drawActs()}},30000);
boot().catch(()=>{$('wait').textContent='La page n’a pas pu se charger. Vérifie ta connexion et recharge.'});
