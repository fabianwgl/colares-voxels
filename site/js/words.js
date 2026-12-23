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
  janela: ['a janela', 'window'], praia: ['a praia', 'beach'], ponte: ['a ponte', 'bridge'], rio: ['o rio', 'river'], vinho: ['o vinho', 'wine'], serra: ['a serra', 'mountains', 'Here it means the green Serra de Sintra.'], comboio: ['o comboio', 'train'], 'próxima': ['a próxima', 'next one'],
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
  { name: 'Marta', id: 'marta', on: 0, off: 1, seat: [3, -1], teaches: ['praia', 'mar'], goes: 'Vou à {praia}. Saio já na {próxima}!', say: [[.62, 1, 'Olhe o {mar}! Que azul!'], 'Vou à {praia}. Saio já na {próxima}!'], night: [[.62, 1, 'Ouve o {mar}? É bonito à noite.'], 'Moro ao pé da {praia}. Saio já na {próxima}.'] },
  { name: 'Tiago', id: 'tiago', on: 0, off: 5, seat: [4, 1], teaches: ['ponte', 'rio'], goes: 'Vou com a minha avó. É a {próxima} depois de Colares!', say: [[.8, 1.08, 'Olha, da {janela} vê-se a {praia}!'], 'A minha avó tem medo da {ponte}. Eu não!', 'Quando for grande, conduzo o {elétrico}.'] },
  { name: 'Dona Lurdes', id: 'lurdes', on: 0, off: 5, seat: [3, 1], teaches: ['janela', 'obrigado'], goes: 'Vamos para Galamares, eu e o meu neto.', say: ['Este {elétrico} tem mais de cem anos.', 'Sente-se, {por favor}. Há lugar à {janela}.', 'A nossa {paragem} é Galamares, antes da {ponte}.'] },
  { name: 'Sr. Nunes', id: 'nunes', on: 0, off: 9, seat: [1, -1], teaches: ['sol', 'comboio'], goes: 'Até Sintra. Depois, apanho o {comboio}.', say: ['Com este {sol}, adormeço sempre.', 'Se eu adormecer, acorde-me em Sintra, {por favor}.', [7, 9, 'Já se sente o fresco da {serra}.']], night: ['A esta hora, adormeço sempre no {elétrico}.', 'Se eu adormecer, acorde-me em Sintra, {por favor}.'] },
  { name: 'Sr. Armando', id: 'armando', on: 3, off: 7, seat: [5, -1], teaches: ['vinho', 'serra'], goes: 'Vou à Ribeira de Sintra, visitar o meu irmão.', say: [[3.25, 3.62, 'Ali é a Adega. Cheira a {vinho}, não cheira?'], 'As vinhas de Colares crescem na {areia}.', [5.8, 6.15, 'O {rio} corre ali em baixo, entre as árvores.']] },
  { name: 'Dona Graça', id: 'graca', on: 4, off: 9, seat: [1, 1], teaches: ['comboio', 'serra'], goes: 'Vou a Sintra apanhar o {comboio} para Lisboa.', say: ['Levo {vinho} de Colares para a família.', 'Vai para Lisboa? De Sintra há {comboio}.', [7, 9, 'Agora é sempre a subir. É a {serra}!']] },
  { name: 'Rui', id: 'rui', on: 7, off: 9, seat: [4, -1], teaches: ['rio', 'próxima'], goes: 'Vou para Sintra. Estudo lá.', say: ['O {rio} vai daqui até à {praia}, sabia?', [7.4, 9, 'Da {janela}, só se veem árvores. É a {serra}!'], [8, 9, 'A {próxima} é Sintra.']] },
];
export const PEOPLE = [...FOLK, ...RIDERS]; // everybody has one number, in the village and on the tram

export const LINES = {
  lost: '{Boa tarde|boa tarde}! Precisa de ajuda?',
  lisbon: ['Para Lisboa? Só de {elétrico}, até Sintra.', 'Lisboa? Ui, é longe! Primeiro, o {elétrico} para Sintra.'],
  stop: ['A {paragem} é ao pé da {escola}.', 'O {elétrico} passa junto à {escola}.'],
  where: '{Boa tarde|boa tarde}! Para {onde} vai?',
  ticket: 'Aqui está, {obrigado}. O {elétrico} já vem!', coming: 'O {elétrico} já vem. {Cuidado|cuidado}!', here: 'O {elétrico} já chegou. Boa viagem!',
  cat: 'Um {gato}? Os {gatos|gato} não pagam {bilhete}!', sea: 'Pois está. Mas para {onde} vai?',
  check: '{Boa tarde|boa tarde}! O seu {bilhete}, {por favor}.', shown: 'Muito {obrigado}. Boa viagem!', trip: 'Igualmente! Mas o seu {bilhete}, {por favor}?', next: '{Próxima|próxima} {paragem}: ', end: 'Sintra! É a última {paragem}. {Cuidado|cuidado} com o degrau.',
};
// What the player can answer the tram man. Only one of them buys a ticket.
export const REPLIES = [['Um {gato} para Sintra, {obrigado}.', 'cat'], ['Um {bilhete} para Sintra, {por favor}.', 'ticket'], ['O {mar} hoje está calmo.', 'sea']];
// And what to say when Sr. Vítor comes round on the tram.
export const SHOW = [['Boa viagem!', 'trip'], ['Aqui está o {bilhete}.', 'shown'], ['Aqui está o {gato}.', 'cat']];

// Thoughts for a walk without company. Each is a text, or a function of what the player knows that may return nothing.
export const THOUGHTS = [
  s => s.step < 2 && 'No battery. No map. Great.', s => s.step < 1 && 'Someone here has to know the way to Lisbon.', s => s.step === 1 && '“Elétrico”… something electric?', s => s.step === 2 && 'A tram! But where does it stop?', s => s.step === 3 && '“Escola”… I have no idea what that is.', s => s.step === 4 && 'School. I think it is that way.', s => s.step === 6 && 'Was that a bell?',
  s => { const k = s.unknown(); return k && `“${k}”… what does that mean?`; }, s => { const k = s.unknown(); return k && `They said “${k}”. I should ask someone.`; }, s => { const k = s.learned(); return k && `“${WORDS[k][0]}”. ${WORDS[k][1][0].toUpperCase() + WORDS[k][1].slice(1)}. Got it.`; }, s => { const k = s.learned(); return k && `${WORDS[k][0]}, ${WORDS[k][0]}, ${WORDS[k][0]}…`; },
  () => 'I keep reaching for my phone.', () => 'I can say “pastel de nata”. That is my whole plan.', () => 'My phone would know what this is called.', () => 'That cat is judging me.', () => 'I could get used to this view.', () => 'So many steps.', () => 'It smells of salt and grilled fish.', () => 'Nobody at home will believe this place.', s => s.step >= 7 && 'One more walk before Sintra.',
];
// What is said at this time of day: 0 morning, 1 afternoon, 2 sunset, 3 night.
export const now = (line, day) => { const t = Array.isArray(line) ? line[+(day === 3)] : line, hi = ['Bom dia', '', '', 'Boa noite'][day]; return hi && typeof t === 'string' ? t.replace('{Boa tarde|boa tarde}', hi) : t; };
export const parse = text => { const o = []; let i = 0; for (const m of text.matchAll(/\{([^|}]+)(?:\|([^}]+))?\}/g)) { if (m.index > i) o.push([text.slice(i, m.index)]); o.push([m[1], m[2] || m[1]]); i = m.index + m[0].length; } if (i < text.length) o.push([text.slice(i)]); return o; };
