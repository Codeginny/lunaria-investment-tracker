import { useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Encabezado from '../components/Encabezado';
import { usePersistente } from '../almacen';
import LineChart from '../components/LineChart';
import { monedasDemo, precioEnVivo, senal, faseLunar, Moneda, Senal } from '../data/mercado';
import { colors, fonts, radius } from '../theme';
import { pct } from '../format';

const COLOR_SENAL: Record<Senal, string> = { comprar: colors.lime, vender: colors.loss, mantener: '#A78BFA' };
const TEXTO_SENAL: Record<Senal, string> = { comprar: 'Zona de compra', vender: 'Zona de venta', mantener: 'Mantener' };

interface Alerta {
  simbolo: string;
  precio: number;
  cuando: 'sube' | 'baja';
}

const precio = (n: number) => 'US$ ' + n.toLocaleString('es-AR', { maximumFractionDigits: n < 10 ? 4 : 2 });

export default function SenalesScreen() {
  const [monedas, setMonedas] = useState<Moneda[]>(monedasDemo);
  const [enVivo, setEnVivo] = useState(false);
  const [abierta, setAbierta] = useState<string | null>('BTC');
  const [alertas, setAlertas] = usePersistente<Alerta[]>('alertas', [{ simbolo: 'BTC', precio: 100000, cuando: 'sube' }]);
  const [objetivo, setObjetivo] = useState('');

  useEffect(() => {
    precioEnVivo(monedasDemo.map((m) => m.id))
      .then((vivos) => {
        // Reescala la serie de demo para que termine en el precio real.
        setMonedas(
          monedasDemo.map((m) => {
            const real = vivos[m.id];
            if (!real) return m;
            const f = real / m.historial[m.historial.length - 1];
            return { ...m, historial: m.historial.map((v) => v * f) };
          }),
        );
        setEnVivo(true);
      })
      .catch(() => setEnVivo(false));
  }, []);

  const agregarAlerta = (m: Moneda) => {
    const valor = parseFloat(objetivo.replace(',', '.'));
    if (!valor) return;
    const actual = m.historial[m.historial.length - 1];
    setAlertas([...alertas, { simbolo: m.simbolo, precio: valor, cuando: valor > actual ? 'sube' : 'baja' }]);
    setObjetivo('');
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Encabezado titulo="Señales cripto" subtitulo="Cuándo conviene comprar o vender, explicado simple" />

      <View style={s.estado}>
        <View style={[s.punto, { backgroundColor: enVivo ? colors.lime : colors.textMuted }]} />
        <Text style={s.muted}>{enVivo ? 'Precios en vivo (CoinGecko)' : 'Precios de demo (sin conexión)'}</Text>
      </View>

      {monedas.map((m) => {
        const actual = m.historial[m.historial.length - 1];
        const var7 = ((actual - m.historial[m.historial.length - 8]) / m.historial[m.historial.length - 8]) * 100;
        const sg = senal(m.historial);
        const luna = faseLunar(m.historial);
        const open = abierta === m.simbolo;
        return (
          <Pressable key={m.id} onPress={() => setAbierta(open ? null : m.simbolo)} style={s.card}>
            <View style={s.fila}>
              <View style={s.avatar}>
                <Text style={s.avatarText}>{m.simbolo}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.nombre}>{m.nombre}</Text>
                <Text style={s.muted}>{precio(actual)}  ·  <Text style={{ color: var7 >= 0 ? colors.gain : colors.loss }}>{pct(var7)} 7d</Text></Text>
              </View>
              <View style={[s.badge, { borderColor: COLOR_SENAL[sg.tipo] }]}>
                <Text style={[s.badgeText, { color: COLOR_SENAL[sg.tipo] }]}>{TEXTO_SENAL[sg.tipo]}</Text>
              </View>
            </View>

            {open && (
              <View style={{ marginTop: 14 }}>
                <LineChart data={m.historial.slice(-30)} color={COLOR_SENAL[sg.tipo]} height={110} />
                <View style={s.dato}>
                  <Ionicons name="analytics" size={16} color={COLOR_SENAL[sg.tipo]} />
                  <Text style={s.datoText}>{sg.motivo}</Text>
                </View>
                <View style={s.dato}>
                  <Ionicons name={luna.icono as any} size={16} color="#E5E7EB" />
                  <Text style={s.datoText}>{luna.texto}</Text>
                </View>
                <View style={s.rsi}>
                  <View style={[s.rsiMarca, { left: `${Math.min(98, sg.rsi)}%` }]} />
                </View>
                <View style={s.rsiLeyenda}>
                  <Text style={s.mini}>Sobreventa</Text>
                  <Text style={s.mini}>RSI {sg.rsi.toFixed(0)}</Text>
                  <Text style={s.mini}>Sobrecompra</Text>
                </View>

                <View style={s.alertaForm}>
                  <TextInput value={objetivo} onChangeText={setObjetivo} placeholder="Avisame si llega a… (US$)" placeholderTextColor={colors.textMuted} keyboardType="decimal-pad" style={s.input} />
                  <Pressable onPress={() => agregarAlerta(m)} style={s.boton}>
                    <Ionicons name="notifications" size={16} color={colors.bg} />
                  </Pressable>
                </View>
              </View>
            )}
          </Pressable>
        );
      })}

      <Text style={s.section}>Tus alertas de precio</Text>
      {alertas.map((a, i) => (
        <View key={i} style={s.alerta}>
          <Ionicons name={a.cuando === 'sube' ? 'trending-up' : 'trending-down'} size={18} color={a.cuando === 'sube' ? colors.lime : colors.loss} />
          <Text style={s.datoText}>
            {a.simbolo} {a.cuando === 'sube' ? 'sube a' : 'baja a'} {precio(a.precio)}
          </Text>
          <Pressable onPress={() => setAlertas(alertas.filter((_, j) => j !== i))} style={{ marginLeft: 'auto' }}>
            <Ionicons name="close" size={18} color={colors.textMuted} />
          </Pressable>
        </View>
      ))}

      <Text style={s.aviso}>Las señales son indicadores técnicos informativos, no un consejo financiero. Decidí siempre con tu propio criterio.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingTop: 48, paddingBottom: 24 },
  estado: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  punto: { width: 8, height: 8, borderRadius: 4 },
  muted: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 12 },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.lime, fontFamily: fonts.bold, fontSize: 10 },
  nombre: { color: colors.text, fontFamily: fonts.semibold, fontSize: 15 },
  badge: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontFamily: fonts.semibold, fontSize: 11 },
  dato: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  datoText: { color: colors.text, fontFamily: fonts.medium, fontSize: 13, flexShrink: 1 },
  rsi: { height: 6, borderRadius: 3, marginTop: 14, backgroundColor: colors.surfaceAlt, borderLeftWidth: 60, borderLeftColor: colors.lime, borderRightWidth: 60, borderRightColor: colors.loss },
  rsiMarca: { position: 'absolute', top: -4, width: 4, height: 14, borderRadius: 2, backgroundColor: colors.text },
  rsiLeyenda: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  mini: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 10 },
  alertaForm: { flexDirection: 'row', gap: 8, marginTop: 14 },
  input: { flex: 1, backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, paddingHorizontal: 12, height: 42, color: colors.text, fontFamily: fonts.medium },
  boton: { width: 42, height: 42, borderRadius: radius.sm, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' },
  section: { color: colors.text, fontFamily: fonts.semibold, fontSize: 17, marginTop: 20, marginBottom: 10 },
  alerta: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderRadius: radius.sm, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
  aviso: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 11, marginTop: 16, lineHeight: 16 },
});
