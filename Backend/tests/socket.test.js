process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret'

const jwt = require('jsonwebtoken')

jest.mock('../models/User', () => ({
  exists: jest.fn(),
}))

jest.mock('../models/Message', () => ({
  create: jest.fn(),
}))

const User = require('../models/User')
const Message = require('../models/Message')
const initializeChatSocket = require('../sockets/chatSockets')

describe('Socket.io chatSockets with JWT authentication', () => {
  let middleware
  let connectionHandler
  let mockIo
  let emitMock

  beforeEach(() => {
    jest.clearAllMocks()
    emitMock = jest.fn()
    mockIo = {
      use: jest.fn((fn) => {
        middleware = fn
      }),
      on: jest.fn((event, fn) => {
        if (event === 'connection') connectionHandler = fn
      }),
      to: jest.fn(() => ({ emit: emitMock })),
    }
    initializeChatSocket(mockIo)
  })

  test('rejects socket connection without token cookie', () => {
    const next = jest.fn()
    const socket = { request: { headers: {} } }
    middleware(socket, next)
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ message: 'Auth required' }))
  })

  test('rejects socket connection with invalid token', () => {
    const next = jest.fn()
    const socket = { request: { headers: { cookie: 'token=bad.token.value' } } }
    middleware(socket, next)
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ message: 'Invalid token' }))
  })

  test('authenticates socket connection with valid JWT cookie and delivers chat_message', async () => {
    const senderId = '507f1f77bcf86cd799439011'
    const receiverId = '507f1f77bcf86cd799439022'
    const token = jwt.sign({ id: senderId }, process.env.JWT_SECRET)

    const next = jest.fn()
    const handlers = {}
    const socket = {
      request: { headers: { cookie: `token=${token}` } },
      join: jest.fn(),
      on: jest.fn((event, fn) => {
        handlers[event] = fn
      }),
    }

    middleware(socket, next)
    expect(next).toHaveBeenCalledWith()
    expect(socket.userId).toBe(senderId)

    connectionHandler(socket)
    expect(socket.join).toHaveBeenCalledWith(`user:${senderId}`)

    User.exists.mockResolvedValueOnce({ _id: receiverId })
    const savedMsg = {
      _id: '507f1f77bcf86cd799439033',
      sender: senderId,
      receiver: receiverId,
      content: 'Hi there!',
    }
    Message.create.mockResolvedValueOnce(savedMsg)

    const ack = jest.fn()
    await handlers.chat_message({ receiverId, content: 'Hi there!' }, ack)

    expect(Message.create).toHaveBeenCalledWith({
      sender: senderId,
      receiver: receiverId,
      content: 'Hi there!',
    })
    expect(mockIo.to).toHaveBeenCalledWith(`user:${receiverId}`)
    expect(emitMock).toHaveBeenCalledWith('receive_msg', savedMsg)
    expect(ack).toHaveBeenCalledWith({ success: true, message: savedMsg })
  })
})
