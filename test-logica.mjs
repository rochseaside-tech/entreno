import * as L from './js/logica.js';
import * as S from './js/seed.js';
import { CATALOGO } from './js/datos/catalogo-ejercicios.js';

let ok = 0, mal = 0;
const comprobar = (nombre, cond, extra = '') => {
  if (cond) { ok++; console.log('  OK  ', nombre); }
  else { mal++; console.log('  MAL ', nombre, extra); }
};

const delCatalogo = (id) => { const c = CATALOGO.find(e => e.id === id); return { ...c, repMin: c.rep[0], repMax: c.rep[1], pesoInicial: S.PESOS_INICIALES[id] ?? null }; };
const ej = delCatalogo('jalon-prono'); // 8-12, +2.5

const A = L.analizarEjercicio;

const serie = (sesionId, fecha, i, peso, reps, rir) => ({ sesionId, fecha, indice: i, peso, reps, rir, ejercicioId: ej.id });

console.log('\n--- Progresión doble (solo consejo: el peso propuesto es el de la última vez) ---');
let s = [0,1,2].map(i => serie('s1','2026-09-01',i,30,12,2));
comprobar('todas al tope con RIR 2 -> aconseja subir a 32,5 pero propone 30',
  A(ej, s).aviso?.tipo === 'subir' && A(ej, s).aviso.peso === 32.5 && A(ej, s).pesoSugerido === 30);

s = [0,1,2].map(i => serie('s1','2026-09-01',i,30,12,0));
comprobar('todas al tope pero RIR 0 -> NO sube', A(ej, s).aviso === null);

s = [serie('s1','2026-09-01',0,30,12,2), serie('s1','2026-09-01',1,30,11,2), serie('s1','2026-09-01',2,30,12,2)];
comprobar('una serie por debajo del tope -> NO sube', A(ej, s).aviso === null);

console.log('\n--- Tras un parón ---');
s = [0,1,2].map(i => serie('s1','2026-09-20',i,30,12,2));
comprobar('14 días sin hacerlo -> el peso de la última vez, sin bajar', L.analizarEjercicio(ej, s).pesoSugerido === 30);

console.log('\n--- Estancamiento (solo consejo) ---');
s = ['2026-08-20','2026-08-24','2026-08-28'].flatMap((f, k) =>
  [0,1,2].map(i => serie('s'+k, f, i, 40, 9, 1)));
let a = A(ej, s);
comprobar('3 sesiones clavadas -> aconseja 35 pero propone 40',
  a.aviso?.tipo === 'estancado' && a.aviso.peso === 35 && a.pesoSugerido === 40, JSON.stringify(a.aviso));
s = ['2026-08-20','2026-08-24','2026-08-28'].flatMap((f, k) =>
  [0,1,2].map(i => serie('s'+k, f, i, 40, 9 + k, 1)));
comprobar('reps mejorando -> NO es estancamiento', A(ej, s).aviso === null);

console.log('\n--- Siempre la última vez ---');
s = [...[0,1,2].map(i => serie('s1','2026-11-01',i,30,10,2)), ...[0,1,2].map(i => serie('s2','2026-11-20',i,35,9,2))];
comprobar('dos sesiones -> la más reciente (35)', A(ej, s).pesoSugerido === 35 && A(ej, s).ultima.sesionId === 's2');
const dup = [0,0,1,1,2,2].map((i, k) => ({ ...serie('s3','2026-12-02',i,45,10,2), item: 1, ts: 1000 + k }));
const g = L.agruparPorSesion(dup);
comprobar('series duplicadas del 2 dic -> cuentan una vez', g.length === 1 && g[0].series.length === 3 && g[0].series.map(x => x.indice).join() === '0,1,2');
const viejas = [{ sesionId: 'v', fecha: '2026-09-01', peso: 20, reps: 10, ejercicioId: ej.id }, { sesionId: 'v', fecha: '2026-09-01', peso: 20, reps: 10, ejercicioId: ej.id }];
comprobar('series viejas sin número -> no se tocan', L.agruparPorSesion(viejas)[0].series.length === 2);

console.log('\n--- Máquinas en libras (saltos desde el peso real) ---');
const pecho = delCatalogo('press-pecho-maquina');
const sp = (i, peso, reps, rir, ses = 's1', f = '2026-09-20') => ({ sesionId: ses, fecha: f, indice: i, peso, reps, rir, ejercicioId: pecho.id });
a = A(pecho, [0,1,2].map(i => sp(i, 22.7, 12, 2)));
comprobar(`22,7 al tope -> aconseja 25,2, no 25 (${a.aviso?.peso})`, a.aviso?.tipo === 'subir' && a.aviso.peso === 25.2);
a = A(pecho, ['2026-09-20','2026-09-24','2026-09-28'].flatMap((f, k) => [0,1,2].map(i => sp(i, 22.7, 10, 1, 's'+k, f))));
comprobar(`22,7 estancado -> aconseja un salto menos, 20,2 (${a.aviso?.peso})`, a.aviso?.tipo === 'estancado' && a.aviso.peso === 20.2);
comprobar('prensa 95,8 estancada (+5) -> 85,8', L.bajarCarga(95.8, 5) === 85.8);

