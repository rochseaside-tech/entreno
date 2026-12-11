// entreno.js — elegir sesión, entrenar serie a serie con el descanso automático,
// y terminar con el resumen. Las reglas de progresión están en logica.js.

import { html, useState, useEffect } from '../vendor/preact-htm.js';
import { E, useEstado, avisar, toast, recargar, guardarConfig, seriesDe, siguientePlan, sesionesTerminadas, unaRM,
  tituloSesion, tituloCorto, ajustesDe, conAjustes, previasPara, ultimaVariante } from '../estado.js';
import * as L from '../logica.js';
import * as db from '../db.js';
import { ORDEN_SESIONES, CALENTAMIENTOS, PLAN_ANTERIOR } from '../seed.js';
import { Icono, FotoEj, Hoja, Interruptor, ir, n0, n1, n2, aNum } from '../comunes.js';
import * as D from '../descanso.js';
import { ListaEjercicios } from './ejercicios.js';
import { ejerciciosDeSesion, textoSerie, etiquetaSerie, textoCinta, textoEntrenos, copiar } from '../informe.js';

// ---------------------------------------------------------------- utilidades

export function minutosEstimados(plan) {
  const seg = plan.ejercicios.reduce((t, x) => {
    const ej = conAjustes(E.ejercicioPorId.get(x.id), x);
    return t + x.series * (40 + (ej?.descanso ?? 90));
  }, 0);
  return Math.max(5, Math.round(seg / 60 / 5) * 5);
}

// '0-1' -> 1, '3-4' -> 4, '2' -> 2. Se usa el valor alto: la progresión pide RIR 1 o más.
const rirPorDefecto = (r) => { const m = String(r ?? '2').match(/\d+/g); return m ? Number(m[m.length - 1]) : 2; };

// Las series de aproximación (calent) no cuentan para el volumen ni para el total de series.
const trabajo = (lista) => lista.filter((s) => !s.calent);
const volumenDe = (series) => trabajo(series).reduce((t, s) => t + (s.peso || 0) * (s.reps || 0), 0);

// Cuántas series están completas. En ejercicios por lados, una serie cuenta cuando
// están hechas la izquierda y la derecha.
export function seriesCompletas(lista, lados) {
  if (!lados) return lista.length;
  const porIndice = new Map();
  for (const s of lista) porIndice.set(s.indice, (porIndice.get(s.indice) || new Set()).add(s.lado));
  return [...porIndice.values()].filter((l) => l.has('izq') && l.has('der')).length;
}

// ---------------------------------------------------------------- lados
// Cualquier serie o aproximación se puede hacer con las dos a la vez o por lados (11 dic
// 2026, pedido por Rocío): 'ambos' = las dos a la vez · 'id' = izquierda y derecha ·
// 'izq' / 'der' = solo ese lado. Va en la sesión: item.ladosTodo (todo el ejercicio) e
// item.lados['t0'] / ['a1'] (una fila). Sin elegir nada, como lo hiciste la última vez
// (por lados o no) y, si nunca lo has hecho, como diga el catálogo.
export const MODOS_LADO = [
  { id: 'ambos', corto: 'A la vez', lados: [null] },
  { id: 'id', corto: 'Izq. y der.', lados: ['izq', 'der'] },
  { id: 'izq', corto: 'Solo izq.', lados: ['izq'] },
  { id: 'der', corto: 'Solo der.', lados: ['der'] },
];
const LADOS_MODO = Object.fromEntries(MODOS_LADO.map((m) => [m.id, m.lados]));

export function modoPorDefecto(ej, sesionId) {
  const otras = E.series.filter((s) => s.ejercicioId === ej?.id && s.sesionId !== sesionId && !s.calent && !s.aprox);
  if (!otras.length) return ej?.lados ? 'id' : 'ambos';
  const ultimaSesion = otras.reduce((m, s) => ((s.ts || 0) > (m.ts || 0) ? s : m)).sesionId;
  const lados = new Set(otras.filter((s) => s.sesionId === ultimaSesion).map((s) => s.lado ?? null));
  return lados.has(null) ? (lados.size > 1 && ej?.lados ? 'id' : 'ambos') : 'id';
}
export const modoFila = (item, tipo, f, modoBase) => item?.lados?.[`${tipo}${f}`] ?? modoBase;
export const ladosFila = (item, tipo, f, modoBase) => LADOS_MODO[modoFila(item, tipo, f, modoBase)] || [null];

// Series de trabajo completas: una fila cuenta cuando tiene hechos todos sus lados.
export function seriesCompletasDe(lista, item, modoBase) {
  const trab = lista.filter((s) => !s.calent);
  const indices = [...new Set(trab.map((s) => s.indice ?? 0))];
  return indices.filter((f) => ladosFila(item, 't', f, modoBase)
    .every((l) => trab.some((s) => (s.indice ?? 0) === f && (s.lado ?? null) === l))).length;
}

async function guardarSesion(s) {
  await db.guardar('sesiones', s);
  const i = E.sesiones.findIndex((x) => x.id === s.id);
  if (i >= 0) E.sesiones[i] = s; else E.sesiones.push(s);
  E.sesionActiva = E.sesiones.find((x) => !x.fin) || null;
  avisar();
}

export async function iniciarSesion(plan) {
  const hoy = L.hoyISO();
  if (!E.config.primeraSesion) await guardarConfig({ primeraSesion: hoy });
  const def = plan === 'L' ? { nombre: 'Entreno libre', ejercicios: [] } : E.rutina[plan];
  await guardarSesion({
    id: db.nuevoId('s'), fecha: hoy, plan, nombre: def.nombre,
    inicio: new Date().toISOString(), fin: null,
    // El primer ejercicio trae dos series de aproximación propuestas (50 % y 75 % del peso).
    // Lo que un ejercicio lleve distinto en esta sesión (rango, descanso…) viaja con él,
    // y los de agarre intercambiable arrancan con el que usaste la última vez. Con máquinas
    // distintas (las prensas) no se elige sola: la eliges tú al empezar el ejercicio.
    // Con alternativa (el hip thrust), las dos opciones viajan con él para elegir al empezar.
    ejercicios: def.ejercicios.map((x, i) => {
      const base = E.ejercicioPorId.get(x.id);
      const v = base?.variantes && !base.maquinasDistintas ? ultimaVariante(x.id) : null;
      const opciones = x.alternativa && E.ejercicioPorId.get(x.alternativa.id)
        ? [{ id: x.id, series: x.series, ...ajustesDe(x) }, { id: x.alternativa.id, series: x.alternativa.series, ...ajustesDe(x.alternativa) }]
        : null;
      return { id: x.id, series: x.series, ...ajustesDe(x), ...(v ? { variante: v } : {}), ...(opciones ? { opciones } : {}), calent: i === 0 ? 2 : 0 };
    }),
  });
  if (E.config.pantallaEncendida !== false) D.pantallaEncendida(true);
}

// ---------------------------------------------------------------- pantalla

export function Entreno() {
  useEstado();
  return E.sesionActiva ? html`<${EntrenoActivo} sesion=${E.sesionActiva} />` : html`<${ElegirSesion} />`;
}

