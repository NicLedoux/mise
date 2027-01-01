import { MemoryStore, rateLimit } from 'express-rate-limit'

// Limits per visitor address. The counts are in memory, so they start again
// when the API does, and they need Mise to run as one copy.
const MINUTE = 60_000
const stores = []

function limit(minutes, max, options) {
  const store = new MemoryStore()
  stores.push(store)
  return rateLimit({
    windowMs: minutes * MINUTE,
    limit: max,
    store,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) =>
      res.status(429).json({ error: 'Too many tries. Wait, then try again.' }),
    ...options,
  })
}

/** Failed logins only, so a person who logs in often is never stopped. */
export const loginLimit = limit(15, 10, { skipSuccessfulRequests: true })

export const signupLimit = limit(60, 10)

/** Everything that changes data, so nobody can fill the database. */
export const writeLimit = limit(15, 300, {
  skip: (req) => ['GET', 'HEAD', 'OPTIONS'].includes(req.method),
})

/** For tests. */
export const resetLimits = () =>
  Promise.all(stores.map((store) => store.resetAll()))
