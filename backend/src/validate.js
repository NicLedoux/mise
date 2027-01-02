// Checks on everything that comes from a visitor. MongoDB reads an object like
// { "$ne": null } as a query, so each value must have the type that we expect.
export class InputError extends Error {}

export const LIMITS = {
  username: { min: 3, max: 30 },
  // bcrypt ignores everything after 72 bytes.
  password: { min: 12, maxBytes: 72 },
  title: 120,
  description: 2000,
  notes: 2000,
  url: 2048,
  items: 100,
  item: 1000,
  tags: 20,
  tag: 40,
  number: 100000,
}

export const SORT_FIELDS = ['createdAt', 'updatedAt', 'likeCount', 'madeCount']
export const EVENT_ACTIONS = ['startView', 'endView']

function text(value, name, max) {
  if (typeof value !== 'string') throw new InputError(`${name} must be text`)
  if (value.length > max)
    throw new InputError(`${name} must have ${max} characters or fewer`)
  return value.trim()
}

function list(value, name, maxItems, maxLength) {
  if (!Array.isArray(value)) throw new InputError(`${name} must be a list`)
  if (value.length > maxItems)
    throw new InputError(`${name} must have ${maxItems} items or fewer`)
  return value.map((item) => text(item, name, maxLength)).filter(Boolean)
}

function number(value, name) {
  if (value === null) return null // An edit can clear a number.
  if (typeof value !== 'number' || !(value >= 0 && value <= LIMITS.number))
    throw new InputError(`${name} must be a number from 0 to ${LIMITS.number}`)
  return value
}

function imageURL(value) {
  const url = text(value, 'Image URL', LIMITS.url)
  // A photo that comes with the site, such as the one in the starter recipe.
  if (/^\/photos\/[\w-]+\.\w+$/.test(url)) return url
  if (url && !(URL.canParse(url) && new URL(url).protocol === 'https:'))
    throw new InputError('Image URL must start with https://')
  return url
}

/** Becomes a link on the page, so an address like javascript: must not get in. */
function sourceURL(value) {
  const url = text(value, 'Original recipe link', LIMITS.url)
  const isWeb =
    URL.canParse(url) && ['http:', 'https:'].includes(new URL(url).protocol)
  if (url && !isWeb)
    throw new InputError(
      'Original recipe link must start with https:// or http://',
    )
  return url
}

const RECIPE_FIELDS = {
  title: (v) => text(v, 'Title', LIMITS.title),
  description: (v) => text(v, 'Description', LIMITS.description),
  imageURL,
  sourceURL,
  ingredients: (v) => list(v, 'Ingredients', LIMITS.items, LIMITS.item),
  steps: (v) => list(v, 'Steps', LIMITS.items, LIMITS.item),
  notes: (v) => text(v, 'Notes', LIMITS.notes),
  tags: (v) => list(v, 'Tags', LIMITS.tags, LIMITS.tag),
  prepTime: (v) => number(v, 'Prep time'),
  cookTime: (v) => number(v, 'Cook time'),
  servings: (v) => number(v, 'Servings'),
}

/** Keeps only known recipe fields. A field that is not sent stays out of the result. */
export function parseRecipe(body) {
  const recipe = {}
  for (const [name, parse] of Object.entries(RECIPE_FIELDS)) {
    if (body?.[name] !== undefined) recipe[name] = parse(body[name])
  }
  return recipe
}

/** For a login. The length rules apply only to new accounts, so old ones still work. */
export function parseLogin(body) {
  const { username, password } = body ?? {}
  if (typeof username !== 'string' || typeof password !== 'string')
    throw new InputError('Username and password must be text')
  return { username, password }
}

export function parseSignup(body) {
  const { username, password } = parseLogin(body)
  const { min, max } = LIMITS.username
  if (!new RegExp(`^[A-Za-z0-9_.-]{${min},${max}}$`).test(username))
    throw new InputError(
      `Username must have ${min} to ${max} letters, numbers, or . _ - characters`,
    )
  if (password.length < LIMITS.password.min)
    throw new InputError(
      `Password must have ${LIMITS.password.min} characters or more`,
    )
  if (Buffer.byteLength(password) > LIMITS.password.maxBytes)
    throw new InputError('Password is too long')
  return { username, password }
}

export function parseListQuery(query) {
  const { author, tag, sortBy = 'createdAt', sortOrder = 'descending' } = query
  if (!SORT_FIELDS.includes(sortBy))
    throw new InputError(`sortBy must be one of: ${SORT_FIELDS.join(', ')}`)
  if (!['ascending', 'descending'].includes(sortOrder))
    throw new InputError('sortOrder must be ascending or descending')
  if (author && tag)
    throw new InputError('query by either author or tag, not both')
  return {
    author: author ? text(author, 'author', 100) : undefined,
    tag: tag ? text(tag, 'tag', 100) : undefined,
    options: { sortBy, sortOrder },
  }
}

export function parseEvent(body) {
  const { recipeId, session, action } = body ?? {}
  if (!EVENT_ACTIONS.includes(action))
    throw new InputError(`action must be one of: ${EVENT_ACTIONS.join(', ')}`)
  if (session !== undefined && !/^[0-9a-f-]{36}$/i.test(session))
    throw new InputError('session is not valid')
  return { recipeId: text(recipeId, 'recipeId', 24), session, action }
}
