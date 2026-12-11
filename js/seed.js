// seed.js — datos de partida: rutina, ejercicios con guía de técnica, biblioteca de
// alimentos y recetas. Solo se cargan la primera vez; luego se editan desde Ajustes.

import { QUIEN } from './perfiles.js';

export const PERFIL = {
  altura: 170,
  pesoInicial: 85,
  ritmoMin: 0.5, // kg por semana
  ritmoMax: 0.7,
  pasosObjetivo: 10000,
  limiteSesionMin: 55,
};

export const OBJETIVOS = {
  kcalEntreno: 1815,
  kcalDescanso: 1680,
  proteina: 145, // no baja los días sin entrenar
  grasa: 62,
  sueloKcal: 1600,
  grasaMinima: 55,
  avisoProteinaTarde: 0.6, // fracción del objetivo a partir de las 17:00
  horaAvisoProteina: 17,
};

export const TOMAS = [
  { id: 'desayuno', nombre: 'Desayuno', hora: '6:00', kcal: 320, prot: 28 },
  { id: 'media-manana', nombre: 'Media mañana', hora: '9:30-10:00', kcal: 380, prot: 14 },
  { id: 'comida', nombre: 'Comida', hora: '13:00', kcal: 550, prot: 45 },
  { id: 'merienda', nombre: 'Merienda', hora: '18:30', kcal: 150, prot: 15 },
  { id: 'cena', nombre: 'Cena', hora: '21:00', kcal: 415, prot: 48 },
];

export const REGLAS = [
  'Pesar en crudo. La carne pierde un 25-30% al cocinarse.',
  'Contar el aceite siempre. Una cucharada son 90 kcal y en un refrito no queda nada en la sartén.',
];

// ---------------------------------------------------------------- ciclo menstrual
// Consejos por fase, cada uno con su etiqueta de honestidad:
//   demostrado = hay evidencia sólida y repetida.
//   plausible  = tiene sentido y algún estudio lo apunta, pero no está cerrado.
//   mito       = se repite mucho y la evidencia NO lo sostiene.
// Aviso general: periodizar el entreno por fases del ciclo NO está demostrado. Las
// revisiones recientes no encuentran diferencias fiables de fuerza entre fases, así que
// lo que manda es cómo te encuentras ese día, no el día del calendario.
export const CONSEJOS_CICLO = {
  menstrual: [
    { n: 'demostrado', t: 'Entrenar con la regla no es malo ni peligroso, y la fuerza no baja de forma fiable por estar en regla: no hay motivo para saltarse el día.' },
    { n: 'plausible', t: 'Si duele o vas muy cansada, quita una serie antes que bajar el peso: conservas el estímulo y acortas la sesión sin perder el entreno.' },
    { n: 'demostrado', t: 'Con sangrado abundante se puede ir el hierro, y eso sí tumba el rendimiento. Si arrastras cansancio raro, se mira con analítica (ferritina), no a ojo.' },
    { n: 'plausible', t: 'El calentamiento suave ayuda con las molestias: moverse alivia el dolor de regla en la mayoría de estudios.' },
  ],
  folicular: [
    { n: 'plausible', t: 'Buen momento para intentar subir peso o repeticiones: es cuando más gente se nota con energía.' },
    { n: 'demostrado', t: 'Lo que de verdad hace progresar es dormir, comer suficiente proteína y subir cargas poco a poco. El día del ciclo pinta mucho menos de lo que se dice.' },
  ],
  ovulacion: [
    { n: 'plausible', t: 'Por aquí hay algo más de laxitud en los ligamentos. En máquinas y con técnica controlada no es problema; el cuidado es para saltos y cambios bruscos de dirección.' },
    { n: 'mito', t: '«En ovulación rindes más»: la diferencia, si existe, es mínima y no se repite entre estudios. No hagas planes contando con ella.' },
  ],
  lutea: [
    { n: 'demostrado', t: 'Sube la temperatura del cuerpo: se lleva peor el calor. Bebe más y no te agobies si sudas antes.' },
    { n: 'demostrado', t: 'El gasto sube un poco y el hambre también. Comer algo más, sobre todo hidratos, no es fallar: es lo que pide el cuerpo.' },
    { n: 'plausible', t: 'Puedes notar el mismo peso más duro sin que tu fuerza real haya bajado. Fíate de las repeticiones y del RIR, no de la sensación.' },
    { n: 'mito', t: '«Hay que ir a RIR 3 en lútea»: no hay evidencia que lo sostenga. Ajusta por cómo estés ese día, no por el calendario.' },
  ],
};

export const SINTOMAS = ['Dolor', 'Hinchazón', 'Cansancio', 'Dolor de cabeza', 'Antojos', 'Pecho sensible', 'Ánimo bajo', 'Irritable'];

// ---------------------------------------------------------------- medidas del cuerpo
// Cada medida con su definición, que se enseña al ir a medir: el sitio exacto importa
// más que el número, porque lo que dice algo es una medición contra la anterior.
export const MEDIDAS = [
  { id: 'abdomen', nombre: 'Abdomen máximo',
    definicion: 'Perímetro en la parte más ancha de la barriga, de pie y relajada, sin meter ni sacar barriga, al final de una espiración normal y con la cinta paralela al suelo.' },
  { id: 'cintura', nombre: 'Cintura', definicion: 'La parte más estrecha del torso, entre las costillas y el ombligo.' },
  { id: 'cadera', nombre: 'Cadera', definicion: 'La parte más ancha del glúteo. Mírate de lado en el espejo para que la cinta quede recta por detrás.' },
  { id: 'pecho', nombre: 'Pecho', definicion: 'A la altura de los pezones, con los brazos relajados al costado.' },
  { id: 'muslo', nombre: 'Muslo', definicion: 'A media distancia entre la ingle y la rodilla, siempre la misma pierna.' },
  { id: 'brazo', nombre: 'Brazo', definicion: 'En la mitad del bíceps, con el brazo colgando relajado, siempre el mismo brazo.' },
];

// El protocolo se enseña entero cada vez que vas a medirte: si cambia la forma de medir,
// los números dejan de ser comparables con los de antes.
export const PROTOCOLO_MEDIDAS = {
  cadaDias: 28,
  pasos: [
    'Por la mañana, en ayunas, después del baño y antes de beber.',
    'De pie y relajada: ni metiendo ni sacando barriga.',
    'Al final de una espiración normal, con la cinta pegada sin apretar y paralela al suelo.',
    'Mide tres veces seguidas cada sitio y apunta el valor del medio.',
  ],
};

// Entradas rápidas: un toque y registrado.
export const RAPIDAS = [
  {
    id: 'catering', nombre: 'Comida catering oficina', toma: 'comida',
    kcal: 550, prot: 45, grasa: 20, hc: 48,
    nota: 'Estimación fija: no se puede pesar.',
  },
  {
    id: 'sushi', nombre: 'Buffet de sushi', toma: 'cena',
    kcal: 1400, prot: 70, grasa: 40, hc: 190, fuera: true,
    nota: 'Comida fuera semanal. El desvío lo repartes tú desde Progreso.',
  },
];

