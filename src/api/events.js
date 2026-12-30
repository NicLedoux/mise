import { request } from './request.js'

export const recipeTrackEvent = (event) =>
  request('/events', { method: 'POST', body: event })
