// Portuguese (European) the player can learn, and what people say. A word in braces is one the player can learn:
// {mar} or, when it is written differently from its entry, {azulejos|azulejo}.
// Everybody teaches one or two words, and always words that somebody else uses. Every line holds at least one of them.
// Lines are never translated, here or in any other text on the screen: goals, thoughts, place names, sheets. Only a learned word shows its meaning.
// `node tools/play.mjs people` checks that.
// The third entry is an optional note shown when the word is taught.
export const WORDS = {
  'elétrico': ['o elétrico', 'tram'], paragem: ['a paragem', 'stop'], escola: ['a escola', 'school'], bilhete: ['o bilhete', 'ticket'], 'por favor': ['por favor', 'please'], obrigado: ['obrigado', 'thank you', 'A man says “obrigado”, a woman says “obrigada”.'], onde: ['onde', 'where'], 'boa tarde': ['boa tarde', 'good afternoon', 'From lunch until it gets dark.'],
  mar: ['o mar', 'sea'], areia: ['a areia', 'sand'], sol: ['o sol', 'sun'], azulejo: ['o azulejo', 'tile', 'The painted, glazed kind you see on walls all over Portugal.'], degraus: ['os degraus', 'steps'], cuidado: ['cuidado', 'careful'], gato: ['o gato', 'cat'],
  // on the tram to Sintra
  janela: ['a janela', 'window'], praia: ['a praia', 'beach'], ponte: ['a ponte', 'bridge'], rio: ['o rio', 'river'], vinho: ['o vinho', 'wine'], serra: ['a serra', 'mountains', 'Here it means the green Serra de Sintra.'], comboio: ['o comboio', 'train'], 'próxima': ['a próxima', 'next one'], 'boa viagem': ['boa viagem', 'have a good trip'], devagar: ['devagar', 'slowly'],
  // along the line, through the window
  onda: ['a onda', 'wave'], peixe: ['o peixe', 'fish'], 'maçã': ['a maçã', 'apple'], pinheiro: ['o pinheiro', 'pine tree'], sombra: ['a sombra', 'shade'], 'cão': ['o cão', 'dog'], jardim: ['o jardim', 'garden'], flores: ['as flores', 'flowers'], vinha: ['a vinha', 'vineyard'], uvas: ['as uvas', 'grapes'], carta: ['a carta', 'letter'], 'água': ['a água', 'water'], fonte: ['a fonte', 'fountain', 'Where people fill their bottles with drinking water.'], castelo: ['o castelo', 'castle'], queijada: ['a queijada', 'cheese tart', 'A small sweet one, baked in Sintra for centuries.'],
};

// {Boa tarde|boa tarde} turns into "Bom dia" or "Boa noite" when it is time, see `now`; those two are not taught. A line may be a pair: by day, and at night.
export const FOLK = [
  { name: 'Sr. Joaquim', id: 'man', x: 190, z: 401, yaw: -.7, teaches: ['areia', 'gato'], say: ['O {mar} hoje está calmo.', 'Vi um {azulejo} na borda da piscina.', '{Por favor|por favor}, não corra ao pé da piscina!'] },
  { name: 'Dona Amélia', id: 'lady', road: 'terrace lane', y: 79, teaches: ['escola', 'elétrico'], say: ['{Cuidado|cuidado} com os {degraus}!', 'O vento levou doze {azulejos|azulejo}.'] },
  { name: 'Inês', id: 'girl', x: 374, z: 165, yaw: .5, teaches: ['boa tarde', 'escola'], say: ['Do coreto vê-se o {mar}.', 'Há um {azulejo} em frente à capela.'] },
  { name: 'Duarte', id: 'surfer', x: 233, z: 484, yaw: -1.4, teaches: ['elétrico', 'mar'], say: ['Hoje o {mar} tem boas ondas!', 'Mais a sul, na {areia}, brilha um {azulejo}.'] },
  { name: 'Sr. Manuel', id: 'man', x: 440, z: 120, y: 117, yaw: -2.2, teaches: ['sol', 'paragem'], say: ['Estas vinhas crescem na {areia}.', 'Do trilho vê-se o {mar} todo.', '{Obrigado|obrigado} pela visita! Já provou o vinho?'] },
  { name: 'Dona Rosa', id: 'lady', x: 260, z: 374, yaw: .2, teaches: ['azulejo', 'por favor'], say: ['{Boa tarde|boa tarde}! Esta é a azenha.', 'Há um {azulejo} junto às mós.'] },
  { name: 'Leonor', id: 'girl', road: 'valley road', y: 77, teaches: ['bilhete', 'obrigado'], say: ['Corre comigo até ao {mar}!', 'Ao pé da {escola} há um {azulejo}.'] },
  { name: 'Sr. Tomás', id: 'man', road: 'plateau street', y: 114, teaches: ['degraus', 'onde'], say: [['{Boa tarde|boa tarde}! Que {sol}!', '{Boa tarde|boa tarde}! Amanhã há mais {sol}.'], 'Na ponta, o pôr do {sol} é outra coisa.'] },
  { name: 'Sr. Alberto', id: 'guarda', x: 478, z: 358, y: 86, yaw: Math.PI, teaches: ['paragem', 'cuidado'], say: ['{Cuidado|cuidado} com o {elétrico}!', 'Esta {paragem} é a última.'] },
];
export const GUARD = 8;

