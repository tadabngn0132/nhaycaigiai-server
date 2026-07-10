import { sendError } from '../utils/index.js'

export const notFoundHandler = (req, res) =>
  sendError(res, 404, 'Khong tim thay API.')

export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error)

  console.error(error)

  const isInvalidJson = error instanceof SyntaxError && error.status === 400 && 'body' in error
  const statusCode = isInvalidJson ? 400 : Number(error.statusCode || error.status || 500)
  const isServerError = statusCode >= 500
  const message = isInvalidJson
    ? 'JSON khong hop le.'
    : isServerError
      ? 'May chu dang ban. Vui long thu lai sau.'
      : error.message || 'Yeu cau khong hop le.'

  return sendError(res, statusCode, message, error.details)
}
