import pg from 'pg'

const { Pool } = pg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  host: process.env.PGHOST || 'localhost',
  port: process.env.PGPORT ? Number(process.env.PGPORT) : undefined,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE || 'eval-proy',
})

export async function query(text, params = []) {
  return pool.query(text, params)
}

export async function getClient() {
  return pool.connect()
}

export async function closePool() {
  await pool.end()
}
