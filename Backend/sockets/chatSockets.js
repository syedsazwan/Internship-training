const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const Message = require('../models/Message')
const User = require('../models/User')

const parseCookies = (cookieHeader) => {
  return Object.fromEntries(
    cookieHeader
      .split(';')
      .map((item) => {
        const index = item.indexOf('=')
        if (index === -1) return ['', '']
        const key = item.slice(0, index).trim()
        const value = item.slice(index + 1).trim()
        try {
          return [key, decodeURIComponent(value)]
        } catch {
          return [key, value]
        }
      })
      .filter(([key]) => key)
  )
}

const initializeChatSocket = (io) => {
  io.use((socket, next) => {
    try {
      const cookieHeader = socket.request.headers.cookie || ''
      const cookies = parseCookies(cookieHeader)
      const token = cookies.token

      if (!token) {
        return next(new Error('Auth required'))
      }
      if (!process.env.JWT_SECRET) {
        return next(new Error('Server authentication configuration error'))
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      if (!decoded.id) {
        return next(new Error('Invalid user token'))
      }

      socket.userId = decoded.id
      next()
    } catch (error) {
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`)

    socket.on('chat_message', async (data, cb) => {
      try {
        const { receiverId, content } = data || {}

        if (!receiverId || !mongoose.Types.ObjectId.isValid(receiverId)) {
          return cb?.({ success: false, message: 'Invalid receiver ID' })
        }
        if (typeof content !== 'string' || !content.trim()) {
          return cb?.({ success: false, message: 'Message cannot be empty' })
        }
        if (receiverId === socket.userId.toString()) {
          return cb?.({
            success: false,
            message: 'You cannot send a message to yourself',
          })
        }

        const receiverExists = await User.exists({ _id: receiverId })
        if (!receiverExists) {
          return cb?.({ success: false, message: 'Receiver does not exist' })
        }

        const message = await Message.create({
          sender: socket.userId,
          receiver: receiverId,
          content: content.trim(),
        })

        io.to(`user:${receiverId}`).emit('receive_msg', message)
        cb?.({ success: true, message })
      } catch (error) {
        cb?.({ success: false, message: 'Failed to send message' })
      }
    })

    socket.on('disconnect', () => {
      // socket disconnected
    })
  })
}

module.exports = initializeChatSocket
