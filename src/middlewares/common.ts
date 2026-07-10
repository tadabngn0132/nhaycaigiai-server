import rateLimit from 'express-rate-limit'
import morgan from 'morgan'
import config from '../configs/index.js'

export const requestLogger = morgan(config.env === 'production' ? 'combined' : 'dev')

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Qua nhieu yeu cau. Vui long thu lai sau.' },
})
