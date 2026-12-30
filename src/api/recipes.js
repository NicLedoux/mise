import { request } from './request.js'

export const getRecipes = () => request('/recipes')

/** Returns null when the recipe does not exist. */
export const getRecipeById = (recipeId) =>
  request(`/recipes/${encodeURIComponent(recipeId)}`).catch((err) => {
    if (err.status === 404) return null
    throw err
  })

export const createRecipe = (token, recipe) =>
  request('/recipes', { method: 'POST', token, body: recipe })

export const updateRecipe = (token, recipeId, recipe) =>
  request(`/recipes/${recipeId}`, { method: 'PATCH', token, body: recipe })

export const deleteRecipe = (token, recipeId) =>
  request(`/recipes/${recipeId}`, { method: 'DELETE', token })

/** Sets or removes a mark: "like" or "made". */
export const setMark = (token, recipeId, mark, on) =>
  request(`/recipes/${recipeId}/${mark}`, {
    method: on ? 'POST' : 'DELETE',
    token,
  })
