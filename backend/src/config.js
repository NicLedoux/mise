// Settings that must be right before Mise is public.

// The secret that signs logins. A short or missing one lets people forge them.
const MIN_SECRET_LENGTH = 32

/** Websites that may call the API, from CORS_ORIGIN (separate more than one with commas). */
export function allowedOrigins(env = process.env) {
  return (env.CORS_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

/** Stops a production start with settings that are missing or unsafe. */
export function checkConfig(env = process.env) {
  if (env.NODE_ENV !== 'production') return
  const problems = []
  if (!env.DATABASE_URL) problems.push('DATABASE_URL is missing')
  if (!env.CORS_ORIGIN) problems.push('CORS_ORIGIN is missing')
  if (allowedOrigins(env).includes('*'))
    problems.push('CORS_ORIGIN must not be *')
  if ((env.JWT_SECRET ?? '').length < MIN_SECRET_LENGTH)
    problems.push(
      `JWT_SECRET must have ${MIN_SECRET_LENGTH} characters or more`,
    )
  if (problems.length) throw new Error(problems.join('; '))
}
