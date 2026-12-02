// Portada 808×632 para el portfolio y Behance: tres celulares con pantallas reales de la app
// sobre una escena propia de la marca (media luna con brillo y gráfica que sube).
// Uso: con la app corriendo en :8099, `node scripts/portada.mjs [archivo-salida]`.
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { chromium } from '@playwright/test';

const BASE = process.env.BASE_URL ?? 'http://localhost:8099';
const OUT = process.argv[2] ?? 'docs/portada/portada.jpg';
mkdirSync(dirname(OUT), { recursive: true });

const browser = await chromium.launch({ args: ['--lang=es-AR'] });

async function pantalla(pestana, accion) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-AR' });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.getByText('Cuenta de demo').click();
  await page.getByText('Ingresar', { exact: true }).click();
  await page.waitForTimeout(800);
  await page.getByRole('tab').nth(pestana).click();
  await page.waitForTimeout(2000);
  if (accion) await accion(page);
  const png = await page.screenshot();
  await ctx.close();
  return `data:image/png;base64,${png.toString('base64')}`;
}

const inicio = await pantalla(0);
const senales = await pantalla(1);
const metas = await pantalla(3);

const logo = `<svg viewBox="0 0 64 64" width="54" height="54"><defs><linearGradient id="l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8BE04E"/><stop offset="1" stop-color="#1FA35B"/></linearGradient></defs><path d="M40 8a26 26 0 1 0 16 46A22 22 0 1 1 40 8z" fill="url(#l)"/><rect x="30" y="40" width="5" height="10" rx="1.5" fill="#8BE04E"/><rect x="38" y="33" width="5" height="17" rx="1.5" fill="#8BE04E"/><rect x="46" y="25" width="5" height="25" rx="1.5" fill="#8BE04E"/><path d="M24 40 L40 26 L46 30 L58 14" stroke="#2F7BF5" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M51 13 L59 12 L58 20 Z" fill="#2F7BF5"/></svg>`;

// Celular tipo Android: marco de titanio, cámara perforada y proporción 19,5:9.
const celular = (src, cls) => `<div class="tel ${cls}"><div class="vidrio"><img src="${src}"/><div class="camara"></div></div></div>`;

const page = await browser.newPage({ viewport: { width: 808, height: 632 }, deviceScaleFactor: 2 });
await page.setContent(`<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box}
  body{margin:0;width:808px;height:632px;overflow:hidden;position:relative;font-family:Montserrat,sans-serif;
    background:radial-gradient(120% 90% at 85% 10%,#173d26 0%,#0d1a12 45%,#070b09 100%)}
  .luna{position:absolute;right:-230px;top:-170px;width:520px;height:520px;border-radius:50%;
    box-shadow:-46px 34px 0 0 #8BE04E, -46px 34px 90px 10px rgba(139,224,78,.45);opacity:.9}
  .estrellas{position:absolute;inset:0;background-image:radial-gradient(1.4px 1.4px at 12% 22%,#fff8,transparent),radial-gradient(1px 1px at 30% 8%,#fff6,transparent),radial-gradient(1.2px 1.2px at 58% 16%,#fff7,transparent),radial-gradient(1px 1px at 46% 40%,#fff4,transparent),radial-gradient(1.3px 1.3px at 8% 60%,#fff5,transparent),radial-gradient(1px 1px at 92% 70%,#fff5,transparent)}
  svg.curva{position:absolute;left:0;top:0}
  .marca{position:absolute;left:36px;top:30px;display:flex;align-items:center;gap:14px;z-index:5}
  .marca h1{margin:0;color:#F2F5F3;font-size:34px;font-weight:800;letter-spacing:7px;line-height:1}
  .marca p{margin:6px 0 0;color:#8BE04E;font-size:12px;font-weight:700;letter-spacing:3px}
  .pill{position:absolute;right:36px;top:40px;z-index:5;background:#8BE04E;color:#0B0F0D;font-weight:800;font-size:13px;letter-spacing:1.5px;padding:11px 20px;border-radius:999px;box-shadow:0 8px 24px rgba(139,224,78,.35)}
  .tel{position:absolute;width:250px;height:541px;border-radius:44px;padding:7px;
    background:linear-gradient(145deg,#6b6f73,#2a2d30 30%,#8a8e92 55%,#2a2d30 80%,#55595c);
    box-shadow:0 30px 60px rgba(0,0,0,.6),inset 0 0 0 1px rgba(255,255,255,.18)}
  .vidrio{position:relative;width:100%;height:100%;border-radius:38px;overflow:hidden;background:#000}
  .vidrio img{width:100%;height:100%;object-fit:cover;object-position:top}
  .camara{position:absolute;top:12px;left:50%;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#050505;box-shadow:inset 0 0 0 2px #1b1b1b}
  .izq{left:40px;top:150px;transform:rotate(-7deg);filter:brightness(.82)}
  .der{right:40px;top:150px;transform:rotate(7deg);filter:brightness(.82)}
  .centro{left:279px;top:112px;z-index:3;box-shadow:0 40px 80px rgba(0,0,0,.7),0 0 60px rgba(139,224,78,.18),inset 0 0 0 1px rgba(255,255,255,.2)}
</style></head><body>
  <div class="estrellas"></div>
  <div class="luna"></div>
  <svg class="curva" width="808" height="632"><path d="M-10 560 C150 540 200 470 300 480 S470 380 560 330 S720 200 820 150" stroke="#2F7BF5" stroke-width="3" fill="none" opacity=".55"/></svg>
  <div class="marca">${logo}<div><h1>LUNARIA</h1><p>TU DINERO, EN UN SOLO LUGAR</p></div></div>
  <div class="pill">APP ANDROID</div>
  ${celular(senales, 'izq')}
  ${celular(metas, 'der')}
  ${celular(inicio, 'centro')}
</body></html>`);
await page.waitForTimeout(1200);
await page.screenshot({ path: OUT, type: 'jpeg', quality: 92 });
await browser.close();
console.log('ok', OUT);
