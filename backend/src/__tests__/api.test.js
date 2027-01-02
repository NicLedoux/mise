import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import { app as server } from '../app.js'
import { allowedOrigins, checkConfig } from '../config.js'
import { Event } from '../db/models/event.js'
import { Recipe } from '../db/models/recipe.js'
import { User } from '../db/models/user.js'
import { resetLimits } from '../middleware/limits.js'

// Sends real requests to the real server, the way a visitor or an attacker does.
const PASSWORD = 'correct horse battery'
const recipe = { title: 'Soup', ingredients: ['water'], steps: ['boil'] }
let base
let token

const call = async (method, path, body, headers = {}) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body:
      body === undefined
        ? undefined
        : typeof body === 'string'
          ? body
          : JSON.stringify(body),
  })
  const text = await res.text()
  let json = null
  try {
    json = JSON.parse(text)
  } catch {
    // Not every answer is JSON.
  }
  return { status: res.status, json, text, headers: res.headers }
}
const auth = (t = token) => ({ Authorization: `Bearer ${t}` })
const login = async (username) =>
  (await call('POST', '/user/login', { username, password: PASSWORD })).json
    .token

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-this'
  await new Promise((resolve) => server.listen(0, resolve))
  base = `http://localhost:${server.address().port}/api/v1`
  await User.init()
  await User.deleteMany({})
  await call('POST', '/user/signup', { username: 'nic', password: PASSWORD })
  token = await login('nic')
})
beforeEach(async () => {
  await Promise.all([
    User.deleteMany({ username: mongoose.trusted({ $ne: 'nic' }) }),
    Recipe.deleteMany({}),
    Event.deleteMany({}),
    resetLimits(),
  ])
})
afterAll(() => {
  return new Promise((resolve) => server.close(resolve))
})

describe('accounts', () => {
  test('a new account can log in, and its password is stored with cost 12', async () => {
    expect(token).toMatch(/^ey/)
    const user = await User.findOne({ username: 'nic' })
    expect(bcrypt.getRounds(user.password)).toBe(12)
  })
  test.each([
    ['query object as password', { username: 'nic', password: { $ne: null } }],
    [
      'query object as username',
      { username: { $ne: null }, password: PASSWORD },
    ],
    ['query object as both', { username: { $gt: '' }, password: { $gt: '' } }],
    ['list as username', { username: ['nic'], password: PASSWORD }],
    ['nothing', {}],
  ])('login refuses: %s', async (_name, body) => {
    const res = await call('POST', '/user/login', body)
    expect(res.status).toBe(400)
    expect(res.text).not.toContain('token')
  })
  test('10 wrong passwords stop one visitor, but not another', async () => {
    const attempt = (password, from) =>
      call(
        'POST',
        '/user/login',
        { username: 'nic', password },
        { 'X-Forwarded-For': from },
      )
    for (let i = 0; i < 10; i++)
      expect((await attempt('wrong', `10.0.0.${i}, 192.0.2.1`)).status).toBe(
        400,
      )
    // Made-up addresses at the start do not help.
    const blocked = await attempt(PASSWORD, '10.0.0.99, 192.0.2.1')
    expect(blocked.status).toBe(429)
    expect(blocked.json.error).toMatch(/too many/i)
    expect((await attempt(PASSWORD, '192.0.2.2')).status).toBe(200)
  })
  test('one visitor can make 10 accounts in an hour', async () => {
    const statuses = []
    for (let i = 0; i < 11; i++)
      statuses.push((await call('POST', '/user/signup', {})).status)
    expect(statuses).toEqual([...Array(10).fill(400), 429])
  })
  test('a wrong username and a wrong password get the same answer', async () => {
    const a = await call('POST', '/user/login', {
      username: 'nic',
      password: 'x',
    })
    const b = await call('POST', '/user/login', {
      username: 'nobody',
      password: 'x',
    })
    expect([a.status, a.text]).toEqual([b.status, b.text])
  })
  test.each([
    ['short username', { username: 'ab', password: PASSWORD }],
    ['long username', { username: 'a'.repeat(31), password: PASSWORD }],
    ['odd username', { username: '<b>nic</b>', password: PASSWORD }],
    ['short password', { username: 'ann', password: 'elevenchars' }],
    ['password over 72 bytes', { username: 'ann', password: 'é'.repeat(37) }],
    ['taken username', { username: 'nic', password: PASSWORD }],
  ])('signup refuses: %s', async (_name, body) => {
    const res = await call('POST', '/user/signup', body)
    expect(res.status).toBe(400)
    expect(res.json.error).toBeTruthy()
    expect(await User.countDocuments()).toBe(1)
  })
  test('a missing account has no name, and does not show its id', async () => {
    const res = await call('GET', '/users/000000000000000000000000')
    expect(res.json).toEqual({ name: null })
    expect((await call('GET', '/users/nope')).status).toBe(404)
  })
})

