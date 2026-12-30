import mongoose, { Schema } from 'mongoose'

const userSchema = new Schema({
  username: { type: String, required: true, unique: true },
  // Missing when the person logs in with single sign-on.
  password: String,
})

export const User = mongoose.model('user', userSchema)
