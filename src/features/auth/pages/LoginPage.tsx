import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FormField } from '../../../shared/components/FormField'
import { validateEmail, validatePassword } from '../../../shared/utils/validators'
import { useAuth } from '../hooks/useAuth'

export default function LoginPage() {
  const { login, loginGoogle } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const newErrors = {
      email: validateEmail(email),
      password: validatePassword(password),
    }
    setErrors(newErrors)
    if (newErrors.email || newErrors.password) return

    setSubmitting(true)
    setSubmitError('')
    try {
      await login(email, password)
      navigate('/')
    } catch {
      setSubmitError('Email o contraseña incorrectos')
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoogle = async () => {
    setSubmitError('')
    try {
      await loginGoogle()
      navigate('/')
    } catch {
      setSubmitError('No se pudo iniciar sesión con Google')
    }
  }

  return (
    <div className="mx-auto mt-10 w-full max-w-sm px-4">
      <h1 className="mb-6 text-2xl font-bold">Iniciar sesión</h1>
      <form onSubmit={handleSubmit} noValidate>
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
          {submitting ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>
      <button
        onClick={handleGoogle}
        className="mt-3 w-full rounded border border-gray-300 py-2"
      >
        Continuar con Google
      </button>
      <p className="mt-4 text-sm">
        ¿No tenés cuenta?{' '}
        <Link to="/register" className="text-blue-600 underline">
          Registrate
        </Link>
      </p>
    </div>
  )
}