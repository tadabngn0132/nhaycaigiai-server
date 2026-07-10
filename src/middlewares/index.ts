import { sendError } from '../utils/index.js'
import type { ErrorRequestHandler, RequestHandler } from 'express'
import { AppError } from '../types/index.js'

export const notFoundHandler: RequestHandler = (_req, res) =>
  sendError(res, 404, 'Khong tim thay API.')

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) return next(error)

  console.error(error)

  const isInvalidJson = error instanceof SyntaxError && 'status' in error && error.status === 400 && 'body' in error
  const statusCode = isInvalidJson ? 400 : error instanceof AppError ? error.statusCode : 500
  const isServerError = statusCode >= 500
  const message = isInvalidJson
    ? 'JSON khong hop le.'
    : isServerError
      ? 'May chu dang ban. Vui long thu lai sau.'
      : error instanceof Error ? error.message : 'Yeu cau khong hop le.'

  return sendError(res, statusCode, message, error instanceof AppError ? error.details : undefined)
}
