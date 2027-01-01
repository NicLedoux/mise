import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import mongoose, { isValidObjectId } from 'mongoose'
import { User } from '../db/models/user.js'

const BCRYPT_COST = 12

// Compared when a username does not exist, so both cases take the same time.
const unusedHash = bcrypt.hash('not a real password', BCRYPT_COST)

/** The name that everyone can see. A login name stays private when there is another. */
const publicName = (user) => user.displayName || user.username

/** The name is null when the account no longer exists. */
export async function getUserInfoById(userId) {
  const user = isValidObjectId(userId) ? await User.findById(userId) : null
  return { name: user ? publicName(user) : null }
}

/** Copies of the recipes with authorName, from one database query. */
export async function addAuthorNames(recipes) {
  const ids = [...new Set(recipes.map((recipe) => String(recipe.author)))]
  const users = await User.find({ _id: mongoose.trusted({ $in: ids }) })
  const names = new Map(users.map((user) => [user.id, publicName(user)]))
  return recipes.map((recipe) => ({
    ...recipe.toObject(),
    authorName: names.get(String(recipe.author)) ?? null,
  }))
}

export async function createUser({ username, password }) {
  const hashedPassword = await bcrypt.hash(password, BCRYPT_COST)
  const user = new User({ username, password: hashedPassword })
  return await user.save()
}

/** Returns a token, or null when the username or the password is wrong. */
export async function loginUser({ username, password }) {
  const user = await User.findOne({ username })
  const matches = await bcrypt.compare(
    password,
    user?.password ?? (await unusedHash),
  )
  // Without a password on the account, nothing can match. The comparison above
  // then used the placeholder, which must never let anyone in.
  if (!user?.password || !matches) return null
  return createToken(user)
}

/** For single sign-on. Creates the account at the first login, and keeps the name current. */
export async function loginSsoUser({ username, displayName }) {
  const user = await User.findOneAndUpdate(
    { username },
    displayName ? { $set: { displayName } } : { $unset: { displayName: 1 } },
    { upsert: true, new: true },
  )
  return createToken(user)
}

function createToken(user) {
  return jwt.sign({ sub: user._id }, process.env.JWT_SECRET, {
    expiresIn: '24h',
  })
}
