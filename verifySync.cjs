const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto')
const a=crypto.randomUUID(),b=crypto.randomUUID(),c=crypto.randomUUID(),d=crypto.randomUUID(),e=crypto.randomUUID()
const upload=(id,player,points=100)=>({id,player,points,ok:1,n:1})
const data={history:[{uploads:[upload(a,0),upload(b,1),upload(c,1),{...upload(d,0),sent:true},{...upload(e,0),sent:true}]}]}
let calls=[],allow=false
const ctx=vm.createContext({
 read:(k,f)=>structuredClone(data[k]??f),save:(k,v)=>{data[k]=structuredClone(v)},
 roster:[{},{}],myId:()=>0,window:{addEventListener(){}},document:{addEventListener(){},getElementById(){return null}},
 navigator:{onLine:true},$:()=>null,setInterval(){},setTimeout,clearTimeout,AbortController,AbortSignal,crypto,Date,
 confirm:()=>true,alert:()=>{},
 fetch:async(url,opts)=>{
  const body=opts.body&&JSON.parse(opts.body)
  if(body?.audit)return new Response(JSON.stringify({confirmed:[e],removed:[]}))
  if(!body)return new Response('[]')
  calls.push(body.id)
  if(body.id===a&&!allow)return new Response('{"rows":[]}',{status:429})
  if(body.id===b)return new Response('{}',{status:422})
  return new Response('[]')
 }
})
vm.runInContext(fs.readFileSync('sync.js','utf8'),ctx)
;(async()=>{
 await vm.runInContext('syncClub()',ctx)
 const find=id=>data.history[0].uploads.find(u=>u.id===id)
 assert(!find(a).sent,'429 continua pendente')
 assert(find(b).rejected&&!find(b).sent,'422 preserva resultado como rejeitado')
 assert(find(c).confirmed,'outro jogador sincroniza apesar do teto')
 assert(find(d).missing&&!find(d).sent,'antigo enviado sem registro é identificado')
 assert(find(e).confirmed,'registro real confirmado')
 assert.deepEqual(calls,[a,b,c])
 allow=true
 await vm.runInContext('recoverMissing()',ctx)
 assert(find(a).confirmed&&find(d).confirmed,'fila normal e recuperação reenviadas')
 assert.equal(calls.filter(id=>id===c).length,1)
 assert.equal(calls.filter(id=>id===e).length,0)
 console.log('OK sincronização e auditoria')
})().catch(e=>{console.error(e);process.exit(1)})
