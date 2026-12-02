import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from '@expo-google-fonts/montserrat';
import LoginScreen from './src/screens/LoginScreen';
import PortafolioScreen from './src/screens/PortafolioScreen';
import SenalesScreen from './src/screens/SenalesScreen';
import SimuladorScreen from './src/screens/SimuladorScreen';
import MetasScreen from './src/screens/MetasScreen';
import DiarioScreen from './src/screens/DiarioScreen';
import BarraPestanas, { Pestana } from './src/components/BarraPestanas';
import { SesionContext } from './src/sesion';
import { AlmacenProvider, usePersistente } from './src/almacen';
import { colors } from './src/theme';

const PANTALLAS: Record<Pestana, () => React.JSX.Element> = {
  inicio: PortafolioScreen,
  senales: SenalesScreen,
  simulador: SimuladorScreen,
  metas: MetasScreen,
  diario: DiarioScreen,
};

export default function App() {
  const [listo] = useFonts({ Montserrat_400Regular, Montserrat_500Medium, Montserrat_600SemiBold, Montserrat_700Bold });
  const [logueado, setLogueado] = useState(false);
  const [pestana, setPestana] = useState<Pestana>('inicio');
  const [discreto, setDiscreto] = usePersistente('discreto', false);

  if (!listo) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  if (!logueado) {
    return (
      <>
        <StatusBar style="light" />
        <LoginScreen onEntrar={() => setLogueado(true)} />
      </>
    );
  }

  const Pantalla = PANTALLAS[pestana];
  const salir = () => {
    setLogueado(false);
    setPestana('inicio');
  };

  return (
    <SesionContext.Provider value={{ discreto, setDiscreto, salir }}>
      <AlmacenProvider>
      <StatusBar style="light" />
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <Pantalla />
        <BarraPestanas activa={pestana} onCambiar={setPestana} />
      </View>
      </AlmacenProvider>
    </SesionContext.Provider>
  );
}
