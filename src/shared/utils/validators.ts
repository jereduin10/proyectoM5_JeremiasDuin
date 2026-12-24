export function validateEmail(email: string): string | undefined {
  if (!email) return 'El email es obligatorio'
  if (!/^\S+@\S+\.\S+$/.test(email)) return 'El email no es válido'
}

export function validatePassword(password: string): string | undefined {
  if (!password) return 'La contraseña es obligatoria'
  if (password.length < 6) return 'Mínimo 6 caracteres'
}

export function validateRequired(value: string, label: string): string | undefined {
  if (!value.trim()) return `${label} es obligatorio`
}