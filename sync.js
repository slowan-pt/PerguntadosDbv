let syncing=false,clubStatus='',clubData=read('cloud',null)
// O servidor aceita até 300 perguntas por envio; partidas maiores (infinito
// longo) são fatiadas em envios menores com o mesmo total de pontos/acertos.
function makeUploads(id,player,points,ok,n){
 const uploads=[];let left={points,ok,n}
 while(left.n>0){
  const cn=Math.min(300,left.n)
  const cok=Math.max(0,Math.min(cn,left.ok-(left.n-cn)))
  const cpoints=Math.max(0,Math.min(160*cn,left.points-160*(left.n-cn)))
  uploads.push({id:uploads.length?crypto.randomUUID():id,player,points:cpoints,ok:cok,n:cn})
  left={points:left.points-cpoints,ok:left.ok-cok,n:left.n-cn}
 }
 return uploads
}
function pending(){
 const h=read('history',[]);let changed=false;const items=[]
 for(const row of h){
  if(row.upload&&!row.uploads){row.uploads=row.sent?[]:makeUploads(row.upload.id,row.upload.player,row.upload.points,row.upload.ok,row.upload.n);delete row.upload;changed=true}
  for(const u of row.uploads||[])if(!u.sent)items.push(u)
 }
 if(changed)save('history',h)
 return items
}
function markSent(id){
 const h=read('history',[])
 for(const row of h)for(const u of row.uploads||[])if(u.id===id)u.sent=true
 save('history',h)
}
function cloudBoard(){
 const byPlayer=(clubData?.rows||[]).map(row=>({...row,...roster[row.player],me:row.player===myId()}))
 const byUnit=units.map((name,unit)=>{
 const members=byPlayer.filter(x=>x.unit===unit)
 const sum=key=>members.reduce((a,x)=>a+x[key],0)
 return {name,players:members.length,points:sum('points'),games:sum('games'),ok:sum('ok'),me:profile?.unit===unit}
 }).sort((a,b)=>b.points-a.points||b.ok-a.ok)
 const data=tab?byUnit:byPlayer
 const stamp=clubData?new Date(clubData.time).toLocaleString('pt-BR'):''
 return '<h2>Ranking do clube</h2><p>Pontos acumulados nas partidas sincronizadas. A pontuação acompanha seu nome em qualquer celular.</p>'+
 '<div class="chips">'+['👤 Por DBV','🦁 Por unidade'].map((label,i)=>btn(label,'switchRank('+i+',true)',tab===i?'sel':'')).join('')+'</div>'+
 '<div class="sync"><div role="status">'+esc(clubStatus||'Consultando…')+'<em>'+stamp+(pending().length?' · '+pending().length+' a enviar':'')+'</em></div>'+btn('↻ Atualizar','syncClub()')+'</div>'+
 (data.map((x,i)=>'<div class="entry '+(x.me?'mine':'')+'"><strong>'+(data.findIndex(y=>y.points===x.points&&y.ok===x.ok)+1)+'º</strong><div>'+esc(x.name)+'<em>'+(tab?x.players+' DBVs':esc(units[x.unit]))+' · '+x.games+' partida'+(x.games===1?'':'s')+' · '+x.ok+' acertos</em></div><b>'+x.points+' pts</b></div>').join('')||'<p>'+(clubData?'Ainda não há partidas sincronizadas.':'Aguardando a classificação do clube.')+'</p>')+
 '<p>Em caso de empate, vale o maior número de acertos. Partidas de visitantes e rivais simulados ficam fora do ranking.</p>'
}
function redrawClub(){
 const summary=$('sharedScore')
 if(summary){
  const row=clubData?.rows.find(x=>x.player===myId())
  const total=row?row.points+' pontos · '+rankNumber(clubData.rows,row)+'ª posição · '+row.games+' partida'+(row.games===1?'':'s'):clubData?'0 pontos · Nenhuma partida sincronizada':'Consultando ranking…'
  summary.textContent=total+(pending().length?' · Sincronização pendente':clubStatus.includes('Falha')||clubStatus.includes('Sem internet')?' · Sem conexão':'')
 }
 document.getElementById('resultSpeech')?.update?.()
 if($('clubView')&&$('rank'))$('rank').innerHTML=cloudBoard()
 if($('sendState'))$('sendState').textContent=clubStatus+(pending().length?' · '+pending().length+' a enviar':'')
}
async function syncClub(){
 if(!roster.length||syncing)return
 syncing=true;clubStatus='Sincronizando…';redrawClub()
 let capped=false
 try{
 do{
 const item=pending()[0]
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000)
 try{
 const res=await fetch('/api/ranking',{cache:'no-store',method:item?'POST':'GET',headers:{'Content-Type':'application/json'},body:item?JSON.stringify(item):undefined,signal:controller.signal})
 if(res.status===429){
  // Teto diário: mantém o item na fila para enviar depois, sem travar o resto.
  const data=await res.json().catch(()=>null)
  if(Array.isArray(data?.rows)){clubData={time:Date.now(),rows:data.rows};save('cloud',clubData)}
  capped=true;break
 }
 if(res.status===422&&item){markSent(item.id);continue}
 if(!res.ok)throw Error('sync')
 const rows=await res.json()
 if(!Array.isArray(rows))throw Error('sync')
 clubData={time:Date.now(),rows};save('cloud',clubData)
 if(item){markSent(item.id);if(pending()[0]?.id===item.id)throw Error('storage')}
 }finally{clearTimeout(timeout)}
 }while(pending().length)
 clubStatus=capped?'Limite diário do ranking atingido. Seus pontos ficam guardados neste aparelho e serão enviados depois.':'Ranking sincronizado'
 }catch{clubStatus=navigator.onLine?'Falha ao sincronizar. Nova tentativa automática.':'Sem internet · dados deste aparelho'}
 finally{syncing=false;redrawClub()}
}
function queueResult(g,h){
 const player=roster.findIndex(x=>x.unit===g.person.unit&&x.name===g.person.name)
 if(player<0||!g.n)return
 h.at(-1).uploads=makeUploads(g.uuid||crypto.randomUUID(),player,g.points,g.ok,g.n)
}
window.addEventListener('online',()=>{if(pending().length||$('clubView')||$('sharedScore'))syncClub()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(pending().length||$('clubView')))syncClub()})
setInterval(()=>{if(!document.hidden&&navigator.onLine&&($('clubView')||$('sharedScore')||pending().length))syncClub()},60000)

// Import only completed solo games with a stable ID. The server records duels directly.
function importSoloScores(player){
 const person=directory[player]
 const history=read('history',[])
 let changed=false
 for(const row of history){
  if(row.upload||row.uploads||row.sent||row.duel||row.cat==='Duelo'||!row.roundId||!row.n)continue
  if(row.unit!==person.unit||row.name!==person.name)continue
  row.uploads=makeUploads(row.roundId,player,row.points,row.ok,row.n)
  changed=true
 }
 if(changed)save('history',history)
}
