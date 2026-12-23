let syncing=false,clubStatus='',clubData=read('cloud',null)
function pending(){return read('history',[]).filter(h=>h.upload&&!h.sent)}
function cloudBoard(){
 const byPlayer=(clubData?.rows||[]).map(row=>({...row,...roster[row.player],me:profile?.name===roster[row.player].name}))
 const byUnit=units.map((name,unit)=>{
 const members=byPlayer.filter(x=>x.unit===unit)
 const sum=key=>members.reduce((a,x)=>a+x[key],0)
 return {name,players:members.length,points:sum('points'),games:sum('games'),ok:sum('ok'),me:profile?.unit===unit}
 }).sort((a,b)=>b.points-a.points||b.ok-a.ok)
 const data=tab?byUnit:byPlayer
 const stamp=clubData?new Date(clubData.time).toLocaleString('pt-BR'):''
 return '<h2>Ranking do clube</h2><p>Pontos acumulados nas partidas sincronizadas. Todos os celulares com o link do clube veem esta classificação.</p>'+
 '<div class="chips">'+['👤 Por DBV','🦁 Por unidade'].map((label,i)=>btn(label,'switchRank('+i+',true)',tab===i?'sel':'')).join('')+'</div>'+
 '<div class="sync"><div role="status">'+esc(clubStatus||'Consultando…')+'<em>'+stamp+(pending().length?' · '+pending().length+' a enviar':'')+'</em></div>'+btn('↻ Atualizar','syncClub()')+'</div>'+
 (data.map((x,i)=>'<div class="entry '+(x.me?'mine':'')+'"><strong>'+(data.findIndex(y=>y.points===x.points&&y.ok===x.ok)+1)+'º</strong><div>'+esc(x.name)+'<em>'+(tab?x.players+' DBVs':esc(units[x.unit]))+' · '+x.games+' partida'+(x.games===1?'':'s')+' · '+x.ok+' acertos</em></div><b>'+x.points+' pts</b></div>').join('')||'<p>'+(clubData?'Ainda não há partidas sincronizadas.':'Aguardando a classificação do clube.')+'</p>')+
 '<p>Em caso de empate, vale o maior número de acertos. Partidas de visitantes e rivais simulados ficam fora do ranking.</p>'
}
function redrawClub(){
 document.getElementById('resultSpeech')?.update?.()
 if($('clubView')&&$('rank'))$('rank').innerHTML=cloudBoard()
 if($('sendState'))$('sendState').textContent=clubStatus+(pending().length?' · '+pending().length+' a enviar':'')
}
async function syncClub(){
 if(!roster.length||syncing)return
 syncing=true;clubStatus='Sincronizando…';redrawClub()
 try{
 const raw=new TextEncoder().encode('ranking-v1:'+read('access',''))
 const token=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),v=>v.toString(16).padStart(2,'0')).join('')
 do{
 const item=pending()[0]
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000)
 try{
 const res=await fetch('/api/ranking',{cache:'no-store',method:item?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:item?JSON.stringify(item.upload):undefined,signal:controller.signal})
 if(!res.ok)throw Error('sync')
 const rows=await res.json()
 if(!Array.isArray(rows))throw Error('sync')
 clubData={time:Date.now(),rows};save('cloud',clubData)
 if(item){const h=read('history',[]);for(const row of h)if(row.upload?.id===item.upload.id)row.sent=true;save('history',h);if(pending()[0]?.upload.id===item.upload.id)throw Error('storage')}
 }finally{clearTimeout(timeout)}
 }while(pending().length)
 clubStatus='Ranking sincronizado'
 }catch{clubStatus=navigator.onLine?'Falha ao sincronizar. Nova tentativa automática.':'Sem internet · dados deste aparelho'}
 finally{syncing=false;redrawClub()}
}
function queueResult(g,h){
 const player=roster.findIndex(x=>x.unit===g.person.unit&&x.name===g.person.name)
 if(player<0||!g.n)return
 h.at(-1).upload={id:g.uuid||crypto.randomUUID(),player,points:g.points,ok:g.ok,n:g.n}
}
window.addEventListener('online',()=>{if(pending().length||$('clubView'))syncClub()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(pending().length||$('clubView')))syncClub()})
setInterval(()=>{if(!document.hidden&&navigator.onLine&&($('clubView')||pending().length))syncClub()},60000)
