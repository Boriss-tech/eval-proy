export function requireAdminApiKey(req, res, next) {
  const expected = process.env.ADMIN_API_KEY
  if (!expected) {
    return res.status(500).json({ message: 'ADMIN_API_KEY no configurada en el servidor.' })
  }

  const provided = req.headers['x-admin-key']
  if (!provided || provided !== expected) {
    return res.status(401).json({ message: 'No autorizado.' })
  }

  return next()
}
