const material=`Qual comparação aparece em 1 Coríntios 9:24–27?|A corrida e o treino de um atleta|O trabalho de um pescador|A construção da arca|O plantio de uma vinha
O que Paulo contrasta com a coroa perecível dos atletas?|Uma coroa incorruptível|Um prêmio em dinheiro|Uma medalha de ouro|Uma coroa de espinhos
Segundo Mateus 5:5, quem herdará a terra?|Os mansos|Os ricos|Os fortes|Os governantes
Em Mateus 5:9, quem será chamado filho de Deus?|Quem promove a paz|Quem acumula riquezas|Quem busca aplausos|Quem vence uma corrida
Qual é a promessa de Mateus 5:8 aos puros de coração?|Verão a Deus|Receberão terras|Serão reis|Terão vida sem provações
Qual conjunto pertence ao fruto do Espírito em Gálatas 5:22–23?|Amor, alegria e paz|Riqueza, fama e poder|Profecia, línguas e cura|Força, beleza e inteligência
Que qualidade de Gálatas 5:23 ajuda a controlar impulsos?|Domínio próprio|Popularidade|Eloquência|Ambição
Qual é a primeira das sete igrejas de Apocalipse 1:11?|Éfeso|Sardes|Filadélfia|Laodiceia
Qual é a última das sete igrejas?|Laodiceia|Éfeso|Tiatira|Esmirna
Quais são as três primeiras igrejas, na ordem?|Éfeso, Esmirna e Pérgamo|Esmirna, Éfeso e Sardes|Sardes, Tiatira e Pérgamo|Éfeso, Filadélfia e Sardes
Quais vêm depois de Pérgamo em Apocalipse 1:11?|Tiatira, Sardes, Filadélfia e Laodiceia|Sardes, Tiatira, Laodiceia e Filadélfia|Filadélfia, Éfeso, Sardes e Tiatira|Laodiceia, Sardes, Tiatira e Éfeso
A quem o primeiro anjo de Apocalipse 14 chama a adorar?|Ao Criador|À besta|Ao imperador|À cidade de Babilônia
O que anuncia o segundo anjo de Apocalipse 14?|A queda de Babilônia|O início do Dilúvio|A saída do Egito|A construção do templo
Contra o que adverte o terceiro anjo de Apocalipse 14?|Adorar a besta e sua imagem e receber sua marca|Ajudar o próximo|Guardar os mandamentos|Anunciar o evangelho
Qual é o Lema dos Desbravadores?|O amor de Cristo me motiva|Sempre alerta|Tudo pela vitória|Unidos pela natureza
Como começa o Voto do Desbravador?|Pela graça de Deus|Com todas as minhas forças|Por minha própria vontade|Em nome da minha unidade
Qual compromisso pertence à Lei do Desbravador?|Observar a devoção matinal|Vencer cada competição|Fazer tudo sozinho|Evitar responsabilidades
Qual é o Alvo dos Desbravadores?|A mensagem do advento a todo o mundo em minha geração|Ser o primeiro em todas as provas|Alcançar apenas minha unidade|Estudar somente aos sábados`
material.split('\n').forEach(line=>bank.push(['Bíblia e ideais','estudo',...line.split('|')]))
const knots=['Nó Direito','Nó Oito','Nó Simples','Lais de Guia','Nó Pescador Duplo','Nó Escota','Volta do Fiel','Nó Catau','Nó de Correr']
const uses=['Unir cordas de igual diâmetro','Fazer uma parada em oito para impedir que a ponta escape','Criar uma parada básica com uma volta','Formar uma alça fixa que não corre','Unir cordas com dois nós duplos que se ajustam entre si','Unir cordas de diâmetros diferentes','Fixar em um poste para iniciar uma amarra','Encurtar uma corda sem cortar','Formar uma alça que aperta ao puxar']
knots.forEach((k,i)=>{
 const wrong=shuffle(knots.map((_,j)=>j).filter(j=>j!==i&&!(i===1&&j===2||i===2&&j===1||i===0&&j===4||i===4&&j===0))).slice(0,3)
 bank.push(['Nós','foto'+i,'Qual é este nó?',k,...wrong.map(j=>knots[j])],['Nós','foto'+i,'Para que serve o '+k+'?',uses[i],...wrong.map(j=>uses[j])])
})
