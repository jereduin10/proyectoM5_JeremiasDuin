import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FormField } from '../../../shared/components/FormField'
import {
  validateEmail,
  validatePassword,
  validateRequired,
} from '../../../shared/utils/validators'
import { useAuth } from '../hooks/useAuth'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const newErrors = {
      name: validateRequired(name, 'El nombre'),
      email: validateEmail(email),
      password: validatePassword(password),
    }
    setErrors(newErrors)
    if (newErrors.name || newErrors.email || newErrors.password) return

    setSubmitting(true)
    setSubmitError('')
    try {
      await register(email, password, name)
      navigate('/')
    } catch {
      setSubmitError('No se pudo crear la cuenta (¿el email ya está registrado?)')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto mt-10 w-full max-w-sm px-4">
      <h1 className="mb-6 text-2xl font-bold">Crear cuenta</h1>
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          id="name"
          label="Nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
        />
        <FormField
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <FormField
          id="password"
          label="Contraseña"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        {submitError && <p className="mb-4 text-sm text-red-600">{submitError}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded bg-blue-600 py-2 text-white disabled:opacity-50"
        >
          {submitting ? 'Creando...' : 'Registrarme'}
        </button>
      </form>
      <p className="mt-4 text-sm">
        ¿Ya tenés cuenta?{' '}
        <Link to="/login" className="text-blue-600 underline">
          Iniciá sesión
        </Link>
      </p>
    </div>
  )
}