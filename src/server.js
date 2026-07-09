import app from './app.js'
import config from './configs/index.js'

app.listen(config.port, () => {
  console.log(`NCG registration API is running on port ${config.port}`)
})
