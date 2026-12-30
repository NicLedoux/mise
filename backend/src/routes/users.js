import { createUser, loginUser, getUserInfoById } from '../services/users.js'
import { parseLogin, parseSignup } from '../validate.js'

const DUPLICATE_KEY = 11000

export function userRoutes(app) {
  app.get('/api/v1/users/:id', async (req, res) => {
    return res.json(await getUserInfoById(req.params.id))
  })
  app.post('/api/v1/user/signup', async (req, res) => {
    const account = parseSignup(req.body)
    try {
      const user = await createUser(account)
      return res.status(201).json({ username: user.username })
    } catch (err) {
      if (err.code !== DUPLICATE_KEY) throw err
      return res.status(400).json({ error: 'That username is taken' })
    }
  })
  app.post('/api/v1/user/login', async (req, res) => {
    const token = await loginUser(parseLogin(req.body))
    // One answer for both cases, so nobody can use it to find usernames.
    if (!token)
      return res.status(400).json({ error: 'Wrong username or password' })
    return res.json({ token })
  })
}
