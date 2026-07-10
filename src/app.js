import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import config from './configs/index.js'
import routes from './routes/index.js'
import { apiLimiter, requestLogger } from './middlewares/common.js'
import { errorHandler, notFoundHandler } from './middlewares/index.js'

const app = express()

app.use(helmet())
app.use(requestLogger)
app.use(cors({ origin: config.corsOrigin }))
app.use(apiLimiter)
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))

app.use('/', routes)
app.use('/api', routes)

app.use(notFoundHandler)
app.use(errorHandler)

export default app
