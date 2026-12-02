// Cuenta de demo para mostrar la app en el portfolio. No hay backend.
export const DEMO = { usuario: 'demo', contrasena: 'lunaria2026', nombre: 'Sofía' };

export const validar = (usuario: string, contrasena: string) =>
  usuario.trim().toLowerCase() === DEMO.usuario && contrasena === DEMO.contrasena;
