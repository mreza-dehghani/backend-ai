import config from './config'
import routes from './routes'
import express from 'express'
import cors from 'cors'

const app = express()

app.use(cors())
app.use(express.json())
app.use('/api', routes)

app.get('/', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0' })
})

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`)
})
