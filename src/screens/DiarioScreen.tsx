import { useState } from 'react';
import { ScrollView, View, Text, Pressable, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Encabezado from '../components/Encabezado';
import { Inversion, valorActual } from '../data/demo';
import { useAlmacen, usePersistente } from '../almacen';
import { colors, fonts, radius } from '../theme';
import { pct } from '../format';

interface Entrada {
  id: number;
  fecha: string;
  simbolo: string;
  accion: 'compra' | 'venta';
  motivo: string;
  diasAtras?: number; // entradas de demo: días hacia atrás en el historial
  creada?: number; // entradas nuevas: fecha en milisegundos
  precioEntonces?: number;
}

const INICIALES: Entrada[] = [
  { id: 1, fecha: '2 sep', simbolo: 'BTC', accion: 'compra', motivo: 'Bajó fuerte y el RSI marcaba sobreventa', diasAtras: 85 },
  { id: 2, fecha: '28 sep', simbolo: 'ETH', accion: 'compra', motivo: 'Lo recomendaron en un video', diasAtras: 60 },
  { id: 3, fecha: '15 oct', simbolo: 'AAPL', accion: 'venta', motivo: 'Necesitaba liquidez para el plazo fijo', diasAtras: 45 },
  { id: 4, fecha: '3 nov', simbolo: 'SOL', accion: 'compra', motivo: 'Tendencia alcista clara, media de 7 arriba de la de 25', diasAtras: 28 },
];

const diasDesde = (e: Entrada) => (e.creada ? Math.floor((Date.now() - e.creada) / 86400000) : e.diasAtras ?? 0);

// Si compraste, acertaste si subió; si vendiste, acertaste si bajó.
// Devuelve null si todavía no pasó tiempo o si la inversión ya no está.
function resultado(e: Entrada, inversiones: Inversion[]) {
  const inv = inversiones.find((i) => i.simbolo === e.simbolo);
  const dias = diasDesde(e);
  if (!inv || dias === 0) return null;
  const antes = e.precioEntonces ?? inv.historial[inv.historial.length - 1 - Math.min(dias, inv.historial.length - 1)];
  if (!antes) return null;
  const variacion = ((valorActual(inv) - antes) / antes) * 100;
  const acierto = e.accion === 'compra' ? variacion > 0 : variacion < 0;
  return { variacion, acierto };
}

export default function DiarioScreen() {
  const { inversiones } = useAlmacen();
  const [entradas, setEntradas] = usePersistente('diario', INICIALES);
  const [simbolo, setSimbolo] = useState('BTC');
  const [accion, setAccion] = useState<'compra' | 'venta'>('compra');
  const [motivo, setMotivo] = useState('');

  const evaluadas = entradas.map((e) => resultado(e, inversiones)).filter((r) => r !== null);
  const aciertos = evaluadas.filter((r) => r!.acierto).length;
  const evaluables = evaluadas.length;

  const guardar = () => {
    if (!motivo.trim()) return;
    const fecha = new Date().toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
    const inv = inversiones.find((i) => i.simbolo === simbolo);
    setEntradas([{ id: Date.now(), fecha, simbolo, accion, motivo: motivo.trim(), creada: Date.now(), precioEntonces: inv ? valorActual(inv) : undefined }, ...entradas]);
    setMotivo('');
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Encabezado titulo="Diario de decisiones" subtitulo="Anotá por qué compraste o vendiste y mirá si acertaste" />

      <View style={s.resumen}>
        <Text style={s.resumenNum}>
          {aciertos}/{evaluables}
        </Text>
        <Text style={s.resumenText}>decisiones acertadas desde que llevás el diario. Mirá qué motivos se repiten en las que salieron bien.</Text>
      </View>

      <View style={s.card}>
        <Text style={s.label}>Nueva decisión</Text>
        <View style={s.chips}>
          {(['compra', 'venta'] as const).map((a) => (
            <Pressable key={a} onPress={() => setAccion(a)} style={[s.chip, accion === a && s.chipOn]}>
              <Text style={[s.chipText, accion === a && s.chipTextOn]}>{a === 'compra' ? 'Compré' : 'Vendí'}</Text>
            </Pressable>
          ))}
        </View>
        <View style={[s.chips, { marginTop: 8 }]}>
          {inversiones.map((i) => (
            <Pressable key={i.simbolo} onPress={() => setSimbolo(i.simbolo)} style={[s.chip, simbolo === i.simbolo && s.chipOn]}>
              <Text style={[s.chipText, simbolo === i.simbolo && s.chipTextOn]}>{i.simbolo}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput value={motivo} onChangeText={setMotivo} placeholder="¿Por qué lo hiciste?" placeholderTextColor={colors.textMuted} style={s.input} multiline />
        <Pressable onPress={guardar} style={s.boton}>
          <Text style={s.botonText}>Anotar</Text>
        </Pressable>
      </View>

      {entradas.map((e) => {
        const r = resultado(e, inversiones);
        return (
          <View key={e.id} style={s.entrada}>
            <View style={s.fila}>
              <View style={[s.tag, { backgroundColor: e.accion === 'compra' ? '#2F7BF522' : '#A78BFA22' }]}>
                <Text style={[s.tagText, { color: e.accion === 'compra' ? '#7FA8F8' : '#A78BFA' }]}>
                  {e.accion === 'compra' ? 'Compra' : 'Venta'} {e.simbolo}
                </Text>
              </View>
              <Text style={s.fecha}>{e.fecha}</Text>
            </View>
            <Text style={s.motivo}>“{e.motivo}”</Text>
            {r ? (
              <View style={s.fila}>
                <Ionicons name={r.acierto ? 'checkmark-circle' : 'alert-circle'} size={16} color={r.acierto ? colors.gain : colors.loss} />
                <Text style={[s.veredicto, { color: r.acierto ? colors.gain : colors.loss }]}>
                  {r.acierto ? 'Acertaste' : 'No salió'} · desde entonces {pct(r.variacion)}
                </Text>
              </View>
            ) : (
              <Text style={s.fecha}>Te aviso el resultado en 30 días</Text>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingTop: 48, paddingBottom: 24 },
  resumen: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.forest, borderRadius: radius.md, padding: 16, marginBottom: 12 },
  resumenNum: { color: colors.lime, fontFamily: fonts.bold, fontSize: 30 },
  resumenText: { color: colors.text, fontFamily: fonts.medium, fontSize: 12, flex: 1, lineHeight: 17 },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: colors.border },
  label: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 12, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: colors.border },
  chipOn: { backgroundColor: colors.lime, borderColor: colors.lime },
  chipText: { color: colors.textMuted, fontFamily: fonts.semibold, fontSize: 12 },
  chipTextOn: { color: colors.bg },
  input: { backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, padding: 12, minHeight: 60, color: colors.text, fontFamily: fonts.medium, marginTop: 12, textAlignVertical: 'top' },
  boton: { backgroundColor: colors.lime, borderRadius: radius.sm, height: 44, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  botonText: { color: colors.bg, fontFamily: fonts.bold, fontSize: 14 },
  entrada: { backgroundColor: colors.surface, borderRadius: radius.md, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: colors.border, gap: 8 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tag: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  tagText: { fontFamily: fonts.semibold, fontSize: 11 },
  fecha: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 11, marginLeft: 'auto' },
  motivo: { color: colors.text, fontFamily: fonts.medium, fontSize: 13, fontStyle: 'italic' },
  veredicto: { fontFamily: fonts.semibold, fontSize: 12 },
});
