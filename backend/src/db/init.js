import mongoose from 'mongoose'

export function initDatabase() {
  // Values from visitors can never act as query operators ($ne, $gt, ...).
  mongoose.set('sanitizeFilter', true)
  const DATABASE_URL = process.env.DATABASE_URL

  mongoose.connection.on('open', () => {
    // Never log DATABASE_URL: it can hold the database password.
    const { host, name } = mongoose.connection
    console.info(`connected to database ${name} on ${host}`)
  })
  const connection = mongoose.connect(DATABASE_URL)
  return connection
}
