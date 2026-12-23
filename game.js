let view='',pendingPin=new URLSearchParams(location.search).get('sala'),epoch=0,clockLoop,networkLoop,room=null,offset=0,sending=false,lastScreen='',lastSound=''
const device=read('device',null)||crypto.randomUUID()
save('device',device)
const myId=()=>roster.findIndex(m=>m.name===profile?.name&&m.unit===profile?.unit)
function page(v,status=''){
 epoch++;clearInterval(timer);clearInterval(clockLoop);clearTimeout(networkLoop)
 document.querySelector('.zoomKnot')?.remove();$('endInfinite')?.remove();portrait(v);view=v;document.body.className=v;uniform.hidden=true;ui.hidden=false;ui.innerHTML='';$('status').textContent=status;window.scrollTo(0,0)
 document.querySelectorAll('.ghost,.live').forEach(e=>e.remove());drag=null
}
function art(id){return '<img class="starter" alt="" src="avatares/'+String(id).padStart(2,'0')+'.jpg">'}
function home(){
 page('welcome','1 / 3')
 const previous=read('startPair',[])
 const pair=[]
 while(pair.length<2){
  const id=nextPortrait()
  if(!previous.includes(id)&&!pair.includes(id))pair.push(id)
 }
 save('startPair',pair)
 ui.innerHTML='<div class="splash">'+art(pair[0])+'<div class="logo">Perguntados<br><span>DBV</span></div>'+art(pair[1])+'</div><h1>Qual é sua unidade?</h1><div class="units">'+units.map((u,i)=>btn('<span>'+badges[i]+'</span>'+u+'<b>›</b>','selectUnit('+i+')')).join('')+'</div><div class="menu">'+btn('Instalar','installGame()')+'</div><a class="credits" href="creditos.html">Créditos das imagens</a>'
}
function selectUnit(i){
 unit=i;page('players','2 / 3')
 const list=directory.map((p,j)=>p.unit===unit?btn(esc(p.name),'selectPerson('+j+')',profile?.name===p.name&&profile?.unit===unit?'selected':''):'').join('')
 ui.innerHTML='<small>'+badges[i]+' '+units[i]+'</small><h1>Quem vai jogar?</h1>'+(list?'<div class="names">'+list+'</div>'+(roster.length?'<p>Seus pontos e acertos entram no ranking do clube.</p>':'<p>Ranking neste aparelho</p><details><summary>Visitante ou acesso ao ranking do clube</summary>'+localPicker()+'</details>'):localPicker())+btn('← Outra unidade','home()')
}
function selectPerson(i,name){
 cat='Todas'
 profile=directory[i]||(name?{name,unit}:guest());save('profile',profile)
 if(pendingPin){const pin=pendingPin;pendingPin=null;history.replaceState(null,'',location.pathname);challenge(pin)}else setup()
}
function setup(){
 page('setup','3 / 3')
 const saved=savedRound()
 ui.innerHTML='<small>'+badges[unit]+' '+esc(profile.name)+'</small><h1>Monte sua partida</h1><div id="inbox"></div>'+
 (saved?.person.name===profile.name&&saved.person.unit===unit?btn('Continuar partida salva','resume()','primary'):'')+
 playerStats(saved)+topicMenu()+'<h3>Quantas perguntas?</h3><div class="chips">'+[5,10,20,30,0].map(n=>btn(n||'∞','setQty('+n+')',qty===n?'sel':'')).join('')+'</div>'+'<div class="playModes">'+btn('▶ Jogar sozinho','launch()','primary')+btn('⚡ Desafiar amigos','challenge()','fight')+'</div>'+btn('← Trocar jogador','selectUnit(unit)')
 inbox()
}
function guideDown(target){
 if(!target)return
 const delta=target.getBoundingClientRect().top-innerHeight*.36
 if(delta>0)window.scrollBy({top:delta,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function setCat(i){
 cat=cats[i]
 for(const b of ui.querySelectorAll('.topics button'))b.classList.toggle('sel',b.getAttribute('onclick')==='setCat('+i+')')
 guideDown(ui.querySelector('.topics + h3'))
}
function setQty(i){
 qty=i;save('qty',qty)
 ui.querySelectorAll('.chips button').forEach((b,j)=>b.classList.toggle('sel',[5,10,20,30,0][j]===qty))
 guideDown(ui.querySelector('.playModes'))
}
function launch(){
 const existing=savedRound();if(existing)archiveRound(existing)
 page('intro');const token=epoch
 ui.innerHTML='<div class="spin">★</div><h1>'+esc(cat)+'</h1><p>Prepare-se!</p>'
 setTimeout(()=>{if(epoch===token)play()},1500)
}
function showRanking(){
 const back=view==='welcome'?home:view==='players'?()=>selectUnit(unit):view==='challenge'?()=>challenge():setup
 page('ranking');general();ui.firstElementChild.textContent='← Voltar';ui.firstElementChild.onclick=back
}
function leavePage(){
 if(view==='playing'){if(!confirm('Sair da partida? Seu progresso ficará salvo.'))return;setup()}
 else if(view==='battle'){if(confirm('Sair do duelo? O tempo continuará correndo.'))challenge()}
 else if(view==='lobby'){cancelRoom()}
 else if(view==='challenge'||view==='result'||view==='intro')setup()
 else home()
}
function layout(){
 const q=$('answers')
 if(!q)return
 q.classList.toggle('long',Array.from(q.children).some(e=>e.textContent.length>64))
 let font=Number.parseFloat(getComputedStyle(q.firstChild).fontSize)
 while(font>11&&($('actions').getBoundingClientRect().bottom>innerHeight-3||Array.from(q.children).some(e=>e.scrollHeight>e.clientHeight+2))){q.style.setProperty('--fs',--font+'px')}
}
function solo(){
 document.body.className=view='playing';portrait('solo'+game.uuid+'/'+game.id);draw();askWithAvatar(uniform.hidden?ui:uniform)
 if(!game.qty&&!$('endInfinite'))$('status').insertAdjacentHTML('afterend','<button id="endInfinite" onclick="endInfinite()">Encerrar perguntas</button>')
 if(!uniform.hidden){document.body.classList.add('uniformQ');return}
 if($('answers'))layout();else document.body.classList.add('polesQ')
}
async function api(op,data={},tries=0){try{
 const headers={'Content-Type':'application/json'}
 if(roster.length){
 const raw=new TextEncoder().encode('ranking-v1:'+read('access',''))
 headers.Authorization='Bearer '+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),v=>v.toString(16).padStart(2,'0')).join('')
 }
 const t=Date.now(),r=await fetch('/api/duel',{method:'POST',headers,body:JSON.stringify({op,id:myId(),key:device,...data}),signal:AbortSignal.timeout(9000)})
 if(r.status>=500)throw new TypeError('Servidor indisponível');const x=await r.json()
 if(!r.ok)throw Error(x.error||'Não foi possível entrar.')
 offset=x.now-(t+Date.now())/2
 return x
}catch(e){if((e.name==='TypeError'||e.name==='TimeoutError'||e.name==='SyntaxError')&&tries<1&&op!=='create')return api(op,data,tries+1);if(e.name!=='Error')throw Error('Conexão instável. Tente novamente.');throw e}
}
async function inbox(){
 const token=epoch;if(myId()<0)return
 try{
 const {invites}=await api('inbox')
 if(token!==epoch)return
 $('inbox').innerHTML=invites.map(v=>btn('🔔 '+esc(roster[v.host].name)+' · '+v.n+' perguntas · Aceitar','joinRoom('+v.code+')','primary')).join('')
 }catch{}
 if(token===epoch)networkLoop=setTimeout(inbox,view==='setup'?20000:6000)
}
function challenge(pin=''){
 page('challenge','1 × 1')
 ui.innerHTML='<img class="duo" src="dupla.png" alt=""><h1>Duelo ao vivo</h1><p>Mesmas perguntas, 25 segundos e <strong>+10% de pontos</strong> por acerto. Só questões de múltipla escolha.</p><div id="inbox"></div>'+
 (read('room',null)?btn('Voltar à sala '+read('room'),'watch(read("room"))','primary').replace('watch(read("room"))','watch('+Number(read('room'))+')'):'')+
 '<div class="menu"><input id="pin" aria-label="Código da sala" inputmode="numeric" maxlength="6" placeholder="Código da sala">'+btn('Entrar','joinRoom()','sel')+'</div><h3>Criar sala</h3><select id="opponent"><option value="">Por código ou QR Code</option>'+roster.map((m,i)=>i===myId()?'':'<option value="'+i+'">'+esc(m.name)+' · '+units[m.unit]+'</option>').join('')+'</select><select id="length">'+[5,10,20,30].map(n=>'<option value="'+n+'">'+n+' perguntas</option>').join('')+'</select>'+btn('Criar e convidar','createRoom()','primary')+'<p id="error" role="alert"></p>'+btn('← Voltar','setup()')
 $('pin').value=pin;inbox()
}
function note(msg){if($('error'))$('error').textContent=msg;else alert(msg)}
async function createRoom(){
 const token=epoch
 if(sending)return;sending=true
 note('Criando sala…');try{const x=await api('create',{n:+$('length').value,to:$('opponent').value===''?null:+$('opponent').value});if(epoch===token)watch(x.code,true)}
 catch(e){if(epoch===token)note(e.message)}finally{sending=false}
}
async function joinRoom(code){
 const pin=String(code||$('pin')?.value||'').trim(),token=epoch
 if(!/^\d{6}$/.test(pin))return note('Digite os seis números da sala.')
 if(sending)return;sending=true
 if($('error'))note('Entrando…');try{const x=await api('join',{code:pin});if(epoch===token)watch(pin,false,x)}
 catch(e){if(epoch===token)note(e.message)}finally{sending=false}
}
function watch(pin,host=false,initial=null){
 page('lobby','Ao vivo');const code=String(pin);save('room',code);room=initial;lastScreen='';lastSound=''
 const link=location.origin+'/?sala='+code
 ui.innerHTML='<h1>Sala de duelo</h1><div class="pin">'+code+'</div><canvas id="qr"></canvas><p>Escaneie o QR Code ou digite o código na tela de desafios. A sala aguarda por até 10 minutos.</p><b>Aguardando o outro jogador…</b><p id="error"></p>'+btn('Cancelar','cancelRoom()')
 QR.toCanvas($('qr'),link,{width:210,margin:3})
 const token=epoch
 async function fetchRoom(){
 if(token!==epoch)return
 try{const x=await api('state',{code});if(token!==epoch)return
 if(!room||x.now>=room.now)room=x
 if($('error'))$('error').textContent=''
 tick()
 }catch(e){if(token!==epoch)return
 if(/encerrada|Entre com/.test(e.message)){save('room',null);challenge();note(e.message);return}
 if($('error'))$('error').textContent='Reconectando…';else if($('actions'))$('actions').textContent='Reconectando…'
 }
 if(token===epoch)networkLoop=setTimeout(fetchRoom,room?.start?1100:1800)
 }
 clockLoop=setInterval(tick,150);if(initial)tick();fetchRoom()
}
function cancelRoom(){const code=read('room');if(code)api('cancel',{code}).catch(()=>{});save('room',null);challenge()}
function tick(){
 const s=room;if(!s?.start||!['lobby','battle'].includes(view))return
 const me=s.p[s.side],other=s.p[1-s.side],now=Date.now()+offset
 const sec=Math.max(0,Math.ceil((s.end-now)/1000)),wait=Math.ceil((s.start-now)/1000)
 const opponent=roster[other.id]?.name||'Adversário'
 if(s.done){
 page('result','Duelo');save('room',null)
 const h=read('history',[]);if(!h.some(x=>x.duel===s.code+'-'+s.start)){h.push({...profile,cat:'Duelo',duel:s.code+'-'+s.start,points:me.points,ok:me.ok,n:s.n,date:new Date().toLocaleDateString('pt-BR')});save('history',h)}
 ui.innerHTML='<img class="duo" src="dupla.png"><h1>'+(me.points===other.points?'Empate!':me.points>other.points?'Você venceu!':'Fim do duelo')+'</h1><h2>'+me.points+' × '+other.points+'</h2><p>Você e '+esc(opponent)+' · '+me.ok+' de '+s.n+' acertos seus</p>'+btn('Novo duelo','challenge()','primary')+btn('Ranking','showRanking()')+btn('Início','setup()')
 if(roster.length)syncClub();resultSpeech(profile,me.points);feedback(me.points>=other.points);return
 }
 view='battle';$('status').textContent=me.points+' pts · +10%'
 const key=[s.index,wait>0?wait:0,me.answer,sec===0,other.ready].join('/')
 if(key===lastScreen){if($('time'))duelTime(sec);return}
 lastScreen=key
 if(wait>0){document.body.className='intro';ui.innerHTML='<div class="spin">'+wait+'</div><h1>Você × '+esc(opponent)+'</h1>';return}
 document.body.className='playing'
 portrait('battle'+s.index);const [id,opts]=s.card,x=bank[id]
 ui.innerHTML='<nav>Duelo '+(s.index+1)+' / '+s.n+'<progress value="'+(s.index+1)+'" max="'+s.n+'"></progress>'+x[0]+'</nav><h1>'+x[2]+'</h1>'+(x[1].startsWith('foto')?knotImage(x):'')+'<div id="time"><div></div></div><div id="answers">'+opts.map((v,i)=>btn('<span>'+'ABCD'[i]+'</span>'+x[v+3],'sendAnswer('+i+')',!sec?v===0?'yes':me.answer===i?'no':'':me.answer===i?'picked':'')).join('')+'</div><div id="actions">'+(!sec?(opts[me.answer]===0?'Acertou!':'Confira a resposta em verde'):(me.ready?'Resposta enviada · aguardando…':other.ready?'Seu adversário respondeu':'Escolha uma resposta'))+'</div>'
 if(!sec&&lastSound!==s.index){lastSound=s.index;feedback(opts[me.answer]===0)}
 askWithAvatar(ui);duelTime(sec);layout()
}
function duelTime(sec){$('time').dataset.t=sec+'s';$('time').firstChild.style.cssText='width:'+sec*4+'%;background:'+(sec<6?'#ff5770':'#ffd543')}
async function sendAnswer(choice){
 if(sending||room.p[room.side].ready)return
 const token=epoch;sending=true
 try{const x=await api('answer',{code:room.code,round:room.index,choice});if(token===epoch&&x.now>=room.now){room=x;tick()}}
 catch{if(token===epoch)$('actions').textContent='Falha na conexão. Toque de novo.'}finally{sending=false}
}

