import { registrationSchema } from './schema.js'

export const validateRegistration = (input) => {
  const result = registrationSchema.safeParse(input)

  if (!result.success) {
    const error = new Error('Du lieu dang ky khong hop le.')
    error.statusCode = 400
    error.details = Object.fromEntries(
      result.error.issues.map((issue) => [issue.path[0] || 'form', issue.message]),
    )
    throw error
  }

  return result.data
}
