// Chaque matin : range les mots préparés dont le jour est arrivé et prévient l'autre personne.
// Se connecte avec le compte robot@example.com (code dans la variable ROBOT_CODE de Netlify).
import {NAMES,BASE,today,ready,warnOther} from '../envoi.mjs';
const KEY='AIzaSyAbbb8yipqGHEbljYWDHm0nyUQzVOK7a0U';
export default async()=>{
  if(!process.env.ROBOT_CODE){console.log('Variable ROBOT_CODE manquante');return}
  const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+KEY,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:'robot@example.com',password:process.env.ROBOT_CODE,returnSecureToken:true})});
  if(!r.ok){console.log('Connexion du robot refusée',r.status);return}
  const h={authorization:'Bearer '+(await r.json()).idToken};
  const l=await fetch(BASE+'futurs?pageSize=200',{headers:h});
  if(!l.ok){console.log('Lecture refusée : règles Firestore à vérifier',l.status);return}
  const t=today(),due=((await l.json()).documents||[]).filter(d=>d.fields.date.stringValue<=t&&NAMES[d.fields.who.stringValue]);
  for(const d of due){
    const {who,date,text,at}=d.fields,id=date.stringValue+'_'+who.stringValue;
    // exists=false : ne remplace jamais un mot déjà présent
    const w=await fetch(BASE+'mots/'+id+'?currentDocument.exists=false',{method:'PATCH',headers:{...h,'content-type':'application/json'},body:JSON.stringify({fields:{who,date,text,at}})});
    if(!w.ok&&w.status!==409){console.log('Mot non rangé',id,w.status);continue}
    if(w.ok&&date.stringValue===t&&ready())console.log(id,'notifications envoyées :',await warnOther(who.stringValue,h).catch(()=>'échec'));
    await fetch('https://firestore.googleapis.com/v1/'+d.name,{method:'DELETE',headers:h});
  }
  console.log('Terminé,',due.length,'mot(s) du jour');
};
// 7h au Cameroun et en Allemagne l'hiver, puis deux passages de secours (heures UTC)
export const config={schedule:'0 6,7,8 * * *'};
