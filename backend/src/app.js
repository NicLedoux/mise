import express from 'express'
import { recipesRoutes } from './routes/recipes.js'
import { userRoutes } from './routes/users.js'
import { eventRoutes } from './routes/events.js'
import cors from 'cors'
import { createServer } from 'node:http'
import { Server } from 'socket.io'
import { handleSocket } from './socket.js'
import { handleErrors } from './middleware/errors.js'
import { writeLimit } from './middleware/limits.js'
import { allowedOrigins } from './config.js'
const app = express()
app.disable('x-powered-by')
// The Mise site sends requests on to the API. The last address in
// X-Forwarded-For is from our own host, so a visitor cannot make it up.
app.set('trust proxy', 1)
app.use(cors({ origin: allowedOrigins() }))
app.use(writeLimit)
app.use(express.json({ limit: '100kb' }))

recipesRoutes(app)
userRoutes(app)
eventRoutes(app)
app.get('/', (req, res) => {
  res.send('Mise API')
})
app.use(handleErrors)
const server = createServer(app)
const io = new Server(server, {
  cors: {
    origin: allowedOrigins(),
  },
})
handleSocket(io)
app.set('io', io)
export { server as app }
