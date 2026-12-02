import { useMemo, useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Encabezado from '../components/Encabezado';
import { useSesion } from '../sesion';
import LineChart from '../components/LineChart';
import { totalHistorial, valorActual, etiquetaTipo, Inversion } from '../data/demo';
import { useAlmacen } from '../almacen';
import { Ionicons } from '@expo/vector-icons';
import FormInversion from '../components/FormInversion';
import DetalleInversion from '../components/DetalleInversion';
import { colors, fonts, radius, TONOS } from '../theme';
import { usd, pct, OCULTO } from '../format';

const PERIODOS = [
  { label: '7D', dias: 7 },
  { label: '1M', dias: 30 },
  { label: '3M', dias: 90 },
];

export default function PortafolioScreen() {
  const [periodo, setPeriodo] = useState(30);
  const { discreto } = useSesion();
  const { inversiones, restaurarDemo } = useAlmacen();
  const [form, setForm] = useState(false);
  const [detalle, setDetalle] = useState<Inversion | null>(null);

  const porPlataforma = useMemo(() => {
    const m = new Map<string, number>();
    inversiones.forEach((i) => m.set(i.plataforma, (m.get(i.plataforma) ?? 0) + valorActual(i)));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [inversiones]);

  if (inversiones.length === 0) {
    return (
      <View style={[s.screen, s.content]}>
        <Encabezado titulo="Hola, Sofía" subtitulo="Todavía no cargaste inversiones" />
        <Pressable onPress={() => setForm(true)} style={s.cargar}>
          <Ionicons name="add" size={20} color={colors.bg} />
          <Text style={s.cargarText}>Cargar mi primera inversión</Text>
        </Pressable>
        <Pressable onPress={restaurarDemo} style={{ marginTop: 14, alignSelf: 'center' }}>
          <Text style={s.muted}>Volver a los datos de demo</Text>
        </Pressable>
        <FormInversion visible={form} onCerrar={() => setForm(false)} />
      </View>
    );
  }

  const total = totalHistorial(inversiones);
  const serie = total.slice(-periodo);
  const actual = total[total.length - 1];
  const invertido = inversiones.reduce((a, i) => a + i.invertidoUsd, 0);
  const ganancia = actual - invertido;
  // Si el período arranca antes de la primera inversión, se compara desde que hubo plata.
  const base = serie.find((v) => v > 0) ?? 1;
  const variacionPeriodo = ((serie[serie.length - 1] - base) / base) * 100;

  const monto = (n: number) => (discreto ? OCULTO : usd(n));

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Encabezado titulo="Hola, Sofía" subtitulo="Así vienen tus inversiones hoy" />

      <LinearGradient colors={[colors.forest, colors.surface]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.hero}>
        <Text style={s.label}>Patrimonio total</Text>
        <Text style={s.total}>{monto(actual)}</Text>
        <View style={s.row}>
          <Text style={[s.delta, { color: ganancia >= 0 ? colors.gain : colors.loss }]}>
            {discreto ? '' : `${ganancia >= 0 ? '+' : ''}${usd(ganancia)}  `}
            {pct((ganancia / invertido) * 100)}
          </Text>
          <Text style={s.muted}> desde que empezaste</Text>
        </View>
        <Text style={s.muted}>Invertido: {monto(invertido)} en {inversiones.length} inversiones</Text>

        <View style={s.chart}>
          <LineChart data={serie} color={variacionPeriodo >= 0 ? colors.lime : colors.loss} />
        </View>
        <View style={s.periodos}>
          {PERIODOS.map((p) => (
            <Pressable key={p.label} onPress={() => setPeriodo(p.dias)} style={[s.periodo, periodo === p.dias && s.periodoActivo]}>
              <Text style={[s.periodoText, periodo === p.dias && s.periodoTextActivo]}>{p.label}</Text>
            </Pressable>
          ))}
          <Text style={[s.periodoDelta, { color: variacionPeriodo >= 0 ? colors.gain : colors.loss }]}>{pct(variacionPeriodo)}</Text>
        </View>
      </LinearGradient>

      <Text style={s.section}>¿Dónde está tu dinero?</Text>
      <View style={s.card}>
        <View style={s.barra}>
          {porPlataforma.map(([p, v], i) => (
            <View key={p} style={{ flex: v, backgroundColor: TONOS[i % TONOS.length] }} />
          ))}
        </View>
        {porPlataforma.map(([p, v], i) => (
          <View key={p} style={s.leyenda}>
            <View style={[s.punto, { backgroundColor: TONOS[i % TONOS.length] }]} />
            <Text style={s.leyendaNombre}>{p}</Text>
            <Text style={s.leyendaPct}>{((v / actual) * 100).toFixed(1).replace('.', ',')}%</Text>
            <Text style={s.leyendaMonto}>{monto(v)}</Text>
          </View>
        ))}
      </View>

      <View style={s.seccionFila}>
        <Text style={[s.section, { marginTop: 0, marginBottom: 0 }]}>Tus inversiones</Text>
        <Pressable onPress={() => setForm(true)} style={s.agregar}>
          <Ionicons name="add" size={16} color={colors.bg} />
          <Text style={s.agregarText}>Cargar</Text>
        </Pressable>
      </View>
      {inversiones
        .slice()
        .sort((a, b) => valorActual(b) / b.invertidoUsd - valorActual(a) / a.invertidoUsd)
        .map((i) => (
          <FilaInversion key={i.id} inv={i} periodo={periodo} discreto={discreto} onPress={() => setDetalle(i)} />
        ))}
      <Text style={[s.muted, { textAlign: 'center', marginTop: 6 }]}>Tocá una inversión para actualizarla o borrarla</Text>

      <FormInversion visible={form} onCerrar={() => setForm(false)} />
      <DetalleInversion inv={detalle} onCerrar={() => setDetalle(null)} />
    </ScrollView>
  );
}

function FilaInversion({ inv, periodo, discreto, onPress }: { inv: Inversion; periodo: number; discreto: boolean; onPress: () => void }) {
  const actual = valorActual(inv);
  const rend = ((actual - inv.invertidoUsd) / inv.invertidoUsd) * 100;
  const color = rend >= 0 ? colors.gain : colors.loss;
  return (
    <Pressable onPress={onPress} style={s.fila}>
      <View style={s.avatar}>
        <Text style={s.avatarText}>{inv.simbolo.slice(0, 3)}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.filaNombre}>{inv.nombre}</Text>
        <Text style={s.muted}>
          {inv.plataforma} · {etiquetaTipo[inv.tipo]}
        </Text>
      </View>
      <View style={s.mini}>
        <LineChart data={inv.historial.slice(-periodo)} color={color} height={32} />
      </View>
      <View style={{ alignItems: 'flex-end', minWidth: 96 }}>
        <Text style={s.filaMonto}>{discreto ? OCULTO : usd(actual)}</Text>
        <Text style={[s.filaPct, { color }]}>{pct(rend)}</Text>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingTop: 48, paddingBottom: 24 },
  hero: { borderRadius: radius.lg, padding: 20, borderWidth: 1, borderColor: colors.border },
  label: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 13 },
  total: { color: colors.text, fontFamily: fonts.bold, fontSize: 34, marginVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', marginBottom: 4 },
  delta: { fontFamily: fonts.semibold, fontSize: 15 },
  muted: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 12 },
  chart: { marginTop: 16, marginHorizontal: -4 },
  periodos: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  periodo: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999 },
  periodoActivo: { backgroundColor: colors.lime },
  periodoText: { color: colors.textMuted, fontFamily: fonts.semibold, fontSize: 12 },
  periodoTextActivo: { color: colors.bg },
  periodoDelta: { marginLeft: 'auto', fontFamily: fonts.semibold, fontSize: 13 },
  seccionFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 28, marginBottom: 12 },
  agregar: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.lime, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  agregarText: { color: colors.bg, fontFamily: fonts.bold, fontSize: 12 },
  cargar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.lime, borderRadius: radius.md, height: 56, marginTop: 24 },
  cargarText: { color: colors.bg, fontFamily: fonts.bold, fontSize: 15 },
  section: { color: colors.text, fontFamily: fonts.semibold, fontSize: 17, marginTop: 28, marginBottom: 12 },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: 16, borderWidth: 1, borderColor: colors.border },
  barra: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2, marginBottom: 12 },
  leyenda: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  punto: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  leyendaNombre: { color: colors.text, fontFamily: fonts.medium, fontSize: 14, flex: 1 },
  leyendaPct: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 13, width: 56, textAlign: 'right' },
  leyendaMonto: { color: colors.text, fontFamily: fonts.semibold, fontSize: 13, width: 110, textAlign: 'right' },
  fila: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, padding: 12, marginBottom: 8, gap: 12, borderWidth: 1, borderColor: colors.border },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.lime, fontFamily: fonts.bold, fontSize: 11 },
  filaNombre: { color: colors.text, fontFamily: fonts.semibold, fontSize: 14 },
  mini: { width: 56 },
  filaMonto: { color: colors.text, fontFamily: fonts.semibold, fontSize: 14 },
  filaPct: { fontFamily: fonts.semibold, fontSize: 12, marginTop: 2 },
});
