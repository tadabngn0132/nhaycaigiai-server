import { registrationSchema } from './schema.js'
import { AppError } from '../../types/index.js'

export const validateRegistration = (input: unknown) => {
  const result = registrationSchema.safeParse(input)

  if (!result.success) {
    const details = Object.fromEntries(
      result.error.issues.map((issue) => [issue.path[0] || 'form', issue.message]),
    )
    throw new AppError('Du lieu dang ky khong hop le.', 400, details)
  }

  return result.data
}
