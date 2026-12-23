// Portuguese (European) the player can learn, and what people say. A word in braces is one the player can learn:
// {mar} or, when it is written differently from its entry, {azulejos|azulejo}.
// Everybody teaches one or two words, and always words that somebody else uses. Every line holds at least one of them.
// The third entry is an optional note shown when the word is taught.
export const WORDS = {
  'elétrico': ['o elétrico', 'tram', 'Portugal only. In Brazil it is a “bonde”.'], paragem: ['a paragem', 'stop', 'In Brazil people say “ponto” or “parada”.'], escola: ['a escola', 'school'], bilhete: ['o bilhete', 'ticket'], 'por favor': ['por favor', 'please'], obrigado: ['obrigado', 'thank you', 'A man says “obrigado”, a woman says “obrigada”.'], onde: ['onde', 'where'], 'boa tarde': ['boa tarde', 'good afternoon', 'From lunch until it gets dark.'],
  mar: ['o mar', 'sea'], areia: ['a areia', 'sand'], sol: ['o sol', 'sun'], azulejo: ['o azulejo', 'tile', 'The painted, glazed kind you see on walls all over Portugal.'], degraus: ['os degraus', 'steps'], cuidado: ['cuidado', 'careful'], gato: ['o gato', 'cat'],
};

export const FOLK = [
  { name: 'Sr. Joaquim', id: 'man', x: 190, z: 401, yaw: -.7, teaches: ['areia', 'gato'], say: [['O {mar} hoje está calmo.', 'The sea is calm today.'], ['Vi um {azulejo} na borda da piscina.', 'I saw a tile on the edge of the pool.']] },
  { name: 'Dona Amélia', id: 'lady', road: 'terrace lane', y: 79, teaches: ['escola', 'elétrico'], say: [['{Cuidado|cuidado} com os {degraus}!', 'Mind the steps!'], ['O vento levou doze {azulejos|azulejo}.', 'The wind took twelve tiles.']] },
  { name: 'Inês', id: 'girl', x: 374, z: 165, yaw: .5, teaches: ['boa tarde', 'escola'], say: [['Do coreto vê-se o {mar}.', 'You can see the sea from the bandstand.'], ['Há um {azulejo} atrás da capela.', 'There is a tile behind the chapel.']] },
  { name: 'Duarte', id: 'surfer', x: 233, z: 484, yaw: -1.4, teaches: ['elétrico', 'mar'], say: [['Hoje o {mar} tem boas ondas!', 'The sea has good waves today!'], ['Mais a sul, na {areia}, brilha um {azulejo}.', 'Further south, on the sand, a tile shines.']] },
  { name: 'Sr. Manuel', id: 'man', x: 440, z: 120, y: 117, yaw: -2.2, teaches: ['sol', 'bilhete'], say: [['Estas vinhas crescem na {areia}.', 'These vineyards grow in sand.'], ['Do trilho vê-se o {mar} todo.', 'From the path you can see the whole sea.']] },
  { name: 'Dona Rosa', id: 'lady', x: 260, z: 374, yaw: .2, teaches: ['azulejo', 'por favor'], say: [['{Boa tarde|boa tarde}! Esta é a azenha.', 'Good afternoon! This is the water mill.'], ['Há um {azulejo} junto às mós.', 'There is a tile by the millstones.']] },
  { name: 'Leonor', id: 'girl', road: 'valley road', y: 77, teaches: ['bilhete', 'obrigado'], say: [['Corre comigo até ao {mar}!', 'Race me to the sea!'], ['Ao pé da {escola} há um {azulejo}.', 'There is a tile next to the school.']] },
  { name: 'Sr. Tomás', id: 'man', road: 'plateau street', y: 114, teaches: ['degraus', 'onde'], say: [['{Boa tarde|boa tarde}! Que {sol}!', 'Good afternoon! What sun!'], ['Na ponta, o pôr do {sol} é outro.', 'On the headland, the sunset is something else.']] },
  { name: 'Sr. Alberto', id: 'guarda', x: 478, z: 358, y: 86, yaw: Math.PI, teaches: ['paragem', 'cuidado'], say: [['{Cuidado|cuidado} com o {elétrico}!', 'Mind the tram!'], ['Esta {paragem} é a última.', 'This stop is the last one.']] },
];
export const GUARD = 8;

export const LINES = {
  lost: ['{Boa tarde|boa tarde}! Está perdido?', 'Good afternoon! Are you lost?'],
  lisbon: [['Para Lisboa? Só de {elétrico}, até Sintra.', 'To Lisbon? Only by tram, as far as Sintra.'], ['Lisboa? Ui, é longe! Primeiro, o {elétrico} para Sintra.', 'Lisbon? Oh, that is far! First, the tram to Sintra.']],
  stop: [['A {paragem} é ao pé da {escola}.', 'The stop is next to the school.'], ['O {elétrico} passa lá em cima, junto à {escola}.', 'The tram passes up there, by the school.']],
  where: ['{Boa tarde|boa tarde}! Para {onde} vai?', 'Good afternoon! Where are you going?'],
  ticket: ['Aqui está. O {elétrico} já vem!', 'Here you are. The tram is on its way!'], coming: ['O {elétrico} já vem. {Cuidado|cuidado}!', 'The tram is on its way. Careful!'],
  cat: ['Um {gato}? Os {gatos|gato} não pagam {bilhete}!', 'A cat? Cats do not pay for a ticket!'], sea: ['Pois está. Mas para {onde} vai?', 'It is indeed. But where are you going?'],
};
// What the player can answer the tram man. Only one of them buys a ticket.
export const REPLIES = [['Um {gato} para Sintra, {obrigado}.', 'cat'], ['Um {bilhete} para Sintra, {por favor}.', 'ticket'], ['O {mar} hoje está calmo.', 'sea']];

// Thoughts for a walk without company. Each is a text, or a function of what the player knows that may return nothing.
export const THOUGHTS = [
  s => s.step < 2 && 'No battery. No map. Great.', s => s.step < 1 && 'Someone here has to know the way to Lisbon.', s => s.step === 1 && '“Elétrico”… something electric?', s => s.step === 2 && 'A tram! But where does it stop?', s => s.step === 3 && '“Escola”. Sounds a bit like school…', s => s.step === 4 && 'School, up on the main road. That way.', s => s.step === 6 && 'Was that a tram bell?',
  s => { const k = s.unknown(); return k && `“${k}”… what does that mean?`; }, s => { const k = s.unknown(); return k && `They said “${k}”. I should ask someone.`; }, s => { const k = s.learned(); return k && `“${WORDS[k][0]}”. ${WORDS[k][1][0].toUpperCase() + WORDS[k][1].slice(1)}. Got it.`; }, s => { const k = s.learned(); return k && `${WORDS[k][0]}, ${WORDS[k][0]}, ${WORDS[k][0]}…`; },
  () => 'I keep reaching for my phone.', () => 'I can say “pastel de nata”. That is my whole plan.', () => 'My phone would know what this is called.', () => 'That cat is judging me.', () => 'I could get used to this view.', () => 'So many steps.', () => 'It smells of salt and grilled fish.', () => 'Nobody at home will believe this place.', s => s.step >= 7 && 'One more walk before Sintra.',
];
export const parse = text => { const o = []; let i = 0; for (const m of text.matchAll(/\{([^|}]+)(?:\|([^}]+))?\}/g)) { if (m.index > i) o.push([text.slice(i, m.index)]); o.push([m[1], m[2] || m[1]]); i = m.index + m[0].length; } if (i < text.length) o.push([text.slice(i)]); return o; };
