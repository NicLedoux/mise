import { request } from './request.js'

export const getRecipes = (queryParams) =>
  request(`/recipes?${new URLSearchParams(queryParams)}`)

/** Returns null when the recipe does not exist. */
export const getRecipeById = (recipeId) =>
  request(`/recipes/${encodeURIComponent(recipeId)}`).catch((err) => {
    if (err.status === 404) return null
    throw err
  })

export const createRecipe = (token, recipe) =>
  request('/recipes', { method: 'POST', token, body: recipe })

export const likeRecipe = (token, recipeId) =>
  request(`/recipes/${recipeId}/like`, { method: 'POST', token })
