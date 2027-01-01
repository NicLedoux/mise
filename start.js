// Runs the site and the API in one container, for hosts that charge for each one.
// If either one stops, the container stops, and the host starts a new one.
import { spawn } from 'node:child_process'

const API_PORT = '3001'
const API_ORIGIN = `http://127.0.0.1:${API_PORT}`
const SIGNALS = ['SIGTERM', 'SIGINT']
const children = []
let stopping = false

function stop(code) {
  if (stopping) return
  stopping = true
  for (const child of children) child.kill('SIGTERM')
  process.exitCode = code
}

function run(name, args, options) {
  const child = spawn(process.execPath, args, { stdio: 'inherit', ...options })
  child.on('exit', (code) => {
    if (!stopping) console.error(`${name} stopped (${code})`)
    stop(1)
  })
  children.push(child)
}

const apiIsUp = () =>
  fetch(`${API_ORIGIN}/api/v1/auth`).then(
    (res) => res.ok,
    () => false,
  )

for (const signal of SIGNALS) process.on(signal, () => stop(0))

run('the API', ['src/index.js'], {
  cwd: 'backend',
  env: { ...process.env, PORT: API_PORT },
})
// The site needs the API for its first page, so visitors wait for both.
while (!stopping && !(await apiIsUp()))
  await new Promise((resolve) => setTimeout(resolve, 100))
if (!stopping) {
  // The site never needs the secrets.
  const { DATABASE_URL, JWT_SECRET, SSO_SECRET, ...env } = process.env // eslint-disable-line no-unused-vars
  run('the site', ['server.js'], { env: { ...env, API_ORIGIN } })
}
