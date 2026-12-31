// Outils communs aux deux fonctions : lecture de Firestore et envoi des notifications.
import webpush from 'web-push';
export const NAMES={boris:'Boris',darisca:'Darisca'};
export const BASE='https://firestore.googleapis.com/v1/projects/notre-rencontre/databases/(default)/documents/';
export const today=()=>new Date(Date.now()+36e5).toISOString().slice(0,10); // heure du Cameroun
export const answer=(status,v)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json'}});
export const ready=()=>!!(process.env.VAPID_PUBLIC&&process.env.VAPID_PRIVATE);
// Prévient l'autre personne que « me » a écrit. Renvoie le nombre d'envois réussis, ou -1 si la liste est illisible.
export const warnOther=async(me,h,msg)=>{
  const list=await fetch(BASE+'abonnements?pageSize=50',{headers:h});
  if(!list.ok)return -1;
  const docs=((await list.json()).documents||[]).filter(d=>NAMES[d.fields.who?.stringValue]&&d.fields.who.stringValue!==me);
  webpush.setVapidDetails('https://notre-rencontre.netlify.app',process.env.VAPID_PUBLIC,process.env.VAPID_PRIVATE);
  const body=JSON.stringify(msg||{title:NAMES[me]+' t’a écrit un mot',body:'Ouvre l’enveloppe pour le lire.',tag:'mot'});
  let sent=0;
  await Promise.all(docs.map(async d=>{
    try{await webpush.sendNotification(JSON.parse(d.fields.sub.stringValue),body,{TTL:86400,urgency:'high'});sent++}
    catch(e){if(e.statusCode===404||e.statusCode===410)await fetch('https://firestore.googleapis.com/v1/'+d.name,{method:'DELETE',headers:h}).catch(()=>{})}
  }));
  return sent;
};
