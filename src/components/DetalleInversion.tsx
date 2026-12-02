import { useState } from 'react';
import { Modal, View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LineChart from './LineChart';
import { useAlmacen } from '../almacen';
import { etiquetaTipo, Inversion, valorActual } from '../data/demo';
import { colors, fonts, radius } from '../theme';
import { usd, pct } from '../format';

export default function DetalleInversion({ inv, onCerrar }: { inv: Inversion | null; onCerrar: () => void }) {
  const { actualizarValor, borrar } = useAlmacen();
  const [nuevo, setNuevo] = useState('');
  const [confirmar, setConfirmar] = useState(false);

  if (!inv) return null;
  const actual = valorActual(inv);
  const rend = ((actual - inv.invertidoUsd) / inv.invertidoUsd) * 100;
  const color = rend >= 0 ? colors.gain : colors.loss;

  const cerrar = () => {
    setNuevo('');
    setConfirmar(false);
    onCerrar();
  };

  const guardarValor = () => {
    const v = parseFloat(nuevo.replace(/\./g, '').replace(',', '.'));
    if (v >= 0) actualizarValor(inv.id, v);
    setNuevo('');
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={cerrar}>
      <View style={s.fondo}>
        <View style={s.hoja}>
          <View style={s.cabecera}>
            <View>
              <Text style={s.titulo}>{inv.nombre}</Text>
              <Text style={s.muted}>
                {inv.plataforma} · {etiquetaTipo[inv.tipo]} · desde {inv.fechaInicio}
              </Text>
            </View>
            <Pressable onPress={cerrar} accessibilityLabel="Cerrar">
              <Ionicons name="close" size={24} color={colors.textMuted} />
            </Pressable>
          </View>

          <View style={s.numeros}>
            <View>
              <Text style={s.muted}>Pusiste</Text>
              <Text style={s.valor}>{usd(inv.invertidoUsd)}</Text>
            </View>
            <View>
              <Text style={s.muted}>Vale hoy</Text>
              <Text style={s.valor}>{usd(actual)}</Text>
            </View>
            <View>
              <Text style={s.muted}>Resultado</Text>
              <Text style={[s.valor, { color }]}>{pct(rend)}</Text>
            </View>
          </View>

          <LineChart data={inv.historial.filter((v) => v > 0)} color={color} height={120} />

          <Text style={s.label}>Actualizar cuánto vale hoy (US$)</Text>
          <View style={s.fila}>
            <TextInput value={nuevo} onChangeText={setNuevo} placeholder={actual.toFixed(2)} keyboardType="decimal-pad" placeholderTextColor={colors.textMuted} style={s.input} />
            <Pressable onPress={guardarValor} style={s.botonChico}>
              <Ionicons name="checkmark" size={20} color={colors.bg} />
            </Pressable>
          </View>

          {confirmar ? (
            <View style={s.confirmar}>
              <Text style={s.confirmarText}>¿Borrar “{inv.nombre}”? No se puede deshacer.</Text>
              <View style={s.fila}>
                <Pressable onPress={() => setConfirmar(false)} style={[s.botonBorde, { flex: 1 }]}>
                  <Text style={s.botonBordeText}>Cancelar</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    borrar(inv.id);
                    cerrar();
                  }}
                  style={[s.botonBorde, { flex: 1, borderColor: colors.loss }]}
                >
                  <Text style={[s.botonBordeText, { color: colors.loss }]}>Sí, borrar</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable onPress={() => setConfirmar(true)} style={[s.botonBorde, { marginTop: 18 }]}>
              <Ionicons name="trash-outline" size={16} color={colors.textMuted} />
              <Text style={s.botonBordeText}>Borrar inversión</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: '#000000AA', justifyContent: 'flex-end' },
  hoja: { backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: 20, paddingBottom: 28, borderWidth: 1, borderColor: colors.border },
  cabecera: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  titulo: { color: colors.text, fontFamily: fonts.bold, fontSize: 20 },
  muted: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 12 },
  numeros: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  valor: { color: colors.text, fontFamily: fonts.bold, fontSize: 16, marginTop: 2 },
  label: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 12, marginTop: 16, marginBottom: 6 },
  fila: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, paddingHorizontal: 12, height: 46, color: colors.text, fontFamily: fonts.medium, fontSize: 15 },
  botonChico: { width: 46, height: 46, borderRadius: radius.sm, backgroundColor: colors.lime, alignItems: 'center', justifyContent: 'center' },
  botonBorde: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', height: 44, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border },
  botonBordeText: { color: colors.textMuted, fontFamily: fonts.semibold, fontSize: 13 },
  confirmar: { marginTop: 18, gap: 10 },
  confirmarText: { color: colors.text, fontFamily: fonts.medium, fontSize: 13 },
});
