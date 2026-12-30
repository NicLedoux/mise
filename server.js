import fs from 'node:fs/promises'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import express from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware'
dotenv.config()
import { generateSitemap } from './generateSitemap.js'

const root = path.dirname(fileURLToPath(import.meta.url))
const production = process.env.NODE_ENV === 'production'
const PORT = process.env.PORT ?? 5173
// Where this server finds the API. Browsers never see this address.
process.env.API_ORIGIN ??= 'http://localhost:3001'

const app = express()
app.disable('x-powered-by')

// The API has the same address as the site, so one build works on any host.
const api = createProxyMiddleware({
  target: process.env.API_ORIGIN,
  pathFilter: ['/api/**', '/socket.io/**'],
})
app.use(api)

const { getTemplate, getRender, fixError } = production
  ? await useBuild()
  : await useVite()

app.get('/sitemap.xml', async (req, res, next) => {
  try {
    const site =
      process.env.FRONTEND_URL ?? `${req.protocol}://${req.get('host')}`
    res.type('application/xml').send(await generateSitemap(site))
  } catch (e) {
    next(e)
  }
})
app.use('*', async (req, res, next) => {
  try {
    const template = await getTemplate(req.originalUrl)
    const page = await (await getRender())(req)
    if (page.redirect) return res.redirect(page.status, page.redirect)
    const html = template
      .replace('<!--ssr-head-->', () => page.head)
      .replace('<!--ssr-outlet-->', () => page.html)
    res.status(page.status).type('html').send(html)
  } catch (e) {
    fixError(e)
    next(e)
  }
})

async function useVite() {
  const { createServer: createVite } = await import('vite')
  const vite = await createVite({
    server: { middlewareMode: true },
    appType: 'custom',
  })
  app.use(vite.middlewares)
  return {
    getTemplate: async (url) =>
      vite.transformIndexHtml(
        url,
        await fs.readFile(path.join(root, 'index.html'), 'utf8'),
      ),
    getRender: async () =>
      (await vite.ssrLoadModule('/src/entry-server.jsx')).render,
    fixError: (e) => vite.ssrFixStacktrace(e),
  }
}

async function useBuild() {
  const client = path.join(root, 'dist/client')
  const { default: compression } = await import('compression')
  app.use(compression())
  app.use(express.static(client, { index: false }))
  const template = await fs.readFile(path.join(client, 'index.html'), 'utf8')
  const { render } = await import('./dist/server/entry-server.js')
  return {
    getTemplate: () => template,
    getRender: () => render,
    fixError: () => {},
  }
}

const server = createServer(app)
server.on('upgrade', (req, socket, head) => {
  if (req.url.startsWith('/socket.io/')) api.upgrade(req, socket, head)
  else socket.destroy()
})
server.listen(PORT, () => console.log(`mise is on http://localhost:${PORT}`))
