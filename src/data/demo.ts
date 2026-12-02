// Datos de demo: 8 inversiones repartidas en distintas apps.
export type Tipo = 'cripto' | 'accion' | 'cedear' | 'plazo_fijo' | 'fci' | 'dolares';

export interface Inversion {
  id: string;
  nombre: string;
  simbolo: string;
  tipo: Tipo;
  plataforma: string;
  invertidoUsd: number;
  fechaInicio: string;
  // Valor en USD de los últimos 90 días, el último es el actual.
  historial: number[];
}

// Serie pseudoaleatoria reproducible para que la demo sea siempre igual.
export function serie(inicio: number, fin: number, volatilidad: number, semilla: number): number[] {
  let s = semilla;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280 - 0.5;
  };
  const dias = 90;
  const out: number[] = [];
  let ruido = 0;
  for (let i = 0; i < dias; i++) {
    ruido = ruido * 0.85 + rand() * volatilidad;
    const base = inicio + ((fin - inicio) * i) / (dias - 1);
    out.push(Math.max(1, base * (1 + ruido)));
  }
  out[dias - 1] = fin;
  return out;
}

export const inversiones: Inversion[] = [
  { id: '1', nombre: 'Bitcoin', simbolo: 'BTC', tipo: 'cripto', plataforma: 'Binance', invertidoUsd: 1800, fechaInicio: '2026-03-12', historial: serie(1900, 2460, 0.08, 7) },
  { id: '2', nombre: 'Ethereum', simbolo: 'ETH', tipo: 'cripto', plataforma: 'Binance', invertidoUsd: 900, fechaInicio: '2026-05-02', historial: serie(980, 812, 0.1, 13) },
  { id: '3', nombre: 'Solana', simbolo: 'SOL', tipo: 'cripto', plataforma: 'Lemon', invertidoUsd: 400, fechaInicio: '2026-07-20', historial: serie(410, 585, 0.14, 21) },
  { id: '4', nombre: 'CEDEAR Apple', simbolo: 'AAPL', tipo: 'cedear', plataforma: 'Cocos', invertidoUsd: 650, fechaInicio: '2026-02-01', historial: serie(690, 742, 0.04, 5) },
  { id: '5', nombre: 'YPF', simbolo: 'YPFD', tipo: 'accion', plataforma: 'IOL', invertidoUsd: 500, fechaInicio: '2026-04-15', historial: serie(530, 611, 0.06, 33) },
  { id: '6', nombre: 'Plazo fijo', simbolo: 'PF', tipo: 'plazo_fijo', plataforma: 'Banco Nación', invertidoUsd: 1200, fechaInicio: '2026-10-01', historial: serie(1200, 1238, 0.003, 2) },
  { id: '7', nombre: 'FCI Money Market', simbolo: 'FCI', tipo: 'fci', plataforma: 'Mercado Pago', invertidoUsd: 700, fechaInicio: '2026-01-10', historial: serie(745, 771, 0.004, 9) },
  { id: '8', nombre: 'Dólares ahorro', simbolo: 'USD', tipo: 'dolares', plataforma: 'Efectivo', invertidoUsd: 1000, fechaInicio: '2025-11-30', historial: serie(1000, 1000, 0, 1) },
];

export const valorActual = (i: Inversion) => i.historial[i.historial.length - 1];

export function totalHistorial(lista: Inversion[]): number[] {
  const n = lista[0].historial.length;
  return Array.from({ length: n }, (_, d) => lista.reduce((acc, i) => acc + i.historial[d], 0));
}

export const etiquetaTipo: Record<Tipo, string> = {
  cripto: 'Cripto',
  accion: 'Acción',
  cedear: 'CEDEAR',
  plazo_fijo: 'Plazo fijo',
  fci: 'FCI',
  dolares: 'Dólares',
};