function ElegirSesion() {
  const toca = siguientePlan();
  const ultimas = sesionesTerminadas().slice(-10).reverse();
  const empezar = (plan) => iniciarSesion(plan);
  const [ver, ponerVer] = useState(null);
  const [pasado, ponerPasado] = useState(false);
  return html`
    <header class="cabecera"><h1 class="titulo">Entreno</h1></header>
    <div class="pila">
      ${ORDEN_SESIONES.map((plan) => {
        const s = E.rutina[plan];
        const ejs = s.ejercicios.map((x) => E.ejercicioPorId.get(x.id)).filter(Boolean);
        return html`<button class="portada" style="display:block;width:100%;text-align:left" onClick=${() => empezar(plan)}>
          <div class="fondo">${ejs[0] && html`<${FotoEj} ej=${ejs[0]} clase="lleno" quieta />`}</div>
          <div class="encima">
            <div class="hueco" style="height:84px"></div>
            <div class="fila-f" style="justify-content:space-between;min-height:20px">
              <span class="marca">${s.nota || ''}</span>
              ${plan === toca && html`<span class="pastilla">Te toca</span>`}
            </div>
            <h3 class="titulo" style="font-size:26px">${s.nombre}</h3>
            <div class="t2 peq">${ejs.length} ejercicios · unos ${minutosEstimados(s)} min</div>
            <div class="tira">${ejs.slice(0, 5).map((ej) => html`<${FotoEj} ej=${ej} clase="mini" quieta />`)}</div>
          </div>
        </button>`;
      })}
      <button class="boton suave" onClick=${() => empezar('L')}><${Icono} n="mas" t=${20} g=${2.2} />Entreno libre</button>
      <button class="boton suave" onClick=${() => ponerPasado(true)}><${Icono} n="reloj" t=${20} g=${2.2} />Apuntar un entreno pasado</button>
    </div>

    ${ultimas.length > 0 && html`
      <div class="seccion"><h2 class="titulo">Últimos entrenos</h2></div>
      <div class="lista">${ultimas.map((s) => html`<${FilaHistorial} s=${s} alPulsar=${() => ponerVer(s)} />`)}</div>`}

    ${ver && html`<${HojaSesion} s=${ver} alCerrar=${() => ponerVer(null)} />`}
    ${pasado && html`<${HojaEntrenoPasado} alCerrar=${() => ponerPasado(false)} />`}`;
}

function FilaHistorial({ s, alPulsar }) {
  const series = E.series.filter((x) => x.sesionId === s.id);
  const min = Math.round((new Date(s.fin) - new Date(s.inicio)) / 60000);
  return html`<button class="item" onClick=${alPulsar}>
    <div class="crece">
      <div class="nombre">${tituloSesion(s)}</div>
      <div class="meta">${L.fechaLarga(s.fecha)} · ${min} min · ${trabajo(series).length} series · ${n0(volumenDe(series))} kg${s.cinta ? ' · cinta' : ''}</div>
    </div>
    <${Icono} n="chevron" t=${18} g=${2.2} clase="chevron" />
  </button>`;
}

// Un entreno pasado con todas sus series, tal cual se hicieron.
function HojaSesion({ s, alCerrar }) {
  const grupos = ejerciciosDeSesion(s).filter((g) => g.series.length);
  const [borrando, ponerBorrando] = useState(false);
  const borrar = async () => {
    for (const r of E.series.filter((x) => x.sesionId === s.id)) await db.borrar('series', r.id);
    await db.borrar('sesiones', s.id);
    await recargar(); avisar(); toast('Entreno borrado'); alCerrar();
  };
  const pasar = async () => {
    const ok = await copiar(textoEntrenos([s], `${tituloSesion(s)} del ${L.fechaLarga(s.fecha)}`));
    toast(ok ? 'Copiado: pégalo en Claude' : 'No se ha podido copiar');
  };
  return html`<${Hoja} titulo=${`${tituloCorto(s)} · ${L.fechaLarga(s.fecha)}`} alCerrar=${alCerrar}>
    <div class="pila">
      ${s.aprox && html`<p class="t2 peq">Apuntado después con pesos estándar: no son los que levantaste. No cuenta para récords ni para la progresión.</p>`}
      ${s.calentamiento?.fin && html`<p class="t2 peq">Calentamiento: ${Math.max(1, Math.round((new Date(s.calentamiento.fin) - new Date(s.calentamiento.inicio)) / 60000))} min</p>`}
      ${grupos.length === 0 && html`<p class="t2">Este entreno no tiene series marcadas.</p>`}
      ${grupos.map((g) => html`<div class="tarjeta">
        <div class="fila-f" style="margin-bottom:8px">
          <${FotoEj} ej=${g.ej} clase="mini" quieta />
          <b class="crece">${g.nombre}${g.variante ? ` · ${g.variante}` : ''}</b>
        </div>
        ${g.series.map((r, i) => html`<div class="fila-f peq" style="justify-content:space-between;padding:5px 2px;border-top:1px solid var(--superficie3)">
          <span class="t2">${etiquetaSerie(r)}</span><span class="num" style="font-size:15px">${textoSerie(r, g.ej)}</span>
        </div>`)}
      </div>`)}
      ${s.cinta && html`<div class="tarjeta"><b>Caminata en cinta</b><div class="t2 peq" style="margin-top:4px">${textoCinta(s.cinta)}</div></div>`}
      <button class="boton" onClick=${() => { alCerrar(); ir('editar-entreno/' + s.id); }}><${Icono} n="nota" t=${20} g=${2.2} />Editar entreno</button>
      <button class="boton suave" onClick=${pasar}><${Icono} n="compartir" t=${20} g=${2.2} />Copiar para Claude</button>
      ${borrando
        ? html`<button class="boton peligro" onClick=${borrar}>Sí, borrar este entreno y sus series</button>`
        : html`<button class="boton peligro" style="background:none" onClick=${() => ponerBorrando(true)}>Borrar este entreno</button>`}
    </div>
  <//>`;
}

// ---------------------------------------------------------------- apuntar un entreno pasado

// Para un día que entrenaste y no quedó registrado. Se rellena con valores estándar
// (tu peso de partida, reps mínimas del rango, RIR 3) y se puede cambiar antes de guardar.
function HojaEntrenoPasado({ alCerrar }) {
  const hoy = L.hoyISO();
  const [fecha, ponerFecha] = useState(L.sumarDias(hoy, -1));
  const [plan, ponerPlan] = useState(siguientePlan());
  const [valores, ponerValores] = useState({});
  const def = E.rutina[plan];
  const items = def.ejercicios.map((x, i) => ({ x, i, ej: conAjustes(E.ejercicioPorId.get(x.id), x) })).filter((o) => o.ej);
  const yaHay = E.sesiones.some((s) => s.fecha === fecha && s.fin);

  const val = (ej, c) => valores[ej.id]?.[c] ?? (c === 'peso' ? (ej.pesoInicial != null ? String(ej.pesoInicial).replace('.', ',') : '') : String(ej.repMin));
  const poner = (ej, c, v) => ponerValores({ ...valores, [ej.id]: { ...valores[ej.id], [c]: v } });

  const guardar = async () => {
    if (!fecha || fecha > hoy) { toast('Elige un día que ya haya pasado'); return; }
    const inicio = L.desdeISO(fecha); inicio.setHours(19, 0, 0, 0);
    const sesion = {
      id: db.nuevoId('s'), fecha, plan, nombre: def.nombre, aprox: true,
      inicio: inicio.toISOString(), fin: new Date(inicio.getTime() + 50 * 60000).toISOString(),
      ejercicios: def.ejercicios.map((x) => ({ id: x.id, series: x.series, ...ajustesDe(x) })),
    };
    const filas = [];
    for (const { x, i, ej } of items) {
      const peso = aNum(val(ej, 'peso'));
      const reps = aNum(val(ej, 'reps')) || ej.repMin;
      for (let f = 0; f < x.series; f++) {
        filas.push({ id: db.nuevoId('r') + i + f, sesionId: sesion.id, ejercicioId: ej.id, item: i, fecha, indice: f,
          peso: peso ?? null, reps, rir: 3, aprox: true, ts: inicio.getTime() + (filas.length + 1) * 120000 });
      }
    }
    await db.guardar('sesiones', sesion);
    await db.guardarVarios('series', filas);
    if (!E.config.primeraSesion || E.config.primeraSesion > fecha) await guardarConfig({ primeraSesion: fecha });
    await recargar(); avisar();
    toast(`${def.nombre} del ${L.fechaLarga(fecha)} apuntado`, 3000);
    alCerrar();
  };

  return html`<${Hoja} titulo="Apuntar un entreno pasado" alCerrar=${alCerrar}>
    <div class="pila">
      <label class="campo"><span>Día</span>
        <input class="entrada" type="date" max=${hoy} value=${fecha} onInput=${(e) => ponerFecha(e.currentTarget.value)} /></label>
      <div class="segmentado">${ORDEN_SESIONES.map((p) => html`<button class=${p === plan ? 'activo' : ''} onClick=${() => { ponerPlan(p); ponerValores({}); }}>${E.rutina[p].nombre}</button>`)}</div>
      ${yaHay && html`<div class="aviso">Ese día ya tiene un entreno guardado. Si guardas, habrá dos.</div>`}
      <p class="t2 peq">Con valores estándar: tu peso de partida y las repeticiones mínimas. Cámbialos si te acuerdas. Contará como día de gimnasio y para la rotación, pero no para récords ni para las subidas de peso.</p>
      <div class="tarjeta">
        <div style="display:grid;grid-template-columns:1fr 64px 52px;gap:6px;font-size:11.5px;font-weight:700;color:var(--texto3);margin-bottom:8px">
          <span>${def.nombre}</span><span style="text-align:center">Kg</span><span style="text-align:center">Reps</span></div>
        ${items.map(({ x, ej }) => html`<div style="display:grid;grid-template-columns:1fr 64px 52px;gap:6px;align-items:center;padding:5px 0">
          <div class="crece"><div class="peq corta" style="font-weight:600">${ej.nombre}</div><div class="t2" style="font-size:12px">${x.series} series</div></div>
          <input class="caja num" inputmode="decimal" placeholder="–" value=${val(ej, 'peso')} onInput=${(e) => poner(ej, 'peso', e.currentTarget.value)} />
          <input class="caja num" inputmode="numeric" value=${val(ej, 'reps')} onInput=${(e) => poner(ej, 'reps', e.currentTarget.value)} />
        </div>`)}
      </div>
      <button class="boton" onClick=${guardar}>Guardar entreno</button>
    </div>
  <//>`;
}

