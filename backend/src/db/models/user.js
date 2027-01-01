import mongoose, { Schema } from 'mongoose'

const userSchema = new Schema({
  username: { type: String, required: true, unique: true },
  // From single sign-on. The name that everyone sees, in place of the username.
  displayName: String,
  // Missing when the person logs in with single sign-on.
  password: String,
})

export const User = mongoose.model('user', userSchema)
