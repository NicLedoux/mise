// Settings that must be right before Mise is public.

// The secret that signs logins. A short or missing one lets people forge them.
const MIN_SECRET_LENGTH = 32

/**
 * Other websites that may call the API, from CORS_ORIGIN (separate more than one with commas).
 * The Mise site does not need this, because it has the same address as the API.
 */
export function allowedOrigins(env = process.env) {
  return (env.CORS_ORIGIN ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

/**
 * Single sign-on, when SSO_SECRET is set. A reverse proxy checks the person,
 * then sends the username in Remote-User and the secret in X-Mise-Key.
 * Returns the name of the login service, or null when Mise has its own accounts.
 */
export function ssoName(env = process.env) {
  return env.SSO_SECRET ? env.SSO_NAME || 'single sign-on' : null
}

/** Stops a production start with settings that are missing or unsafe. */
export function checkConfig(env = process.env) {
  if (env.NODE_ENV !== 'production') return
  const problems = []
  if (!env.DATABASE_URL) problems.push('DATABASE_URL is missing')
  if (allowedOrigins(env).includes('*'))
    problems.push('CORS_ORIGIN must not be *')
  if ((env.JWT_SECRET ?? '').length < MIN_SECRET_LENGTH)
    problems.push(
      `JWT_SECRET must have ${MIN_SECRET_LENGTH} characters or more`,
    )
  if (env.SSO_SECRET && env.SSO_SECRET.length < MIN_SECRET_LENGTH)
    problems.push(
      `SSO_SECRET must have ${MIN_SECRET_LENGTH} characters or more`,
    )
  if (problems.length) throw new Error(problems.join('; '))
}
