// registros.js — entrenos que Rocío pasó a mano porque la versión anterior no los
// guardó bien. Al abrir la app se meten una sola vez (queda apuntado en meta
// 'registrosAplicados'); si luego se borran, no vuelven. Sustituyen cualquier otro
// entreno de ese mismo día, que sería el guardado mal.

const serie = (sesionId, fecha, base) => ([ejercicioId, peso, reps, rirs], item) =>
  reps.map((r, indice) => ({
    id: `${sesionId}-${ejercicioId}-${indice}`, sesionId, ejercicioId, item, fecha, indice,
    peso, reps: r, rir: rirs[indice], ts: base + (item * 3 + indice + 1) * 150000,
  }));

// Primera Sesión A, 9 de septiembre de 2026. Pesos, reps y RIR reales; la hora no se apuntó.
const S1 = 'reg-2026-09-09-A';
const HECHO_9_SEP = [
  ['jalon-prono', 32.5, [12, 12, 12], [4, 3, 2]],
  ['remo-sentado', 36, [9, 12, 12], [0, 2, 2]],
  ['press-hombro-maquina', 16, [12, 12, 8], [1, 2, 2]],
  ['triceps-sobre-cabeza', 24.5, [12, 12, 12], [4, 3, 3]],
  ['elev-laterales', 4, [12, 12, 12], [4, 4, 4]],
];
const INICIO_9_SEP = Date.parse('2026-09-09T17:00:00Z'); // 19:00 en España, aproximada

export const REGISTROS_PENDIENTES = [
  {
    id: S1,
    hasta: '2026-09-30', // pasada esa fecha ya no se mete en ningún móvil
    sesion: {
      id: S1, fecha: '2026-09-09', plan: 'A', nombre: 'Torso, tirón y hombro', horaDesconocida: true,
      inicio: new Date(INICIO_9_SEP).toISOString(), fin: new Date(INICIO_9_SEP + 50 * 60000).toISOString(),
      ejercicios: HECHO_9_SEP.map(([id]) => ({ id, series: 3 })),
    },
    series: HECHO_9_SEP.flatMap(serie(S1, '2026-09-09', INICIO_9_SEP)),
  },
  ...COMIDAS_4_5_OCT(),
  ...COMIDAS_2_3_OCT(),
  CENA_9_SEP(),
  COMIDA_12_SEP(),
  COMIDA_18_SEP(),
  {
    // Medidas del 17 sep 2026, pasadas a mano: las dos del mismo día. El 87 es la cintura
    // (la parte más estrecha) y el 109 el abdomen máximo (la parte más ancha de la barriga).
    // La próxima medición, el 13 de octubre.
    id: 'medidas-2026-09-17',
    hasta: '2026-10-31',
    medidas: { fecha: '2026-09-17', cintura: 87, abdomen: 109 },
    config: { proximaMedida: '2026-10-13' },
  },
];

// Lo que Rocío pasó a ojo el 3 oct: cena fuera del 2 oct con 4 cócteles, y comida,
// merienda y cena del 3 oct. Las líneas «a ojo» son estimaciones; se corrigen tocándolas.
// Los cócteles llevan `sumar`: entran aunque la cena del 2 ya tenga algo apuntado.
function toma(fecha, toma, hora, L, extra = {}) {
  const id = extra.id || `reg-${toma}-${fecha}`;
  const base = Date.parse(`${fecha}T${hora}:00+02:00`);
  return {
    id, hasta: '2026-10-31', fecha, toma, nombreToma: toma, ...extra,
    comidas: L.map(([nombre, cantidad, medida, origen, refId, kcal, prot, grasa, hc, fibra, sal, nota = null], i) => ({
      id: `${id}-${i + 1}`, fecha, toma, nombre, cantidad, medida, origen, refId, nota,
      kcal, prot, grasa, hc, fibra, sal, ts: base + i * 1000,
    })),
  };
}

