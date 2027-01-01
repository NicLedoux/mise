import { ssoName } from '../config.js'
import { loginLimit, signupLimit } from '../middleware/limits.js'
import { passwordsOnly, ssoOnly, trustedPerson } from '../middleware/sso.js'
import {
  createUser,
  getUserInfoById,
  loginSsoUser,
  loginUser,
} from '../services/users.js'
import { parseLogin, parseSignup } from '../validate.js'

const DUPLICATE_KEY = 11000

export function userRoutes(app) {
  app.get('/api/v1/users/:id', async (req, res) => {
    return res.json(await getUserInfoById(req.params.id))
  })
  app.post(
    '/api/v1/user/signup',
    passwordsOnly,
    signupLimit,
    async (req, res) => {
      const account = parseSignup(req.body)
      try {
        const user = await createUser(account)
        return res.status(201).json({ username: user.username })
      } catch (err) {
        if (err.code !== DUPLICATE_KEY) throw err
        return res.status(400).json({ error: 'That username is taken' })
      }
    },
  )
  app.post(
    '/api/v1/user/login',
    passwordsOnly,
    loginLimit,
    async (req, res) => {
      const token = await loginUser(parseLogin(req.body))
      // One answer for both cases, so nobody can use it to find usernames.
      if (!token)
        return res.status(400).json({ error: 'Wrong username or password' })
      return res.json({ token })
    },
  )
  // Tells the site which login to show.
  app.get('/api/v1/auth', (req, res) => res.json({ sso: ssoName() }))

  // Single sign-on. The reverse proxy protects this one address, so to open it
  // is to log in there. GET is for the browser, and only goes back to the site.
  // POST then gives the site a token. A token is never in an address.
  app.get('/api/v1/user/sso', ssoOnly, (req, res) =>
    res.set('Cache-Control', 'no-store').redirect(303, '/login?sso=1'),
  )
  app.post('/api/v1/user/sso', ssoOnly, async (req, res) => {
    const person = trustedPerson(req)
    if (!person)
      return res.status(401).json({ error: 'You cannot log in from here' })
    return res
      .set('Cache-Control', 'no-store')
      .json({ token: await loginSsoUser(person) })
  })
}
