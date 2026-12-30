import { Helmet } from 'react-helmet-async'
import { useMutation } from '@tanstack/react-query'
import { Link, useLocation, useNavigate } from 'react-router'
import { login } from '../api/users.js'
import { Field } from '../Components/Field.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'

export function Login() {
  const [, setToken] = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: ({ token }) => {
      setToken(token)
      // Back to the page that the visitor came from.
      navigate(state?.from ?? '/', { replace: true })
    },
  })
  const onSubmit = (e) => {
    e.preventDefault()
    if (!mutation.isPending)
      mutation.mutate(Object.fromEntries(new FormData(e.currentTarget)))
  }
  return (
    <div className='narrow small'>
      <Helmet>
        <title>Log in | mise</title>
        <meta name='robots' content='noindex' />
      </Helmet>
      <h1>Log in</h1>
      {state?.created && <p role='status'>Your account is ready. Log in.</p>}
      <form onSubmit={onSubmit}>
        <Field
          label='Username'
          name='username'
          autoComplete='username'
          autoCapitalize='none'
          spellCheck={false}
        />
        <Field
          label='Password'
          name='password'
          type='password'
          autoComplete='current-password'
        />
        {mutation.isError && <p role='alert'>{mutation.error.message}</p>}
        <button type='submit' className='button'>
          {mutation.isPending ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p>
        New here?{' '}
        <Link to='/signup' state={{ from: state?.from }}>
          Sign up
        </Link>
      </p>
    </div>
  )
}
