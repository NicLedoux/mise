import { request } from './request.js'

export const signup = ({ username, password }) =>
  request('/user/signup', { method: 'POST', body: { username, password } })

export const login = ({ username, password }) =>
  request('/user/login', { method: 'POST', body: { username, password } })

export const getUserInfo = (id) => request(`/users/${encodeURIComponent(id)}`)
