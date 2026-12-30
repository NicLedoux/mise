import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import PropTypes from 'prop-types'
import { jwtDecode } from 'jwt-decode'

const STORAGE_KEY = 'mise-token'

export const AuthContext = createContext({
  token: null,
  ready: false,
  setToken: () => {},
})

/** The saved login, or null when there is none or it is too old. */
function readToken() {
  try {
    const token = localStorage.getItem(STORAGE_KEY)
    if (token && jwtDecode(token).exp * 1000 > Date.now()) return token
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage is blocked, or the value is not a token.
  }
  return null
}

export const AuthContextProvider = ({ children }) => {
  const [token, setTokenState] = useState(null)
  // False until the saved login is read. The server cannot see it.
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const load = () => setTokenState(readToken())
    load()
    setReady(true)
    // Log in or out in one tab, and the other tabs follow.
    addEventListener('storage', load)
    return () => removeEventListener('storage', load)
  }, [])

  const setToken = useCallback((next) => {
    setTokenState(next)
    try {
      if (next) localStorage.setItem(STORAGE_KEY, next)
      else localStorage.removeItem(STORAGE_KEY)
    } catch {
      // The login then lasts until the page reloads.
    }
  }, [])

  return (
    <AuthContext.Provider value={{ token, ready, setToken }}>
      {children}
    </AuthContext.Provider>
  )
}
AuthContextProvider.propTypes = {
  children: PropTypes.element.isRequired,
}
export function useAuth() {
  const { token, setToken, ready } = useContext(AuthContext)
  return [token, setToken, ready]
}
/** The account id of the visitor, or null. */
export function useUserId() {
  const [token] = useAuth()
  return token ? jwtDecode(token).sub : null
}
