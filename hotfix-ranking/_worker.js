// Correção de interface sobre a implantação imutável do dia 25.
// Não lê, migra ou altera D1; o backend anterior continua responsável pelas regras.
const UPSTREAM = 'https://2929e6ab.perguntados-dbv-dsa.pages.dev';
const PRODUCTION = 'perguntados-dbv-dsa.pages.dev';
const PATCHES = [
  ["<summary>Meu desempenho neste aparelho</summary>", "<summary>Histórico local (inclui treino)</summary><p>Estes dados incluem partidas de treino e partidas ainda não sincronizadas. Não representam os pontos do ranking oficial.</p>"],
  ["[total('points'),'Pontos']", "[total('points'),'Pontos locais (inclui treino)']"],
  ["saved.points+' pontos salvos", "saved.points+' pontos da partida (não confirmados no ranking)"],
  ["const total=row?row.points+' pontos · '+rankNumber", "const total=row?'Ranking oficial: '+row.points+' pontos · '+rankNumber"],
  ["clubData?'0 pontos · Nenhuma partida sincronizada'", "clubData?'Ranking oficial: 0 pontos · Nenhuma partida sincronizada'"],
  ["summary.textContent=total+(pending().length?' · Sincronização pendente':clubStatus.includes('Falha')||clubStatus.includes('Sem internet')?' · Sem conexão':'')", "const queued=pending().filter(u=>u.player===myId()); summary.textContent=total+(queued.length?' · '+queued.length+' envio(s) pendente(s); pontos ainda sujeitos à validação':'')+(syncing?' · Atualizando…':clubStatus.includes('Falha')||clubStatus.includes('Sem internet')?' · Última consulta (sem conexão)':'')"],
  ["Pontos acumulados nas partidas sincronizadas. A pontuação acompanha seu nome em qualquer celular.", "Somente pontos válidos confirmados pelo servidor. O histórico local inclui treino e pode ser diferente. Solo: até 200 perguntas pontuadas por dia; duelo: até 10 contra a mesma pessoa por dia."],
  ["const intro=person.name+', você fez '+pts(points)+' nesta partida!'", "const intro=person.name+', você fez '+pts(points)+' nesta partida (desempenho local). O total oficial considera os limites do jogo.'"],
  ["(syncing?'Atualizando sua posição…':'Aguardando sincronização do ranking.')", "(syncing?'Atualizando sua posição…':clubStatus.startsWith('Limite solo')?'Limite solo atingido. Continue jogando em grupo até meia-noite.':pending().length?'Aguardando validação dos envios.':clubStatus.includes('Falha')||clubStatus.includes('Sem internet')?'Ranking indisponível no momento.':'Consulte o ranking oficial para o total confirmado.')"],
  ["g.points+' pontos</h1>", "g.points+' pontos da partida</h1>"],
  ["function setup(){","// Limite de treino: o servidor continua sendo a fonte da contagem diária.\nconst SOLO_RULE='Você atingiu o limite de 200 perguntas individuais por dia. Para manter o ranking justo, o modo individual fica bloqueado até meia-noite (horário de Brasília). Você pode continuar jogando em grupo, desafiando outra pessoa.';\nfunction soloRemaining(){const n=soloLocal();return Number.isInteger(n)?Math.max(0,200-n):null}\nfunction soloNotice(message=SOLO_RULE){alert(message)}\nfunction paintSoloGate(){\n const remaining=soloRemaining();\n const blocked=myId()<0||remaining===0||remaining===null||syncing;\n for(const b of ui.querySelectorAll('button[onclick=\"launch()\"],button[onclick=\"resume()\"],button[onclick=\"play()\"]')){\n  b.setAttribute('aria-disabled',String(blocked));b.style.opacity=blocked?'0.55':'';b.style.cursor=blocked?'not-allowed':'';\n  b.title=remaining===0?SOLO_RULE:'';\n }\n}\nasync function freshSoloRemaining(){\n if(myId()<0){soloNotice('Escolha seu nome para jogar individualmente. Você pode continuar jogando em grupo.');return null}\n if(soloRemaining()===0){soloNotice();return null}\n const player=myId();\n if(syncing||pending().some(u=>u.player===player)){soloNotice('Aguarde a sincronização dos seus pontos e tente novamente. Enquanto isso, você pode continuar jogando em grupo.');syncClub();return null}\n try{\n  const res=await fetch('/api/ranking?player='+player,{cache:'no-store'});\n  if(!res.ok)throw Error('ranking');\n  const data=await res.json();\n  if(myId()!==player)return null;\n  if(!Number.isInteger(data.soloToday)||data.soloToday<0)throw Error('quota');\n  saveMastery(player,data.mastery||masteryLocal(),data.soloToday);paintSoloGate();\n  const remaining=soloRemaining();\n  if(remaining===0){soloNotice();return null}\n  return remaining;\n }catch{soloNotice('Não foi possível confirmar sua cota individual. Conecte-se e tente novamente. Você pode continuar jogando em grupo.');return null}\n}\nfunction exportSoloHistory(){\n const player=myId();if(player<0)return;\n const rows=read('history',[]).filter(x=>localKey(x)===localKey(profile)&&!x.duel&&x.cat!=='Duelo').map(x=>({roundId:x.roundId,date:x.date,points:x.points,ok:x.ok,n:x.n,uploads:(x.uploads||[]).map(u=>({id:u.id,player:u.player,points:u.points,ok:u.ok,n:u.n,seq:u.seq,sent:u.sent}))}));\n const g=savedRound();\n const saved=g?{roundId:g.uuid,points:g.points,ok:g.ok,n:g.n,seq:g.seq}:null;\n const file=new Blob([JSON.stringify({player,exportedAt:new Date().toISOString(),rows,saved},null,2)],{type:'application/json'});\n const link=document.createElement('a');link.href=URL.createObjectURL(file);link.download='auditoria-dbv-'+player+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);\n}\nfunction setup(){"],
  ["function play(){if(roster.length&&!profile){alert('Escolha seu nome na unidade.');return}tab=0;","async function play(){if(roster.length&&!profile){alert('Escolha seu nome na unidade.');return}const startEpoch=epoch,remaining=await freshSoloRemaining();if(remaining===null||epoch!==startEpoch){if(view==='intro'&&epoch===startEpoch)setup();return}tab=0;"],
  ["game.prev=positions();advance()","game.qty=Math.min(game.qty||remaining,remaining);game.prev=positions();advance()"],
  ["function resume(){game=savedRound();cat=game.cat;qty=game.qty;if(game.wait)return change();render()}","async function resume(){const startEpoch=epoch,remaining=await freshSoloRemaining();if(remaining===null||epoch!==startEpoch)return;game=savedRound();if(!game)return;cat=game.cat;qty=game.qty;game.qty=Math.min(game.qty||remaining,remaining);if(game.n>=game.qty)return finish();if(game.wait)return change();render()}"],
  ["function launch(){\n const existing=savedRound();if(existing)archiveRound(existing)","async function launch(){\n const startEpoch=epoch,remaining=await freshSoloRemaining();if(remaining===null||epoch!==startEpoch)return;\n const existing=savedRound();if(existing){archiveRound(existing);soloNotice('Partida anterior salva. Aguarde a sincronização e toque em Jogar sozinho novamente.');setup();return}"],
  ["const ml=$('masteryLine');if(ml)ml.innerHTML=masteryHTML()","const ml=$('masteryLine');if(ml)ml.innerHTML=masteryHTML();paintSoloGate()"],
  ["if(myId()>=0){redrawClub();syncClub()}\n ensureInvitePolling()","paintSoloGate();if(myId()>=0){redrawClub();syncClub()}\n ensureInvitePolling()"],
  ["+playerStats(saved)+'<h2 class=\"stepTitle\">1 · Monte sua partida</h2>'","+playerStats(saved)+(myId()>=0?btn('Exportar histórico para auditoria','exportSoloHistory()'):'')+'<h2 class=\"stepTitle\">1 · Monte sua partida</h2>'"],
  ["clubStatus=soloCapped?'Limite solo de hoje atingido — treino livre até meia-noite, ou desafie alguém para continuar pontuando.'","clubStatus=soloCapped?'Limite solo de hoje atingido. Continue jogando em grupo; o modo individual volta à meia-noite.'"],
  ["solo>=200?'Limite solo de hoje atingido — treino livre até meia-noite, ou desafie alguém para continuar pontuando.'","solo>=200?'Limite de 200 perguntas individuais atingido. Continue jogando em grupo até meia-noite.'"],
];
export function patchHTML(html) {
  // Não aplica um conjunto parcial em uma versão desconhecida.
  if (!PATCHES.every(([from])=>html.split(from).length===2)) return null;
  for (const [from,to] of PATCHES) html=html.replace(from,()=>to);
  return html;
}
export default {
  async fetch(request) {
    const incoming=new URL(request.url);
    const isAPI=incoming.pathname==='/api'||incoming.pathname.startsWith('/api/');
    // A prévia não pode registrar partidas ou convites no banco de produção.
    if(incoming.hostname!==PRODUCTION && isAPI && !['GET','HEAD'].includes(request.method)) {
      return Response.json({error:'Prévia: apenas consulta; nenhuma partida registrada.'},{status:403,headers:{'Cache-Control':'no-store'}});
    }
    const target=new URL(UPSTREAM);
    target.pathname=incoming.pathname; target.search=incoming.search;
    const headers=new Headers(request.headers);
    headers.delete('host');
    if(!isAPI) {
      headers.delete('if-none-match'); headers.delete('if-modified-since');
    }
    // Não envia cookies da sessão de uma origem diferente; o jogo usa seu próprio histórico local.
    headers.delete('cookie');
    const response=await fetch(new Request(target,{method:request.method,headers,body:['GET','HEAD'].includes(request.method)?undefined:request.body,redirect:'manual'}));
    const outputHeaders=new Headers(response.headers);
    if(response.status>=300&&response.status<400&&outputHeaders.has('location')){
      const loc=new URL(outputHeaders.get('location'),target);
      if(loc.origin===UPSTREAM) outputHeaders.set('location',loc.pathname+loc.search+loc.hash);
    }
    if(request.method==='GET'&&response.ok&&/text\/html/i.test(outputHeaders.get('content-type')||'')&&['/','/index','/index.html'].includes(incoming.pathname)){
      const original=await response.text(), patched=patchHTML(original);
      for(const k of ['content-length','content-encoding','etag','last-modified'])outputHeaders.delete(k);
      outputHeaders.set('cache-control','no-store');
      outputHeaders.set('x-dbv-score-hotfix',patched?'active':'upstream-unchanged');
      return new Response(patched??original,{status:response.status,headers:outputHeaders});
    }
    return new Response(response.body,{status:response.status,headers:outputHeaders});
  }
};