// People on the tram to Sintra. `on` and `off` are stops of the line (LEGS in line.js, 0 is Azenhas do Mar), `seat` is [bench from the back, side], side 1 is the left.
// A line that is only true on one stretch says so: [from, to, line], where 0.6 means that 60 % of the way from stop 0 to stop 1 is done. Whatever people point at has to be in the window then. `goes` answers the question where they are going. Friends of the family say `tu`, strangers do not.
export const RIDERS = [
  { name: 'Sr. Vítor', id: 'cobrador', on: 0, off: 9, job: 1, teaches: ['próxima', 'janela'], goes: 'Eu? Vou e venho no {elétrico}, todos os dias.', say: ['Segure-se bem nas curvas. {Cuidado|cuidado}!', 'Ao pé da {janela} vê-se melhor.', [8, 9, 'Para o {comboio}, desça a rua até ao fim.']] },
  { name: 'Marta', id: 'marta', on: 0, off: 1, seat: [3, -1], teaches: ['praia', 'mar'], goes: 'Vou à {praia}. Saio já na {próxima}!', say: [[.62, 1, 'Olhe o {mar}! Que azul!'], 'Vou à {praia}. Saio já na {próxima}!', 'Da minha casa ouço as {ondas|onda}.'], night: [[.62, 1, 'Ouve o {mar}? É bonito à noite.'], 'Da minha casa ouço as {ondas|onda}.', 'Moro ao pé da {praia}. Saio já na {próxima}.'] },
  { name: 'Tiago', id: 'tiago', on: 0, off: 5, seat: [4, 1], teaches: ['ponte', 'rio'], goes: 'Vou com a minha avó. É a {próxima} depois de Colares!', say: [[.8, 1.08, 'Olha, da {janela} vê-se a {praia}!'], 'A minha avó tem medo da {ponte}. Eu não!', 'Quando for grande, conduzo o {elétrico}.'] },
  { name: 'Dona Lurdes', id: 'lurdes', on: 0, off: 5, seat: [3, 1], teaches: ['janela', 'obrigado'], goes: 'Vamos para Galamares, eu e o meu neto.', say: ['Este {elétrico} tem mais de cem anos.', 'Sente-se, {por favor}. Há lugar à {janela}.', 'A nossa {paragem} é Galamares, antes da {ponte}.', 'Recebi uma {carta} da minha filha.'] },
  { name: 'Sr. Nunes', id: 'nunes', on: 0, off: 9, seat: [1, -1], teaches: ['sol', 'comboio'], goes: 'Até Sintra. Depois, apanho o {comboio}.', say: ['Com este {sol}, adormeço sempre.', 'Se eu adormecer, acorde-me em Sintra, {por favor}.', [7, 9, 'Já se sente o fresco da {serra}.'], 'Em Sintra, compro sempre uma {queijada}.'], night: ['A esta hora, adormeço sempre no {elétrico}.', 'Em Sintra, compro sempre uma {queijada}.', 'Se eu adormecer, acorde-me em Sintra, {por favor}.'] },
  { name: 'Sr. Armando', id: 'armando', on: 3, off: 7, seat: [5, -1], teaches: ['vinho', 'serra'], goes: 'Vou à Ribeira de Sintra, visitar o meu irmão.', say: [[3.25, 3.62, 'Ali é a Adega. Cheira a {vinho}, não cheira?'], 'As {vinhas|vinha} de Colares crescem na {areia}.', [5.8, 6.15, 'O {rio} corre ali em baixo, entre as árvores.']] },
  { name: 'Dona Graça', id: 'graca', on: 4, off: 9, seat: [1, 1], teaches: ['comboio', 'serra'], goes: 'Vou a Sintra apanhar o {comboio} para Lisboa.', say: ['Levo {vinho} de Colares para a família.', 'Vai para Lisboa? De Sintra há {comboio}.', 'O meu filho manda-me uma {carta} todos os meses.', [7, 9, 'Agora é sempre a subir. É a {serra}!']] },
  { name: 'Rui', id: 'rui', on: 7, off: 9, seat: [4, -1], teaches: ['rio', 'próxima'], goes: 'Vou para Sintra. Estudo lá.', say: ['O {rio} vai daqui até à {praia}, sabia?', [7.4, 9, 'Da {janela}, só se veem árvores. É a {serra}!'], [8, 9, 'A {próxima} é Sintra.']] },
  { name: 'Dona Conceição', id: 'conceicao', on: 0, off: 3, seat: [3, -1], teaches: ['peixe', 'jardim'], goes: 'Vou para o Banzão. Moro lá há quarenta anos.', say: ['Levo {peixe} fresco para casa.', 'Tenho um {jardim} pequeno, com muitas {flores}.'] },
  { name: 'André', id: 'andre', on: 1, off: 4, seat: [2, 1], teaches: ['onda', 'areia'], goes: 'Vou para Colares. Trabalho lá num restaurante.', say: ['Hoje apanhei cinco {ondas|onda}!', 'Ainda tenho {areia} nos sapatos.', 'De manhã cedo, a {praia} e o {mar} são só meus.'] },
  { name: 'Dona Teresa', id: 'teresa', on: 3, off: 8, seat: [5, -1], teaches: ['castelo', 'queijada'], goes: 'Vou a Monte Santos, a casa da minha irmã.', say: ['Do {castelo} vê-se tudo, até ao {mar}.', 'Quando vou a Sintra, como sempre uma {queijada}.'] },
  { name: 'Vasco', id: 'vasco', on: 4, off: 9, seat: [1, 1], teaches: ['fonte', 'uvas'], goes: 'Vou a Sintra, ter com a minha namorada.', say: ['Trouxe {uvas} para o caminho. Quer?', 'Em Sintra há uma {fonte} em cada rua.', 'A minha namorada adora {queijadas|queijada}.'] },
  { name: 'Lídia', id: 'lidia', on: 7, off: 9, seat: [4, -1], teaches: ['devagar', 'flores'], goes: 'Vou a Sintra. A minha mãe faz anos hoje.', say: ['Levo {flores} para a minha mãe.', [7.1, 9, 'Sobe {devagar}, mas chega lá!'], 'Da casa da minha mãe vê-se o {castelo}.'] },
];

