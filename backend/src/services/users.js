import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { isValidObjectId } from 'mongoose'
import { User } from '../db/models/user.js'

const BCRYPT_COST = 12

// Compared when a username does not exist, so both cases take the same time.
const unusedHash = bcrypt.hash('not a real password', BCRYPT_COST)

/** The username is null when the account no longer exists. */
export async function getUserInfoById(userId) {
  const user = isValidObjectId(userId) ? await User.findById(userId) : null
  return { username: user?.username ?? null }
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
  if (!user || !matches) return null
  return jwt.sign({ sub: user._id }, process.env.JWT_SECRET, {
    expiresIn: '24h',
  })
}
