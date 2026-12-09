const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const helmet = require('helmet')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const connectDB = require('./config/db')
const errorHandler = require('./middleware/errorMiddleware')

require('dotenv').config()

const app = express()

connectDB().catch(() => {
  // DB connection errors are handled by route operations
})

const frontendOrigin = process.env.FRONTEND_URL || 'http://localhost:5173'
const server = http.createServer(app)
const io = new Server(server, {
  cors: {
    origin: frontendOrigin,
    credentials: true,
  },
})

app.disable('x-powered-by')
app.use(
  cors({
    origin: frontendOrigin,
    credentials: true,
  })
)
app.use(helmet())
app.use(express.json())
app.use(cookieParser())

app.use('/auth', require('./routes/authRoutes'))
app.use('/tasks', require('./routes/taskRoutes'))
app.use('/api', require('./routes/uploadRoutes'))
app.use('/ai', require('./routes/aiRoutes'))

app.get('/api', (req, res) => {
  res.send('Get api working')
})

require('./sockets/chatSockets')(io)

app.use(errorHandler)

const PORT = process.env.PORT || 3000
if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
}

module.exports = app
