export function sendSuccess(res, data, statusCode = 200) {
  return res.status(statusCode).json(data)
}

export function sendError(res, statusCode, message, details) {
  return res.status(statusCode).json({
    message,
    ...(details ? { details } : {}),
  })
}

export function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next)
  }
}