// Tus pesos de arranque (kg), de la tabla del 15 sep 2026. null = tantear: sin peso
// propuesto la primera vez. La técnica, el rango de repeticiones, el RIR, el descanso y
// el incremento de cada ejercicio están en datos/catalogo-ejercicios.js.
const PESOS_ROCIO = {
  // Torso 1
  'jalon-prono': 32.5, 'remo-sentado': 36, 'press-pecho-maquina': 22.7, 'press-hombro-maquina': 16,
  'triceps-polea': 20, 'curl-biceps-maquina': null,
  // Pierna 1
  'hip-thrust': 30, 'glute-kick-bioarc': null, 'curl-femoral-sentado': 59, 'abductores': 34.1,
  'aductores': null, 'crunch-maquina': 40,
  // Torso 2
  'jalon-neutro': 32, 'remo-maquina': null, 'deltoides-posterior': 9.1, 'elev-laterales': 4,
  'triceps-sobre-cabeza': 24.5, 'curl-predicador': 11.4,
  // Pierna 2
  'prensa-45': null, // 45° con discos desde el 19 sep: tantear, los pesos de la horizontal no valen
  'extension-cuadriceps': 40.8, 'curl-femoral-tumbado': 22.7, 'gemelo-de-pie': 22.7,
  'prensa': 95.8, // la horizontal, fuera de la rutina desde el 19 sep
  // Desde el 8 nov (los pesos de arranque de cada línea van en RUTINA_ROCIO)
  'prensa-45-p1': 70, 'prensa-45-palanca': 70, 'peso-muerto-rumano-mancuernas': 6,
  // Desde el 11 dic: los de multipower, sin peso (el primer día, solo la barra)
  'peso-muerto-rumano-multipower': null, 'press-banca-multipower': null, 'sentadilla-multipower-pies': null,
  // Fuera de la rutina
  'hiperextensiones': 0, 'extension-cadera': null,
};

// Los de Aida, sacados de su export de Lyfta (últimas sesiones, 18-22 sep 2026). Levanta
// bastante menos que Rocío: la app tiene que arrancar con SUS pesos, no con los de nadie.
const PESOS_AIDA = {
  // Torso 1
  'jalon-prono': 25, 'remo-sentado': 23, 'press-pecho-maquina': 11.4, 'press-hombro-maquina': 6.8,
  'triceps-polea': 16, 'curl-biceps-maquina': 12.2,
  // Pierna 1
  'hip-thrust': 35, 'glute-kick-bioarc': 21.8, 'curl-femoral-sentado': 40.8, 'abductores': 20.4,
  'aductores': 18.1, 'crunch-maquina': 25,
  // Torso 2
  'jalon-neutro': 23, 'remo-maquina': 20, 'deltoides-posterior': 4.5, 'elev-laterales': 3,
  'triceps-sobre-cabeza': 9, 'curl-predicador': 12.2,
  // Pierna 2
  'prensa-45': 30, 'extension-cuadriceps': 22.7, 'curl-femoral-tumbado': 13.7, 'gemelo-de-pie': 22.7,
  // Fuera de la rutina
  'hiperextensiones': 0, 'extension-cadera': null, 'prensa': null,
};

export const PESOS_INICIALES = QUIEN.id === 'aida' ? PESOS_AIDA : PESOS_ROCIO;

// La rutina de Aida (la de Rocío del 15-19 sep, que ella sigue), en rotación continua. Cada ejercicio usa su rango, RIR,
// descanso e incremento del catálogo; si en una sesión lleva otros, van en su línea y
// mandan solo en esa sesión. `desde` + `pesoInicial`: vuelve a arrancar con ese peso,
// sin mirar lo hecho antes de esa fecha (el crunch de Pierna 2, que iba sobrado a 35 kg).
const RUTINA_AIDA = {
  T1: {
    nombre: 'Torso 1',
    ejercicios: [
      { id: 'jalon-prono', series: 3 },
      { id: 'remo-sentado', series: 3 },
      { id: 'press-pecho-maquina', series: 3 },
      { id: 'press-hombro-maquina', series: 3 },
      { id: 'triceps-polea', series: 3 },
      { id: 'curl-biceps-maquina', series: 2 },
    ],
  },
  P1: {
    nombre: 'Pierna 1', nota: 'Dominante de cadera',
    ejercicios: [
      { id: 'hip-thrust', series: 4 },
      { id: 'glute-kick-bioarc', series: 3 },
      { id: 'curl-femoral-sentado', series: 3 },
      { id: 'abductores', series: 2 },
      { id: 'aductores', series: 2 },
      { id: 'crunch-maquina', series: 3 },
    ],
  },
  T2: {
    nombre: 'Torso 2',
    ejercicios: [
      { id: 'jalon-neutro', series: 3 },
      { id: 'remo-maquina', series: 3 },
      { id: 'deltoides-posterior', series: 3 },
      { id: 'elev-laterales', series: 3 },
      { id: 'triceps-sobre-cabeza', series: 3 },
      { id: 'curl-predicador', series: 2 },
    ],
  },
  P2: {
    nombre: 'Pierna 2', nota: 'Dominante de rodilla',
    // 19 sep: prensa de 45° con discos (tantear), fuera el hip thrust (solo en Pierna 1),
    // entran los abductores y el crunch arranca de nuevo en 60 kg.
    ejercicios: [
      { id: 'prensa-45', series: 4 },
      { id: 'extension-cuadriceps', series: 3 },
      { id: 'curl-femoral-tumbado', series: 3 },
      { id: 'abductores', series: 2 },
      { id: 'gemelo-de-pie', series: 3 },
      { id: 'crunch-maquina', series: 3, pesoInicial: 60, desde: '2026-09-19' },
    ],
  },
};

// La de Rocío desde el 11 dic 2026: una semana fija de tres días (Pierna → Torso → Mixto)
// que se repite siempre igual, para entrenar unos 2,5 días a la semana. Sustituye a la
// rotación de cuatro (Torso 1 → Pierna 1 → Torso 2 → Pierna 2), que se queda en el
// historial con sus nombres. Cada línea lleva su rango y su RIR.
// - El peso que propone la app es SIEMPRE el de la última vez que hiciste ese ejercicio
//   (en cualquier día), serie a serie. pesoInicial solo se usa si nunca lo has hecho.
// - `desde` + pesoInicial: el primer día de esta rutina manda ese peso, no el historial.
//   Solo en los tres corregidos a propósito: press de hombro 16 → 18,5, press de pecho
//   33,1 → 31,8 y curl predicador 13,6 → 11,4.
// - Los tres de multipower son nuevos: sin peso propuesto (el primer día, solo la barra).
// - El press de hombro va el primero del Torso a propósito.
const CAMBIO_DIC = '2026-12-11';
const l = (id, rep, rir, pesoInicial, extra = {}) => ({
  id, series: 3, repMin: rep[0], repMax: rep[1], rir, ...(pesoInicial != null ? { pesoInicial } : {}), ...extra,
});
const RUTINA_ROCIO = {
  D1: {
    nombre: 'Pierna', nota: 'Día 1',
    ejercicios: [
      l('peso-muerto-rumano-multipower', [8, 10], '2', null),
      l('hip-thrust', [10, 12], '1-2', 55),
      l('prensa-45-palanca', [10, 12], '2', 85),
      l('curl-femoral-sentado', [10, 12], '0-1', 68),
      l('abductores', [15, 15], '0-1', 40.8),
      l('crunch-maquina', [12, 15], '1', 120),
    ],
  },
  D2: {
    nombre: 'Torso', nota: 'Día 2',
    ejercicios: [
      l('press-hombro-maquina', [8, 12], '2', 18.5, { desde: CAMBIO_DIC }),
      l('jalon-prono', [8, 12], '2', 45),
      l('press-banca-multipower', [8, 10], '2', null),
      l('remo-sentado', [8, 12], '2', 43),
      l('deltoides-posterior', [12, 15], '1', 13.6),
      l('triceps-polea', [10, 12], '0-1', 34),
    ],
  },
  D3: {
    nombre: 'Mixto', nota: 'Día 3',
    ejercicios: [
      l('sentadilla-multipower-pies', [10, 12], '2', null),
      l('press-pecho-maquina', [10, 12], '2', 31.8, { desde: CAMBIO_DIC }),
      l('remo-maquina', [10, 12], '2', 34.3),
      l('curl-femoral-tumbado', [10, 12], '0-1', 34.1),
      l('elev-laterales', [12, 15], '1', 5),
      l('curl-predicador', [12, 15], '1', 11.4, { desde: CAMBIO_DIC }),
    ],
  },
};

