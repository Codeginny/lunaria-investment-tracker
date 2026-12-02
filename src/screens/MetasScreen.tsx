import { useState } from 'react';
import { ScrollView, View, Text, Pressable, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Encabezado from '../components/Encabezado';
import { useSesion } from '../sesion';
import { usePersistente } from '../almacen';
import { colors, fonts, radius, TONOS } from '../theme';
import { usd, OCULTO } from '../format';

interface Meta {
  id: number;
  nombre: string;
  objetivo: number;
  ahorrado: number;
  aporteMensual: number;
  rendimientoAnual: number; // %
}

const INICIALES: Meta[] = [
  { id: 1, nombre: 'Viaje a Brasil', objetivo: 3000, ahorrado: 1850, aporteMensual: 250, rendimientoAnual: 4 },
  { id: 2, nombre: 'Fondo de emergencia', objetivo: 6000, ahorrado: 2009, aporteMensual: 300, rendimientoAnual: 4 },
  { id: 3, nombre: 'Auto', objetivo: 15000, ahorrado: 4360, aporteMensual: 400, rendimientoAnual: 12 },
];

// Meses para llegar con aporte fijo y rendimiento compuesto mensual.
function mesesHasta(m: Meta): number {
  const r = m.rendimientoAnual / 100 / 12;
  let saldo = m.ahorrado;
  let meses = 0;
  while (saldo < m.objetivo && meses < 600) {
    saldo = saldo * (1 + r) + m.aporteMensual;
    meses++;
  }
  return meses;
}

function fechaEn(meses: number) {
  const d = new Date();
  d.setMonth(d.getMonth() + meses);
  return d.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
}

export default function MetasScreen() {
  const { discreto } = useSesion();
  const [metas, setMetas] = usePersistente('metas', INICIALES);
  const [form, setForm] = useState(false);
  const [nombre, setNombre] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [aporte, setAporte] = useState('');

  const monto = (n: number) => (discreto ? OCULTO : usd(n));

  const crear = () => {
    const obj = parseFloat(objetivo);
    const ap = parseFloat(aporte);
    if (!nombre || !obj || !ap) return;
    setMetas([...metas, { id: Date.now(), nombre, objetivo: obj, ahorrado: 0, aporteMensual: ap, rendimientoAnual: 4 }]);
    setNombre('');
    setObjetivo('');
    setAporte('');
    setForm(false);
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Encabezado titulo="Metas" subtitulo="Te digo cuándo llegás al ritmo que vas" />

      {metas.map((m, i) => {
        const avance = Math.min(1, m.ahorrado / m.objetivo);
        const meses = mesesHasta(m);
        const color = TONOS[i % TONOS.length];
        return (
          <View key={m.id} style={s.card}>
            <View style={s.fila}>
              <View style={[s.icono, { backgroundColor: color + '22' }]}>
                <Ionicons name="flag" size={18} color={color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.nombre}>{m.nombre}</Text>
                <Text style={s.muted}>
                  {monto(m.ahorrado)} de {monto(m.objetivo)}
                </Text>
              </View>
              <Text style={[s.porcentaje, { color }]}>{Math.round(avance * 100)}%</Text>
            </View>
            <View style={s.barra}>
              <View style={[s.relleno, { width: `${avance * 100}%`, backgroundColor: color }]} />
            </View>
            <View style={s.proyeccion}>
              <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
              <Text style={s.muted}>
                {meses === 0 ? '¡Meta cumplida!' : `Llegás en ${meses} ${meses === 1 ? 'mes' : 'meses'} (${fechaEn(meses)}) aportando ${monto(m.aporteMensual)}/mes`}
              </Text>
            </View>
          </View>
        );
      })}

      {form ? (
        <View style={s.card}>
          <TextInput value={nombre} onChangeText={setNombre} placeholder="Nombre de la meta" placeholderTextColor={colors.textMuted} style={s.input} />
          <TextInput value={objetivo} onChangeText={setObjetivo} placeholder="Monto objetivo (US$)" keyboardType="decimal-pad" placeholderTextColor={colors.textMuted} style={s.input} />
          <TextInput value={aporte} onChangeText={setAporte} placeholder="Aporte mensual (US$)" keyboardType="decimal-pad" placeholderTextColor={colors.textMuted} style={s.input} />
          <Pressable onPress={crear} style={s.boton}>
            <Text style={s.botonText}>Guardar meta</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable onPress={() => setForm(true)} style={s.nueva}>
          <Ionicons name="add" size={18} color={colors.lime} />
          <Text style={s.nuevaText}>Nueva meta</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingTop: 48, paddingBottom: 24 },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: colors.border },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icono: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  nombre: { color: colors.text, fontFamily: fonts.semibold, fontSize: 15 },
  muted: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 12, flexShrink: 1 },
  porcentaje: { fontFamily: fonts.bold, fontSize: 18 },
  barra: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceAlt, marginTop: 14, overflow: 'hidden' },
  relleno: { height: '100%', borderRadius: 4 },
  proyeccion: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  input: { backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, paddingHorizontal: 12, height: 44, color: colors.text, fontFamily: fonts.medium, marginBottom: 8 },
  boton: { backgroundColor: colors.lime, borderRadius: radius.sm, height: 46, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  botonText: { color: colors.bg, fontFamily: fonts.bold, fontSize: 15 },
  nueva: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.emerald, borderRadius: radius.md, height: 52 },
  nuevaText: { color: colors.lime, fontFamily: fonts.semibold, fontSize: 14 },
});
