const express = require('express')
const connectDB = require('./config/db')
const errorHandler = require('./middleware/errorMiddleware')

require('dotenv').config()

const app = express()

connectDB().catch((err) => {
  console.error('DB connection error:', err.message)
})

app.disable('x-powered-by')
app.use(express.json())

app.use('/tasks', require('./routes/taskRoutes'))

app.get('/api', (req, res) => {
  res.send('Get api working+')
})

app.use(errorHandler)

const PORT = process.env.PORT || 3000
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`server running on ${PORT}`)
  })
}

module.exports = app
