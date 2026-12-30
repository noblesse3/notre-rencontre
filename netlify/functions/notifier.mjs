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
  // Refusé par Google si le jeton est faux ; 404 si aucun mot n'a été écrit aujourd'hui
  const word=await fetch(BASE+'mots/'+today()+'_'+me,{headers:h});
  if(!word.ok)return answer(word.status===404?409:401,{erreur:'mot'});
  const sent=await warnOther(me,h);
  return sent<0?answer(502,{erreur:'abonnements'}):answer(200,{envoyes:sent});
};
