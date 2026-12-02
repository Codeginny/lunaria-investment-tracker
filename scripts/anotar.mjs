// Capturas anotadas para el caso de estudio (mismo método que Vértice): un recorte con zoom de una
// zona de la pantalla real, con etiquetas numeradas a la derecha (verde = funciona, ámbar = mejorar).
// Uso: con `npx expo start --web --port 8099` corriendo, `node scripts/anotar.mjs [carpeta-salida] [nombre]`.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const BASE = process.env.BASE_URL ?? 'http://localhost:8099';
const OUT = process.argv[2] ?? 'docs/capturas/anotadas';
const SOLO = process.argv[3];
mkdirSync(OUT, { recursive: true });

// Alto de sobra: en React Native Web el scroll es interno, así se renderiza todo sin desplazar.
const CELULAR = { width: 390, height: 2400 };
const PANTALLA = { width: 390, height: 844 };

const tarjeta = (texto) => ({ s: `div[style*="border-radius"]:has(> div div:text-is("${texto}"))` });

// pestana: 0 Inicio, 1 Señales, 2 ¿Y si…?, 3 Metas, 4 Diario.
const CAPTURAS = [
  {
    nombre: 'l01-ingreso', sinLogin: true, viewport: PANTALLA, anchoCompleto: true,
    zona: [{ s: 'svg', n: 0 }, { t: 'Cuenta de demo · tocá para completar' }, { t: 'Contraseña: ' }], margen: 22,
    notas: [
      { t: 'Todas tus inversiones, un solo lugar', label: 'La promesa debajo del logo: para qué sirve, en seis palabras' },
      { t: 'Ingresar', exacto: true, label: 'Una sola acción principal, en el lima de la marca' },
      { t: 'Cuenta de demo · tocá para completar', label: 'La demo se prueba sin registrarse: un toque completa usuario y contraseña' },
    ],
  },
  {
    nombre: 'l02-patrimonio', pestana: 0,
    zona: [{ t: 'Patrimonio total' }, { t: '7D', exacto: true }], margen: 24,
    notas: [
      { t: 'Patrimonio total', label: 'Lo primero: cuánto dinero hay en total, sumando todas las apps' },
      { t: /desde que empezaste/, label: 'Ganancia o pérdida contra lo que se puso, en dólares y en porcentaje' },
      { t: /^Invertido:/, label: 'Cuánto se invirtió y en cuántas inversiones: el registro que casi nadie lleva' },
      { t: '1M', exacto: true, en: 'arriba', label: 'La curva del total cambia entre 7 días, un mes y tres meses' },
    ],
  },
  {
    nombre: 'l03-donde-esta', pestana: 0,
    zona: [{ t: '¿Dónde está tu dinero?' }, { t: 'Lemon', exacto: true }], margen: 14,
    notas: [
      { t: '¿Dónde está tu dinero?', label: 'La pregunta que motivó la app, como título' },
      { t: 'US$ 1.238,00', label: 'Cada app con un color propio y bien distinto, para no confundirlas' },
      { t: 'US$ 771,00', label: 'Porcentaje y monto: se ve enseguida si hay demasiado en un solo lugar' },
    ],
  },
  {
    nombre: 'l04-inversiones', pestana: 0,
    zona: [{ t: 'Tus inversiones', exacto: true }, { t: 'YPF', exacto: true }], margen: 14, alto: 330,  anchoCompleto: true,
    notas: [
      { t: 'Cargar', exacto: true, label: 'Cargar una inversión nueva está siempre a mano' },
      { t: 'US$ 2.460,00', label: 'Cada fila: en qué app está, qué tipo de activo es y cuánto vale hoy' },
      { t: '+36,67%', label: 'Rendimiento desde que se compró, ordenado de mejor a peor' },
    ],
  },
  {
    nombre: 'l05-cargar', pestana: 0, viewport: PANTALLA,
    accion: async (page) => {
      await page.getByText('Cargar', { exact: true }).click();
      await page.getByPlaceholder('Ej. Bitcoin').fill('Cardano');
      await page.getByPlaceholder('BTC').fill('ADA');
      await page.getByPlaceholder('500').fill('300');
      await page.getByPlaceholder('Igual').fill('345');
    },
    zona: [{ t: 'Cargar inversión' }, { s: 'input', n: 3 }], margen: 16, anchoCompleto: true,
    notas: [
      { t: 'Plazo fijo', exacto: true, n: -1, label: 'Primero qué es: cripto, acción, CEDEAR, plazo fijo, FCI o dólares' },
      { t: '¿Dónde está?', label: 'Las apps más usadas en Argentina a un toque, y «Otra» para el resto' },
      { t: 'Cuánto vale hoy', exacto: true, label: 'Lo que se puso y lo que vale hoy: con eso alcanza para saber si se ganó' },
    ],
  },
  {
    nombre: 'l06-detalle', pestana: 0, viewport: PANTALLA, anchoCompleto: true,
    accion: async (page) => {
      await page.getByText('Plazo fijo', { exact: true }).last().click();
    },
    zona: [{ t: 'Pusiste', exacto: true }, { t: 'Borrar inversión' }], margen: 16,
    notas: [
      { t: 'Vale hoy', exacto: true, label: 'Antes y ahora, uno al lado del otro' },
      { t: 'Actualizar cuánto vale hoy (US$)', label: 'Se actualiza a mano mirando la app del banco: no pide claves de nadie' },
      { t: 'Borrar inversión', alerta: true, label: 'Borrar pide confirmación, porque no se puede deshacer' },
    ],
  },
  {
    nombre: 'l07-senales', pestana: 1, anchoCompleto: true,
    zona: [{ t: 'Bitcoin', exacto: true }, { s: 'input', n: 0 }], margen: 16,
    notas: [
      { t: 'Mantener', exacto: true, n: 0, label: 'Una señal en palabras: zona de compra, de venta o mantener' },
      { t: /Sin tendencia|RSI \d+:|media de 7/, n: 0, label: 'Y el porqué, con el indicador que la disparó' },
      { t: /Luna|Creciente|Menguante/, n: 0, label: 'El ciclo lunar del logo, usado para leer la tendencia del mes' },
      { t: 'Sobrecompra', label: 'El RSI como una regla: de sobreventa a sobrecompra' },
      { s: 'input', n: 0, en: 'abajo', label: 'Alerta de precio: avisame si llega a tal valor' },
    ],
  },
  {
    nombre: 'l08-simulador', pestana: 2,
    zona: [{ t: 'Hoy tendrías' }, { t: /^La diferencia entre/ }], margen: 14,
    notas: [
      { t: 'Hoy tendrías', label: 'Mismo monto y misma fecha en cada activo, de mejor a peor' },
      { t: /^US\$ 1\.077/, label: 'Ganancia o pérdida en dólares y en porcentaje' },
      { t: /^La diferencia entre/, label: 'La conclusión en una línea: cuánto cambia elegir bien' },
    ],
  },
  {
    nombre: 'l09-metas', pestana: 3, anchoCompleto: true,
    zona: [{ t: 'Viaje a Brasil' }, { t: /Llegás en 13 meses/ }], margen: 16,
    notas: [
      { t: '62%', label: 'El avance de cada meta, cada una con su color' },
      { t: /Llegás en 5 meses/, label: 'La fecha en que se llega, con interés compuesto y el aporte de cada mes' },
    ],
  },
  {
    nombre: 'l10-diario', pestana: 4,
    zona: [{ t: /decisiones acertadas/ }, { t: /^Acertaste/ }], margen: 22, anchoCompleto: true,
    notas: [
      { t: /decisiones acertadas/, label: 'Cuántas decisiones salieron bien' },
      { t: 'Vendí', exacto: true, label: 'Anotar es rápido: compré o vendí, qué y por qué' },
      { t: /Bajó fuerte/, label: 'El motivo queda guardado tal como se escribió' },
      { t: /^Acertaste/, n: 0, label: 'Y la app dice si se acertó, comparando con el precio de hoy' },
    ],
  },
];

