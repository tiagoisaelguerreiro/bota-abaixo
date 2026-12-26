// Todos os textos dos jogos. Acrescenta, apaga ou muda à vontade.
// {a} e {b} são trocados por nomes de pessoas da mesa.

// Baralho Maldito: explicação de cada tipo de carta. Aparece no topo da carta.
const TIPOS = {
  Regra: 'Vale para a mesa toda, durante várias cartas.',
  Maldição: 'Só para uma pessoa, durante várias cartas.',
  Votação: 'A mesa escolhe alguém.',
  Rapidinha: 'Cada pessoa diz uma coisa, à vez e depressa.',
  Duelo: 'Duas pessoas, uma contra a outra.',
  Todos: 'Toda a gente participa.',
  Desafio: 'Uma pessoa tem de fazer uma coisa.',
};
// Texto usado quando a carta não traz x (o que fazer) ou q (quem bebe).
const PADRAO = {
  Votação: { x: 'Contem até três e apontem todos ao mesmo tempo para uma pessoa.', q: 'quem tiver mais dedos apontados. Em empate, bebem os empatados' },
  Rapidinha: { x: '{a} diz a primeira. Depois fala a pessoa à esquerda, e assim à volta da mesa. Têm 5 segundos cada.', q: 'quem repetir ou ficar sem ideias', s: 5 },
};
// h: título, x: o que fazer, q: quem bebe, e: exemplo, s: segundos no relógio
// m: só com três pessoas ou mais. d: 1 = castigo pequeno (goles), 2 = castigo grande (shot). r: quantas cartas dura.
const CARTAS = [
  { t: 'Regra', h: 'Mão esquerda', x: 'A partir de agora, só se pode pegar no copo com a mão esquerda.', q: 'quem pegar com a direita', d: 1, r: 8 },
  { t: 'Regra', h: 'Nomes proibidos', x: 'Ninguém pode dizer o nome de ninguém da mesa.', q: 'quem disser um nome', e: 'diz “tu aí” em vez de “{a}”', d: 1, r: 7 },
  { t: 'Regra', h: 'Telemóveis quietos', x: 'Ninguém pode mexer no seu telemóvel. O do jogo não conta.', q: 'quem mexer', d: 1, r: 10 },
  { t: 'Regra', h: 'Proibido dizer “não”', x: 'Ninguém pode dizer a palavra “não”. Façam perguntas uns aos outros para apanhar alguém.', q: 'quem disser “não”', e: '“nem pensar” pode, “não quero” é castigo', d: 1, r: 6 },
  { t: 'Regra', h: 'Vénia a {a}', x: 'Antes de beber, toda a gente tem de fazer uma vénia a {a}.', q: 'quem se esquecer da vénia bebe outra vez', d: 1, r: 8 },
  { t: 'Regra', h: 'Proibido perguntar', x: 'Ninguém pode fazer perguntas.', q: 'quem fizer uma pergunta', e: '“a sério?” também conta', d: 1, r: 6 },
  { t: 'Regra', h: 'Cotovelos fora da mesa', x: 'Ninguém pode ter os cotovelos em cima da mesa.', q: 'quem for apanhado', d: 1, r: 9 },
  { t: 'Regra', h: '{a} faz a lei', x: '{a} inventa agora uma regra que toda a gente tem de cumprir.', q: 'quem quebrar a regra', e: '“só se fala a cantar” ou “ninguém cruza as pernas”', d: 1, r: 8 },
  { t: 'Regra', h: 'Polegar secreto', x: '{a} escolhe um momento e pousa o polegar na mesa sem avisar. Quem reparar faz o mesmo, em silêncio.', q: 'a última pessoa a pousar o polegar', d: 1, r: 8 },
  { t: 'Regra', h: 'Sem palavrões', x: 'Ninguém pode dizer palavrões.', q: 'quem disser um', d: 1, r: 8 },
  { t: 'Regra', h: 'Palavra proibida: “beber”', x: 'Ninguém pode dizer “beber”, “bebe” ou “bebida”. Arranjem outra maneira.', q: 'quem disser', e: 'diz “molhar a garganta” em vez de “beber”', d: 1, r: 7 },

  { t: 'Maldição', h: 'Almas gémeas', x: 'Sempre que {b} beber, {a} bebe também.', q: '{a}, quando {b} beber', d: 1, r: 8 },
  { t: 'Maldição', h: 'Proibido dizer “eu”', x: '{a} tem de falar de si como se fosse outra pessoa.', q: '{a}, sempre que disser “eu”', e: '“{a} quer mais batatas”', d: 1, r: 7 },
  { t: 'Maldição', h: 'Só a sussurrar', x: '{a} só pode falar baixinho.', q: '{a}, sempre que falar alto', d: 1, r: 5 },
  { t: 'Maldição', h: 'Relato de futebol', x: '{a} relata, como na rádio, tudo o que {b} fizer.', q: '{a}, se parar de relatar', e: '“{b} pega no copo, vai rematar…”', d: 1, r: 2 },
  { t: 'Maldição', h: 'Falar a rimar', x: 'Tudo o que {a} disser tem de rimar.', q: '{a}, quando não rimar', e: '“passa-me o pão, meu irmão”', d: 1, r: 4 },
  { t: 'Maldição', h: 'Empregado de mesa', x: '{a} tem de encher o copo de {b} sempre que ele ficar vazio.', q: '{a}, quando se esquecer', d: 1, r: 8 },
  { t: 'Maldição', h: 'Proibido rir', x: '{a} não pode rir nem sorrir. Os outros podem fazer de tudo para o conseguir.', q: '{a}, sempre que se rir', d: 1, r: 5 },
  { t: 'Maldição', h: 'Sotaque obrigatório', x: '{b} escolhe um sotaque. {a} tem de falar assim.', q: '{a}, sempre que se esquecer', e: 'alentejano, brasileiro, francês a falar português', d: 1, r: 6 },

  { t: 'Votação', h: 'Quem se perdia primeiro num festival?', d: 1 },
  { t: 'Votação', h: 'Quem manda os áudios mais compridos?', d: 1 },
  { t: 'Votação', h: 'Quem era expulso primeiro de um reality show?', d: 1 },
  { t: 'Votação', h: 'Quem diz “estou a chegar” e ainda está em casa?', d: 1 },
  { t: 'Votação', h: 'Quem estragava um assalto a um banco?', d: 1 },
  { t: 'Votação', h: 'Quem é capaz de mandar mensagem ao ex hoje?', d: 2 },
  { t: 'Votação', h: 'Quem faz contas ao cêntimo no fim do jantar?', d: 1 },
  { t: 'Votação', h: 'Quem ganhava umas eleições a mentir?', d: 1 },
  { t: 'Votação', h: 'Quem sai das festas sem se despedir?', d: 1 },
  { t: 'Votação', h: 'Quem adormece primeiro esta noite?', d: 1 },
  { t: 'Votação', h: 'Quem chora mais depressa com um filme?', d: 1 },
  { t: 'Votação', h: 'Quem sobrevivia menos tempo numa ilha deserta?', d: 1 },

  { t: 'Rapidinha', h: 'Digam marcas de cerveja', e: 'Sagres, Super Bock…', d: 1 },
  { t: 'Rapidinha', h: 'Digam coisas que há em casa de uma avó', e: 'naperons, uma lata de bolachas com linhas…', d: 1 },
  { t: 'Rapidinha', h: 'Digam desculpas para faltar ao trabalho', e: '“fiquei fechado no elevador”', d: 1 },
  { t: 'Rapidinha', h: 'Digam músicas boas para karaoke', e: '“Bohemian Rhapsody”, “A Minha Casinha”…', d: 1 },
  { t: 'Rapidinha', h: 'Digam comidas que sabem bem às 5 da manhã', e: 'kebab, cachorro, pizza fria…', d: 1 },
  { t: 'Rapidinha', h: 'Digam praias portuguesas', e: 'Nazaré, Carcavelos…', d: 1 },
  { t: 'Rapidinha', h: 'Digam alcunhas carinhosas para namorados', e: 'fofinho, bebé, mor…', d: 1 },
  { t: 'Rapidinha', h: 'Digam coisas que se levam para um festival', e: 'tenda, toalhitas…', d: 1 },
  { t: 'Rapidinha', h: 'Contem até 21, um número cada', x: '{a} diz “um”, a pessoa à esquerda diz “dois”, e assim por diante. Quem calhar no 7, no 14 ou no 21 não diz o número: bate uma palma.', q: 'quem se enganar', d: 1 },

  { t: 'Duelo', h: 'Olhos nos olhos', x: '{a} e {b} olham-se fixamente, sem falar.', q: 'quem piscar os olhos ou rir primeiro', d: 2 },
  { t: 'Duelo', h: 'Pedra, papel, tesoura', x: '{a} contra {b}. Ganha quem vencer duas vezes.', q: 'quem perder', d: 2 },
  { t: 'Duelo', h: 'Guerra de elogios', x: '{a} e {b} elogiam-se à vez, sem parar.', q: 'quem repetir, rir ou demorar mais de 3 segundos', e: '“tens uns joelhos lindos”', d: 1 },
  { t: 'Duelo', h: 'Luta de polegares', x: '{a} e {b} dão as mãos e tentam prender o polegar um do outro durante três segundos.', q: 'quem ficar com o polegar preso', d: 1 },
  { t: 'Duelo', h: 'Num pé só', x: '{a} e {b} levantam-se e ficam num pé só.', q: 'quem pousar o outro pé primeiro', d: 1 },
  { t: 'Duelo', h: 'Vende-me um guardanapo', x: '{a} e {b} têm 20 segundos cada para convencer a mesa a comprar um guardanapo. No fim, a mesa vota no melhor vendedor.', q: 'quem perder a votação', d: 1, m: 1 },
  { t: 'Duelo', h: 'Imitação de animais', x: '{a} e {b} imitam cada um o seu animal. A mesa vota na melhor imitação.', q: 'quem perder a votação', d: 1, m: 1 },

  { t: 'Todos', h: 'Bateria fraca', x: 'Mostrem todos a bateria do telemóvel.', q: 'quem tiver menos bateria', d: 1 },
  { t: 'Todos', h: 'Inspeção às meias', x: 'Mostrem todos as meias.', q: 'quem tiver meias diferentes uma da outra, ou não tiver meias', d: 1 },
  { t: 'Todos', h: 'Eu nunca adormeci numa festa', x: 'Sejam honestos. Quem já o fez, acusa-se.', q: 'quem já adormeceu numa festa', d: 1 },
  { t: 'Todos', h: 'Eu nunca fingi uma chamada', x: 'Sejam honestos. Quem já fingiu estar ao telefone para fugir de alguém, acusa-se.', q: 'quem já o fez', d: 1 },
  { t: 'Todos', h: 'Eu nunca caí em público', x: 'Sejam honestos. Quem já caiu à frente de gente, acusa-se.', q: 'quem já caiu', d: 1 },
  { t: 'Todos', h: 'Eu nunca me enganei na conversa', x: 'Quem já mandou uma mensagem a falar mal de alguém à própria pessoa, acusa-se.', q: 'quem já o fez', d: 2 },
  { t: 'Todos', h: 'Todos de pé, já!', x: 'Levantem-se o mais depressa que conseguirem.', q: 'a última pessoa a levantar-se', d: 1 },
  { t: 'Todos', h: 'Toquem em madeira, já!', x: 'Procurem uma coisa de madeira e toquem-lhe.', q: 'a última pessoa a conseguir', d: 1 },
  { t: 'Todos', h: 'Brinde de {a}', x: '{a} faz um brinde à mesa. Quando acabar, brindam todos.', q: 'toda a gente', d: 1 },
  { t: 'Todos', h: 'Os mais novos primeiro', x: 'Descubram quem é a pessoa mais nova da mesa. Ela escolhe outra para lhe fazer companhia.', q: 'a pessoa mais nova e quem ela escolher', d: 1 },

  { t: 'Desafio', h: 'Fado da ressaca', x: '{a} levanta-se e canta um fado inventado sobre a sua pior ressaca, durante 20 segundos.', q: '{a}, se recusar ou parar antes', s: 20, d: 2 },
  { t: 'Desafio', h: 'Quem sou eu?', x: '{a} imita uma pessoa da mesa sem dizer quem é. Os outros tentam adivinhar.', q: '{a}, se ninguém adivinhar. Se adivinharem, bebe quem foi imitado', d: 1, m: 1 },
  { t: 'Desafio', h: 'Serenata', x: '{a} canta uma serenata a {b}, de joelhos, com o nome de {b} em todos os versos, durante 30 segundos.', q: '{a}, se recusar ou parar antes', s: 30, d: 2 },
  { t: 'Desafio', h: 'Prancha', x: '{a} vai para o chão e aguenta em prancha durante 45 segundos.', q: '{a}, se cair antes do tempo', s: 45, d: 2 },
  { t: 'Desafio', h: 'Verdade ou copo', x: 'A mesa combina uma pergunta difícil. {a} tem de responder com a verdade.', q: '{a}, se não responder', d: 2 },
  { t: 'Desafio', h: 'A última fotografia', x: '{a} mostra à mesa a última foto do seu telemóvel e explica-a.', q: '{a}, se recusar', d: 2 },
  { t: 'Desafio', h: 'Boneco de {b}', x: '{b} põe {a} na pose mais ridícula que conseguir. {a} fica assim, sem se mexer, durante 45 segundos.', q: '{a}, se recusar ou se mexer', s: 45, d: 2 },
  { t: 'Desafio', h: 'Cara de limão', x: '{a} trinca uma rodela de limão e mastiga.', q: '{a}, se fizer careta ou recusar', d: 1 },
  { t: 'Desafio', h: 'Cadeira invisível', x: '{a} senta-se contra a parede, sem cadeira, durante um minuto.', q: '{a}, se cair antes do tempo', s: 60, d: 2 },
  { t: 'Desafio', h: 'Ordem de {b}', x: '{b} inventa um desafio para {a}. A mesa confirma se é justo.', q: '{a}, se não cumprir', d: 2 },
];