describe('single sign-on', () => {
  const KEY = 'a-shared-key-of-32-characters-ok'
  const sso = (headers) => call('POST', '/user/sso', undefined, headers)
  const proxy = (name) => ({ 'X-Mise-Key': KEY, 'Remote-User': name })
  beforeEach(() => {
    process.env.SSO_SECRET = KEY
    process.env.SSO_NAME = 'Authelia'
  })
  afterEach(() => {
    delete process.env.SSO_SECRET
    delete process.env.SSO_NAME
  })
  test('the proxy logs a person in, and makes one account', async () => {
    const all = await Promise.all([1, 2, 3].map(() => sso(proxy('friend'))))
    expect(all.map((r) => r.status)).toEqual([200, 200, 200])
    expect(await User.countDocuments({ username: 'friend' })).toBe(1)
    const made = await call('POST', '/recipes', recipe, auth(all[0].json.token))
    expect(made.status).toBe(200)
    expect((await call('GET', '/auth')).json).toEqual({ sso: 'Authelia' })
  })
  test.each([
    ['no key', { 'Remote-User': 'nic' }],
    ['a wrong key', { 'Remote-User': 'nic', 'X-Mise-Key': 'x'.repeat(32) }],
    ['no name', { 'X-Mise-Key': KEY }],
    ['a long name', { 'X-Mise-Key': KEY, 'Remote-User': 'x'.repeat(101) }],
  ])('refuses %s', async (_, headers) => {
    expect((await sso(headers)).status).toBe(401)
  })
  test('shows the display name, never the login name, and keeps it current', async () => {
    const loginAs = (name) =>
      sso({ ...proxy('login7'), ...(name && { 'Remote-Name': name }) })
    // fetch sends header text as Latin-1, so this is how UTF-8 looks on the way.
    const utf8 = (text) => Buffer.from(text, 'utf8').toString('latin1')
    const { token: t } = (await loginAs(utf8('Zoë W'))).json
    const { _id, author } = (await call('POST', '/recipes', recipe, auth(t)))
      .json
    const seen = async () => {
      const all = await Promise.all(
        ['/recipes', `/recipes/${_id}`, `/users/${author}`].map((path) =>
          call('GET', path),
        ),
      )
      expect(all.map((r) => r.text).join()).not.toContain('login7')
      return all[2].json.name
    }
    expect(await seen()).toBe('Zoë W')
    const byAuthor = async (name) =>
      (await call('GET', `/recipes?author=${encodeURIComponent(name)}`)).json
        .length
    expect([await byAuthor('Zoë W'), await byAuthor('login7')]).toEqual([1, 0])
    await loginAs('Zoe B')
    expect(await seen()).toBe('Zoe B')
    // Without a name from the proxy, the username is all there is.
    await loginAs()
    expect((await call('GET', `/users/${author}`)).json.name).toBe('login7')
    expect(await User.countDocuments({ username: 'login7' })).toBe(1)
  })
  test('turns off Mise passwords, also for accounts without one', async () => {
    const account = { username: 'nic', password: PASSWORD }
    expect((await call('POST', '/user/login', account)).status).toBe(404)
    expect((await call('POST', '/user/signup', account)).status).toBe(404)
    await sso(proxy('friend'))
    delete process.env.SSO_SECRET
    for (const password of ['not a real password', '', 'undefined'])
      expect(
        (await call('POST', '/user/login', { username: 'friend', password }))
          .status,
      ).toBe(400)
  })
  test('is off without SSO_SECRET', async () => {
    delete process.env.SSO_SECRET
    expect((await sso(proxy('nic'))).status).toBe(404)
    expect((await call('GET', '/auth')).json).toEqual({ sso: null })
  })
})
describe('recipes', () => {
  const create = (body, headers = auth()) =>
    call('POST', '/recipes', body, headers)

  test('create, change, like once, and delete', async () => {
    const made = await create({ ...recipe, likeCount: 99, author: 'someone' })
    expect(made.status).toBe(200)
    expect(made.json.likeCount).toBe(0)
    const path = `/recipes/${made.json._id}`
    const changed = await call('PATCH', path, { title: 'Stew' }, auth())
    expect([changed.json.title, changed.json.steps]).toEqual(['Stew', ['boil']])
    await Promise.all(
      [1, 2, 3].map(() => call('POST', `${path}/like`, undefined, auth())),
    )
    expect((await call('GET', path)).json.likeCount).toBe(1)
    expect((await call('DELETE', path, undefined, auth())).status).toBe(204)
    expect((await call('GET', path)).status).toBe(404)
  })
  test.each([
    ['like', 'likes', 'likeCount'],
    ['made', 'madeBy', 'madeCount'],
  ])(
    '%s: on and off, once each, and it is not an edit',
    async (mark, people, count) => {
      const { _id, updatedAt } = (await create(recipe)).json
      const path = `/recipes/${_id}/${mark}`
      const repeat = (method) =>
        Promise.all([1, 2, 3].map(() => call(method, path, undefined, auth())))
      const state = async () => {
        const saved = (await call('GET', `/recipes/${_id}`)).json
        expect(saved.updatedAt).toBe(updatedAt)
        return [saved[people].length, saved[count]]
      }
      expect((await call('POST', path)).status).toBe(401)
      await repeat('POST')
      expect(await state()).toEqual([1, 1])
      await repeat('DELETE')
      expect(await state()).toEqual([0, 0])
    },
  )
  test('an edit can clear a time, and keep a photo of the site', async () => {
    const { _id } = (await create({ ...recipe, prepTime: 5 })).json
    const edit = (body) => call('PATCH', `/recipes/${_id}`, body, auth())
    const { json } = await edit({ prepTime: null, imageURL: '/photos/a.jpg' })
    expect([json.prepTime, json.imageURL, json.authorName]).toEqual([
      null,
      '/photos/a.jpg',
      'nic',
    ])
    for (const imageURL of ['/photos/../x.jpg', '//evil.example/a.jpg'])
      expect((await edit({ imageURL })).status).toBe(400)
    expect((await edit({ title: null })).status).toBe(400)
  })
  test('the link to the original recipe is kept, and can be cleared', async () => {
    const sourceURL = 'http://www.example.com/soup?a=1'
    const { _id } = (await create({ ...recipe, sourceURL })).json
    const edit = (body) => call('PATCH', `/recipes/${_id}`, body, auth())
    const seen = async () =>
      (await call('GET', `/recipes/${_id}`)).json.sourceURL
    expect(await seen()).toBe(sourceURL)
    await edit({ title: 'New title' })
    expect(await seen()).toBe(sourceURL)
    await edit({ sourceURL: '' })
    expect(await seen()).toBe('')
  })
  test('notes keep their lines, and can be cleared', async () => {
    const notes = 'Freezes well.\n\nUse oil for butter.'
    const { _id } = (await create({ ...recipe, notes })).json
    const edit = (body) => call('PATCH', `/recipes/${_id}`, body, auth())
    const seen = async () => (await call('GET', `/recipes/${_id}`)).json.notes
    expect(await seen()).toBe(notes)
    await edit({ title: 'New title' })
    expect(await seen()).toBe(notes)
    await edit({ notes: '' })
    expect(await seen()).toBe('')
  })
  test('two people who like at the same moment both count', async () => {
    await call('POST', '/user/signup', { username: 'ann', password: PASSWORD })
    const ann = await login('ann')
    const { _id } = (await create(recipe)).json
    await Promise.all(
      [token, ann].map((t) =>
        call('POST', `/recipes/${_id}/like`, undefined, auth(t)),
      ),
    )
    const saved = await Recipe.findById(_id)
    expect([saved.likeCount, saved.likes.length]).toEqual([2, 2])
  })
  test('recipes come with the name of the author, or null without an account', async () => {
    const { _id } = (await create(recipe)).json
    await Recipe.create({ ...recipe, author: '000000000000000000000000' })
    const names = (await call('GET', '/recipes?sortOrder=ascending')).json.map(
      (r) => r.authorName,
    )
    expect(names).toEqual(['nic', null])
    expect((await call('GET', `/recipes/${_id}`)).json.authorName).toBe('nic')
  })
  test('needs a login, and only the author can change or delete', async () => {
    expect((await create(recipe, {})).status).toBe(401)
    expect((await create(recipe, auth('bad'))).status).toBe(401)
    const { _id } = (await create(recipe)).json
    await call('POST', '/user/signup', { username: 'ann', password: PASSWORD })
    const ann = auth(await login('ann'))
    expect(
      (await call('PATCH', `/recipes/${_id}`, { title: 'X' }, ann)).status,
    ).toBe(404)
    expect(
      (await call('DELETE', `/recipes/${_id}`, undefined, ann)).status,
    ).toBe(404)
    expect((await Recipe.findById(_id)).title).toBe('Soup')
  })
  test.each([
    ['long title', { title: 'x'.repeat(121) }],
    ['title that is an object', { title: { $gt: '' } }],
    ['long notes', { notes: 'x'.repeat(2001) }],
    ['notes that are an object', { notes: { $ne: null } }],
    ['no steps', { steps: [] }],
    ['101 ingredients', { ingredients: Array(101).fill('salt') }],
    ['ingredient that is an object', { ingredients: [{ a: 1 }] }],
    ['negative time', { prepTime: -1 }],
    ['http image', { imageURL: 'http://example.com/a.jpg' }],
    ['javascript source', { sourceURL: 'javascript:alert(1)' }],
    ['source without https', { sourceURL: 'example.com/soup' }],
    ['source that is an object', { sourceURL: { $ne: null } }],
    ['javascript image', { imageURL: 'javascript:alert(1)' }],
  ])('refuses: %s', async (_name, change) => {
    const res = await create({ ...recipe, ...change })
    expect(res.status).toBe(400)
    expect(await Recipe.countDocuments()).toBe(0)
  })
  test('a change cannot remove all the steps', async () => {
    const { _id } = (await create(recipe)).json
    expect(
      (await call('PATCH', `/recipes/${_id}`, { steps: [] }, auth())).status,
    ).toBe(400)
  })
  test.each([
    ['/recipes?sortBy=password', 400],
    ['/recipes?sortOrder=sideways', 400],
    ['/recipes?author=a&tag=b', 400],
    ['/recipes?author=a&author=b', 400],
    ['/recipes?author[$ne]=x', 200],
    ['/recipes/not-an-id', 404],
    ['/recipes/000000000000000000000000', 404],
  ])('GET %s returns %i', async (path, status) => {
    expect((await call('GET', path)).status).toBe(status)
  })
})

