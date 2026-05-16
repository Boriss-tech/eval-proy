import { useEffect, useState } from 'react'
import { useAuth } from '../../features/auth/auth-context'
import Modal from '../../components/ui/Modal'
import {
  getAdminRoles,
  getAdminUsers,
  syncDocentesAsUsers,
  updateAdminUserPassword,
  updateAdminUserRole,
  updateAdminUserStatus,
} from '../../features/admin/usuarios-admin-api'

const ADMIN_KEY_STORAGE = 'eval-proy.admin.api.key'

export default function UsuariosAdminPage() {
  const { user } = useAuth()
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem(ADMIN_KEY_STORAGE) || '')
  const [rows, setRows] = useState([])
  const [roles, setRoles] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [roleModal, setRoleModal] = useState({ open: false, userId: null, email: '', roleCode: '' })
  const [passwordModal, setPasswordModal] = useState({
    open: false,
    userId: null,
    email: '',
    newPassword: '',
    confirmPassword: '',
    showPassword: false,
    showConfirmPassword: false,
  })

  useEffect(() => {
    if (!adminKey) return
    let mounted = true
    setLoading(true)
    setError('')

    Promise.all([
      getAdminUsers({ adminKey, page, limit: 10 }),
      roles.length === 0 ? getAdminRoles(adminKey) : Promise.resolve(roles),
    ])
      .then(([usersResponse, rolesResponse]) => {
        if (!mounted) return
        setRows(usersResponse.data)
        setPagination(usersResponse.pagination)
        if (roles.length === 0) setRoles(rolesResponse)
      })
      .catch((e) => {
        if (mounted) setError(e.message)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [adminKey, page])

  function persistAdminKey() {
    sessionStorage.setItem(ADMIN_KEY_STORAGE, adminKey)
    setSuccess('ADMIN_API_KEY guardada en sesion.')
    setTimeout(() => setSuccess(''), 2500)
  }

  async function refreshUsers() {
    const usersResponse = await getAdminUsers({ adminKey, page, limit: 10 })
    setRows(usersResponse.data)
    setPagination(usersResponse.pagination)
  }

  async function handleSaveRole() {
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await updateAdminUserRole({
        adminKey,
        userId: roleModal.userId,
        roleCode: roleModal.roleCode,
      })
      await refreshUsers()
      setRoleModal({ open: false, userId: null, email: '', roleCode: '' })
      setSuccess('Rol actualizado correctamente.')
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleSavePassword() {
    if (passwordModal.newPassword !== passwordModal.confirmPassword) {
      setError('Las contrasenas no coinciden.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await updateAdminUserPassword({
        adminKey,
        userId: passwordModal.userId,
        newPassword: passwordModal.newPassword,
      })
      setPasswordModal({
        open: false,
        userId: null,
        email: '',
        newPassword: '',
        confirmPassword: '',
        showPassword: false,
        showConfirmPassword: false,
      })
      setSuccess('Contrasena actualizada correctamente.')
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleToggleStatus(row) {
    const nextStatus = !row.activo
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await updateAdminUserStatus({
        adminKey,
        userId: row.id,
        activo: nextStatus,
        actorUserId: user?.id,
      })
      await refreshUsers()
      setSuccess('Estado de usuario actualizado correctamente.')
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleSyncDocentes() {
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const response = await syncDocentesAsUsers(adminKey)
      await refreshUsers()
      const meta = response?.data || {}
      setSuccess(
        `Sincronizacion completa: ${meta.created || 0} cuentas creadas, ${meta.skippedNoEmail || 0} sin correo, ${meta.skippedDuplicateEmail || 0} correos duplicados. Contrasena temporal: ${meta.defaultPassword || 'Docente1234'}.`,
      )
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const canGoPrev = pagination.page > 1
  const canGoNext = pagination.page < pagination.totalPages

  return (
    <main className="h-screen overflow-y-auto p-6 md:p-12 lg:p-16 bg-surface">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-on-background tracking-tight">Administracion de Usuarios</h1>
          <p className="text-on-surface-variant text-lg mt-2">Gestiona rol, contrasena y estado de acceso.</p>
        </div>
        <button
          type="button"
          onClick={handleSyncDocentes}
          disabled={!adminKey || saving}
          className="inline-flex items-center gap-2 bg-primary text-on-primary px-5 py-3 rounded-xl font-semibold hover:opacity-90 disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-lg">sync</span>
          Sincronizar docentes como usuarios
        </button>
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
          <button type="button" onClick={persistAdminKey} className="bg-primary text-on-primary px-5 py-3 rounded-xl font-semibold">
            Guardar llave
          </button>
        </div>
      </section>

      {error ? <p className="mb-4 text-error font-semibold">{error}</p> : null}
      {success ? <p className="mb-4 text-green-700 font-semibold">{success}</p> : null}

      <section className="bg-surface-container-lowest border border-outline-variant/25 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-6 text-on-surface-variant">Cargando usuarios...</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-surface-container-low text-on-surface">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold">Correo</th>
                    <th className="text-left px-4 py-3 font-semibold">Nombre</th>
                    <th className="text-left px-4 py-3 font-semibold">Rol</th>
                    <th className="text-left px-4 py-3 font-semibold">Estado</th>
                    <th className="text-left px-4 py-3 font-semibold">Ultimo login</th>
                    <th className="text-left px-4 py-3 font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-t border-outline-variant/20 text-on-surface-variant">
                      <td className="px-4 py-3 whitespace-nowrap">{row.correo || '-'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{row.nombre_completo || '-'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{row.role || '-'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${row.activo ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-700'}`}>
                          {row.activo ? 'ACTIVO' : 'INACTIVO'}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {row.ultimo_login_at ? new Date(row.ultimo_login_at).toLocaleString('es-CL') : '-'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setRoleModal({ open: true, userId: row.id, email: row.correo, roleCode: row.role || '' })
                            }
                            className="px-3 py-1.5 rounded-lg border border-outline-variant/40 text-on-background hover:bg-surface-container-low"
                          >
                            Rol
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPasswordModal({
                                open: true,
                                userId: row.id,
                                email: row.correo,
                                newPassword: '',
                                confirmPassword: '',
                                showPassword: false,
                                showConfirmPassword: false,
                              })
                            }
                            className="px-3 py-1.5 rounded-lg border border-outline-variant/40 text-on-background hover:bg-surface-container-low"
                          >
                            Contrasena
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(row)}
                            disabled={saving}
                            className="px-3 py-1.5 rounded-lg border border-outline-variant/40 text-on-background hover:bg-surface-container-low disabled:opacity-50"
                          >
                            {row.activo ? 'Desactivar' : 'Activar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {rows.length === 0 ? (
                    <tr>
                      <td className="px-4 py-8 text-center text-on-surface-variant" colSpan={6}>
                        No hay usuarios para mostrar.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>

            <div className="border-t border-outline-variant/20 px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
              <p className="text-sm text-on-surface-variant">
                Mostrando pagina {pagination.page} de {pagination.totalPages} ({pagination.total} registros)
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => canGoPrev && setPage((prev) => prev - 1)}
                  disabled={!canGoPrev || loading}
                  className="px-3 py-2 rounded-lg border border-outline-variant/40 text-on-background disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-container-low transition-colors"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  onClick={() => canGoNext && setPage((prev) => prev + 1)}
                  disabled={!canGoNext || loading}
                  className="px-3 py-2 rounded-lg border border-outline-variant/40 text-on-background disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-container-low transition-colors"
                >
                  Siguiente
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <Modal isOpen={roleModal.open} onClose={() => setRoleModal({ open: false, userId: null, email: '', roleCode: '' })} title="Cambiar rol de usuario">
        <div className="space-y-4">
          <p className="text-sm text-on-surface-variant">Usuario: {roleModal.email}</p>
          <label className="space-y-2 block">
            <span className="text-sm text-on-surface-variant font-semibold">Rol</span>
            <select
              value={roleModal.roleCode}
              onChange={(event) => setRoleModal((prev) => ({ ...prev, roleCode: event.target.value }))}
              className="w-full bg-surface border border-outline-variant/40 rounded-xl px-4 py-3"
            >
              <option value="">Seleccione rol</option>
              {roles.map((role) => (
                <option key={role.codigo} value={role.codigo}>
                  {role.codigo}
                </option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRoleModal({ open: false, userId: null, email: '', roleCode: '' })} className="px-4 py-2 rounded-xl border border-outline-variant/40 text-on-background">Cancelar</button>
            <button type="button" disabled={saving || !roleModal.roleCode} onClick={handleSaveRole} className="px-4 py-2 rounded-xl bg-primary text-on-primary font-semibold disabled:opacity-60">Guardar rol</button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={passwordModal.open}
        onClose={() =>
          setPasswordModal({
            open: false,
            userId: null,
            email: '',
            newPassword: '',
            confirmPassword: '',
            showPassword: false,
            showConfirmPassword: false,
          })
        }
        title="Cambiar contrasena de usuario"
      >
        <div className="space-y-4">
          <p className="text-sm text-on-surface-variant bg-surface-container-low rounded-xl px-3 py-2">
            Usuario: <span className="font-semibold text-on-background">{passwordModal.email}</span>
          </p>

          <label className="space-y-2 block">
            <span className="text-sm text-on-surface-variant font-semibold">Nueva contrasena</span>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary">lock</span>
              <input
                type={passwordModal.showPassword ? 'text' : 'password'}
                value={passwordModal.newPassword}
                onChange={(event) => setPasswordModal((prev) => ({ ...prev, newPassword: event.target.value }))}
                className="w-full bg-surface border border-outline-variant/40 rounded-xl pl-12 pr-14 py-3"
              />
              <button
                type="button"
                onClick={() =>
                  setPasswordModal((prev) => ({
                    ...prev,
                    showPassword: !prev.showPassword,
                  }))
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg border border-primary/30 text-primary grid place-items-center hover:bg-primary/5"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {passwordModal.showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </label>

          <label className="space-y-2 block">
            <span className="text-sm text-on-surface-variant font-semibold">Confirmar contrasena</span>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary">lock</span>
              <input
                type={passwordModal.showConfirmPassword ? 'text' : 'password'}
                value={passwordModal.confirmPassword}
                onChange={(event) =>
                  setPasswordModal((prev) => ({
                    ...prev,
                    confirmPassword: event.target.value,
                  }))
                }
                className="w-full bg-surface border border-outline-variant/40 rounded-xl pl-12 pr-14 py-3"
              />
              <button
                type="button"
                onClick={() =>
                  setPasswordModal((prev) => ({
                    ...prev,
                    showConfirmPassword: !prev.showConfirmPassword,
                  }))
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg border border-primary/30 text-primary grid place-items-center hover:bg-primary/5"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {passwordModal.showConfirmPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </label>

          {passwordModal.confirmPassword && passwordModal.newPassword !== passwordModal.confirmPassword ? (
            <p className="text-sm font-semibold text-[#991b1b]">Las contrasenas no coinciden.</p>
          ) : null}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() =>
                setPasswordModal({
                  open: false,
                  userId: null,
                  email: '',
                  newPassword: '',
                  confirmPassword: '',
                  showPassword: false,
                  showConfirmPassword: false,
                })
              }
              className="px-4 py-2 rounded-xl border border-outline-variant/40 text-on-background"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={
                saving ||
                !passwordModal.newPassword ||
                !passwordModal.confirmPassword ||
                passwordModal.newPassword !== passwordModal.confirmPassword
              }
              onClick={handleSavePassword}
              className="px-4 py-2 rounded-xl bg-primary text-on-primary font-semibold disabled:opacity-60"
            >
              Guardar contrasena
            </button>
          </div>
        </div>
      </Modal>
    </main>
  )
}
