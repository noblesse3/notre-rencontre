// Prévient l'autre personne qu'un mot du jour vient d'être envoyé.
// Le jeton Firebase de l'expéditeur sert à lire Firestore : les règles s'appliquent donc ici aussi.
import webpush from 'web-push';
const NAMES={boris:'Boris',darisca:'Darisca'};
const BASE='https://firestore.googleapis.com/v1/projects/notre-rencontre/databases/(default)/documents/';
const answer=(status,v)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json'}});

export default async req=>{
  if(req.method!=='POST')return answer(405,{erreur:'methode'});
  const {VAPID_PUBLIC,VAPID_PRIVATE}=process.env;
  if(!VAPID_PUBLIC||!VAPID_PRIVATE)return answer(503,{erreur:'cles manquantes'});
  const token=(req.headers.get('authorization')||'').replace('Bearer ','');
  let me;try{me=JSON.parse(Buffer.from(token.split('.')[1],'base64url')).email.split('@')[0]}catch{return answer(401,{erreur:'jeton'})}
  if(!NAMES[me])return answer(403,{erreur:'compte'});
  const h={authorization:'Bearer '+token},day=new Date(Date.now()+36e5).toISOString().slice(0,10);
  // Refusé par Google si le jeton est faux ; 404 si aucun mot n'a été écrit aujourd'hui
  const word=await fetch(BASE+'mots/'+day+'_'+me,{headers:h});
  if(!word.ok)return answer(word.status===404?409:401,{erreur:'mot'});
  const list=await fetch(BASE+'abonnements?pageSize=50',{headers:h});
  if(!list.ok)return answer(502,{erreur:'abonnements'});
  const docs=((await list.json()).documents||[]).filter(d=>NAMES[d.fields.who?.stringValue]&&d.fields.who.stringValue!==me);
  webpush.setVapidDetails('https://notre-rencontre.netlify.app',VAPID_PUBLIC,VAPID_PRIVATE);
  const body=JSON.stringify({title:NAMES[me]+' t’a écrit un mot',body:'Ouvre l’enveloppe pour le lire.'});
  let sent=0;
  await Promise.all(docs.map(async d=>{
    try{await webpush.sendNotification(JSON.parse(d.fields.sub.stringValue),body,{TTL:86400,urgency:'high'});sent++}
    catch(e){if(e.statusCode===404||e.statusCode===410)await fetch('https://firestore.googleapis.com/v1/'+d.name,{method:'DELETE',headers:h}).catch(()=>{})}
  }));
  return answer(200,{envoyes:sent});
};