describe('server', () => {
  test('events: known actions on real recipes only', async () => {
    const { _id } = (await call('POST', '/recipes', recipe, auth())).json
    const ok = await call('POST', '/events', {
      recipeId: _id,
      action: 'startView',
    })
    expect(ok.json.session).toHaveLength(36)
    for (const body of [
      { recipeId: _id, action: 'x'.repeat(9000) },
      { recipeId: _id, action: 'endView', session: { $ne: 1 } },
      { recipeId: '000000000000000000000000', action: 'startView' },
      { recipeId: { $ne: null }, action: 'startView' },
    ])
      expect((await call('POST', '/events', body)).status).toBe(400)
    expect(await Event.countDocuments()).toBe(1)
  })
  test('refuses a body that is too large or broken, with no internal details', async () => {
    const large = await call('POST', '/user/login', {
      username: 'x'.repeat(110000),
    })
    expect(large.status).toBe(413)
    const broken = await call('POST', '/user/login', '{"username":')
    expect(broken.status).toBe(400)
    expect(large.text + broken.text).not.toMatch(/node_modules|at /)
  })
  test('only listed websites get CORS access', async () => {
    const origin = async (Origin) =>
      (await call('GET', '/recipes', undefined, { Origin })).headers.get(
        'access-control-allow-origin',
      )
    expect(await origin('http://localhost:5173')).toBe('http://localhost:5173')
    expect(await origin('https://evil.example')).not.toBe(
      'https://evil.example',
    )
    expect(await origin('https://evil.example')).not.toBe('*')
  })
  test('production does not start with unsafe settings', () => {
    const good = {
      NODE_ENV: 'production',
      DATABASE_URL: 'mongodb://x',
      CORS_ORIGIN: 'https://mise.nicledoux.dev',
      JWT_SECRET: 'x'.repeat(32),
    }
    expect(() => checkConfig(good)).not.toThrow()
    for (const bad of [
      { JWT_SECRET: 'short' },
      { JWT_SECRET: undefined },
      { CORS_ORIGIN: '*' },
      { DATABASE_URL: '' },
      { SSO_SECRET: 'short' },
    ])
      expect(() => checkConfig({ ...good, ...bad })).toThrow()
    expect(
      allowedOrigins({ CORS_ORIGIN: 'https://a.co, https://b.co' }),
    ).toEqual(['https://a.co', 'https://b.co'])
    expect(allowedOrigins({})).toEqual([])
  })
  test('the log never shows the database password', async () => {
    const info = jest.spyOn(console, 'info').mockImplementation(() => {})
    const { initDatabase } = await import('../db/init.js')
    const url = process.env.DATABASE_URL
    await mongoose.disconnect()
    process.env.DATABASE_URL = `${url}?appName=hunter2`
    await initDatabase()
    process.env.DATABASE_URL = url
    expect(info).toHaveBeenCalled()
    expect(JSON.stringify(info.mock.calls)).not.toContain('hunter2')
    info.mockRestore()
  })
})
