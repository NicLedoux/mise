import { randomUUID } from 'node:crypto'
import mongoose from 'mongoose'
import { beforeAll, afterAll } from '@jest/globals'
import { initDatabase } from '../db/init.js'
// Test files run at the same time, so each one gets its own database.
beforeAll(async () => {
  const url = new URL(process.env.DATABASE_URL)
  url.pathname = `/test-${randomUUID()}`
  process.env.DATABASE_URL = url.href
  await initDatabase()
})
afterAll(async () => {
  await mongoose.disconnect()
})
