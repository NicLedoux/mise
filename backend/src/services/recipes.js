import mongoose from 'mongoose'
import { Recipe } from '../db/models/recipe.js'
import { User } from '../db/models/user.js'

export async function createRecipe(
  userId,
  {
    title,
    imageURL,
    description,
    ingredients,
    steps,
    prepTime,
    cookTime,
    servings,
    tags,
  },
) {
  const recipe = new Recipe({
    title,
    imageURL,
    author: userId,
    description,
    ingredients,
    steps,
    prepTime,
    cookTime,
    servings,
    tags,
  })
  return await recipe.save()
}
async function listRecipes(
  query = {},
  { sortBy = 'createdAt', sortOrder = 'descending' } = {},
) {
  return await Recipe.find(query).sort({ [sortBy]: sortOrder })
}
export async function listAllRecipes(options) {
  return await listRecipes({}, options)
}
export async function listRecipesByAuthor(authorUsername, options) {
  const user = await User.findOne({ username: authorUsername })
  if (!user) return []
  return await listRecipes({ author: user._id }, options)
}

export async function listRecipesByTag(tags, options) {
  return await listRecipes({ tags }, options)
}
export async function getRecipeById(recipeId) {
  return await Recipe.findById(recipeId)
}
// ## Like a Recipe function ## //
export async function likeRecipe(recipeId, userId) {
  // One step in the database, so two likes at the same moment both count.
  const liked = await Recipe.findOneAndUpdate(
    { _id: recipeId, likes: mongoose.trusted({ $ne: userId }) },
    { $push: { likes: userId }, $inc: { likeCount: 1 } },
    { new: true },
  )
  return liked ?? (await Recipe.findById(recipeId))
}
export async function updateRecipe(
  userId,
  recipeId,
  {
    title,
    imageURL,
    description,
    ingredients,
    steps,
    prepTime,
    cookTime,
    servings,
    tags,
  },
) {
  return await Recipe.findOneAndUpdate(
    { _id: recipeId, author: userId },
    {
      $set: {
        title,
        imageURL,
        description,
        ingredients,
        steps,
        prepTime,
        cookTime,
        servings,
        tags,
      },
    },
    { new: true, runValidators: true },
  )
}
export async function deleteRecipe(userId, recipeId) {
  return await Recipe.deleteOne({ _id: recipeId, author: userId })
}
