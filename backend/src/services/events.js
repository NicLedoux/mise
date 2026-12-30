import { randomUUID } from 'node:crypto'
import { Event } from '../db/models/event.js'
export async function trackEvent({
  recipeId,
  action,
  session = randomUUID(),
  date = Date.now(),
}) {
  const event = new Event({ recipe: recipeId, action, session, date })
  return await event.save()
}