// People along the line, whom the player can talk to through the window. `at` are places where they may be: [stop, voxels after it, distance from the track, right of it positive].
// Which of them are there, and where, changes from ride to ride, see `cast` in street.js. `act` is what they are busy with, `walk` how far they walk to and fro, `does` answers the question what they are doing.
export const STREET = [
  { name: 'Sr. Zé', id: 'ze', act: 'rod', at: [[0, 700, 12], [1, -150, 9.6], [1, 120, 9.6]], teaches: ['peixe', 'onda'], does: 'Vou à pesca. Ao fim do dia há mais {peixe}.', say: ['Com estas {ondas|onda}, o {peixe} foge todo!', 'O {mar} está bravo, mas eu tenho tempo.', 'Deixei as botas na {areia}!'] },
  { name: 'Carolina', id: 'carolina', act: 'wave', at: [[1, -70, 9.6], [1, 58, 9.6], [1, 3, 9.6]], teaches: ['onda', 'areia'], does: 'Vim apanhar umas {ondas|onda}. Moro aqui perto.', say: ['Viu aquela {onda}? Era enorme!', 'A {água} está gelada, mas eu vou outra vez!', 'Este {mar} nunca está quieto.', 'Hoje nadei ao lado de um {peixe}!'] },
  { name: 'Dona Celeste', id: 'celeste', act: 'apples', at: [[1, 2, -13], [1, -64, -13], [3, 84, -13]], teaches: ['maçã', 'água'], does: 'Vendo fruta. Hoje tenho {maçãs|maçã} e {uvas}.', say: ['Leve uma {maçã}! São daqui, de Colares.', 'Quer {água} fresca? Está tanto calor!'], night: ['Leve uma {maçã}! São daqui, de Colares.', 'A {maçã} reineta é a melhor de todas!'] },
  { name: 'Sr. Baltasar', id: 'baltasar', act: 'wait', at: [[2, -70, 12], [2, 30, -13], [2, 170, -13]], teaches: ['pinheiro', 'sombra'], does: 'Apanho pinhas para o lume. Cada {pinheiro} dá muitas.', say: ['Debaixo do {pinheiro} está-se tão bem!', 'Com este {sol}, só à {sombra}.'], night: ['Debaixo do {pinheiro} está-se tão bem!', 'Este {pinheiro} é mais velho do que eu.', 'De dia, há aqui boa {sombra}.'] },
  { name: 'Bia', id: 'bia', act: 'dog', walk: 16, at: [[2, 80, 12], [3, -150, 13], [2, -150, -13]], teaches: ['cão', 'sombra'], does: 'Ando a passear o {cão}. Queres vir?', say: ['O meu {cão} corre mais do que o {elétrico}!', 'Olá! O meu {cão} chama-se Faísca.', 'Já subi a um {pinheiro} muito alto!'] },
  { name: 'Dona Fernanda', id: 'fernanda', act: 'can', at: [[2, -110, -13], [3, 112, -13], [4, 76, 14]], teaches: ['jardim', 'flores'], does: 'Rego as {flores}. O {jardim} dá muito trabalho.', say: ['Gosta das minhas {flores}?', 'O meu {jardim} é pequeno, mas é lindo.', 'Só o {pinheiro} não me dá trabalho nenhum.'] },
  { name: 'Sr. Custódio', id: 'custodio', act: 'hoe', at: [[2, 380, 13], [2, 344, 14], [0, 410, -14]], teaches: ['vinha', 'uvas'], does: 'Trato da {vinha}. As {uvas} já estão quase maduras.', say: ['Esta {vinha} já era do meu avô.', 'Destas {uvas} faz-se o {vinho} de Colares.', 'Na {vinha} não há {sombra} nenhuma!'] },
  { name: 'Dona Alice', id: 'alice', act: 'grapes', walk: 12, at: [[3, 60, 13], [4, -262, -13], [3, 6, 11]], teaches: ['uvas', 'vinho'], does: 'Levo as {uvas} para a Adega.', say: ['Prove estas {uvas}! São doces, não são?', 'Passo os dias na {vinha}. Gosto disto.'] },
  { name: 'Sr. Paulo', id: 'paulo', act: 'letter', walk: 18, at: [[3, -64, -13], [4, 110, -13], [5, 6, 12]], teaches: ['carta', 'obrigado'], does: 'Entrego {cartas|carta}, faça chuva ou faça {sol}.', say: ['Tenho uma {carta} para Galamares. Leva-a por mim?', '{Cuidado|cuidado} com o {cão} da quinta! Eu que o diga.', 'Cada {jardim} tem o seu {cão}!'] },
  { name: 'Mariana', id: 'mariana', act: 'easel', at: [[8, -64, -13], [7, 112, -13], [5, -64, -13]], teaches: ['castelo', 'flores'], does: 'Vim pintar a {serra}. Não é linda?', say: ['O {castelo} fica lá em cima, na {serra}.', 'Só pinto {devagar}. A pressa estraga tudo.'] },
  { name: 'Sr. Evaristo', id: 'evaristo', act: 'jug', walk: 12, at: [[7, 5, 13], [7, 64, -13], [6, 70, -13]], teaches: ['fonte', 'água'], does: 'Vou à {fonte} buscar {água}, todos os dias.', say: ['A {água} da {fonte} é a melhor que há.', 'Já não corro. Vou {devagar}, mas vou.'] },
  { name: 'Dona Piedade', id: 'piedade', act: 'tarts', at: [[9, -96, -13], [9, -40, -13], [8, 34, -13]], teaches: ['queijada', 'boa viagem'], does: 'Vendo {queijadas|queijada}. Faço-as em casa.', say: ['Já provou uma {queijada}? É de Sintra!', 'Leve {queijadas|queijada} para o {comboio}!', 'Vai à {serra}? Veja o {castelo}!'] },
  { name: 'Xavier', id: 'xavier', act: 'walk', walk: 26, at: [[5, 130, 13], [7, 160, -13], [8, -160, -13]], teaches: ['castelo', 'devagar'], does: 'Vou a pé até ao {castelo}. São duas horas.', say: ['A pé vai-se {devagar}, mas vê-se tudo.', 'Lá em cima há um {castelo}. Já lá foi?', 'Encho sempre a garrafa na {fonte}.', 'Vim por entre os {pinheiros|pinheiro}. Cheira tão bem!'] },
  { name: 'Sr. Horácio', id: 'horacio', act: 'hoe', at: [[2, 262, 10], [5, -200, -10], [6, -130, 10], [7, -200, 10]], teaches: ['devagar', 'boa viagem'], does: 'Cuido da linha, da {praia} até à {serra}.', say: ['Aqui, o {elétrico} vai {devagar}.', 'Hoje o {elétrico} vem à hora. É raro!'], night: ['Aqui, o {elétrico} vai {devagar}.', 'A esta hora, só eu e o {elétrico}.'] },
  { name: 'Matilde', id: 'matilde', act: 'basket', at: [[4, 430, 13], [4, 570, -13], [4, 760, 13]], teaches: ['maçã', 'cão'], does: 'Apanho {maçãs|maçã} com a minha avó.', say: ['Queres uma {maçã}? Apanhei-as agora!', 'O bolo de {maçã} da minha avó é o melhor!', 'A minha avó gosta de descansar à {sombra}.'] },
  { name: 'Sr. Gaspar', id: 'gaspar', act: 'wait', at: [[4, -244, 14], [4, -26, -13], [3, 300, 14]], teaches: ['sombra', 'carta'], does: 'Espero pelo meu neto. Vem no {elétrico} seguinte.', say: ['À {sombra} destas árvores, o tempo passa {devagar}.', 'O meu neto escreve-me uma {carta} por mês.'], night: ['A esta hora, até o {cão} já dorme.', 'À {sombra} destas árvores passo eu as tardes.', 'O meu neto escreve-me uma {carta} por mês.'] },
  { name: 'Dona Olívia', id: 'olivia', act: 'flowers', at: [[5, -56, 13], [5, 100, -13]], teaches: ['flores', 'jardim'], does: 'Apanho {flores} para pôr na mesa.', say: ['Estas {flores} são para a capela.', 'O {rio} passa mesmo atrás do meu {jardim}.', 'Leve uma {maçã} para a viagem!'] },
  { name: 'Tomé', id: 'tome', act: 'rod', at: [[6, -50, 12], [7, -140, 13], [6, 44, 12]], teaches: ['peixe', 'ponte'], does: 'Ando à pesca com o meu pai. Fala baixinho!', say: ['No {rio} há {peixes|peixe}. Já vi três!', 'Da {ponte} vê-se o {peixe} todo!'] },
  { name: 'Dona Irene', id: 'irene', act: 'dog', walk: 14, at: [[8, 66, -13], [8, -120, -13], [9, -200, -13]], teaches: ['cão', 'fonte'], does: 'Passeio o {cão}. Ou passeia ele comigo!', say: ['O meu {cão} ladra sempre ao {elétrico}.', 'Paramos sempre na {fonte}, para beber {água}.', 'Ele conhece cada {jardim} desta rua.'] },
];
export const PEOPLE = [...FOLK, ...RIDERS, ...STREET]; // everybody has one number, in the village, on the tram and along the line

