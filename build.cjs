const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8').trim().replaceAll('\r',''),write=(p,s)=>fs.writeFileSync(p,s)
const source=process.env.DBV_ROSTER||process.env.USERPROFILE+'/Downloads/prompt-codex-perguntados-dbv.md'
let directory=[]
if(fs.existsSync(source)&&!process.env.DBV_PUBLIC){
const doc=read(source)
const original=JSON.parse(doc.split('```json')[2].split('```')[0])
const roster=original.map(x=>({name:x.nome.split(' ')[0]+' '+x.nome.split(' ').at(-1),role:x.funcao,unit:['Leões','Águia Dourada','Sempre Viva','Amor Perfeito','Diretoria e Apoio'].indexOf(x.unidade)}))
if(roster.length!==46||roster.some(x=>x.unit<0))throw Error('lista')
const doubleNames=fs.existsSync('.nomes-compostos')?read('.nomes-compostos').split('\n'):[]
directory=original.map((p,i)=>({name:doubleNames.find(n=>(p.nome.trim()+' ').startsWith(n+' '))||p.nome.trim().split(/\s+/)[0],unit:roster[i].unit}))
}
let s=read('base.html')
const bank=JSON.parse(s.split('const bank=')[1].split('\n')[0]).filter((x,i)=>i<108||[123,124,125,127,128,129].includes(i))
for(const x of bank)if(x[0]==='Campori'){x[0]='Bandeiras';x[1]='cerimonial';x[2]=x[2].replace(/^Porta 6.*?: /,'');x[2]=x[2][0].toUpperCase()+x[2].slice(1)}
s=s.slice(0,s.indexOf('const bank='))+'const bank='+JSON.stringify(bank)+'\n'+s.slice(s.indexOf('const extra='))
s=s.slice(0,s.indexOf('P1 •'))+"`.trim()\nextra.split('\\n').forEach(line=>bank.push(['Bandeiras','manual',...line.split('|')]))\n"+read('study.js')+'\n'+s.slice(s.indexOf('const flags='))
s=s.replaceAll('fonseca-','fonsecaV3-').replace("'mastros','encaixe','prova'","'mastros','encaixe','estudo'")
.replace('Treino para as provas','Perguntados DBV').replace('Barretos · 15 de janeiro de 2027','Clube Fonseca · DSA').replace('<div class="medal">?</div></div>\'+','</div>\'+picker()+')
.replace("function play(){","function play(){if(roster.length&&!profile){alert('Escolha seu nome na unidade.');return}tab=0;")
.replace('game={cat,qty','game={person:profile||guest(),bots:rivals(),base:units.map(()=>Math.floor(Math.random()*60)),cat,qty')
.replace(' advance()\n}\nfunction resume',' game.prev=positions();advance()\n}\nfunction resume')
.replace('function render(){','function render(){draw();live()}\nfunction draw(){')
.replace("if(x[1]==='mastros')return poles", "if(x[1].startsWith('foto'))ui.innerHTML+=knotImage(x)\n if(x[1]==='mastros')return poles")
.replace('persist();feedback(ok);statusLine()','race();persist();feedback(ok||!!g.news);statusLine();if(!uniform.hidden)live()')
.replace('h.push({cat:g.cat','h.push({...g.person,best:g.best,cat:g.cat')
.replace("+' de '+g.pieces+' peças de primeira</h3>", "+' de '+g.pieces+' peças de primeira</h3>")
.replace("btn('Início e ranking','home()')","btn('Início','home()')+btn('Ranking geral','general()')+'<p>Posição na partida · '+positions()[0]+'º por DBV · '+positions()[1]+'º por unidade</p><div id=\"rank\">'+boardRank()+'</div>'")
.replace("document.querySelectorAll(\".ghost\")","document.querySelectorAll('.live').forEach(e=>e.remove());document.querySelectorAll(\".ghost\")")
.replace("function finish(){","function finish(){document.querySelectorAll('.live').forEach(e=>e.remove());")
.replace("function change(){","function change(){document.querySelectorAll('.live').forEach(e=>e.remove());")
.replace('function general(){','function general(){')
.replace("home()</script>",read('rank.js').replace('/*DIRECTORY*/[]',JSON.stringify(directory))+"\nunlock();if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')\n</script>")
.replace('p><details><summary>Ranking neste aparelho', 'p><details hidden><summary>Ranking neste aparelho')
.replace('</style>',read('extra.css')+'</style><meta name="theme-color" content="#065844"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="192.png">')
.replace("if(g.answered){$('tip')","if(g.answered){$('tip')")
s=s.replace('game={person:', 'game={uuid:crypto.randomUUID(),person:')
.replace("});save('history',h);save('save',null)", "});queueResult(g,h);save('history',h);save('save',null);if(pending().length)syncClub()")
.replace("btn('Jogar de novo','play()')","(roster.length&&g.n?'<p id=\"sendState\">'+esc(clubStatus)+'</p>':'')+btn('Jogar de novo','play()')")
.replace('unlock();if(',read('sync.js')+'\nunlock();if(')
.replace('Ranking local · ','Posição neste aparelho · ')
if(!s.includes('function unlock'))throw Error('unlock')
write('site/index.html',s)
write('index.html',s.replace('<meta charset','<base href="./site/"><meta charset'))
write('site/sw.js',`const cache='fonseca-${Date.now()}'
const files=['./','./index.html','./192.png','./512.png','./manifest.webmanifest','./capa.png','./creditos.html',...${JSON.stringify(fs.readdirSync("site/nos").map(f=>"./nos/"+f))}]
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==cache&&k.startsWith('fonseca-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(e.request.mode==='navigate'?fetch(e.request,{cache:'no-cache'}).catch(()=>caches.match('./index.html')):caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))}`)
new Function(s.split('<script>')[1].split('</script>')[0])
console.log(s.includes('picker()+'),s.includes('game.prev=positions()'))


