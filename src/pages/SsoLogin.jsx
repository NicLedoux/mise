import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { Helmet } from 'react-helmet-async'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { SSO_PAGE, ssoLogin } from '../api/users.js'
import { useAuth } from '../contexts/AuthContext.jsx'

const FROM_KEY = 'mise-from'

/** Single sign-on, for example with Authelia: go there, come back, get a token. */
export function SsoLogin({ name }) {
  const [, setToken] = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [params] = useSearchParams()
  const cameBack = params.has('sso')
  const [failed, setFailed] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    // The page to return to. The trip to another website loses the state.
    if (state?.from) sessionStorage.setItem(FROM_KEY, state.from)
    else if (!cameBack) sessionStorage.removeItem(FROM_KEY)
    ssoLogin()
      .then(({ token }) => {
        const from = sessionStorage.getItem(FROM_KEY) ?? '/'
        sessionStorage.removeItem(FROM_KEY)
        setToken(token)
        navigate(from, { replace: true })
      })
      .catch(() => {
        // Go to the login service one time only, so this can never be a loop.
        if (cameBack) setFailed(true)
        else window.location.replace(SSO_PAGE)
      })
  }, [cameBack, navigate, setToken, state])

  return (
    <div className='narrow small'>
      <Helmet>
        <title>Log in | mise</title>
        <meta name='robots' content='noindex' />
      </Helmet>
      <h1>Log in</h1>
      {failed ? (
        <>
          <p role='alert'>
            {name} did not log you in. Open Mise at its web address, not at a
            server address with a port, then try again.
          </p>
          <a className='button' href={SSO_PAGE}>
            Try again
          </a>
        </>
      ) : (
        <p role='status'>Taking you to {name}…</p>
      )}
    </div>
  )
}
SsoLogin.propTypes = { name: PropTypes.string.isRequired }