// Lo que Rocío pasó el 5 oct: comida en casa de sus suegros, merienda y cena del 4 oct, y
// el desayuno del 5 («lo mismo que ayer»). Las cantidades que no dio van a ojo, con nota.
function COMIDAS_4_5_OCT() {
  return [
    toma('2026-10-04', 'comida', '14:30', [
      ['Raviolis frescos variados, a ojo', 1, 'libre', 'libre', null, 455, 17.5, 14, 63, 3.5, 1.6, 'A ojo: un plato, unos 175 g de pasta fresca rellena (≈260 kcal/100 g).'],
      ['Salsa de cottage, parmesano, espinacas y AOVE', 1, 'libre', 'libre', null, 137, 12.5, 7.9, 4.8, 1.1, 0.9, 'Tu parte, a ojo: 60 g de cottage, 10 g de parmesano, 50 g de espinacas y 5 g de AOVE.'],
      ['Pan de barra', 20, 'g', 'alimento', 'b-pan-de-barra', 54, 2.2, 0.5, 10.4, 0.4, 0.3],
      ['Manzana asada', 90, 'g', 'alimento', 'b-manzana', 47, 0.3, 0.2, 12.4, 2.2, 0, 'Media manzana.'],
      ['Sirope de agave', 10, 'g', 'alimento', 'sirope-de-agave', 31, 0, 0, 7.6, 0, 0.01, 'A ojo, por encima de la manzana.'],
      ['Pastelito de Belém mini', 1, 'libre', 'libre', null, 95, 1.6, 5.2, 10.8, 0.2, 0.1, 'A ojo: uno pequeñito de unos 30 g.'],
    ]),
    toma('2026-10-04', 'merienda', '18:30', [
      ['Melocotón light en lata (Mercadona)', 240, 'g', 'alimento', 'melocoton-light-en-lata-mercadona', 65, 1, 0, 15.1, 1.2, 0.05, 'Una lata: 240 g escurridos.'],
    ]),
    toma('2026-10-04', 'cena', '21:00', [
      ['Contramuslo de pollo sin piel', 170, 'g', 'alimento', 'contramuslo-de-pollo-sin-piel', 206, 33.5, 7.1, 0, 0, 0.26, 'Dos contramuslos, unos 85 g de carne cada uno, adobados con pimentón (el pimentón no se cuenta).'],
      ['AOVE', 6, 'g', 'alimento', 'aove', 54, 0, 6, 0, 0, 0, 'Del adobo.'],
      ['Escalivada casera', 1, 'racion', 'receta', 'escalivada-casera', 110, 2.5, 4, 8.8, 3.5, 0],
      ['Anchoas en AOVE, escurridas', 15, 'g', 'alimento', 'anchoas-en-aove-escurridas', 30, 3.9, 1.5, 0, 0, 0.75],
      ['Tostas de arroz y maíz', 10, 'g', 'alimento', 'tostas-de-arroz-y-maiz', 39, 0.8, 0.3, 8, 0.2, 0.04, '2 unidades.'],
    ]),
    // Comida del 5 oct: conejo guisado con patata, ensalada y media salsa. Macros de la
    // tabla que trajo Rocío (≈745 kcal); fibra y sal estimadas.
    toma('2026-10-05', 'comida', '14:00', [
      ['Conejo (carne limpia, cruda)', 230, 'g', 'alimento', 'conejo-carne-limpia-cruda', 315, 46, 13, 0, 0, 0.2, 'Guisado. Unos 230 g de carne cruda.'],
      ['AOVE', 5, 'g', 'alimento', 'aove', 45, 0, 5, 0, 0, 0, 'Del guiso: tu parte de los 10 g.'],
      ['Ajo y vino del guiso', 1, 'libre', 'libre', null, 20, 0, 0, 2, 0, 0],
      ['Patata air fryer', 200, 'libre', 'libre', null, 155, 4, 0, 34, 3.5, 0, 'Unos 200 g en crudo. Si era de 150 g, quita 40 kcal y 8 g de hidratos.'],
      ['Ensalada', 1, 'libre', 'libre', null, 35, 1.5, 0, 7, 2, 0],
      ['Media salsa', 1, 'libre', 'libre', null, 175, 12, 12, 5, 0, 0.5],
    ]),
    // «Lo mismo que ayer»: se copia en el móvil el desayuno que ella apuntó el 4. Si allí no
    // hay ninguno, entra el desayuno habitual.
    toma('2026-10-05', 'desayuno', '06:00', [
      ['Desayuno habitual', 1, 'racion', 'receta', 'desayuno-habitual', 307, 32.6, 3.8, 32.8, 1.3, 1.9, 'No había desayuno apuntado el 4 de octubre: va el habitual. Cámbialo si no fue eso.'],
    ], { copiarDe: '2026-10-04' }),
  ];
}

