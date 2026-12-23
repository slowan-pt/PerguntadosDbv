const units=['Leões','Águia Dourada','Sempre Viva','Amor Perfeito','Diretoria e Apoio']
const badges=['🦁','🦅','🌸','💜','⭐']
const directory=/*DIRECTORY*/[]
let roster=[],profile=read('profile',null),unit=profile?.unit??0,tab=0,installPrompt
const guest=()=>({name:'Visitante',unit})
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
async function unlock(){
 const token=location.hash.slice(1)||read('access','')
 if(token){
 try{
 const bytes=str=>Uint8Array.from(atob(str),c=>c.charCodeAt(0))
 const key=await crypto.subtle.importKey('raw',bytes(token),{name:'AES-GCM'},false,['decrypt'])
 const data=bytes('ENCRYPTEDDATA')
 roster=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))))
 if(directory.length){
 const rename=p=>{
 if(!p)return
 const id=roster.findIndex(r=>r.name===p.name&&r.unit===p.unit)
 if(id>=0)p.name=directory[id].name
 }
 rename(profile);save('profile',profile)
 const h=read('history',[]);h.forEach(rename);save('history',h)
 const old=read('save',null);if(old){rename(old.person);save('save',old)}
 roster=directory
 }
 save('access',token)
 if(location.hash)history.replaceState(null,'',location.pathname)
 }catch{}
 }
 home();if(pending().length)syncClub()
}
function chooseUnit(u){unit=u;profile=null;save('profile',null);home()}
function choosePlayer(i){profile=roster[i];save('profile',profile);home()}
function picker(){
 const h=read('history',[]).filter(x=>x.name===(profile||guest()).name&&x.unit===unit)
 return '<div class="stats">'+['Pontos','Acertos','Respondidas','Sequência'].map((name,i)=>'<div><strong>'+h.reduce((t,x)=>i===3?Math.max(t,x.best||0):t+x[['points','ok','n'][i]],0)+'</strong><br>'+name+'</div>').join('')+'</div>'+
 '<h3>Sua unidade</h3><div class="chips">'+units.map((u,i)=>btn(badges[i]+' '+u,'chooseUnit('+i+')',unit===i?'sel':'')).join('')+'</div>'+
 (roster.length?'<h3>Seu nome</h3><em>Ao finalizar, seus pontos e acertos entram no ranking compartilhado do clube.</em><div class="names">'+roster.map((m,i)=>m.unit===unit?btn(esc(m.name)+'<em>'+esc(m.role)+'</em>','choosePlayer('+i+')',profile?.name===m.name?'sel':''):'').join('')+'</div>':'<p>Modo visitante · Use o link do clube para escolher seu nome.</p>')+
 btn('Ranking geral','general()')+' '+btn('Instalar no celular','installGame()','install')
}
function installGame(){if(installPrompt){installPrompt.prompt();installPrompt=null}else alert('No iPhone, abra no Safari e toque em Compartilhar → Adicionar à Tela de Início. No Android, use o menu do navegador → Instalar aplicativo ou Adicionar à tela inicial.')}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e})
function rivals(){return ['Bia Sol','Theo Luz','Dani Vale','Léo Serra','Isa Mar','Caio Reis','Eva Lima','Davi Luz','Lia Costa','Noé Cruz'].map((name,i)=>({name,unit:i%5,points:0}))}
function rows(team,local=false){
 const list=local?localTotals(read('history',[])):[...game.bots,{...game.person,points:game.points,me:true}]
 const teams=units.map((name,i)=>{
 const group=list.filter(x=>x.unit===i)
 return {name,points:group.reduce((a,x)=>a+x.points,local?0:game.base[i]),me:!local&&game.person.unit===i,count:local?group.reduce((n,x)=>n+x.games,0):group.length,ok:group.reduce((n,x)=>n+x.ok,0),players:new Set(group.map(x=>x.name)).size}
 })
 return (team?teams:list).sort((a,b)=>b.points-a.points||b.ok-a.ok)
}
function positions(){return [false,true].map(t=>rows(t).findIndex(x=>x.me)+1)}
function race(){
 const g=game
 g.bots.forEach(x=>x.points+=Math.random()<.69?Math.floor(g.max*(.72+.28*Math.random())):0)
 const now=positions()
 g.news=now.map((v,i)=>v<g.prev[i]?(i?units[g.person.unit]:'Você')+' passou '+rows(i)[v].name+' · '+v+'º '+(i?'por unidade':'por DBV'):'').filter(Boolean).join(' • ')
 g.prev=now
}
function boardRank(local=false){
 if(local&&roster.length)return cloudBoard()
 return '<h3>'+(local?'Ranking geral · neste aparelho':'Partida · rivais simulados')+'</h3><div class="chips">'+['👤 Por DBV','🦁 Por unidade'].map((t,i)=>btn(t,'switchRank('+i+','+local+')',tab===i?'sel':'')).join('')+'</div>'+
 (rows(tab,local).map((x,i,list)=>'<div class="entry '+(x.me?'mine':'')+'"><strong>'+rankNumber(list,x)+'º</strong><div>'+esc(x.name||'Visitante')+(x.me?' • você':'')+'<em>'+(tab?(local?x.players+' DBVs · '+x.count+' partidas':'Equipe simulada'):esc(units[x.unit]||'')+(local?' · '+x.games+' partida'+(x.games===1?'':'s')+' · '+x.ok+' acertos':''))+'</em></div><b>'+x.points+' pts</b></div>').join('')||'<p>Termine uma partida para entrar no ranking.</p>')
}
function switchRank(i,local){tab=i;$('rank').innerHTML=boardRank(local)}
function general(){clearInterval(timer);document.querySelectorAll(".live").forEach(e=>e.remove());uniform.hidden=true;ui.hidden=false;ui.innerHTML=btn('← Início','home()')+(roster.length?'<span id="clubView"></span>':'')+'<div id="rank">'+boardRank(true)+'</div>';window.scrollTo(0,0);if(roster.length)syncClub()}
function live(){
 const g=game,x=bank[g.id]
 g.max=x[1]==='mastros'?x[3].length*10:x[1]==='encaixe'?rounds[x[3]][1].length*10:125
 const target=uniform.hidden?ui:uniform
 document.querySelectorAll('.live').forEach(e=>e.remove())
 let e=document.createElement('div');e.className='live';e.innerHTML=(g.answered&&g.news?'<p class="mine">🚀 '+esc(g.news)+'</p>':'')+'<div id="rank">'+boardRank()+'</div>'+btn('Encerrar partida','finish()');target.append(e)
}
