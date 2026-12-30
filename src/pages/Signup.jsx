import { Helmet } from 'react-helmet-async'
import { useMutation } from '@tanstack/react-query'
import { Link, useLocation, useNavigate } from 'react-router'
import { signup } from '../api/users.js'
import { Field } from '../Components/Field.jsx'

export function Signup() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const mutation = useMutation({
    mutationFn: signup,
    onSuccess: () =>
      navigate('/login', { state: { from: state?.from, created: true } }),
  })
  const onSubmit = (e) => {
    e.preventDefault()
    if (!mutation.isPending)
      mutation.mutate(Object.fromEntries(new FormData(e.currentTarget)))
  }
  return (
    <div className='narrow small'>
      <Helmet>
        <title>Sign up | mise</title>
        <meta name='robots' content='noindex' />
      </Helmet>
      <h1>Sign up</h1>
      <form onSubmit={onSubmit}>
        <Field
          label='Username'
          name='username'
          autoComplete='username'
          autoCapitalize='none'
          spellCheck={false}
          minLength={3}
          maxLength={30}
          pattern='[A-Za-z0-9_.\-]+'
          title='Letters, numbers, dots, dashes, or underscores'
          hint='3 to 30 letters, numbers, dots, dashes, or underscores. Everyone can see it.'
        />
        <Field
          label='Password'
          name='password'
          type='password'
          autoComplete='new-password'
          minLength={12}
          maxLength={72}
          hint='12 characters or more. Do not reuse one from another site.'
        />
        {mutation.isError && <p role='alert'>{mutation.error.message}</p>}
        <button type='submit' className='button'>
          {mutation.isPending ? 'Signing up…' : 'Sign up'}
        </button>
      </form>
      <p>
        Have an account?{' '}
        <Link to='/login' state={{ from: state?.from }}>
          Log in
        </Link>
      </p>
    </div>
  )
}