function COMIDAS_2_3_OCT() {
  return [
    toma('2026-10-02', 'cena', '21:30', [
      ['Cena fuera, a ojo', 1, 'libre', 'libre', null, 800, 40, 40, 65, 5, 3, 'Restaurante, sin desglosar: estimación media.'],
    ]),
    toma('2026-10-02', 'cena', '21:31', [
      ['4 cócteles', 1, 'libre', 'libre', null, 800, 0, 0, 100, 0, 0, 'A ojo: unos 200 kcal cada uno (alcohol + azúcar del sirope o refresco).'],
    ], { id: 'reg-cocteles-2026-10-02', sumar: true, aviso: 'Tus 4 cócteles del 2 de octubre ya están apuntados' }),
    toma('2026-10-03', 'comida', '14:00', [
      // Una ración de su receta (la mitad): 70 g de fideos en seco, 150 g de pollo, 20 g de gochujang, 10 g de soja.
      ['Fideos de arroz con pollo y gochujang', 1, 'racion', 'receta', 'fideos-de-arroz-con-pollo-y-gochujang', 547, 40.2, 8.9, 75.5, 4.2, 3, 'Una ración de la receta, a ojo.'],
      ['Cacahuetes tostados', 15, 'g', 'alimento', 'cacahuetes-tostados', 88, 3.7, 7.5, 3.2, 1.3, 0, 'A ojo, un puñadito.'],
    ]),
    toma('2026-10-03', 'merienda', '18:30', [
      ['Melocotón light en lata (Mercadona)', 240, 'g', 'alimento', 'melocoton-light-en-lata-mercadona', 65, 1, 0, 15.1, 1.2, 0.05, 'Una lata: 240 g escurridos.'],
    ]),
    toma('2026-10-03', 'cena', '21:00', [
      ['Kebab casero, a ojo', 1, 'libre', 'libre', null, 550, 38, 18, 55, 4, 2, 'Pan de pita, carne, salsa de yogur y verdura: estimación.'],
    ]),
  ];
}

// Comida del viernes 18 sep: conejo al ajillo con patata y ensalada. Macros de cada línea
// tal como los dio Rocío (suman 608 kcal · 50,8 g prot · 27,6 g grasa · 38,3 g hc · 4,9 g fibra).
function COMIDA_18_SEP() {
  const fecha = '2026-09-18', id = 'reg-comida-2026-09-18';
  const base = Date.parse('2026-09-18T12:00:00Z'); // 14:00 en España, aproximada
  const L = [
    // nombre, cantidad, medida, origen, refId, kcal, prot, grasa, hc, fibra, sal, nota
    ['Conejo al ajillo, carne sin hueso', 140, 'g', 'alimento', 'conejo-al-ajillo-carne-sin-hueso', 394, 40, 23, 6, 0.3, 0, 'Ración con muslo y piezas: 140 g de carne.'],
    ['Patata en air fryer', 150, 'g', 'alimento', 'patata-cocida', 116, 3, 0.2, 25.5, 2.7, 0],
    ['AOVE', 2, 'g', 'alimento', 'aove', 18, 0, 2, 0, 0, 0, 'De la patata.'],
    ['Cottage 0% (Carrefour)', 50, 'g', 'alimento', 'cottage-0-carrefour', 34, 6.2, 0.1, 2.3, 0, 0.3],
    ['Lechuga', 40, 'g', 'alimento', 'lechuga', 6, 0.6, 0.1, 0.6, 0.5, 0],
    ['Tomate', 90, 'g', 'alimento', 'tomate', 16, 0.8, 0.2, 2.7, 1.1, 0],
    ['Cebolla', 15, 'g', 'alimento', 'cebolla', 6, 0.2, 0, 1.2, 0.3, 0],
    ['AOVE', 2, 'g', 'alimento', 'aove', 18, 0, 2, 0, 0, 0, 'De la ensalada.'],
  ];
  return {
    id, hasta: '2026-09-30', fecha, toma: 'comida', nombreToma: 'comida',
    comidas: L.map(([nombre, cantidad, medida, origen, refId, kcal, prot, grasa, hc, fibra, sal, nota = null], i) => ({
      id: `${id}-${i + 1}`, fecha, toma: 'comida', nombre, cantidad, medida, origen, refId, nota,
      kcal, prot, grasa, hc, fibra, sal, ts: base + i * 1000,
    })),
  };
}

