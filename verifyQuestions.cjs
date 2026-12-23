// Confere o banco de perguntas a partir das fontes, do mesmo jeito que o
// build.cjs monta: bank do base.html + extra (Bandeiras/Campori) + study.js
// + mastros + encaixe de uniforme. Falha se categoria sumir, alternativa
// estiver inválida, houver duplicada exata ou o baralho do duelo divergir.
const fs=require('fs'),assert=require('node:assert/strict')
const base=fs.readFileSync('base.html','utf8')
const bank=JSON.parse(base.split('const bank=')[1].split('\n')[0])
bank.forEach((x,i)=>{if([123,124,125,127,128,129].includes(i)){x[0]='Bandeiras';x[1]='cerimonial'}})
const extra=base.split('const extra=`')[1].split('Qual nó une duas cordas de mesmo diâmetro no exercício básico?')[0].trim().split('\n')
extra.forEach((line,i)=>bank.push([i<18?'Bandeiras':'Campori','manual',...line.split('|')]))
const study=fs.readFileSync('study.js','utf8')
const material=study.split('const material=`')[1].split('`')[0].trim().split('\n')
material.forEach(line=>bank.push(['Bíblia e ideais','estudo',...line.split('|')]))
const knotCount=(study.match(/const knots=\[(.*?)\]/)[1].match(/'/g)||[]).length/2
for(let i=0;i<knotCount;i++)bank.push(['Nós','foto'+i,'Qual é este nó?','a','b','c','d'],['Nós','foto'+i,'Para que serve?','a','b','c','d'])
const mc=bank.length
const layouts=JSON.parse(base.match(/const layouts=(\[.*?\])\n/)[1])
layouts.forEach(row=>bank.push(['Bandeiras','mastros','Distribua as bandeiras nos mastros.',row]))
const roundsBlock=base.split('const rounds=[')[1].split('\n]\n')[0]
const rounds=(roundsBlock.match(/\n\['/g)||[]).length
for(let i=0;i<rounds;i++)bank.push(['Uniforme','encaixe','encaixe '+i,i])

const byCat={}
for(const x of bank)byCat[x[0]]=(byCat[x[0]]||0)+1
console.log('categorias',byCat)
console.log('total',bank.length,'multipla escolha',mc,'mastros',layouts.length,'encaixe',rounds)
for(const cat of ['Amigo','Companheiro','Pesquisador','Pioneiro','Excursionista','Guia','Bandeiras','Campori','Bíblia e ideais','Nós','Uniforme'])
  assert(byCat[cat]>0,'categoria ausente: '+cat)
assert.equal(byCat.Campori,36,'Campori deve ter 36 perguntas')
assert.equal(byCat.Uniforme,24,'Uniforme deve ter 24 encaixes')
// Alternativas válidas nas de múltipla escolha (exceto nós sintéticos daqui)
const seen=new Set()
bank.slice(0,mc).forEach((x,i)=>{
  if(x[1].startsWith('foto'))return
  assert.equal(x.length,7,'pergunta '+i+' sem 4 alternativas: '+x[2])
  const alts=x.slice(3)
  assert(alts.every(a=>typeof a==='string'&&a.trim()),'alternativa vazia em: '+x[2])
  assert.equal(new Set(alts).size,4,'alternativas repetidas em: '+x[2])
  const key=x[2]+'|'+x[3]
  assert(!seen.has(key),'duplicada exata: '+x[2])
  seen.add(key)
})
const duel=fs.readFileSync('functions/api/duel.js','utf8')
const declared=Number(duel.match(/const MC_QUESTIONS=(\d+)/)[1])
assert.equal(declared,mc,'MC_QUESTIONS do duelo ('+declared+') difere das perguntas de múltipla escolha ('+mc+')')
console.log('OK perguntas')
