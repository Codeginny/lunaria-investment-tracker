import { createContext, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { inversiones as demo, Inversion, Tipo } from './data/demo';

// Estado que se guarda en el teléfono. Arranca con el valor inicial y,
// cuando termina de leer lo guardado, lo reemplaza.
export function usePersistente<T>(clave: string, inicial: T) {
  const [valor, setValor] = useState<T>(inicial);
  const cargado = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem('lunaria:' + clave)
      .then((txt) => {
        if (txt) setValor(JSON.parse(txt));
      })
      .catch(() => {})
      .finally(() => {
        cargado.current = true;
      });
  }, [clave]);

  useEffect(() => {
    if (cargado.current) AsyncStorage.setItem('lunaria:' + clave, JSON.stringify(valor)).catch(() => {});
  }, [clave, valor]);

  return [valor, setValor] as const;
}

export interface NuevaInversion {
  nombre: string;
  simbolo: string;
  tipo: Tipo;
  plataforma: string;
  invertidoUsd: number;
  valorActualUsd: number;
  fechaInicio: string; // AAAA-MM-DD
}

const DIAS = 90;

// Sin precios históricos reales, se arma una curva lineal desde la fecha de
// inicio hasta hoy; antes de esa fecha la inversión no existía (vale 0).
function historialEstimado(n: NuevaInversion): number[] {
  const inicio = new Date(n.fechaInicio + 'T00:00:00').getTime();
  const hoy = Date.now();
  const diasDesdeInicio = Math.max(0, Math.round((hoy - inicio) / 86400000));
  return Array.from({ length: DIAS }, (_, i) => {
    const diasAtras = DIAS - 1 - i;
    if (diasAtras > diasDesdeInicio) return 0;
    if (diasDesdeInicio === 0) return n.valorActualUsd;
    const avance = 1 - diasAtras / diasDesdeInicio;
    return n.invertidoUsd + (n.valorActualUsd - n.invertidoUsd) * avance;
  });
}

interface Almacen {
  inversiones: Inversion[];
  agregar: (n: NuevaInversion) => void;
  actualizarValor: (id: string, valorUsd: number) => void;
  borrar: (id: string) => void;
  restaurarDemo: () => void;
}

const AlmacenContext = createContext<Almacen | null>(null);

export function AlmacenProvider({ children }: { children: React.ReactNode }) {
  const [inversiones, setInversiones] = usePersistente<Inversion[]>('inversiones', demo);

  const agregar = (n: NuevaInversion) =>
    setInversiones((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        nombre: n.nombre,
        simbolo: n.simbolo.toUpperCase(),
        tipo: n.tipo,
        plataforma: n.plataforma,
        invertidoUsd: n.invertidoUsd,
        fechaInicio: n.fechaInicio,
        historial: historialEstimado(n),
      },
    ]);

  // Al cargar un valor nuevo se escala sólo el último día: el pasado queda igual.
  const actualizarValor = (id: string, valorUsd: number) =>
    setInversiones((prev) =>
      prev.map((i) => (i.id === id ? { ...i, historial: [...i.historial.slice(0, -1), valorUsd] } : i)),
    );

  const borrar = (id: string) => setInversiones((prev) => prev.filter((i) => i.id !== id));

  return (
    <AlmacenContext.Provider value={{ inversiones, agregar, actualizarValor, borrar, restaurarDemo: () => setInversiones(demo) }}>
      {children}
    </AlmacenContext.Provider>
  );
}

export function useAlmacen() {
  const a = useContext(AlmacenContext);
  if (!a) throw new Error('useAlmacen fuera de AlmacenProvider');
  return a;
}