// Comida del sábado 12 sep, día de gimnasio (se marca también el día, para el objetivo
// de 1815 kcal aunque aún no haya entreno). Macros de cada línea tal como los dio Rocío.
function COMIDA_12_SEP() {
  const fecha = '2026-09-12', id = 'reg-comida-2026-09-12';
  const base = Date.parse('2026-09-12T12:00:00Z'); // 14:00 en España, aproximada
  const L = [
    // nombre, cantidad, medida, origen, refId, kcal, prot, grasa, hc, fibra, sal, nota
    ['Carne picada de ternera (11 % grasa)', 200, 'g', 'alimento', 'carne-picada-de-ternera-11-grasa', 360, 39, 22, 0, 0, 0.3],
    ['Fideos de arroz, secos', 70, 'g', 'alimento', 'fideos-de-arroz-secos', 252, 2.8, 0.4, 57.4, 1.1, 0, 'Peso en seco.'],
    ['Tahini', 50, 'g', 'alimento', 'tahini', 335, 8.5, 31.2, 5, 4.5, 0.03, 'Su parte: 50 g de los 100 g usados. Bote: 670 kcal/100 g.'],
    ['Sirope de agave', 10, 'g', 'alimento', 'sirope-de-agave', 31, 0, 0, 7.6, 0, 0.01],
  ];
  return {
    id, hasta: '2026-09-30', fecha, toma: 'comida', nombreToma: 'comida', diaGym: true,
    comidas: L.map(([nombre, cantidad, medida, origen, refId, kcal, prot, grasa, hc, fibra, sal, nota = null], i) => ({
      id: `${id}-${i + 1}`, fecha, toma: 'comida', nombre, cantidad, medida, origen, refId, nota,
      kcal, prot, grasa, hc, fibra, sal, ts: base + i * 1000,
    })),
  };
}

// Cena del 9 sep, que quedó sin apuntar. Macros de cada línea tal como los dio Rocío el
// 11 sep (cuadran con su biblioteca); fibra y sal calculadas con la biblioteca.
function CENA_9_SEP() {
  const fecha = '2026-09-09', id = 'reg-cena-2026-09-09';
  const base = Date.parse('2026-09-09T19:00:00Z'); // 21:00 en España, aproximada
  const L = [
    // nombre, cantidad, medida, origen, refId, kcal, prot, grasa, hc, fibra, sal, nota
    ['Chuleta de pavo', 130, 'g', 'alimento', 'chuleta-de-pavo', 156, 28.6, 4.6, 0, 0, 0.2],
    ['AOVE', 3, 'g', 'alimento', 'aove', 27, 0, 3, 0, 0, 0, 'De cocinar.'],
    ['Salmorejo de brick', 150, 'ml', 'alimento', 'salmorejo-de-brick', 128, 1.5, 10.5, 5.1, 3, 1.35],
    ['Huevo M', 1, 'ud', 'alimento', 'huevo-m', 75, 6.5, 5, 0.4, 0, 0.15, 'Cocido.'],
    ['Jamón serrano en taquitos', 15, 'g', 'alimento', 'jamon-serrano-en-taquitos', 36, 4.5, 2, 0.1, 0, 0.68],
    ['Tostas de arroz y maíz', 10, 'g', 'alimento', 'tostas-de-arroz-y-maiz', 39, 0.8, 0.3, 8, 0.2, 0.04, '2 unidades.'],
    ['Escalivada casera', 1, 'racion', 'receta', 'escalivada-casera', 110, 2.5, 4, 8.8, 3.5, 0],
    ['Anchoas en AOVE, escurridas', 15, 'g', 'alimento', 'anchoas-en-aove-escurridas', 30, 3.9, 1.5, 0, 0, 0.75],
  ];
  return {
    id, hasta: '2026-09-30', fecha, toma: 'cena', nombreToma: 'cena',
    comidas: L.map(([nombre, cantidad, medida, origen, refId, kcal, prot, grasa, hc, fibra, sal, nota = null], i) => ({
      id: `${id}-${i + 1}`, fecha, toma: 'cena', nombre, cantidad, medida, origen, refId, nota,
      kcal, prot, grasa, hc, fibra, sal, ts: base + i * 1000,
    })),
  };
}

