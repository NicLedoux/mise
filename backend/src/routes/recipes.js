import { isValidObjectId } from 'mongoose'
import {
  listAllRecipes,
  listRecipesByAuthor,
  listRecipesByTag,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  setMark,
  MARK_NAMES,
} from '../services/recipes.js'
import { addAuthorNames, getUserInfoById } from '../services/users.js'
import { requireAuth } from '../middleware/jwt.js'
import { parseListQuery, parseRecipe } from '../validate.js'

// Express 5 sends a rejected promise to the error handler (middleware/errors.js).
export function recipesRoutes(app) {
  app.param('id', (req, res, next, id) =>
    isValidObjectId(id) ? next() : res.sendStatus(404),
  )
  app.get('/api/v1/recipes', async (req, res) => {
    const { author, tag, options } = parseListQuery(req.query)
    const recipes = author
      ? await listRecipesByAuthor(author, options)
      : tag
        ? await listRecipesByTag(tag, options)
        : await listAllRecipes(options)
    return res.json(await addAuthorNames(recipes))
  })
  app.get('/api/v1/recipes/:id', async (req, res) => {
    const recipe = await getRecipeById(req.params.id)
    if (recipe === null) return res.sendStatus(404)
    return res.json((await addAuthorNames([recipe]))[0])
  })
  app.post('/api/v1/recipes', requireAuth, async (req, res) => {
    const recipe = await createRecipe(req.auth.sub, parseRecipe(req.body))
    try {
      const { username } = await getUserInfoById(req.auth.sub)
      req.app.get('io').emit('recipe.created', {
        id: recipe._id,
        title: recipe.title,
        author: username,
        imageURL: recipe.imageURL,
      })
    } catch (err) {
      console.error('error sending recipe notification', err)
    }
    return res.json(recipe)
  })
  app.patch('/api/v1/recipes/:id', requireAuth, async (req, res) => {
    const changes = parseRecipe(req.body)
    const recipe = await updateRecipe(req.auth.sub, req.params.id, changes)
    if (recipe === null) return res.sendStatus(404)
    return res.json((await addAuthorNames([recipe]))[0])
  })
  for (const mark of MARK_NAMES) {
    const set = (on) => async (req, res) => {
      const recipe = await setMark(req.params.id, req.auth.sub, mark, on)
      if (!recipe) return res.sendStatus(404)
      return res.json(recipe)
    }
    app.post(`/api/v1/recipes/:id/${mark}`, requireAuth, set(true))
    app.delete(`/api/v1/recipes/:id/${mark}`, requireAuth, set(false))
  }
  app.delete('/api/v1/recipes/:id', requireAuth, async (req, res) => {
    const { deletedCount } = await deleteRecipe(req.auth.sub, req.params.id)
    if (deletedCount === 0) return res.sendStatus(404)
    return res.status(204).end()
  })
}
