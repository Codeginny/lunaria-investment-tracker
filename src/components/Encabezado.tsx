import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Logo from './Logo';
import { useSesion } from '../sesion';
import { colors, fonts } from '../theme';

export default function Encabezado({ titulo, subtitulo }: { titulo: string; subtitulo?: string }) {
  const { discreto, setDiscreto, salir } = useSesion();
  return (
    <View style={s.wrap}>
      <View style={s.fila}>
        <View style={s.brand}>
          <Logo size={30} />
          <Text style={s.brandText}>LUNARIA</Text>
        </View>
        <View style={s.acciones}>
          <Pressable onPress={() => setDiscreto(!discreto)} style={s.icono} accessibilityLabel="Modo discreto">
            <Ionicons name={discreto ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.text} />
          </Pressable>
          <Pressable onPress={salir} style={s.icono} accessibilityLabel="Cerrar sesión">
            <Ionicons name="log-out-outline" size={18} color={colors.text} />
          </Pressable>
        </View>
      </View>
      <Text style={s.titulo}>{titulo}</Text>
      {!!subtitulo && <Text style={s.sub}>{subtitulo}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginBottom: 18 },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandText: { color: colors.text, fontFamily: fonts.bold, fontSize: 16, letterSpacing: 3 },
  acciones: { flexDirection: 'row', gap: 8 },
  icono: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  titulo: { color: colors.text, fontFamily: fonts.bold, fontSize: 24, marginTop: 18 },
  sub: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 13, marginTop: 4 },
});
