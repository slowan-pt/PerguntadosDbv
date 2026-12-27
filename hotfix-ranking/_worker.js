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
  ["(syncing?'Atualizando sua posição…':'Aguardando sincronização do ranking.')", "(syncing?'Atualizando sua posição…':clubStatus.startsWith('Limite solo')?'Limite solo atingido; o excedente é treino sem pontos no ranking.':pending().length?'Aguardando validação dos envios.':clubStatus.includes('Falha')||clubStatus.includes('Sem internet')?'Ranking indisponível no momento.':'Consulte o ranking oficial para o total confirmado.')"],
  ["g.points+' pontos</h1>", "g.points+' pontos da partida</h1>"],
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
