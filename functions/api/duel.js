// Perguntas de múltipla escolha são os primeiros índices do banco gerado
// (mastros/encaixe entram depois). verifyQuestions.cjs confere este número.
const MC_QUESTIONS=204
const res=(body,status=200)=>Response.json({...body,now:Date.now()},{status,headers:{'Cache-Control':'no-store'}})
const fail=(error,status=400)=>res({error},status)
function mix(a){for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const player=(key,id)=>({key,id,uuid:crypto.randomUUID(),points:0,ok:0,chain:0,answer:null})
export async function onRequestPost({request,env}){
 const db=env.DB,now=Date.now()
 if(!request.headers.get('Content-Type')?.startsWith('application/json')||Number(request.headers.get('content-length'))>1024)return fail('Dados inválidos')
 const {op,code,key,id,to,n,round,choice}=await request.json().catch(()=>null)||{}
 const valid=i=>Number.isInteger(i)&&i>=0&&i<46
 const me=valid(id)?id:null
 if(!/^[a-f0-9-]{36}$/.test(key))return fail('Identificação inválida')
 if(op==='inbox'){
  if(me===null)return fail('Selecione seu nome')
  const {results}=await db.prepare("SELECT code,json_extract(state,'$.p[0].id') AS host,json_extract(state,'$.n') AS n FROM duels WHERE target=? AND expires>? ORDER BY expires DESC LIMIT 8").bind(me,now).all()
  return res({invites:results})
 }
 if(op==='create'){
  if(![5,10,20,30].includes(n)||to!=null&&(me===null||!valid(to)||me===to))return fail('Confira o convite')
  const pin=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
  let letters=[],last
  function options(){
   if(!letters.length){letters=mix([0,1,2,3]);if(letters[3]===last)letters.reverse()}
   const a=mix([1,2,3]);last=letters.pop();a.splice(last,0,0);return a
  }
  const state={n,p:[player(key,me)],target:to??null,index:0,deck:mix(Array.from({length:MC_QUESTIONS},(_,i)=>i)).slice(0,n).map(q=>[q,options()])}
  await db.prepare('DELETE FROM duels WHERE expires<?').bind(now).run()
  const created=await db.prepare('INSERT OR IGNORE INTO duels(code,state,target,expires) VALUES(?,?,?,?)').bind(pin,JSON.stringify(state),to??null,now+600000).run()
  return created.meta.changes?res({code:pin}):fail('Crie outra sala')
 }
 if(!/^\d{6}$/.test(code))return fail('Digite os seis números')
 for(let retry=0;retry<5;retry++){
  const row=await db.prepare('SELECT * FROM duels WHERE code=? AND expires>?').bind(code,Date.now()).first()
  if(!row)return fail('Sala encerrada ou código inválido',404)
  const s=JSON.parse(row.state),prev=row.state,t=Date.now()
  let side=s.p.findIndex(x=>x.key===key)
  if(op==='join'&&side<0){
   if(s.start)return fail('Sala já ocupada')
   if(s.target!=null&&s.target!==me)return fail('Este convite é pessoal. Selecione o nome convidado.')
   if(me!==null&&me===s.p[0].id)return fail('Escolha um jogador diferente')
   side=1;s.p.push(player(key,me));s.start=t+4800;s.end=s.start+25000
  }
  if(side<0)return fail('Entre com o código',403)
  if(op==='cancel'&&!s.start){
   await db.prepare('DELETE FROM duels WHERE code=? AND rev=?').bind(code,row.rev).run()
   return res({closed:true})
  }
  if(s.start&&!s.done){
   while(t>=s.end+3500){
    if(s.index+1>=s.n){s.done=true;break}
    s.index++;s.start=s.end+3500;s.end=s.start+25000
    for(const p of s.p){if(p.answer===null)p.chain=0;p.answer=null}
   }
   const p=s.p[side]
   if(op==='answer'&&!s.done&&round===s.index&&t>=s.start&&t<s.end&&p.answer===null&&Number.isInteger(choice)&&choice>=0&&choice<=3){
    p.answer=choice
    if(s.deck[round][1][choice]===0){
     p.chain++;p.ok++;p.points+=Math.round(1.1*(100+Math.ceil((s.end-t)/1000)+(p.chain>=3?20:0)))
    }else p.chain=0
    if(s.p.every(a=>a.answer!==null))s.end=t
   }
  }
  if(JSON.stringify(s)!==prev){
   const w=await db.prepare('UPDATE duels SET state=?,rev=rev+1,target=?,expires=? WHERE code=? AND rev=?').bind(JSON.stringify(s),s.start?null:s.target,t+3600000,code,row.rev).run()
   if(!w.meta.changes)continue
  }
  if(s.done){
   // Mesmo teto diário do ranking solo: duelo acima do teto não grava pontos.
   const inserts=s.p.filter(a=>a.id!==null).map(a=>db.prepare('INSERT INTO games(id,player,points,ok,n) SELECT ?,?,?,?,? WHERE (SELECT COALESCE(SUM(n),0) FROM games WHERE player=? AND created>unixepoch()-86400)+?<=600 ON CONFLICT(id) DO NOTHING').bind(a.uuid,a.id,a.points,a.ok,s.n,a.id,s.n))
   if(inserts.length)await db.batch(inserts)
  }
  return res({side,code,n:s.n,index:s.index,start:s.start,end:s.end,done:s.done,card:s.start?s.deck[s.index]:null,p:s.p.map((a,i)=>({id:a.id,points:a.points,ok:a.ok,ready:a.answer!==null,answer:i===side?a.answer:null}))})
 }
 return fail('Tente novamente',409)
}

