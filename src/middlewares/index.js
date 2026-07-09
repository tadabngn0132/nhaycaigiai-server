import { sendError } from '../utils/index.js'

export function notFoundHandler(req, res) {
  return sendError(res, 404, 'Khong tim thay API.')
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  console.error(error)
  return sendError(res, error.statusCode || 500, error.message || 'May chu dang ban. Vui long thu lai sau.')
}
