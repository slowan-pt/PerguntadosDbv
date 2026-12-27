// Testa a API de ranking (e o teto no duelo) com um D1 mockado em SQLite.
const {DatabaseSync}=require('node:sqlite')
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('schema.sql','utf8'))
db.exec(fs.readFileSync('duel.sql','utf8'))
function wrap(stmt,args=[]){
  return {
    bind:(...a)=>wrap(stmt,a),
    run:()=>{const r=stmt.run(...args);return {meta:{changes:Number(r.changes)}}},
    all:()=>({results:stmt.all(...args)}),
    first:()=>stmt.get(...args)||null,
  }
}
const env={ADMIN_TOKEN:'token-de-teste',DB:{
  prepare:sql=>wrap(db.prepare(sql)),
  batch:async stmts=>stmts.map(s=>s.run()),
}}
const post=async(body,headers={})=>{
  const {onRequest}=await import('./functions/api/ranking.js')
  return onRequest({env,request:new Request('https://dbv.test/api/ranking',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)})})
}
const game=(player,n,points=n*100,ok=n)=>({id:crypto.randomUUID(),player,points,ok,n})
;(async()=>{
  // Envio normal entra e aparece no ranking
  let r=await post(game(0,10));assert.equal(r.status,200)
  let rows=await r.json();assert.equal(rows[0].points,1000)
  // n absurdo é rejeitado
  r=await post(game(0,100000,16000000,100000));assert.equal(r.status,422)
  r=await post(game(0,301));assert.equal(r.status,422)
  // Reenvio idempotente não duplica
  const g=game(1,10);assert.equal((await post(g)).status,200);assert.equal((await post(g)).status,200)
  assert.equal(db.prepare('SELECT games FROM totals WHERE player=1').get().games,1)
  // Teto diário: 2400 perguntas/24h por jogador
  for(let i=0;i<8;i++)assert.equal((await post(game(2,300))).status,200)
  r=await post(game(2,1));assert.equal(r.status,429,'acima de 2400/dia deve dar 429')
  const capped=await r.json();assert(Array.isArray(capped.rows),'429 devolve o ranking atual')
  // Outro jogador não é afetado pelo teto alheio
  assert.equal((await post(game(3,10))).status,200)
  // Moderação: DELETE sem token recusado, com token apaga e desconta
  const {onRequest}=await import('./functions/api/ranking.js')
  const del=(id,token)=>onRequest({env,request:new Request('https://dbv.test/api/ranking?id='+id,{method:'DELETE',headers:token?{Authorization:'Bearer '+token}:{}})})
  r=await del(g.id);assert.equal(r.status,401)
  r=await del(g.id,'errado');assert.equal(r.status,401)
  r=await del(g.id,'token-de-teste');assert.equal(r.status,200)
  assert.equal((await r.json()).deleted,1)
  assert.equal(db.prepare('SELECT count(*) n FROM totals WHERE player=1').get().n,0)
  assert.equal((await post(g)).status,410,'reenvio não ressuscita resultado removido')
  const audit=await post({player:1,audit:[g.id,crypto.randomUUID()]})
  assert.equal(audit.status,200)
  assert.deepEqual(await audit.json(),{confirmed:[],removed:[g.id]})
  const accepted=game(5,10);assert.equal((await post(accepted)).status,200)
  assert.equal((await post({...accepted,points:accepted.points+1})).status,409)
  assert.deepEqual(await (await post({player:5,audit:[accepted.id]})).json(),{confirmed:[accepted.id],removed:[]})
  // Sem ADMIN_TOKEN configurado, moderação fica desligada
  r=await onRequest({env:{DB:env.DB},request:new Request('https://dbv.test/api/ranking?id='+g.id,{method:'DELETE',headers:{Authorization:'Bearer x'}})})
  assert.equal(r.status,503)
  // Duelo validado pelo servidor grava mesmo no teto solo
  const {onRequestPost}=await import('./functions/api/duel.js')
  const key=crypto.randomUUID()
  const state={n:5,target:null,index:4,deck:[[0,[0,1,2,3]]],start:Date.now()-1000,end:Date.now()+1000,done:true,
    p:[{key,id:2,uuid:crypto.randomUUID(),points:500,ok:5,chain:0,answer:0},
       {key:crypto.randomUUID(),id:4,uuid:crypto.randomUUID(),points:400,ok:4,chain:0,answer:1}]}
  db.prepare('INSERT INTO duels(code,state,target,expires) VALUES(?,?,?,?)').run('123456',JSON.stringify(state),null,Date.now()+600000)
  r=await onRequestPost({env,request:new Request('https://dbv.test/api/duel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'poll',code:'123456',key})})})
  assert.equal(r.status,200)
  assert.equal(db.prepare('SELECT COALESCE(SUM(n),0) s FROM games WHERE player=2').get().s,2405,'duelo acima do teto solo grava')
  assert.equal(db.prepare('SELECT points FROM totals WHERE player=4').get().points,400,'duelo abaixo do teto grava')
  console.log('OK ranking')
  db.close()
})().catch(e=>{console.error(e);process.exit(1)})

