import mongoose from 'mongoose'
import { Recipe } from '../db/models/recipe.js'
import { User } from '../db/models/user.js'

export async function createRecipe(
  userId,
  {
    title,
    imageURL,
    sourceURL,
    description,
    ingredients,
    steps,
    notes,
    prepTime,
    cookTime,
    servings,
    tags,
  },
) {
  const recipe = new Recipe({
    title,
    imageURL,
    sourceURL,
    author: userId,
    description,
    ingredients,
    steps,
    notes,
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
/** Finds people by the name that everyone sees, so this cannot confirm a login name. */
export async function listRecipesByAuthor(name, options) {
  const people = [
    ...(await User.find({ displayName: name })),
    ...(await User.find({ username: name, displayName: null })),
  ]
  const ids = people.map((user) => user._id)
  return await listRecipes({ author: mongoose.trusted({ $in: ids }) }, options)
}

export async function listRecipesByTag(tags, options) {
  return await listRecipes({ tags }, options)
}
export async function getRecipeById(recipeId) {
  return await Recipe.findById(recipeId)
}
// Each mark has a list of the people who gave it, and a count.
const MARKS = {
  like: { people: 'likes', count: 'likeCount' },
  made: { people: 'madeBy', count: 'madeCount' },
}
export const MARK_NAMES = Object.keys(MARKS)

/** Adds or removes the "like" or "made" mark of one person. */
export async function setMark(recipeId, userId, mark, on) {
  const { people, count } = MARKS[mark]
  // One step in the database, so two marks at the same moment both count.
  const changed = await Recipe.findOneAndUpdate(
    {
      _id: recipeId,
      [people]: on ? mongoose.trusted({ $ne: userId }) : userId,
    },
    {
      [on ? '$push' : '$pull']: { [people]: userId },
      $inc: { [count]: on ? 1 : -1 },
    },
    // A mark is not an edit, so the recipe does not become "recently updated".
    { new: true, timestamps: false },
  )
  return changed ?? (await Recipe.findById(recipeId))
}
export async function updateRecipe(
  userId,
  recipeId,
  {
    title,
    imageURL,
    sourceURL,
    description,
    ingredients,
    steps,
    notes,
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
        sourceURL,
        description,
        ingredients,
        steps,
        notes,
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