// Batata Quente: temas e exemplos.
const CATEGORIAS = [
  ['Clubes de futebol', 'Benfica, Porto, Sporting'], ['Cidades portuguesas', 'Braga, Faro'], ['Coisas pegajosas', 'mel, fita-cola'],
  ['Partes do corpo', 'joelho, orelha'], ['Marcas de carros', 'Fiat, Renault'], ['Frutas', 'manga, pera'], ['Coisas que cheiram mal', 'chulé, peixe velho'],
  ['Cantores portugueses', 'Quim Barreiros, Amália'], ['Coisas que há numa casa de banho', 'toalha, espelho'], ['Animais com quatro patas', 'burro, gato'],
  ['Bebidas com álcool', 'ginja, gin'], ['Filmes de animação', 'Shrek, Nemo'], ['Coisas que se perdem sempre', 'chaves, isqueiros'],
  ['Profissões', 'padeiro, piloto'], ['Coisas redondas', 'bola, pizza'], ['Países da Europa', 'França, Grécia'], ['Desportos', 'surf, xadrez'],
  ['Coisas que se dizem num primeiro encontro', '“vens cá muitas vezes?”'], ['Ingredientes de pizza', 'queijo, ananás'], ['Coisas vermelhas', 'tomate, Ferrari'],
  ['Desculpas para chegar tarde', 'trânsito, o gato'], ['Coisas que se compram no supermercado', 'leite, pilhas'], ['Séries de televisão', 'Friends, Morangos com Açúcar'],
  ['Pratos portugueses', 'cozido, francesinha'], ['Palavras que acabam em “ão”', 'balão, cão'], ['Coisas que fazem barulho', 'trovão, vizinhos'],
];

