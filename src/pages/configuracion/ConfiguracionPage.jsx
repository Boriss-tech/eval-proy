import { useEffect, useMemo, useState } from 'react'
import { getConfig, getTimezones, updateConfig } from '../../features/configuracion/config-api'

const ADMIN_KEY_STORAGE = 'eval-proy.admin.api.key'

function toMap(rows) {
  return Object.fromEntries(rows.map((row) => [row.clave, row.valor]))
}

export default function ConfiguracionPage() {
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem(ADMIN_KEY_STORAGE) || '')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [timezones, setTimezones] = useState([])

  const [passwordPolicy, setPasswordPolicy] = useState({
    minLength: 10,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSpecial: true,
    specialChars: '!@#$%^&*()_+-=[]{};:\'".,<>/?\\|`~',
  })

  const [mfa, setMfa] = useState({
    enabled: true,
    channel: 'email',
    pinLength: 6,
    expiresMinutes: 10,
    maxAttempts: 5,
  })

  const [localization, setLocalization] = useState({ timezone: 'America/Santiago', locale: 'es-CL' })

  useEffect(() => {
    if (!adminKey) return

    let mounted = true
    setLoading(true)
    setError('')

    Promise.all([getConfig(adminKey), getTimezones(adminKey)])
      .then(([rows, tzs]) => {
        if (!mounted) return
        const map = toMap(rows)
        if (map['security.password_policy']) setPasswordPolicy(map['security.password_policy'])
        if (map['security.mfa']) setMfa(map['security.mfa'])
        if (map.localization) setLocalization(map.localization)
        setTimezones(tzs)
      })
      .catch((loadError) => {
        if (mounted) setError(loadError.message)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [adminKey])

  const timezoneOptions = useMemo(() => {
    if (timezones.length === 0) return [localization.timezone]
    if (timezones.includes(localization.timezone)) return timezones
    return [localization.timezone, ...timezones]
  }, [timezones, localization.timezone])

  const persistAdminKey = () => {
    sessionStorage.setItem(ADMIN_KEY_STORAGE, adminKey)
    setSuccess('ADMIN_API_KEY guardada en sesion.')
    setTimeout(() => setSuccess(''), 2500)
  }

  const saveSection = async (key, value, description) => {
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await updateConfig({ key, value, description, adminKey })
      setSuccess(`Configuracion ${key} guardada.`)
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="h-screen overflow-y-auto p-6 md:p-12 lg:p-16 bg-surface">
      <header className="mb-10">
        <h1 className="text-4xl font-extrabold text-on-background tracking-tight">Configuracion del Sistema</h1>
        <p className="text-on-surface-variant text-lg mt-2">
          Administra politica de contrasena, MFA global y zona horaria en caliente.
        </p>
      </header>

      <section className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl p-6 mb-8">
        <h2 className="text-xl font-bold text-on-background mb-3">Acceso Admin</h2>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3">
          <input
            type="password"
            value={adminKey}
            onChange={(event) => setAdminKey(event.target.value)}
            placeholder="Ingresa ADMIN_API_KEY"
            className="w-full bg-surface border border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface"
          />
          <button
            type="button"
            onClick={persistAdminKey}
            className="bg-primary text-on-primary px-5 py-3 rounded-xl font-semibold"
          >
            Guardar llave
          </button>
        </div>
      </section>

      {error && <p className="mb-4 text-error font-semibold">{error}</p>}
      {success && <p className="mb-4 text-green-700 font-semibold">{success}</p>}
      {loading && <p className="text-on-surface-variant">Cargando configuracion...</p>}

      {!loading && (
        <div className="space-y-8 pb-16">
          <section className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-on-background mb-4">Politica de Contrasena</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="space-y-2">
                <span className="text-sm text-on-surface-variant font-semibold">Largo minimo</span>
                <input
                  type="number"
                  min="6"
                  value={passwordPolicy.minLength}
                  onChange={(event) => setPasswordPolicy((prev) => ({ ...prev, minLength: Number(event.target.value) }))}
                  className="w-full bg-surface border border-outline-variant/40 rounded-xl px-4 py-3"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm text-on-surface-variant font-semibold">Caracteres especiales permitidos</span>
                <input
                  type="text"
                  value={passwordPolicy.specialChars || ''}
                  onChange={(event) => setPasswordPolicy((prev) => ({ ...prev, specialChars: event.target.value }))}
                  className="w-full bg-surface border border-outline-variant/40 rounded-xl px-4 py-3"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
              {[
                ['requireUppercase', 'Requiere mayusculas'],
                ['requireLowercase', 'Requiere minusculas'],
                ['requireNumber', 'Requiere numeros'],
                ['requireSpecial', 'Requiere especiales'],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm text-on-background">
                  <input
                    type="checkbox"
                    checked={Boolean(passwordPolicy[key])}
                    onChange={(event) =>
                      setPasswordPolicy((prev) => ({ ...prev, [key]: event.target.checked }))
                    }
                  />
                  {label}
                </label>
              ))}
            </div>

            <button
              type="button"
              disabled={saving || !adminKey}
              onClick={() =>
                saveSection('security.password_policy', passwordPolicy, 'Politica minima de contrasenas')
              }
              className="mt-5 bg-primary text-on-primary px-5 py-2.5 rounded-xl font-semibold disabled:opacity-60"
            >
              Guardar politica
            </button>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-on-background mb-4">MFA Global</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <label className="flex items-center gap-2 text-sm text-on-background">
                <input
                  type="checkbox"
                  checked={Boolean(mfa.enabled)}
                  onChange={(event) => setMfa((prev) => ({ ...prev, enabled: event.target.checked }))}
                />
                MFA habilitado para todos
              </label>

              <label className="space-y-2">
                <span className="text-sm text-on-surface-variant font-semibold">Largo PIN</span>
                <input
                  type="number"
                  min="4"
                  value={mfa.pinLength}
                  onChange={(event) => setMfa((prev) => ({ ...prev, pinLength: Number(event.target.value) }))}
                  className="w-full bg-surface border border-outline-variant/40 rounded-xl px-4 py-3"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm text-on-surface-variant font-semibold">Expira (minutos)</span>
                <input
                  type="number"
                  min="1"
                  value={mfa.expiresMinutes}
                  onChange={(event) => setMfa((prev) => ({ ...prev, expiresMinutes: Number(event.target.value) }))}
                  className="w-full bg-surface border border-outline-variant/40 rounded-xl px-4 py-3"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm text-on-surface-variant font-semibold">Max intentos</span>
                <input
                  type="number"
                  min="1"
                  value={mfa.maxAttempts}
                  onChange={(event) => setMfa((prev) => ({ ...prev, maxAttempts: Number(event.target.value) }))}
                  className="w-full bg-surface border border-outline-variant/40 rounded-xl px-4 py-3"
                />
              </label>
            </div>

            <button
              type="button"
              disabled={saving || !adminKey}
              onClick={() => saveSection('security.mfa', { ...mfa, channel: 'email' }, 'Configuracion global MFA')}
              className="mt-5 bg-primary text-on-primary px-5 py-2.5 rounded-xl font-semibold disabled:opacity-60"
            >
              Guardar MFA
            </button>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-on-background mb-4">Zona Horaria del Sistema</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="space-y-2">
                <span className="text-sm text-on-surface-variant font-semibold">Timezone</span>
                <select
                  value={localization.timezone}
                  onChange={(event) => setLocalization((prev) => ({ ...prev, timezone: event.target.value }))}
                  className="w-full bg-surface border border-outline-variant/40 rounded-xl px-4 py-3"
                >
                  {timezoneOptions.map((tz) => (
                    <option key={tz} value={tz}>{tz}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-2">
                <span className="text-sm text-on-surface-variant font-semibold">Locale</span>
                <input
                  type="text"
                  value={localization.locale}
                  onChange={(event) => setLocalization((prev) => ({ ...prev, locale: event.target.value }))}
                  className="w-full bg-surface border border-outline-variant/40 rounded-xl px-4 py-3"
                />
              </label>
            </div>

            <button
              type="button"
              disabled={saving || !adminKey}
              onClick={() => saveSection('localization', localization, 'Zona horaria y locale del sistema')}
              className="mt-5 bg-primary text-on-primary px-5 py-2.5 rounded-xl font-semibold disabled:opacity-60"
            >
              Guardar localizacion
            </button>
          </section>
        </div>
      )}
    </main>
  )
}
