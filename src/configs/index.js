import 'dotenv/config'

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  bankInfo: {
    bankName: process.env.BANK_NAME || 'Techcombank',
    accountNumber: process.env.BANK_ACCOUNT_NUMBER || '1903 2026 3000',
    accountName: process.env.BANK_ACCOUNT_NAME || 'CONG TY TO CHUC SU KIEN NCG',
    branch: process.env.BANK_BRANCH || 'Chi nhanh Ha Noi',
  },
}

export default config
