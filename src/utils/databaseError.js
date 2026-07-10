const PRISMA_ERROR_RESPONSES = {
  P2002: { statusCode: 409, message: 'Du lieu da ton tai.' },
  P2025: { statusCode: 404, message: 'Khong tim thay du lieu.' },
  P1000: { statusCode: 503, message: 'Khong the xac thuc voi co so du lieu.' },
  P1001: { statusCode: 503, message: 'Khong the ket noi den co so du lieu.' },
  P1002: { statusCode: 503, message: 'Ket noi co so du lieu qua thoi gian cho.' },
}

export const normalizeDatabaseError = (error) => {
  if (error?.statusCode) return error

  const response = PRISMA_ERROR_RESPONSES[error?.code] ?? {
    statusCode: 500,
    message: 'Khong the xu ly du lieu luc nay.',
  }
  const databaseError = new Error(response.message, { cause: error })
  databaseError.statusCode = response.statusCode

  return databaseError
}