function locator(page, nota) {
  const loc = nota.s ? page.locator(nota.s) : page.getByText(nota.t, { exact: Boolean(nota.exacto) });
  return nota.n === -1 ? loc.last() : loc.nth(nota.n ?? 0);
}

async function rect(page, nota) {
  const handle = await locator(page, nota).elementHandle({ timeout: 4000 }).catch(() => null);
  if (!handle) return null;
  return handle.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
  });
}

const ANCHO_IMAGEN = 620;
const ANCHO_ETIQUETA = 360;

async function componer(browser, png, clip, notas, file) {
  const k = Math.min(1.6, ANCHO_IMAGEN / clip.width);
  const pad = 40;
  const imgW = clip.width * k;
  const imgH = clip.height * k;
  const lx = pad + imgW + 70;
  const W = Math.ceil(lx + ANCHO_ETIQUETA + pad);
  const pts = notas.map((n) => {
    const cx = n.x - clip.x;
    const cy = n.y - clip.y;
    let tx = cx + n.w + 8;
    let ty = cy + n.h / 2;
    if (n.en === 'arriba') [tx, ty] = [cx + n.w / 2, cy - 8];
    if (n.en === 'abajo') [tx, ty] = [cx + n.w / 2, cy + n.h + 8];
    if (n.en === 'centro') [tx, ty] = [cx + n.w / 2, cy + n.h / 2];
    tx = pad + Math.max(4, Math.min(clip.width - 4, tx)) * k;
    ty = pad + Math.max(4, Math.min(clip.height - 4, ty)) * k;
    return { label: n.label, color: n.alerta ? '#E8A317' : '#1FA35B', tx, ty };
  });
  // Numeradas de arriba hacia abajo, en el orden en que se leen.
  pts.sort((a, b) => a.ty - b.ty).forEach((p, i) => (p.i = i + 1));
  console.log(pts.map((p) => `    ${p.i}. ${p.label}`).join('\n'));
  const page = await browser.newPage({ viewport: { width: W, height: 400 }, deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><html><head><style>
    body{margin:0;width:${W}px;background:linear-gradient(135deg,#EEF8EA,#DDF1DF);font-family:Inter,system-ui,sans-serif;position:relative}
    img{position:absolute;left:${pad}px;top:${pad}px;width:${imgW}px;border-radius:18px;box-shadow:0 20px 50px rgba(20,83,45,.35),0 0 0 1px rgba(31,163,91,.45)}
    .tag{position:absolute;left:${lx}px;width:${ANCHO_ETIQUETA}px;box-sizing:border-box;display:flex;align-items:flex-start;gap:12px;padding:14px 18px;border-radius:20px;color:#fff;font-weight:600;font-size:22px;line-height:1.3;box-shadow:0 8px 20px rgba(15,23,42,.18)}
    .n{flex:none;width:32px;height:32px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:18px;font-weight:800}
    svg{position:absolute;left:0;top:0;overflow:visible}
  </style></head><body>
    <img src="data:image/png;base64,${png.toString('base64')}" />
    ${pts.map((p) => `<div class="tag" style="background:${p.color}"><span class="n" style="color:${p.color}">${p.i}</span><span>${p.label}</span></div>`).join('')}
    <svg id="flechas"></svg>
  </body></html>`);
  // Etiquetas apiladas a la altura de su punto, sin superponerse (con su alto real).
  await page.evaluate(({ pts, pad, imgH, lx }) => {
    const tags = [...document.querySelectorAll('.tag')];
    const orden = pts.map((p, i) => ({ ...p, el: tags[i] })).sort((a, b) => a.ty - b.ty);
    let piso = pad;
    for (const p of orden) {
      const h = p.el.offsetHeight;
      p.top = Math.max(piso, p.ty - h / 2);
      p.el.style.top = `${p.top}px`;
      p.sy = p.top + Math.min(h / 2, 30);
      piso = p.top + h + 16;
    }
    const H = Math.ceil(Math.max(pad * 2 + imgH, piso + pad - 16));
    document.body.style.height = `${H}px`;
    const svg = document.getElementById('flechas');
    svg.setAttribute('width', document.body.offsetWidth);
    svg.setAttribute('height', H);
    svg.innerHTML = orden
      .map((p) => {
        const sx = lx - 4;
        const mx = (sx + p.tx) / 2;
        return `<path d="M${sx},${p.sy} C${mx},${p.sy} ${mx},${p.ty} ${p.tx},${p.ty}" stroke="${p.color}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${p.tx}" cy="${p.ty}" r="9" fill="${p.color}" stroke="#fff" stroke-width="3"/>`;
      })
      .join('');
  }, { pts, pad, imgH, lx });
  const alto = await page.evaluate(() => document.body.offsetHeight);
  await page.setViewportSize({ width: W, height: alto });
  await page.screenshot({ path: file });
  await page.close();
}

const browser = await chromium.launch({ args: ['--lang=es-AR'] });
for (const cap of CAPTURAS) {
  if (SOLO && cap.nombre !== SOLO) continue;
  const ctx = await browser.newContext({ viewport: cap.viewport ?? CELULAR, deviceScaleFactor: 2, locale: 'es-AR' });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  if (!cap.sinLogin) {
    await page.getByText('Cuenta de demo').click();
    await page.getByText('Ingresar', { exact: true }).click();
    await page.waitForTimeout(800);
    if (cap.pestana) await page.getByRole('tab').nth(cap.pestana).click();
  }
  await page.waitForTimeout(cap.espera ?? 1500);
  if (cap.accion) {
    await cap.accion(page);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(700);
  }
  await page.evaluate(() => scrollTo(0, 0));
  let clip = cap.clip;
  if (cap.zona) {
    const rs = [];
    for (const z of cap.zona) {
      const r = await rect(page, z);
      if (!r) throw new Error(`${cap.nombre}: no encontré la zona ${z.s ?? z.t}`);
      rs.push(r);
    }
    const m = cap.margen ?? 16;
    const x = Math.min(...rs.map((r) => r.x)) - m;
    const y = Math.min(...rs.map((r) => r.y)) - m;
    const x2 = Math.max(...rs.map((r) => r.x + r.w)) + m;
    const y2 = Math.max(...rs.map((r) => r.y + r.h)) + m;
    clip = { x: Math.max(0, x), y: Math.max(0, y), width: Math.min(cap.ancho ?? Infinity, x2 - x), height: Math.min(cap.alto ?? Infinity, y2 - y) };
  }
  // Tarjetas que ocupan toda la pantalla: el recorte va de borde a borde para no cortarlas.
  if (cap.anchoCompleto) clip = { ...clip, x: 0, width: (cap.viewport ?? CELULAR).width };
  clip = { x: Math.round(clip.x), y: Math.round(clip.y), width: Math.round(clip.width), height: Math.round(clip.height) };
  const notas = [];
  for (const n of cap.notas) {
    const r = await rect(page, n);
    if (r) notas.push({ ...n, ...r });
    else console.warn('  sin elemento:', cap.nombre, n.label);
  }
  const png = await page.screenshot({ clip, fullPage: true });
  await componer(browser, png, clip, notas, join(OUT, `${cap.nombre}.png`));
  console.log('ok', cap.nombre, `${notas.length}/${cap.notas.length}`, `${clip.width}×${clip.height}`);
  await ctx.close();
}
await browser.close();
