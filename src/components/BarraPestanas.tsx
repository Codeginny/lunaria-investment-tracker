import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '../theme';

export type Pestana = 'inicio' | 'senales' | 'simulador' | 'metas' | 'diario';

const ITEMS: { id: Pestana; label: string; icono: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'inicio', label: 'Inicio', icono: 'pie-chart' },
  { id: 'senales', label: 'Señales', icono: 'pulse' },
  { id: 'simulador', label: '¿Y si…?', icono: 'time' },
  { id: 'metas', label: 'Metas', icono: 'flag' },
  { id: 'diario', label: 'Diario', icono: 'book' },
];

export default function BarraPestanas({ activa, onCambiar }: { activa: Pestana; onCambiar: (p: Pestana) => void }) {
  return (
    <View style={s.barra}>
      {ITEMS.map((it) => {
        const on = it.id === activa;
        return (
          <Pressable key={it.id} onPress={() => onCambiar(it.id)} style={s.item} accessibilityRole="tab" accessibilityState={{ selected: on }}>
            <View style={[s.pastilla, on && s.pastillaOn]}>
              <Ionicons name={on ? it.icono : (`${it.icono}-outline` as keyof typeof Ionicons.glyphMap)} size={20} color={on ? colors.bg : colors.textMuted} />
            </View>
            <Text style={[s.label, on && { color: colors.lime }]}>{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  barra: { flexDirection: 'row', backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8, paddingBottom: 14 },
  item: { flex: 1, alignItems: 'center', gap: 4 },
  pastilla: { width: 46, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  pastillaOn: { backgroundColor: colors.lime },
  label: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 11 },
});
