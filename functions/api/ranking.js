// Ranking do clube: sistema de honra com tetos anti-poluição.
// Sem autenticação de jogador (a seleção do nome não prova identidade),
// mas nenhum envio isolado nem o acumulado de 24h pode explodir o ranking.
// Tetos (ver README): até 300 perguntas por envio (o cliente fatia o modo
// infinito), até 600 perguntas por jogador em 24h e até 60 envios por hora.
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
const MAX_N=300,DAY_N=600,HOUR_GAMES=60
const board=async env=>{
  const {results}=await env.DB.prepare('SELECT player,points,ok,n,games FROM totals ORDER BY points DESC,ok DESC,player').all()
  return results
}
export async function onRequest({request,env}){
  if(request.method==='DELETE'){
    // Moderação: apaga uma partida pelo id; o trigger untally desconta do total.
    if(!env.ADMIN_TOKEN)return reply({error:'Moderação não configurada (ADMIN_TOKEN)'},503)
    const given=(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'')
    let diff=given.length^env.ADMIN_TOKEN.length
    for(let i=0;i<Math.max(given.length,env.ADMIN_TOKEN.length);i++)diff|=(given.charCodeAt(i)||0)^(env.ADMIN_TOKEN.charCodeAt(i)||0)
    if(diff)return reply({error:'Não autorizado'},401)
    const id=new URL(request.url).searchParams.get('id')||''
    if(!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id))return reply({error:'id inválido'},422)
    const r=await env.DB.prepare('DELETE FROM games WHERE id=?').bind(id).run()
    return reply({deleted:r.meta?.changes||0})
  }
  if(request.method==='POST'){
    if(!request.headers.get('content-type')?.startsWith('application/json')||Number(request.headers.get('content-length'))>1024)return reply({},400)
    const body=await request.text()
    if(body.length>1024)return reply({},413)
    let data
    try{data=JSON.parse(body)}catch{return reply({},400)}
    const {id,player,points,ok,n}=data||{}
    if(typeof id!=='string'||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)||
      ![player,points,ok,n].every(Number.isSafeInteger)||player<0||player>=46||
      n<1||n>MAX_N||ok<0||ok>n||points<0||points>160*n)return reply({error:'Partida fora dos limites'},422)
    // Insert condicional atômico: só grava se os tetos de 24h/1h permitirem.
    const r=await env.DB.prepare(
      'INSERT INTO games(id,player,points,ok,n) SELECT ?,?,?,?,? WHERE '+
      '(SELECT COALESCE(SUM(n),0) FROM games WHERE player=? AND created>unixepoch()-86400)+?<=? AND '+
      '(SELECT COUNT(*) FROM games WHERE player=? AND created>unixepoch()-3600)<? '+
      'ON CONFLICT(id) DO NOTHING'
    ).bind(id,player,points,ok,n,player,n,DAY_N,player,HOUR_GAMES).run()
    if(!r.meta?.changes){
      // Sem gravar: ou é reenvio idempotente (id já existe) ou bateu no teto.
      const exists=await env.DB.prepare('SELECT id FROM games WHERE id=?').bind(id).first()
      if(!exists)return reply({error:'Limite do ranking atingido por agora; tente mais tarde',rows:await board(env)},429)
    }
  }else if(request.method!=='GET')return reply({},405)
  return reply(await board(env))
}
