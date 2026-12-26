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
  { t: 'Regra', h: 'Vénia a {a}', x: '{a} manda na mesa. Antes de beber, é obrigatório fazer uma vénia a {a}.', q: 'quem se esquecer da vénia bebe outra vez', d: 1, r: 8 },
  { t: 'Regra', h: 'Proibido perguntar', x: 'Ninguém pode fazer perguntas.', q: 'quem fizer uma pergunta', e: '“a sério?” também conta', d: 1, r: 6 },
  { t: 'Regra', h: 'Cotovelos fora da mesa', x: 'Ninguém pode ter os cotovelos em cima da mesa.', q: 'quem for apanhado', d: 1, r: 9 },
  { t: 'Regra', h: '{a} faz a lei', x: '{a} inventa agora uma regra que toda a gente tem de cumprir.', q: 'quem quebrar a regra', e: '“só se fala a cantar” ou “ninguém cruza as pernas”', d: 1, r: 8 },
  { t: 'Regra', h: 'Polegar secreto', x: 'Quando quiser, {a} pousa o polegar na mesa sem avisar. Quem reparar faz o mesmo, em silêncio.', q: 'a última pessoa a pousar o polegar', d: 1, r: 8 },
  { t: 'Regra', h: 'Sem palavrões', x: 'Ninguém pode dizer palavrões.', q: 'quem disser um', d: 1, r: 8 },
  { t: 'Regra', h: 'Palavra proibida: “beber”', x: 'Ninguém pode dizer “beber”, “bebe” ou “bebida”. Arranjem outra maneira.', q: 'quem disser', e: '“vai lá molhar a garganta”', d: 1, r: 7 },

  { t: 'Maldição', h: 'Almas gémeas', x: '{a} fica com o destino preso a {b}. Sempre que {b} beber, {a} bebe também.', q: '{a}, quando {b} beber', d: 1, r: 8 },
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
  { t: 'Rapidinha', h: 'Contem até 21, um número cada', x: '{a} diz “um”, a pessoa à esquerda diz “dois”, e assim por diante. No 7, no 14 e no 21 ninguém fala: batem uma palma.', q: 'quem se enganar', d: 1 },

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
  { t: 'Desafio', h: 'Chamada às cegas', x: '{b} escolhe um contacto no telemóvel de {a}. {a} liga e canta os parabéns até ao fim.', q: '{a}, se recusar', d: 2 },
  { t: 'Desafio', h: 'Prancha', x: '{a} vai para o chão e aguenta em prancha durante 45 segundos.', q: '{a}, se cair antes do tempo', s: 45, d: 2 },
  { t: 'Desafio', h: 'Verdade ou copo', x: 'A mesa combina uma pergunta difícil. {a} tem de responder com a verdade.', q: '{a}, se não responder', d: 2 },
  { t: 'Desafio', h: 'A última fotografia', x: '{a} mostra à mesa a última foto do seu telemóvel e explica-a.', q: '{a}, se recusar', d: 2 },
  { t: 'Desafio', h: 'Story nas mãos de {b}', x: '{b} tira uma foto a {a} e escreve a legenda. {a} publica-a numa story durante uma hora.', q: '{a}, se recusar', d: 2 },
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
  'Uma mensagem que mandaste à pessoa errada', 'O teu maior flop na cozinha', 'Uma vez em que choraste por uma razão parva',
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
  ['Faz 20 agachamentos seguidos, sem parar.'], ['Faz 15 flexões. Com os joelhos no chão são 25.'],
  ['Aguenta em prancha.', 45], ['Senta-te contra a parede, sem cadeira, com as pernas a 90 graus.', 60],
  ['Fica num pé só com os olhos fechados. Se pousares o pé, recomeças.', 20], ['Aperta um cubo de gelo na mão fechada.', 30],
  ['Fica com os braços esticados para os lados, com um copo cheio em cada mão.', 45], ['Faz 30 polichinelos a cantar o hino.'],
  // coragem à mesa
  ['Trinca uma rodela de limão e mastiga sem fazer careta.'], ['Come uma colher de mostarda ou de vinagre, à escolha da mesa.'],
  ['Olha {b} nos olhos sem rir nem falar. Se te rires, recomeças.', 45], ['Deixa {b} fazer-te o penteado que quiser. Fica assim até ao fim da noite.'],
  ['Deixa {b} desenhar-te uma coisa na cara. Só lavas no fim do jogo.'], ['Veste a camisola do avesso e de trás para a frente até ao fim da noite.'],
  ['Canta uma música inteira escolhida pela mesa, de pé e em voz alta.'], ['Dança sozinho ou sozinha, no meio da sala, a música que a mesa escolher.', 60],
  ['Faz um discurso sério de casamento para {b}, de pé.', 60], ['Vai à janela ou à porta e grita “eu amo a minha sogra!”.'],
  ['Faz de criado de {b} durante as próximas três rondas: serves, limpas e obedeces.'], ['Entrega o telemóvel a {b} e só o recebes daqui a cinco rondas.'],
  // telemóvel
  ['Liga a um contacto escolhido pela mesa e canta-lhe os parabéns até ao fim.'], ['Manda um áudio a um familiar a dizer, muito a sério, que vais ser astronauta.'],
  ['Publica uma story com a pior selfie que {b} te conseguir tirar. Fica lá uma hora.'], ['Manda “precisamos de falar” a um contacto escolhido pela mesa e espera cinco minutos para explicar.'],
  ['Muda a tua foto de perfil para uma escolhida pela mesa até amanhã.'], ['Mostra as últimas cinco fotos da tua galeria, sem apagar nenhuma.'],
  ['Lê em voz alta a última mensagem que mandaste, seja a quem for.'], ['Mostra o teu histórico de pesquisas de hoje.'],
  ['Mostra o teu tempo de ecrã desta semana e explica a aplicação que ficou em primeiro.'], ['Liga a um amigo que não esteja aqui e convence-o de que vais casar amanhã. Tens de aguentar a conversa.', 60],
  // verdades
  ['Conta uma coisa tua que ninguém nesta mesa sabe. A mesa decide se é boa.'], ['Diz a {b} uma verdade que nunca lhe disseste.'],
  ['Diz o nome da última pessoa por quem tiveste um fraquinho.'], ['Conta a maior vergonha que já passaste, com todos os pormenores.'],
  ['Diz o maior defeito de cada pessoa da mesa, uma a uma.'], ['Confessa a última mentira que contaste e a quem.'],
  ['Escolhe quem levavas desta mesa para uma ilha deserta e quem deixavas para trás. Explica porquê.'], ['Responde com a verdade a três perguntas da mesa, sem fugir a nenhuma.'],
  // os mais puxados
  ['Deixa {b} escrever uma mensagem no teu telemóvel e manda-a, tal como está, a um contacto escolhido pela mesa.'],
  ['Manda agora mesmo “estava a pensar em ti” ao teu último fraquinho.'],
  ['Mostra à mesa a lista das tuas conversas mais recentes, sem esconder nenhuma.', 20],
  ['Deixa a mesa escolher e escrever a tua próxima story. Fica publicada até amanhã.'],
  ['Mete um cubo de gelo dentro da camisola e aguenta sem o tirar.', 30],
  ['Come uma colher da mistura que a mesa inventar na cozinha, só com coisas de comer.'],
  ['Faz uma dança sensual a uma cadeira, com a música que a mesa escolher.', 45],
  ['Declara-te a {b}, de joelhos e a olhar nos olhos, como se fosse a sério.', 45],
  ['Troca a camisola, o casaco ou os sapatos com {b} até ao fim da noite.'],
  ['A mesa dá-te três nomes. Diz quem beijavas, com quem casavas e quem bloqueavas.'],
  ['Faz 15 burpees. A mesa conta em voz alta e os mal feitos não valem.'],
  ['Liga a um familiar em alta voz e diz que gastaste o ordenado todo num cavalo. Só podes desmentir no fim.', 60],
];

// Duelo: palavras-armadilha. Só "Bebe!" é a verdadeira.
const FALSAS = ['Bebé!', 'Bege!', 'Bife!', 'Bebi!', 'Bebo!', 'Sebe!', 'Bobe!', 'Beber!', 'Cebe!', 'Nem penses', 'Quase', 'Espera'];
