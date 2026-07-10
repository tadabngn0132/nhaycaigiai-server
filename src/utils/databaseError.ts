const PRISMA_ERROR_RESPONSES = {
  P2002: { statusCode: 409, message: 'Du lieu da ton tai.' },
  P2025: { statusCode: 404, message: 'Khong tim thay du lieu.' },
  P1000: { statusCode: 503, message: 'Khong the xac thuc voi co so du lieu.' },
  P1001: { statusCode: 503, message: 'Khong the ket noi den co so du lieu.' },
  P1002: { statusCode: 503, message: 'Ket noi co so du lieu qua thoi gian cho.' },
}

export const normalizeDatabaseError = (error: unknown): Error => {
  if (error instanceof AppError) return error

  const code = error instanceof Error && 'code' in error ? String(error.code) : ''
  const response = PRISMA_ERROR_RESPONSES[code as keyof typeof PRISMA_ERROR_RESPONSES] ?? {
    statusCode: 500,
    message: 'Khong the xu ly du lieu luc nay.',
  }
  return new AppError(response.message, response.statusCode, undefined, { cause: error })
}
import { AppError } from '../types/index.js'