// Tanga: temas de conversa.
const TEMAS = [
  'A pior ressaca da tua vida', 'A maior mentira que contaste aos teus pais', 'Uma vez em que quase foste preso ou presa',
  'O encontro mais desastroso que tiveste', 'A coisa mais estranha que já comeste', 'Uma vez em que te perderam nas férias',
  'O dia em que conheceste alguém famoso', 'A pior prenda que já deste', 'Uma asneira que fizeste no trabalho ou na escola',
  'A coisa mais cara que já partiste', 'Uma vez em que foste expulso ou expulsa de um sítio', 'O teu talento escondido',
  'O sonho mais absurdo que tiveste', 'Uma vez em que entraste numa festa sem convite', 'O medo mais ridículo que tens',
  'Uma mensagem que mandaste à pessoa errada', 'O teu maior desastre na cozinha', 'Uma vez em que choraste por uma razão parva',
  'O animal que te atacou', 'A pior boleia que já apanhaste', 'O que fizeste com o teu primeiro ordenado',
  'Uma vez em que te fizeste passar por outra pessoa', 'O teu pior corte de cabelo', 'A noite que acabou no sítio mais improvável',
  'Uma coisa que roubaste em criança', 'O casamento mais estranho a que foste', 'Uma vez em que ganhaste alguma coisa',
  'A tua maior vergonha em transportes públicos', 'O vizinho mais estranho que tiveste', 'Uma promessa que fizeste e nunca cumpriste',
  'O segredo que descobriste sem querer', 'A vez em que ficaste trancado ou trancada', 'O emprego que quase tiveste',
  'Uma teoria da conspiração em que já acreditaste', 'A pior coisa que disseste com o microfone ligado', 'A tua cicatriz com melhor história',
];

