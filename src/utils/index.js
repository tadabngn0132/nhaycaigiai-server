export const sendSuccess = (res, data, statusCode = 200) =>
  res.status(statusCode).json(data)

export const sendError = (res, statusCode, message, details) =>
  res.status(statusCode).json({
    message,
    ...(details ? { details } : {}),
  })

export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next)
