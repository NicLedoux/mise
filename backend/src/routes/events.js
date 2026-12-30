import { isValidObjectId } from 'mongoose'
import { trackEvent } from '../services/events.js'
import { getRecipeById } from '../services/recipes.js'
import { InputError, parseEvent } from '../validate.js'

export function eventRoutes(app) {
  app.post('/api/v1/events', async (req, res) => {
    const { recipeId, session, action } = parseEvent(req.body)
    if (!isValidObjectId(recipeId) || (await getRecipeById(recipeId)) === null)
      throw new InputError('recipe not found')
    const event = await trackEvent({ recipeId, session, action })
    return res.json({ session: event.session })
  })
}
