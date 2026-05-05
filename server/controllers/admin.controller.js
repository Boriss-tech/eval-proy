import {
  assertAllowedKey,
  getConfigByKey,
  listConfig,
  listTimezones,
  upsertConfig,
  validateConfigValue,
} from '../services/config.service.js'
import { getSystemTimeInfo } from '../utils/system-time.js'

export async function listConfigController(_req, res) {
  try {
    const rows = await listConfig()
    return res.json({ data: rows })
  } catch {
    return res.status(500).json({ message: 'No se pudo obtener la configuracion.' })
  }
}

export async function getConfigByKeyController(req, res) {
  const { key } = req.params

  try {
    assertAllowedKey(key)
    const row = await getConfigByKey(key)
    if (!row) {
      return res.status(404).json({ message: 'Configuracion no encontrada.' })
    }
    return res.json(row)
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Solicitud invalida.' })
  }
}

export async function upsertConfigController(req, res) {
  const { key } = req.params
  const { valor, descripcion = null } = req.body || {}

  try {
    assertAllowedKey(key)
    await validateConfigValue(key, valor)
    const row = await upsertConfig({ key, value: valor, description: descripcion })
    return res.json(row)
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Solicitud invalida.' })
  }
}

export async function listTimezonesController(_req, res) {
  try {
    const data = await listTimezones()
    return res.json({ data })
  } catch {
    return res.status(500).json({ message: 'No se pudo obtener la lista de zonas horarias.' })
  }
}

export async function getSystemTimeController(_req, res) {
  try {
    const data = await getSystemTimeInfo()
    return res.json(data)
  } catch {
    return res.status(500).json({ message: 'No se pudo obtener la hora del sistema.' })
  }
}