// ---------------------------------------------------------------- entreno en marcha

function EntrenoActivo({ sesion }) {
  const [, tic] = useState(0);
  const [abierto, ponerAbierto] = useState(null);
  const [hoja, ponerHoja] = useState(null); // { tipo: 'menu'|'cambiar'|'anadir'|'terminar', i }

  useEffect(() => {
    const t = setInterval(() => tic((x) => x + 1), 1000);
    if (E.config.pantallaEncendida !== false) D.pantallaEncendida(true);
    return () => clearInterval(t);
  }, []);

  const seriesSesion = E.series.filter((s) => s.sesionId === sesion.id);
  const hechasDe = (i) => {
    const it = sesion.ejercicios[i];
    return seriesCompletasDe(seriesSesion.filter((s) => s.item === i && !s.calent), it,
      it?.ladosTodo ?? modoPorDefecto(E.ejercicioPorId.get(it?.id), sesion.id));
  };
  // Abierto por defecto: el primer ejercicio que no está completo.
  const primeroPendiente = sesion.ejercicios.findIndex((x, i) => hechasDe(i) < x.series);
  const actual = abierto ?? (primeroPendiente === -1 ? null : primeroPendiente);

  const seg = Math.floor((Date.now() - new Date(sesion.inicio)) / 1000);
  const limite = (E.config.perfil?.limiteSesionMin || 55) * 60;

  const cambiarPlan = async (cambio) => { await guardarSesion({ ...sesion, ejercicios: cambio(sesion.ejercicios.map((x) => ({ ...x }))) }); };

  return html`
    <div class="cab-entreno">
      <div class="crece">
        ${sesion.plan === 'L' ? html`<span class="pastilla">Libre</span>`
          : PLAN_ANTERIOR[sesion.plan] ? html`<span class="pastilla">Sesión ${sesion.plan}</span>`
          : E.rutina[sesion.plan]?.nota ? html`<span class="pastilla">${E.rutina[sesion.plan].nota}</span>` : null}
        <h1 class="titulo">${sesion.nombre}</h1>
      </div>
      <button class="boton chico" onClick=${() => ponerHoja({ tipo: 'terminar' })}>Terminar</button>
    </div>
    <button class=${`crono ${seg > limite ? 'pasado' : ''}`} onClick=${() => ponerHoja({ tipo: 'inicio' })} aria-label="Cambiar la hora de inicio">
      <span class="num">${L.mmss(seg)}</span>
      <span class="barra-fina"><i style=${`width:${Math.min(100, (seg / limite) * 100)}%`}></i></span>
      <span class="t2">${limite / 60} min</span>
    </button>

    <div class="pila">
      <${TarjetaCalentamiento} sesion=${sesion} />
      ${sesion.ejercicios.map((item, i) => {
        const ej = conAjustes(E.ejercicioPorId.get(item.id), item);
        if (!ej) return null;
        return i === actual
          ? html`<${TarjetaEjercicio} key=${item.id + i} sesion=${sesion} item=${item} i=${i} ej=${ej}
              alMenu=${() => ponerHoja({ tipo: 'menu', i })}
              alAgarre=${(v) => cambiarPlan((l) => { if (v) l[i].variante = v; else delete l[i].variante; return l; })}
              alOpcion=${async (k) => {
                // Las aproximaciones hechas eran del otro ejercicio: fuera, para que no pasen a este.
                const aprox = E.series.filter((x) => x.sesionId === sesion.id && x.item === i && x.calent);
                for (const s of aprox) await db.borrar('series', s.id);
                E.series = E.series.filter((x) => !aprox.includes(x));
                await cambiarPlan((l) => {
                  const o = l[i].opciones[k];
                  l[i] = { ...o, opciones: l[i].opciones, ...(l[i].calent ? { calent: l[i].calent } : {}) };
                  return l;
                });
              }}
              alCompletar=${() => ponerAbierto(sesion.ejercicios.findIndex((x, j) => j > i && hechasDe(j) < x.series))}
              alAnadirSerie=${() => cambiarPlan((l) => { l[i].series++; return l; })}
              alAnadirAprox=${() => cambiarPlan((l) => { l[i].calent = (l[i].calent || 0) + 1; return l; })}
              alQuitarFila=${(esAprox, f) => cambiarPlan((l) => {
                if (esAprox) l[i].calent = Math.max(0, (l[i].calent || 0) - 1);
                else l[i].series = Math.max(1, l[i].series - 1);
                // Los lados elegidos en las filas de debajo suben un puesto con ellas.
                if (l[i].lados) {
                  const t = esAprox ? 'a' : 't';
                  const n = {};
                  for (const [k, v] of Object.entries(l[i].lados)) {
                    const fk = Number(k.slice(1));
                    if (k[0] !== t || fk < f) n[k] = v; else if (fk > f) n[t + (fk - 1)] = v;
                  }
                  l[i].lados = n;
                }
                return l;
              })}
              alLados=${(fn) => cambiarPlan((l) => { fn(l[i]); return l; })}
              alCambiar=${() => (seriesSesion.some((s) => s.item === i && !s.calent)
                ? toast('Ya tienes series de este ejercicio. Para hacer otro, usa «Añadir ejercicio».', 3500)
                : ponerHoja({ tipo: 'cambiar', i }))} />`
          : html`<button class="tarjeta plegada ej" key=${item.id + i} onClick=${() => ponerAbierto(i)}>
              <${FotoEj} ej=${ej} clase="mini" quieta />
              <div class="crece"><div class="ej-nombre">${ej.nombre}</div>
                <div class="ej-meta">${hechasDe(i)} de ${item.series} series${item.variante ? ` · ${item.variante}` : ''} · ${ej.repMin}–${ej.repMax} ${ej.segundos ? 'seg' : 'reps'}</div></div>
              ${hechasDe(i) >= item.series && html`<span class="hecho-marca"><${Icono} n="check" t=${16} g=${3} /></span>`}
            </button>`;
      })}
      <button class="boton suave" onClick=${() => ponerHoja({ tipo: 'anadir' })}><${Icono} n="mas" t=${20} g=${2.2} />Añadir ejercicio</button>
      <${TarjetaCinta} sesion=${sesion} />
    </div>

    ${hoja?.tipo === 'menu' && html`<${MenuEjercicio} sesion=${sesion} i=${hoja.i} hechas=${hechasDe(hoja.i)}
        alCerrar=${() => ponerHoja(null)} alCambiar=${() => ponerHoja({ tipo: 'cambiar', i: hoja.i })} cambiarPlan=${cambiarPlan} />`}
    ${hoja?.tipo === 'cambiar' && html`<${HojaCambiar} sesion=${sesion} i=${hoja.i} cambiarPlan=${cambiarPlan}
        alCerrar=${() => ponerHoja(null)} alHecho=${() => { const i = hoja.i; ponerHoja(null); ponerAbierto(i); }} />`}
    ${hoja?.tipo === 'anadir' && html`<${Hoja} titulo="Añadir ejercicio" alCerrar=${() => ponerHoja(null)}>
        <${ListaEjercicios} alElegir=${async (ej) => {
          await cambiarPlan((l) => [...l, { id: ej.id, series: 3 }]); ponerHoja(null); ponerAbierto(sesion.ejercicios.length);
        }} />
      <//>`}
    ${hoja?.tipo === 'terminar' && html`<${HojaTerminar} sesion=${sesion} series=${seriesSesion} seg=${seg} alCerrar=${() => ponerHoja(null)} />`}
    ${hoja?.tipo === 'inicio' && html`<${HojaInicio} sesion=${sesion} alCerrar=${() => ponerHoja(null)} />`}`;
}

// ---------------------------------------------------------------- un ejercicio con sus series

// tipo 'a' = serie de aproximación (calent: no cuenta), 't' = serie de trabajo.
// lado 'izq' | 'der' en ejercicios por lados; null en el resto.
// Última vez que se tocó el ✓ de cada fila (sesión|ejercicio|tipo|serie|lado).
const TOQUES = new Map();

function TarjetaEjercicio({ sesion, item, i, ej, alMenu, alCambiar, alCompletar, alAnadirSerie, alAnadirAprox, alQuitarFila, alAgarre, alOpcion, alLados }) {
  const [borrador, ponerBorrador] = useState({});
  const [filaMenu, ponerFilaMenu] = useState(null); // { tipo: 'a'|'t', f }
  // Agarre intercambiable (tríceps en polea): cada uno lleva su propia progresión.
  const variantes = ej.variantes || null;
  const variante = item.variante ?? null;
  // Máquinas distintas (prensas de 45°): sin elegir máquina no se apunta nada, para que
  // ninguna serie acabe en el historial de la que no es.
  const faltaMaquina = !!ej.maquinasDistintas && !variante;
  // Los entrenos apuntados después con pesos estándar no guían la progresión.
  const { previas, arranque, otroAgarre } = previasPara(ej.id, sesion, variante);
  const referencia = otroAgarre && variante
    ? { peso: otroAgarre.peso, texto: `Primera vez con ${variante}: te propongo los ${L.formatoPeso(otroAgarre.peso, ej)} de ${otroAgarre.variante}. Ajústalo si no te va.` }
    : null;
  const analisis = L.analizarEjercicio(ej, previas, { arranque: arranque || !!referencia, referencia });
  const ultima = analisis.ultima;
  const mias = E.series.filter((s) => s.sesionId === sesion.id && s.item === i && s.ejercicioId === ej.id);
  const hechas = trabajo(mias);
  const rirObj = L.rirObjetivo(ej);
  const corporal = ej.tipo === 'corporal';
  // Por lados o a la vez, fila a fila (ver MODOS_LADO).
  const modoBase = item.ladosTodo ?? modoPorDefecto(ej, sesion.id);
  const ladosDe = (tipo, f) => ladosFila(item, tipo, f, modoBase);
  const base = analisis.pesoSugerido ?? ej.pesoInicial ?? null;

  const buscar = (tipo, f, lado) => mias.find((s) => !!s.calent === (tipo === 'a') && s.indice === f && (s.lado ?? null) === lado);
  // La misma serie (número y lado) de la última vez. Las series viejas sin número van por orden.
  // Si la última vez no la hiciste así (a la vez / por lados), vale la serie tal cual.
  const deLado = (lado) => {
    const todas = ultima?.series || [];
    const suyas = todas.filter((s) => (s.lado ?? null) === lado);
    return suyas.length ? suyas : todas;
  };
  const anterior = (f, lado) => {
    const lista = deLado(lado);
    return lista.some((s) => s.indice != null) ? lista.find((s) => s.indice === f) : lista[f];
  };

  const sugerencia = (tipo, f, lado) => {
    if (tipo === 'a') {
      const peso = base ? L.redondearCarga(base * (f === 0 ? 0.5 : 0.75), ej.incremento || 2.5) : (corporal ? 0 : null);
      return { peso, reps: f === 0 ? 10 : 6, rir: null };
    }
    const previa = hechas.filter((s) => (s.lado ?? null) === lado && s.indice < f).sort((a, b) => b.indice - a.indice)[0];
    // Peso: el de esta misma serie la última vez (si ese día hiciste menos series, el de
    // la última que hiciste). Si hoy ya has cambiado el peso en una serie anterior, sigue
    // el de hoy: has decidido cambiarlo. En arranque manda el peso de partida.
    const igualQueAntes = (s) => s.peso === (arranque ? base : (anterior(s.indice, lado) ?? deLado(lado).at(-1))?.peso);
    const pesoAntes = arranque ? base : (anterior(f, lado) ?? deLado(lado).at(-1))?.peso ?? base;
    // Con la rutina nueva, las reps de la anterior se ajustan al rango de ahora.
    const repsAntes = anterior(f, lado)?.reps ?? ej.repMin;
    return {
      peso: (previa && !igualQueAntes(previa) ? previa.peso : pesoAntes) ?? previa?.peso ?? (corporal ? 0 : null),
      reps: arranque ? Math.min(ej.repMax, Math.max(ej.repMin, repsAntes)) : repsAntes,
      rir: rirPorDefecto(rirObj),
    };
  };

  const clave = (tipo, f, lado, campo) => `${tipo}${f}${lado || ''}-${campo}`;
  const valor = (tipo, f, lado, campo) => borrador[clave(tipo, f, lado, campo)];
  // Con función: si se escriben dos casillas muy seguidas, no se pisa una a la otra.
  const poner = (tipo, f, lado, campo, v) => ponerBorrador((prev) => ({ ...prev, [clave(tipo, f, lado, campo)]: v }));

  const marcar = async (tipo, f, lado) => {
    D.prepararAudio();
    // Doble toque en el ✓ (2 dic 2026: series guardadas dos veces). Mientras una fila se
    // está guardando, o justo después, otro toque en ella no hace nada.
    const k = `${sesion.id}|${i}|${tipo}|${f}|${lado || ''}`;
    if (Date.now() - (TOQUES.get(k) || 0) < 800) return;
    TOQUES.set(k, Date.now());
    try { await marcarYa(tipo, f, lado); } finally { TOQUES.set(k, Date.now()); }
  };
  const marcarYa = async (tipo, f, lado) => {
    // Se busca en lo guardado ahora mismo, no en lo que había al pintar la pantalla.
    const hecha = E.series.find((s) => s.sesionId === sesion.id && s.item === i && s.ejercicioId === ej.id
      && !!s.calent === (tipo === 'a') && s.indice === f && (s.lado ?? null) === lado);
    if (hecha) { // desmarcar: vuelve a ser editable
      await db.borrar('series', hecha.id);
      E.series = E.series.filter((s) => s.id !== hecha.id);
      poner(tipo, f, lado, 'peso', String(hecha.peso ?? '')); avisar();
      return;
    }
    if (faltaMaquina) { toast('Elige antes la máquina: Basculante o Fija'); return; }
    const sug = sugerencia(tipo, f, lado);
    const peso = aNum(valor(tipo, f, lado, 'peso')) ?? sug.peso ?? (corporal ? 0 : null);
    const reps = aNum(valor(tipo, f, lado, 'reps')) ?? sug.reps;
    const rir = tipo === 'a' ? null : (aNum(valor(tipo, f, lado, 'rir')) ?? sug.rir);
    if (peso == null) { toast('Falta el peso: escríbelo en la casilla de kg'); return; }
    if (!reps) { toast('Falta el número de repeticiones'); return; }

    const mejorAntes = Math.max(0, ...seriesDe(ej.id)
      .filter((s) => !variantes || (s.variante ?? null) === variante).map((s) => unaRM(s.peso, s.reps)));
    const nueva = {
      id: db.nuevoId('r'), sesionId: sesion.id, ejercicioId: ej.id, item: i, fecha: sesion.fecha,
      indice: f, peso, reps, rir, ts: Date.now(),
      ...(tipo === 'a' ? { calent: true } : {}), ...(lado ? { lado } : {}), ...(variante ? { variante } : {}),
    };
    await db.guardar('series', nueva);
    E.series.push(nueva);
    D.vibrar();

    if (tipo === 'a') { D.empezar(60); avisar(); return; }
    // Por lados: al acabar un lado se pasa al otro sin descanso; descansa al completar la serie.
    const faltan = ladosDe('t', f).filter((l) => l !== lado && !buscar('t', f, l));
    if (!faltan.length) D.empezar(ej.descanso || 90);
    if (mejorAntes > 0 && unaRM(peso, reps) > mejorAntes) toast(`Récord en ${ej.nombre.split(',')[0]}: ${n1(peso)} kg × ${reps}`, 3500);
    avisar();
    if (seriesCompletasDe([...hechas, nueva], item, modoBase) >= item.series) {
      // Ejercicio terminado: un sonido distinto al del descanso, para saberlo sin mirar.
      if (seriesCompletasDe(hechas, item, modoBase) < item.series && E.config.sonidoFinEjercicio !== false) D.finEjercicio();
      setTimeout(alCompletar, 350);
    }
  };

  // Quitar una serie entera a mitad de entreno: borra lo que hubieras marcado en esa fila
  // (los dos lados, si el ejercicio va por lados), sube un puesto a las de debajo para que
  // no queden huecos y baja el objetivo del ejercicio.
  const quitarFila = async (tipo, f) => {
    const esAprox = tipo === 'a';
    const suyas = mias.filter((s) => !!s.calent === esAprox);
    for (const s of suyas.filter((s) => (s.indice ?? 0) === f)) {
      await db.borrar('series', s.id);
      E.series = E.series.filter((x) => x.id !== s.id);
    }
    for (const s of suyas.filter((s) => (s.indice ?? 0) > f)) {
      const nueva = { ...s, indice: (s.indice ?? 0) - 1 };
      await db.guardar('series', nueva);
      E.series = E.series.map((x) => (x.id === s.id ? nueva : x));
    }
    ponerBorrador({});
    await alQuitarFila(esAprox, f);
    ponerFilaMenu(null);
    avisar();
    toast(esAprox ? 'Aproximación quitada' : 'Serie quitada');
  };

  // Cambiar cómo se hace una fila (o todas): a la vez, izquierda y derecha, o un solo lado.
  // Una fila con algo marcado no cambia: habría series de un lado que ya no existe.
  const cambiarLados = async (tipo, f, modo, todas) => {
    const marcadas = new Set(mias.map((s) => `${s.calent ? 'a' : 't'}${s.indice ?? 0}`));
    if (!todas && marcadas.has(`${tipo}${f}`)) { toast('Desmarca antes lo que hiciste en esta fila'); return; }
    await alLados((it) => {
      if (todas) {
        const fijas = {};
        for (const k of marcadas) fijas[k] = modoFila(it, k[0], Number(k.slice(1)), modoBase);
        it.ladosTodo = modo;
        it.lados = fijas;
      } else {
        it.lados = { ...(it.lados || {}), [`${tipo}${f}`]: modo };
      }
    });
    ponerBorrador({});
    ponerFilaMenu(null);
    toast(`${todas ? 'Todo el ejercicio' : tipo === 'a' ? 'Aproximación' : 'Serie'}: ${MODOS_LADO.find((m) => m.id === modo).corto.toLowerCase()}`);
  };

  const ultimoIndice = Math.max(-1, ...hechas.map((s) => s.indice ?? 0));
  const filas = Array.from({ length: Math.max(item.series, ultimoIndice + 1) }, (_, f) => f);
  const nAprox = Math.max(item.calent || 0, ...mias.filter((s) => s.calent).map((s) => (s.indice ?? 0) + 1));
  const aproxs = Array.from({ length: nAprox }, (_, f) => f);

  const editarHecha = async (h, c, texto, k) => {
    ponerBorrador((p) => { const n = { ...p }; delete n[k]; return n; });
    const n = aNum(texto);
    if (n == null || (c === 'reps' && n <= 0) || n === h[c]) return; // vacía o igual: se queda como estaba
    const nueva = { ...h, [c]: n };
    await db.guardar('series', nueva);
    E.series = E.series.map((s) => (s.id === h.id ? nueva : s));
    avisar();
    toast('Serie cambiada');
  };

  const fila = (tipo, f, lado) => {
    const h = buscar(tipo, f, lado);
    const sug = sugerencia(tipo, f, lado);
    const ant = tipo === 't' ? anterior(f, lado) : null;
    const campo = (c, ph) => {
      if (h) {
        // Serie ya hecha: se corrige tocando el número; se guarda al salir de la casilla.
        const k = `h${h.id}-${c}`;
        return html`<input class="caja num" inputmode="decimal" enterkeyhint="done"
          value=${borrador[k] ?? String(h[c] ?? '').replace('.', ',')}
          onInput=${(e) => { const x = e.currentTarget.value; ponerBorrador((p) => ({ ...p, [k]: x })); }}
          onBlur=${(e) => editarHecha(h, c, e.currentTarget.value, k)}
          onKeyDown=${(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
          onFocus=${(e) => e.currentTarget.select()} />`;
      }
      return html`<input class="caja num" inputmode="decimal" enterkeyhint="done"
        value=${valor(tipo, f, lado, c) ?? ''} placeholder=${ph ?? '–'}
        onInput=${(e) => poner(tipo, f, lado, c, e.currentTarget.value)} onFocus=${(e) => e.currentTarget.select()} />`;
    };
    return html`<div class=${`fila-serie ${tipo === 'a' ? 'calent' : ''} ${h ? 'hecha' : ''}`} key=${tipo + f + (lado || '')}>
      <button class="n" onClick=${() => ponerFilaMenu({ tipo, f })}
        aria-label=${`Opciones de la ${tipo === 'a' ? 'aproximación' : 'serie'} ${f + 1}`}>
        ${tipo === 'a' ? `A${f + 1}` : f + 1}${lado ? html`<small>${lado === 'izq' ? 'Izq' : 'Der'}</small>` : null}</button>
      <span class="ant">${tipo === 'a' ? 'Aprox.' : ant ? `${n1(ant.peso)} × ${ant.reps}` : '–'}</span>
      ${campo('peso', sug.peso != null ? n1(sug.peso) : '–')}
      ${campo('reps', sug.reps)}
      ${tipo === 'a' ? html`<span></span>` : campo('rir', sug.rir)}
      <button class="ok" onClick=${() => marcar(tipo, f, lado)} aria-label=${h ? 'Desmarcar serie' : 'Marcar serie hecha'}><${Icono} n="check" t=${20} g=${3} /></button>
    </div>`;
  };

  return html`<div class="tarjeta ej">
    <div class="ej-cab">
      <button onClick=${() => ir('ejercicio/' + ej.id)} aria-label=${'Ver ' + ej.nombre}><${FotoEj} ej=${ej} clase="mini-g" /></button>
      <div class="crece">
        <div class="ej-nombre">${ej.nombre}</div>
        <div class="ej-meta">${item.series} series${ej.lados ? ' por lado' : ''} · ${ej.repMin}–${ej.repMax} ${ej.segundos ? 'seg' : 'reps'} · RIR ${rirObj}${ej.porMano ? ' · kg por mano' : ''}</div>
      </div>
      <button class="mas" onClick=${alCambiar} aria-label="Cambiar por otro ejercicio"><${Icono} n="cambiar" t=${21} g=${2.2} /></button>
      <button class="mas" onClick=${alMenu} aria-label="Opciones del ejercicio"><${Icono} n="puntos" t=${22} /></button>
    </div>

    ${item.opciones && hechas.length === 0 && html`<div class="chips ej" style="margin-top:10px;padding:0">
      ${item.opciones.map((o, k) => html`<button class=${`chip ${o.id === item.id ? 'activo' : ''}`} key=${o.id}
        onClick=${() => o.id !== item.id && alOpcion(k)}>${(({ corto, nombre }) => corto || nombre.split(',')[0])(E.ejercicioPorId.get(o.id) || { nombre: o.id })}</button>`)}
    </div>`}

    ${faltaMaquina && html`<p class="t2 peq" style="margin:12px 2px 0;font-weight:600">¿En qué máquina estás hoy?</p>`}
    ${variantes && html`<div class="chips ej" style="margin-top:10px;padding:0">
      ${variantes.map((v) => html`<button class=${`chip ${v === variante ? 'activo' : ''}`} key=${v}
        onClick=${() => alAgarre(v === variante && !ej.maquinasDistintas ? null : v)}>${v}</button>`)}
    </div>`}

    ${analisis.aviso && !faltaMaquina && html`<div class="sugerencia" style="margin-top:12px"><${Icono} n=${{ subir: 'subir', arranque: 'nota' }[analisis.aviso.tipo] || 'cambiar'} t=${18} g=${2.4} /><div class="crece">${analisis.aviso.texto}
      ${analisis.aviso.peso != null && html`<button class="boton suave chico" style="margin-top:8px" onClick=${() => filas.forEach((f) => ladosDe('t', f).forEach((lado) => {
        if (!buscar('t', f, lado)) poner('t', f, lado, 'peso', n1(analisis.aviso.peso));
      }))}>Poner ${L.formatoPeso(analisis.aviso.peso, ej)}</button>`}</div></div>`}
    ${ej.aviso && html`<div class="aviso" style="margin-top:8px"><${Icono} n="aviso" t=${17} g=${2} />${ej.aviso}</div>`}

    ${!faltaMaquina && html`<div class="series">
      <div class="fila-serie cabeza"><span>Serie</span><span>Anterior</span><span>${corporal ? '+Kg' : 'Kg'}</span><span>${ej.segundos ? 'Seg' : 'Reps'}</span><span>RIR</span><span></span></div>
      ${aproxs.map((f) => ladosDe('a', f).map((lado) => fila('a', f, lado)))}
      ${filas.map((f) => ladosDe('t', f).map((lado) => fila('t', f, lado)))}
    </div>
    <div class="dos-botones" style="margin-top:8px">
      <button class="anadir-serie" style="margin-top:0" onClick=${alAnadirSerie}>+ Serie</button>
      <button class="anadir-serie" style="margin-top:0" onClick=${alAnadirAprox}>+ Aproximación</button>
    </div>
    ${hechas.length === 0 && html`<p class="t3 peq" style="margin:8px 0 0;text-align:center">Toca el número de una serie para hacerla por lados o quitarla.</p>`}`}

    ${filaMenu && html`<${HojaFila} ej=${ej} tipo=${filaMenu.tipo} f=${filaMenu.f}
      hechas=${mias.filter((s) => !!s.calent === (filaMenu.tipo === 'a') && (s.indice ?? 0) === filaMenu.f)}
      ultima=${filaMenu.tipo === 't' && item.series <= 1}
      modo=${modoFila(item, filaMenu.tipo, filaMenu.f, modoBase)}
      alLados=${(modo, todas) => cambiarLados(filaMenu.tipo, filaMenu.f, modo, todas)}
      alQuitar=${() => quitarFila(filaMenu.tipo, filaMenu.f)} alCerrar=${() => ponerFilaMenu(null)} />`}
  </div>`;
}

// Lo que se puede hacer con una fila de series durante el entreno: hacerla a la vez o por
// lados (esta fila o todo el ejercicio) y quitarla. Dice antes qué se borra, porque una
// serie marcada ya está guardada.
function HojaFila({ ej, tipo, f, hechas, ultima, modo, alLados, alQuitar, alCerrar }) {
  const esAprox = tipo === 'a';
  const nombre = esAprox ? `Aproximación ${f + 1}` : `Serie ${f + 1}`;
  const [todas, ponerTodas] = useState(false);
  return html`<${Hoja} titulo=${nombre} alCerrar=${alCerrar}>
    <div class="pila">
      <p class="t2">${ej.nombre}</p>
      <div>
        <div style="font-weight:600;margin-bottom:8px">Cómo la haces</div>
        <div class="chips" style="padding:0;margin:0;flex-wrap:wrap">
          ${MODOS_LADO.map((m) => html`<button class=${`chip ${m.id === modo && !todas ? 'activo' : ''}`} key=${m.id}
            onClick=${() => alLados(m.id, todas)}>${m.corto}</button>`)}
        </div>
        ${hechas.length > 0 && !todas && html`<p class="t3 peq" style="margin:8px 0 0">Para cambiar esta, desmarca antes lo que hiciste en ella.</p>`}
        <div class="fila-f" style="margin-top:12px">
          <div class="crece"><div style="font-weight:600">En todas las series de este ejercicio</div>
            <div class="t2 peq">Aproximaciones incluidas; las que ya marcaste se quedan como están.</div></div>
          <${Interruptor} etiqueta="En todas las series de este ejercicio" valor=${todas} alCambiar=${ponerTodas} />
        </div>
      </div>
      ${hechas.length > 0
        ? html`<p class="t2 peq">Se borra lo que marcaste: ${hechas.map((s) => `${s.lado ? (s.lado === 'izq' ? 'izq ' : 'der ') : ''}${n1(s.peso)} kg × ${s.reps}`).join(' · ')}.</p>`
        : html`<p class="t2 peq">Esta ${esAprox ? 'aproximación' : 'serie'} está vacía.</p>`}
      ${ultima
        ? html`<p class="t2 peq">Es la única serie del ejercicio: si no vas a hacerlo, quítalo entero desde el menú de los tres puntos.</p>`
        : html`<button class="boton peligro" onClick=${alQuitar}>Quitar esta ${esAprox ? 'aproximación' : 'serie'}</button>`}
      <button class="boton suave" onClick=${alCerrar}>Cancelar</button>
    </div>
  <//>`;
}

// ---------------------------------------------------------------- calentamiento

function TarjetaCalentamiento({ sesion }) {
  const [, tic] = useState(0);
  const [marcados, ponerMarcados] = useState({});
  const [abierta, ponerAbierta] = useState(false);
  const [minTxt, ponerMinTxt] = useState(null);
  const cal = sesion.calentamiento || {};
  const plan = CALENTAMIENTOS[sesion.plan] || CALENTAMIENTOS[PLAN_ANTERIOR[sesion.plan]] || CALENTAMIENTOS.L;
  const enMarcha = !!cal.inicio && !cal.fin;
  useEffect(() => {
    if (!enMarcha) return undefined;
    const t = setInterval(() => tic((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [enMarcha]);

  const empezar = () => { D.prepararAudio(); guardarSesion({ ...sesion, calentamiento: { inicio: new Date().toISOString() } }); };
  const terminar = () => {
    guardarSesion({ ...sesion, calentamiento: { ...cal, fin: new Date().toISOString() } });
    toast('Calentamiento hecho: a por las series de aproximación');
  };
  const minutos = (a, b) => Math.max(1, Math.round((new Date(b) - new Date(a)) / 60000));
  const cambiarMin = async (texto) => {
    ponerMinTxt(null);
    const n = aNum(texto);
    if (!n || n <= 0 || n > 120 || n === minutos(cal.inicio, cal.fin)) return;
    await guardarSesion({ ...sesion, calentamiento: { ...cal, fin: new Date(new Date(cal.inicio).getTime() + n * 60000).toISOString() } });
    toast('Calentamiento cambiado');
  };

  if (cal.fin && !abierta) {
    return html`<button class="tarjeta plegada" onClick=${() => ponerAbierta(true)}>
      <span class="hecho-marca"><${Icono} n="check" t=${16} g=${3} /></span>
      <div class="crece"><div class="ej-nombre">Calentamiento hecho</div><div class="ej-meta">${minutos(cal.inicio, cal.fin)} min</div></div>
    </button>`;
  }
  const seg = enMarcha ? Math.floor((Date.now() - new Date(cal.inicio)) / 1000) : 0;
  return html`<div class="tarjeta">
    <div class="fila-f" style="justify-content:space-between;align-items:flex-start">
      <div><div class="ej-nombre">Calentamiento</div><div class="ej-meta">Unos ${plan.min} min, antes del primer ejercicio</div></div>
      ${enMarcha && html`<span class="num" style="font-size:24px">${L.mmss(seg)}</span>`}
    </div>
    <div style="margin:8px 0 12px">
      ${plan.pasos.map((p, k) => html`<button class=${`paso-cal ${marcados[k] ? 'hecho' : ''}`} onClick=${() => ponerMarcados({ ...marcados, [k]: !marcados[k] })}>
        <i>${marcados[k] ? html`<${Icono} n="check" t=${14} g=${3} />` : null}</i><span>${p}</span>
      </button>`)}
    </div>
    ${cal.fin ? html`<label class="campo" style="margin-bottom:10px"><span>Duración (min)</span>
        <input class="entrada num" inputmode="numeric" value=${minTxt ?? String(minutos(cal.inicio, cal.fin))}
          onInput=${(e) => { const x = e.currentTarget.value; ponerMinTxt(x); }} onBlur=${(e) => cambiarMin(e.currentTarget.value)}
          onKeyDown=${(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} /></label>
      <button class="boton suave" onClick=${() => ponerAbierta(false)}>Plegar</button>`
      : enMarcha ? html`<button class="boton" onClick=${terminar}>Terminar calentamiento</button>`
      : html`<button class="boton" onClick=${empezar}>Empezar calentamiento</button>`}
  </div>`;
}

// ---------------------------------------------------------------- caminata en cinta

function TarjetaCinta({ sesion }) {
  const c = sesion.cinta;
  const [editando, ponerEditando] = useState(false);
  const txt = (x) => (x == null ? '' : String(x).replace('.', ','));
  const [v, ponerV] = useState({ min: txt(c?.min), kmh: txt(c?.kmh), incl: txt(c?.incl), km: txt(c?.km) });
  const kmCalculados = aNum(v.min) && aNum(v.kmh) ? (aNum(v.min) / 60) * aNum(v.kmh) : null;

  const guardar = async () => {
    const datos = { min: aNum(v.min), kmh: aNum(v.kmh), incl: aNum(v.incl), km: aNum(v.km) ?? (kmCalculados != null ? Math.round(kmCalculados * 100) / 100 : null) };
    if (!datos.min) { toast('Pon al menos el tiempo'); return; }
    await guardarSesion({ ...sesion, cinta: datos });
    ponerEditando(false); toast('Caminata guardada');
  };

  if (!editando) {
    return c
      ? html`<button class="tarjeta plegada" onClick=${() => ponerEditando(true)}>
          <span class="hecho-marca"><${Icono} n="check" t=${16} g=${3} /></span>
          <div class="crece"><div class="ej-nombre">Caminata en cinta</div><div class="ej-meta">${textoCinta(c)}</div></div>
        </button>`
      : html`<button class="boton suave" onClick=${() => ponerEditando(true)}><${Icono} n="mas" t=${20} g=${2.2} />Caminata en cinta</button>`;
  }
  const campo = (k, t, modo = 'decimal', ph = '') => html`<label class="campo"><span>${t}</span>
    <input class="entrada num" inputmode=${modo} placeholder=${ph} value=${v[k]}
      onInput=${(e) => { const x = e.currentTarget.value; ponerV((prev) => ({ ...prev, [k]: x })); }} /></label>`;
  return html`<div class="tarjeta pila">
    <div class="ej-nombre">Caminata en cinta</div>
    <div class="rejilla-2">${campo('min', 'Tiempo (min)', 'numeric')}${campo('kmh', 'Velocidad (km/h)')}</div>
    <div class="rejilla-2">${campo('incl', 'Inclinación (%)')}${campo('km', 'Distancia (km)', 'decimal', kmCalculados != null ? n2(kmCalculados) : '')}</div>
    <p class="t2 peq">Si dejas la distancia vacía, se calcula con el tiempo y la velocidad.</p>
    <div class="dos-botones">
      <button class="boton suave" onClick=${() => ponerEditando(false)}>Cancelar</button>
      <button class="boton" onClick=${guardar}>Guardar</button>
    </div>
  </div>`;
}

// ---------------------------------------------------------------- cambiar un ejercicio por otro

function HojaCambiar({ sesion, i, cambiarPlan, alCerrar, alHecho }) {
  const actual = E.ejercicioPorId.get(sesion.ejercicios[i].id);
  const enRutina = ORDEN_SESIONES.includes(sesion.plan) && E.rutina[sesion.plan]?.ejercicios.some((x) => x.id === actual?.id);
  const [tambien, ponerTambien] = useState(false);

  const elegir = async (ej) => {
    // Las aproximaciones hechas eran del ejercicio de antes: fuera, para que no pasen al nuevo.
    for (const s of E.series.filter((x) => x.sesionId === sesion.id && x.item === i && x.calent)) await db.borrar('series', s.id);
    E.series = E.series.filter((x) => !(x.sesionId === sesion.id && x.item === i && x.calent));
    // Lo que el ejercicio de antes llevaba distinto en esta sesión (rango, descanso…) no pasa al nuevo.
    await cambiarPlan((l) => { l[i] = { id: ej.id, series: l[i].series, ...(l[i].calent ? { calent: l[i].calent } : {}) }; return l; });
    if (tambien && enRutina) {
      const r = JSON.parse(JSON.stringify(E.rutina));
      r[sesion.plan].ejercicios = r[sesion.plan].ejercicios.map((x) => (x.id === actual.id ? { id: ej.id, series: x.series } : x));
      await db.escribirMeta('rutina', r);
      E.rutina = r; avisar();
      toast(`Cambiado también en tu ${r[sesion.plan].nombre}`);
    }
    alHecho();
  };

  return html`<${Hoja} titulo=${`Cambiar ${actual ? actual.nombre.split(',')[0].toLowerCase() : 'ejercicio'}`} alCerrar=${alCerrar}>
    ${enRutina && html`<div class="fila-f" style="padding:0 2px 12px">
      <div class="crece"><div style="font-weight:600">También en mi rutina</div><div class="t2 peq">Si no, solo cambia en el entreno de hoy.</div></div>
      <${Interruptor} etiqueta="También en mi rutina" valor=${tambien} alCambiar=${ponerTambien} />
    </div>`}
    <${ListaEjercicios} grupo=${actual?.grupo} alElegir=${elegir} />
  <//>`;
}

function MenuEjercicio({ sesion, i, hechas, alCerrar, alCambiar, cambiarPlan }) {
  const item = sesion.ejercicios[i];
  const ej = E.ejercicioPorId.get(item.id);
  const mover = async (d) => { await cambiarPlan((l) => { const j = i + d; if (j < 0 || j >= l.length) return l; [l[i], l[j]] = [l[j], l[i]]; return l; }); alCerrar(); };
  const opcion = (icono, texto, accion, peligro = false) => html`<button class="item" onClick=${accion}>
    <${Icono} n=${icono} t=${22} /><span class="crece" style=${peligro ? 'color:var(--aviso-texto);font-weight:600' : 'font-weight:600'}>${texto}</span></button>`;
  return html`<${Hoja} titulo=${ej?.nombre || 'Ejercicio'} alCerrar=${alCerrar}>
    <div class="lista">
      ${opcion('ejercicios', 'Ver técnica e historial', () => { alCerrar(); ir('ejercicio/' + item.id); })}
      ${hechas === 0 ? opcion('cambiar', 'Cambiar por otro ejercicio', alCambiar) : null}
      ${opcion('mas', 'Añadir una serie', async () => { await cambiarPlan((l) => { l[i].series++; return l; }); alCerrar(); })}
      ${item.series > Math.max(1, hechas) ? opcion('menos', 'Quitar una serie', async () => { await cambiarPlan((l) => { l[i].series--; return l; }); alCerrar(); }) : null}
      ${i > 0 ? opcion('subir', 'Mover arriba', () => mover(-1)) : null}
      ${hechas === 0 ? opcion('basura', 'Quitar de este entreno', async () => { await cambiarPlan((l) => l.filter((_, j) => j !== i)); alCerrar(); }, true) : null}
    </div>
  <//>`;
}

// ---------------------------------------------------------------- terminar

function HojaTerminar({ sesion, series, seg, alCerrar }) {
  const [descartar, ponerDescartar] = useState(false);
  const volumen = volumenDe(series);
  const deTrabajo = trabajo(series);
  const ejerciciosHechos = new Set(deTrabajo.map((s) => s.item)).size;

  const terminar = async () => {
    const ahora = new Date().toISOString();
    // Un calentamiento que se quedó en marcha se cierra con el entreno.
    const cal = sesion.calentamiento?.inicio && !sesion.calentamiento.fin ? { ...sesion.calentamiento, fin: ahora } : sesion.calentamiento;
    await guardarSesion({ ...sesion, calentamiento: cal, fin: ahora });
    D.parar(); D.pantallaEncendida(false);
    toast(`Entreno guardado: ${Math.round(seg / 60)} min y ${n0(volumen)} kg movidos`, 3500);
    ir('hoy');
  };
  const borrarTodo = async () => {
    for (const s of series) await db.borrar('series', s.id);
    await db.borrar('sesiones', sesion.id);
    D.parar(); D.pantallaEncendida(false);
    await recargar(); avisar(); toast('Entreno descartado'); ir('hoy');
  };

  return html`<${Hoja} titulo="Terminar entreno" alCerrar=${alCerrar}>
    <div class="rejilla-3" style="margin-bottom:16px">
      <div class="tarjeta dato"><small>Tiempo</small><div class="num">${Math.round(seg / 60)} <span>min</span></div></div>
      <div class="tarjeta dato"><small>Series</small><div class="num">${deTrabajo.length}</div></div>
      <div class="tarjeta dato"><small>Movido</small><div class="num">${n0(volumen)} <span>kg</span></div></div>
    </div>
    ${sesion.cinta && html`<p class="t2" style="margin-bottom:10px">Caminata en cinta: ${textoCinta(sesion.cinta)}</p>`}
    ${deTrabajo.length === 0 && html`<p class="t2" style="margin-bottom:14px">No has marcado ninguna serie. Si lo guardas contará como día de gimnasio para la comida.</p>`}
    ${ejerciciosHechos > 0 && ejerciciosHechos < sesion.ejercicios.length && html`<p class="t2" style="margin-bottom:14px">Has hecho ${ejerciciosHechos} de ${sesion.ejercicios.length} ejercicios. Lo que falta no se guarda.</p>`}
    <div class="pila">
      <button class="boton" onClick=${terminar}>Guardar entreno</button>
      <button class="boton suave" onClick=${alCerrar}>Seguir entrenando</button>
      ${descartar
        ? html`<button class="boton peligro" onClick=${borrarTodo}>Sí, borrar este entreno y sus series</button>`
        : html`<button class="boton peligro" style="background:none" onClick=${() => ponerDescartar(true)}>Descartar entreno</button>`}
    </div>
  <//>`;
}

// ---------------------------------------------------------------- hora de inicio del entreno en marcha

function HojaInicio({ sesion, alCerrar }) {
  const d0 = new Date(sesion.inicio);
  const [hora, ponerHora] = useState(`${String(d0.getHours()).padStart(2, '0')}:${String(d0.getMinutes()).padStart(2, '0')}`);
  const guardar = async () => {
    const [h, m] = hora.split(':').map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) { toast('Pon una hora, por ejemplo 18:30'); return; }
    const d = L.desdeISO(sesion.fecha);
    d.setHours(h, m, 0, 0);
    if (d > new Date()) { toast('La hora de inicio no puede ser más tarde que ahora'); return; }
    await guardarSesion({ ...sesion, inicio: d.toISOString() });
    toast('Hora de inicio cambiada');
    alCerrar();
  };
  return html`<${Hoja} titulo="Hora de inicio" alCerrar=${alCerrar}>
    <div class="pila">
      <p class="t2">El cronómetro cuenta desde esta hora. Cámbiala si empezaste antes de darle a «Empezar».</p>
      <input class="entrada num" type="time" value=${hora} onInput=${(e) => { const x = e.currentTarget.value; ponerHora(x); }} />
      <button class="boton" onClick=${guardar}>Guardar hora</button>
    </div>
  <//>`;
}

// ---------------------------------------------------------------- barra de descanso (visible en todas las pantallas)

export function BarraDescanso() {
  const [, tic] = useState(0);
  useEffect(() => { const t = setInterval(() => tic((x) => x + 1), 250); return () => clearInterval(t); }, []);
  const d = E.descanso;
  if (!d) return null;
  const queda = D.restante();
  const fin = queda <= 0;
  return html`<div class=${`descanso ${fin ? 'fin' : ''}`} role="timer" aria-live="off">
    <span class="linea" style=${`transform:scaleX(${d.total ? queda / d.total : 0})`}></span>
    <div class="crece">
      <small>${fin ? 'A por la siguiente' : 'Descanso'}</small>
      <span class="num">${fin ? '0:00' : L.mmss(queda)}</span>
    </div>
    ${!fin && html`<button onClick=${() => D.ajustar(-15)} aria-label="Quitar 15 segundos">−15</button>
      <button onClick=${() => D.ajustar(15)} aria-label="Añadir 15 segundos">+15</button>`}
    <button onClick=${D.parar}>${fin ? 'Vale' : 'Saltar'}</button>
  </div>`;
}