export const LINES = {
  lost: '{Boa tarde|boa tarde}! Precisa de ajuda?',
  lisbon: ['Para Lisboa? Só de {elétrico}, até Sintra.', 'Lisboa? Ui, é longe! Primeiro, o {elétrico} para Sintra.'],
  stop: ['A {paragem} é ao pé da {escola}.', 'O {elétrico} passa junto à {escola}.'],
  where: '{Boa tarde|boa tarde}! Para {onde} vai?',
  ticket: 'Aqui está, {obrigado}. O {elétrico} já vem!', coming: 'O {elétrico} já vem. {Cuidado|cuidado}!', here: 'O {elétrico} já chegou. {Boa viagem|boa viagem}!',
  cat: 'Um {gato}? Os {gatos|gato} não pagam {bilhete}!', sea: 'Pois está. Mas para {onde} vai?',
  check: '{Boa tarde|boa tarde}! O seu {bilhete}, {por favor}.', shown: 'Muito {obrigado}. {Boa viagem|boa viagem}!', trip: 'Igualmente! Mas o seu {bilhete}, {por favor}?', next: '{Próxima|próxima} {paragem}: ', end: 'Sintra! É a última {paragem}. {Cuidado|cuidado} com o degrau.',
  bye: ['{Boa viagem|boa viagem}!', '{Boa viagem|boa viagem}! E até à volta!'], late: ['O {elétrico} não espera! {Boa viagem|boa viagem}!', 'Lá vai o {elétrico}! {Boa viagem|boa viagem}!'], // when a talk through the window ends, and when the tram has carried the player away
};
// What the player can answer the tram man. Only one of them buys a ticket.
export const REPLIES = [['Um {gato} para Sintra, {obrigado}.', 'cat'], ['Um {bilhete} para Sintra, {por favor}.', 'ticket'], ['O {mar} hoje está calmo.', 'sea']];
// And what to say when Sr. Vítor comes round on the tram.
export const SHOW = [['{Boa viagem|boa viagem}!', 'trip'], ['Aqui está o {bilhete}.', 'shown'], ['Aqui está o {gato}.', 'cat']];

