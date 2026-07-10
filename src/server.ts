import app from './app.js'
import config from './configs/index.js'
import prisma from './configs/prisma.js'

const server = app.listen(config.port, () => {
  console.log(`NCG registration API is running on port ${config.port}`)
})

let isShuttingDown = false

const shutdown = (signal: NodeJS.Signals) => {
  if (isShuttingDown) return
  isShuttingDown = true

  console.log(`${signal}: closing server...`)

  server.close(async (closeError) => {
    if (closeError) console.error('Khong the dong HTTP server:', closeError)

    try {
      await prisma.$disconnect()
    } catch (disconnectError) {
      console.error('Khong the ngat ket noi Prisma:', disconnectError)
    } finally {
      process.exit(closeError ? 1 : 0)
    }
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