export const RUTINA = QUIEN.id === 'aida' ? RUTINA_AIDA : RUTINA_ROCIO;

// Aida sigue con la rotación de cuatro; Rocío, desde el 11 dic, con la semana de tres días.
// Es una rotación: si una semana solo entrenas dos días, la siguiente sigue por el que falta.
export const ORDEN_SESIONES = QUIEN.id === 'aida' ? ['T1', 'P1', 'T2', 'P2'] : ['D1', 'D2', 'D3'];

// La rutina anterior (A → B → C → D, hasta el 14 sep 2026). Sus entrenos se quedan como
// estaban; para la rotación, cada una cuenta como la sesión nueva que la sustituye.
export const PLAN_ANTERIOR = { A: 'T1', B: 'P1', C: 'T2', D: 'P2' };
export const RUTINA_ANTERIOR = {
  A: { nombre: 'Torso, tirón y hombro', ejercicios: ['jalon-prono', 'remo-sentado', 'press-hombro-maquina', 'elev-laterales', 'triceps-sobre-cabeza'] },
  B: { nombre: 'Pierna, cadera', ejercicios: ['hip-thrust', 'hiperextensiones', 'curl-femoral-sentado', 'abductores', 'crunch-maquina'] },
  C: { nombre: 'Torso, empuje y brazo', ejercicios: ['jalon-neutro', 'press-pecho-maquina', 'deltoides-posterior', 'triceps-polea', 'curl-biceps-maquina'] },
  D: { nombre: 'Pierna, rodilla controlada', ejercicios: ['prensa', 'extension-cuadriceps', 'curl-femoral-tumbado', 'gemelo-de-pie', 'crunch-maquina'] },
};

// Calentamiento de cada sesión, unos 8 minutos. Propuesta del 10 sep 2026 (el plan no
// traía ninguno), ajustada el 15 sep a la rutina nueva: cuida la rodilla (bici con sillín
// alto) y el hombro izquierdo (rotación externa ligera antes de tirar o empujar), y acaba
// con el primer ejercicio casi sin peso. Después, las series de aproximación.
export const CALENTAMIENTOS = {
  T1: { min: 8, pasos: [
    '4 min de bici o elíptica suave: puedes hablar sin ahogarte.',
    'Rotaciones de hombro con un palo o una goma, brazos estirados: 10 hacia delante y 10 hacia atrás.',
    'Rotación externa en polea muy ligera, codo pegado al cuerpo: 12 con cada brazo, empezando por el izquierdo.',
    'Face pull con la polea muy ligera: 15.',
    QUIEN.id === 'aida' ? 'Jalón al pecho casi sin peso: 12, notando cómo bajan los omóplatos.'
      : 'Press de hombro en máquina casi sin peso: 12, bajando solo hasta que el codo quede un poco por debajo del hombro.',
  ] },
  P1: { min: 8, pasos: [
    '4 min de bici suave, con el sillín alto para que la rodilla no se doble de más.',
    'Puente de glúteo en el suelo: 15, apretando arriba un segundo.',
    'Pasos laterales con goma por encima de las rodillas: 12 hacia cada lado.',
    'Bisagra de cadera con un palo en la espalda: 10, echando la cadera atrás.',
    'Patada de glúteo de rodillas en el suelo, sin peso: 10 con cada pierna, con la rodilla doblada a 90°.',
  ] },
  T2: { min: 8, pasos: [
    '4 min de bici o elíptica suave.',
    'Rotaciones de hombro con un palo o una goma: 10 hacia delante y 10 hacia atrás.',
    'Rotación externa en polea muy ligera, codo pegado: 12 con cada brazo, empezando por el izquierdo.',
    'Face pull con la polea muy ligera: 15.',
    'Jalón agarre neutro casi sin peso: 12, notando cómo bajan los omóplatos.',
  ] },
  P2: { min: 8, pasos: [
    '4 min de bici suave, con el sillín alto.',
    'Extensión de cuádriceps casi sin peso: 15, desde 90°, para calentar la rodilla.',
    'Puente de glúteo en el suelo: 15.',
    'Sentarte y levantarte de un banco sin peso: 10, bajando solo hasta 90°.',
    'Gemelo de pie sin peso: 15, estirando bien abajo.',
  ] },
  // Semana de tres días de Rocío (11 dic 2026). El Torso empieza por el press de hombro,
  // como el Torso 1 de antes. En Pierna se queda el estiramiento de gemelo y planta del pie
  // (el gemelo de pie estaba en la rutina por la fascia plantar).
  D1: { min: 8, pasos: [
    '4 min de bici suave, con el sillín alto para que la rodilla no se doble de más.',
    'Gemelo y planta del pie contra la pared, pierna estirada: 30 s con cada una.',
    'Puente de glúteo en el suelo: 15, apretando arriba un segundo.',
    'Bisagra de cadera con un palo en la espalda: 10, echando la cadera atrás.',
    'Peso muerto rumano en multipower con la barra sola: 10, lento, notando el femoral.',
  ] },
  D2: { min: 8, pasos: [
    '4 min de bici o elíptica suave: puedes hablar sin ahogarte.',
    'Rotaciones de hombro con un palo o una goma, brazos estirados: 10 hacia delante y 10 hacia atrás.',
    'Rotación externa en polea muy ligera, codo pegado al cuerpo: 12 con cada brazo, empezando por el izquierdo.',
    'Face pull con la polea muy ligera: 15.',
    'Press de hombro en máquina casi sin peso: 12, bajando solo hasta que el codo quede un poco por debajo del hombro.',
  ] },
  D3: { min: 8, pasos: [
    '4 min de bici suave, con el sillín alto.',
    'Extensión de cuádriceps casi sin peso: 15, para calentar la rodilla.',
    'Puente de glúteo en el suelo: 15.',
    'Rotación externa en polea muy ligera, codo pegado: 12 con cada brazo, empezando por el izquierdo.',
    'Sentadilla en multipower con la barra sola: 10, bajando solo hasta donde la rodilla va cómoda.',
  ] },
  L: { min: 6, pasos: [
    '4 min de bici o elíptica suave.',
    'Movilidad de las articulaciones que vayas a usar: 10 repeticiones de cada una.',
  ] },
};

