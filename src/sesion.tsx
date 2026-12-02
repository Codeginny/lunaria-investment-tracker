import { createContext, useContext } from 'react';

interface Sesion {
  discreto: boolean;
  setDiscreto: (v: boolean) => void;
  salir: () => void;
}

export const SesionContext = createContext<Sesion>({ discreto: false, setDiscreto: () => {}, salir: () => {} });
export const useSesion = () => useContext(SesionContext);
