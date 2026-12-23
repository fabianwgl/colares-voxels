// Portuguese (European) the player can learn, and what people say. A word in braces is one the player can learn:
// {mar} or, when it is written differently from its entry, {azulejos|azulejo}.
// Everybody teaches one or two words, and always words that somebody else uses. Every line holds at least one of them.
// Lines are never translated, here or in any other text on the screen: goals, thoughts, place names, sheets. Only a learned word shows its meaning.
// `node tools/play.mjs people` checks that.
// The third entry is an optional note shown when the word is taught.
export const WORDS = {
  'elétrico': ['o elétrico', 'tram'], paragem: ['a paragem', 'stop'], escola: ['a escola', 'school'], bilhete: ['o bilhete', 'ticket'], 'por favor': ['por favor', 'please'], obrigado: ['obrigado', 'thank you', 'A man says “obrigado”, a woman says “obrigada”.'], onde: ['onde', 'where'], 'boa tarde': ['boa tarde', 'good afternoon', 'From lunch until it gets dark.'],
  mar: ['o mar', 'sea'], areia: ['a areia', 'sand'], sol: ['o sol', 'sun'], azulejo: ['o azulejo', 'tile', 'The painted, glazed kind you see on walls all over Portugal.'], degraus: ['os degraus', 'steps'], cuidado: ['cuidado', 'careful'], gato: ['o gato', 'cat'],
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

export const LINES = {
  lost: '{Boa tarde|boa tarde}! Está perdido?',
  lisbon: ['Para Lisboa? Só de {elétrico}, até Sintra.', 'Lisboa? Ui, é longe! Primeiro, o {elétrico} para Sintra.'],
  stop: ['A {paragem} é ao pé da {escola}.', 'O {elétrico} passa lá em cima, junto à {escola}.'],
  where: '{Boa tarde|boa tarde}! Para {onde} vai?',
  ticket: 'Aqui está, {obrigado}. O {elétrico} já vem!', coming: 'O {elétrico} já vem. {Cuidado|cuidado}!', here: 'O {elétrico} já chegou. Boa viagem!',
  cat: 'Um {gato}? Os {gatos|gato} não pagam {bilhete}!', sea: 'Pois está. Mas para {onde} vai?',
};
// What the player can answer the tram man. Only one of them buys a ticket.
export const REPLIES = [['Um {gato} para Sintra, {obrigado}.', 'cat'], ['Um {bilhete} para Sintra, {por favor}.', 'ticket'], ['O {mar} hoje está calmo.', 'sea']];

// Thoughts for a walk without company. Each is a text, or a function of what the player knows that may return nothing.
export const THOUGHTS = [
  s => s.step < 2 && 'No battery. No map. Great.', s => s.step < 1 && 'Someone here has to know the way to Lisbon.', s => s.step === 1 && '“Elétrico”… something electric?', s => s.step === 2 && 'A tram! But where does it stop?', s => s.step === 3 && '“Escola”… I have no idea what that is.', s => s.step === 4 && 'School. I think it is that way.', s => s.step === 6 && 'Was that a bell?',
  s => { const k = s.unknown(); return k && `“${k}”… what does that mean?`; }, s => { const k = s.unknown(); return k && `They said “${k}”. I should ask someone.`; }, s => { const k = s.learned(); return k && `“${WORDS[k][0]}”. ${WORDS[k][1][0].toUpperCase() + WORDS[k][1].slice(1)}. Got it.`; }, s => { const k = s.learned(); return k && `${WORDS[k][0]}, ${WORDS[k][0]}, ${WORDS[k][0]}…`; },
  () => 'I keep reaching for my phone.', () => 'I can say “pastel de nata”. That is my whole plan.', () => 'My phone would know what this is called.', () => 'That cat is judging me.', () => 'I could get used to this view.', () => 'So many steps.', () => 'It smells of salt and grilled fish.', () => 'Nobody at home will believe this place.', s => s.step >= 7 && 'One more walk before Sintra.',
];
// What is said at this time of day: 0 morning, 1 afternoon, 2 sunset, 3 night.
export const now = (line, day) => { const t = Array.isArray(line) ? line[+(day === 3)] : line, hi = ['Bom dia', '', '', 'Boa noite'][day]; return hi && typeof t === 'string' ? t.replace('{Boa tarde|boa tarde}', hi) : t; };
export const parse = text => { const o = []; let i = 0; for (const m of text.matchAll(/\{([^|}]+)(?:\|([^}]+))?\}/g)) { if (m.index > i) o.push([text.slice(i, m.index)]); o.push([m[1], m[2] || m[1]]); i = m.index + m[0].length; } if (i < text.length) o.push([text.slice(i)]); return o; };