// ---------------------------------------------------------------- alimentos
// Valores por 100 g salvo medida 'ml' (por 100 ml) o 'ud' (los valores son por unidad).
// exacto: true = tomado de la etiqueta del producto. El resto son valores de tabla:
// si tienes el envase delante, gana la etiqueta.
// racion = cantidad habitual, para el botón rápido. gramosUnidad = peso de una unidad.
export const ALIMENTOS = [
  // --- Lácteos y proteína en polvo ---
  { nombre: 'Cottage 0% (Carrefour)', cat: 'Lácteos', kcal: 68, prot: 12.3, grasa: 0.1, hc: 4.5, fibra: 0, sal: 0.6, medida: 'g', racion: 120, exacto: true },
  { nombre: 'Queso batido 0%', cat: 'Lácteos', kcal: 47, prot: 8, grasa: 0.2, hc: 4, fibra: 0, sal: 0.1, medida: 'g', racion: 200 },
  { nombre: 'Kéfir natural', cat: 'Lácteos', kcal: 65, prot: 3.3, grasa: 3.5, hc: 4.3, fibra: 0, sal: 0.1, medida: 'g', racion: 250 },
  { nombre: 'Leche desnatada sin lactosa', cat: 'Lácteos', kcal: 34, prot: 3.1, grasa: 0.3, hc: 4.7, fibra: 0, sal: 0.13, medida: 'ml', racion: 200, exacto: true },
  { nombre: 'Yogur griego ligero', cat: 'Lácteos', kcal: 60, prot: 5, grasa: 2, hc: 5, fibra: 0, sal: 0.15, medida: 'g', racion: 100 },
  { nombre: 'Yogur natural 0,0 edulcorado', cat: 'Lácteos', kcal: 36, prot: 4.3, grasa: 0.2, hc: 4, fibra: 0, sal: 0.15, medida: 'g', racion: 125, exacto: true,
    gramosUnidad: 125, nota: 'Un yogur son 125 g: 45 kcal y 5,4 g de proteína. Los hidratos son los azúcares de la leche: 4 g por cada 100 g.' },
  { nombre: 'Whey Prime en polvo', cat: 'Lácteos', kcal: 387, prot: 81, grasa: 5.2, hc: 4.1, fibra: 0, sal: 0.3, medida: 'g', racion: 25, exacto: true, nota: '2 scoops = 25 g de producto, no 50.' },
  { nombre: 'Mozzarella rallada', cat: 'Lácteos', kcal: 260, prot: 22, grasa: 18, hc: 2, fibra: 0, sal: 1.4, medida: 'g', racion: 30 },
  { nombre: 'Huevo M', cat: 'Lácteos', kcal: 75, prot: 6.5, grasa: 5, hc: 0.4, fibra: 0, sal: 0.15, medida: 'ud', racion: 2, nota: 'Unidad de 55 g.' },

  // --- Pescado y marisco ---
  { nombre: 'Atún al natural, escurrido', cat: 'Pescado', kcal: 110, prot: 24, grasa: 1, hc: 0, fibra: 0, sal: 1, medida: 'g', racion: 55 },
  { nombre: 'Berberechos, escurridos', cat: 'Pescado', kcal: 53, prot: 8.4, grasa: 0, hc: 4.8, fibra: 0, sal: 1.4, medida: 'g', racion: 60, exacto: true,
    gramosUnidad: 90, nota: 'Lata Mercadona de 185 g: 90 g escurridos.' },
  { nombre: 'Anchoas en AOVE, escurridas', cat: 'Pescado', kcal: 200, prot: 26, grasa: 10, hc: 0, fibra: 0, sal: 5, medida: 'g', racion: 15 },
  { nombre: 'Boquerones en vinagre, escurridos', cat: 'Pescado', kcal: 156, prot: 24.7, grasa: 6, hc: 0.7, fibra: 0, sal: 2.8, medida: 'g', racion: 60 },
  { nombre: 'Merluza', cat: 'Pescado', kcal: 85, prot: 17, grasa: 1.5, hc: 0, fibra: 0, sal: 0.15, medida: 'g', racion: 200 },
  { nombre: 'Jurel', cat: 'Pescado', kcal: 120, prot: 20, grasa: 4.5, hc: 0, fibra: 0, sal: 0.2, medida: 'g', racion: 150 },
  { nombre: 'Salmón', cat: 'Pescado', kcal: 200, prot: 20, grasa: 13, hc: 0, fibra: 0, sal: 0.15, medida: 'g', racion: 130 },

  // --- Carne ---
  { nombre: 'Pechuga de pollo', cat: 'Carne', kcal: 110, prot: 23, grasa: 2, hc: 0, fibra: 0, sal: 0.15, medida: 'g', racion: 160 },
  { nombre: 'Contramuslo de pollo sin piel', cat: 'Carne', kcal: 121, prot: 19.7, grasa: 4.2, hc: 0, fibra: 0, sal: 0.15, medida: 'g', racion: 150, nota: 'De 740 g de bandeja con hueso salen unos 500 g de carne.' },
  { nombre: 'Albóndigas de pollo', cat: 'Carne', kcal: 170, prot: 15, grasa: 10, hc: 5, fibra: 0.5, sal: 1.2, medida: 'g', racion: 225 },
  { nombre: 'Muslitos de pollo (fiambre La Carloteña)', cat: 'Carne', kcal: 150, prot: 17.5, grasa: 8.5, hc: 1, fibra: 0, sal: 1.8, medida: 'g', racion: 40 },
  { nombre: 'Lomo de cerdo adobado', cat: 'Carne', kcal: 141, prot: 20.9, grasa: 5.5, hc: 0.6, fibra: 0, sal: 1.1, medida: 'g', racion: 120 },
  { nombre: 'Chuleta de pavo', cat: 'Carne', kcal: 120, prot: 22, grasa: 3.5, hc: 0, fibra: 0, sal: 0.15, medida: 'g', racion: 180 },
  { nombre: 'Babilla de ternera', cat: 'Carne', kcal: 118, prot: 21.5, grasa: 3.5, hc: 0, fibra: 0, sal: 0.15, medida: 'g', racion: 200,
    nota: 'La que compras picada al corte: úsala también para la carne picada.' },
  { nombre: 'Conejo (carne limpia, cruda)', cat: 'Carne', kcal: 133, prot: 20.3, grasa: 5.7, hc: 0, fibra: 0, sal: 0.1, medida: 'g', racion: 150 },
  // Sacado de su plato del 18 sep: 140 g de carne = 394 kcal · 40 g prot · 23 g grasa · 6 g hc.
  { nombre: 'Conejo al ajillo, carne sin hueso', cat: 'Carne', kcal: 281, prot: 28.6, grasa: 16.4, hc: 4.3, fibra: 0.2, sal: 0, medida: 'g', racion: 140,
    nota: 'Apunta los gramos de CARNE, no el plato con hueso. 200 g de plato con muslo y lomo son unos 140 g de carne; con costillar y cabeza, unos 100 g.' },
  { nombre: 'Lomo de cerdo', cat: 'Carne', kcal: 130, prot: 22, grasa: 4.5, hc: 0, fibra: 0, sal: 0.15, medida: 'g', racion: 180 },
  { nombre: 'Entrecot de ternera', cat: 'Carne', kcal: 250, prot: 20, grasa: 19, hc: 0, fibra: 0, sal: 0.15, medida: 'g', racion: 200 },
  { nombre: 'Jamón serrano en taquitos', cat: 'Carne', kcal: 240, prot: 30, grasa: 13, hc: 0.5, fibra: 0, sal: 4.5, medida: 'g', racion: 30 },

  // --- Cereales, tubérculos y legumbres ---
  { nombre: 'Pan de Pagès blanco', cat: 'Cereales', kcal: 272, prot: 9, grasa: 2.2, hc: 52, fibra: 2.5, sal: 1.2, medida: 'g', racion: 45 },
  { nombre: 'Pan 100% integral', cat: 'Cereales', kcal: 240, prot: 9, grasa: 3, hc: 40, fibra: 6.5, sal: 1.1, medida: 'g', racion: 45 },
  { nombre: 'Tostas de arroz y maíz', cat: 'Cereales', kcal: 385, prot: 8, grasa: 3, hc: 80, fibra: 2, sal: 0.4, medida: 'g', gramosUnidad: 5, racion: 15 },
  { nombre: 'Copos de avena', cat: 'Cereales', kcal: 380, prot: 13, grasa: 7, hc: 60, fibra: 10, sal: 0, medida: 'g', racion: 40 },
  { nombre: 'Arroz blanco, crudo', cat: 'Cereales', kcal: 355, prot: 7, grasa: 0.6, hc: 78, fibra: 1.4, sal: 0, medida: 'g', racion: 60 },
  { nombre: 'Arroz blanco, cocido', cat: 'Cereales', kcal: 127, prot: 2.3, grasa: 0.3, hc: 28, fibra: 0.5, sal: 0, medida: 'g', racion: 150 },
  { nombre: 'Pasta seca', cat: 'Cereales', kcal: 355, prot: 12, grasa: 1.5, hc: 71, fibra: 3, sal: 0, medida: 'g', racion: 60 },
  { nombre: 'Harina de trigo', cat: 'Cereales', kcal: 350, prot: 10, grasa: 1.2, hc: 73, fibra: 2.7, sal: 0, medida: 'g', racion: 30 },
  { nombre: 'Fideos de arroz, secos', cat: 'Cereales', kcal: 360, prot: 4, grasa: 0.5, hc: 82, fibra: 1.5, sal: 0, medida: 'g', racion: 70 },
  { nombre: 'Patata cocida', cat: 'Cereales', kcal: 77, prot: 2, grasa: 0.1, hc: 17, fibra: 1.8, sal: 0, medida: 'g', racion: 200 },
  { nombre: 'Boniato asado', cat: 'Cereales', kcal: 90, prot: 1.6, grasa: 0.1, hc: 20, fibra: 3, sal: 0, medida: 'g', racion: 200 },
  { nombre: 'Lentejas cocidas', cat: 'Cereales', kcal: 115, prot: 9, grasa: 0.5, hc: 17, fibra: 7, sal: 0.3, medida: 'g', racion: 150 },
  { nombre: 'Yuca cocida', cat: 'Cereales', kcal: 155, prot: 1, grasa: 0.3, hc: 38, fibra: 1.8, sal: 0, medida: 'g', racion: 150 },

  // --- Grasas y frutos secos ---
  { nombre: 'AOVE', cat: 'Grasas', kcal: 900, prot: 0, grasa: 100, hc: 0, fibra: 0, sal: 0, medida: 'g', gramosUnidad: 15, racion: 10, nota: '1 cucharada = 15 g = 135 kcal.' },
  { nombre: 'Tahini', cat: 'Grasas', kcal: 670, prot: 17, grasa: 62.4, hc: 10, fibra: 9, sal: 0.05, medida: 'g', racion: 50,
    nota: 'Kcal del bote (670/100 g). La grasa está estimada para que cuadre: si tienes la tabla del bote delante, gana la tabla.' },
  { nombre: 'Aceite de sésamo', cat: 'Grasas', kcal: 900, prot: 0, grasa: 100, hc: 0, fibra: 0, sal: 0, medida: 'g', racion: 5 },
  { nombre: 'Aguacate', cat: 'Grasas', kcal: 160, prot: 2, grasa: 15, hc: 2, fibra: 6.5, sal: 0, medida: 'g', racion: 80, nota: 'A ojo en vez de pesado son +65 kcal al día.' },
  { nombre: 'Nueces', cat: 'Grasas', kcal: 650, prot: 15, grasa: 65, hc: 7, fibra: 6, sal: 0, medida: 'g', racion: 20 },
  { nombre: 'Cacahuete desgrasado en polvo (Just Loading)', cat: 'Grasas', kcal: 421, prot: 50, grasa: 12.9, hc: 17.3, fibra: 7.5, sal: 0.01, medida: 'g', racion: 15, exacto: true },
  { nombre: 'Aceitunas negras', cat: 'Grasas', kcal: 150, prot: 1, grasa: 15, hc: 1, fibra: 3, sal: 3, medida: 'g', racion: 25 },
  { nombre: 'Semillas de chía', cat: 'Grasas', kcal: 486, prot: 17, grasa: 31, hc: 42, fibra: 34, sal: 0, medida: 'g', racion: 12 },

  // --- Verduras y fruta ---
  { nombre: 'Berenjena', cat: 'Verdura', kcal: 25, prot: 1, grasa: 0.2, hc: 3, fibra: 3, sal: 0, medida: 'g', racion: 250 },
  { nombre: 'Pimiento', cat: 'Verdura', kcal: 30, prot: 1, grasa: 0.3, hc: 4.5, fibra: 1.8, sal: 0, medida: 'g', racion: 150 },
  { nombre: 'Cebolla', cat: 'Verdura', kcal: 40, prot: 1.1, grasa: 0.1, hc: 8, fibra: 1.7, sal: 0, medida: 'g', racion: 100 },
  { nombre: 'Ajo crudo', cat: 'Verdura', kcal: 149, prot: 6.4, grasa: 0.5, hc: 30, fibra: 2.1, sal: 0, medida: 'g', racion: 10, gramosUnidad: 4, nota: 'Un diente son unos 4 g.' },
  { nombre: 'Tomate', cat: 'Verdura', kcal: 18, prot: 0.9, grasa: 0.2, hc: 3, fibra: 1.2, sal: 0, medida: 'g', racion: 150 },
  { nombre: 'Tomate triturado', cat: 'Verdura', kcal: 30, prot: 1.2, grasa: 0.2, hc: 5, fibra: 1.5, sal: 0.3, medida: 'g', racion: 200 },
  { nombre: 'Tomate cherry', cat: 'Verdura', kcal: 18, prot: 0.9, grasa: 0.2, hc: 3, fibra: 1.2, sal: 0, medida: 'g', racion: 100 },
  { nombre: 'Lechuga', cat: 'Verdura', kcal: 15, prot: 1.4, grasa: 0.2, hc: 1.5, fibra: 1.3, sal: 0, medida: 'g', racion: 80 },
  { nombre: 'Pepino', cat: 'Verdura', kcal: 12, prot: 0.7, grasa: 0.1, hc: 1.8, fibra: 0.7, sal: 0, medida: 'g', racion: 150 },
  { nombre: 'Pepinillos', cat: 'Verdura', kcal: 15, prot: 0.7, grasa: 0.2, hc: 2, fibra: 1.2, sal: 1.8, medida: 'g', racion: 40 },
  { nombre: 'Setas y champiñón', cat: 'Verdura', kcal: 22, prot: 3, grasa: 0.3, hc: 1, fibra: 1.5, sal: 0, medida: 'g', racion: 150 },
  { nombre: 'Brócoli', cat: 'Verdura', kcal: 34, prot: 2.8, grasa: 0.4, hc: 2, fibra: 2.6, sal: 0.03, medida: 'g', racion: 150 },
  { nombre: 'Col china', cat: 'Verdura', kcal: 12, prot: 1.2, grasa: 0.2, hc: 1.2, fibra: 1, sal: 0, medida: 'g', racion: 200 },
  { nombre: 'Guisantes', cat: 'Verdura', kcal: 81, prot: 5.4, grasa: 0.4, hc: 11, fibra: 5, sal: 0, medida: 'g', racion: 100 },
  { nombre: 'Espárragos trigueros', cat: 'Verdura', kcal: 20, prot: 2.2, grasa: 0.2, hc: 1.5, fibra: 2, sal: 0, medida: 'g', racion: 150 },
  { nombre: 'Zanahoria', cat: 'Verdura', kcal: 41, prot: 0.9, grasa: 0.2, hc: 8, fibra: 2.8, sal: 0.07, medida: 'g', racion: 100 },
  { nombre: 'Mango', cat: 'Fruta', kcal: 60, prot: 0.8, grasa: 0.4, hc: 15, fibra: 1.6, sal: 0, medida: 'g', racion: 150 },
  { nombre: 'Melón', cat: 'Fruta', kcal: 30, prot: 0.6, grasa: 0.2, hc: 7, fibra: 0.9, sal: 0, medida: 'g', racion: 200 },
  { nombre: 'Frutos rojos congelados', cat: 'Fruta', kcal: 45, prot: 1, grasa: 0.4, hc: 8, fibra: 3.5, sal: 0, medida: 'g', racion: 100 },
  { nombre: 'Pasas', cat: 'Fruta', kcal: 300, prot: 3, grasa: 0.5, hc: 70, fibra: 4, sal: 0, medida: 'g', racion: 16 },
  { nombre: 'Melocotón light en lata (Mercadona)', cat: 'Fruta', kcal: 27, prot: 0.4, grasa: 0, hc: 6.3, fibra: 0.5, sal: 0.02, medida: 'g', racion: 120, exacto: true,
    nota: 'En agua con edulcorantes. Lata de 400 g: 240 g escurridos. La grasa no se leía en la foto de la etiqueta; se pone 0 porque cuadra con las 27 kcal.' },

  // --- Salsas y despensa ---
  { nombre: 'Salmorejo de brick', cat: 'Salsas', kcal: 85, prot: 1, grasa: 7, hc: 3.4, fibra: 2, sal: 0.9, medida: 'g', racion: 250, exacto: true, nota: 'Un vaso de 250 ml son 212 kcal.' },
  { nombre: 'Gazpacho de brick', cat: 'Salsas', kcal: 60, prot: 0.7, grasa: 4, hc: 4, fibra: 1.2, sal: 0.7, medida: 'g', racion: 250 },
  { nombre: 'Salsa de soja', cat: 'Salsas', kcal: 50, prot: 6, grasa: 0, hc: 5, fibra: 0, sal: 16, medida: 'g', racion: 15 },
  { nombre: 'Mirin', cat: 'Salsas', kcal: 230, prot: 0.3, grasa: 0, hc: 55, fibra: 0, sal: 0.5, medida: 'g', racion: 15 },
  { nombre: 'Vinagre de arroz', cat: 'Salsas', kcal: 20, prot: 0, grasa: 0, hc: 5, fibra: 0, sal: 0, medida: 'g', racion: 15 },
  { nombre: 'Mostaza de Dijon', cat: 'Salsas', kcal: 150, prot: 8, grasa: 10, hc: 4, fibra: 3, sal: 6, medida: 'g', racion: 10 },
  { nombre: 'Sirope de arce', cat: 'Salsas', kcal: 260, prot: 0, grasa: 0, hc: 67, fibra: 0, sal: 0, medida: 'g', racion: 15 },
  { nombre: 'Sirope de agave', cat: 'Salsas', kcal: 310, prot: 0, grasa: 0, hc: 76, fibra: 0, sal: 0.05, medida: 'g', racion: 10 },
  { nombre: 'Ketchup cero', cat: 'Salsas', kcal: 25, prot: 1, grasa: 0.1, hc: 4, fibra: 1, sal: 2.5, medida: 'g', racion: 20 },
  { nombre: 'Ligeresa', cat: 'Salsas', kcal: 250, prot: 0.5, grasa: 25, hc: 5, fibra: 0, sal: 1.5, medida: 'g', racion: 20 },
  { nombre: 'Gochujang', cat: 'Salsas', kcal: 200, prot: 5, grasa: 1, hc: 42, fibra: 3, sal: 6, medida: 'g', racion: 20 },
  { nombre: 'Miso blanco', cat: 'Salsas', kcal: 195, prot: 12, grasa: 6, hc: 24, fibra: 5, sal: 12, medida: 'g', racion: 17 },
  { nombre: 'Wakame seco', cat: 'Salsas', kcal: 300, prot: 18, grasa: 3, hc: 45, fibra: 40, sal: 15, medida: 'g', racion: 3 },
  { nombre: 'Café solo', cat: 'Salsas', kcal: 2, prot: 0.1, grasa: 0, hc: 0, fibra: 0, sal: 0, medida: 'g', racion: 60 },
  { nombre: 'Pepitas de chocolate negro', cat: 'Salsas', kcal: 530, prot: 5, grasa: 33, hc: 48, fibra: 8, sal: 0, medida: 'g', racion: 5 },
];

