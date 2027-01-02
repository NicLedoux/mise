import mongoose, { Schema } from 'mongoose'
const recipeSchema = new Schema(
  {
    title: { type: String, required: true },
    imageURL: String,
    // The page that the recipe first came from, when it is not the cook's own.
    sourceURL: String,
    author: { type: Schema.Types.ObjectId, ref: 'user', required: true },
    description: String,
    ingredients: {
      type: [String],
      validate: {
        validator: (v) => v.length > 0,
        message: '`ingredients` are required',
      },
    },
    steps: {
      type: [String],
      validate: {
        validator: (v) => v.length > 0,
        message: '`steps` are required',
      },
    },
    notes: String,
    prepTime: Number,
    cookTime: Number,
    servings: Number,
    tags: [String],
    likes: [{ type: Schema.Types.ObjectId, ref: 'user' }],
    likeCount: { type: Number, default: 0 },
    madeBy: [{ type: Schema.Types.ObjectId, ref: 'user' }],
    madeCount: { type: Number, default: 0 },
  },
  { timestamps: true },
)
export const Recipe = mongoose.model('recipe', recipeSchema)
