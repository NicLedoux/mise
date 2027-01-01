import { createHash, timingSafeEqual } from 'node:crypto'
import { ssoName } from '../config.js'

const MAX_NAME = 100
const hash = (text) => createHash('sha256').update(text).digest()

export const ssoOnly = (req, res, next) =>
  ssoName() ? next() : res.sendStatus(404)
/** With single sign-on, nobody can use or make a Mise password. */
export const passwordsOnly = (req, res, next) =>
  ssoName() ? res.sendStatus(404) : next()

/** Node reads header text as Latin-1, but proxies send UTF-8. */
function readName(req, header) {
  const name = Buffer.from(req.get(header) ?? '', 'latin1')
    .toString('utf8')
    .trim()
  return name.length <= MAX_NAME ? name : ''
}

/**
 * The person that the reverse proxy sends, or null. Anyone can send these
 * headers, so they count only with the secret that the proxy adds.
 */
export function trustedPerson(req) {
  const key = req.get('X-Mise-Key') ?? ''
  if (!timingSafeEqual(hash(key), hash(process.env.SSO_SECRET))) return null
  const username = readName(req, 'Remote-User')
  return username
    ? { username, displayName: readName(req, 'Remote-Name') }
    : null
}