// ---------------------------------------------------------------- despensa
// Lo que sueles tener en casa. `siempre` = básico que no debe faltar.
// La lista de la compra del batch cooking descuenta lo marcado como disponible.
export const DESPENSA = [
  'AOVE', 'Aceite de sésamo', 'Huevo M', 'Cottage 0% (Carrefour)', 'Leche desnatada sin lactosa',
  'Kéfir natural', 'Yogur griego ligero', 'Whey Prime en polvo', 'Atún al natural, escurrido',
  'Copos de avena', 'Semillas de chía', 'Nueces', 'Pasas', 'Tostas de arroz y maíz',
  'Arroz blanco, crudo', 'Pasta seca', 'Fideos de arroz, secos', 'Lentejas cocidas',
  'Patata cocida', 'Cebolla', 'Tomate', 'Tomate triturado', 'Lechuga', 'Zanahoria',
  'Salsa de soja', 'Mirin', 'Vinagre de arroz', 'Mostaza de Dijon', 'Sirope de arce',
  'Ketchup cero', 'Ligeresa', 'Gochujang', 'Miso blanco', 'Wakame seco',
  'Pepitas de chocolate negro', 'Aceitunas negras', 'Pepinillos', 'Frutos rojos congelados',
].map((nombre) => ({ nombre, siempre: true, disponible: true }));

