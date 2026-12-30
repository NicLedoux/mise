/** Calls the Mise API. Throws an error with a message that a visitor can read. */
export async function request(path, { method = 'GET', token, body } = {}) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}${path}`, {
    method,
    headers,
    body: body && JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (res.ok) return data
  const err = new Error(data?.error ?? 'Something went wrong. Try again later.')
  err.status = res.status
  throw err
}
