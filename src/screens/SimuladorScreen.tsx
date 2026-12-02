import { useState } from 'react';
import { ScrollView, View, Text, Pressable, TextInput, StyleSheet } from 'react-native';
import Encabezado from '../components/Encabezado';
import LineChart from '../components/LineChart';
import { useAlmacen } from '../almacen';
import { monedasDemo } from '../data/mercado';
import { colors, fonts, radius, TONOS } from '../theme';
import { usd, pct } from '../format';


const HACE = [
  { label: '1 semana', dias: 7 },
  { label: '1 mes', dias: 30 },
  { label: '2 meses', dias: 60 },
  { label: '3 meses', dias: 89 },
];

export default function SimuladorScreen() {
  const { inversiones } = useAlmacen();
  // Activos para simular: cripto + lo del portafolio que tenga historia completa (sin duplicar).
  const ACTIVOS = [
    ...monedasDemo.map((m) => ({ simbolo: m.simbolo, nombre: m.nombre, historial: m.historial })),
    ...inversiones
      .filter((i) => i.tipo !== 'cripto' && i.historial[0] > 0 && !monedasDemo.some((m) => m.simbolo === i.simbolo))
      .map((i) => ({ simbolo: i.simbolo, nombre: i.nombre, historial: i.historial })),
  ];
  const [elegidos, setElegidos] = useState<string[]>(['BTC', 'AAPL', 'PF']);
  const [monto, setMonto] = useState('1000');
  const [dias, setDias] = useState(60);

  const capital = parseFloat(monto.replace(',', '.')) || 0;
  const resultados = ACTIVOS.filter((a) => elegidos.includes(a.simbolo))
    .map((a) => {
      const tramo = a.historial.slice(-(dias + 1));
      const factor = tramo[tramo.length - 1] / tramo[0];
      return { ...a, tramo, final: capital * factor, rend: (factor - 1) * 100 };
    })
    .sort((x, y) => y.final - x.final);

  const alternar = (sim: string) =>
    setElegidos(elegidos.includes(sim) ? elegidos.filter((e) => e !== sim) : [...elegidos, sim].slice(-4));

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Encabezado titulo="¿Y si hubiera…?" subtitulo="Compará qué habría pasado con tu dinero en cada inversión" />

      <View style={s.card}>
        <Text style={s.label}>Si hubiera puesto</Text>
        <TextInput value={monto} onChangeText={setMonto} keyboardType="decimal-pad" style={s.monto} />
        <Text style={s.label}>Hace</Text>
        <View style={s.chips}>
          {HACE.map((h) => (
            <Pressable key={h.dias} onPress={() => setDias(h.dias)} style={[s.chip, dias === h.dias && s.chipOn]}>
              <Text style={[s.chipText, dias === h.dias && s.chipTextOn]}>{h.label}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={s.label}>En (hasta 4)</Text>
        <View style={s.chips}>
          {ACTIVOS.map((a) => {
            const on = elegidos.includes(a.simbolo);
            return (
              <Pressable key={a.simbolo} onPress={() => alternar(a.simbolo)} style={[s.chip, on && s.chipOn]}>
                <Text style={[s.chipText, on && s.chipTextOn]}>{a.simbolo}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Text style={s.section}>Hoy tendrías</Text>
      {resultados.map((r, i) => {
        const color = TONOS[i % TONOS.length];
        return (
          <View key={r.simbolo} style={[s.resultado, { borderLeftColor: color }]}>
            <View style={s.fila}>
              <View style={{ flex: 1 }}>
                <Text style={s.nombre}>{r.nombre}</Text>
                <Text style={[s.rend, { color: r.rend >= 0 ? colors.gain : colors.loss }]}>
                  {r.rend >= 0 ? 'Ganarías ' : 'Perderías '}
                  {usd(Math.abs(r.final - capital))} ({pct(r.rend)})
                </Text>
              </View>
              <Text style={s.final}>{usd(r.final)}</Text>
            </View>
            <LineChart data={r.tramo} color={color} height={60} />
          </View>
        );
      })}

      {resultados.length > 1 && (
        <Text style={s.conclusion}>
          La diferencia entre la mejor y la peor opción es de{' '}
          <Text style={{ color: colors.lime }}>{usd(resultados[0].final - resultados[resultados.length - 1].final)}</Text>.
        </Text>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingTop: 48, paddingBottom: 24 },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: 16, borderWidth: 1, borderColor: colors.border },
  label: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 12, marginTop: 8, marginBottom: 8 },
  monto: { color: colors.text, fontFamily: fonts.bold, fontSize: 30, borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: colors.border },
  chipOn: { backgroundColor: colors.lime, borderColor: colors.lime },
  chipText: { color: colors.textMuted, fontFamily: fonts.semibold, fontSize: 12 },
  chipTextOn: { color: colors.bg },
  section: { color: colors.text, fontFamily: fonts.semibold, fontSize: 17, marginTop: 22, marginBottom: 10 },
  resultado: { backgroundColor: colors.surface, borderRadius: radius.md, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border, borderLeftWidth: 4 },
  fila: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  nombre: { color: colors.text, fontFamily: fonts.semibold, fontSize: 14 },
  rend: { fontFamily: fonts.medium, fontSize: 12, marginTop: 2 },
  final: { color: colors.text, fontFamily: fonts.bold, fontSize: 16 },
  conclusion: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 13, marginTop: 8, lineHeight: 19 },
});
