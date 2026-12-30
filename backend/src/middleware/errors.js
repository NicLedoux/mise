import { InputError } from '../validate.js'

/** Turns an error into a short answer. Details go to the log, never to the visitor. */
// eslint-disable-next-line no-unused-vars
export function handleErrors(err, req, res, next) {
  if (err instanceof InputError)
    return res.status(400).json({ error: err.message })
  if (err.name === 'ValidationError')
    return res.status(400).json({ error: err.message })
  if (err.name === 'UnauthorizedError')
    return res.status(401).json({ error: 'log in first' })
  // From the JSON parser: a body that is too large, or is not JSON.
  if (err.type === 'entity.too.large')
    return res.status(413).json({ error: 'the request is too large' })
  if (err.type === 'entity.parse.failed')
    return res.status(400).json({ error: 'the request is not valid JSON' })
  console.error(req.method, req.path, err)
  return res.status(500).json({ error: 'something went wrong' })
}
