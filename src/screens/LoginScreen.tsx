import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Logo from '../components/Logo';
import { DEMO, validar } from '../data/auth';
import { colors, fonts, radius } from '../theme';

export default function LoginScreen({ onEntrar }: { onEntrar: () => void }) {
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [ver, setVer] = useState(false);
  const [error, setError] = useState('');

  const entrar = () => {
    if (validar(usuario, contrasena)) onEntrar();
    else setError('Usuario o contraseña incorrectos');
  };

  const usarDemo = () => {
    setUsuario(DEMO.usuario);
    setContrasena(DEMO.contrasena);
    setError('');
  };

  return (
    <LinearGradient colors={[colors.forest, colors.bg, colors.bg]} style={s.fondo}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.centro}>
        <Logo size={88} />
        <Text style={s.marca}>LUNARIA</Text>
        <Text style={s.lema}>Todas tus inversiones, un solo lugar</Text>

        <View style={s.form}>
          <Text style={s.label}>Usuario</Text>
          <View style={s.campo}>
            <Ionicons name="person-outline" size={18} color={colors.textMuted} />
            <TextInput value={usuario} onChangeText={setUsuario} placeholder="Tu usuario" placeholderTextColor={colors.textMuted} autoCapitalize="none" style={s.input} />
          </View>

          <Text style={s.label}>Contraseña</Text>
          <View style={s.campo}>
            <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} />
            <TextInput value={contrasena} onChangeText={setContrasena} placeholder="••••••••" placeholderTextColor={colors.textMuted} secureTextEntry={!ver} style={s.input} onSubmitEditing={entrar} />
            <Pressable onPress={() => setVer(!ver)} accessibilityLabel="Mostrar contraseña">
              <Ionicons name={ver ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textMuted} />
            </Pressable>
          </View>

          {!!error && <Text style={s.error}>{error}</Text>}

          <Pressable onPress={entrar} style={s.boton}>
            <Text style={s.botonText}>Ingresar</Text>
          </Pressable>
        </View>

        <Pressable onPress={usarDemo} style={s.demo}>
          <Text style={s.demoTitulo}>Cuenta de demo · tocá para completar</Text>
          <Text style={s.demoDato}>Usuario: <Text style={s.demoValor}>{DEMO.usuario}</Text></Text>
          <Text style={s.demoDato}>Contraseña: <Text style={s.demoValor}>{DEMO.contrasena}</Text></Text>
        </Pressable>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  fondo: { flex: 1 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  marca: { color: colors.text, fontFamily: fonts.bold, fontSize: 30, letterSpacing: 6, marginTop: 14 },
  lema: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 13, marginTop: 6, marginBottom: 32 },
  form: { width: '100%', maxWidth: 380 },
  label: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 12, marginBottom: 6, marginTop: 12 },
  campo: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 14, height: 50 },
  input: { flex: 1, color: colors.text, fontFamily: fonts.medium, fontSize: 15, height: '100%' },
  error: { color: colors.loss, fontFamily: fonts.medium, fontSize: 13, marginTop: 12 },
  boton: { backgroundColor: colors.lime, borderRadius: radius.sm, height: 52, alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  botonText: { color: colors.bg, fontFamily: fonts.bold, fontSize: 16 },
  demo: { width: '100%', maxWidth: 380, marginTop: 28, padding: 14, borderRadius: radius.sm, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.emerald },
  demoTitulo: { color: colors.lime, fontFamily: fonts.semibold, fontSize: 12, marginBottom: 6 },
  demoDato: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 13 },
  demoValor: { color: colors.text, fontFamily: fonts.semibold },
});
