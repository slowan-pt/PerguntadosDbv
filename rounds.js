function gameSlot(){return 'save:'+localKey(profile||guest())}
function savedRound(){
 const old=read('save',null)
 if(old?.person&&localKey(old.person)===localKey(profile||guest())){
  save(gameSlot(),old)
  if(read(gameSlot(),null)?.uuid===old.uuid)save('save',null)
 }
 return read(gameSlot(),null)
}
function archiveRound(g){
 const h=read('history',[])
 if(g.n&&!h.some(x=>g.uuid&&x.roundId===g.uuid)){
  h.push({...g.person,roundId:g.uuid,best:g.best,cat:g.cat,points:g.points,ok:g.ok,n:g.n,date:new Date().toLocaleDateString('pt-BR')})
  queueResult(g,h);save('history',h)
  if(g.uuid&&!read('history',[]).some(x=>x.roundId===g.uuid)){alert('Não foi possível salvar a partida. O progresso permanece neste aparelho; libere espaço e tente novamente.');return false}
 }
 save(gameSlot(),null)
 if(pending().length)syncClub()
 return true
}
function endInfinite(){
 if(game.qty||!['playing','result'].includes(view))return
 clearInterval(timer);if(archiveRound(game))home()
}
function playerStats(saved){
 const h=read('history',[]).filter(x=>localKey(x)===localKey(profile))
 const duels=h.filter(x=>x.duel||x.cat==='Duelo').length
 const total=k=>h.reduce((n,x)=>n+(x[k]||0),0)+(saved?.[k]||0)
 return '<details class="playerStats"><summary>Meu desempenho neste aparelho (inclui partida em andamento)</summary><div>'+[[h.length-duels,'Solo concluídos'],[duels,'Duelos'],[total('n'),'Respondidas'],[total('ok'),'Acertos'],[total('points'),'Pontos locais']].map(([n,t])=>'<span><b>'+n+'</b>'+t+'</span>').join('')+'</div>'+(saved?'<p>Partida em andamento · '+saved.points+' pontos salvos</p>':'')+'</details>'
}
function shuffledOptions(g){
 if(!g.letters?.length){
  g.letters=shuffle([0,1,2,3])
  if(g.letters[3]===g.lastLetter)g.letters.reverse()
 }
 const opts=shuffle([1,2,3])
 g.lastLetter=g.letters.pop()
 opts.splice(g.lastLetter,0,0)
 return opts
}
function knotImage(x){
 const n=Number(x[1].slice(4))
 return '<button class="knotZoom" aria-label="Ampliar imagem do nó" onclick="zoomKnot(this)"><img class="knot" alt="Nó de corda" src="nos/'+(n===1?'oito.svg':n+'.jpg')+'"><span>＋ Ampliar</span></button>'
}
function zoomKnot(button){
 const d=document.createElement('dialog')
 d.className='zoomKnot'
 d.append(button.querySelector('img').cloneNode(),document.createElement('button'))
 d.lastChild.textContent='Fechar ×'
 d.onclick=()=>d.close()
 d.onclose=()=>d.remove()
 document.body.append(d);d.showModal()
}
function askWithAvatar(root){
 document.querySelector('.zoomKnot')?.remove()
 const title=root.querySelector('h1')
 if(!title)return
 const img=document.querySelector('header .portrait')
 if(img){questionAvatar=img.src;img.remove()}
 const bubble=document.createElement('span')
 bubble.textContent=title.textContent
 const picture=new Image()
 picture.alt='';picture.src=questionAvatar
 title.classList.add('ask')
 title.replaceChildren(bubble,picture)
}
let questionAvatar=''