// ---------------------------------------------------------------- recetario
// Los macros se calculan desde la biblioteca de arriba, así que recetas e
// ingredientes son siempre coherentes entre sí.
// cantidad: gramos, o número de unidades si el alimento tiene medida 'ud'.
export const RECETAS = [
  {
    nombre: 'Escalivada casera', raciones: 8, tiempo: 60, tags: ['batch', 'guarnición'],
    // Macros por ración que dio Rocío el 11 sep 2026: mandan sobre el cálculo por ingredientes.
    macrosRacion: { kcal: 110, prot: 2.5, grasa: 4, hc: 8.8, fibra: 3.5, sal: 0 },
    nota: 'Asada al horno. Se conserva 4 días en nevera.',
    ingredientes: [
      { nombre: 'Berenjena', cantidad: 1000 }, { nombre: 'Pimiento', cantidad: 800 },
      { nombre: 'Cebolla', cantidad: 300 }, { nombre: 'AOVE', cantidad: 30 },
    ],
  },
  {
    nombre: 'Cena de escalivada con tostas y anchoas', raciones: 1, tiempo: 5, tags: ['cena', 'rápida'],
    nota: 'La cena habitual. Falta añadirle la proteína.',
    ingredientes: [
      { nombre: 'Berenjena', cantidad: 125 }, { nombre: 'Pimiento', cantidad: 100 },
      { nombre: 'Cebolla', cantidad: 37 }, { nombre: 'AOVE', cantidad: 3.75 },
      { nombre: 'Tostas de arroz y maíz', cantidad: 15 }, { nombre: 'Anchoas en AOVE, escurridas', cantidad: 15 },
    ],
  },
  {
    nombre: 'Ensalada portuguesa casera', raciones: 2, tiempo: 20, tags: ['comida'],
    nota: 'Versión casera de la del Mercadona.',
    ingredientes: [
      { nombre: 'Patata cocida', cantidad: 300 }, { nombre: 'Huevo M', cantidad: 2 },
      { nombre: 'Atún al natural, escurrido', cantidad: 100 }, { nombre: 'Cebolla', cantidad: 60 },
      { nombre: 'Aceitunas negras', cantidad: 40 }, { nombre: 'AOVE', cantidad: 20 },
    ],
  },
  {
    nombre: 'Ensalada completa, base de patata, salsa de yogur', raciones: 2, tiempo: 25, tags: ['comida', 'plato único'],
    ingredientes: [
      { nombre: 'Patata cocida', cantidad: 400 }, { nombre: 'Lechuga', cantidad: 100 },
      { nombre: 'Huevo M', cantidad: 2 }, { nombre: 'Tomate', cantidad: 160 },
      { nombre: 'Cebolla', cantidad: 60 }, { nombre: 'Pepinillos', cantidad: 60 },
      { nombre: 'Pasas', cantidad: 16 }, { nombre: 'Atún al natural, escurrido', cantidad: 110 },
      { nombre: 'Pechuga de pollo', cantidad: 160 }, { nombre: 'Yogur griego ligero', cantidad: 100 },
      { nombre: 'Ligeresa', cantidad: 20 }, { nombre: 'Ketchup cero', cantidad: 20 },
      { nombre: 'Mostaza de Dijon', cantidad: 10 },
    ],
  },
  {
    nombre: 'Ensalada completa, base de patata, salsa de AOVE', raciones: 2, tiempo: 25, tags: ['comida', 'plato único'],
    nota: 'La misma con la otra salsa: +80 kcal por ración.',
    ingredientes: [
      { nombre: 'Patata cocida', cantidad: 400 }, { nombre: 'Lechuga', cantidad: 100 },
      { nombre: 'Huevo M', cantidad: 2 }, { nombre: 'Tomate', cantidad: 160 },
      { nombre: 'Cebolla', cantidad: 60 }, { nombre: 'Pepinillos', cantidad: 60 },
      { nombre: 'Pasas', cantidad: 16 }, { nombre: 'Atún al natural, escurrido', cantidad: 110 },
      { nombre: 'Pechuga de pollo', cantidad: 160 }, { nombre: 'Mostaza de Dijon', cantidad: 20 },
      { nombre: 'Sirope de arce', cantidad: 15 }, { nombre: 'AOVE', cantidad: 24 },
    ],
  },
  {
    nombre: 'Ensalada completa, base de lentejas, salsa de yogur', raciones: 2, tiempo: 25, tags: ['comida', 'plato único'],
    nota: 'La mejor de las tres en proteína.',
    ingredientes: [
      { nombre: 'Lentejas cocidas', cantidad: 300 }, { nombre: 'Lechuga', cantidad: 100 },
      { nombre: 'Huevo M', cantidad: 2 }, { nombre: 'Tomate', cantidad: 160 },
      { nombre: 'Cebolla', cantidad: 60 }, { nombre: 'Pepinillos', cantidad: 60 },
      { nombre: 'Pasas', cantidad: 16 }, { nombre: 'Atún al natural, escurrido', cantidad: 110 },
      { nombre: 'Pechuga de pollo', cantidad: 160 }, { nombre: 'Yogur griego ligero', cantidad: 100 },
      { nombre: 'Ligeresa', cantidad: 20 }, { nombre: 'Ketchup cero', cantidad: 20 },
      { nombre: 'Mostaza de Dijon', cantidad: 10 },
    ],
  },
  {
    nombre: 'Ensalada completa, base de pasta, salsa de yogur', raciones: 2, tiempo: 25, tags: ['comida', 'plato único'],
    ingredientes: [
      { nombre: 'Pasta seca', cantidad: 120 }, { nombre: 'Lechuga', cantidad: 100 },
      { nombre: 'Huevo M', cantidad: 2 }, { nombre: 'Tomate', cantidad: 160 },
      { nombre: 'Cebolla', cantidad: 60 }, { nombre: 'Pepinillos', cantidad: 60 },
      { nombre: 'Pasas', cantidad: 16 }, { nombre: 'Atún al natural, escurrido', cantidad: 110 },
      { nombre: 'Pechuga de pollo', cantidad: 160 }, { nombre: 'Yogur griego ligero', cantidad: 100 },
      { nombre: 'Ligeresa', cantidad: 20 }, { nombre: 'Ketchup cero', cantidad: 20 },
      { nombre: 'Mostaza de Dijon', cantidad: 10 },
    ],
  },
  {
    nombre: 'Patata en air fryer con especias', raciones: 2, tiempo: 25, tags: ['guarnición'],
    nota: 'Una cucharada de aceite para toda la bandeja.',
    ingredientes: [{ nombre: 'Patata cocida', cantidad: 400 }, { nombre: 'AOVE', cantidad: 15 }],
  },
  {
    nombre: 'Boniato en air fryer', raciones: 2, tiempo: 25, tags: ['guarnición'],
    ingredientes: [{ nombre: 'Boniato asado', cantidad: 400 }, { nombre: 'AOVE', cantidad: 15 }],
  },
  {
    nombre: 'Huevos revueltos con setas', raciones: 2, tiempo: 12, tags: ['cena', 'rápida'],
    ingredientes: [
      { nombre: 'Huevo M', cantidad: 6 }, { nombre: 'Setas y champiñón', cantidad: 200 },
      { nombre: 'AOVE', cantidad: 10 },
    ],
  },
  {
    nombre: 'Huevos revueltos con cherry, aceitunas y jamón', raciones: 2, tiempo: 12, tags: ['cena', 'rápida'],
    ingredientes: [
      { nombre: 'Huevo M', cantidad: 6 }, { nombre: 'Tomate cherry', cantidad: 160 },
      { nombre: 'Aceitunas negras', cantidad: 50 }, { nombre: 'Jamón serrano en taquitos', cantidad: 60 },
      { nombre: 'AOVE', cantidad: 10 },
    ],
  },
  {
    nombre: 'Albóndigas de pollo a la cazuela con huevos', raciones: 2, tiempo: 40, tags: ['comida'],
    nota: 'Bandeja de 16 albóndigas y 4 huevos.',
    ingredientes: [
      { nombre: 'Albóndigas de pollo', cantidad: 450 }, { nombre: 'Tomate triturado', cantidad: 780 },
      { nombre: 'Huevo M', cantidad: 4 }, { nombre: 'Pimiento', cantidad: 120 },
      { nombre: 'Cebolla', cantidad: 100 }, { nombre: 'AOVE', cantidad: 15 },
    ],
  },
  {
    nombre: 'Merluza en salsa verde con guisantes', raciones: 2, tiempo: 30, tags: ['cena'],
    ingredientes: [
      { nombre: 'Merluza', cantidad: 400 }, { nombre: 'Guisantes', cantidad: 160 },
      { nombre: 'Cebolla', cantidad: 100 }, { nombre: 'AOVE', cantidad: 20 },
    ],
  },
  {
    nombre: 'Pollo marinado con arroz, estilo asiático', raciones: 2, tiempo: 35, tags: ['comida', 'batch'],
    ingredientes: [
      { nombre: 'Pechuga de pollo', cantidad: 360 }, { nombre: 'Arroz blanco, crudo', cantidad: 120 },
      { nombre: 'AOVE', cantidad: 15 }, { nombre: 'Salsa de soja', cantidad: 20 },
    ],
  },
  {
    nombre: 'Fideos de arroz con pollo y gochujang', raciones: 2, tiempo: 30, tags: ['comida'],
    ingredientes: [
      { nombre: 'Fideos de arroz, secos', cantidad: 140 }, { nombre: 'Pechuga de pollo', cantidad: 300 },
      { nombre: 'Pimiento', cantidad: 150 }, { nombre: 'Cebolla', cantidad: 100 },
      { nombre: 'Gochujang', cantidad: 40 }, { nombre: 'Salsa de soja', cantidad: 20 },
      { nombre: 'Aceite de sésamo', cantidad: 10 },
    ],
  },
  {
    nombre: 'Espárragos trigueros a la plancha', raciones: 2, tiempo: 12, tags: ['guarnición', 'rápida'],
    ingredientes: [{ nombre: 'Espárragos trigueros', cantidad: 300 }, { nombre: 'AOVE', cantidad: 10 }],
  },
  {
    nombre: 'Lomo de cerdo marinado a la plancha', raciones: 2, tiempo: 20, tags: ['comida', 'cena'],
    nota: 'Marinado con pimentón.',
    ingredientes: [{ nombre: 'Lomo de cerdo', cantidad: 360 }, { nombre: 'AOVE', cantidad: 10 }],
  },
  {
    nombre: 'Chuleta de pavo a la plancha', raciones: 2, tiempo: 15, tags: ['comida', 'cena', 'rápida'],
    ingredientes: [{ nombre: 'Chuleta de pavo', cantidad: 360 }, { nombre: 'AOVE', cantidad: 10 }],
  },
  {
    nombre: 'Entrecot de ternera a la plancha', raciones: 2, tiempo: 15, tags: ['cena'],
    nota: '1-2 veces por semana.',
    ingredientes: [{ nombre: 'Entrecot de ternera', cantidad: 400 }, { nombre: 'AOVE', cantidad: 10 }],
  },
  {
    nombre: 'Jurel al horno con refrito de ajo', raciones: 2, tiempo: 30, tags: ['cena'],
    nota: 'El refrito son 2 cucharadas de AOVE y se consume entero.',
    ingredientes: [{ nombre: 'Jurel', cantidad: 300 }, { nombre: 'AOVE', cantidad: 22 }],
  },
  {
    nombre: 'Sopa de pollo con col china y miso', raciones: 5, tiempo: 45, tags: ['batch', 'cena'],
    // Macros por ración que dio Rocío el 10 sep 2026: mandan sobre el cálculo por ingredientes.
    macrosRacion: { kcal: 445, prot: 36, grasa: 13, hc: 41, fibra: 4, sal: 1.9 },
    nota: 'Contramuslos con hueso: de 740 g de bandeja salen unos 500 g de carne.',
    ingredientes: [
      { nombre: 'Contramuslo de pollo sin piel', cantidad: 500 }, { nombre: 'AOVE', cantidad: 34 },
      { nombre: 'Cebolla', cantidad: 200 }, { nombre: 'Zanahoria', cantidad: 120 },
      { nombre: 'Salsa de soja', cantidad: 30 }, { nombre: 'Mirin', cantidad: 18 },
      { nombre: 'Setas y champiñón', cantidad: 130 }, { nombre: 'Col china', cantidad: 450 },
      { nombre: 'Pasta seca', cantidad: 160 }, { nombre: 'Miso blanco', cantidad: 34 },
      { nombre: 'Wakame seco', cantidad: 3 }, { nombre: 'Aceite de sésamo', cantidad: 7 },
    ],
  },
  {
    nombre: 'Pepino marinado', raciones: 4, tiempo: 10, tags: ['batch', 'guarnición'],
    nota: 'El marinado se queda en el tarro; solo cuenta lo que arrastra.',
    ingredientes: [
      { nombre: 'Pepino', cantidad: 400 }, { nombre: 'Salsa de soja', cantidad: 20 },
      { nombre: 'Vinagre de arroz', cantidad: 20 }, { nombre: 'Aceite de sésamo', cantidad: 5 },
      { nombre: 'AOVE', cantidad: 5 },
    ],
  },
  {
    nombre: 'Bol de kéfir de media mañana', raciones: 1, tiempo: 5, tags: ['media-manana', 'rápida'],
    ingredientes: [
      { nombre: 'Kéfir natural', cantidad: 250 }, { nombre: 'Semillas de chía', cantidad: 12 },
      { nombre: 'Frutos rojos congelados', cantidad: 100 }, { nombre: 'Copos de avena', cantidad: 20 },
      { nombre: 'Pepitas de chocolate negro', cantidad: 5 },
    ],
  },
  {
    nombre: 'Desayuno habitual', raciones: 1, tiempo: 5, tags: ['desayuno', 'rápida'],
    nota: 'A las 6:00. El tomate, la pimienta y el orégano no se cuentan.',
    ingredientes: [
      { nombre: 'Pan de Pagès blanco', cantidad: 50 }, { nombre: 'Cottage 0% (Carrefour)', cantidad: 120 },
      { nombre: 'Atún al natural, escurrido', cantidad: 55 }, { nombre: 'AOVE', cantidad: 2 },
      { nombre: 'Tomate', cantidad: 40 }, { nombre: 'Café solo', cantidad: 60 },
      { nombre: 'Leche desnatada sin lactosa', cantidad: 30 },
    ],
  },
  {
    nombre: 'Desayuno habitual con 1/4 de aguacate', raciones: 1, tiempo: 5, tags: ['desayuno', 'rápida'],
    nota: 'Misma base más 40 g de aguacate, que es un cuarto de uno mediano. La opción para los días que la grasa vaya corta.',
    ingredientes: [
      { nombre: 'Pan de Pagès blanco', cantidad: 50 }, { nombre: 'Cottage 0% (Carrefour)', cantidad: 120 },
      { nombre: 'Atún al natural, escurrido', cantidad: 55 }, { nombre: 'AOVE', cantidad: 2 },
      { nombre: 'Tomate', cantidad: 40 }, { nombre: 'Aguacate', cantidad: 40 },
      { nombre: 'Café solo', cantidad: 60 }, { nombre: 'Leche desnatada sin lactosa', cantidad: 30 },
    ],
  },
  {
    nombre: 'Batido de proteína', raciones: 1, tiempo: 2, tags: ['merienda', 'rápida'],
    nota: '2 scoops son 25 g de producto, no 50.',
    ingredientes: [
      { nombre: 'Whey Prime en polvo', cantidad: 25 }, { nombre: 'Leche desnatada sin lactosa', cantidad: 200 },
    ],
  },
  {
    // Cazuela entera, macros que dio Rocío el 18 sep (incluyen los higadillos).
    nombre: 'Conejo al ajillo (cazuela entera)', raciones: 1, tiempo: 50, tags: ['batch', 'comida'],
    macrosRacion: { kcal: 1448, prot: 146.5, grasa: 80, hc: 34, fibra: 1.6, sal: 0.7 },
    nota: '1 conejo de 1,2 kg. Se reparte por piezas, no por peso: para tu plato no uses esta receta, apunta «Conejo al ajillo, carne sin hueso» con los gramos de carne.',
    ingredientes: [
      { nombre: 'Conejo (carne limpia, cruda)', cantidad: 660 }, { nombre: 'AOVE', cantidad: 40 },
      { nombre: 'Harina de trigo', cantidad: 30 }, { nombre: 'Ajo crudo', cantidad: 40 },
    ],
  },
];

// ---------------------------------------------------------------- referencias
// Dónde se escapan las calorías. Texto fijo, para consultar en Cocina.
export const ESCAPES = [
  { cosa: '1 cucharada de AOVE (15 g)', coste: '135 kcal' },
  { cosa: 'Refrito de ajo, 2 cucharadas', coste: '200 kcal, y no queda nada en la sartén' },
  { cosa: 'Salsa de AOVE en la ensalada, frente a la de yogur', coste: '+80 kcal por ración' },
  { cosa: 'Un vaso de salmorejo de 250 ml', coste: '212 kcal' },
  { cosa: '100 g de boniato frente a 100 g de patata', coste: '+13 kcal' },
  { cosa: 'Aguacate a ojo en vez de pesado', coste: '+65 kcal al día' },
];

// Recetas y alimentos que se retiran al actualizar la semilla, porque los has
// sustituido por otros. Lo ya registrado en el diario no se toca: cada entrada
// guarda sus propios macros.
export const RETIRADOS = {
  recetas: ['tostada-de-desayuno'],
  // 18 sep: la carne picada al 11 % era un duplicado; compra babilla picada al corte.
  alimentos: ['carne-picada-de-ternera-11-grasa'],
};
