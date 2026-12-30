// Browsers use the address of the site. The server goes straight to the API.
const API_URL = `${import.meta.env.SSR ? process.env.API_ORIGIN : ''}/api/v1`

/** Calls the Mise API. Throws an error with a message that a visitor can read. */
export async function request(
  path,
  { method = 'GET', token, body, redirect } = {},
) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    redirect,
    body: body && JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (res.ok) return data
  const err = new Error(data?.error ?? 'Something went wrong. Try again later.')
  err.status = res.status
  throw err
}
