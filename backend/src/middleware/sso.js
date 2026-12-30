import { createHash, timingSafeEqual } from 'node:crypto'
import { ssoName } from '../config.js'

const MAX_USERNAME = 100
const hash = (text) => createHash('sha256').update(text).digest()

export const ssoOnly = (req, res, next) =>
  ssoName() ? next() : res.sendStatus(404)
/** With single sign-on, nobody can use or make a Mise password. */
export const passwordsOnly = (req, res, next) =>
  ssoName() ? res.sendStatus(404) : next()

/**
 * The username that the reverse proxy sends, or null. Anyone can send a
 * Remote-User header, so it counts only with the secret that the proxy adds.
 */
export function trustedUsername(req) {
  const key = req.get('X-Mise-Key') ?? ''
  if (!timingSafeEqual(hash(key), hash(process.env.SSO_SECRET))) return null
  const username = req.get('Remote-User')?.trim()
  return username && username.length <= MAX_USERNAME ? username : null
}
