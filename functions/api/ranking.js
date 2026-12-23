const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
export async function onRequest({request,env}){
  if(request.method==='POST'){
    if(!request.headers.get('content-type')?.startsWith('application/json')||Number(request.headers.get('content-length'))>1024)return reply({},400)
    const body=await request.text()
    if(body.length>1024)return reply({},413)
    let data
    try{data=JSON.parse(body)}catch{return reply({},400)}
    const {id,player,points,ok,n}=data||{}
    if(typeof id!=='string'||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)||
      ![player,points,ok,n].every(Number.isSafeInteger)||player<0||player>=46||
      n<1||n>100000||ok<0||ok>n||points<0||points>160*n)return reply({},422)
    await env.DB.prepare('INSERT INTO games(id,player,points,ok,n) VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(id,player,points,ok,n).run()
  }else if(request.method!=='GET')return reply({},405)
  const {results}=await env.DB.prepare('SELECT player,points,ok,n,games FROM totals ORDER BY points DESC,ok DESC,player').all()
  return reply(results)
}
