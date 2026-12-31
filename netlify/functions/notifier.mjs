// Prévient l'autre personne qu'un mot du jour vient d'être envoyé.
// Le jeton Firebase de l'expéditeur sert à lire Firestore : les règles s'appliquent donc ici aussi.
import {NAMES,BASE,today,answer,ready,warnOther} from '../envoi.mjs';
export default async req=>{
  if(req.method!=='POST')return answer(405,{erreur:'methode'});
  if(!ready())return answer(503,{erreur:'cles manquantes'});
  const token=(req.headers.get('authorization')||'').replace('Bearer ','');
  let me;try{me=JSON.parse(Buffer.from(token.split('.')[1],'base64url')).email.split('@')[0]}catch{return answer(401,{erreur:'jeton'})}
  if(!NAMES[me])return answer(403,{erreur:'compte'});
  const h={authorization:'Bearer '+token};
  // « ?lu=2026-12-31_boris » : l'expéditeur vient de lire un mot de l'autre
  const lu=new URL(req.url).searchParams.get('lu');
  if(lu!==null){
    if(!/^\d{4}-\d{2}-\d{2}_(boris|darisca)$/.test(lu)||lu.endsWith('_'+me))return answer(400,{erreur:'mot'});
    const d=await fetch(BASE+'lus/'+lu,{headers:h});
    if(!d.ok)return answer(d.status===404?409:401,{erreur:'lecture'});
    const at=+(await d.json()).fields.at.integerValue;
    if(!(Math.abs(Date.now()-at)<864e5))return answer(409,{erreur:'trop ancien'});
    const sent=await warnOther(me,h,{title:NAMES[me]+' a lu ton mot',body:'L’enveloppe est ouverte.',tag:'lu'});
    return sent<0?answer(502,{erreur:'abonnements'}):answer(200,{envoyes:sent});
  }
  // Refusé par Google si le jeton est faux ; 404 si aucun mot n'a été écrit aujourd'hui
  const word=await fetch(BASE+'mots/'+today()+'_'+me,{headers:h});
  if(!word.ok)return answer(word.status===404?409:401,{erreur:'mot'});
  const sent=await warnOther(me,h);
  return sent<0?answer(502,{erreur:'abonnements'}):answer(200,{envoyes:sent});
};
