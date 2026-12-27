const {DatabaseSync}=require('node:sqlite')
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('schema.sql','utf8'))
const env={DB:{prepare(sql){
 const stmt=db.prepare(sql)
 return {bind(...args){return {run:()=>({meta:{changes:Number(stmt.run(...args).changes)}}),first:()=>stmt.get(...args)||null,all:()=>({results:stmt.all(...args)})}},all:()=>({results:stmt.all()}),first:()=>stmt.get()||null}
}}}
;(async()=>{
 const {onRequest}=await import('./functions/api/ranking.js')
 const b=await chromium.launch({channel:'msedge'})
 const root='https://dbv.test/'
 try{
 const open=async()=>{
  const p=await b.newPage({serviceWorkers:'block'})
  p.setDefaultTimeout(5000)
  await p.route('**/*',async r=>{
   const req=r.request(),path=new URL(req.url()).pathname
   if(path==='/api/ranking'){
    const res=await onRequest({env,request:new Request(req.url(),{method:req.method(),headers:req.headers(),body:req.postData()})})
    return r.fulfill({status:res.status,body:await res.text(),contentType:'application/json'})
   }
   if(path.startsWith('/api/'))return r.fulfill({json:{invites:[]}})
   if(path==='/')return r.fulfill({contentType:'text/html',body:fs.readFileSync('site/index.html','utf8').replace(/const directory=\[.*?\]\r?\n/,'const directory=[{name:"Teste",unit:0}]\n')})
   return r.fulfill({path:'site'+path})
  })
  await p.goto(root)
  await p.waitForSelector('.units')
  return p
 }
 const a=await open(),c=await open()
 const select=async p=>{await p.evaluate(()=>{selectUnit(0);selectPerson(directory.findIndex(x=>x.unit===0))});await p.waitForFunction(()=>!syncing)}
 await a.evaluate(()=>save('history',[{...directory.find(x=>x.unit===0),roundId:crypto.randomUUID(),points:120,n:1,ok:1}]))
 await select(a)
 await select(c)
 assert.match(await c.innerText('#sharedScore'),/120 pontos/)
 await c.evaluate(()=>{qty=0;cat='Amigo';play();answer(0);endInfinite()})
 await c.waitForFunction(()=>!syncing)
 await a.evaluate(()=>{const h=read('history');h[0].sent=false;save('history',h);return syncClub()})
 const total=db.prepare('SELECT * FROM totals').get()
 assert.equal(total.games,2);assert.equal(total.n,2);assert(total.points>=220)
 assert((await a.innerText('#sharedScore')).includes(total.points+' pontos'))
 await c.evaluate(()=>{selectUnit(0);selectPerson(-1);qty=0;cat='Amigo';play();answer(0);endInfinite()})
 assert.equal(db.prepare('SELECT count(*) n FROM games').get().n,2)
 console.log('OK',total.games,total.points)
 }finally{await b.close();db.close()}
})()

