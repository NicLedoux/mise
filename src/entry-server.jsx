import ReactDOMServer from 'react-dom/server'
import { App } from './App.jsx'
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from 'react-router'
import { routes } from './routes.jsx'
import { createFetchRequest } from './request.js'
const handler = createStaticHandler(routes)

/** Returns the page as HTML, its head tags, and its HTTP status. */
export async function render(req) {
  const fetchRequest = createFetchRequest(req)
  const context = await handler.query(fetchRequest)
  // A loader can answer with a redirect instead of a page.
  if (context instanceof Response)
    return { redirect: context.headers.get('Location'), status: context.status }
  const router = createStaticRouter(handler.dataRoutes, context)
  const helmetContext = {}
  const html = ReactDOMServer.renderToString(
    <App helmetContext={helmetContext}>
      <StaticRouterProvider router={router} context={context} />
    </App>,
  )
  const { helmet } = helmetContext
  const head = [helmet.title, helmet.meta].map(String).join('\n    ')
  return { html, head, status: context.statusCode }
}
