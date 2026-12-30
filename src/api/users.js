import { request } from './request.js'

export const signup = ({ username, password }) =>
  request('/user/signup', { method: 'POST', body: { username, password } })

export const login = ({ username, password }) =>
  request('/user/login', { method: 'POST', body: { username, password } })

export const getUserInfo = (id) => request(`/users/${encodeURIComponent(id)}`)

/** { sso: null } for Mise accounts, or { sso: 'Authelia' } for single sign-on. */
export const getAuth = () => request('/auth')

/** The page that the reverse proxy protects. It comes back to /login?sso=1. */
export const SSO_PAGE = '/api/v1/user/sso'

/** Fails when the person is not logged in at the single sign-on service. */
export const ssoLogin = () =>
  request('/user/sso', { method: 'POST', redirect: 'manual' })
