import type { NextFunction, Request, RequestHandler, Response } from 'express'

export const sendSuccess = (res: Response, data: unknown, statusCode = 200) =>
  res.status(statusCode).json(data)

export const sendError = (res: Response, statusCode: number, message: string, details?: Record<string, string>) =>
  res.status(statusCode).json({
    message,
    ...(details ? { details } : {}),
  })

type AsyncRequestHandler = (req: Request<any>, res: Response, next: NextFunction) => Promise<unknown>

export const asyncHandler = (handler: AsyncRequestHandler): RequestHandler => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next)