console.log('\n--- Peso de partida ---');
a = A({ ...pecho, pesoInicial: 31.8 }, [0,1,2].map(i => sp(i, 33.1, 12, 2)), { arranque: true });
comprobar(`peso corregido a propósito: manda 31,8, no el historial (${a.pesoSugerido})`, a.pesoSugerido === 31.8 && a.aviso?.tipo === 'arranque');
a = A(delCatalogo('triceps-polea'), [],
  { arranque: true, referencia: { peso: 25, texto: 'Primera vez con Cuerda: te propongo los 25 kg de Barra en V.' } });
comprobar(`agarre nuevo: propone el peso del otro agarre (${a.pesoSugerido})`, a.pesoSugerido === 25 && a.aviso.texto.includes('Barra en V'));
comprobar('el tríceps en polea tiene los tres agarres',
  CATALOGO.find(c => c.id === 'triceps-polea').variantes.join() === 'Barra en V,Barra recta,Cuerda');
const multi = delCatalogo('peso-muerto-rumano-multipower');
a = A(multi, [], { arranque: true });
comprobar(`multipower nuevo: sin peso propuesto y lo dice (${a.pesoSugerido})`, a.pesoSugerido === null && a.aviso.texto.includes('Solo la barra'));
comprobar('0 kg en multipower = solo barra', L.formatoPeso(0, multi) === 'solo barra' && L.formatoPeso(0) === 'peso corporal');

console.log('\n--- Semana de tres días (11 dic 2026) ---');
const ids = (p) => S.RUTINA[p].ejercicios.map(x => x.id).join();
comprobar('orden Pierna → Torso → Mixto', S.ORDEN_SESIONES.join() === 'D1,D2,D3'
  && ['D1','D2','D3'].map(p => S.RUTINA[p].nombre).join() === 'Pierna,Torso,Mixto');
comprobar('Día 1 Pierna', ids('D1') === 'peso-muerto-rumano-multipower,hip-thrust,prensa-45-palanca,curl-femoral-sentado,abductores,crunch-maquina');
comprobar('Día 2 Torso, press de hombro el primero', ids('D2') === 'press-hombro-maquina,jalon-prono,press-banca-multipower,remo-sentado,deltoides-posterior,triceps-polea');
comprobar('Día 3 Mixto', ids('D3') === 'sentadilla-multipower-pies,press-pecho-maquina,remo-maquina,curl-femoral-tumbado,elev-laterales,curl-predicador');
const lin = (p, id) => S.RUTINA[p].ejercicios.find(x => x.id === id);
const tabla = [
  ['D1','peso-muerto-rumano-multipower','8-10','2',undefined], ['D1','hip-thrust','10-12','1-2',55], ['D1','prensa-45-palanca','10-12','2',85],
  ['D1','curl-femoral-sentado','10-12','0-1',68], ['D1','abductores','15-15','0-1',40.8], ['D1','crunch-maquina','12-15','1',120],
  ['D2','press-hombro-maquina','8-12','2',18.5], ['D2','jalon-prono','8-12','2',45], ['D2','press-banca-multipower','8-10','2',undefined],
  ['D2','remo-sentado','8-12','2',43], ['D2','deltoides-posterior','12-15','1',13.6], ['D2','triceps-polea','10-12','0-1',34],
  ['D3','sentadilla-multipower-pies','10-12','2',undefined], ['D3','press-pecho-maquina','10-12','2',31.8], ['D3','remo-maquina','10-12','2',34.3],
  ['D3','curl-femoral-tumbado','10-12','0-1',34.1], ['D3','elev-laterales','12-15','1',5], ['D3','curl-predicador','12-15','1',11.4],
];
const malas = tabla.filter(([p, id, rep, rir, kg]) => { const x = lin(p, id); return `${x.repMin}-${x.repMax}` !== rep || x.rir !== rir || x.pesoInicial !== kg || x.series !== 3; });
comprobar('series, reps, RIR y peso de la tabla', malas.length === 0, JSON.stringify(malas));
const forzados = Object.values(S.RUTINA).flatMap(d => d.ejercicios.filter(x => x.desde).map(x => `${x.id}:${x.pesoInicial}`));
comprobar('solo los tres corregidos arrancan con su peso', forzados.join() === 'press-hombro-maquina:18.5,press-pecho-maquina:31.8,curl-predicador:11.4', forzados.join());
const todos = Object.values(S.RUTINA).flatMap(d => d.ejercicios.map(x => x.id));
comprobar('ningún ejercicio repetido entre días', new Set(todos).size === todos.length);
comprobar('todos los ejercicios de la rutina están en el catálogo', todos.every(id => CATALOGO.some(c => c.id === id)), todos.filter(id => !CATALOGO.some(c => c.id === id)));
const fuera = ['extension-cuadriceps', 'aductores', 'gemelo-de-pie', 'curl-biceps-maquina', 'press-banca-barra', 'prensa-45-p1'];
comprobar('los que salen siguen en el catálogo y no en la rutina', fuera.every(id => CATALOGO.some(c => c.id === id) && !todos.includes(id)));
comprobar('calentamiento para cada día', ['D1','D2','D3'].every(p => S.CALENTAMIENTOS[p]?.pasos.length));

