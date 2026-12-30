import dotenv from 'dotenv'
dotenv.config()
import { checkConfig } from './config.js'
import { app } from './app.js'
import { initDatabase } from './db/init.js'

try {
  checkConfig()
  await initDatabase()
  const PORT = process.env.PORT
  app.listen(PORT, () => {
    console.info(`express server running on http://localhost:${PORT}`)
  })
} catch (err) {
  // The message only: the full error can hold the database address.
  console.error('mise did not start:', err.message)
  process.exit(1)
}
