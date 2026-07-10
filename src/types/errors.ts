export class AppError extends Error {
  statusCode: number
  details?: Record<string, string>

  constructor(
    message: string,
    statusCode = 500,
    details?: Record<string, string>,
    options?: ErrorOptions,
  ) {
    super(message, options)
    this.name = 'AppError'
    this.statusCode = statusCode
    this.details = details
  }
}
