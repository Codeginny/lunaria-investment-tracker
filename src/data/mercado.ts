import { serie } from './demo';

export interface Moneda {
  id: string; // id de CoinGecko
  simbolo: string;
  nombre: string;
  historial: number[]; // 90 días de precios en USD
}

// Precios base de demo; si hay conexión se reemplaza el último por el real.
export const monedasDemo: Moneda[] = [
  { id: 'bitcoin', simbolo: 'BTC', nombre: 'Bitcoin', historial: serie(88000, 97500, 0.06, 7) },
  { id: 'ethereum', simbolo: 'ETH', nombre: 'Ethereum', historial: serie(3900, 3150, 0.08, 13) },
  { id: 'solana', simbolo: 'SOL', nombre: 'Solana', historial: serie(150, 212, 0.1, 21) },
  { id: 'cardano', simbolo: 'ADA', nombre: 'Cardano', historial: serie(0.92, 0.71, 0.09, 44) },
  { id: 'ripple', simbolo: 'XRP', nombre: 'XRP', historial: serie(2.1, 2.35, 0.07, 18) },
  { id: 'dogecoin', simbolo: 'DOGE', nombre: 'Dogecoin', historial: serie(0.22, 0.19, 0.12, 61) },
];

export async function precioEnVivo(ids: string[]): Promise<Record<string, number>> {
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids.join(',')}&vs_currencies=usd`;
  const r = await fetch(url);
  if (!r.ok) throw new Error('sin precios');
  const json = await r.json();
  return Object.fromEntries(Object.entries(json).map(([k, v]: [string, any]) => [k, v.usd]));
}

// RSI de 14 períodos (Wilder simplificado).
export function rsi(datos: number[], periodo = 14): number {
  const ult = datos.slice(-(periodo + 1));
  let sube = 0;
  let baja = 0;
  for (let i = 1; i < ult.length; i++) {
    const d = ult[i] - ult[i - 1];
    if (d > 0) sube += d;
    else baja -= d;
  }
  if (baja === 0) return 100;
  return 100 - 100 / (1 + sube / baja);
}

export const media = (datos: number[], n: number) => datos.slice(-n).reduce((a, b) => a + b, 0) / n;

export type Senal = 'comprar' | 'vender' | 'mantener';

export function senal(datos: number[]): { tipo: Senal; motivo: string; rsi: number } {
  const r = rsi(datos);
  const corta = media(datos, 7);
  const larga = media(datos, 25);
  if (r < 35) return { tipo: 'comprar', motivo: `RSI ${r.toFixed(0)}: sobreventa, suele rebotar`, rsi: r };
  if (r > 68) return { tipo: 'vender', motivo: `RSI ${r.toFixed(0)}: sobrecompra, conviene tomar ganancia`, rsi: r };
  if (corta > larga * 1.02) return { tipo: 'comprar', motivo: 'La media de 7 días cruzó arriba de la de 25', rsi: r };
  if (corta < larga * 0.98) return { tipo: 'vender', motivo: 'La media de 7 días cayó debajo de la de 25', rsi: r };
  return { tipo: 'mantener', motivo: 'Sin tendencia clara: esperá', rsi: r };
}

// Ciclo lunar del mercado: dónde está el precio dentro del rango de 30 días y hacia dónde va.
export type Fase = 'nueva' | 'creciente' | 'llena' | 'menguante';

export function faseLunar(datos: number[]): { fase: Fase; texto: string; icono: string } {
  const ult = datos.slice(-30);
  const min = Math.min(...ult);
  const max = Math.max(...ult);
  const pos = (ult[ult.length - 1] - min) / (max - min || 1);
  const subiendo = media(datos, 5) > media(datos, 15);
  if (pos > 0.8) return { fase: 'llena', texto: 'Luna llena: cerca del máximo del mes', icono: 'ellipse' };
  if (pos < 0.2) return { fase: 'nueva', texto: 'Luna nueva: cerca del mínimo del mes', icono: 'ellipse-outline' };
  return subiendo
    ? { fase: 'creciente', texto: 'Creciente: el precio viene subiendo', icono: 'moon' }
    : { fase: 'menguante', texto: 'Menguante: el precio viene bajando', icono: 'moon-outline' };
}
