import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, Link } from 'react-router-dom'
import { signup } from '../api/users.js'

export function Signup() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()
  const signupMutation = useMutation({
    mutationFn: () => signup({ username, password }),
    onSuccess: () => navigate('/login'),
  })
  const handleSubmit = (e) => {
    e.preventDefault()
    signupMutation.mutate()
  }
  return (
    <form onSubmit={handleSubmit}>
      <Link to='/'>Back to main page</Link>
      <hr />
      <div>
        <label htmlFor='create-username'>Username: </label>
        <input
          type='text'
          name='create-username'
          id='create-username'
          autoComplete='username'
          minLength={3}
          maxLength={30}
          pattern='[A-Za-z0-9_.\-]+'
          aria-describedby='username-help'
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <small id='username-help'>
          3 to 30 letters, numbers, dots, dashes, or underscores. Everyone can
          see it.
        </small>
      </div>
      <br />
      <div>
        <label htmlFor='create-password'>Password: </label>
        <input
          type='password'
          name='create-password'
          id='create-password'
          autoComplete='new-password'
          minLength={12}
          maxLength={72}
          aria-describedby='password-help'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <small id='password-help'>
          12 characters or more. Do not reuse one from another site.
        </small>
      </div>
      <br />
      {signupMutation.isError && (
        <p role='alert'>{signupMutation.error.message}</p>
      )}
      <input
        type='submit'
        value={signupMutation.isPending ? 'Signing up...' : 'Sign Up'}
        disabled={!username || !password || signupMutation.isPending}
      />
    </form>
  )
}