// Thoughts for a walk without company. Each is a text, or a function of what the player knows that may return nothing.
export const THOUGHTS = [
  s => s.step < 2 && 'No battery. No map. Great.', s => s.step < 1 && 'Someone here has to know the way to Lisbon.', s => s.step === 1 && '“Elétrico”… something electric?', s => s.step === 2 && 'A tram! But where does it stop?', s => s.step === 3 && '“Escola”… I have no idea what that is.', s => s.step === 4 && 'School. I think it is that way.', s => s.step === 6 && 'Was that a bell?',
  s => { const k = s.unknown(); return k && `“${k}”… what does that mean?`; }, s => { const k = s.unknown(); return k && `They said “${k}”. I should ask someone.`; }, s => { const k = s.learned(); return k && `“${WORDS[k][0]}”. ${WORDS[k][1][0].toUpperCase() + WORDS[k][1].slice(1)}. Got it.`; }, s => { const k = s.learned(); return k && `${WORDS[k][0]}, ${WORDS[k][0]}, ${WORDS[k][0]}…`; },
  () => 'I keep reaching for my phone.', () => 'I can say “pastel de nata”. That is my whole plan.', () => 'My phone would know what this is called.', () => 'That cat is judging me.', () => 'I could get used to this view.', () => 'So many steps.', () => 'It smells of salt and grilled fish.', () => 'Nobody at home will believe this place.', s => s.step >= 7 && 'One more walk before Sintra.',
];
// What is said at this time of day: 0 morning, 1 afternoon, 2 sunset, 3 night.
export const now = (line, day) => { const t = Array.isArray(line) ? line[+(day === 3)] : line, hi = ['Bom dia', '', '', 'Boa noite'][day]; return hi && typeof t === 'string' ? t.replace('{Boa tarde|boa tarde}', hi) : t; };
export const parse = text => { const o = []; let i = 0; for (const m of text.matchAll(/\{([^|}]+)(?:\|([^}]+))?\}/g)) { if (m.index > i) o.push([text.slice(i, m.index)]); o.push([m[1], m[2] || m[1]]); i = m.index + m[0].length; } if (i < text.length) o.push([text.slice(i)]); return o; };
