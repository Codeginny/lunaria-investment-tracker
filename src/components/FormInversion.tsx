import { useState } from 'react';
import { Modal, View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAlmacen } from '../almacen';
import { etiquetaTipo, Tipo } from '../data/demo';
import { colors, fonts, radius } from '../theme';

const PLATAFORMAS = ['Binance', 'Mercado Pago', 'Lemon', 'Cocos', 'IOL', 'Banco Nación', 'Brubank', 'Efectivo'];
const hoy = () => new Date().toISOString().slice(0, 10);
const numero = (t: string) => parseFloat(t.replace(/\./g, '').replace(',', '.'));

export default function FormInversion({ visible, onCerrar }: { visible: boolean; onCerrar: () => void }) {
  const { agregar } = useAlmacen();
  const [nombre, setNombre] = useState('');
  const [simbolo, setSimbolo] = useState('');
  const [tipo, setTipo] = useState<Tipo>('cripto');
  const [plataforma, setPlataforma] = useState('Binance');
  const [otra, setOtra] = useState('');
  const [invertido, setInvertido] = useState('');
  const [actual, setActual] = useState('');
  const [fecha, setFecha] = useState(hoy());
  const [error, setError] = useState('');

  const limpiar = () => {
    setNombre('');
    setSimbolo('');
    setInvertido('');
    setActual('');
    setOtra('');
    setFecha(hoy());
    setError('');
  };

  const guardar = () => {
    const inv = numero(invertido);
    const act = actual.trim() ? numero(actual) : inv;
    const plat = plataforma === 'Otra' ? otra.trim() : plataforma;
    if (!nombre.trim()) return setError('Poné un nombre');
    if (!inv || inv <= 0) return setError('¿Cuánto pusiste? Tiene que ser mayor a 0');
    if (!act || act < 0) return setError('El valor actual no es válido');
    if (!plat) return setError('¿En qué app o lugar está?');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || isNaN(Date.parse(fecha)) || fecha > hoy()) return setError('Fecha con formato AAAA-MM-DD y que no sea futura');
    agregar({
      nombre: nombre.trim(),
      simbolo: (simbolo.trim() || nombre.trim().slice(0, 4)).toUpperCase(),
      tipo,
      plataforma: plat,
      invertidoUsd: inv,
      valorActualUsd: act,
      fechaInicio: fecha,
    });
    limpiar();
    onCerrar();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onCerrar}>
      <View style={s.fondo}>
        <View style={s.hoja}>
          <View style={s.cabecera}>
            <Text style={s.titulo}>Cargar inversión</Text>
            <Pressable onPress={onCerrar} accessibilityLabel="Cerrar">
              <Ionicons name="close" size={24} color={colors.textMuted} />
            </Pressable>
          </View>

          <ScrollView keyboardShouldPersistTaps="handled">
            <Text style={s.label}>¿Qué es?</Text>
            <View style={s.chips}>
              {(Object.keys(etiquetaTipo) as Tipo[]).map((t) => (
                <Pressable key={t} onPress={() => setTipo(t)} style={[s.chip, tipo === t && s.chipOn]}>
                  <Text style={[s.chipText, tipo === t && s.chipTextOn]}>{etiquetaTipo[t]}</Text>
                </Pressable>
              ))}
            </View>

            <View style={s.dos}>
              <View style={{ flex: 2 }}>
                <Text style={s.label}>Nombre</Text>
                <TextInput value={nombre} onChangeText={setNombre} placeholder="Ej. Bitcoin" placeholderTextColor={colors.textMuted} style={s.input} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.label}>Símbolo</Text>
                <TextInput value={simbolo} onChangeText={setSimbolo} placeholder="BTC" autoCapitalize="characters" placeholderTextColor={colors.textMuted} style={s.input} />
              </View>
            </View>

            <Text style={s.label}>¿Dónde está?</Text>
            <View style={s.chips}>
              {[...PLATAFORMAS, 'Otra'].map((p) => (
                <Pressable key={p} onPress={() => setPlataforma(p)} style={[s.chip, plataforma === p && s.chipOn]}>
                  <Text style={[s.chipText, plataforma === p && s.chipTextOn]}>{p}</Text>
                </Pressable>
              ))}
            </View>
            {plataforma === 'Otra' && (
              <TextInput value={otra} onChangeText={setOtra} placeholder="Nombre de la app o banco" placeholderTextColor={colors.textMuted} style={[s.input, { marginTop: 8 }]} />
            )}

            <View style={s.dos}>
              <View style={{ flex: 1 }}>
                <Text style={s.label}>Cuánto pusiste (US$)</Text>
                <TextInput value={invertido} onChangeText={setInvertido} placeholder="500" keyboardType="decimal-pad" placeholderTextColor={colors.textMuted} style={s.input} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.label}>Cuánto vale hoy</Text>
                <TextInput value={actual} onChangeText={setActual} placeholder="Igual" keyboardType="decimal-pad" placeholderTextColor={colors.textMuted} style={s.input} />
              </View>
            </View>

            <Text style={s.label}>Fecha en que invertiste</Text>
            <TextInput value={fecha} onChangeText={setFecha} placeholder="AAAA-MM-DD" placeholderTextColor={colors.textMuted} style={s.input} />

            {!!error && <Text style={s.error}>{error}</Text>}

            <Pressable onPress={guardar} style={s.boton}>
              <Text style={s.botonText}>Guardar</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: '#000000AA', justifyContent: 'flex-end' },
  hoja: { backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: 20, maxHeight: '92%', borderWidth: 1, borderColor: colors.border },
  cabecera: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  titulo: { color: colors.text, fontFamily: fonts.bold, fontSize: 20 },
  label: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 12, marginTop: 14, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: colors.border },
  chipOn: { backgroundColor: colors.lime, borderColor: colors.lime },
  chipText: { color: colors.textMuted, fontFamily: fonts.semibold, fontSize: 12 },
  chipTextOn: { color: colors.bg },
  dos: { flexDirection: 'row', gap: 10 },
  input: { backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, paddingHorizontal: 12, height: 46, color: colors.text, fontFamily: fonts.medium, fontSize: 15 },
  error: { color: colors.loss, fontFamily: fonts.medium, fontSize: 13, marginTop: 12 },
  boton: { backgroundColor: colors.lime, borderRadius: radius.sm, height: 50, alignItems: 'center', justifyContent: 'center', marginTop: 20, marginBottom: 8 },
  botonText: { color: colors.bg, fontFamily: fonts.bold, fontSize: 16 },
});