console.log('\n--- Sin descarga ni ajustes por tiempo ---');
comprobar('ya no existe la semana de descarga', L.faseActual === undefined && L.seriesObjetivo === undefined);
comprobar('el RIR es siempre el de la tabla', L.rirObjetivo({ rir: '0-1' }) === '0-1');

console.log('\n--- Objetivos de comida ---');
let o = L.objetivoDia({ huboGym: true });
comprobar('día con gym = 1815 kcal', o.kcal === 1815);
comprobar('hidratos = lo que queda tras proteína y grasa', o.hc === Math.round((1815 - 145*4 - 62*9)/4) && o.hc === 169, o.hc);
o = L.objetivoDia({ huboGym: false });
comprobar('día sin gym = 1680 kcal y proteína intacta', o.kcal === 1680 && o.prot === 145);
o = L.objetivoDia({ huboGym: false, ajustePorDia: -300 });
comprobar('el reparto nunca baja del suelo de 1600', o.kcal === 1600);

console.log('\n--- Avisos ---');
const cero = L.CERO();
let av = L.avisosDia({ totales: { ...cero, prot: 60 }, objetivo: L.objetivoDia({ huboGym: false }), hora: 18, diaCerrado: false });
comprobar('proteína < 60% a las 18:00 -> avisa', av.length === 1 && av[0].texto.includes('60%'));
av = L.avisosDia({ totales: { ...cero, prot: 100 }, objetivo: L.objetivoDia({ huboGym: false }), hora: 18, diaCerrado: false });
comprobar('proteína al 69% -> no avisa', av.length === 0);
av = L.avisosDia({ totales: { ...cero, kcal: 1500, prot: 145, grasa: 50 }, objetivo: L.objetivoDia({ huboGym: false }), hora: 23, diaCerrado: true });
comprobar('día cerrado: avisa de grasa baja y de suelo de kcal', av.length === 2, JSON.stringify(av.map(x=>x.texto)));

console.log('\n--- Peso y ritmo ---');
const pesos = Array.from({ length: 21 }, (_, i) => ({ fecha: L.sumarDias('2026-08-01', i), kg: 85 - i * (0.6/7) + (i % 2 ? 0.3 : -0.3) }));
const mm = L.mediaMovil(pesos);
comprobar('la media suaviza el ruido diario', Math.abs(mm.at(-1).media - mm.at(-1).kg) > 0.05);
const ritmo = L.ritmoSemanal(mm);
comprobar('detecta ~0,6 kg/semana de pérdida', Math.abs(ritmo + 0.6) < 0.12, ritmo);
comprobar('lo valora como dentro del objetivo', L.valoracionRitmo(ritmo).estado === 'ok', L.valoracionRitmo(ritmo).texto);

console.log('\n--- Reparto semanal ---');
let rep = L.repartoSugerido(180, 3);
comprobar('180 kcal de más en 3 días -> −60/día', rep.porDia === -60 && !rep.recortado, JSON.stringify(rep));
rep = L.repartoSugerido(900, 3);
comprobar('−300/día es imposible con suelo 1600: se recorta a −80 y lo dice', rep.porDia === -80 && rep.recortado && rep.ideal === -300, JSON.stringify(rep));
rep = L.repartoSugerido(1400, 2);
comprobar('desvío grande -> se recorta al suelo (−80/día)', rep.porDia === -80 && rep.recortado, JSON.stringify(rep));

console.log('\n--- Rotación Pierna → Torso → Mixto ---');
const rot = (h) => L.siguienteSesion(h.map(plan => ({ plan })), S.ORDEN_SESIONES, S.PLAN_ANTERIOR);
comprobar('sin historial -> Pierna', rot([]) === 'D1');
comprobar('después de la rotación de cuatro -> empieza por Pierna', rot(['T1', 'P1', 'T2', 'P2', 'T1']) === 'D1');
comprobar('tras Pierna -> Torso', rot(['T1', 'D1']) === 'D2');
comprobar('tras Mixto -> Pierna', rot(['D1', 'D2', 'D3']) === 'D1');
comprobar('una semana con solo dos días: sigue por el que falta', rot(['D1', 'D2']) === 'D3');
comprobar('los entrenos libres no cuentan', rot(['D1', 'L']) === 'D2');

