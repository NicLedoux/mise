// Fills an empty database with starter recipes from seed/recipes.json.
// SEED_USERNAME=... SEED_PASSWORD=... node src/seed.js
import { readFile } from 'node:fs/promises'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { initDatabase } from './db/init.js'
import { Recipe } from './db/models/recipe.js'
import { User } from './db/models/user.js'
import { createRecipe } from './services/recipes.js'
import { createUser } from './services/users.js'
import { parseSignup } from './validate.js'

dotenv.config({ quiet: true })
try {
  const account = parseSignup({
    username: process.env.SEED_USERNAME,
    password: process.env.SEED_PASSWORD,
  })
  await initDatabase()
  if ((await Recipe.countDocuments()) || (await User.countDocuments()))
    throw new Error('the database is not empty, so nothing was added')
  const author = await createUser(account)
  const file = new URL('../seed/recipes.json', import.meta.url)
  const recipes = JSON.parse(await readFile(file, 'utf8'))
  for (const recipe of recipes) await createRecipe(author._id, recipe)
  console.info(`added ${recipes.length} recipe(s) by ${author.username}`)
} catch (err) {
  console.error('seed:', err.message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