// Cambios en datos que ya están en su móvil (la semilla solo añade lo que falta, no
// cambia lo que hay). Se aplican una vez, igual que los registros.
export const CAMBIOS_PENDIENTES = [
  {
    // 11 dic: semana fija de tres días (Pierna → Torso → Mixto) en lugar de la rotación de
    // cuatro. Se sustituye la rutina entera; los ajustes a mano de cada ejercicio (descanso,
    // incremento, nota) se quedan: el rango, el RIR y el peso de partida van en cada línea.
    id: 'rutina-tres-dias-2026-12-11',
    rutina: true,
    limpiar: false,
  },
  {
    // 11 dic: el 2 dic se guardaron series dos veces (jalón y press de hombro; 22 en vez
    // de 17) por un doble toque en el ✓ mientras se guardaba. Se quitan las repetidas.
    id: 'series-duplicadas-2026-12-11',
    quitarDuplicadas: true,
  },
  {
    // 8 nov: press de hombro el primero en Torso 1; prensas separadas (Pierna 1 con
    // Basculante/Fija, Pierna 2 con la de palanca PL4005); hip thrust a 40 kg con el peso
    // muerto rumano como alternativa; pesos nuevos de Pierna 1 y 2. Torso 2 no se toca.
    // Se quitan los ajustes a mano de esos ejercicios (salvo la nota) para que mande la tabla.
    id: 'rutina-2026-11-08',
    sesionRutina: ['T1', 'P1', 'P2'],
    limpiarAjustes: ['press-hombro-maquina', 'hip-thrust', 'peso-muerto-rumano-mancuernas', 'prensa-45-p1',
      'curl-femoral-sentado', 'abductores', 'aductores', 'crunch-maquina', 'prensa-45-palanca',
      'extension-cuadriceps', 'curl-femoral-tumbado', 'gemelo-de-pie'],
  },
  {
    // 8 oct: en su móvil las dos piernas salían con hip thrust y sin prensa. Se vuelven a
    // poner Pierna 1 (hip thrust) y Pierna 2 (prensa de 45°) como manda la rutina.
    id: 'rutina-pierna1-2026-10-08',
    sesionRutina: 'P1',
  },
  {
    id: 'rutina-pierna2-2026-10-08',
    sesionRutina: 'P2',
  },
  {
    // 19 sep: Pierna 2 nueva (prensa de 45°, abductores en lugar del hip thrust, crunch a 60 kg).
    id: 'rutina-pierna2-2026-09-19',
    sesionRutina: 'P2',
  },
  {
    // 18 sep: valores nuevos del cacahuete desgrasado; sustituyen a los de fatsecret.
    id: 'cacahuete-valores-2026-09-18',
    alimento: 'Cacahuete desgrasado en polvo (Just Loading)',
    campos: { kcal: 421, prot: 50, grasa: 12.9, hc: 17.3, fibra: 7.5, sal: 0.01, exacto: true, nota: '' },
  },
  {
    // 18 sep: fuera los duplicados de carne picada de ternera al 10, 11 y 12 % (el 12 %,
    // si lo creó ella en el móvil). Compra babilla picada al corte: usa «Babilla de ternera».
    id: 'carne-picada-duplicados-2026-09-18',
    borrarAlimentos: 'carne picada.*\\b1[0-2]\\s*%',
  },
  {
    // 15 sep 2026: rutina Torso 1 → Pierna 1 → Torso 2 → Pierna 2 en lugar de A-B-C-D.
    // Sustituye la rutina guardada; los entrenos hechos no se tocan.
    id: 'rutina-torso-pierna-2026-09-15',
    rutina: true,
  },
  {
    id: 'sopa-pollo-macros-2026-09-10',
    receta: 'Sopa de pollo con col china y miso',
    macrosRacion: { kcal: 445, prot: 36, grasa: 13, hc: 41, fibra: 4, sal: 1.9 },
  },
  {
    // Rocío dio el 11 sep sus macros por ración; mandan sobre el cálculo por ingredientes.
    id: 'escalivada-macros-2026-09-11',
    receta: 'Escalivada casera',
    macrosRacion: { kcal: 110, prot: 2.5, grasa: 4, hc: 8.8, fibra: 3.5, sal: 0 },
  },
  {
    // La nota hablaba de «los 4 g de hidratos» y en el panel de una ración se ven 5 (los de
    // 125 g): se aclara que los 4 g son por cada 100 g.
    id: 'yogur-00-nota-2026-09-16',
    alimento: 'Yogur natural 0,0 edulcorado',
    campos: { nota: 'Un yogur son 125 g: 45 kcal y 5,4 g de proteína. Los hidratos son los azúcares de la leche: 4 g por cada 100 g.' },
  },
  {
    // Foto de la lata del 10 sep: los valores ya coincidían; se añade el tamaño de la lata.
    id: 'berberechos-lata-2026-09-10',
    alimento: 'Berberechos, escurridos',
    campos: { gramosUnidad: 90, nota: 'Lata Mercadona de 185 g: 90 g escurridos.' },
  },
];