console.log('\n--- Ciclo menstrual ---');
const { CICLOS_ROCIO, CICLOS_AIDA } = await import('./js/datos/ciclos.js');
let c = L.analizarCiclos(CICLOS_ROCIO, '2026-09-24');
comprobar(`Rocío: ciclo de 26 días y regla de 5 (${c.largoCiclo} / ${c.largoRegla})`, c.largoCiclo === 26 && c.largoRegla === 5);
comprobar(`va por el día 2 y está con la regla (${c.dia} · ${c.fase})`, c.dia === 2 && c.fase === 'menstrual' && c.enRegla);
comprobar(`la próxima, el 19 oct (${c.proxima}, en ${c.diasParaProxima} días)`, c.proxima === '2026-10-19' && c.diasParaProxima === 25);
comprobar(`el ciclo de 83 días no cuenta: ${c.fiables} ciclos fiables de ${c.ciclos}`, c.fiables === 11 && c.ciclos === 14);
c = L.analizarCiclos(CICLOS_AIDA, '2026-09-24');
comprobar(`Aida: ciclo de 26-27 días y regla de 7, contando el manchado (${c.largoCiclo} / ${c.largoRegla})`, [26, 27].includes(c.largoCiclo) && c.largoRegla === 7);
comprobar(`día 25 del ciclo, en fase lútea (${c.dia} · ${c.fase})`, c.dia === 25 && c.fase === 'lutea');
comprobar('el ciclo de 51 días tampoco cuenta', c.fiables === 9 && c.ciclos === 12);
comprobar('fases: día 1 regla, día 8 folicular, día 13 ovulación, día 20 lútea',
  L.faseCiclo(1, 27, 5) === 'menstrual' && L.faseCiclo(8, 27, 5) === 'folicular'
  && L.faseCiclo(13, 27, 5) === 'ovulacion' && L.faseCiclo(20, 27, 5) === 'lutea');
comprobar('los consejos de cada fase llevan etiqueta de certeza',
  Object.values(S.CONSEJOS_CICLO).flat().every((x) => ['demostrado', 'plausible', 'mito'].includes(x.n))
  && S.CONSEJOS_CICLO.lutea.some((x) => x.n === 'mito'));

console.log('\n--- Medidas del cuerpo ---');
const meds = [{ fecha: '2026-09-17', cintura: 87, abdomen: 109 }, { fecha: '2026-10-13', abdomen: 107.5 }];
const ev = L.evolucionMedidas(meds, S.MEDIDAS);
const abd = ev.find((x) => x.id === 'abdomen');
comprobar(`abdomen máximo: −1,5 cm en 26 días (${abd.cambio} / ${abd.dias})`, abd.cambio === -1.5 && abd.dias === 26);
comprobar('una medida con un solo dato no tiene cambio', ev.find((x) => x.id === 'cintura').cambio === null);
comprobar('las medidas que no has apuntado no salen', !ev.some((x) => x.id === 'pecho'));
comprobar('el abdomen máximo es la primera y trae su definición',
  S.MEDIDAS[0].id === 'abdomen' && S.MEDIDAS[0].definicion.includes('más ancha de la barriga'));
comprobar('el protocolo son 4 pasos cada 4 semanas',
  S.PROTOCOLO_MEDIDAS.cadaDias === 28 && S.PROTOCOLO_MEDIDAS.pasos.length === 4 && S.PROTOCOLO_MEDIDAS.pasos[0].includes('ayunas'));

let pm = L.proximaMedida([meds[0]], '2026-10-13', '2026-09-17');
comprobar(`respeta la fecha fijada (${pm.fecha}, en ${pm.dias} días)`, pm.fecha === '2026-10-13' && pm.dias === 26 && !pm.toca);
pm = L.proximaMedida(meds, '2026-10-13', '2026-10-13');
comprobar(`tras medirse, la siguiente es 4 semanas después (${pm.fecha})`, pm.fecha === '2026-11-10');
comprobar('si ya pasó la fecha, avisa de que toca', L.proximaMedida(meds, '2026-10-13', '2026-11-12').toca === true);

console.log('\n--- Semana ISO ---');
comprobar('lunes de un domingo', L.lunesDe('2026-09-13') === '2026-09-07');
comprobar('la semana tiene 7 días de lunes a domingo',
  L.diasDeSemana('2026-09-09').length === 7 && L.diasDeSemana('2026-09-09')[0] === '2026-09-07');

console.log(`\n${ok} pruebas correctas, ${mal} fallidas`);
process.exit(mal ? 1 : 0);
