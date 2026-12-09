const express = require('express')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const connectDB = require('./config/db')
const errorHandler = require('./middleware/errorMiddleware')

require('dotenv').config()

const app = express()

connectDB().catch((err) => {
  console.error('DB connection error:', err.message)
})

app.disable('x-powered-by')
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
)
app.use(express.json())
app.use(cookieParser())

app.use('/auth', require('./routes/authRoutes'))
app.use('/tasks', require('./routes/taskRoutes'))
app.use('/api', require('./routes/uploadRoutes'))
app.use('/ai', require('./routes/aiRoutes'))

app.get('/api', (req, res) => {
  res.send('Get api working')
})

app.use(errorHandler)

const PORT = process.env.PORT || 3000
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
}

module.exports = app