// Desafios para quem não quer beber. O número é a duração em segundos (liga um relógio).
// {b} é trocado por outra pessoa da mesa.
const DESAFIOS = [
  // físicos
  ['Faz 20 agachamentos e grita um elogio diferente a {b} em cada um. Por cada elogio repetido, fazes mais cinco.'],
  ['Faz 15 flexões, ou 25 com os joelhos no chão. Em cada uma, diz “{b} manda em mim”.'],
  ['Fica em prancha, só com os cotovelos e as pontas dos pés no chão, enquanto a mesa te faz perguntas íntimas. Tens de responder a todas. Se caíres, recomeças.', 45],
  ['Encosta as costas à parede e dobra os joelhos, como se tivesses uma cadeira. Fica assim e canta sem parar. Se te calares, recomeças.', 60],
  ['Aperta um cubo de gelo em cada mão fechada, sem largar.', 45],
  ['Segura um copo cheio de água em cada mão, com os braços esticados para os lados. Se entornares, limpas e recomeças.', 60],
  ['Faz 30 polichinelos (saltos a abrir e fechar os braços e as pernas) a cantar o hino nacional aos berros. Se te calares, recomeças.'],
  ['Faz 15 burpees: agachas, esticas as pernas para trás, voltas a agachar e saltas. A mesa conta em voz alta e os mal feitos não valem.'],
  ['Mete um cubo de gelo dentro da camisola e aguenta sem o tirar.', 30],
  // boca
  ['Mastiga uma rodela de limão com sal a olhar para {b}. Se fizeres careta, comes outra.'],
  ['Come uma colher de mostarda ou de vinagre, à escolha da mesa. Não podes beber nada até o tempo acabar.', 60],
  ['Come uma colher da mistura que a mesa inventar na cozinha, só com coisas de comer.'],
  ['De olhos vendados, prova três coisas da cozinha escolhidas pela mesa e adivinha o que são. Se não acertares em pelo menos duas, provas outra. Avisa antes se tiveres alergias.'],
  ['Põe uma taça com água no chão e bebe-a toda, de gatas e sem usar as mãos.'],
  // coragem à mesa
  ['Cheira uma meia de {b} e descreve o cheiro com toda a calma, como se fosse um vinho caro.', 30],
  ['Olha {b} nos olhos, a um palmo da cara, enquanto a mesa tenta fazer-te rir. Se te rires, recomeças.', 45],
  ['Deixa {b} fazer-te o penteado mais ridículo que conseguir. Fica assim até ao fim da noite.'],
  ['Deixa {b} desenhar-te uma coisa na cara. Só lavas no fim da noite.'],
  ['A mesa escolhe roupa e objetos que haja por perto e tu vestes tudo. Ficas assim durante cinco rondas.'],
  ['Troca a camisola, o casaco ou os sapatos com {b} até ao fim da noite.'],
  ['Canta uma música inteira escolhida pela mesa, de pé e em voz alta.'],
  ['Dança no meio da sala sem música nenhuma. Ninguém fala, só olham para ti.', 45],
  ['Faz uma dança sensual a uma cadeira, com a música que a mesa escolher.', 45],
  ['Declara-te a {b}, de joelhos e a olhar nos olhos, como se fosse a sério.', 45],
  ['Faz o discurso do casamento de {b}, de pé, e conta pelo menos duas histórias embaraçosas dessa pessoa.', 60],
  ['Vai à janela ou à porta e grita “eu amo a minha sogra!”.'],
  ['Durante três rondas só podes falar a cantar. Cada vez que te esqueceres, fazes cinco flexões.'],
  ['Faz de criado de {b} durante três rondas: enches-lhe o copo, vais buscar o que {b} pedir e limpas o que {b} sujar.'],
  ['Entrega o teu telemóvel a {b} e só o recebes daqui a cinco rondas. Se for o telemóvel do jogo, entregas os sapatos.'],
  // com a malta
  ['Imita {b} durante duas rondas: a voz, os gestos e as manias. Cada vez que te esqueceres, fazes cinco flexões.'],
  ['Copia tudo o que {b} fizer, como se fosses um espelho. {b} deve fazer as figuras mais ridículas que conseguir.', 45],
  ['Faz de mesa: fica de gatas com um copo de plástico cheio de água nas costas. Se cair, limpas e recomeças.', 45],
  ['{b} põe-te na pose mais ridícula que conseguir e tu ficas assim. Se te mexeres, recomeças.', 45],
  ['Enche a boca de água enquanto {b} tenta fazer-te rir. Se cuspires, limpas e recomeças.', 30],
  ['Deixa {b} fazer-te cócegas e não te rias. Se te rires, levas mais 20 segundos.', 20],
  ['De olhos vendados, dá a {b} uma colher de iogurte ou de outra coisa mole. Se sujares {b}, {b} suja-te a ti.'],
  ['Faz braço de ferro com {b}, com os braços e não no telemóvel. Se perderes, ficas a ser o empregado de {b} durante duas rondas: enches-lhe o copo e vais buscar o que {b} pedir.'],
  ['Fica de mão dada com {b} durante duas rondas. Quem largar primeiro faz dez flexões.'],
  ['Dança um slow com {b}, sem música e sem tirarem os olhos um do outro.', 45],
  ['Canta uma serenata a {b}, de joelhos, com o nome de {b} em todos os versos.', 45],
  ['Faz uma massagem aos ombros de {b} enquanto lhe cantas uma canção de embalar.', 60],
  ['{b} escreve-te uma palavra nas costas com o dedo e tu tens de a adivinhar. Tens três tentativas e, por cada falha, fazes dez agachamentos.'],
  ['Senta-te no meio. Cada pessoa goza contigo à vez e tu só podes responder “tens toda a razão”. Se te rires, fazem outra volta.'],
  ['Desfila pela sala enquanto a mesa comenta a tua roupa em voz alta. Não podes rir nem responder.', 45],
  ['Dá uma volta à sala com um copo de plástico cheio de água na cabeça, sem mãos. Se cair, limpas e voltas ao início.'],
  ['Imita uma galinha a pôr um ovo, com sons e tudo. A mesa dá-te uma nota de 0 a 10. Se for menos de 7, repetes.'],
  // telemóvel, só para a mesa ver
  ['Mostra as últimas cinco fotos da tua galeria, sem apagar nenhuma.'],
  ['Mostra à mesa a lista das tuas conversas mais recentes, sem esconder nenhuma.', 20],
  ['Lê em voz alta a última mensagem que mandaste, seja a quem for.'],
  ['A mesa escolhe uma conversa do teu telemóvel. Lê em voz alta as últimas cinco mensagens que tu lá escreveste.'],
  ['Lê em voz alta as últimas dez pesquisas que fizeste no telemóvel, sem saltar nenhuma.'],
  // verdades
  ['Conta um segredo teu que ninguém nesta mesa sabe. Se a mesa o achar fraco, contas outro.'],
  ['Olha para {b} e diz três manias de {b} que te irritam. Não podes rir nem pedir desculpa.'],
  ['Conta a {b} a primeira impressão com que ficaste quando se conheceram, mesmo que tenha sido má.'],
  ['Diz o nome da última pessoa por quem tiveste um fraquinho e mostra uma foto dela.'],
  ['Conta a maior vergonha que já passaste, com todos os pormenores.'],
  ['Diz o maior defeito de cada pessoa da mesa, uma a uma.'],
  ['Confessa uma mentira que contaste a alguém desta mesa e que ainda ninguém descobriu.'],
  ['Dá a cada pessoa da mesa uma nota de 0 a 10 como amigo ou amiga e explica porquê, na cara. Não podes repetir notas.'],
  ['A mesa faz-te dez perguntas seguidas. Só podes responder “sim” ou “não”, sempre com a verdade.'],
  ['A mesa dá-te os nomes de três pessoas que conheces. Diz quem beijavas, com quem casavas e quem bloqueavas.'],
];

// Duelo: palavras-armadilha. Só "Bebe!" é a verdadeira.
const FALSAS = ['Bebé!', 'Bege!', 'Bife!', 'Bebi!', 'Bebo!', 'Sebe!', 'Bobe!', 'Beber!', 'Cebe!', 'Nem penses', 'Quase', 'Espera'];
